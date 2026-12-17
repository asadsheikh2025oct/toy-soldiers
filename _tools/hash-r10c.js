// Per-run FNV-1a hashes of EX.out (local only, round 10c).
window.fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
window.HH = () => { const runs = [...EX.out.desk, ...EX.out.touch].map(r => fnv(JSON.stringify(r))); return { all: fnv(runs.join('')), runs, n: runs.length, fields: Object.keys(EX.out.desk[0]).length }; };
window.runEX = async o => { (0, eval)(await (await fetch('/scorecard-ex.js?' + Date.now())).text()); EX.start(o); return 'started'; };
'hash ok';
