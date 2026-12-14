// The city plate carries premultiplied color and coverage. An optical pass
// samples it through the curved surface so the tide can bend the actual scene.
const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * .5 + .5, .5 - position.y * .5);
  gl_Position = vec4(position, 0., 1.);
}`;

const fragmentSource = `
precision highp float;
varying vec2 uv;
uniform sampler2D city;
uniform float time, tide, afterTide;
uniform vec3 waveA, waveB;

float pulse(float x,vec3 eventData) {
  float age=max(0.,time-eventData.y);
  float travel=abs(x-eventData.x)-age*.17;
  return eventData.z*sin(travel*48.)*exp(-travel*travel*86.-age*.54)
         *smoothstep(0.,.36,age);
}

float hash(vec2 p) {
  p = fract(p * vec2(.1031,.11369));
  p += dot(p,p.yx + 19.17);
  return fract((p.x+p.y)*p.x);
}
float noise(vec2 p) {
  vec2 cell=floor(p), s=fract(p);
  s=s*s*(3.-2.*s);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),s.x),
             mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),s.x),s.y);
}
float outline(vec2 p) {
  // A superellipse with two long travelling swells and one oblique current.
  vec2 r=(p-vec2(.5,.49))/vec2(.432,.39);
  r.y+=.029*(pulse(p.x,waveA)+pulse(p.x,waveB));
  r.y+=.058*sin(4.8*r.x-.38*time)+.034*sin(3.6*r.x+.26*time+2.*r.y);
  r.x+=.022*sin(4.3*r.y+.32*time+2.*r.x);
  vec2 q=abs(r);
  return (pow(pow(q.x,4.5)+pow(q.y,4.5),1./4.5)-1.)*.31;
}
float waterHeight(float x,float level) {
  float swell=.014*(pulse(x,waveA)+pulse(x,waveB))+.013*sin(10.*x-time*.49)+.006*sin(21.*x+time*.34);
  return mix(.12,.945,smoothstep(.12,1.,level))+swell
       +.004*sin(42.*x-time*.61+.7*sin(16.*x+time*.3));
}
void main() {
  float edge=outline(uv);
  float inside=1.-smoothstep(-.0025,.006,edge);
  if(edge>.039) { gl_FragColor=vec4(0,0,0,1); return; }
  vec2 normal=normalize(vec2(outline(uv+vec2(.001,0))-edge,
                             outline(uv+vec2(0,.001))-edge)+vec2(.0000001));
  float roll=exp(-abs(edge)*47.);
  float lightBand=.47+.31*sin(uv.x*11.+uv.y*7.-time*.21)
                      +.22*sin(uv.x*19.-uv.y*9.+time*.16);
  float incidence=dot(normal,normalize(vec2(-.36,-.94)))*.5+.5;
  float grazing=(.19+.81*pow(incidence,1.6))*lightBand;
  float surface=waterHeight(uv.x,tide);
  float depth=uv.y-surface;
  float submerged=smoothstep(-.004,.012,depth);
  float swell=noise(uv*vec2(9.,12.)+vec2(-time*.09,time*.046));
  float wake=noise(uv*vec2(17.,27.)+vec2(time*.065,-time*.083)+swell);
  vec2 refraction=vec2(swell-.5,wake-.5)*vec2(.012,.006);
  float meniscus=exp(-abs(depth)*120.);
  vec2 bent=uv-normal*roll*.012+refraction*submerged;
  bent.y+=.009*meniscus*(.25+.75*wake);
  float haze=(1.-smoothstep(.025,.58,tide))*submerged;
  vec4 plate=texture2D(city,bent);
  float luma=dot(plate.rgb,vec3(.27,.58,.15));
  vec3 air=vec3(.035,.041,.04)+vec3(.095,.083,.066)*
     exp(-length((uv-vec2(.36,.24))*vec2(2.6,2.2)));
  vec3 base=air*(1.-plate.a)+plate.rgb;
  vec3 drowned=mix(base,vec3(luma*.62,luma*.82,luma*.85),.48);
  drowned*=.85-.27*smoothstep(.01,.7,depth);
  drowned+=vec3(.025,.058,.055)*(.35+.65*swell);
  vec3 color=mix(base,drowned,submerged);
  // Integrate extinction through moving pockets of silt along the view ray.
  // Surface detail loses contrast with optical path length, not image blur.
  float sediment=0.;
  for(int layer=0;layer<4;layer++) {
    float z=float(layer)*.31;
    vec2 samplePoint=(uv-vec2(.48,.32))*(1.+z*.63);
    samplePoint*=vec2(5.6,8.1);
    samplePoint+=vec2(z*4.3-time*(.11-z*.04),z*2.6+time*.027);
    float concentration=noise(samplePoint)*.77+noise(samplePoint*2.17+z)*.23;
    sediment+=smoothstep(.25,.8,concentration)*.25;
  }
  float path=.42+1.19*smoothstep(.025,.62,depth)
      +.18*smoothstep(.45,.81,uv.x);
  vec3 transmission=exp(-path*haze*(.45+sediment*2.8)*vec3(1.38,1.05,.91));
  float overhead=exp(-length((uv-vec2(.35,.17))*vec2(1.3,2.1)));
  vec3 backscatter=mix(vec3(.019,.035,.034),vec3(.135,.174,.132),overhead);
  color=color*transmission+backscatter*(1.-transmission);

  // Fine intersecting folds give the light a shifting, broken focus.
  float folds=sin(uv.x*91.+uv.y*43.+swell*13.+time*.36)
             +sin(uv.x*46.-uv.y*62.+wake*8.-time*.26);
  float caustic=exp(-abs(folds)*6.);
  color+=vec3(.091,.103,.081)*caustic*submerged*(.19+plate.a*.73)*wake*(1.-haze*.64);
  float wet=smoothstep(waterHeight(uv.x,afterTide)-.022,
                       waterHeight(uv.x,afterTide)+.012,uv.y)*(1.-submerged);
  float mineral=noise(bent*vec2(95.,170.));
  color*=1.-wet*.22*plate.a;
  color+=vec3(.10,.12,.11)*wet*smoothstep(.56,.87,mineral)*plate.a*(.32+luma);

  // The reflected image folds back across the meniscus and dissolves with depth.
  vec2 reflected=vec2(bent.x+refraction.x*.55,surface-depth*.67-.002);
  vec4 mirror=texture2D(city,reflected);
  float reflection=submerged*exp(-max(depth,0.)*26.)*(.11+.24*wake);
  color=mix(color,mirror.rgb+air*(1.-mirror.a),reflection);
  color+=vec3(.26,.31,.266)*exp(-abs(depth)*680.)*(.14+.8*wake)*(.3+plate.a*.7);
  float skin=exp(-abs(edge+.004)*87.);
  float filament=exp(-abs(edge+.0008)*620.);
  color+=vec3(.62,.68,.63)*grazing*(skin*.54+filament*.49);
  color+=vec3(.13,.086,.095)*roll*roll*(1.-incidence)*(.4+.6*wake);
  float fine=hash(floor(uv*vec2(1680.,924.)))-.5;
  color+=fine*(.012+skin*.019);
  float halo=.019*exp(-max(edge,0.)*97.)*lightBand;
  gl_FragColor=vec4(mix(vec3(halo*.84,halo,halo*.95),color,inside),1.);
}`;

export function makeWater() {
  const surface=document.createElement('canvas');
  const gl=surface.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    console.warn('Using Canvas water renderer:',gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const uniforms=Object.fromEntries(['time','tide','afterTide'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const waveA=gl.getUniformLocation(program,'waveA');
  const waveB=gl.getUniformLocation(program,'waveB');
  return function render(target,scene,time,tide,afterTide,ripples) {
    if(gl.isContextLost()) return false;
    if(surface.width!==scene.width || surface.height!==scene.height) {
      surface.width=scene.width; surface.height=scene.height;
      gl.viewport(0,0,surface.width,surface.height);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,surface.width,surface.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    }
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,scene);
    gl.uniform1f(uniforms.time,time);
    gl.uniform1f(uniforms.tide,tide);
    gl.uniform1f(uniforms.afterTide,afterTide);
    gl.uniform3fv(waveA,ripples[0]);
    gl.uniform3fv(waveB,ripples[1]);
    gl.drawArrays(gl.TRIANGLES,0,3);
    target.drawImage(surface,0,0,1200,660);
    return true;
  };
}
