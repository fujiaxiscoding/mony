import { random, dot, line } from './city.js';
import { makeFragments } from './fragments.js';
import { makeWater } from './water.js?v=7';
import { makeSound } from './sound.js';

const canvas = document.querySelector('canvas');
const hold = document.querySelector('.hold');
const soundToggle = document.querySelector('.sound');
const ctx = canvas.getContext('2d', { alpha: false });
const paintFragments = makeFragments();
const scene = document.createElement('canvas');
const sceneInk = scene.getContext('2d');
const mistPlate = document.createElement('canvas');
mistPlate.width=108;
mistPlate.height=60;
const mistInk=mistPlate.getContext('2d');
const WIDTH = 1200, HEIGHT = 660;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const lowPower = (navigator.hardwareConcurrency || 8) < 5 || navigator.connection?.saveData;
const renderWater = makeWater();
const rng = random(2140);
const particles = Array.from({length: lowPower ? 65 : 200}, () => ({
  x: rng()*968, y: rng()*474, speed: 1+rng()*6, radius: .25+rng()*1.2, alpha: .06+rng()*.36
}));
const beads = Array.from({length: 112}, () => ({
  x: 115+rng()*970, y: 81+rng()*440, r: .21+rng()*1.7, a: .08+rng()*.42
})).filter(({x,y}) => x < 169 || x > 1024 || y < 112 || y > 483);

let memoryProgress = 0;
let tideSpeed = 0;
let afterTide = 0;
// Two waves may cross when someone releases and immediately holds again.
const ripples=[new Float32Array([.5,-80,0]),new Float32Array([.5,-80,0])];
let contactX=.5;
function disturb(sign) {
  if(motion.matches) return;
  const oldest=ripples.shift();
  oldest.set([contactX,elapsed,sign]);
  ripples.push(oldest);
}
let pointer = null;
let finger = null;
let key = null;
let elapsed = 0;
let activity = 0;
let angle = 0;
let travel = 0;
let animated = 0;
let lastFrame = null;
let frameId = 0;
let sound;
let audioEnabled = false;

function ease(a,b,value) {
  const t = Math.min(1,Math.max(0,(value-a)/(b-a)));
  return t*t*(3-2*t);
}

function gradient(context,x1,y1,x2,y2,stops) {
  const color = context.createLinearGradient(x1,y1,x2,y2);
  stops.forEach(([n,c]) => color.addColorStop(n,c));
  return color;
}

function chamber(context, inset = 0) {
  const phase = motion.matches ? 0 : elapsed*.21;
  const surge = Math.sin(phase)*19 + 8*Math.sin(phase*1.83+.6) + 6*memoryProgress;
  context.save();
  context.translate(600,325);
  context.scale(1-inset/510,1-inset/260);
  context.translate(-600,-325);
  context.beginPath();
  context.moveTo(185,80);
  context.bezierCurveTo(345,92+surge,442,41-surge,641,63);
  context.bezierCurveTo(800,85+surge,888,83,1000,74);
  context.bezierCurveTo(1102,61,1120,151,1107,268+surge);
  context.bezierCurveTo(1090,382,1133,528,1043,557);
  context.bezierCurveTo(905,598-surge,783,550+surge,608,569);
  context.bezierCurveTo(430,590+surge,307,550,179,565);
  context.bezierCurveTo(85,569,83,478,97,365);
  context.bezierCurveTo(115,237,62,85,185,80);
  context.closePath();
  context.restore();
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 3, 2200 / Math.max(1, canvas.clientWidth));
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.max(1,Math.round(width*dpr));
  canvas.height = Math.max(1,Math.round(height*dpr));
  scene.width=canvas.width;
  scene.height=canvas.height;
  sceneInk.setTransform(scene.width/WIDTH,0,0,scene.height/HEIGHT,0,0);
  ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
  requestFrame();
}

function draw() {
  const p=memoryProgress;
  const t=motion.matches ? 0 : elapsed;
  sceneInk.clearRect(0,0,WIDTH,HEIGHT);
  paintFragments(sceneInk,p,t,angle,animated,travel,!motion.matches,ease);
  if(renderWater && renderWater(ctx,scene,t,p,afterTide,ripples)) {
    // Suspended motes describe the current in front of the refracted plate.
    for(const speck of particles) {
      const x=155+(speck.x*.9+t*speck.speed*.5)%879+Math.sin(t*.22+speck.y*.012)*8;
      const y=116+(speck.y+t*speck.speed*.45)%418+Math.cos(t*.18+x*.01)*3;
      const level=HEIGHT*(.12+.825*ease(.12,1,p));
      const opacity=ease(level+6,level+43,y)*ease(126,180,x)*(1-ease(1010,1055,x));
      if(opacity>.01) dot(ctx,x,y,speck.radius,'rgba(187,211,193,'+speck.alpha*opacity*.56+')');
    }
  } else {
    drawCanvasWater();
  }
  drawLights(t,p);
}

