// Episode 1 (v2): "Ramesh bhai and Pinku" - a night at the sweet shop. Low-poly characters, warm bulb, phone glow,
// city bokeh through the window, real depth of field (camera lens jittered per sample). render.mjs drives it frame by frame.
import * as THREE from 'three'; import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'; import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lin=(t,a,b)=>cl((t-a)/(b-a)),ss=x=>x*x*(3-2*x),io=(t,a,b)=>ss(lin(t,a,b)),out=x=>1-(1-x)**3,mix=(a,b,k)=>a+(b-a)*k;
const back=x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const job=await (await fetch('/job')).json(),CU=await (await fetch('../audio/cues.json')).json(),T=CU.dur;
const Q={};CU.cues.forEach((c,i)=>{Q[c.id]=c;c.i=i;c.next=CU.cues[i+1]?.s??T});
const MS=(()=>{const m=CU.mouth,o=[];let v=0;for(const x of m){v+=(x-v)*(x>v?.55:.28);o.push(v)}return o})();
const mouthAt=t=>{const f=t*30,i=Math.floor(f),a=MS[Math.max(0,Math.min(MS.length-1,i))]||0,b=MS[Math.max(0,Math.min(MS.length-1,i+1))]||0;return a+(b-a)*(f-i)};
const lineAt=t=>{let r=CU.cues[0];for(const c of CU.cues)if(t>=c.s-.05)r=c;return r};
let seed=11;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,H);R.toneMapping=THREE.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color('#0b1020');
await document.fonts.load('80px Fred');
// ---------- materials: faceted low-poly look
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:0,flatShading:true,...o});
const glow=(c,i=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),toneMapped:false});
const mk=(g,m,sh=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;return o};
const ico=(r,d=2)=>new THREE.IcosahedronGeometry(r,d);
const M={wood:mat('#8a4b2a',{roughness:.6}),woodD:mat('#5a2e1a'),wall:mat('#a8683f',{roughness:.9}),wallD:mat('#b8733d'),floor:mat('#6b3d28'),
 skin:mat('#e0a27a',{roughness:.5}),hair:mat('#2a1d18',{roughness:.8}),grey:mat('#6e655e'),kurta:mat('#e8a23c'),vest:mat('#7a1f2b'),
 glass:new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,transmission:.9,thickness:.02,transparent:true,opacity:.25}),
 black:mat('#0c0c0c',{roughness:.65}),white:mat('#fbfaf6',{roughness:.3}),pin:mat('#e8323e',{roughness:.45}),pinD:mat('#b81f2b',{roughness:.5}),gold:mat('#d9a43a',{roughness:.35,metalness:.4})};
// ---------- the shop
const shop=new THREE.Group();S.add(shop);
shop.add(mk(new THREE.BoxGeometry(8,.1,8).translate(0,-.05,0),M.floor));
const backWall=mk(new THREE.BoxGeometry(8,4,.1).translate(0,2,-1.9),M.wall);shop.add(backWall);
// window cut in the back wall (right side): frame + night outside full of city lights
const winX=-.15,winY=1.95,winW=1.7,winH=1.3;
backWall.visible=false;{const parts=[[(-4+winX-winW/2)/2-0+0,winW,0],[0,0,0]];}
const wallPart=(x0,x1,y0,y1)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,.1).translate((x0+x1)/2,(y0+y1)/2,-1.9);shop.add(mk(g,M.wall))};
wallPart(-4,winX-winW/2,0,4);wallPart(winX+winW/2,4,0,4);wallPart(winX-winW/2,winX+winW/2,0,winY-winH/2);wallPart(winX-winW/2,winX+winW/2,winY+winH/2,4);
for(const[x,y,w,h]of[[winX,winY+winH/2,winW+.1,.07],[winX,winY-winH/2,winW+.1,.07],[winX-winW/2,winY,.07,winH],[winX+winW/2,winY,.07,winH],[winX,winY,.04,winH]])shop.add(mk(new THREE.BoxGeometry(w,h,.14).translate(x,y,-1.86),M.woodD));
const night=new THREE.Group();S.add(night);night.add(new THREE.Mesh(new THREE.PlaneGeometry(40,20).translate(0,4,-14),glow('#0d1630')));
for(let i=0;i<70;i++){const c=['#ffb54a','#ffd37a','#ff7a5a','#7ab8ff','#fff1c8'][Math.floor(rnd()*5)],z=-5-rnd()*7,s=.05+rnd()*.07;
 const b=new THREE.Mesh(new THREE.SphereGeometry(s,10,8),glow(c,1.6+rnd()*1.5));b.position.set(winX+(rnd()-.5)*6,.6+rnd()*3.2,z);night.add(b)}
