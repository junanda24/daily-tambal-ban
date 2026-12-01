/* Independent verification harness for TAMBAL BAN! (2026-12-02-tambal-ban).
 * Loads the exported artifact HTML in jsdom (canvas 2d + rAF-with-timestamp
 * + getBoundingClientRect stubs), then drives the FULL game:
 * menu -> cara main -> mute -> tutorial -> shift day 1 (perfect job, mixed
 * job, 2 fail jobs, perfect job) -> summary -> shop (buy + disabled) ->
 * day 2 (burst path) -> game over -> high score saved -> keyboard (Space/P/Esc).
 * Asserts zero console/jsdom errors throughout. White-box reads of window.S
 * are used only to aim inputs deterministically (leak point, needle zone,
 * PSI gauge) — the transitions themselves are driven through real DOM events.
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-02-tambal-ban/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, timeout, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (fn()) return true; await sleep(25); }
  console.log('TIMEOUT waiting for: ' + label);
  return false;
}

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail || e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('warn', (...a) => { /* ignore warnings */ });

function ctxStub() {
  const grad = { addColorStop() {} };
  const target = {};
  return new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
      if (k === 'measureText') return () => ({ width: 0 });
      if (k === 'getImageData') return () => ({ data: [] });
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

const dom = new JSDOM(raw, {
  url: 'https://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    let ts = 0;
    window.requestAnimationFrame = cb => setTimeout(() => cb(ts += 16), 16);
    window.cancelAnimationFrame = id => clearTimeout(id);
    window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {}, removeEventListener() {}, removeListener() {} });
    window.scrollTo = () => {};
    window.HTMLCanvasElement.prototype.getContext = function () { return ctxStub(); };
    window.HTMLCanvasElement.prototype.getBoundingClientRect = function () {
      return { left: 0, top: 0, width: 480, height: 456, right: 480, bottom: 456, x: 0, y: 0 };
    };
    window.HTMLCanvasElement.prototype.toDataURL = function () { return 'data:image/png;base64,AAAA'; };
    window.Element.prototype.scrollIntoView = function () {};
  }
});

const { window } = dom;
const { document } = window;
const $ = id => document.getElementById(id);
const S = () => window.S;
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }
function pdown(el, x, y) {
  el.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x || 0, clientY: y || 0 }));
}
function pup(el) { (el || window).dispatchEvent(new window.MouseEvent('pointerup', { bubbles: true, cancelable: true })); }
function key(code, type) {
  document.dispatchEvent(new window.KeyboardEvent(type || 'keydown', { code, bubbles: true, cancelable: true }));
}
const panelShown = id => $(id).classList.contains('show');

