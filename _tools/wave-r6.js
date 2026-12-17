// usage: node wave.js <copy dir> "<sleeper>:<lead>[,<sleeper>:<lead>]" [beat] [near]
const fs=require('fs'),path=require('path');
const dir=process.argv[2], waves=process.argv[3].split(',').map(p=>p.split(':').map(Number));
const beat=process.argv[4]||'1.2', near=process.argv[5]||'100';
const f=path.join(dir,'game.js'); let s=fs.readFileSync(f,'utf8'); const crlf=s.includes('\r\n'); s=s.replace(/\r\n/g,'\n');
const rep=(a,b)=>{ if(s.split(a).length!==2) throw new Error('not once: '+a.slice(0,60)); s=s.replace(a,()=>b); };
rep("const sealed = e => e.kind === 's' && (e.state === 'hide' || e.state === 'judder');",
`// WAVES (excitement round 6, A1; the spec is the plan's round 3, "Waves,
// and the guards in turn"): a toy that sleeps until the toy before it in
// its wave has been stopped for a beat (WAKE_BEAT s), or until he comes
// within WAKE_NEAR px of it, edge to edge across the floor. Asleep it
// stands at rest and sees nothing; it is no target for the gun, does not
// hurt to touch, bullets glance off it as off a shut jack, and the music
// does not count it. It wakes only on screen, with its own tell: a hop in
// place for WAKE_TELL s, still sealed, so the warning comes before it can
// act. [the sleeper's column, the column of the toy it waits for]
const WAVES = [${waves.map(w=>'['+w.join(', ')+']').join(', ')}];
const WAKE_BEAT = ${beat}, WAKE_NEAR = ${near}, WAKE_TELL = 0.35;
const sealed = e => !!e.asleep || e.waking > 0 || (e.kind === 's' && (e.state === 'hide' || e.state === 'judder'));`);
rep("  for (const e of enemies) if (e.kind === 't') e.burst = e.x >= BURST_FROM;\n",
`  for (const e of enemies) if (e.kind === 't') e.burst = e.x >= BURST_FROM;
  for (const [c, l] of WAVES) {
    const at = col => enemies.find(x => Math.floor(x.x / TILE) === col);
    const e = at(c), lead = at(l);
    if (e && lead) Object.assign(e, { asleep: lead, slept: 0, waking: 0 });
  }
`);
rep(`  for (const e of enemies) {
    if (!e.alive) continue;
    // Toys wake only when they are on screen,`,
`  for (const e of enemies) {
    if (!e.alive) continue;
    // A toy asleep in its wave (WAVES): it counts the beat from its lead's
    // stop, on screen or not, and wakes only on screen.
    if (e.asleep) {
      if (!e.asleep.alive) e.slept += dt;
      const near = Math.abs(cx(player) - cx(e)) - (player.w + e.w) / 2 <= WAKE_NEAR;
      if (onScreen(e) && (e.slept >= WAKE_BEAT || near)) { e.asleep = null; e.waking = WAKE_TELL; e.t = 0; }
      else { if (e.anim) e.anim.set(restClip(e), true); e.hurt = 0; continue; }
    }
    if (e.waking > 0) { e.waking = down(e.waking, dt); continue; }
    // Toys wake only when they are on screen,`);
rep(`function drawEnemy(e) {
  const flash = e.hurt > 0;
  const kx = e.knock > 0 ? Math.sign(e.kx) * (e.knock > 0.0333 ? 2 : 1) : 0;
  if (e.kind === 't') {
    rustyArt(e);`,
`function drawEnemy(e) {
  const flash = e.hurt > 0;
  const kx = e.knock > 0 ? Math.sign(e.kx) * (e.knock > 0.0333 ? 2 : 1) : 0;
  // Waking (WAVES): a hop in place, whole pixels. Asleep, the art is not
  // advanced, so it holds its rest pose.
  const hop = e.waking > 0 ? Math.round(3 * Math.sin(Math.PI * (1 - e.waking / WAKE_TELL))) : 0;
  const art = f => { if (!e.asleep) f(e); };
  if (e.kind === 't') {
    art(rustyArt);`);
rep("                     Math.round(e.x) + kx, Math.round(e.y));\n  } else if (e.kind === 'r') {\n    mouseArt(e);",
    "                     Math.round(e.x) + kx, Math.round(e.y) - hop);\n  } else if (e.kind === 'r') {\n    art(mouseArt);");
rep("                     Math.round(e.x) + kx, Math.round(e.y));\n  } else {\n    jackArt(e);",
    "                     Math.round(e.x) + kx, Math.round(e.y) - hop);\n  } else {\n    art(jackArt);");
rep("                    Math.round(e.x) + kx, Math.round(e.y));\n  }\n}","                    Math.round(e.x) + kx, Math.round(e.y) - hop);\n  }\n}");
fs.writeFileSync(f,crlf?s.replace(/\n/g,'\r\n'):s); console.log('wave',JSON.stringify(waves),beat,near);