// shelves on the back wall (left) with sweet boxes
for(let r=0;r<3;r++){const sh=mk(new RoundedBoxGeometry(1.9,.05,.32,2,.01),M.woodD);sh.position.set(1.75,1.25+r*.55,-1.74);shop.add(sh);
 for(let k=0;k<6;k++){const c=['#e8505f','#f7c23a','#3fbf86','#ff9fb0','#3f86e8','#f0763a'][Math.floor(rnd()*6)],w=.18+rnd()*.1,h=.12+rnd()*.14;
  const bx=mk(new RoundedBoxGeometry(w,h,.22,2,.015),mat(c));bx.position.set(.9+k*.31+rnd()*.05,1.28+r*.55+h/2,-1.72);bx.rotation.y=(rnd()-.5)*.2;shop.add(bx)}}
// sign board above the shelves
{const c=document.createElement('canvas');c.width=1024;c.height=220;const g=c.getContext('2d');g.fillStyle='#7a1f2b';g.beginPath();g.roundRect(0,0,1024,220,40);g.fill();g.strokeStyle='#ffd27a';g.lineWidth=10;g.stroke();
 g.font='120px Fred';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd27a';g.fillText('Ramesh Sweets',512,118);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
 const sg=mk(new THREE.PlaneGeometry(1.5,.32),new THREE.MeshStandardMaterial({map:tx,roughness:.6}));sg.position.set(1.75,3.15,-1.83);shop.add(sg)}
// hanging bulb (warm key light)
const bulbPos=V(-.05,2.35,-.35);
shop.add(mk(new THREE.CylinderGeometry(.006,.006,1.6,6).translate(bulbPos.x,bulbPos.y+.85,bulbPos.z),M.black,false));
const shade=mk(new THREE.ConeGeometry(.2,.16,10,1,true).translate(bulbPos.x,bulbPos.y+.07,bulbPos.z),mat('#2d4a3a',{side:THREE.DoubleSide}));shop.add(shade);
const bulb=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),glow('#ffd9a0',4));bulb.position.copy(bulbPos);shop.add(bulb);
// counter (front of shot) with a glass sweets case
const counter=mk(new RoundedBoxGeometry(3.4,1.0,.85,3,.04).translate(0,.5,0),M.wood);shop.add(counter);
const top=mk(new RoundedBoxGeometry(3.5,.06,.95,2,.02).translate(0,1.03,0),M.woodD);shop.add(top);
const caseG=new THREE.Group();caseG.position.set(.95,1.06,.0);shop.add(caseG);
caseG.add(mk(new RoundedBoxGeometry(1.0,.38,.6,2,.02).translate(0,.19,0),M.glass,false));
for(let k=0;k<14;k++){const lad=mk(ico(.045,1),mat(['#f39a2b','#f7c23a','#fbe7c6','#e9c27a'][k%4]));lad.position.set(-.4+(k%7)*.13,.06+Math.floor(k/7)*.09,-.12+Math.floor(k/7)*.2);caseG.add(lad)}
// jalebi swirl on a plate near the case
{const p=mk(new THREE.CylinderGeometry(.16,.13,.02,16),M.white);p.position.set(.62,1.07,.28);shop.add(p);
 for(let k=0;k<3;k++){const j=mk(new THREE.TorusGeometry(.05+k*.012,.012,6,18),mat('#f5a623',{roughness:.3}));j.rotation.x=-PI/2;j.position.set(.59+k*.03,1.095+k*.012,.27);shop.add(j)}}
