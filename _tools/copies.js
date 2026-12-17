// Run the scorecard (or a suite) in _mut copies, one after another, from the main page.
// (0,eval)(await (await fetch('/_tools/copies.js?'+Date.now())).text());
// CP.score(['g05d16', ...]); CP.out  /  CP.suite('pedal27', 'test-audio.js', 'runAudioTests')
window.CP = (() => {
  const out = { done: false, res: {}, log: [] };
  const frame = name => new Promise(res => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-2000px;width:960px;height:540px';
    f.src = name ? `/_mut/${name}/index.html?${Date.now()}` : `/index.html?${Date.now()}`;
    f.onload = () => setTimeout(() => res(f), 1500); document.body.appendChild(f);
  });
  async function score(names, opts) {
    out.done = false;
    for (const n of names) {
      const f = await frame(n === 'HEAD' ? null : n), w = f.contentWindow;
      try {
        let src = await (await w.fetch('scorecard-ex.js?' + Date.now())).text();
        src = src.replace("fetch('/test-challenge.js", "fetch('test-challenge.js");
        w.eval(src); w.EX.start(opts);
        while (!w.EX.out.done) await new Promise(r => setTimeout(r, 1000));
        out.res[n] = w.EX.table(); const pick = rs => rs.filter(r => r.kind === "walker" || r.kind === "sprayer").map(r => [r.kind, r.seed, r.secs.toFixed(3), r.kills, r.deaths, r.score.toFixed(2), r.firedAt].join(",")).join(";"); (out.raw = out.raw || {})[n] = { desk: pick(w.EX.out.desk), touch: pick(w.EX.out.touch) };
      } catch (e) { out.log.push(n + ': ' + (e.stack || e)); }
      f.remove();
    }
    out.done = true;
  }
  async function suite(n, file, fn) {
    out.done = false;
    const f = await frame(n === 'HEAD' ? null : n), w = f.contentWindow;
    try {
      const src = await (await w.fetch(file + '?' + Date.now())).text();
      const r = await w.Function(src + '\n;return ' + fn + ';')()();
      out.res[n + ' ' + file] = { passed: r.passed, of: r.of, failures: r.failures };
    } catch (e) { out.log.push(n + ': ' + (e.stack || e)); }
    f.remove(); out.done = true;
  }
  return { out, score, suite, frame };
})();
