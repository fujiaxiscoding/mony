const TAU = Math.PI * 2;
export const point = (x, z, y = 0) => [179 + x + .5 * z, 401 + .092 * x - .52 * z - y];

export function shape(ctx, vertices, fill, stroke, width = 1) {
  ctx.beginPath();
  vertices.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function face(ctx, vertices, fill, stroke) {
  shape(ctx, vertices.map(v => point(...v)), fill, stroke, .65);
}

function box(ctx, x, z, w, d, h, colors, base = 0) {
  face(ctx, [[x, z, base], [x+w, z, base], [x+w, z, h], [x, z, h]], colors[0]);
  face(ctx, [[x+w, z, base], [x+w, z+d, base], [x+w, z+d, h], [x+w, z, h]], colors[1]);
  face(ctx, [[x, z, h], [x+w, z, h], [x+w, z+d, h], [x, z+d, h]], colors[2], '#a4a49855');
}

export function line(ctx, a, b, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function dot(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

function label(ctx, text, x, z, y, size, color) {
  ctx.save();
  ctx.transform(1, .092, 0, 1, ...point(x, z, y));
  ctx.fillStyle = color;
  ctx.font = '600 ' + size + 'px sans-serif';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const stone = ['#736e60', '#464a45', '#a4a18c'];
const tar = ['#2d3532', '#303735', '#545952'];
const amber = ['#c6a170', '#6e563f', '#d2ad80'];
const glass = ['#354446', '#232d31', '#64736c'];
const brick = ['#755748', '#493a35', '#8a7661'];
const officeLights = [];
const washerCenters = [];

function tower(ctx, x, z, w, d, floors, bays, pitch, palette, citi = false) {
  const roof = floors * pitch + 12;
  box(ctx, x, z, w, d, roof, palette);
  box(ctx, x + w * .16, z + d * .25, w * .42, d * .48, roof + 7, tar, roof);
  box(ctx, x + w * .62, z + d * .42, w * .23, d * .25, roof + 4, stone, roof);
  const rng = random(w * 73 + z);
  for (let row = 0; row < floors; row++) {
    const y = 12 + row * pitch;
    for (let col = 0; col < bays; col++) {
      const px = x + col * w / bays + 2;
      const span = w / bays - 3.2;
      const vertices = [[px,z,y],[px+span,z,y],[px+span,z,y+pitch-1.65],[px,z,y+pitch-1.65]];
      const shade = Math.floor(26 + rng() * 19 + row * .55);
      face(ctx, vertices, 'rgb(' + shade + ',' + (shade+10) + ',' + (shade+12) + ')');
      if (citi && rng() > .61) officeLights.push({ vertices, x: px, z, y, span, pitch, delay: rng(), phase: rng()*TAU });
    }
    for (let col = 0; col < 6; col++) {
      const pz = z + col * d / 6 + 1.5;
      const end = pz + d/6 - 2.6;
      face(ctx, [[x+w,pz,y],[x+w,end,y],[x+w,end,y+pitch-1.8],[x+w,pz,y+pitch-1.8]], rng() > .7 ? '#273a3d' : '#1c282a');
    }
  }
  if (citi) {
    for (let col = 0; col <= bays; col++) {
      const px = x + col * w / bays;
      line(ctx, point(px,z,5), point(px,z,roof-1), '#b8a890a8', 1.35);
    }
    box(ctx, x+4, z-3, w-8, 4, 8, tar);
    label(ctx, 'citi', x+10, z-3.1, 2.5, 7, '#c2c2ac');
  }
}

function rowhouse(ctx, x, z, w, d, h) {
  box(ctx, x, z, w, d, h, brick);
  box(ctx, x-1.5, z-1.5, w+3, d+3, h+3, stone, h-1);
  box(ctx, x+5, z+12, 5, 5, h+9, brick, h+3);
  for (let y = 4; y < h-3; y += 3) {
    line(ctx, point(x,z,y), point(x+w,z,y), '#bb9a753d', .65);
    for (let b = x + ((y - 4) % 2) * 4; b < x+w; b += 8) {
      line(ctx, point(b,z,y), point(b,z,y+2.7), '#bb9a753d', .55);
    }
  }
  for (let a = x+8; a < x+w-9; a += 15) {
    box(ctx,a,z-1,8,1,36,['#161f1e','#9a826c','#92806e'],24);
    box(ctx,a-1,z-2,10,2,24,stone,23);
    line(ctx, point(a+4,z-1,25), point(a+4,z-1,35), '#867663', .8);
  }
  box(ctx,x+4,z-1,w-8,1,15,tar,1);
}

function station(ctx) {
  const x = 264, w = 460;
  face(ctx, [[x,0,-8],[x+w,0,-8],[x+w,0,-61],[x,0,-61]], '#0c1211','#989480');
  face(ctx, [[x+9,0,-51],[x+w-7,0,-51],[x+w-16,0,-59],[x+15,0,-59]], '#48473d');
  for (let i = x + 12; i < x+w-7; i += 13) line(ctx,point(i,0,-51),point(i+4,0,-59),'#8f7e60',1.1);
  for (let y of [-53,-57]) line(ctx,point(x+8,0,y),point(x+w-9,0,y),'#9f9d88',1.15);
  face(ctx, [[x+9,0,-26],[x+w-9,0,-26],[x+w-9,0,-43],[x+9,0,-43]], '#41433c');
  for (let i = x+10; i < x+w-10; i+=9) line(ctx,point(i,0,-27),point(i,0,-43),'#a0a09344',.65);
  for (let y of [-27,-32,-37,-42]) line(ctx,point(x+9,0,y),point(x+w-9,0,y),'#a0a09355',.65);
  label(ctx, 'SOUTH FERRY', x+246, 0, -33, 6, '#aab4a6');
  for (let x of [289, 396, 512, 631, 712]) {
    line(ctx,point(x,0,-14),point(x,0,-52),'#44564c',3);
    line(ctx,point(x,0,-14),point(x,0,-52),'#708678',.8);
  }
  const entranceX = 481;
  box(ctx,entranceX,13,59,19,5,tar);
  for (let i=0;i<7;i++) line(ctx,point(entranceX+3,14+i*2,5),point(entranceX+56,14+i*2,5),'#b5aa90',1);
  box(ctx,entranceX,31,59,2,20,['#1b2724','#405747','#607160'],15);
  label(ctx,'SOUTH FERRY',entranceX+9,30.8,16.2,5.7,'#e1dfce');
  for (let x of [entranceX, entranceX+59]) {
    line(ctx,point(x,13,4),point(x,13,16),'#728470',1.9);
    line(ctx,point(x,13,16),point(x,31,20),'#728470',2);
    dot(ctx,...point(x,13,17),2.65,'#9ab593');
  }
}

const wheelCenter = point(638, 108, 94);
const wheelRadius = 83;

function laundryShop(ctx) {
  const x=371, z=77;
  rowhouse(ctx,x,z,100,43,52);
  box(ctx,x+1,z-4,98,4,25,['#303c3b','#202723','#57675e'],0);
  const steel=ctx.createLinearGradient(585,365,690,395);
  steel.addColorStop(0,'#e4dbbd');
  steel.addColorStop(.36,'#7f908a');
  steel.addColorStop(.56,'#b2b3a3');
  steel.addColorStop(1,'#626d69');
  for(let i=0;i<4;i++) {
    const px=x+5+i*18;
    box(ctx,px,z-5,16.6,3,20,[steel,'#4e5954','#a8ad9c'],1);
    const grain=random(i+140);
    for(let j=0;j<85;j++) {
      const sx=px+grain()*13, sy=2+grain()*17;
      line(ctx,point(sx,z-5,sy),point(sx+grain()*3,z-5,sy),'#f7efce42',.22);
    }
    washerCenters.push(point(px+8,z-5.1,9));
    label(ctx,'•••',px+2,z-5.2,17,2.5,'#2e3934');
  }
  box(ctx,x+80,z-5,13,2,23,glass,0);
  line(ctx,point(x+82,z-5.4,9),point(x+82,z-5.4,15),'#cccbb5',.8);
  box(ctx,x-1,z-7,102,7,31,['#5b7264','#344638','#92a087'],24);
  label(ctx,'S U S A N   L A U N D R O M A T',x+4,z-7.2,25.5,4.9,'#f3e1b8');
  for(let i=0;i<13;i++) for(let j=0;j<3;j++){
    const a=x+i*7.8, d=z-12+j*2.4;
    face(ctx,[[a,d,0],[a+7.55,d,0],[a+7.55,d+2.2,0],[a,d+2.2,0]],(i+j)%2?'#999584':'#697771');
  }
}

export function city(ctx, name) {
  if(name==='office') {
    tower(ctx,33,77,126,54,5,9,16,stone,true);
    // Exposed slab ends retain the rhythm of the original curtain wall.
    for(let level=0;level<3;level++){
      const y=12+level*16;
      box(ctx,125,63,34,14,y,stone,y-1.8);
      box(ctx,132,68,18,5,y+5,tar,y+4);
      box(ctx,140,69,5,.7,y+8,glass,y+5);
      line(ctx,point(134,69,y),point(134,69,y+4),'#625f50',.7);
    }
    return;
  }
  if(name==='laundry') { laundryShop(ctx); return; }
  if(name==='station') {
    box(ctx,264,0,460,47,-7,stone,-64);
    station(ctx);
    return;
  }
  box(ctx, 562, 76, 160, 83, 3, ['#57493b','#4b3b30','#8e765a']);
  for (let i = 0; i < 65; i++) {
    const z = 76+i*1.23;
    line(ctx,point(562,z,3.1),point(722,z,3.1),i%3 ? '#4d3c2d88' : '#be9c7377',.65);
  }
  // Small striped concessions sit beside the timber boardwalk.
  for (const [x,z,w,d] of [[567,87,25,13],[680,86,28,15],[694,125,21,14]]) {
    box(ctx,x,z,w,d,13,amber,3);
    box(ctx,x+2,z-1,w-4,2,10,tar,6);
    for (let stripe=0; stripe<w; stripe+=4) {
      const a = x+stripe;
      const b = Math.min(x+w,a+4);
      face(ctx,[[a,z-4,11],[b,z-4,11],[b,z+4,16],[a,z+4,16]],stripe%8 ? '#c6aa86' : '#884e42');
    }
  }
  for (let offset of [13, 0]) {
    const [cx, cy] = wheelCenter;
    const footA = point(590, 108+offset, 4), footB = point(674, 108+offset, 4);
    const hub=[cx+offset*.5,cy-offset*.52];
    for(const foot of [footA,footB]){
      line(ctx,foot,hub,'#364a46',4.7);
      line(ctx,[foot[0]-1,foot[1]],hub,'#a5ad93',1.15);
    }
    for(let bay=1;bay<5;bay++){
      const k=bay/5, next=(bay+1)/5;
      const along=(foot,q)=>[hub[0]+(foot[0]-hub[0])*q,hub[1]+(foot[1]-hub[1])*q];
      line(ctx,along(footA,k),along(footB,k),'#788d7a',.9);
      line(ctx,along(footA,k),along(footB,next),'#667d70',.8);
      line(ctx,along(footB,k),along(footA,next),'#667d70',.8);
    }
  }
}

function wheel(ctx, angle, light) {
  const [cx, cy] = wheelCenter;
  const at = (a, r, depth = 0) => [cx+Math.cos(a)*r+depth, cy+Math.sin(a)*r*.99+Math.cos(a)*r*.09-depth*.48];
  for (let depth of [8, 0]) {
    for (let radius of [wheelRadius, 67, 28]) {
      const points = Array.from({length: 64}, (_, i) => at(i*TAU/64, radius, depth));
      shape(ctx, points, null, depth ? '#3d514a' : '#979b78', radius === wheelRadius ? 1.9 : 1);
    }
    for (let i = 0; i < 16; i++) {
      const a = angle+i*TAU/16;
      line(ctx, at(a,9,depth),at(a,wheelRadius,depth),depth ? '#455c51' : '#808d70',.72);
      line(ctx,at(a,28,depth),at(a+.32,67,depth),'#788f746e',1);
      if (!depth) {
        const [x,y] = at(a+.15,51+13*Math.sin(a));
        shape(ctx,[[x-3,y],[x+3,y],[x+4,y+6],[x-4,y+6]], i%2 ? '#884840' : '#536d75','#b8ae91',.6);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const [x,y]=at(angle+i*TAU/8,wheelRadius);
    line(ctx,[x,y],[x,y+4],'#c5b99a',.9);
    shape(ctx,[[x-4,y+4],[x+4,y+4],[x+3,y+10],[x-3,y+10]],'#c7c1a7','#6e7469',.8);
  }
  if (light > 0) {
    ctx.save();
    ctx.globalAlpha = light;
    ctx.shadowColor = '#ffc484';
    ctx.shadowBlur = 6;
    for(let i=0;i<48;i++) dot(ctx,...at(angle+i*TAU/48,80),1.15,'#ffcc91');
    ctx.restore();
  }
  dot(ctx,cx,cy,9,'#384846');
  dot(ctx,cx,cy,5,'#b7a988');
  label(ctx,'WONDER WHEEL',602,106,84,6.1,'#eee0bd');
}

function train(ctx, travel, light, motion) {
  if (light <= 0) return;
  ctx.save();
  shape(ctx, [[268,0,-16],[718,0,-16],[718,0,-59],[268,0,-59]].map(v=>point(...v)),null,null);
  ctx.clip();
  ctx.globalAlpha = light;
  const x = motion ? 755 - travel%840 : 413;
  for (let i = 0; i < 3; i++) {
    const start = x + i * 103;
    box(ctx,start,0,99,4,-35,['#90978f','#596360','#c1bbb1'],-52);
    line(ctx,point(start,0,-48),point(start+99,0,-48),'#444f48',2);
    for (let j=0;j<6;j++) {
      const a=start+5+j*15;
      face(ctx,[[a,0,-44],[a+10,0,-44],[a+10,0,-38],[a,0,-38]],'#dec397');
    }
    line(ctx,point(start+32,0,-36),point(start+32,0,-50),'#464d48',.8);
  }
  dot(ctx,...point(x+2,0,-47),2,'#fff0c2');
  ctx.restore();
}

export function life(ctx, name, progress, angle, time, travel, motion, ease) {
  if (name==='office') for (const pane of officeLights) {
    const lit = ease(.23+pane.delay*.33,.58+pane.delay*.29,progress);
    if (!lit) continue;
    const {x,z,y,span,pitch} = pane;
    face(ctx,pane.vertices,'rgba(233,185,117,'+ (lit*.78) +')');
    face(ctx,[[x+1,z,y],[x+span-1,z,y],[x+span-1,z,y+1.4],[x+1,z,y+1.4]],'#56473b');
    dot(ctx,...point(x+span*.63,z,y+pitch*.42),.95,'rgba(207,236,225,'+lit+')');
    const offset = Math.sin(time*.7+pane.phase)*span*.16;
    line(ctx,point(x+span*.3+offset,z,y+.8),point(x+span*.3+offset,z,y+pitch*.56),'rgba(59,52,46,'+lit*.8+')',1.25);
  }
  const laundry = ease(.33,.78,progress);
  if (name==='laundry') for (const [x,y] of washerCenters) {
    dot(ctx,x,y,6.6,'#343e3a');
    dot(ctx,x,y,6.1,'#c5c4ae');
    const lens=ctx.createRadialGradient(x-2,y-3,.2,x,y,5.6);
    lens.addColorStop(0,'#758b89'); lens.addColorStop(.45,'#354244'); lens.addColorStop(1,'#192629');
    dot(ctx,x,y,5.4,lens);
    for(let i=0;i<3;i++){
      const a=time*1.4+i*TAU/3;
      dot(ctx,x+Math.cos(a)*2.5,y+Math.sin(a)*2.4,1.7,i%2?'#596661':'#81776a');
    }
    ctx.beginPath(); ctx.arc(x,y,4.8,3.42,4.98);
    ctx.strokeStyle='rgba(232,237,213,'+(.52+laundry*.42)+')';ctx.lineWidth=.8;ctx.stroke();
  }
  if(name==='wheel') wheel(ctx, angle, ease(.48,.90,progress));
  if(name!=='station') return;
  const stationLight = ease(.49,.87,progress);
  if (stationLight) {
    ctx.save();
    ctx.globalAlpha = stationLight;
    for (let x = 300; x < 724; x += 40) {
      const [px,py] = point(x,0,-18);
      const glow = ctx.createRadialGradient(px,py,0,px,py,17);
      glow.addColorStop(0,'#ead8a788'); glow.addColorStop(1,'#ead8a700');
      dot(ctx,px,py,17,glow);
      line(ctx,[px-7,py],[px+7,py+1.3],'#e3d0a1',1.2);
    }
    ctx.restore();
  }
  train(ctx,travel,ease(.58,.90,progress),motion);
}
