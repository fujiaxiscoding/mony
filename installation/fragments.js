import {city, life, random, shape, line} from './city.js';

// Anchors share the miniature's oblique projection. Landings have their own
// depth, travel distance and tidal threshold.
const fragments = [
  {name:'wheel', anchor:[879,424], ground:[686,319], drift:[113,-45], tilt:.105, scale:.93, width:194, depth:35, settle:[.13,.46], crop:[775,198,240,251]},
  {name:'office', anchor:[319,368], ground:[386,369], drift:[-58,-58], tilt:-.14, scale:1.47, width:151, depth:28, settle:[.08,.39], crop:[239,228,183,166]},
  {name:'station', anchor:[671,510], ground:[487,516], drift:[-104,-78], tilt:.083, scale:.87, width:465, depth:32, settle:[.55,.93], crop:[423,388,535,165]},
  {name:'laundry', anchor:[642,403], ground:[876,452], drift:[-35,-42], tilt:-.09, scale:1.85, width:108, depth:23, settle:[.32,.69], crop:[567,307,154,127]}
];

function tideBed() {
  const bed=document.createElement('canvas');
  bed.width=1000; bed.height=295;
  const ink=bed.getContext('2d');
  const data=ink.createImageData(bed.width,bed.height);
  const rng=random(90214);
  for(let y=0;y<bed.height;y++) for(let x=0;x<bed.width;x++) {
    const sx=x+100, sy=y+261;
    const bend=Math.sin(sx*.018+sy*.031)*.037+Math.sin(sx*.044-sy*.082)*.016;
    let distance=3;
    for(const f of fragments) {
      const dx=(sx-f.ground[0])/(f.width*f.scale*.65+25);
      const dy=(sy-f.ground[1]-.081*(sx-f.ground[0]))/(f.depth*f.scale*.92+10);
      distance=Math.min(distance,Math.sqrt(dx*dx+dy*dy));
    }
    // Continuous banks converge around a meandering intertidal channel.
    const bankY=418+.14*(sx-580)+26*Math.sin(sx*.012);
    const channel=22+9*Math.sin(sx*.019);
    const outer=Math.pow((sx-602)/473,2)+Math.pow((sy-425-.065*(sx-602))/119,2);
    const incision=Math.max(0,1-Math.abs(sy-bankY)/channel);
    distance=Math.min(distance,outer*.81+.34+incision*.58);
    distance+=bend;
    if(distance>1.23) continue;
    const shore=Math.min(1,Math.max(0,(1.22-distance)*5));
    const lamina=Math.sin(distance*126+Math.sin(sx*.016)*2);
    const r=rng();
    const luminance=42+(1-distance)*24+lamina*4+(r-.5)*24+Math.sin(sx*.023+sy*.062)*4;
    const i=(y*1000+x)*4;
    data.data[i]=luminance*1.13;
    data.data[i+1]=luminance*1.09;
    data.data[i+2]=luminance*.89;
    data.data[i+3]=Math.round(shore*235);
  }
  ink.putImageData(data,0,0);
  return bed;
}

function brokenFoundation(ctx,f,seed) {
  const rng=random(seed);
  const [cx,cy]=f.anchor, w=f.width*.5, d=f.depth;
  const hull=[];
  for(let i=0;i<48;i++) {
    const a=i*Math.PI/24;
    const x=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.52)*w+(rng()-.5)*7;
    const y=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.7)*d*.55;
    hull.push([cx+x,cy+x*.092+y-d*.37]);
  }
  shape(ctx,hull,'#898373','#b8ad9166',.6);
  const bottom=hull.map(([x,y])=>[x-2+rng()*2,y+3+rng()*6]);
  for(let i=0;i<24;i++) {
    shape(ctx,[hull[i],hull[i+1],bottom[i+1],bottom[i]],i%3?'#615b4f':'#787363');
    line(ctx,bottom[i],bottom[i+1],'#ad9f8059',.65);
    if(i%4===1) line(ctx,bottom[i],[bottom[i][0]-2,bottom[i][1]+3+rng()*4],'#736457',.8);
  }
}

