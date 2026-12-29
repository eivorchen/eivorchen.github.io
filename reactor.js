// An original, non-dimensional cutaway study. Motion is illustrative, not a simulation.
(() => {
  const stage = document.querySelector('.model');
  const canvas = stage.querySelector('canvas');
  const button = document.querySelector('.playback');
  const pen = canvas.getContext('2d');
  if (!pen) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, max, min, sqrt} = Math;
  const circle = PI*2;
  const pitch = .255, rise = sin(pitch), vertical = cos(pitch);
  const silver = '#e6e6e2', black = '#161719';
  let pixelScale, yaw, ca, sa, clock=0, previous=0, frame=0;
  let running = !reduced.matches, visible = true;
  const reactor = -103, boiler = 124;
  function point(x,y,z=0) {
    return [x*ca-z*sa, y*vertical + rise*(x*sa+z*ca)];
  }
  function stroke(op=.5,w=1,color=silver) {
    pen.lineWidth=w;
    pen.strokeStyle=color;
    pen.globalAlpha=op;
    pen.stroke();
    pen.globalAlpha=1;
  }
  function fill(color,opacity=1) {
    pen.globalAlpha=opacity;
    pen.fillStyle=color;
    pen.fill();
    pen.globalAlpha=1;
  }
  function line(points,op=.5,w=1,color=silver) {
    pen.beginPath();
    pen.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) pen.lineTo(...points[i]);
    stroke(op,w,color);
  }
  function ellipse(center,rx,ry,op=.52,w=.9,background=null,start=0,end=circle) {
    pen.beginPath();
    pen.ellipse(...center,rx,ry,0,start,end);
    if (background) fill(background);
    if (op) stroke(op,w);
  }
  function loop(x,y,r,op=.52,w=.9,bg=null,z=0){
    ellipse(point(x,y,z),r,r*rise,op,w,bg);
  }
  function arc(x,y,r,op=.52,w=.9,z=0) {
    ellipse(point(x,y,z),r,r*rise,op,w,null,0,PI);
  }
  function axial(x,h,r,t) {
    return point(x+r*cos(t),h,r*sin(t));
  }
  function cylinder(x,top,bottom,r,opacity=.74,z=0,solid=true) {
    const [dx,a]=point(x,top,z), b=point(x,bottom,z)[1];
    pen.beginPath();
    pen.moveTo(dx-r,a);
    pen.ellipse(dx,a,r,r*rise,0,PI,circle);
    pen.lineTo(dx+r,b);
    pen.ellipse(dx,b,r,r*rise,0,0,PI);
    pen.closePath();
    if(solid){
      const shade=pen.createLinearGradient(dx-r,0,dx+r,0);
      shade.addColorStop(0,'#323438');
      shade.addColorStop(.28,'#242629');
      shade.addColorStop(.76,'#141517');
      shade.addColorStop(1,'#212225');
      fill(shade);
    }
    stroke(opacity,1.05);
    loop(x,top,r,opacity,.9,null,z);
  }
  function flange(x,y,r,thickness=5,bolts=0) {
    cylinder(x,y,y+thickness,r,.79);
    loop(x,y,r-3,.46,.7);
    arc(x,y+thickness*.65,r,.35,.7);
    for(let i=0;i<bolts;i++){
      const t=i*circle/bolts;
      if(sin(t+yaw)<.02) continue;
      const [u,v]=axial(x,y,r-1,t);
      line([[u,v-1.7],[u,v+2]],.75,1.45);
    }
  }
  function dome(x,h,r,depth){
    const [cx,cy]=point(x,h);
    const ry=sqrt((r*rise)**2+(depth*vertical)**2);
    const a=depth<0?PI:0;
    ellipse([cx,cy],r,ry,.87,1.35,black,a,a+PI);
    for(let i=1;i<=5;i++){
      const t=i*PI/12;
      arc(x,h+sin(t)*depth,cos(t)*r,.28,.68);
    }
    for(let i=0;i<26;i++){
      const t=2*i*PI/26;
      if(sin(t+yaw)<0) continue;
      const pts=[];
      for(let j=0;j<=18;j++){
        const q=PI*j/36;
        pts.push(axial(x,h+depth*sin(q),r*cos(q),t));
      }
      line(pts,.36,.7);
    }
    arc(x,h,r,.78,1);
  }
  function pipe(start,end,r){
    const [a,b]=point(start,48), [c,d]=point(end,48);
    const angle=Math.atan2(d-b,c-a);
    const len=Math.hypot(c-a,d-b);
    pen.save();
    pen.translate(a,b); pen.rotate(angle);
    pen.beginPath();pen.rect(0,-r,len,r*2); fill(black);
    for(let i=-4;i<=4;i++){
      const y=r*i/4;
      const edge = Math.abs(i) === 4;
      line([[0,y],[len,y]],edge ? .92 : .25,edge ? 1.1 : .54);
    }
    for(const f of [.12,.26,.48,.51,.72,.91]){
      ellipse([len*f,0],4.8,r+.5,.6,.88);
    }
    pen.restore();
  }
  function glint(x,y,r,strength=1){
    ellipse([x,y],r*3.7,r*3.7,0,0,'rgba(225,238,251,'+(.065*strength)+')');
    ellipse([x,y],r*1.85,r*1.85,0,0,'rgba(225,238,251,'+(.22*strength)+')');
    ellipse([x,y],r,r,0,0,'rgba(249,251,255,'+strength+')');
  }
  function tracks(x,top,bottom,r){
    for(const s of [-1,1]){
      for(let a=0;a<4;a++){
        const z=point(x,top)[0]+s*(r-a*3.4);
        line([[z,point(x,top)[1]],[z,point(x,bottom)[1]]],.28+.09*a,.7);
      }
    }
  }
  function vessel(){
    const x=reactor;
    cylinder(x,-104,96,77);
    dome(x,96,77,46);
    cylinder(x,139,166,12);
    flange(x,162,15);
    tracks(x,-103,96,74);
    for(const y of [-87,-62,-37,-12,13,38,63,87]){
      ellipse(point(x,y),72,72*rise,.18,.7,null,PI,circle);
    }
    for(let i=0;i<12;i++) {
      const t=i*circle/12;
      if(sin(t+yaw)>0) continue;
      const [a,b]=axial(x,-87,53,t);
      line([[a,b],[a,b+177]],.3,.7);
    }
    // A translucent window on a bed of graphite spheres.
    const [bx,by]=point(x,-61);
    cylinder(x,-68,70,46,.77);
    loop(x,-61,43,.9,1.12);
    for(let i=0;i<15;i++) {
      const y=by+i*8.65+3, shift=i%2?.5:0;
      for(let k=-5;k<=5;k++){
        const lateral=(k+shift)*9.45;
        if(Math.abs(lateral)>41.2)continue;
        const z=sqrt(1-lateral*lateral/(43*43));
        const cy=y+z*10.5;
        const l=.38+.18*z+.12*sin(i*3.1+k*1.8);
        ellipse([bx+lateral,cy],4.45,4.45,l,.72,'#202225');
        ellipse([bx+lateral,cy],3.05,3.05,l*.95,.7,null,PI*1.03,PI*1.52);
      }
    }
    arc(x,70,46,.94);
    for(let i=0;i<7;i++)arc(x,70+i*4.5,46-i*5.1,.47,.84);
    for(const a of [-1,1]){
      const base=point(x,70), end=point(x,102);
      line([[base[0]+a*46,base[1]],[end[0]+a*10,end[1]]],.88,1);
      const top=point(x,-71);
      for(let i=0;i<3;i++)line([[top[0]+a*(50+3*i),top[1]-8],[top[0]+a*(50+3*i),base[1]+3]],.48,.84);
    }
    for(const y of [-83,-79,91,96])arc(x,y,76,.53,1);
    dome(x,-104,77,-43);
    flange(x,-111,81,7,44);
    const ports=Array.from({length:9},(_,i)=>i*circle/9).sort((a,b)=>sin(a+yaw)-sin(b+yaw));
    for(const angle of ports){
      const px=x+43*cos(angle), pz=43*sin(angle);
      cylinder(px,-151,-139,5.1,.83,pz);
      cylinder(px,-154,-151,6.3,.8,pz);
      cylinder(px,-161,-154,3.4,.64,pz);
    }
    cylinder(x,-173,-147,10);
    flange(x,-174,13,4);
    cylinder(x,-184,-175,6.7);
    for(const side of [-1,1]){
      const px=point(x,90)[0]+side*63, py=point(x,90)[1];
      line([[px+side*7,py],[px+side*7,py+60],[px-side*4,py+60],[px-side*4,py+30]],.55,1);
      line([[px-11,py+60],[px+11,py+60]],.83,1.4);
    }
  }
  function exchanger(){
    const x=boiler;
    cylinder(x,-76,120,49,.91);
    dome(x,120,49,34);
    cylinder(x,150,177,8);
    flange(x,172,11);
    tracks(x,-75,120,47);
    cylinder(x,-45,96,13,.5);
    for(let band=0;band<3;band++){
      const pts=[];
      for(let k=0;k<=420;k++){
        const t=k*circle/28;
        const pos=axial(x,-45+9*k/28+band*2.9,32,t);
        if(sin(t+yaw)<0){
          if(pts.length>1)line(pts,band===0?.93:.49,band===0?1.25:.75);
          pts.length=0;
        }
        pts.push(pos);
      }
      if(pts.length>1)line(pts,.6,1);
    }
    for(const y of [-49,-44,97,102])loop(x,y,34,.62,.9);
    for(let k=0;k<16;k++){
      for(const h of [-68,102]){
        const t=k*circle/16;
        line([axial(x,h,32,t),axial(x,h+18,32,t)],.48,.8);
      }
    }
    dome(x,-76,49,-30);
    flange(x,-80,52,5,29);
    cylinder(x,-114,-99,27);
    flange(x,-118,32,5,18);
    cylinder(x,-160,-119,24);
    for(let i=0;i<24;i++){
      const t=i*circle/24;
      if(sin(t+yaw)>0)line([axial(x,-155,24,t),axial(x,-123,24,t)],.55,.84);
    }
    dome(x,-160,24,-11);
    flange(x,-161,25,3);
    cylinder(x,-176,-171,10);
    for(const y of [-58,108,120])arc(x,y,49,.72,1);
  }
  function flow(){
    const center=point(reactor,0)[0], other=point(boiler,0)[0];
    const across=(k,off)=>point(reactor+64+k*(boiler-reactor-104),48+off);
    // Two lanes of slow moving points pick out the connection, without numerical values.
    for(const dir of [-1,1]){
      for(let i=0;i<3;i++){
        const t=(clock*.108+i/3)%1;
        const k=dir===1?t:1-t;
        const pt=across(k,dir*6);
        line([across(max(0,min(1,k-dir*.085)),dir*6),pt],.8,1.05);
        glint(...pt,1.6,Math.min(1,t*10,(1-t)*10));
      }
      for(let i=0;i<4;i++){
        const t=(clock*.089+i/4+(dir===1?.1:0))%1;
        const p=point(reactor,79-t*154);
        const px=center+dir*58;
        line([[px,p[1]+6],[px,p[1]]],.76,1);
        glint(px,p[1],1.55,Math.min(1,t*12,(1-t)*12));
        const ht=-44+t*140;
        const q=point(boiler,ht);
        glint(other+dir*37.5,q[1],1.5,Math.min(1,t*12,(1-t)*12));
      }
    }
    const turn=clock*.072%1;
    for(let i=0;i<3;i++){
      const t=(turn+i/3)%1;
      const a=15*circle*t;
      if(sin(a+yaw)>0)glint(...axial(boiler,-45+135*t,32,a),1.5);
    }
  }
  function draw() {
    pen.setTransform(pixelScale,0,0,pixelScale,0,0);
    pen.clearRect(0,0,550,420);
    pen.translate(274,210);
    pen.lineCap='round'; pen.lineJoin='round';
    yaw=-.35+.17*sin(clock*circle/26);
    ca=cos(yaw);sa=sin(yaw);
    const group=[reactor,boiler];
    for(const [idx,x] of group.entries()){
      loop(x,177,idx===0?92:71,.23,.72);
      loop(x,177,idx===0?74:54,.22,.62);
      pen.setLineDash([4,5]);
      line([point(x,-202),point(x,200)],.33,.72);
      line([point(x-102,177),point(x+102,177)],.25,.75);
      line([point(x,177,-114),point(x,177,114)],.25,.75);
      pen.setLineDash([]);
    }
    exchanger();
    pipe(reactor+71,boiler-41,17);
    vessel();
    flow();
  }
  function resize(){
    if(!stage.clientWidth)return;
    const ratio=min(3,max(1.6,window.devicePixelRatio || 1));
    canvas.width=Math.round(stage.clientWidth*ratio);
    canvas.height=Math.round(canvas.width*420/550);
    pixelScale=canvas.width/550;
    draw();
  }
  function tick(now) {
    if(!previous) previous=now;
    if(now-previous>=32){
      clock+=min(75,now-previous)/1000;
      previous=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=0;
    if(visible && !document.hidden && running && !document.querySelector('dialog[open]')) frame=requestAnimationFrame(tick);
    const label=running?'Pause animation':'Play animation';
    button.title=label;
    button.setAttribute('aria-label',label);
    button.classList.toggle('paused',!running);
  }
  resize();
  canvas.hidden=false;
  stage.querySelector('.still').hidden=true;
  button.hidden=false;
  button.addEventListener('click',()=>{ running=!running; sync(); });
  reduced.addEventListener('change',event=>{running=!event.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(stage);
  new MutationObserver(sync).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
  sync();
})();
