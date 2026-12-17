window.HX = (() => {
  const out = { runs: [], done: false, log: [] };
  async function getRun() {
    let src = await (await fetch('/test-challenge.js?' + Date.now())).text();
    src = src.slice(0, src.indexOf('  const fmt = r =>')) + '  return run;\n}\n';
    src = src.replace('update(1 / 60); t += 1 / 60;', 'update(1 / 60); t += 1 / 60; if (window.__hook) window.__hook(t);');
    if (!src.includes('window.__hook')) throw new Error('hook not spliced');
    return Function(src + '\n;return runChallengeTests;')()();
  }
  function oneRun(run, kind, seed) {
    const m = { said: 0, deathCols: [], firstShot: null, firstClimb: null, firstRewind: null };
    let deaths = 0, spring = SPRING; const realSay = say;
    say = function (t) { m.said++; (m.texts = m.texts || []).push(t); return realSay.call(this, t); };
    window.__hook = t => {
      if (stats.deaths > deaths) { deaths = stats.deaths; m.deathCols.push(Math.floor(player.x / TILE)); }
      if (m.firstShot === null && stats.shots > 0) m.firstShot = t;
      if (m.firstClimb === null && player.climb) m.firstClimb = t;
      if (m.firstRewind === null && player.spring > spring) m.firstRewind = t;
      spring = player.spring;
    };
    try { const r = run(kind, seed, kind === 'careful' || kind === 'person' ? 180 : 120); m.sc = runScore(); m.rescued = stats.rescued; return Object.assign(r, m); }
    finally { say = realSay; window.__hook = null; }
  }
  async function bots(seeds = [1, 2, 3, 4, 5, 6]) {
    out.runs = []; out.done = false;
    const run = await getRun(), jobs = [];
    for (const k of ['walker', 'sprayer', 'careful', 'person']) for (const s of seeds) jobs.push([k, s]);
    const wasMuted = Sfx.muted; Sfx.muted = true;
    const step = () => { const job = jobs.shift(); if (!job) { Sfx.muted = wasMuted; out.done = true; reset(); return; }
      try { out.runs.push(oneRun(run, job[0], job[1])); } catch (e) { out.log.push(String(e && e.stack || e)); } setTimeout(step, 0); };
    step();
  }
  function summary() {
    const g = {}; out.runs.forEach((r, i) => { const k = ['walker', 'sprayer', 'careful', 'person'][Math.floor(i / 6)]; (g[k] = g[k] || []).push(r); });
    const res = {};
    for (const [k, rs] of Object.entries(g)) res[k] = {
      clears: rs.filter(r => r.cleared).length + '/' + rs.length, secs: rs.map(r => r.secs.toFixed(2)).join(' '),
      deaths: rs.map(r => r.deaths).join(' '), kills: rs.map(r => r.kills).join(' '), score: rs.map(r => r.sc.score.toFixed(1) + r.sc.rank).join(' '),
      deathCols: rs.map(r => r.deathCols.join(',')).join(' | '), firstShot: rs.map(r => r.firstShot === null ? '-' : r.firstShot.toFixed(1)).join(' '),
      firstRewind: rs.map(r => r.firstRewind === null ? '-' : r.firstRewind.toFixed(1)).join(' '), hints: rs.map(r => r.said).join(' ') };
    return res;
  }
  const SPOTS = [[8, 0], [45, 0], [80, 0], [110, 0], [184, -6], [206, -20], [121, 0], [305, 0]];
  function standAt(col, fromRow) { for (let r = fromRow; r < ROWS; r++) { const ch = tileAt(col, r); if (solidTile(ch) || shelfTile(ch)) { player.x = col * TILE + 1; player.y = r * TILE - player.h; player.vy = 0; return true; } } return false; }
  function placeAt(i) { reset(); state = 'play'; keys.left = keys.right = keys.jump = keys.fire = false; standAt(SPOTS[i][0], SPOTS[i][1]); for (let k = 0; k < 90; k++) update(1 / 60); grace = 99; }
  function cost() { const t = []; for (let i = 0; i < SPOTS.length; i++) { placeAt(i); for (let k = 0; k < 10; k++) draw(); for (let k = 0; k < 120; k++) { const a = performance.now(); draw(); t.push(performance.now() - a); } } t.sort((a, b) => a - b); reset(); return { median: +t[Math.floor(t.length / 2)].toFixed(3), p95: +t[Math.floor(t.length * 0.95)].toFixed(3) }; }
  async function post(name, body) { return (await fetch('http://127.0.0.1:8099/?name=' + encodeURIComponent(name), { method: 'POST', body })).text(); }
  async function sheet(name) { const S = document.createElement('canvas'); S.width = 640; S.height = 720; const g = S.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let i = 0; i < SPOTS.length; i++) { placeAt(i); draw(); draw(); g.drawImage(ctx.canvas, (i % 2) * 320, Math.floor(i / 2) * 180, 320, 180); }
    reset(); return post(name, S.toDataURL('image/png')); }
  async function still(name, setup) { if (setup) setup(); draw(); draw(); return post(name, ctx.canvas.toDataURL('image/png')); }
  async function memory() { let html = await (await fetch('/index.html?' + Date.now())).text();
    html = html.replace('<head>', '<head><base href="/"><script>window.__cv=[];const _ce=document.createElement.bind(document);document.createElement=function(t,...a){const e=_ce(t,...a);if(String(t).toLowerCase()==="canvas")__cv.push(e);return e;};</script>');
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-2000px;top:0;width:740px;height:360px'; f.srcdoc = html; document.body.appendChild(f);
    await new Promise(r => f.onload = r); await new Promise(r => setTimeout(r, 1500));
    const cv = f.contentWindow.__cv, bytes = cv.reduce((s, c) => s + c.width * c.height * 4, 0); f.remove(); return { canvases: cv.length, MB: +(bytes / 1048576).toFixed(1) }; }
  return { out, bots, summary, cost, sheet, still, memory, post, SPOTS, placeAt, standAt };
})();
'harness ok';
