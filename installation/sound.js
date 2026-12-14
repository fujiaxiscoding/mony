// The field recordings are bundled with the exhibit. See audio/CREDITS.txt.
function emergence(p, start, end) {
  const x = Math.max(0, Math.min(1, (p-start)/(end-start)));
  return x*x*(3-2*x);
}

export function makeSound() {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  const limiter = audio.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.ratio.value = 4;
  master.connect(limiter).connect(audio.destination);

  function move(param, target, seconds = .18) {
    param.setTargetAtTime(target, audio.currentTime, seconds);
  }

  function channel(pan) {
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = .55;
    const gain = audio.createGain();
    gain.gain.value = 0;
    const position = audio.createStereoPanner();
    position.pan.value = pan;
    filter.connect(gain).connect(position).connect(master);
    return { filter, gain, position };
  }

  const water = channel(-.05);
  const office = channel(-.62);
  const washer = channel(.54);
  const park = channel(.27);
  const train = channel(-.23);

  const noise = audio.createBuffer(1, audio.sampleRate*4, audio.sampleRate);
  const samples = noise.getChannelData(0);
  let brown = 0;
  for(let i=0;i<samples.length;i++) {
    brown = .978*brown + .056*(Math.random()*2-1);
    samples[i]=brown;
  }
  // The background layers stay quiet enough to leave room for individual keys.
  function bed(bus, hz, level, sine) {
    const source=sine ? audio.createOscillator() : audio.createBufferSource();
    if(sine) source.frequency.value=hz;
    else { source.buffer=noise; source.loop=true; }
    const band=audio.createBiquadFilter();
    band.type='lowpass';
    band.frequency.value=hz*2;
    const gain=audio.createGain();
    gain.gain.value=level;
    source.connect(band).connect(gain).connect(bus.filter);
    source.start();
  }
  bed(water,185,.92,false);
  bed(water,68,.026,true);
  bed(office,315,.16,false);
  bed(washer,92,.034,true);

  // A lightly resonant bearing surfaces between the playground calls.
  const axle=audio.createBufferSource();
  axle.buffer=noise;
  axle.loop=true;
  const bearing=audio.createBiquadFilter();
  bearing.type='bandpass';
  bearing.Q.value=5;
  const creak=audio.createGain();
  creak.gain.value=0;
  axle.connect(bearing).connect(creak).connect(park.filter);
  axle.start();

  // A short, filtered early reflection places the wheel behind the
  // storefront. The park retains its quieter intervals between calls.
  const echo=audio.createDelay(.3);
  echo.delayTime.value=.085;
  const returnGain=audio.createGain();
  returnGain.gain.value=.12;
  const farWall=audio.createStereoPanner();
  farWall.pan.value=-.18;
  park.gain.connect(echo).connect(returnGain).connect(farWall).connect(master);

  const tracks=[
    ['keyboard',office], ['washer',washer], ['playground',park], ['subway',train]
  ];
  const buffers=new Map();
  let loading=null, started=false, enabled=false;
  let timer=0, suspendTimer=0, version=0;
  let progress=0, travel=0, reduced=false;

  async function prepare() {
    await Promise.all(tracks.map(async ([name])=>{
      if(buffers.has(name)) return;
      const url=new URL('./audio/'+name+'.wav',import.meta.url);
      const response=await fetch(url);
      if(!response.ok) throw new Error('Unable to load '+name);
      buffers.set(name,await audio.decodeAudioData(await response.arrayBuffer()));
    }));
    if(started) return;
    for(const [name,bus] of tracks) {
      const source=audio.createBufferSource();
      source.buffer=buffers.get(name);
      source.loop=true;
      source.connect(bus.filter);
      source.start();
    }
    started=true;
  }

  function layer(bus, amount, level, ceiling) {
    move(bus.gain.gain,amount*level);
    move(bus.filter.frequency,210+Math.pow(amount,1.18)*(ceiling-210),.26);
  }
  function mix() {
    const t=audio.currentTime;
    const work=emergence(progress,.18,.49);
    const laundry=emergence(progress,.37,.72);
    const carnival=emergence(progress,.29,.67);
    const station=emergence(progress,.57,.93);
    const phase=reduced ? (t*.119)%1 : (travel%840)/840;
    const pass=emergence(phase,.015,.26)*(1-emergence(phase,.77,.985));
    move(water.gain.gain,.38*(1-progress)+.07);
    move(water.filter.frequency,200+65*Math.sin(t*.23));
    layer(office,work,.55*(.76+.24*Math.sin(t*.47)),5100);
    layer(washer,laundry,.48,4100);
    const turn=t*1.12;
    move(bearing.frequency,510+125*Math.sin(turn));
    move(creak.gain,.028+.52*Math.pow(Math.max(0,Math.sin(turn)),4));
    layer(park,carnival,.44*(.82+.18*Math.sin(t*.29+.7)),3400);
    layer(train,station,(.045+.32*pass),2300);
    move(train.position.pan,.12-phase*.73);
  }

  return {
    setScene(p,position,reduceMotion) { progress=p; travel=position; reduced=reduceMotion; },
    async setEnabled(value) {
      const turn=++version;
      enabled=value;
      clearTimeout(suspendTimer);
      if(!value) {
        clearInterval(timer); timer=0;
        move(master.gain,0,.047);
        suspendTimer=setTimeout(()=>{
          if(!enabled && turn===version) audio.suspend().catch(()=>{});
        },360);
        return;
      }
      // Resume inside the user gesture before waiting on any I/O.
      const resumed=audio.resume();
      loading ??= prepare().catch(error=>{loading=null;throw error;});
      await Promise.all([resumed,loading]);
      if(!enabled || turn!==version) return;
      mix();
      if(!timer) timer=setInterval(mix,65);
      move(master.gain,.79,.26);
    }
  };
}