function drawCanvasWater() {
  const p = memoryProgress;
  const t = motion.matches ? 0 : elapsed;
  const clear = ease(.025,.58,p);
  const warmth = ease(.14,.91,p);
  const waterline = 105+496*ease(.12,1,p);
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,WIDTH,HEIGHT);

  const aura = ctx.createRadialGradient(599,312,75,599,312,575);
  aura.addColorStop(0,'#182826');
  aura.addColorStop(.62,'#0a1212');
  aura.addColorStop(1,'#000');
  ctx.save();
  ctx.translate(0,56);
  ctx.scale(1,.87);
  ctx.fillStyle = aura;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.restore();

  ctx.save();
  chamber(ctx);
  ctx.clip();
  const tank = ctx.createRadialGradient(559,170,10,601,319,640);
  tank.addColorStop(0, '#24332f');
  tank.addColorStop(.52, '#121e1c');
  tank.addColorStop(1, '#030606');
  ctx.fillStyle = tank;
  ctx.fillRect(60,35,1080,570);

  const sun = ctx.createRadialGradient(398,111,2,505,230,490);
  sun.addColorStop(0,'#b9ac8580');
  sun.addColorStop(.5,'#aaa17e20');
  sun.addColorStop(1,'#9b936c00');
  ctx.globalAlpha = .14+.72*warmth;
  ctx.fillStyle = sun;
  ctx.fillRect(60,35,1080,570);
  ctx.globalAlpha = 1;

  if(clear<1) {
    mistInk.clearRect(0,0,mistPlate.width,mistPlate.height);
    mistInk.drawImage(scene,0,0,mistPlate.width,mistPlate.height);
    ctx.globalAlpha=1-clear;
    ctx.drawImage(mistPlate,0,0,WIDTH,HEIGHT);
  }
  ctx.globalAlpha=clear;
  ctx.drawImage(scene,0,0,WIDTH,HEIGHT);
  ctx.globalAlpha=1;
  // Behind the meniscus, short bands displace only the submerged geometry.
  const wave = x => waterline + 8*Math.sin(x*.008+t*.28) + 2*Math.sin(x*.026-t*.33);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(75,wave(75));
  for(let x=82;x<=1130;x+=7) ctx.lineTo(x,wave(x));
  ctx.lineTo(1130,660);
  ctx.lineTo(75,660);
  ctx.closePath();
  ctx.clip();
  const px=scene.height/HEIGHT;
  ctx.globalAlpha=.63*clear;
  for(let y=Math.max(60,Math.floor(waterline-12));y<576;y+=6) {
    const shift=Math.sin(y*.112+t*.74)*2.25+Math.sin(y*.036-t*.51)*1.65;
    ctx.drawImage(scene,0,y*px,scene.width,6*px,shift,y,WIDTH,6);
  }
  ctx.globalAlpha=1;
  ctx.fillStyle = gradient(ctx,0,waterline,0,Math.max(waterline+1,584),[
    [0,'rgba(49,90,82,'+(.28-.14*clear)+')'], [.46,'rgba(10,29,30,.43)'], [1,'rgba(2,10,12,.62)']
  ]);
  ctx.fillRect(90,60,1020,545);
  ctx.globalCompositeOperation = 'screen';
  // Soft caustic pools drift through the water without a hard beam silhouette.
  for (let i=0;i<3;i++) {
    ctx.save();
    ctx.translate(270+i*270+Math.sin(t*.19+i)*39,waterline+55);
    ctx.rotate(-.39);
    ctx.scale(1,3.4);
    const pool=ctx.createRadialGradient(0,0,0,0,0,67);
    pool.addColorStop(0,'#b3cab51a'); pool.addColorStop(.36,'#8aaea214');
    pool.addColorStop(1,'#8aaea200');
    ctx.fillStyle=pool; ctx.fillRect(-67,-67,134,134);
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const particle of particles) {
    const x = 112+(particle.x+t*particle.speed*.36)%968;
    const y = 94+(particle.y+t*particle.speed)%474;
    dot(ctx,x,y,particle.radius,'rgba(176,210,191,'+(particle.alpha*(1-clear*.77))+')');
  }
  ctx.restore();

  if (p < .985) {
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      for(let x=90;x<1115;x+=6) ctx.lineTo(x,wave(x)+j*1.35);
      ctx.strokeStyle = gradient(ctx,90,0,1110,0,[[0,'#c3d8ca03'],[.25,'#9fcbb23c'],[.58,'#d3e8d01a'],[.87,'#cadbd630'],[1,'#b6cbb90a']]);
      ctx.lineWidth = j===0 ? 1.15 : .5;
      ctx.globalAlpha = (1-p) * (1-j*.18);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Grazing light is mostly visible at the thick edges of the vessel.
  for(const bead of beads) {
    dot(ctx,bead.x,bead.y,bead.r,'rgba(132,175,164,'+bead.a*.35+')');
    dot(ctx,bead.x-.35,bead.y-.42,bead.r*.28,'rgba(213,224,217,'+bead.a+')');
  }
  ctx.fillStyle = gradient(ctx,88,0,1112,0,[[0,'#809a916e'],[.025,'#92c0af28'],[.075,'#32463e03'],[.23,'#96b1a500'],[.84,'#b3c5bb00'],[.964,'#aacdc62b'],[1,'#4d6c676f']]);
  ctx.fillRect(60,35,1080,570);
  ctx.fillStyle = gradient(ctx,0,65,0,585,[[0,'#c3d5ce49'],[.02,'#abcbc221'],[.07,'#92ada600'],[.81,'#09141200'],[.98,'#050e0eda'],[1,'#80978c20']]);
  ctx.fillRect(60,35,1080,570);
  ctx.restore();

  // Broad grazing reflections narrow into bright crests on the liquid rim.
  ctx.save();
  chamber(ctx);
  ctx.clip();
  const glint = gradient(ctx,118,68,1000,574,[[0,'#d4e2d4'],[.17,'#c4b1a3'],[.29,'#577774'],[.45,'#151920'],[.66,'#313e43'],[.83,'#b4a09b'],[1,'#95b5a8']]);
  for (let k=24;k>=1;k--) {
    chamber(ctx);
    ctx.strokeStyle=glint;
    ctx.lineWidth=k*1.8;
    ctx.globalAlpha=.014+.034*(1-k/25);
    ctx.stroke();
  }
  ctx.restore();
}