// --- stage drivers (through real DOM events, aimed with window.S reads) ---
async function playStage1Success() {
  await waitFor(() => S().screen === 's1' && S().t1, 5000, 's1 ready');
  const leak = S().t1.leak;
  pdown($('cv'), leak.x, leak.y);
  const ok = await waitFor(() => S().screen === 's2', 5000, 's1 -> s2');
  check('stage1 tap leak -> stage2', ok && S().stageScores[0] > 40, 'score=' + S().stageScores[0]);
  return ok;
}
async function playStage1WrongThenSuccess() {
  await waitFor(() => S().screen === 's1' && S().t1, 5000, 's1 ready');
  const before = S().t1.left;
  pdown($('cv'), 10, 10); // jauh dari ring ban -> pasti meleset
  await sleep(120);
  const after = S().t1.left;
  check('stage1 wrong tap -2s penalty', after <= before - 1.5, before.toFixed(1) + ' -> ' + after.toFixed(1));
  const leak = S().t1.leak;
  pdown($('cv'), leak.x, leak.y);
  const ok = await waitFor(() => S().screen === 's2', 5000, 's1 -> s2');
  check('stage1 tap leak after miss -> stage2', ok && S().stageScores[0] > 0, 'score=' + S().stageScores[0]);
  return ok;
}
async function playStage1FailByTimeout() {
  await waitFor(() => S().screen === 's1' && S().t1, 5000, 's1 ready');
  // kuras timer dengan ketukan salah (-2 detik per ketukan)
  for (let i = 0; i < 12 && S().screen === 's1' && !S().t1.done; i++) { pdown($('cv'), 10, 10); await sleep(60); }
  const ok = await waitFor(() => S().screen === 's2', 5000, 's1 fail -> s2');
  check('stage1 timeout -> stage2, score 0', ok && S().stageScores[0] === 0, 'score=' + S().stageScores[0]);
  return ok;
}
async function playStage2Perfect() {
  await waitFor(() => S().screen === 's2' && S().t2, 5000, 's2 ready');
  let hit = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const t = S().t2;
    if (!t || t.locked) break;
    const p = t.pos * 100, ph = t.zoneW * 0.18;
    if (p >= t.zoneC - ph && p <= t.zoneC + ph) { pdown($('btn-tempel')); hit = true; break; }
    await sleep(8);
  }
  check('stage2 needle stopped in perfect zone', hit, 'locked=' + (S().t2 && S().t2.locked));
  const ok = await waitFor(() => S().screen === 's3', 5000, 's2 -> s3');
  check('stage2 perfect score 100', ok && S().stageScores[1] === 100, 'score=' + S().stageScores[1]);
  return ok;
}
async function playStage2Green() {
  await waitFor(() => S().screen === 's2' && S().t2, 5000, 's2 ready');
  let hit = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const t = S().t2;
    if (!t || t.locked) break;
    const p = t.pos * 100, half = t.zoneW / 2, ph = t.zoneW * 0.18;
    // zona hijau tapi di luar zona sempurna
    if ((p >= t.zoneC - half && p < t.zoneC - ph) || (p > t.zoneC + ph && p <= t.zoneC + half)) {
      pdown($('btn-tempel')); hit = true; break;
    }
    await sleep(8);
  }
  check('stage2 needle stopped in green zone', hit);
  const ok = await waitFor(() => S().screen === 's3', 5000, 's2 -> s3');
  check('stage2 green score 70', ok && S().stageScores[2 - 1] === 70, 'score=' + S().stageScores[1]);
  return ok;
}
async function playStage2Fail() {
  await waitFor(() => S().screen === 's2' && S().t2, 5000, 's2 ready');
  // klik hanya saat jarum di luar zona hijau
  for (let attempt = 0; attempt < 2; attempt++) {
    const t0 = Date.now();
    while (Date.now() - t0 < 8000) {
      const t = S().t2;
      if (!t || t.locked) break;
      const p = t.pos * 100, half = t.zoneW / 2;
      if (p < t.zoneC - half - 2 || p > t.zoneC + half + 2) { pdown($('btn-tempel')); break; }
      await sleep(8);
    }
    await sleep(120);
    if (S().t2 && S().t2.locked) break;
  }
  const ok = await waitFor(() => S().screen === 's3', 5000, 's2 fail -> s3');
  check('stage2 two misses -> s3, score 0', ok && S().stageScores[1] === 0, 'score=' + S().stageScores[1]);
  return ok;
}
async function playStage3ReleaseIn(lo, hi, label) {
  await waitFor(() => S().screen === 's3' && S().t3, 5000, 's3 ready');
  pdown($('btn-pump'));
  let released = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const t = S().t3;
    if (!t || t.done || t.burst) break;
    if (t.psi >= lo && t.psi <= hi) { pup(window); released = true; break; }
    await sleep(12);
  }
  check('stage3 ' + label + ' (release in ' + lo + '-' + hi + ' PSI)', released, 'psi=' + (S().t3 && S().t3.psi.toFixed(1)));
  const ok = await waitFor(() => S().screen === 'result', 6000, 's3 -> result');
  return ok;
}
async function playStage3FailUnder() {
  await waitFor(() => S().screen === 's3' && S().t3, 5000, 's3 ready');
  for (let i = 0; i < 2; i++) {
    pdown($('btn-pump'));
    await sleep(60);
    pup(window); // lepas di ~0 PSI -> kurang angin
    await sleep(150);
    if (S().t3 && S().t3.done) break;
  }
  const ok = await waitFor(() => S().screen === 'result', 6000, 's3 fail -> result');
  check('stage3 two under-inflates -> result, score 0', ok && S().stageScores[2] === 0, 'score=' + S().stageScores[2]);
  return ok;
}
async function playStage3Burst() {
  await waitFor(() => S().screen === 's3' && S().t3, 5000, 's3 ready');
  const heartsBefore = S().hearts;
  pdown($('btn-pump'));
  const burst = await waitFor(() => S().t3 && S().t3.burst, 8000, 'burst fires');
  check('stage3 hold past 45 PSI -> burst', burst, 'psi=' + (S().t3 && S().t3.psi.toFixed(1)));
  check('burst -1 heart immediately', S().hearts === heartsBefore - 1, heartsBefore + ' -> ' + S().hearts);
  check('burst triggers shake class', $('stage-wrap').classList.contains('shake'), 'classes=' + $('stage-wrap').className);
  const ok = await waitFor(() => S().screen === 'result', 6000, 'burst -> result');
  check('burst job -> result Rp0', ok && $('res-koin').textContent.includes('Rp0'), $('res-koin').textContent);
  return ok;
}
async function nextFromResult() {
  await waitFor(() => S().screen === 'result', 5000, 'result shown');
  click($('btn-res-next'));
  await sleep(200);
}