// ---------- the phone on a little stand, screen facing Ramesh
const PC=document.createElement('canvas');PC.width=540;PC.height=1080;const pg=PC.getContext('2d');const phoneTx=new THREE.CanvasTexture(PC);phoneTx.colorSpace=THREE.SRGBColorSpace;
const phone=new THREE.Group();phone.position.set(-.3,1.06,.05);phone.rotation.set(0,PI,0);shop.add(phone);
const tilt=new THREE.Group();tilt.rotation.x=-.42;phone.add(tilt);
tilt.add(mk(new RoundedBoxGeometry(.085,.17,.01,2,.006).translate(0,.09,0),M.black));
const screen=new THREE.Mesh(new THREE.PlaneGeometry(.077,.154),new THREE.MeshBasicMaterial({map:phoneTx,toneMapped:false}));screen.position.set(0,.09,.0055);tilt.add(screen);
shop.add(mk(new THREE.BoxGeometry(.06,.02,.05).translate(-.3,1.07,.02),M.gold));
const phoneLight=new THREE.PointLight('#9fd0ff',.0,1.5,2);phoneLight.position.set(-.3,1.2,-.1);S.add(phoneLight);
// ---------- Ramesh bhai (big head, round glasses, moustache, orange kurta, maroon vest)
const ram={g:new THREE.Group(),head:new THREE.Group()};ram.g.position.set(-.12,0,-.72);S.add(ram.g);
{const g=ram.g;const torso=mk(ico(.27,3),M.kurta);torso.scale.set(1.05,1.22,.75);torso.position.y=1.16;g.add(torso);
 const vest=mk(ico(.275,3),M.vest);vest.scale.set(1.02,.85,.62);vest.position.set(0,1.22,-.04);g.add(vest);
 const neck=mk(new THREE.CylinderGeometry(.07,.08,.1,8),M.skin);neck.position.y=1.47;g.add(neck);
 const hd=ram.head;hd.position.y=1.49;g.add(hd);
 const skull=mk(ico(.24,3),M.skin);skull.scale.set(1,1.05,.98);skull.position.y=.2;hd.add(skull);
 for(const s of[-1,1]){const e=mk(ico(.05,1),M.skin);e.scale.set(.6,1,.8);e.position.set(.235*s,.2,0);hd.add(e);
  const side=mk(ico(.12,1),M.grey);side.scale.set(.55,.8,1);side.position.set(.19*s,.26,-.05);hd.add(side)}
 for(const[x0,z0,r0]of[[-.06,.05,.07],[.05,.07,.065],[0,-.04,.08],[-.11,-.02,.06],[.11,0,.06]]){const tf=mk(ico(r0*.8,1),M.hair);tf.scale.set(1,.4,1);tf.position.set(x0,.425,z0);hd.add(tf)}const backH=mk(ico(.2,1),M.grey);backH.scale.set(1.05,.7,.7);backH.position.set(0,.22,-.13);hd.add(backH);
 const nose=mk(ico(.045,2),M.skin);nose.scale.set(1,.9,1.1);nose.position.set(0,.17,.23);hd.add(nose);
 ram.must=new THREE.Group();ram.must.position.set(0,.105,.225);hd.add(ram.must);
 for(const s of[-1,1]){const m=mk(new THREE.CapsuleGeometry(.014,.05,3,6).rotateZ(PI/2+.4*s),M.hair);m.position.set(.04*s,-.004,0);ram.must.add(m)}
 ram.mouth=mk(new THREE.SphereGeometry(.035,12,8),mat('#3b1411',{flatShading:false}),false);ram.mouth.scale.set(1,.15,.4);ram.mouth.position.set(0,.06,.215);hd.add(ram.mouth);
 ram.eyes=[];ram.brows=[];ram.lids=[];
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(.085*s,.235,.2);hd.add(e);
  const wht=mk(new THREE.SphereGeometry(.04,20,14),M.white,false);wht.scale.set(1,1.12,.55);e.add(wht);
  const pu=mk(new THREE.SphereGeometry(.023,14,10),M.black,false);pu.position.set(0,-.002,.017);e.add(pu);
  const hl=new THREE.Mesh(new THREE.SphereGeometry(.0055,8,6),glow('#ffffff',1.2));hl.position.set(-.008,.01,.028);e.add(hl);
  const lid=mk(new THREE.SphereGeometry(.039,16,12,0,PI*2,0,PI/2),M.skin,false);lid.scale.set(1,1.1,.62);lid.rotation.x=-1.25;e.add(lid);ram.lids.push(lid);
  const rim=mk(new THREE.TorusGeometry(.058,.0045,6,32),M.black);rim.position.set(.085*s,.235,.235);hd.add(rim);
  const br=mk(new THREE.CapsuleGeometry(.011,.05,3,6).rotateZ(PI/2),mat('#0d0908',{roughness:.9}));br.position.set(.085*s,.31,.215);hd.add(br);ram.brows.push(br);ram.eyes.push(e)}
 hd.add(mk(new THREE.BoxGeometry(.05,.005,.005).translate(0,.24,.24),M.black));
 ram.arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(.27*s,1.38,0);g.add(sh);
  const up=mk(new THREE.CapsuleGeometry(.075,.22,4,8),M.kurta);up.position.y=-.16;sh.add(up);
  const el=new THREE.Group();el.position.y=-.32;sh.add(el);const lo=mk(new THREE.CapsuleGeometry(.065,.2,4,8),M.kurta);lo.position.y=-.13;el.add(lo);
  const hand=mk(ico(.06,1),M.skin);hand.scale.set(1,1.1,.8);hand.position.y=-.29;el.add(hand);ram.arms.push({sh,el,s})}}
// rupee note (for the "pay Google?" line)
const note=new THREE.Group();{const c=document.createElement('canvas');c.width=256;c.height=120;const g=c.getContext('2d');g.fillStyle='#d98ab0';g.fillRect(0,0,256,120);g.fillStyle='#7a2a55';g.font='64px Fred';g.textAlign='center';g.textBaseline='middle';g.fillText('₹500',128,62);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;note.add(new THREE.Mesh(new THREE.PlaneGeometry(.16,.075),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.8})))}
note.visible=false;S.add(note);
// ---------- Pinku: a little map pin with big eyes
const pin={g:new THREE.Group(),body:new THREE.Group()};pin.g.position.set(.17,1.06,.2);S.add(pin.g);pin.g.add(pin.body);
{const b=pin.body;const headM=mk(ico(.085,3),M.pin);headM.position.y=.19;b.add(headM);
 const tip=mk(new THREE.ConeGeometry(.064,.15,16).rotateX(PI).translate(0,.085,0),M.pinD);b.add(tip);
 const shadowDisc=mk(new THREE.CircleGeometry(.03,16).rotateX(-PI/2).translate(0,.002,0),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.35}),false);pin.g.add(shadowDisc);
 pin.eyes=[];pin.lids=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(.035*s,.205,.07);b.add(e);
  const wht=mk(new THREE.SphereGeometry(.027,16,12),M.white,false);wht.scale.set(1,1.2,.6);e.add(wht);
  const pu=mk(new THREE.SphereGeometry(.015,12,8),M.black,false);pu.position.set(0,-.003,.014);e.add(pu);pin.eyes.push(pu);
  const hl=new THREE.Mesh(new THREE.SphereGeometry(.0045,8,6),glow('#ffffff',1.2));hl.position.set(-.006,.007,.022);e.add(hl);
  const lid=mk(new THREE.SphereGeometry(.029,16,12,0,PI*2,0,PI/2),M.pin,false);lid.scale.set(1,1.2,.64);lid.rotation.x=-1.35;e.add(lid);pin.lids.push(lid)}}
