// Original monochrome artwork. Run with Node.js and sharp 0.35 from the site root.
const sharp = require('sharp');
let seed = 2119;
function random() {
  seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
  return seed / 4294967296;
}
const {sin, cos, sqrt, exp, pow, PI, abs, min, max, floor} = Math;
const sat = t => max(0, min(1, t));
const gauss = (x, y=0) => exp(-x*x-y*y);
const levels = Array.from({length:8192}, () => random()*2-1);
function noise(x) {
  const a = floor(x), d = (x-a)**2 * (3-2*(x-a));
  return levels[a&8191]*(1-d) + levels[(a+1)&8191]*d;
}
function image(width,height,fn) {
  const pixels=Buffer.alloc(width*height*3);
  for (let j=0,i=0;j<height;j++) for(let k=0;k<width;k++){
    const l=fn(k/width,j/height,k,j);
    const v=max(0,min(248,l));
    pixels[i++]=v*.987; pixels[i++]=v; pixels[i++]=v+1+v*.011;
  }
  return sharp(pixels,{raw:{width,height,channels:3}});
}
const grit = amp => (random()+random()+random()-1.5)*amp;
async function save(im,name,quality=85) {
  const file = 'assets/'+name+'.webp';
  await im.webp({quality,effort:5}).toFile(file);
  if (name !== 'graphite') {
    await sharp(file).resize(480,240).webp({quality:87}).toFile('assets/thumb-'+name+'.webp');
  }
}