// Sample letterforms once, then let each point follow its own tidal orbit.
function makeLights() {
  const mask=document.createElement('canvas');
  mask.width=300;
  mask.height=36;
  const ink=mask.getContext('2d');
  ink.font='bold 28px monospace';
  ink.fillText('New York 2026',0,28);
  const pixels=ink.getImageData(0,0,300,36).data;
  const lights=[];
  for(let y=2;y<32;y+=3) for(let x=0;x<295;x+=3) {
    if(pixels[(y*300+x)*4+3]<86) continue;
    const a=(x/214)*Math.PI*2-.5+rng()*.17;
    // A rounded rectangular orbit keeps the scattered lights close to the perimeter.
    const orbit = v => Math.sign(v)*Math.pow(Math.abs(v),.49);
    lights.push({x:600+535*orbit(Math.cos(a)),y:325+286*orbit(Math.sin(a)),
      tx:462+x*1.36,ty:596+y*1.36,phase:rng()*6.28,r:.6+rng()*.85});
  }
  return lights;
}
const lights=makeLights();
function drawLights(t,p) {
  const gather=ease(.18,.96,p);
  for(const light of lights) {
    const phase=t*.26+light.phase;
    const arc=Math.sin(gather*Math.PI);
    const x=light.x+(light.tx-light.x)*gather+Math.sin(phase)*9*(1-gather)
      +arc*(light.ty-light.y)*.21;
    const y=light.y+(light.ty-light.y)*gather+Math.cos(phase)*6*(1-gather)
      -arc*(light.tx-light.x)*.15;
    ctx.globalAlpha=.33+.24*Math.sin(phase)+.34*gather;
    dot(ctx,x,y,light.r*2.8,'#8ed9c024');
    dot(ctx,x,y,light.r,'#b5dfca');
  }
  ctx.globalAlpha=1;
}

function requestFrame() {
  if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame);
}

function frame(now) {
  frameId = 0;
  const held = pointer !== null || finger !== null || key !== null;
  const dt = lastFrame === null ? 0 : Math.min((now-lastFrame)/1000,.08);
  if (lowPower && lastFrame !== null && now-lastFrame < 29) {
    requestFrame();
    return;
  }
  lastFrame = now;
  elapsed += dt;
  const desiredSpeed=held ? 1/8.5 : -1/10.5;
  tideSpeed+=(desiredSpeed-tideSpeed)*(1-Math.exp(-dt*4.4));
  memoryProgress=Math.min(1,Math.max(0,memoryProgress+dt*tideSpeed));
  if(memoryProgress===0 || memoryProgress===1) tideSpeed=0;
  afterTide+=(memoryProgress-afterTide)*(1-Math.exp(-dt*.76));
  const target = ease(.32,.86,memoryProgress);
  activity += (target-activity)*(1-Math.exp(-dt*2.4));
  if (!motion.matches) {
    angle += dt*.105*activity;
    animated += dt*activity;
    travel += dt*105*activity;
  }
  sound?.setScene(memoryProgress,travel,motion.matches);
  draw();
  if (!motion.matches || Math.abs(afterTide-memoryProgress)>.002 || (held ? memoryProgress < 1 : memoryProgress > 0)) requestFrame();
  else lastFrame = null;
}