function makePlate(f,i) {
  const [x,y,w,h]=f.crop, dpi=2;
  const plate=document.createElement('canvas');
  plate.width=w*dpi; plate.height=h*dpi;
  const ink=plate.getContext('2d');
  ink.setTransform(dpi,0,0,dpi,-x*dpi,-y*dpi);
  brokenFoundation(ink,f,180+i);
  city(ink,f.name);
  ink.globalCompositeOperation='source-atop';
  const rng=random(2140+i);
  for(let j=0;j<w*h*.4;j++) {
    ink.fillStyle=rng()>.51?'#f7e6c035':'#100f1c35';
    ink.fillRect(x+rng()*w,y+rng()*h,rng()*.9+.25,rng()*1.1+.2);
  }
  const shade=ink.createLinearGradient(x,y,x+w*.8,y+h);
  shade.addColorStop(0,'#f8dca543'); shade.addColorStop(.54,'#a19d8d0a'); shade.addColorStop(1,'#19101c52');
  ink.fillStyle=shade; ink.fillRect(x,y,w,h);
  return plate;
}

// Low spots retain a shallow film. Its footprint contracts as the exposed
// bank dries; a skewed, attenuated image of the nearby façade stays in it.
function puddle(ctx,f,plate,p,t,ease) {
  const exposed=ease(f.settle[0],.94,p);
  if(!exposed) return;
  const [gx,gy]=f.ground;
  ctx.save();
  ctx.translate(gx+f.width*f.scale*.15,gy+f.depth*f.scale*.4+7);
  const width=f.width*f.scale*(.49-.14*exposed);
  const depth=5+f.depth*.26;
  ctx.transform(1,.084,0,1,0,0);
  ctx.beginPath();
  ctx.moveTo(-width,-1);
  ctx.bezierCurveTo(-width*.76,-depth*.78,-width*.45,depth*.22,-width*.19,-depth*.54);
  ctx.bezierCurveTo(width*.12,-depth*.98,width*.39,depth*.12,width,.18);
  ctx.bezierCurveTo(width*.82,depth*.73,width*.31,depth*.3,width*.14,depth);
  ctx.bezierCurveTo(-width*.11,depth*1.14,-width*.62,depth*.19,-width,-1);
  ctx.clip();
  ctx.globalAlpha=exposed*.83;
  ctx.fillStyle='#343e3b';ctx.fillRect(-width,-depth,width*2,depth*2.3);
  ctx.save();
  ctx.transform(f.scale,.018,-.19,-f.scale*.25,-f.width*f.scale*.15,1);
  ctx.translate(-f.anchor[0],-f.anchor[1]);
  ctx.globalAlpha=exposed*.32;
  ctx.drawImage(plate,...f.crop);
  ctx.restore();
  for(let n=0;n<5;n++){
    const phase=t*.32+n*2.04;
    const x=Math.sin(phase)*width*.79;
    const y=Math.cos(n*3.7+t*.15)*depth*.68;
    line(ctx,[x,y],[x+7+n*1.7,y+.16],'rgba(196,205,179,'+(.09+.08*Math.sin(phase))+')',.7);
  }
  ctx.restore();
}

export function makeFragments() {
  const bed=tideBed();
  const plates=fragments.map(makePlate);
  return function paint(ctx,p,t,angle,animated,travel,motion,ease) {
    ctx.globalAlpha=.28+.72*ease(.1,.95,p);
    ctx.drawImage(bed,100,261);
    ctx.globalAlpha=1;
    fragments.forEach((f,i)=>puddle(ctx,f,plates[i],p,t,ease));
    fragments.forEach((f,i)=>{
      const settled=ease(...f.settle,p), afloat=1-settled;
      const phase=t*(.27+i*.045)+i*1.84;
      const [gx,gy]=f.ground;
      const x=gx+(f.drift[0]+Math.sin(phase)*6)*afloat;
      const y=gy+(f.drift[1]+Math.cos(phase)*4)*afloat;
      ctx.save();
      ctx.translate(gx+afloat*12,gy+2);
      ctx.transform(1,.092,0,1,0,0);
      ctx.scale(f.width*f.scale*(.52+afloat*.12),f.depth*f.scale*(.48+afloat*.68));
      const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'rgba(3,5,7,'+(.72-.54*afloat)+')');
      shadow.addColorStop(.65,'rgba(4,6,7,'+(.56-.47*afloat)+')');
      shadow.addColorStop(1,'#03050700');
      ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);
      ctx.restore();
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate((f.tilt+.019*Math.sin(phase*.71))*afloat);
      ctx.scale(f.scale,f.scale);
      ctx.translate(-f.anchor[0],-f.anchor[1]);
      ctx.drawImage(plates[i],...f.crop);
      life(ctx,f.name,p*settled,angle,animated,travel,motion,ease);
      ctx.restore();
    });
  };
}
