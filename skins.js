'use strict';
/* The toys of levels 2 to 7, as rows of pixels. Each is an original tin or
 * wooden toy. Drawn facing right; `two` is the second drawing (a step, or a
 * lid open). Letters are colours: see INK in engine.js. */
const Skins = (() => {
  const fish = ['..........gg.g........', '...........ggg........', '.......ooooooooo......', 'oo....ottttttttto.....', 'oto..ottgtgtgtttwoo...', 'ottoottgtgtgtttweeoo..', 'ottttttgtgtgtttwwttto.', 'ottoosssssssssssssoo..', 'oto..osssssssssSSo....', 'oo....ooooooooooo.....'];
  const diver = ['....ooooooo.....', '...oGgggggGo....', '..oGgoooooggo...', '..oGgosswsogo...', '..oGgosssSogo...', '...oGgooooGo....', '....oGGGGGo.....', '..ggoobbbboo....', '.ggGobbbbbbboooo', '..ggobbggbbbSSSo', '...oobbggbbooooo', '....obbbbbbo....', '....obboobbo....', '....obo..obo....', '...oSSo..oSSo...', '...oooo..ooooo..'];
  const clam = ['......oooooooooooooo......', '....oopPppPppPppPppPoo....', '..oopppPppPppPppPppPppoo..', '.oppppPppPppPppPppPpppppo.', 'opppppPppPppPppPppPppppPpo', 'oooooooooooooooooooooooooo', 'oPPPPPPPPPPPPPPPPPPPPPPPPo', '.oPPPPPPPPPPPggPPPPPPPPPo.', '..ooPPPPPPPPPGGPPPPPPPoo..', '....oooooooooooooooooo....'];
  const clamOpen = ['.....oooooooooooooo.......', '...oopPppPppPppPppPoo.....', '.oopppPppPppPppPppPppoo...', '.oooooooooooooooooooooo...', '.o....................o...', '.o.........ommmo........o.', 'o..........mmwmm.........o', 'oooooooooooommmooooooooooo', 'oPPPPPPPPPPPPPPPPPPPPPPPPo', '.oPPPPPPPPPPPggPPPPPPPPPo.', '..ooPPPPPPPPPGGPPPPPPPoo..', '....oooooooooooooooooo....'];
  // chattering teeth on two tin feet
  const teeth = ['..oooooooooooo....', '.orrrrrrrrrrrro...', 'orrrrrrrrrrrrrro..', 'orwowwowwowwowro..', '.owwowwowwowwwo...', '..oooooooooooo....', '.owwowwowwowwwo...', 'orwowwowwowwowro..', 'orrrrrrrrrrrrrro..', '.ooooooooooooo....', '...oSSo..oSSo.....', '..oooo...oooo.....'];
  const teethOpen = ['..oooooooooooo....', '.orrrrrrrrrrrro...', 'orrrrrrrrrrrrrro..', 'orwowwowwowwowro..', '.owwowwowwowwwo...', '..................', '..................', '.owwowwowwowwwo...', 'orwowwowwowwowro..', '.ooooooooooooo....', '..oSSo....oSSo....', '.oooo......oooo...'];
  // a tin owl with a key on its head
  const owl = ['......gg.gg.......', '.......ggg........', '...oo...o...oo....', '..obbooooooobbo...', '..obbbbbbbbbbbo...', '.obcccobbbocccbo..', '.obceecbbbceecbo..', '.obccccbybccccbo..', 'ooobccbyyybccbooo.', 'oBBobbbbybbbboBBo.', 'oBBBobcccccboBBBo.', '.oBBobcccccboBBo..', '..ooobbcccbbooo...', '.....ooooooo......', '.....oyo.oyo......'];
  // a wooden cannon on two wheels
  const cannon = ['..............ooo...', '..........oooSSSo...', '......oooSSSSSooo...', '..ooooSSSSSooo......', '.oSSSSSSooo.........', '.oSSSSoo............', '..ooooobbbo.........', '....obbbbbbbo.......', '...ooooobbooooo.....', '..obbbbo..obbbbo....', '.obggggbooobggggbo..', '..obbbbo..obbbbo....', '...oooo....oooo.....'];
  // a rolling tin beetle
  const beetle = ['.......oooooo.......', '.....ooNnnnnNoo.....', '....onnnnonnnnno....', '...onnwnnonnnnnno...', '..onnnnnnonnnnnnooo.', '..onnnnnnonnnnnoeeo.', '.oNNNNNNNoNNNNNoooo.', '..oooooooooooooo....', '...oSSo...oSSo......', '....oo.....oo.......'];
  // a rubber-and-tin bath duck
  const duck = ['.......ooooo......', '......oyyyyyo.....', '.....oyyyyeyyo....', '.....oyyyyyyrrrr..', '......oyyyyooooo..', 'oo...ooyyyo.......', 'oyoooyyyyyyooo....', 'oyyyyyyYYYYyyyo...', '.oyyyyyyyyyyyyo...', '..oyyyyyyyyyyo....', '...oooooooooo.....'];
  // a wind-up frog, sitting and stretched
  const frog = ['...oo......oo.....', '..owwo....owwo....', '..oweokkkkoweo....', '.okkkkkkkkkkkko...', '.okkkkkkkkkkkko...', 'okkookkkkkkookko..', 'okko.okKKKo.okko..', 'oKKooKKKKKKooKKo..', 'ooooooooooooooooo.'];
  const frogLeap = ['...oo......oo.....', '..owwo....owwo....', '..oweokkkkoweo....', '.okkkkkkkkkkkko...', '.okkkkkkkkkkkko...', '..okkkkkkkkkko....', '...okKKKKKKko.....', '..okko....okko....', '.okko......okko...', 'okko........okko..', 'ooo..........ooo..'];
  // a wind-up egg timer that walks
  const timer = ['.ooooooooooo...', 'obbbbbbbbbbbo..', '.ooooooooooo...', '..owwwwwwwo....', '..oyyyyyyyo....', '...oyyyyyo.....', '....oyyyo......', '.....oyo.......', '....owywo......', '...owwywwo.....', '..owyyyyywo....', '.ooooooooooo...', 'obbbbbbbbbbbo..', '.ooooooooooo...', '..oSo...oSo....', '.oooo...oooo...'];
  // a pop-up toaster: the slot glows and it flings crusts
  const toaster = ['...oooooooooooooooo....', '..osssssssssssssssso...', '.osSSSSSSSSSSSSSSSsso..', '.ossssssssssssssssssso.', '.oswwssssssssssssssSso.', '.oswsssssssssssssooSso.', '.osssssssssssssssogSso.', '.ossssssssssssssssSSso.', '.oooooooooooooooooooo..', '..oSSo..........oSSo...'];
  const toasterOpen = ['.....obbbbo..obbbbo....', '.....obccbo..obccbo....', '.....obccbo..obccbo....', '..oooooooooooooooooo...', '.ommmmmmmmmmmmmmmmsso..', '.ossssssssssssssssssso.', '.oswwssssssssssssssSso.', '.oswsssssssssssssooSso.', '.osssssssssssssssorSso.', '.ossssssssssssssssSSso.', '.oooooooooooooooooooo..', '..oSSo..........oSSo...'];
  // a paper moth on a wire
  const moth = ['oooo.......oooo...', 'occcoo...oocccco..', 'occvccoocccvccco..', '.occcccogoccccco..', '..occccogoccccco..', '...occcogocccoo...', '..ovvcoogoocvvo...', '..ovvo.ogo.ovvo...', '...oo..ooo..oo....'];
  const mothDown = ['..................', '.......ogo........', '...ooooogoooooo...', '..occcccogocccco..', '.occvcccogocvcccoo', 'occcccoogoocccccco', 'ovvcoo.ogo.oocvvo.', 'ovvo...ogo...ovvo.', 'oo.....ooo.....oo.'];
  return {
    fish: { skin: fish, skin2: fish.map((r, i) => (i >= 3 && i <= 5 ? '.' + r.slice(1) : r)), w: 22, h: 12 },
    diver: { skin: diver, skin2: diver.slice(0, 12).concat(['.....obbbbo.....', '.....obbbbo.....', '....oSSoSSo.....', '....ooooooo.....']), w: 16, h: 18 },
    clam: { skin: clam, skin2: clamOpen, w: 26, h: 12 },
    teeth: { skin: teeth, skin2: teethOpen, w: 18, h: 12 },
    owl: { skin: owl, w: 18, h: 15 },
    cannon: { skin: cannon, w: 20, h: 13 },
    beetle: { skin: beetle, w: 20, h: 10 },
    duck: { skin: duck, w: 18, h: 11 },
    frog: { skin: frog, skin2: frogLeap, w: 18, h: 10 },
    timer: { skin: timer, skin2: timer.slice(0, 14).concat(['...oSo.oSo.....', '..oooo.oooo....']), w: 13, h: 16 },
    toaster: { skin: toaster, skin2: toasterOpen, w: 23, h: 12 },
    moth: { skin: moth, skin2: mothDown, w: 18, h: 9 },
  };
})();

/* A level's toy: a skin, a way of behaving, and anything of its own. */
const TOY_SIZE = 1.5;                                  // big enough to read on a phone
const toyKind = (skin, base, o) => Object.assign({ base }, Skins[skin], { w: Math.round(Skins[skin].w * TOY_SIZE), h: Math.round(Skins[skin].h * TOY_SIZE) }, o);
