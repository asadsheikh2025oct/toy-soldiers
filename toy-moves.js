'use strict';
/* Newer movement for the three toys: fuller attack, hit and idle drawings.
 * apply() is called by the shipped build only; classic keeps the originals.
 * The clips that are warnings (wind, gather, judder) keep their exact length. */
const ToyMoves = (() => {
  function apply() {
    const sheets = [];
    const extend = (Toy, poses, clips) => {
      for (const [name, spec] of Object.entries(poses)) {
        Toy.poses[name] = spec;
        Toy.poses[name + 'Hit'] = Object.assign({}, spec, { hit: true });
      }
      Object.assign(Toy.clips, clips);
      Toy.sheet = Toy.def.bake(Toy.poses);
      sheets.push(Toy.sheet);
    };
    const loop = frames => ({ loop: true, frames });
    const once = (frames, next) => (next ? { loop: false, next, frames } : { loop: false, frames });
    const P = (Toy, from, o) => Object.assign({}, Toy.poses[from], o);

    // --- the rusty soldier: looks about, rears back to fire, reels when hit
    const r = Rusty, rp = {};
    rp.look1 = P(r, 'stand', { tilt: -1, key: 0.375 });
    rp.look2 = P(r, 'stand2', { tilt: 1, key: 0.5, lean: 1 });
    rp.wind1 = P(r, 'wind1', { bob: 2, lean: -3, tilt: -1, step: 3 });
    rp.wind2 = P(r, 'wind2', { bob: 2, lean: -2, tilt: -1, step: 3 });
    rp.fire1 = P(r, 'fire1', { lean: -3, bob: 1, tilt: -2, step: 2, kick: 2 });
    rp.fire2 = P(r, 'fire2', { lean: -1, bob: 0, tilt: -1, step: 2 });
    rp.fire3 = P(r, 'aim', { lean: 2, tilt: 1, step: 1 });
    rp.hurt1 = P(r, 'hurt1', { lean: -4, bob: 1, tilt: -2, step: 2, flift: 3, aim: 0.3 });
    rp.hurt2 = P(r, 'hurt2', { lean: -3, bob: 0, tilt: -2, step: 3, aim: 0.4 });
    rp.hurt3 = P(r, 'hurt1', { lean: 1, bob: 1, tilt: 1, step: 2, flift: 0, aim: 0.6 });
    rp.hurt4 = P(r, 'hurt2', { lean: 0, bob: 0, tilt: 0, step: 1, aim: 0.8 });
    extend(r, rp, {
      idle: loop([['stand', 22], ['stand2', 20], ['look1', 26], ['stand3', 22], ['look2', 26]]),
      shoot: once([['fire1', 3], ['fire2', 4], ['fire3', 4], ['aim', 6]], 'idle'),
      hurt: once([['hurt1', 4], ['hurt2', 4], ['hurt3', 4], ['hurt4', 4]], 'idle'),
    });

    // --- the mouse: bounds as it trots, stretches into the charge, skids out
    const m = Mouse, mp = {};
    const trot = [];
    for (let i = 0; i < 8; i++) {
      const hop = [0, 1, 2, 1, 0, 1, 2, 1][i];
      mp['trot' + (i + 1)] = P(m, 'trot1', { t: (i / 8) % 1, crouch: hop > 1 ? 1 : 0, hunch: hop === 0 ? 1 : 0,
                                            tail: [1, 2, 3, 2, 1, 0, 1, 1][i], ear: i === 6 ? 1 : 0,
                                            lean: i >= 4 && i < 6 ? 1 : 0, key: (i / 8) % 1 });
      trot.push(['trot' + (i + 1), 3]);
    }
    mp.charge1 = P(m, 'charge1', { crouch: 2, hunch: 0, lean: 5, tail: 0 });
    mp.charge3 = P(m, 'charge3', { crouch: 0, hunch: 4, lean: 3, tail: 2 });
    mp.spent1 = P(m, 'spent1', { lean: -3, tail: 4, ear: 2, hunch: 2 });
    extend(m, mp, { trot: loop(trot) });

    // --- the jack: whips on its spring when hit, snaps forward to fire
    const j = Jack, jp = {};
    jp.hurt1 = P(j, 'hurt1', { rise: 9, squash: 3, sway: -4 });
    jp.hurt2 = P(j, 'hurt2', { rise: 19, squash: 0, sway: 3 });
    jp.hurt3 = P(j, 'hurt1', { rise: 14, squash: 2, sway: -2 });
    jp.hurt4 = P(j, 'hurt2', { rise: 17, squash: 1, sway: 1 });
    jp.shoot4 = P(j, 'shoot3', { rise: 15, squash: 2, sway: -2, gape: 0 });
    const up = [];
    [[17, 0, 0], [18, 1, 0], [18, 2, 0], [16, 2, 1], [15, 0, 2], [16, -1, 1], [18, -2, 0], [17, -1, 0]]
      .forEach(([rise, sway, squash], i) => {
        jp['up' + (i + 1)] = P(j, 'up1', { rise, sway, squash });
        up.push(['up' + (i + 1), 5]);
      });
    extend(j, jp, {
      up: loop(up),
      shoot: once([['shoot1', 4], ['shoot2', 4], ['shoot4', 3], ['shoot3', 3]]),
      hurt: once([['hurt1', 3], ['hurt2', 3], ['hurt3', 3], ['hurt4', 3]]),
    });
    return sheets;
  }
  return { apply };
})();