async function graphite(){
  // Side-lit graphite planes. Distance to the leading edge determines occlusion.
  let stops=[.819];
  for(let i=0;i<17;i++) stops.push(stops.at(-1)+.104*pow(.898,i));
  let im=image(2560,1024,(x,y)=>{
    const u=x+.422*y, along=y-.9*x;
    let light=14+17*gauss((x-.41)/.48,(y+.01)/.83)+5*gauss((x-.12)/.42,(y-.6)/.53);
    const face=stops.findLastIndex(v=>v<u);
    const brushed=(noise(u*2287)*2+noise(u*730)+noise(u*188)*.72+noise(u*5060)*2);
    if(face<0){
      const dist=stops[0]-u;
      light+=10*gauss((x-.626)/.185,(y-.21)/.36);
      light*=1-.76*exp(-dist*13);
      light+=.29*brushed;
    }else{
      const d=u-stops[face], t=d/(stops[face+1]-stops[face]);
      const pool=gauss((along+.45)/.68,(u-.937)/.35);
      const edge=exp(-d*1300);
      const shade=(1-.39*pow(t,1.35)-.29*exp((t-1)*5.8))*(1-.45*exp(-t*62));
      const fall=1-.41*face/8;
      light=8+fall*(20+89*pool+12*gauss((along+.52)*3))*shade;
      light+=edge*(23+84*pool)+brushed*(.45+pool*.8);
      light*=.86+.14*sin(1.8+face*.93);
    }
    light += grit(5+light*.15);
    return light*(1-.35*pow(y,2));
  });
  await save(im,'graphite',88);
}
async function summits(){
  const phases=[.58,.32,.58,.7,.79];
  const ridges=phases.map((h,i)=>Array.from({length:1500},(_,k)=>{
    const x=k/1500;
    const mid=[.2,.552,.91,.1,.93][i];
    const dist=abs(x-mid);
    let land=h-.085+dist*(i===1?1.49:.97)+noise(14*x+i*91)*.045;
    for(let k=1;k<=7;k++) land+=noise(x*14*2**k+17*i)*.04/1.54**k;
    return land;
  }));
  await save(image(1500,750,(x,y,k)=>{
    let c=61+122*gauss((x-.4)/.45,(y-.68)/.7)+noise(y*23+x*2)*3;
    for(let i=0;i<5;i++){
      const h=ridges[i][k];
      if(y<h) continue;
      const dz=y-h;
      const s=x*4-y*.7;
      const p=max(0,min(1499,k-floor(12+dz*38)));
      const slope=(ridges[i][p]-h)*32;
      const stria=noise(s*53+noise(30*y)*.75)+.6*noise(s*190+y*7)+.27*noise(x*1150+y*42);
      const stone=sat(.26+slope+stria*.47+.44*noise(15*x+y*2))*exp(-dz*5);
      const snow=sat((.55-y+stria*.046+noise(x*42)*.05)*14);
      const fog=gauss((y-.77-.12*noise(6*x))/ .28);
      c=[90,35,46,22,11][i]+[26,63,28,17,9][i]*fog+stone*(i===1?66+snow*148:28);
    }
    return c+grit(13);
  }),'shanxing');
}
const f=n=>n.toFixed(2);
const path=(points,opacity=1,width=1,fill="none")=>'<path d="M'+points+'" fill="'+fill+'" stroke="white" opacity="'+f(opacity)+'" stroke-width="'+width+'"/>';
function waves(){
  let out='';
  for(let i=0;i<=102;i++){
    let pts='', z=i/103;
    for(let k=-5;k<610;k++){
      let x=k*2.05, v=(x-610)/535, t=z*2-1;
      const r=sqrt(v*v+.54*t*t);
      const y=280+230*t+62*v-181*gauss(r*2.85)-72*cos(17*r)*gauss(r*1.55)+12*sin(7*v+4*t);
      pts+=f(x)+','+f(y)+' ';
    }
    out+=path(pts,.14+.64*sin(PI*z)**.55,1.46);
  }
  return out;
}
function columns(){
  let result='<defs><linearGradient id="lit" x1="0" x2=".95" y1="0" y2=".72"><stop stop-color="#b5b6b7"/><stop offset="1" stop-color="#454648"/></linearGradient><linearGradient id="sh" x2=".9" y2=".1"><stop stop-color="#131416"/><stop offset="1" stop-color="#333436"/></linearGradient></defs>';
  for(let j=0;j<5;j++){
    const x=203+j*159,y=[412,286,185,96,224][j];
    result+='<g transform="translate('+x+' '+y+')"><path fill="url(#lit)" d="M0 0l98 36v580L0 580Z"/><path fill="url(#sh)" d="M98 36l82-45v580l-82 45Z"/><path fill="#d6d6d6" d="M0 0l82-46 98 37-82 45Z"/></g>'
  }
  return result;
}
function orbit(){
  let result='';
  for(let i=0;i<28;i++){
    result+='<ellipse cx="600" cy="300" rx="360" ry="128" stroke="#dadada" fill="none" stroke-width="1.8" transform="rotate('+(i*6.43)+' 600 300)" opacity=".72"/>';
  }
  return result+'<circle cx="600" cy="300" fill="#eee" r="26"/>';
}
function sheets(){
  return Array.from({length:7},(_,i)=>{
    const t=i*15;
    return '<path d="M600 '+(300-t*2.8)+'l408 133-415 149-399-147z" fill="#242628" stroke="#ddd" stroke-width="2"/>';
  }).join('');
}
function folds(){
  return Array.from({length:92},(_,i)=>{
    const a=i/91;
    return path('120 '+f(94+a*282)+'C520 '+f(387-760*a)+' 612 '+f(1140*a-94)+' 1110 '+f(220+a*270),.22+.61*sin(a*PI),2.15);
  }).join('');
}
async function plate(name,shape){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600">'+shape+'</svg>';
  const base=image(1200,600,(x,y)=>18+42*gauss((x-.55)/.44,(y-.03)/.74));
  const {data,info}=await base.composite([{input:Buffer.from(svg)}]).removeAlpha().raw().toBuffer({resolveWithObject:true});
  await save(image(1200,600,(x,y,k,j)=>data[info.channels*(k+1200*j)]*(.46+.54*gauss((x-.5)/.65,(y-.46)/.87))+grit(12)),name,91);
}
(async()=>{
  await graphite();
  await summits();
  await plate('b03',waves());
  await plate('he41-vote',columns());
  await plate('nuclear-culture-quiz',orbit());
  await plate('he41-collection',sheets());
  await plate('nuclear-festival-prizes',folds());
})().catch(e=>{console.error(e);process.exitCode=1});