// ---------- lights
S.add(new THREE.HemisphereLight('#8fb0ff','#3a2216',.35));
const key=new THREE.PointLight('#ffc98a',4.2,6,1.6);key.position.copy(bulbPos).add(V(0,-.06,0));key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.002;key.shadow.radius=6;S.add(key);
const rim=new THREE.DirectionalLight('#7aa6ff',1.1);rim.position.set(2.5,3,-4);S.add(rim);
const fillL=new THREE.PointLight('#ffd2a8',1.6,5,2);fillL.position.set(.5,1.5,1.4);S.add(fillL);
// ---------- phone screen pictures (what Pinku explains)
const PW=540,PH=1080;
function rr(x,y,w,h,r,f){pg.beginPath();pg.roundRect(x,y,w,h,r);pg.fillStyle=f;pg.fill()}
function txt(s,px,x,y,c,al='left',f='Fred'){pg.font=px+'px '+f;pg.textAlign=al;pg.textBaseline='middle';pg.fillStyle=c;pg.fillText(s,x,y)}
function star(x,y,r,c){pg.beginPath();for(let i=0;i<10;i++){const rr2=i%2?r*.45:r,a=-PI/2+i*PI/5;pg.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}pg.closePath();pg.fillStyle=c;pg.fill()}
function mapBg(){pg.fillStyle='#eef0e6';pg.fillRect(0,0,PW,PH);pg.strokeStyle='#ffffff';pg.lineWidth=26;for(const y of[260,560,860]){pg.beginPath();pg.moveTo(0,y);pg.lineTo(PW,y-60);pg.stroke()}for(const x of[120,400]){pg.beginPath();pg.moveTo(x,0);pg.lineTo(x+40,PH);pg.stroke()}
 pg.fillStyle='#7fc4f0';pg.beginPath();pg.moveTo(0,640);pg.bezierCurveTo(180,600,300,760,PW,700);pg.lineTo(PW,800);pg.bezierCurveTo(300,860,180,700,0,740);pg.fill();
 pg.fillStyle='#bfe3a8';pg.beginPath();pg.roundRect(250,330,140,120,20);pg.fill()}
