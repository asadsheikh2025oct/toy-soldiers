// N2: the canvas behind the notch's cream column, through careful and person runs (touch camera), every 10th frame.
window.notchRun = async () => {
  const src = await (await fetch('/test-challenge.js?' + Date.now())).text();
  const f = Function(src + '\n;return runChallengeTests;')(); f.botsOnly = true; const bots = f();
  const keep = { touch: settings.touch, drain: settings.drain }; settings.touch = true; settings.drain = true;
  const wasMuted = Sfx.muted; Sfx.muted = true;
  const lum = (r, g, b) => { const c = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
  paintHud(); const cv = ctx.canvas.getBoundingClientRect(), q = document.querySelector('.wind .quarter').getBoundingClientRect();
  const sx = 640 / cv.width, sy = 360 / cv.height;
  const x = Math.round((q.right - cv.left) * sx), y = Math.round((q.top - cv.top) * sy), h = Math.max(1, Math.round(q.height * sy));
  const samples = []; let frames = 0;
  try {
    for (const kind of ['careful', 'person']) for (const seed of [1, 2, 3, 4, 5, 6]) {
      f.hook = () => { if (++frames % 10) return; draw(); const d = ctx.getImageData(x, y, 1, h).data; for (let i = 0; i < d.length; i += 4) samples.push(lum(d[i] * 0.55, d[i + 1] * 0.55, d[i + 2] * 0.55)); };
      bots.run(kind, seed, 180); await new Promise(r => setTimeout(r, 0));
    }
  } finally { f.hook = null; bots.done(); Object.assign(settings, keep); Sfx.muted = wasMuted; f.botsOnly = false; }
  const s = samples.sort((a, b) => a - b), Q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  const CREAM = lum(0xf4, 0xea, 0xd2), ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return { at: [x, y, h], n: s.length, median: ratio(CREAM, Q(0.5)), bright5: ratio(CREAM, Q(0.95)), max: ratio(CREAM, s[s.length - 1]) };
};
'notch ok';
