window.DG = () => { const o = {}; for (const cam of ['desk', 'touch']) { const R = EX.out[cam], T = EX.table()[cam === 'desk' ? 'desktop' : 'touch'];
  const P = R.filter(r => r.kind === 'person');
  const nm = P.reduce((a, r) => a + r.nearMisses, 0), bh = P.reduce((a, r) => a + r.bulletHits, 0);
  o[cam] = { coll: T['person collapses, all six seeds'], spread: T['  ...sections with one; most in a 20-col window'], cols: T['person collapses by column'],
    median: T['person median score, rank'], clears: T['person clears'], toy: T['toy on camera, careful'], nm: nm + '/' + bh + '=' + (nm / bh).toFixed(2),
    fewest: T['  ...the fewest in any 10 s'], fewestAt: T['  ...where it falls, by seed (cols)'], spray: T['sprayer: seeds with a collapse'], sprayToys: T['toys stopped by the sprayer'],
    gapClimb: T['  ...spanning the chair climb'], gapNot: T['  ...not spanning the chair climb'], air: T['kills in the air, careful'], ctime: T['careful clears, time (s)'],
    l1: T['music L1 share, careful (§8.6: 40-70%); closest changes (bars)'], fireC: T['fire held, careful'], fireP: P.map(r => (100 * r.fireShare).toFixed(1)).join(' '),
    shots: T['shots fired at the careful bot'], k30: T['kills in the first 30 s, careful; longest without'], hurt: T['sections the person bot is hurt in'],
    decl: T['declined dodges by column, careful; person'], ctl: T['collapse to control (s), person'], walker: T['walker clears'], dec: T['decisions per 10 s, careful'] }; }
  return JSON.stringify(o); };
'dg ok';