function mapPin(x,y,s=1,c='#e8323e'){pg.save();pg.translate(x,y);pg.scale(s,s);pg.fillStyle=c;pg.beginPath();pg.arc(0,-46,30,PI,0);pg.lineTo(0,0);pg.closePath();pg.fill();pg.beginPath();pg.arc(0,-46,30,0,PI*2);pg.fill();pg.fillStyle='#fff';pg.beginPath();pg.arc(0,-46,12,0,PI*2);pg.fill();pg.restore()}
function fish(x,y,s,t){pg.save();pg.translate(x,y);pg.scale(s,s);pg.fillStyle='#f08a3a';pg.beginPath();pg.ellipse(0,0,26,15,0,0,PI*2);pg.fill();pg.beginPath();pg.moveTo(-22,0);pg.lineTo(-44,-14+4*Math.sin(t*9));pg.lineTo(-44,14+4*Math.sin(t*9));pg.fill();pg.fillStyle='#111';pg.beginPath();pg.arc(12,-4,3.5,0,PI*2);pg.fill();pg.restore()}
function searchBar(q,y=90){rr(30,y-40,PW-60,80,40,'#ffffff');txt('🔍 '+q,34,60,y+2,'#333','left','Fred, "Segoe UI Emoji"')}
const tick=(x,y,c='#22b45a')=>{pg.fillStyle=c;pg.beginPath();pg.arc(x,y,22,0,PI*2);pg.fill();pg.strokeStyle='#fff';pg.lineWidth=6;pg.lineCap='round';pg.beginPath();pg.moveTo(x-10,y);pg.lineTo(x-2,y+8);pg.lineTo(x+11,y-9);pg.stroke()};
const cross=(x,y)=>{pg.fillStyle='#e8323e';pg.beginPath();pg.arc(x,y,22,0,PI*2);pg.fill();pg.strokeStyle='#fff';pg.lineWidth=6;pg.lineCap='round';pg.beginPath();pg.moveTo(x-8,y-8);pg.lineTo(x+8,y+8);pg.moveTo(x+8,y-8);pg.lineTo(x-8,y+8);pg.stroke()};
function drawPhone(t){pg.clearRect(0,0,PW,PH);const L=lineAt(t),id=L.id,k=t-L.s;
 if(['h1','h2'].includes(id)){pg.fillStyle='#f5f5f5';pg.fillRect(0,0,PW,PH);searchBar('mithai near me');rr(30,190,PW-60,230,24,'#fff6d6');txt('1',60,70,305,'#f5b400');mapPin(140,330,.8);txt('Gupta Sweets',40,190,270,'#222');for(let s2=0;s2<5;s2++)star(205+s2*36,325,14,'#f5b400');txt('New · Opened last month',26,190,378,'#888');
  ['Shree Mithai','Kanha Sweets'].forEach((n,i)=>{rr(30,450+i*180,PW-60,160,24,'#ffffff');mapPin(80,560+i*180,.7);txt(n,34,130,510+i*180,'#222')});if(id==='h2'){rr(30,820,PW-60,150,24,'#ffe8ea');txt('Ramesh Sweets: ???',36,PW/2,895,'#c0392b','center')}return}
 if(['r1','r2','p1','r3'].includes(id)){pg.fillStyle='#f5f5f5';pg.fillRect(0,0,PW,PH);searchBar('mithai near me');
  ['Gupta Sweets','Shree Mithai','Kanha Sweets'].forEach((n,i)=>{rr(30,190+i*190,PW-60,170,24,'#ffffff');mapPin(80,300+i*190,.7);txt(n,36,130,250+i*190,'#222');for(let s=0;s<5;s++)star(145+s*34,300+i*190,13,'#f5b400')});
  rr(30,790,PW-60,170,24,'#ffe8ea');txt('Ramesh Sweets?',36,60,850,'#c0392b');txt('nahi mila',30,60,905,'#c0392b');return}
 if(['p2','r4'].includes(id)){pg.fillStyle='#ffffff';pg.fillRect(0,0,PW,PH);txt('Business Profile',40,PW/2,90,'#222','center');rr(30,150,PW-60,120,24,'#f3f3f3');txt('Ramesh Sweets',38,60,210,'#222');
  txt('Category',32,60,340,'#777');const fixed=id==='r4'&&k>.6;rr(30,370,PW-60,110,24,fixed?'#e8ffef':'#ffe8ea');
  if(!fixed){txt('General Store',40,60,425,'#c0392b');cross(PW-80,425)}else{const n=Math.floor(cl((k-.6)/.8)*10);txt('Sweet Shop'.slice(0,n),40,60,425,'#1e8f4a');if(n>=10)tick(PW-80,425)}
  return}
 if(['p3','r5','p4'].includes(id)){mapBg();const mv=0;mapPin(270,720,1.3);txt('Ramesh Sweets',30,270,600,'#c0392b','center');
  if(id!=='p3'||k>1.2){for(let i=0;i<4;i++){const fx=90+i*120+12*Math.sin(t*2+i),fy=735+16*Math.sin(t*3+i*2);fish(fx,fy,1,t+i);if(id==='p4'&&k>.4+i*.25){for(let s=0;s<5;s++)star(fx-36+s*18,fy-44,8,'#f5b400')}}}
  rr(30,40,PW-60,90,30,'#ffffff');txt(id==='p4'?'⭐⭐⭐⭐⭐ by fish':'Pin: nadi mein 🌊',32,PW/2,86,'#333','center','Fred, "Segoe UI Emoji"');return}
 if(['p5','r6'].includes(id)){mapBg();const g=id==='r6'?1:io(k,1.4,2.6);const px=mix(270,200,g),py=mix(720,420,g);mapPin(px,py,1.3,g>=1?'#22b45a':'#e8323e');
  pg.fillStyle='#2f7bff';pg.beginPath();pg.arc(310,520,16,0,PI*2);pg.fill();pg.strokeStyle='rgba(47,123,255,.4)';pg.lineWidth=6;pg.beginPath();pg.arc(310,520,40+10*Math.sin(t*4),0,PI*2);pg.stroke();
  txt('Customer',28,310,575,'#2f7bff','center');rr(30,40,PW-60,90,30,'#ffffff');txt(g>=1?'Pin sahi ✓  ab paas ho':'Pin galat = aap door',32,PW/2,86,'#333','center');return}
 if(['p6','r7','p7'].includes(id)){pg.fillStyle='#f5f5f5';pg.fillRect(0,0,PW,PH);txt('Reviews',44,PW/2,90,'#222','center');
  rr(30,150,PW-60,200,24,'#ffffff');txt('Neha',34,60,200,'#222');for(let s=0;s<5;s++)star(75+s*34,250,14,'#f5b400');txt('Jalebi best hai!',30,60,305,'#555');
  rr(30,380,PW-60,220,24,'#ffffff');txt('Sharma ji',34,60,430,'#222');star(75,480,14,'#f5b400');for(let s=1;s<5;s++)star(75+s*34,480,14,'#dddddd');txt('Mithai theek thi.',30,60,535,'#555');
  if(id!=='p6'){const show=cl((t-Q.r7.s-1.2)/.4);if(show>0){rr(60,630,PW-90,120,24,'#ffe8ea');txt('Owner: "Aap bhi."',34,90,690,'#c0392b');if(id==='p7')cross(PW-70,690)}}
  else{rr(60,630,PW-90,120,24,'#e8ffef');txt('Owner: "Shukriya ji!"',34,90,690,'#1e8f4a');tick(PW-70,690)}return}
 if(['r8','p8'].includes(id)){pg.fillStyle='#f5f5f5';pg.fillRect(0,0,PW,PH);searchBar('mithai near me');
  rr(30,170,PW-60,150,24,'#fff6d6');rr(50,190,150,44,22,'#f5b400');txt('Sponsored',26,125,213,'#222','center');txt('Ad: Kisi ki dukaan',32,60,275,'#333');
  txt('Map results',32,40,375,'#7a1f2b');['Ramesh Sweets','Gupta Sweets','Kanha Sweets'].forEach((n,i)=>{rr(30,410+i*150,PW-60,130,24,'#fff');mapPin(80,500+i*150,.6);txt(n,34,130,475+i*150,'#222')});
  if(id==='p8'){rr(30,880,PW-60,120,24,'#ffe8ea');txt('₹ = Ad. Ranking nahi.',34,PW/2,940,'#c0392b','center')}return}
 // r9, p9, cta: the checklist
 pg.fillStyle='#ffffff';pg.fillRect(0,0,PW,PH);txt('Ramesh Sweets',40,PW/2,90,'#222','center');for(let s=0;s<5;s++)star(170+s*50,160,20,'#f5b400');
 [['Category: Sweet Shop',Q.r9.s+.3],['Pin sahi jagah',Q.r9.s+1.0],['Reviews + jawab',Q.r9.s+1.7]].forEach(([s,a],i)=>{rr(30,240+i*150,PW-60,120,24,t>=a?'#e8ffef':'#f3f3f3');txt(s,34,60,300+i*150,'#222');if(t>=a)tick(PW-80,300+i*150)});
 mapPin(PW/2,960,1.4,'#22b45a')}
