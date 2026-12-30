'use strict';
/* The soldier's newer movement: run, jump, fall, landing and turn. The game
 * takes it on with apply(); the classic build never calls it.
 *
 * The old run covers 83 px of ground a second while he travels at 190, so his
 * feet skate. Here a planted foot moves back 3 px a frame - 180 a second - so
 * it holds the floor. That needs a longer leg, a longer stride and a moment
 * in the air. The rifle swings at his side in one hand, the other arm pumps,
 * and his coat tail and plume stream behind. */
const RunV2 = (() => {
  // one leg through a whole cycle: six frames planted, ten swinging through
  const FX   = [ 8, 5, 2,-1,-4,-7,-9,-10,-9,-6,-2, 2, 5, 7, 9, 9];
  const LIFT = [ 0, 0, 0, 0, 0, 0, 2,  4, 6, 7, 7, 6, 5, 4, 3, 1];
  const PITCH= [-1,-1, 0, 0, 0, 1, 1,  1, 1, 0, 0, 0,-1,-1,-1,-1];
  // the hips, twice a cycle: drop onto the foot, spring off it, float
  const BOB  = [1, 2, 2, 1, 0, -1, -2, -1];
  const leg = i => ({ fx: FX[i], lift: LIFT[i], pitch: PITCH[i] });
  const poses = {};
  for (let i = 0; i < 16; i++) {
    const bob = BOB[i % 8], swing = Math.cos(Math.PI * 2 * i / 16);
    const drag = Math.cos(Math.PI * 2 * (i - 2) / 16);      // the rifle arrives late
    const late = Math.cos(Math.PI * 2 * (i - 2) / 8);      // cloth arrives late
    const legs = { squash: bob, legF: leg(i), legB: leg((i + 8) % 16),
                   thigh: 6, shin: 6, tail: Math.round(6 + late * 2) };
    poses['run' + (i + 1)] = Object.assign({}, Soldier.poses['run' + (i + 1)], legs, {
      tors: 12, lean: 5, brace: false, plumeX: Math.round(-5 - late),
      capY: bob < 0 ? 0 : 1,
      gun: { x: Math.round(31 - 5 * drag), y: Math.round(36 + bob - Math.abs(drag) * 2),
             ang: Math.round(12 + 14 * drag) },
      back: { hx: Math.round(8 * swing) - 1, hy: Math.round(7 - 3 * Math.abs(swing)) },
    });
    // Running and firing keeps the rifle levelled and takes the new legs.
    const aim = Soldier.poses['runAim' + (i + 1)];
    poses['runAim' + (i + 1)] = Object.assign({}, aim, legs, {
      tors: 12, gun: Object.assign({}, aim.gun, { y: aim.gun.y + bob - aim.squash }),
    });
  }
  // --- off the floor, arriving, and turning --------------------------------
  const over = (name, from, o) => {
    poses[name] = Object.assign({}, Soldier.poses[from], o);
  };
  const long = (fx, lift, pitch) => ({ fx, lift, pitch: pitch || 0 });
  const air = { thigh: 6, shin: 6, tors: 12 };
  // up: he springs off the back foot, then tucks
  over('rise1', 'rise1', Object.assign({ tail: 3, legF: long(6, 9, 1), legB: long(-7, 1, 1) }, air));
  over('rise2', 'rise2', Object.assign({ tail: 7, legF: long(6, 8), legB: long(-7, 7, 1) }, air));
  // down: the legs open and reach, and everything loose flies up
  over('fall1', 'fall1', Object.assign({ tail: 9, plumeX: -2, legF: long(4, 4), legB: long(-7, 8, 1) }, air));
  over('fall2', 'fall2', Object.assign({ tail: 10, legF: long(8, 0, -1), legB: long(-6, 5, 1) }, air));
  // the landing keeps its short legs, so no knee goes through the floor
  over('land1', 'land1', { tail: 9 });
  over('land2', 'land2', { tail: 5 });
  over('land3', 'land3', { tail: 2 });
  // the turn: heels in, leaning back against the way he was going
  // the dash: flat out, legs trailing, everything streaming behind
  over('dash1', 'run1', { squash: 2, tors: 12, lean: 11, thigh: 6, shin: 6, tail: 11, plumeX: -9, brace: false,
                          gun: { x: 36, y: 34, ang: 2 }, back: { hx: -9, hy: -1 }, legF: long(-2, 6, 1), legB: long(-10, 9, 1) });
  // the swim: a slow scissor kick, the free arm stroking
  over('swim1', 'run1', { squash: 0, tors: 12, lean: 7, thigh: 6, shin: 6, tail: 8, plumeX: -5, brace: false,
                          gun: { x: 34, y: 37, ang: 16 }, back: { hx: 9, hy: -5 }, legF: long(5, 5, 1), legB: long(-9, 9, 1) });
  over('swim2', 'run1', { squash: 0, tors: 12, lean: 7, thigh: 6, shin: 6, tail: 6, plumeX: -3, brace: false,
                          gun: { x: 33, y: 38, ang: 22 }, back: { hx: -8, hy: 6 }, legF: long(-7, 10, 1), legB: long(4, 3) });
  // the climb: hand over hand up the thread, rifle slung
  over('climb1', 'run1', { squash: 0, tors: 12, lean: 1, thigh: 6, shin: 6, tail: 5, plumeX: -2, brace: false,
                           gun: { x: 20, y: 33, ang: 82 }, back: { hx: 6, hy: -10 }, legF: long(3, 9, 1), legB: long(-2, 1) });
  over('climb2', 'run1', { squash: 1, tors: 12, lean: 1, thigh: 6, shin: 6, tail: 3, plumeX: -2, brace: false,
                           gun: { x: 20, y: 34, ang: 86 }, back: { hx: 4, hy: 2 }, legF: long(2, 2), legB: long(-3, 10, 1) });
  over('skid1', 'run1', { squash: 3, tors: 12, lean: -5, thigh: 6, shin: 6, tail: 0, plumeX: 6, capX: 1,
                          brace: false, gun: { x: 36, y: 37, ang: -30 }, back: { hx: -7, hy: 1 },
                          legF: long(9, 0, -1), legB: long(1, 0) });
  over('skid2', 'run1', { squash: 2, tors: 12, lean: -2, thigh: 6, shin: 6, tail: 3, plumeX: 3,
                          brace: false, gun: { x: 35, y: 36, ang: -14 }, back: { hx: -5, hy: 3 },
                          legF: long(7, 0), legB: long(-3, 1, 1) });
  // a dip before the spring of a jump, and a lean as he stops
  over('crouch', 'land2', { tail: 2, lean: 3, squash: 5 });
  over('brake1', 'land3', { lean: -3, tail: 7, plumeX: 6, capX: 1 });
  over('brake2', 'land3', { lean: -1, tail: 3, plumeX: 3 });
  // standing about: a glance down, a shift of the rifle, a settle
  over('fidget1', 'idle1', { headY: 1, capY: 1 });
  over('fidget2', 'idle1', { headX: -1, gun: Object.assign({}, Soldier.poses.idle1.gun, { y: Soldier.poses.idle1.gun.y - 3 }) });
  over('fidget3', 'idle1', { squash: 1, plumeX: 2 });
  // the same run when his spring is nearly out: low, bent, rifle dragging
  for (let i = 1; i <= 16; i++) {
    const r = poses['run' + i];
    poses['tired' + i] = Object.assign({}, r, { squash: r.squash + 1, lean: 7, headY: 2, plumeX: -1, tail: 2,
                                               gun: { x: r.gun.x - 1, y: r.gun.y + 2, ang: -18 } });
  }
  const idle = Soldier.clips.idle.frames;
  const clips = {
    skid: { loop: false, next: 'run', frames: [['skid1', 5], ['skid2', 4]] },
    rise: { loop: false, frames: [['crouch', 3], ['rise1', 6], ['rise2', 10]] },
    brake: { loop: false, next: 'rest', frames: [['brake1', 5], ['brake2', 5]] },
    idle: { loop: true, frames: [...idle, ...idle, ['fidget1', 16], ['fidget2', 22], ['fidget3', 12]] },
    runTired: { loop: true, phase: 'stride', frames: Array.from({ length: 16 }, (_, i) => ['tired' + (i + 1), 1]) },
  };

  let preview = null;
  return {
    poses,
    // the new drawings on their own, for run-preview.html
    get sheet() { return preview || (preview = Soldier.def.bake(Object.assign({}, Soldier.poses, poses))); },
    apply() {
      Object.assign(Soldier.poses, poses);
      Object.assign(Soldier.clips, clips);
      Soldier.sheet = Soldier.def.bake(Soldier.poses);
    },
  };
})();