(async () => {
  await sleep(500);

  // ---- A. load ------------------------------------------------------------
  check('A1 no console/jsdom errors on load', errors.length === 0, errors.slice(0, 3).join(' | '));
  check('A2 menu screen on load', S().screen === 'menu' && panelShown('panel-menu'));
  check('A3 fonts linked (Press Start 2P + VT323)', raw.includes('Press+Start+2P') && raw.includes('VT323'));
  check('A4 canvas 480x456 present', $('cv') && $('cv').width === 480 && $('cv').height === 456);
  check('A5 HUD present (day/hearts/coins/combo)', $('hud-day') && $('hud-hearts') && $('hud-coins') && $('hud-combo'));
  check('A6 no external images (all assets drawn in code)', !/src="https?:/.test(raw.replace(/href="https:\/\/fonts[^"]*"/g, '')));

  // ---- B. cara main -------------------------------------------------------
  click($('btn-howto'));
  await sleep(150);
  check('B1 cara main opens tutorial', S().screen === 'tut' && panelShown('panel-tut'));
  click($('btn-tut-next')); await sleep(100);
  check('B2 tutorial step 2', S().tutStep === 1);
  click($('btn-tut-next')); await sleep(100);
  check('B3 tutorial step 3', S().tutStep === 2);
  click($('btn-tut-next')); await sleep(150);
  check('B4 tutorial done from menu -> back to menu', S().screen === 'menu');

  // ---- C. mute ------------------------------------------------------------
  const m0 = S().muted;
  click($('btn-menu-mute')); await sleep(80);
  check('C1 mute toggles + persists', S().muted === !m0 && window.localStorage.getItem('tambalban_muted') !== null);
  click($('btn-menu-mute')); await sleep(80);
  check('C2 mute toggles back', S().muted === m0);

  // ---- D. start run -> tutorial -> intro ----------------------------------
  click($('btn-start')); await sleep(200);
  check('D1 start shows first-time tutorial', S().screen === 'tut');
  click($('btn-tut-skip')); await sleep(200);
  check('D2 skip tutorial -> intro day 1', S().screen === 'intro' && $('intro-judul').textContent.includes('HARI KE-1'));
  check('D3 tutorial marked done in storage', window.localStorage.getItem('tambalban_tutorial_done') === 'true');
  click($('btn-intro-go')); await sleep(200);
  check('D4 intro -> stage 1, customer generated', S().screen === 's1' && !!S().customer && !!S().customer.name);

  // ---- E. customer 1: perfect job -----------------------------------------
  const coins0 = S().coins;
  await playStage1Success();
  await playStage2Perfect();
  await playStage3ReleaseIn(30.5, 33.5, 'perfect');
  check('E1 result: 3 stars (avg 100)', $('res-total').textContent === '100' && ($('res-bintang').innerHTML.match(/#F59E0B/g) || []).length === 3, 'total=' + $('res-total').textContent);
  check('E2 result: coins earned', S().coins > coins0, 'coins ' + coins0 + ' -> ' + S().coins);
  check('E3 combo = 2 after two perfect stages', S().combo === 2, 'combo=' + S().combo);
  check('E4 customer comment shown', $('res-komentar').textContent.length > 5, $('res-komentar').textContent.slice(0, 40));
  await nextFromResult();
  check('E5 next -> customer 2 stage 1', S().screen === 's1' && S().custIndex === 1);

  // ---- F. customer 2: mixed job -------------------------------------------
  const coins1 = S().coins;
  await playStage1WrongThenSuccess();
  await playStage2Green();
  await playStage3ReleaseIn(27, 29, 'green');
  await waitFor(() => S().screen === 'result', 5000, 'result c2');
  const total2 = parseInt($('res-total').textContent, 10);
  check('F1 mixed job total 30..99', total2 >= 30 && total2 < 100, 'total=' + total2);
  check('F2 mixed job coins added', S().coins > coins1, 'coins ' + coins1 + ' -> ' + S().coins);
  await nextFromResult();

  // ---- G. customers 3-4: fail jobs (hearts 3 -> 1) ------------------------
  for (let c = 3; c <= 4; c++) {
    const hBefore = S().hearts;
    await playStage1FailByTimeout();
    await playStage2Fail();
    await playStage3FailUnder();
    await waitFor(() => S().screen === 'result', 5000, 'result c' + c);
    check('G' + c + ' fail job: 0 stars, Rp0, -1 heart', S().hearts === hBefore - 1 && $('res-koin').textContent.includes('Rp0'),
      'hearts ' + hBefore + '->' + S().hearts + ' | ' + $('res-koin').textContent);
    await nextFromResult();
  }
  check('G5 after 2 fails: 1 heart left, customer 5', S().hearts === 1 && S().screen === 's1' && S().custIndex === 4);

  // ---- H. customer 5: perfect job -> summary -> shop -----------------------
  await playStage1Success();
  await playStage2Perfect();
  await playStage3ReleaseIn(30.5, 33.5, 'perfect');
  await waitFor(() => S().screen === 'result', 5000, 'result c5');
  check('H1 customer 5 happy (not angry)', !$('res-koin').textContent.includes('Rp0'));
  await nextFromResult();
  check('H2 after 5th customer -> summary', S().screen === 'summary' && panelShown('panel-summary'), 'screen=' + S().screen);
  check('H3 summary fields filled', $('sum-layani').textContent.includes('3 orang') && $('sum-marah').textContent.includes('2 orang'),
    $('sum-layani').textContent + ' / ' + $('sum-marah').textContent);
  check('H4 summary coins = HUD coins', $('sum-total').textContent === ('Rp' + S().coins.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')),
    $('sum-total').textContent + ' vs ' + S().coins);
  click($('btn-sum-shop')); await sleep(200);
  check('H5 shop opens with 4 upgrades', S().screen === 'shop' && $('shop-list').children.length === 4);
  // beli dengan koin tidak cukup -> semua tombol disabled (render ulang via tombol summary)
  window.S.coins = 100;
  click($('btn-sum-shop')); await sleep(150);
  let buyBtns = Array.from(document.querySelectorAll('.btn-beli'));
  check('H6 all buy buttons disabled when coins=100', buyBtns.length === 4 && buyBtns.every(b => b.disabled),
    buyBtns.map(b => b.disabled).join(','));
  // beli sukses: koin besar, render ulang, klik BELI pertama (Pompa Pro Rp15.000)
  window.S.coins = 100000;
  click($('btn-sum-shop')); await sleep(150);
  buyBtns = Array.from(document.querySelectorAll('.btn-beli'));
  check('H6b buy buttons enabled when coins=100000', buyBtns.length === 4 && buyBtns.every(b => !b.disabled));
  const cBefore = window.S.coins;
  click(buyBtns[0]); await sleep(150);
  check('H6c buying Pompa Pro deducts Rp15.000, level 1', window.S.coins === cBefore - 15000 && window.S.upgrades.pompa === 1,
    'coins ' + cBefore + ' -> ' + window.S.coins + ', pompa lvl ' + window.S.upgrades.pompa);
  click($('btn-shop-next')); await sleep(300); // day 2 intro
  check('H7 shop-next -> day 2 intro', S().screen === 'intro' && S().day === 2, 'day=' + S().day);
  check('H8 day-2 sky phase differs from day 1', $('intro-fase').textContent.length > 5, $('intro-fase').textContent.slice(0, 50));
  click($('btn-intro-go')); await sleep(200);
  check('H9 day 2 customer stage 1', S().screen === 's1' && S().day === 2);

  // ---- I. day 2: burst path -> game over (1 heart left) -------------------
  await playStage1Success();
  await playStage2Fail(); // skor 0, tapi bukan burst
  await playStage3Burst();
  await waitFor(() => S().screen === 'result', 5000, 'result burst');
  check('I1 burst job angry, hearts 0', S().hearts === 0, 'hearts=' + S().hearts);
  check('I2 result button says final', $('btn-res-next').textContent.includes('Hasil Akhir'));
  click($('btn-res-next')); await sleep(250);
  check('I3 game over screen', S().screen === 'over' && panelShown('panel-over'));
  check('I4 game over fields filled', $('over-hari').textContent.includes('Hari ke-2') && $('over-koin').textContent.includes('Rp'),
    $('over-hari').textContent + ' | ' + $('over-koin').textContent);
  const saved = JSON.parse(window.localStorage.getItem('tambalban_high') || 'null');
  check('I5 high score saved (day 2)', saved && saved.day === 2 && saved.coins === S().coins, JSON.stringify(saved));

  // ---- J. menu + keyboard -------------------------------------------------
  click($('btn-over-menu')); await sleep(200);
  check('J1 game over -> menu', S().screen === 'menu');
  check('J2 menu shows record', $('menu-rekor').textContent.includes('Hari ke-2'), $('menu-rekor').textContent.slice(0, 60));
  key('Space'); await sleep(250);
  check('J3 Space on menu starts run (intro, tutorial already done)', S().screen === 'intro', 'screen=' + S().screen);
  click($('btn-intro-go')); await sleep(200);
  check('J4 new run stage 1', S().screen === 's1');
  // pause
  key('KeyP'); await sleep(120);
  check('J5 P pauses (overlay + flag)', S().paused === true && panelShown('panel-pause'));
  const leftFrozen = S().t1.left;
  await sleep(350);
  check('J6 timer frozen while paused', Math.abs(S().t1.left - leftFrozen) < 0.05, leftFrozen.toFixed(2) + ' -> ' + S().t1.left.toFixed(2));
  key('KeyP'); await sleep(120);
  check('J7 P resumes', S().paused === false && !panelShown('panel-pause'));
  key('Escape'); await sleep(150);
  check('J8 Esc -> menu', S().screen === 'menu');

  // ---- K. restart + data upgrade (logika beli sudah dites di H6-H6c) -----
  click($('btn-start')); await sleep(250);
  check('K1 restart via button skips tutorial (done)', S().screen === 'intro');
  const ups = window.UPGRADES;
  check('K2 4 upgrades x 3 price levels', ups.length === 4 && ups.every(u => u.harga.length === 3), JSON.stringify(ups.map(u => u.harga)));
  check('K3 upgrade prices ascending', ups.every(u => u.harga[0] < u.harga[1] && u.harga[1] < u.harga[2]));

  // ---- Z. final -----------------------------------------------------------
  check('Z1 zero console/jsdom errors overall', errors.length === 0, errors.slice(0, 5).join(' | '));

  console.log('\n==== RESULT: ' + pass + ' passed, ' + fail + ' failed ====');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS CRASH: ' + (e && e.stack || e)); process.exit(2); });