// ---------- acting
const blinkAt=s=>[...Array(60)].map((_,i)=>.9+i*2.7+((i*7+s)%5)*.33);
const BR=blinkAt(1),BP=blinkAt(3);
const blink=(t,L)=>L.map(b=>cl(1-Math.abs(t-b-.06)/.07)).reduce((a,b)=>Math.max(a,b),0);
function talkLv(t,who){const c=lineAt(t);if(c.who!==who||t>c.e+.05)return 0;return mouthAt(t)}
function arm(a,shX,shZ,elX){a.sh.rotation.set(shX,0,shZ);a.el.rotation.set(elX,0,0)}
function actRamesh(t){const lv=talkLv(t,'R'),id=lineAt(t).id,k=t-lineAt(t).s;
 const shock=id==='r5'?io(k,0,.15)*(1-io(k,1.2,1.6)):0,outr=(id==='r3'||id==='h1')?io(k,0,.25)*(id==='h1'?1-io(k,2.2,2.8):1):0,proud=id==='r6'||id==='r4'?io(k,.2,.6):0,smug=id==='r7'?io(k,.1,.5):0,sad=id==='r1'||id==='h2'?io(k,0,.5):0,scheme=id==='r8'?io(k,0,.4):0,count=id==='r9'?1:0;
 const look=['h2','p1','p2','p3','p4','p5','p6','p7','p8','p9','cta'].includes(id)?1:0;
 const h=ram.head;h.rotation.set(-.12+.05*lv-.12*sad+.08*shock-.06*look+.02*Math.sin(t*1.7),.35*look+.05*Math.sin(t*.9)-.1*smug,.04*Math.sin(t*1.3)+.12*smug-.05*scheme);
 h.position.y=1.49+.03*shock;ram.g.position.y=.006*Math.sin(t*2.2);
 ram.mouth.scale.set(1+.4*lv,.15+1.4*lv+.6*shock,.4);ram.must.position.y=.105+.012*lv;
 const by=.295+.025*lv+.05*shock+.03*outr-.015*sad;ram.brows.forEach((b,i)=>{b.position.y=by;b.rotation.z=(i?1:-1)*(.25*sad-.25*outr-.15*scheme+.1*smug)});
 const bl=blink(t,BR);ram.lids.forEach(l=>l.rotation.x=mix(-1.25,.05,Math.max(bl,.35*smug+.3*scheme)));
 ram.eyes.forEach(e=>e.scale.setScalar(1+.25*shock));
 const [Rt,Lf]=ram.arms;// Rt = character's right (screen left)
 arm(Rt,mix(-.25,-2.6,outr)+mix(0,-1.1,count),mix(-.15,-.35,outr),mix(-1.1,-.5,outr)-.3*proud);
 arm(Lf,mix(-.25,-2.6,outr)-1.0*scheme-.9*proud,mix(.15,.35,outr),mix(-1.1,-.5,outr)-1.2*scheme-1.0*proud);
 note.visible=scheme>0.05;if(note.visible){Lf.el.updateWorldMatrix(true,true);const p=V(0,-.33,.05).applyMatrix4(Lf.el.matrixWorld);note.position.copy(p);note.rotation.set(-.3,.4,.15*Math.sin(t*6))}}
