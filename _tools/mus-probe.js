window.MP = (() => {
  const SR = 44100;
  const hp = (x, fc = 300) => { const w = 2*Math.PI*fc/SR, al = Math.sin(w)/(2*Math.SQRT1_2), c = Math.cos(w), a0 = 1+al;
    const b0=(1+c)/2/a0,b1=-(1+c)/a0,b2=b0,a1=-2*c/a0,a2=(1-al)/a0; const y=new Float32Array(x.length); let x1=0,x2=0,y1=0,y2=0;
    for (let i=0;i<x.length;i++){const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v;} return y; };
  const render = async (fn, secs) => { const oc = new OfflineAudioContext(1, Math.ceil(SR*secs), SR);
    const keep = { ctx: Audio2.ctx, bus: Audio2.bus, musicGain: Audio2.musicGain, musicOut: Audio2.musicOut, sfx: Audio2.sfx, noise: Audio2.noise, muted: Audio2.muted, rng: Audio2.rng, musicOn: Audio2.musicOn, sfxOn: Audio2.sfxOn };
    let s = 1; Audio2.rng = () => { s = (s*16807)%2147483647; return s/2147483647; };
    Audio2.ctx = null; Audio2.muted = false; Audio2.musicOn = true; Audio2.sfxOn = true; Audio2.init(oc); fn(); const b = await oc.startRendering(); Object.assign(Audio2, keep); return b.getChannelData(0).slice(); };
  const peak = x => { let p=0; for (const v of x) p=Math.max(p,Math.abs(v)); return p; };
  const rms = (x,a=0,b=x.length) => { let e=0; for (let i=a;i<b;i++) e+=x[i]*x[i]; return Math.sqrt(e/(b-a)); };
  const db = v => +(20*Math.log10(v)).toFixed(1);
  const BAR8 = () => Music.LEN*Music.STEP;
  const stats = x => { const n = Math.round(SR*BAR8()), W = Math.round(SR*0.035), wins=[]; for (let i=0;i+W<n;i+=W) wins.push(rms(x,i,i+W)); wins.sort((a,b)=>a-b); return { peak: db(peak(x)), rms: db(rms(x,0,n)), med: db(wins[wins.length>>1]) }; };
  async function probe(sk, layer = 1) {
    const out = {};
    for (const p of [null, 'lead','bass','arp','kick','snare','hat','tin']) out[p || 'ALL'] = stats(hp(await render(() => Music.bookAhead(Music.LEN, p, { sketch: sk, layer }), BAR8() + 0.3)));
    return out;
  }
  return { probe };
})();
