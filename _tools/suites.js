window.__suite = async (file, fn) => { const src = await (await fetch('/' + file + '?' + Date.now())).text(); return Function(src + '\n;return ' + fn + ';')()(); };
window.SU = { res: [], done: false, cur: null, t0: Date.now() };
(async () => {
  const L = [['test-teach.js','runTeachTests'],['test-desk.js','runDeskTests'],['test-room.js','runRoomTests'],['test-mouse.js','runMouseTests'],['test-challenge.js','runChallengeTests'],['test-game.js','runTests'],['test-feel.js','runFeelTests'],['test-soldier.js','runArtTests'],['test-rusty.js','runRustyTests'],['test-rescue.js','runRescueTests'],['test-jack.js','runJackTests'],['test-audio.js','runAudioTests']];
  const passes = window.__passes || 2, skip = window.__skip || [];
  for (let p = 1; p <= passes; p++) for (const [f, fn] of L) {
    if (skip.includes(f)) continue;
    SU.cur = p + ' ' + f;
    try { const r = await __suite(f, fn); SU.res.push({ p, f, passed: r.passed, of: r.of, failures: r.failures, secs: (Date.now() - SU.t0) / 1000 }); }
    catch (e) { SU.res.push({ p, f, err: String(e && e.stack || e) }); }
  }
  SU.done = true;
})();
'suites started';