function actPinku(t){const lv=talkLv(t,'P'),id=lineAt(t).id,k=t-lineAt(t).s;
 const toCam=id==='cta'?io(k,0,.6):0,stare=id==='p7'?1:0;
 const hop=(lineAt(t).who==='P'&&k<.35)?Math.sin(PI*cl(k/.35))*.035:0;
 pin.body.position.y=hop+.004*Math.sin(t*3.1);pin.body.scale.set(1+.08*lv,1-.07*lv,1+.08*lv);
 pin.g.rotation.y=mix(-.35,0,toCam)+.08*Math.sin(t*.7);pin.body.rotation.z=.06*Math.sin(t*1.1)+.1*lv*Math.sin(t*9)*(1-stare);
 const bl=blink(t,BP)*(1-stare);pin.lids.forEach(l=>l.rotation.x=mix(-1.35,.05,Math.max(bl,.45*stare)));
 pin.eyes.forEach(p=>{p.position.x=mix(-.007,0,toCam)+.002*Math.sin(t*.5);p.position.y=-.003+.004*(1-toCam)})}
// ---------- shots: camera, focus point and lens size per line
const RH=()=>ram.head.getWorldPosition(V(0,0,0)).add(V(0,.22,0)),PE=()=>pin.body.getWorldPosition(V(0,0,0)).add(V(0,.2,0));
const shot={pos:V(0,0,0),tgt:V(0,0,0),focus:V(0,0,0),ap:.01,fov:30};
function cameraFor(t){const L=lineAt(t+.12),id=L.id,k=t-L.s,d=L.next-L.s;let p,g,f,ap=.012,fov=30;const push=ss(cl(k/Math.max(2.5,d)));
 const wide=()=>{p=V(mix(.35,.28,push),1.52,mix(2.45,2.25,push));g=V(.02,1.38,-.2);f=PE();ap=.006;fov=34};
 const cuR=()=>{const h=RH();p=V(.24,1.4,mix(.75,.66,push));g=h.clone().add(V(0,-.14,0));f=h;ap=.014;fov=36};
 const cuP=()=>{const e=PE();p=V(.1,1.27,mix(.88,.82,push));g=e.clone().add(V(-.03,.03,0));f=e;ap=.01;fov=30};
 const ins=()=>{const s=screen.getWorldPosition(V(0,0,0)),n=V(0,0,1).applyQuaternion(screen.getWorldQuaternion(new THREE.Quaternion()));p=s.clone().add(n.multiplyScalar(mix(.27,.24,push)));g=s;f=s;ap=.0035;fov=34};
 const plan={h1:k>.9&&k<3.1?'ins':'cuR',h2:'cuP',r1:'wide',r2:'cuR',p1:'cuP',r3:'cuR',p2:'cuP',r4:'ins',p3:'ins',r5:'cuR',p4:'ins',p5:'ins',r6:'cuR',p6:k<1.6?'cuP':'ins',r7:k<1.1?'cuR':'ins',p7:'cuP',r8:'cuR',p8:'ins',r9:'wide',p9:'cuP',cta:'cta'}[id];
 ({wide,cuR,cuP,ins})[plan]?.();
 if(plan==='cta'){const e=PE();p=V(.17,1.24,mix(1.15,.95,io(k,0,1.2)));g=e.clone().add(V(0,0,0));f=e;ap=.011;fov=26}
 if(id==='r5'){const z=io(k,0,.18);p.lerp(RH().add(V(.06,-.08,.34)),.45*z)}// snap zoom on the shock
 const hh=V(.004*Math.sin(t*.9)+.002*Math.sin(t*2.3),.003*Math.sin(t*1.1+1),0);p.add(hh);g.add(hh.multiplyScalar(.5));shot.pos.copy(p);shot.tgt.copy(g);shot.focus.copy(f);shot.ap=ap;shot.fov=fov;return plan}
