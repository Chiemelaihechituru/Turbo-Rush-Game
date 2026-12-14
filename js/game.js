"use strict";
const YT=window.ytgame,$=id=>document.getElementById(id),rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let best=0,coinsAll=0,colorIdx=0,audioOn=true,paused=false,S='menu';
const COLORS=['#ff2d4a','#2f7bff','#ffc21a','#1ed76a','#b04bff','#f4f6ff'];
// ---------- audio ----------
let AC=null,MG=null,eng=null,nz=null;
try{if(YT){audioOn=YT.system.isAudioEnabled();YT.system.onAudioEnabledChange(v=>{audioOn=v;if(MG)MG.gain.value=v?1:0});YT.system.onPause(()=>setPause(true));YT.system.onResume(()=>setPause(false))}}catch(e){}
function actx(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=audioOn?1:0;MG.connect(AC.destination);
const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=700;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(MG);o.start();o2.start();eng={o,o2,g,f};
const buf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=AC.createBufferSource();ns.buffer=buf;ns.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400;const ng=AC.createGain();ng.gain.value=0;ns.connect(bp);bp.connect(ng);ng.connect(MG);ns.start();nz={g:ng,bp}}
if(AC.state!=='running')AC.resume()}catch(e){}}
function snd(f,d,type,v,to){if(!AC||!audioOn)return;try{const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(v||.15,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a);a.connect(MG);o.start();o.stop(n+d)}catch(e){}}
['pointerup','touchend','click','keydown'].forEach(ev=>addEventListener(ev,actx,{passive:true}));
// ---------- save ----------
function save(){const d=JSON.stringify({best,coinsAll,colorIdx});try{YT?YT.game.saveData(d):localStorage.setItem('tr',d)}catch(e){}}
function load(){return new Promise(r=>{try{if(YT)YT.game.loadData().then(r,()=>r(''));else r(localStorage.getItem('tr')||'')}catch(e){r('')}}).then(s=>{try{const d=JSON.parse(s||'{}');best=d.best|0;coinsAll=d.coinsAll|0;colorIdx=d.colorIdx|0;paintCol()}catch(e){}menuStat()})}
// ---------- three setup ----------
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){document.body.insertAdjacentHTML('beforeend','<div style="color:#fff;padding:20px;position:fixed;top:40%">WebGL is not available on this device.</div>');throw e}
R.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene(),fogC=new THREE.Color('#ffe3b0');scene.fog=new THREE.Fog(fogC,70,250);
const cam=new THREE.PerspectiveCamera(70,1,.1,420);let baseFov=62;
const hemi=new THREE.HemisphereLight(0xbfe4ff,0xc88a4a,.75),sun=new THREE.DirectionalLight(0xfff0d0,1.5);sun.position.set(-30,50,25);scene.add(hemi,sun);
const pr=()=>Math.max(.5,Math.min(devicePixelRatio||1,2,Math.sqrt(2.6e6/(innerWidth*innerHeight))));
function rs(){R.setPixelRatio(pr());R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;baseFov=cl(2*Math.atan(Math.tan(.7)/cam.aspect)*57.3,56,86);cam.fov=baseFov;cam.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
const skyU={top:{value:new THREE.Color('#3aa8ff')},bot:{value:new THREE.Color('#ffe3b0')}};
const skyMat=()=>new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(-.02,.55,h)),1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,24,14),skyMat());sky.renderOrder=-2;scene.add(sky);
try{const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,10),skyMat()));
for(const[x,y,z,w]of[[0,40,0,40],[-30,12,-20,18],[30,10,-30,18]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);es.add(p)}
scene.environment=pm.fromScene(es,.02,1,100).texture}catch(e){}
function cvs(w,h,fn,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const asphalt=cvs(512,512,(x,w,h)=>{x.fillStyle='#3a3b46';x.fillRect(0,0,w,h);for(let i=0;i<6000;i++){x.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'0,0,0')+','+Math.random()*.07+')';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}
x.fillStyle='rgba(0,0,0,.14)';for(const c of[64,192,320,448]){x.fillRect(c-30,0,22,h);x.fillRect(c+8,0,22,h)}
x.fillStyle='#f6f6f6';x.fillRect(12,0,10,h);x.fillRect(w-22,0,10,h);for(const c of[128,384])for(let y=0;y<h;y+=256)x.fillRect(c-4,y,8,128);
x.fillStyle='#ffc83d';x.fillRect(237,0,10,h);x.fillRect(265,0,10,h)});
asphalt.repeat.set(1,400/14.4);
const curbT=cvs(64,128,(x)=>{x.fillStyle='#ec2b3f';x.fillRect(0,0,64,64);x.fillStyle='#fff';x.fillRect(0,64,64,64)});curbT.repeat.set(1,100);
const railT=cvs(128,32,(x)=>{x.fillStyle='#c4cbd8';x.fillRect(0,0,128,32);x.fillStyle='#8f98aa';x.fillRect(40,0,40,32);x.fillStyle='#3d4452';x.fillRect(0,0,14,32);x.fillStyle='#ff9e2c';x.fillRect(52,12,16,8)});railT.repeat.set(100,1);const railR=railT.clone();railR.needsUpdate=true;
const gndT=cvs(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){x.fillStyle='rgba(0,0,0,'+Math.random()*.09+')';x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*10,2+Math.random()*10)}});gndT.repeat.set(40,40);
const radial=st=>cvs(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);st.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,64,64)});
const road=new THREE.Mesh(new THREE.PlaneGeometry(14.4,400),new THREE.MeshStandardMaterial({map:asphalt,roughness:.8}));road.rotation.x=-Math.PI/2;road.position.set(0,0,-150);scene.add(road);
for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.BoxGeometry(.9,.24,400),new THREE.MeshStandardMaterial({map:curbT,roughness:.7}));c.position.set(s*7.65,.12,-150);scene.add(c);
const r=new THREE.Mesh(new THREE.PlaneGeometry(400,.75),new THREE.MeshStandardMaterial({map:s<0?railT:railR,metalness:.5,roughness:.45,side:THREE.DoubleSide}));r.rotation.y=s<0?Math.PI/2:-Math.PI/2;r.position.set(s*8.5,.65,-150);scene.add(r)}
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({map:gndT,color:0xe0a45c,roughness:1}));gnd.rotation.x=-Math.PI/2;gnd.position.set(0,-.05,-150);scene.add(gnd);
// ---------- themes ----------
const TH=[
{n:'GOLDEN CANYON',top:'#2f9bff',bot:'#ffe3b0',gnd:'#e0a45c',hemi:['#bfe4ff','#c88a4a'],sun:1.5,rock:'#d3803f',rk2:'#b9622b'},
{n:'GREEN VALLEY',top:'#2c86ff',bot:'#c8f2ff',gnd:'#62d06c',hemi:['#d4f1ff','#6fbf5a'],sun:1.6,rock:'#4cc45a',rk2:'#2fa24a'},
{n:'NEON NIGHT',top:'#12073a',bot:'#ff5fa8',gnd:'#2a1f66',hemi:['#7b6bff','#2a1060'],sun:.7,rock:'#4a35a8',rk2:'#2b1f78'}];
const RM=TH.map((t,i)=>[new THREE.MeshStandardMaterial({color:t.rock,roughness:.9,flatShading:i!==1}),new THREE.MeshStandardMaterial({color:t.rk2,roughness:.9,flatShading:i!==1})]);
const cur={top:new THREE.Color(TH[0].top),bot:new THREE.Color(TH[0].bot),gnd:new THREE.Color(TH[0].gnd),h1:new THREE.Color(TH[0].hemi[0]),h2:new THREE.Color(TH[0].hemi[1]),sun:1.5};let th=0,tgt={};
function themeUpdate(dt){const T=TH[th],k=1-Math.exp(-dt*.9);cur.top.lerp(tgt.top||(tgt.top=new THREE.Color()).set(T.top),k);cur.bot.lerp(tgt.bot||(tgt.bot=new THREE.Color()).set(T.bot),k);cur.gnd.lerp(tgt.gnd||(tgt.gnd=new THREE.Color()).set(T.gnd),k);cur.h1.lerp(tgt.h1||(tgt.h1=new THREE.Color()).set(T.hemi[0]),k);cur.h2.lerp(tgt.h2||(tgt.h2=new THREE.Color()).set(T.hemi[1]),k);cur.sun+=(T.sun-cur.sun)*k;
skyU.top.value.copy(cur.top);skyU.bot.value.copy(cur.bot);fogC.copy(cur.bot);gnd.material.color.copy(cur.gnd);hemi.color.copy(cur.h1);hemi.groundColor.copy(cur.h2);sun.intensity=cur.sun}
function setTheme(i){th=i;tgt={}}
// ---------- cars ----------
const CG={};
function geos(){if(CG.b)return CG;const ex=(sh,dp,bv)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:3,curveSegments:10});g.translate(0,0,-dp/2);g.rotateY(Math.PI/2);return g};
let s=new THREE.Shape();s.moveTo(-2.2,.32);s.lineTo(-2.2,.78);s.quadraticCurveTo(-1.95,.98,-1.2,1);s.lineTo(1,1);s.quadraticCurveTo(1.75,.92,2.05,.7);s.quadraticCurveTo(2.25,.58,2.2,.32);s.lineTo(-2.2,.32);CG.b=ex(s,1.6,.12);
s=new THREE.Shape();s.moveTo(-1.15,1);s.quadraticCurveTo(-.8,1.38,-.3,1.4);s.lineTo(.4,1.4);s.quadraticCurveTo(.85,1.34,1.1,1);s.lineTo(-1.15,1);CG.g=ex(s,1.3,.07);
CG.w=new THREE.CylinderGeometry(.42,.42,.3,22).rotateZ(Math.PI/2);CG.r=new THREE.CylinderGeometry(.27,.27,.32,12).rotateZ(Math.PI/2);CG.sp=new THREE.BoxGeometry(.34,.07,.5);
CG.f=new THREE.ConeGeometry(.15,1,10).translate(0,.5,0).rotateX(Math.PI/2);CG.box=new THREE.BoxGeometry(1,1,1);CG.pl=new THREE.PlaneGeometry(1,1);CG.cyl=new THREE.CylinderGeometry(1,1,1,10);
CG.tire=new THREE.MeshStandardMaterial({color:0x17171c,roughness:.8});CG.rim=new THREE.MeshStandardMaterial({color:0xe6ebf5,metalness:.9,roughness:.18});CG.spk=new THREE.MeshStandardMaterial({color:0x4a5060,metalness:.6,roughness:.4});
CG.glass=new THREE.MeshStandardMaterial({color:0x0c2236,metalness:.92,roughness:.06,envMapIntensity:1.4});CG.tl=new THREE.MeshBasicMaterial({color:0xff2a3c});CG.hl=new THREE.MeshBasicMaterial({color:0xfff6d6});CG.dark=new THREE.MeshStandardMaterial({color:0x14151b,roughness:.55});
CG.fl=new THREE.MeshBasicMaterial({color:0x4fc3ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});CG.fl2=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
CG.sh=new THREE.MeshBasicMaterial({map:radial([[0,'rgba(0,0,0,.75)'],[.6,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]),transparent:true,depthWrite:false});
CG.gl=new THREE.MeshBasicMaterial({map:radial([[0,'rgba(60,210,255,.9)'],[.5,'rgba(40,140,255,.35)'],[1,'rgba(40,100,255,0)']]),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
CG.pw=new THREE.MeshBasicMaterial({color:0xf4f4f4});return CG}
function mesh(g,m,x,y,z,sx,sy,sz){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(sx!==undefined)o.scale.set(sx,sy,sz);return o}
function addWheels(grp,wx,zs,rad,spk){const g=geos(),wh=[];for(const sx of[-1,1])zs.forEach((sz,i)=>{const w=new THREE.Group(),sp=new THREE.Group();w.position.set(sx*wx,.42*rad,sz);w.scale.setScalar(rad);sp.add(new THREE.Mesh(g.w,g.tire),new THREE.Mesh(g.r,g.rim));if(spk!==false)for(let k=0;k<3;k++){const b=new THREE.Mesh(g.sp,g.spk);b.rotation.x=k*1.047;b.position.x=sx*.02;sp.add(b)}w.add(sp);grp.add(w);wh.push({yaw:w,spin:sp,front:i===0})});return wh}
function makeCar(col,o){o=o||{};const g=geos(),grp=new THREE.Group(),body=new THREE.Group();grp.add(body);
const paint=new THREE.MeshStandardMaterial({color:col,metalness:.62,roughness:.2,envMapIntensity:1.25});
body.add(mesh(g.b,paint,0,0,0));body.add(mesh(g.g,g.glass,0,0,0));body.add(mesh(g.box,paint,0,1.46,-.05,1.2,.05,.8));
if(!o.lite)body.add(mesh(g.box,g.dark,0,.34,-2.3,1.8,.16,.3),mesh(g.box,g.dark,0,.36,2.3,1.7,.2,.25),mesh(g.box,g.pw,0,.62,2.33,.5,.16,.02));
for(const s of[-1,1]){if(!o.lite)body.add(mesh(g.box,g.hl,s*.68,.68,-2.3,.4,.12,.06),mesh(g.box,paint,s*1.0,1.05,-.75,.12,.1,.28));body.add(mesh(g.box,g.tl,s*.6,.86,2.31,.62,.12,.05))}
if(o.spoiler){body.add(mesh(g.box,paint,0,1.3,2.0,1.8,.07,.5));for(const s of[-1,1])body.add(mesh(g.box,g.dark,s*.6,1.1,2.0,.08,.3,.12))}
const wh=addWheels(grp,.95,[-1.4,1.4],1,!o.lite),sh=mesh(g.pl,g.sh,0,.04,0,3.4,6,1);sh.rotation.x=-Math.PI/2;grp.add(sh);
let fl=[],gl=null;if(o.flames){gl=mesh(new THREE.PlaneGeometry(3.4,6.2),g.gl,0,.07,0);gl.rotation.x=-Math.PI/2;grp.add(gl);
for(const s of[-1,1]){body.add(mesh(new THREE.CylinderGeometry(.1,.12,.3,8).rotateX(Math.PI/2),g.dark,s*.5,.5,2.3));const a=mesh(g.f,g.fl,s*.5,.5,2.4),b=mesh(g.f,g.fl2,s*.5,.5,2.4);b.scale.set(.5,.5,1);grp.add(a,b);fl.push(a,b)}}
grp.userData={body,wh,paint,fl,gl,len:4.7,w:1.95};return grp}
function makeTruck(col){const g=geos(),grp=new THREE.Group(),body=new THREE.Group();grp.add(body);const m=new THREE.MeshStandardMaterial({color:col,metalness:.3,roughness:.5}),c=new THREE.MeshStandardMaterial({color:0xe9edf5,metalness:.2,roughness:.6});
body.add(mesh(g.box,m,0,1.3,-3.3,2.3,1.9,1.9),mesh(g.box,g.glass,0,1.75,-4.25,2.0,.8,.06),mesh(g.box,c,0,2.05,.9,2.45,2.7,5.7),mesh(g.box,g.dark,0,.5,0,2.2,.3,8));
for(const s of[-1,1]){body.add(mesh(g.box,g.tl,s*.85,.85,3.78,.5,.22,.05),mesh(g.box,g.hl,s*.8,.85,-4.27,.4,.2,.05))}body.add(mesh(g.box,g.pw,0,.75,3.78,.6,.18,.02));
const wh=addWheels(grp,1.05,[-3,.4,2.4],1.15,false),sh=mesh(g.pl,g.sh,0,.04,0,4.2,10,1);sh.rotation.x=-Math.PI/2;grp.add(sh);grp.userData={body,wh,paint:m,fl:[],len:8.6,w:2.5};return grp}
const player=makeCar(COLORS[0],{spoiler:true,flames:true});scene.add(player);
function paintCol(){player.userData.paint.color.set(COLORS[colorIdx]);document.querySelectorAll('.sw').forEach((e,i)=>e.classList.toggle('sel',i===colorIdx))}
// ---------- world pools ----------
const items=[],traffic=[],pick=[];
const rockG=[new THREE.IcosahedronGeometry(1,0),new THREE.IcosahedronGeometry(1,1)];
function rock(side){const m=new THREE.Mesh(rockG[th===1?1:0],RM[th][Math.random()<.5?0:1]),w=rnd(7,14),h=th===1?rnd(5,13):rnd(10,28),d=rnd(9,17);m.scale.set(w,h,d);m.position.set(side*(rnd(14,36)+w*.4),h*.3-1.5,0);m.rotation.y=rnd(0,6);return m}
const PX={trunk:new THREE.MeshStandardMaterial({color:0x6b4a2b}),pine:new THREE.MeshStandardMaterial({color:0x2e9a4a,roughness:.8,flatShading:true}),cac:new THREE.MeshStandardMaterial({color:0x3f9b4a,roughness:.8}),cones:[0,1,2].map(i=>new THREE.ConeGeometry(2.1-i*.5,2.6,7)),glT:radial([[0,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']]),neon:[0x33e6ff,0xff3fa8].map(c=>new THREE.MeshBasicMaterial({color:c})),pg:new THREE.PlaneGeometry(9,9)};
PX.glow=[0x33e6ff,0xff3fa8].map(c=>new THREE.MeshBasicMaterial({map:PX.glT,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
function prop(side){const g=geos(),o=new THREE.Group();let x=side*rnd(11,24);
if(th===1){o.add(mesh(g.cyl,PX.trunk,0,1,0,.35,2,.35));for(let i=0;i<3;i++){const c=new THREE.Mesh(PX.cones[i],PX.pine);c.position.y=3+i*1.5;o.add(c)}o.scale.setScalar(rnd(.9,1.6))}
else if(th===0){o.add(mesh(g.cyl,PX.cac,0,2,0,.5,4,.5),mesh(g.cyl,PX.cac,-1,2.6,0,.3,1.6,.3),mesh(g.cyl,PX.cac,1,3.2,0,.3,1.8,.3));o.scale.setScalar(rnd(.8,1.5))}
else{const k=Math.random()<.5?0:1;o.add(mesh(g.cyl,g.dark,0,4,0,.15,8,.15),mesh(g.box,PX.neon[k],0,8.2,0,1.8,.25,.6),mesh(PX.pg,PX.glow[k],0,8,0));x=side*rnd(10.5,13)}
o.position.x=x;return o}
function addItem(m,z){m.position.z=z;scene.add(m);items.push(m)}
const sideZ=[20,20];
function spawnSides(){for(let i=0;i<2;i++){while(sideZ[i]>-300){sideZ[i]-=rnd(11,19);const s=i?1:-1;addItem(rock(s),sideZ[i]);if(Math.random()<.65)addItem(prop(s),sideZ[i]+rnd(-6,6))}}}
const coinG=new THREE.CylinderGeometry(.55,.55,.14,20).rotateX(Math.PI/2),coinM=new THREE.MeshStandardMaterial({color:0xffc928,metalness:.85,roughness:.22,emissive:0x6a4200,envMapIntensity:1.5}),nitG=new THREE.CapsuleGeometry(.32,.8,4,10),nitM=new THREE.MeshStandardMaterial({color:0x35b8ff,emissive:0x1080ff,emissiveIntensity:.9,metalness:.4,roughness:.25});
const LANE=[-5.4,-1.8,1.8,5.4];
// speed streaks
const NS=70,sPos=new Float32Array(NS*6),sGeo=new THREE.BufferGeometry(),streak=new THREE.LineSegments(sGeo,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}));
for(let i=0;i<NS;i++){sPos[i*6]=sPos[i*6+3]=rnd(-14,14);sPos[i*6+1]=sPos[i*6+4]=rnd(.3,7);sPos[i*6+2]=sPos[i*6+5]=rnd(-90,10)}
sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));streak.frustumCulled=false;scene.add(streak);
// ---------- state ----------
const G={speed:0,dist:0,coins:0,score:0,hp:3,nitro:.4,inv:0,x:0,steer:0,t:0,shake:0,nOn:false,nextT:0,nextC:0,nextN:0,over:0,zone:0,nm:0,camX:0};
let wheelIn=0,keyL=0,keyR=0,touchS=0,brakeIn=false,nitIn=false,wheelAct=false,wheelV=0,lastSp=-1,lastD='',lastC=-1;
function pop(t,c){const d=document.createElement('div');d.className='pp '+(c||'');d.textContent=t;const p=$('pop');p.appendChild(d);if(p.children.length>3)p.firstChild.remove();setTimeout(()=>d.remove(),1000)}
function hearts(){$('hearts').textContent='♥'.repeat(Math.max(0,G.hp))+'♡'.repeat(Math.max(0,3-G.hp))}
function menuStat(){$('mstat').textContent='BEST '+best+'   ·   COINS '+coinsAll}
function start(){for(const a of[items,traffic,pick])for(const m of a)scene.remove(m.g||m);items.length=traffic.length=pick.length=0;sideZ[0]=sideZ[1]=20;
Object.assign(G,{speed:26,dist:0,coins:0,score:0,hp:3,nitro:.4,inv:0,x:0,steer:0,shake:0,nOn:false,nextT:60,nextC:90,nextN:600,over:0,zone:0,nm:0});setTheme(0);spawnSides();
S='play';$('menu').style.display='none';$('over').style.display='none';$('hud').style.display='block';hearts();$('coinN').textContent=0;$('distN').textContent='0.00';actx();pop('GO!','g');snd(520,.25,'triangle',.18,1000)}
function setPause(v){if(S!=='play'&&!(v===false&&paused))return;paused=v;$('pausem').style.display=v?'flex':'none';if(eng)eng.g.gain.value=0;if(nz)nz.g.gain.value=0}
function crash(t){G.hp--;G.nm=0;G.inv=1.7;G.shake=1;G.speed*=.42;G.nitro=Math.max(0,G.nitro-.1);t.hit=1;t.vx=(t.x>=G.x?1:-1)*7;t.spin=rnd(-6,6);t.v=8;hearts();pop('CRASH!');snd(110,.4,'sawtooth',.3,40);snd(70,.5,'square',.2,30);const f=$('fx');f.className='hit';f.style.opacity=1;setTimeout(()=>f.style.opacity=0,220);
G.x+=(t.x>=G.x?-1:1)*.9;if(G.hp<=0){S='dead';G.over=0;G.speed*=.5}}
function finish(){S='over';$('hud').style.display='none';const km=(G.dist/1000).toFixed(2),sc=Math.floor(G.score);let nb=sc>best;if(nb)best=sc;coinsAll+=G.coins;save();try{YT&&YT.engagement.sendScore({value:sc})}catch(e){}
$('osc').textContent=sc;$('ost').textContent=km+' km   ·   '+G.coins+' coins';$('onb').textContent=nb?'NEW BEST!':'BEST '+best;$('over').style.display='flex';if(eng)eng.g.gain.value=0;if(nz)nz.g.gain.value=0}
function toMenu(){S='menu';$('menu').style.display='flex';$('over').style.display='none';$('pausem').style.display='none';$('hud').style.display='none';menuStat();G.speed=14;G.x=0;for(const a of[items,traffic,pick])for(const m of a)scene.remove(m.g||m);items.length=traffic.length=pick.length=0;sideZ[0]=sideZ[1]=20;spawnSides();}
// ---------- input ----------
const sws=$('sws');COLORS.forEach((c,i)=>{const d=document.createElement('div');d.className='sw';d.style.background='radial-gradient(circle at 35% 30%,#fff8,'+c+' 55%)';d.onclick=()=>{colorIdx=i;paintCol();save();snd(700,.1,'triangle',.1)};sws.appendChild(d)});
$('play').onclick=start;$('retry').onclick=start;$('tomenu').onclick=toMenu;$('resume').onclick=()=>setPause(false);$('pause').onclick=()=>setPause(true);
const wh=$('wheel'),wsvg=$('wsvg');
let wPrev=0;
function wPos(e){const r=wh.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);return{a:Math.atan2(dx,-dy),k:Math.min(1,Math.hypot(dx,dy)/(r.width*.3))}}
// only the rotation of the finger steers; full lock needs about a 115 degree turn
function wAng(e){const p=wPos(e);let d=p.a-wPrev;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;wPrev=p.a;wheelIn=cl(wheelIn+d*p.k/2,-1,1)}
wh.addEventListener('pointerdown',e=>{e.preventDefault();wheelAct=true;wh.setPointerCapture(e.pointerId);wPrev=wPos(e).a});wh.addEventListener('pointermove',e=>{if(wheelAct)wAng(e)});
const wEnd=()=>{wheelAct=false};wh.addEventListener('pointerup',wEnd);wh.addEventListener('pointercancel',wEnd);
const hold=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(true);el.classList.add('on')});const u=()=>{fn(false);el.classList.remove('on')};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)};
hold($('brake'),v=>brakeIn=v);hold($('nit'),v=>nitIn=v);
$('c').addEventListener('pointerdown',e=>{if(S==='play'){touchS=e.clientX<innerWidth/2?-1:1}});addEventListener('pointerup',e=>{touchS=0});
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')keyL=1;else if(k==='ArrowRight'||k==='KeyD')keyR=1;else if(k==='Space'||k==='ShiftLeft'||k==='KeyW'||k==='ArrowUp'){e.preventDefault();nitIn=true;if(S==='menu')start()}else if(k==='ArrowDown'||k==='KeyS')brakeIn=true;else if(k==='KeyP'||k==='Escape')setPause(!paused);else if(k==='Enter'&&S==='menu')start();else if(k==='Enter'&&S==='over')start()});
addEventListener('keyup',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')keyL=0;else if(k==='ArrowRight'||k==='KeyD')keyR=0;else if(k==='Space'||k==='ShiftLeft'||k==='KeyW'||k==='ArrowUp')nitIn=false;else if(k==='ArrowDown'||k==='KeyS')brakeIn=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
// ---------- spawning ----------
const TC=[0xf5f5fa,0x2b2f3a,0xff9f1a,0x34c4ff,0xb7bcc9,0x8e2bd6,0x20c05c,0xffd23f,0xe23b3b];
function spawnTraffic(){const n=1+(Math.random()<.4?1:0)+(Math.random()<.14?1:0),ls=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,n);for(const l of ls){const truck=Math.random()<.16,g=truck?makeTruck(TC[(Math.random()*TC.length)|0]):makeCar(TC[(Math.random()*TC.length)|0],{spoiler:Math.random()<.3,lite:true});
const t={g,x:LANE[l],z:-238,v:truck?rnd(16,24):rnd(20,38),len:g.userData.len,w:g.userData.w,hit:0,nm:0,vx:0,spin:0};g.position.set(t.x,0,t.z);scene.add(g);traffic.push(t)}}
function spawnCoins(){const l=LANE[(Math.random()*4)|0],n=6;for(let i=0;i<n;i++){const m=new THREE.Mesh(coinG,coinM);m.position.set(l,1.1,-235-i*4.5);m.userData.k='c';scene.add(m);pick.push(m)}}
function spawnNit(){const m=new THREE.Mesh(nitG,nitM);m.position.set(LANE[(Math.random()*4)|0],1.2,-235);m.rotation.z=.5;m.userData.k='n';scene.add(m);pick.push(m)}
// ---------- update ----------
const _v=new THREE.Vector3(),camL=new THREE.Vector3();
function update(dt){G.t+=dt;const play=S==='play',dead=S==='dead';
if(play||dead||S==='menu'){const maxS=52+Math.min(26,G.dist/450);let tg=maxS;G.nOn=false;
if(play){if(nitIn&&G.nitro>0){tg=maxS+30;G.nitro=Math.max(0,G.nitro-dt*.26);G.nOn=true}if(brakeIn)tg=Math.min(tg,20)}else tg=dead?0:16;
G.speed+=(tg-G.speed)*(dead?1.2:(tg>G.speed?(G.nOn?1.8:.5):1.7))*dt;
if(wheelAct==false)wheelIn*=Math.max(0,1-dt*8);
const inp=cl(wheelIn+keyR-keyL+touchS,-1,1);G.steer+=(inp-G.steer)*Math.min(1,dt*9);
if(play)G.x=cl(G.x+G.steer*(7+G.speed*.14)*Math.min(1,G.speed/18)*dt,-6.1,6.1);
if(G.inv>0)G.inv-=dt;G.shake=Math.max(0,G.shake-dt*2.2);
const d=G.speed*dt;G.dist+=d;if(play)G.score+=d*.1;
asphalt.offset.y+=d/14.4;curbT.offset.y+=d/4;railT.offset.x+=d/4;railR.offset.x-=d/4;gndT.offset.y+=d/15;
for(let i=items.length-1;i>=0;i--){const m=items[i];m.position.z+=d;if(m.position.z>30){scene.remove(m);items.splice(i,1)}}
for(const i of[0,1])sideZ[i]+=d;spawnSides();
if(play){if(G.dist>=G.nextT){spawnTraffic();G.nextT=G.dist+rnd(44,78)*(1-Math.min(.35,G.dist/25000))}if(G.dist>=G.nextC){spawnCoins();G.nextC=G.dist+rnd(70,130)}if(G.dist>=G.nextN){spawnNit();G.nextN=G.dist+rnd(650,900)}
const z=Math.floor(G.dist/2400)%3;if(z!==G.zone){G.zone=z;setTheme(z);pop(TH[z].n,'g')}}
for(let i=traffic.length-1;i>=0;i--){const t=traffic[i];t.z+=(G.speed-t.v)*dt;if(t.hit){t.x+=t.vx*dt;t.g.rotation.y+=t.spin*dt;t.vx*=.98}t.g.position.set(t.x,0,t.z);
for(const w of t.g.userData.wh)w.spin.rotation.x-=t.v*dt/.42;
if(t.z>40||t.z<-262){scene.remove(t.g);traffic.splice(i,1);continue}
if(play){const dz=Math.abs(t.z),dx=Math.abs(t.x-G.x);
if(!t.hit&&G.inv<=0&&dz<t.len/2+2.1&&dx<t.w/2+.95)crash(t);
else if(!t.nm&&!t.hit&&t.z>-1&&dx<3.3&&dx>=t.w/2+.7&&G.speed>30){t.nm=1;G.nm++;const b=50*Math.min(5,G.nm);G.score+=b;G.nitro=Math.min(1,G.nitro+.09);pop('NEAR MISS +'+b,'g');snd(900,.18,'triangle',.12,1500)}}}
for(let i=pick.length-1;i>=0;i--){const m=pick[i];m.position.z+=d;m.rotation.y+=dt*3.5;if(m.userData.k==='n')m.rotation.y+=dt*2;
if(m.position.z>6||(play&&m.position.z>-2.6&&Math.abs(m.position.x-G.x)<1.7&&m.position.z<2.6)){if(m.position.z<=6&&play){if(m.userData.k==='c'){G.coins++;G.score+=10;snd(1200+Math.min(G.coins,12)*40,.12,'triangle',.1,1800);$('coinN').textContent=G.coins}else{G.nitro=Math.min(1,G.nitro+.45);pop('NITRO!','g');snd(500,.3,'sawtooth',.12,1200)}}scene.remove(m);pick.splice(i,1)}}
}
// player car
const sp=G.speed,pc=player;pc.position.set(G.x,0,0);pc.rotation.y=-G.steer*.16;pc.userData.body.rotation.z=-G.steer*.05;pc.userData.body.rotation.x=cl((G.nOn?.03:0)-(brakeIn&&play?.03:0),-.05,.05);
pc.visible=!(G.inv>0&&play&&Math.floor(G.t*18)%2);
for(const w of pc.userData.wh){w.spin.rotation.x-=(S==='menu'?14:sp)*dt/.42;if(w.front)w.yaw.rotation.y=-G.steer*.45}
const fl=G.nOn?2.7+Math.random()*.7:.25+sp*.006+Math.random()*.1;pc.userData.fl.forEach((f,i)=>{f.scale.z=fl*(i%2?.7:1);f.scale.x=f.scale.y=(i%2?.5:1)*(G.nOn?1.5:.8)});if(pc.userData.gl)pc.userData.gl.material.opacity=G.nOn?1:.65;
// camera
const k=1-Math.exp(-dt*6);
if(S==='menu'){const a=G.t*.45;_v.set(Math.sin(a)*8.5,2.6+Math.sin(G.t*.5)*.4,Math.cos(a)*8.5);cam.position.lerp(_v,1-Math.exp(-dt*3));camL.set(0,.9,0);cam.fov+=(baseFov-cam.fov)*k;cam.lookAt(camL)}
else{G.camX+=(G.x*.7-G.camX)*Math.min(1,dt*5);_v.set(G.camX,3.5+(G.nOn?-.35:0),9.6+sp*.01);cam.position.lerp(_v,1-Math.exp(-dt*(S==='play'?7:3.5)));
if(G.shake>0)cam.position.add(_v.set(rnd(-1,1),rnd(-1,1),0).multiplyScalar(G.shake*.35));
camL.set(G.camX*1.1+G.x*.2,1.4,-16);cam.lookAt(camL);cam.rotateZ(-G.steer*.035);const tf=baseFov+sp*.1+(G.nOn?10:0);cam.fov+=(tf-cam.fov)*k}
if(G.nOn&&play)cam.position.add(_v.set(rnd(-1,1),rnd(-1,1),0).multiplyScalar(.04));
cam.updateProjectionMatrix();sky.position.copy(cam.position);
// streaks
const so=S==='play'?cl((sp-42)/40,0,.55):0;streak.material.opacity=so;if(so>0||G.nOn){const L=sp*.045,dz=sp*dt*1.35;for(let i=0;i<NS;i++){let z=sPos[i*6+2]+dz;if(z>12){z=-95;sPos[i*6]=sPos[i*6+3]=rnd(-14,14);sPos[i*6+1]=sPos[i*6+4]=rnd(.3,7)}sPos[i*6+2]=z;sPos[i*6+5]=z-L}sGeo.attributes.position.needsUpdate=true}
themeUpdate(dt);
// HUD
if(play||dead){const s=Math.round(sp*3.6);if(s!==lastSp){lastSp=s;$('spd').textContent=s}const dk=(G.dist/1000).toFixed(2);if(dk!==lastD){lastD=dk;$('distN').textContent=dk}$('nitf').style.height=(G.nitro*100)+'%';const fx=$('fx');if(G.nOn){fx.className='';fx.style.opacity=.65}else if(fx.className===''&&fx.style.opacity==='0.65')fx.style.opacity=0;
wsvg.style.transform='rotate('+(G.steer*80)+'deg)';
if(dead){G.over+=dt;if(G.over>1.1)finish()}}
// audio
if(eng&&AC){const on=(play||S==='menu')&&!paused,r=on?cl(sp/80,0,1.2):0;eng.o.frequency.setTargetAtTime(48+r*160+(G.nOn?25:0),AC.currentTime,.05);eng.o2.frequency.setTargetAtTime(24+r*80,AC.currentTime,.05);eng.f.frequency.setTargetAtTime(380+r*900,AC.currentTime,.05);eng.g.gain.setTargetAtTime(on?.05+r*.05:0,AC.currentTime,.08);
nz.g.gain.setTargetAtTime(on?(G.nOn?.18:r*.025):0,AC.currentTime,.06)}
}
let last=performance.now(),fr=0;
function loop(n){requestAnimationFrame(loop);let dt=Math.min((n-last)/1000,.05);last=n;if(!paused)update(dt);R.render(scene,cam);if(!fr){fr=1;try{YT&&YT.game.firstFrameReady()}catch(e){}}}
G.speed=14;spawnSides();paintCol();$('menu').style.display='flex';menuStat();
requestAnimationFrame(loop);load().then(()=>{try{YT&&YT.game.gameReady()}catch(e){}});
window.__dbg={G,start,get S(){return S},items,traffic,pick,update};