// Safari can extend a selection from nearby text into the canvas.
document.addEventListener('selectstart',event => event.preventDefault(),true);
document.addEventListener('contextmenu',event => event.preventDefault(),true);
document.addEventListener('selectionchange',() => {
  const selection=window.getSelection();
  if(selection && !selection.isCollapsed) selection.removeAllRanges();
});

function endPointer(event) {
  if (event.pointerId !== pointer) return;
  pointer = null;
  disturb(-.62);
  requestFrame();
}

for (const surface of [canvas,hold]) {
  surface.addEventListener('pointerdown',event => {
    if (event.pointerType === 'touch' || event.button !== 0 || pointer !== null || !event.isPrimary) return;
    event.preventDefault();
    pointer = event.pointerId;
    const bounds=canvas.getBoundingClientRect();
    contactX=surface===canvas ? (event.clientX-bounds.left)/bounds.width : .5;
    disturb(1);
    surface.setPointerCapture(pointer);
    requestFrame();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']) surface.addEventListener(type,endPointer);
  surface.addEventListener('touchstart',event => {
    // WebKit can start text selection unless the native touch itself is canceled.
    event.preventDefault();
    if(finger !== null || pointer !== null) return;
    const touch=event.changedTouches[0];
    finger=touch.identifier;
    const bounds=canvas.getBoundingClientRect();
    contactX=surface===canvas ? (touch.clientX-bounds.left)/bounds.width : .5;
    disturb(1);
    requestFrame();
  },{passive:false});
}
for(const type of ['touchend','touchcancel']) {
  window.addEventListener(type,event => {
    if(finger === null || !Array.from(event.changedTouches).some(touch=>touch.identifier===finger)) return;
    finger=null;
    disturb(-.62);
    requestFrame();
  });
}
hold.addEventListener('keydown', event => {
  if (!['Space','Enter'].includes(event.code) || event.altKey || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  if (event.repeat) return;
  contactX=.5;
  disturb(1);
  key=event.code;
  requestFrame();
});
window.addEventListener('keyup', event => {
  if (key !== event.code) return;
  event.preventDefault();
  key=null;
  disturb(-.62);
  requestFrame();
});
hold.addEventListener('blur', () => { key=null; requestFrame(); });
function release() { pointer=null; finger=null; key=null; requestFrame(); }
window.addEventListener('blur',release);
function showSoundState(label) {
  soundToggle.textContent=label;
  soundToggle.setAttribute('aria-pressed',String(audioEnabled));
}
let soundChange=0;
async function applySound() {
  const change=++soundChange;
  try {
    if(audioEnabled) sound ??= makeSound();
    sound?.setScene(memoryProgress,travel,motion.matches);
    await sound?.setEnabled(audioEnabled && !document.hidden);
    if(change===soundChange) showSoundState(audioEnabled ? 'Sound on' : 'Sound off');
  } catch {
    if(change!==soundChange) return;
    audioEnabled=false;
    await sound?.setEnabled(false);
    showSoundState('Retry sound');
  }
}
window.addEventListener('pagehide',()=>{
  release(); audioEnabled=false; applySound();
});
document.addEventListener('visibilitychange', () => {
  release();
  lastFrame=null;
  applySound();
});
motion.addEventListener('change',requestFrame);
soundToggle.addEventListener('click', () => {
  audioEnabled=!audioEnabled;
  showSoundState(audioEnabled ? 'Opening sound…' : 'Sound off');
  applySound();
});

new ResizeObserver(resize).observe(canvas);
resize();

const landscape=matchMedia('(orientation: landscape)');
landscape.addEventListener('change',()=>{
  if(motion.matches) return;
  canvas.getAnimations().forEach(animation=>animation.cancel());
  // Reframe the live scene without replacing it or resetting its tide.
  canvas.animate([
    {transform:'scale(.91,.96)',opacity:.7},
    {transform:'scale(1.015,1)',opacity:1,offset:.73},
    {transform:'scale(1)',opacity:1}
  ],{duration:620,easing:'cubic-bezier(.2,.72,.24,1)'});
});