const cam=new THREE.PerspectiveCamera(30,W/H,.02,60);
function state(t){actRamesh(t);actPinku(t);drawPhone(t);phoneTx.needsUpdate=true;phoneLight.intensity=.9;key.intensity=4.2+.15*Math.sin(t*13)*Math.sin(t*3.7);return cameraFor(t)}
// ---------- film-style accumulation with depth of field
const opt={type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter},rt=new THREE.WebGLRenderTarget(W,H,opt),acc=new THREE.WebGLRenderTarget(W,H,{...opt,type:THREE.FloatType,depthBuffer:false});R.getContext().getExtension('EXT_float_blend');
const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const add=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},k:{value:1}},vertexShader:vs,fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(12.))*k,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}));
const fin=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:acc.texture},s:{value:0}},vertexShader:vs,fragmentShader:`uniform sampler2D t;uniform float s;varying vec2 u;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,u).rgb;vec3 b=vec3(0.);float ww=0.;for(int i=0;i<40;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*12.;vec3 q=texture2D(t,u+vec2(cos(a),sin(a))*r/vec2(1080.,1920.)).rgb;float w=1.-float(i)/42.;b+=max(q-.9,0.)*w;ww+=w;}c+=b/ww*.7;
 c*=1.05;vec2 d=u-.5;c*=1.-dot(d,d)*.7;c=ac(c);c=pow(c,vec3(.97));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031,c));float n=fract(sin(dot(gl_FragCoord.xy+s,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)*.014,1.);}`,depthTest:false}));
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const right=V(0,0,0),upv=V(0,0,0),fwd=V(0,0,0);
function frame(f){const N=job.N,t0=f/job.FPS;R.setRenderTarget(acc);R.setClearColor(0,1);R.clear();
 for(let i=0;i<N;i++){const t=t0+(i+.5)/N*.5/job.FPS;state(t);
  // lens: sample a disc around the camera position, always looking at the focus point (sharp there, soft elsewhere)
  const a=hal(i+1,2)*PI*2,r=Math.sqrt(hal(i+1,3))*shot.ap;fwd.copy(shot.tgt).sub(shot.pos).normalize();right.crossVectors(fwd,V(0,1,0)).normalize();upv.crossVectors(right,fwd);
  const fd=shot.focus.clone().sub(shot.pos).dot(fwd),fp=shot.pos.clone().add(fwd.clone().multiplyScalar(fd)),aim=shot.tgt.clone().sub(fp);
  cam.position.copy(shot.pos).addScaledVector(right,Math.cos(a)*r).addScaledVector(upv,Math.sin(a)*r);cam.fov=shot.fov;cam.lookAt(fp);cam.updateMatrixWorld();
  // keep the framing of tgt while focusing on fp: shift the view so tgt stays centred
  cam.updateProjectionMatrix();const pt=shot.tgt.clone().project(cam),pe=cam.projectionMatrix.elements;pe[8]=pt.x+(hal(i+1,5)-.5)*2/W;pe[9]=pt.y+(hal(i+1,7)-.5)*2/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  R.setRenderTarget(rt);R.clear();R.render(S,cam);R.autoClear=false;R.setRenderTarget(acc);add.material.uniforms.k.value=1/N;add.render(R);R.autoClear=true}
 state(t0);R.setRenderTarget(null);fin.material.uniforms.s.value=f%97;fin.render(R)}
// ---------- captions (small and clean, like a film subtitle) and the 3 lesson chips
const C=document.createElement('canvas');C.width=W;C.height=H;const x=C.getContext('2d');
function wrap(s,max){x.font='62px Fred';const w=s.split(' '),L=[];let l='';for(const q of w){const t2=l?l+' '+q:q;if(x.measureText(t2).width>max&&l){L.push(l);l=q}else l=t2}L.push(l);return L}
function chip(s,X,Y,k,bg,fg){if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.font='54px Fred';const w=x.measureText(s).width+70;x.fillStyle=bg;x.beginPath();x.roundRect(-w/2,-48,w,96,48);x.fill();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,4);x.restore()}
const popk=(t,a)=>{const k=cl((t-a)/.3);return k<=0?0:k>=1?1:back(k)};
function overlay(t){x.drawImage(R.domElement,0,0);const L=lineAt(t);
 if(t<=L.e+.25){const lines=wrap(L.text,880);x.save();x.textAlign='center';x.textBaseline='middle';x.font='62px Fred';const Y0=1380-(lines.length-1)*40,wmax=Math.max(...lines.map(l=>x.measureText(l).width));x.fillStyle='rgba(12,8,14,.62)';x.beginPath();x.roundRect(W/2-wmax/2-40,Y0-58,wmax+80,lines.length*80+36,36);x.fill();lines.forEach((l,i)=>{const Y=Y0+i*80;x.fillStyle=L.who==='P'?'#ffc2c8':'#ffffff';x.fillText(l,W/2,Y)});x.restore()}
 const tags=[['1. Category',Q.p2.s,Q.p3.s],['2. Sahi pin',Q.p3.s+1.1,Q.r6.e],['3. Reviews + jawab',Q.p6.s+.2,Q.r8.s]];
 for(const[s,a,b]of tags)if(t>=a&&t<b)chip(s,W/2,1640,popk(t,a),'#ffd27a','#3a0b16');
 if(L.id==='cta'){chip('Comment: CHECK',W/2,1640,popk(t,WTc()),'#e8323e','#ffffff')}}
const WTc=()=>{const c=Q.cta;const w=c.words.find(q=>/comment/i.test(q.t));return w?w.s-.1:c.s+1};
for(const f of job.list){frame(f);overlay(f/job.FPS);const b=await new Promise(r=>C.toBlob(r,'image/jpeg',.95));await fetch('/frame/'+f,{method:'POST',body:b})}
fetch('/done',{method:'POST'});
