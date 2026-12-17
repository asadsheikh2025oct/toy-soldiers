// Every suite twice in one page, in the prompt's order. Results on window.__all.
window.__all = { done: false, runs: [] };
(async () => {
  const S = [['test-teach.js','runTeachTests'],['test-desk.js','runDeskTests'],['test-room.js','runRoomTests'],['test-mouse.js','runMouseTests'],
    ['test-challenge.js','runChallengeTests'],['test-game.js','runTests'],['test-feel.js','runFeelTests'],['test-soldier.js','runArtTests'],
    ['test-rusty.js','runRustyTests'],['test-rescue.js','runRescueTests'],['test-jack.js','runJackTests'],['test-audio.js','runAudioTests']];
  const suite = async (file, fn) => { const src = await (await fetch('/' + file + '?' + Date.now())).text(); return Function(src + '\n;return ' + fn + ';')()(); };
  for (let pass = 1; pass <= 2; pass++) for (const [f, fn] of S) {
    try { const r = await suite(f, fn); window.__all.runs.push({ pass, f, passed: r.passed, of: r.of, failures: r.failures.map(x => x.name + ' :: ' + String(x.detail).slice(0, 200)), lines: r.lines }); }
    catch (e) { window.__all.runs.push({ pass, f, err: String(e && e.stack || e) }); }
  }
  window.__all.done = true;
})();
