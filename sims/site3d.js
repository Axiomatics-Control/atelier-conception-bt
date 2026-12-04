/* Atelier BT — vue 3D du site : plan de masse, bâtiments, poste, tableaux, récepteurs, chemins de câbles et liaisons (Three.js chargé à la demande) */
window.SITE3D=(function(){
'use strict';
let T=null,OC=null;
async function lib(){if(!T){T=await import('../libs/three.module.min.js');OC=(await import('../libs/OrbitControls.js')).OrbitControls}return T}
const DEF={bat:'trans',hB:7,hT:4,bLayer:'auto',ground:true,texts:true,trays:true,links:true,recs:true,tags:false,trayType:'perf',cabCol:'real',trayLab:true,sup:true,eq:'real'};
const BAT_RE=/(^|[^a-z])(bat|bati|batiment|batiments|building|buildings|construction|constructions|murs?|walls?|locaux|emprise)([^a-z]|$)/i;
const nrm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function cssRGB(s,host){const sp=document.createElement('span');sp.style.color=s;sp.style.display='none';host.appendChild(sp);const c=getComputedStyle(sp).color;sp.remove();const m=String(c).match(/[\d.]+/g);if(!m)return[136,136,136];return[+m[0],+m[1],+m[2]]}
const hexOf=a=>(Math.round(a[0])<<16)|(Math.round(a[1])<<8)|Math.round(a[2]);
function parsePaths(d){const out=[];if(!d)return out;const re=/([MLZ])([^MLZ]*)/g;let cur=null,m;
while((m=re.exec(d))){const c=m[1];if(c==='Z'){if(cur)cur.closed=true;continue}const n=m[2].trim().split(/[\s,]+/).map(Number);if(c==='M'){cur={pts:[],closed:false};out.push(cur)}if(!cur)continue;for(let i=0;i+1<n.length;i+=2)if(isFinite(n[i])&&isFinite(n[i+1]))cur.pts.push([n[i],n[i+1]])}
out.forEach(p=>{const a=p.pts[0],b=p.pts[p.pts.length-1];if(p.pts.length>3&&a&&Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6)p.closed=true});return out}
function pip(pt,poly){let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>pt[1])!==(b[1]>pt[1]))&&(pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1]+1e-12)+a[0]))ins=!ins}return ins}
const area=poly=>{let s=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++)s+=(poly[j][0]+poly[i][0])*(poly[j][1]-poly[i][1]);return Math.abs(s/2)};
function injectCss(){if(document.getElementById('s3css'))return;const st=document.createElement('style');st.id='s3css';st.textContent=`
.s3{position:relative;flex:1;min-height:0;background:var(--sheet);overflow:hidden}
.s3 canvas{display:block;width:100%;height:100%;touch-action:none}
.s3-bar{position:absolute;left:8px;top:8px;right:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start;pointer-events:none;z-index:2}
.s3-bar .btn,.s3-opt summary{min-height:30px;box-sizing:border-box}
.s3-bar>*{pointer-events:auto}
.s3-bar .btn{font-size:12.5px;padding:5px 10px;margin:0}
.s3-opt{margin:0;padding:0;background:var(--panel);border:1px solid var(--line);border-radius:8px;font-size:12.5px;max-width:min(330px,calc(100vw - 32px))}
.s3-opt summary{cursor:pointer;padding:5px 10px;font-weight:600;list-style:none}
.s3-opt summary::-webkit-details-marker{display:none}
.s3-opt[open] summary{border-bottom:1px solid var(--line)}
.s3-opt .in{padding:8px 10px;display:grid;gap:7px}
.s3-opt label{display:flex;align-items:center;gap:7px}
.s3-opt .row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}
.s3-opt select{font:inherit;font-size:12.5px;max-width:170px;min-height:0;height:28px;padding:2px 6px;width:auto}
.s3-opt input[type=checkbox]{width:16px;height:16px;margin:0}
.s3-foot{position:absolute;left:8px;right:8px;bottom:6px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;z-index:2}
.s3-cap{display:flex;justify-content:center}
.s3-cap span{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 11px;font-size:13px;max-width:640px;box-shadow:0 2px 8px rgb(0 0 0/.12)}
.s3-cap span:empty{display:none}
.s3-leg{align-self:stretch;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:var(--mute);text-shadow:0 0 3px var(--sheet)}
.s3-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.s3-sec{position:absolute;top:46px;right:8px;z-index:3;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 10px;width:min(400px,48%);max-height:calc(100% - 110px);overflow:hidden;display:flex;flex-direction:column;font-size:12px;box-shadow:0 2px 10px rgb(0 0 0/.16);color:var(--ink);box-sizing:border-box}
.s3-sec[hidden]{display:none!important}
.s3-sec .hd{display:flex;justify-content:space-between;align-items:center;font-size:13px}
.s3-sec .hd button{border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:var(--mute);padding:0 4px;min-height:0}
.s3-sec .sub{color:var(--mute);margin:2px 0 4px;line-height:1.35}
.s3-sec svg{display:block;max-width:100%;height:auto;color:var(--ink);margin:2px 0}
.s3-sec>*{flex:none}
.s3-sec ol{margin:4px 0 0;padding-left:22px;line-height:1.45;overflow:auto;min-height:0;flex:1 1 auto}
.s3-sec li{cursor:pointer;border-radius:4px}
.s3-sec li:hover{background:var(--sheet)}
.s3-sec li span{color:var(--mute)}
.s3-sec .nt{color:var(--mute);font-size:11px;margin-top:4px}
.s3-joy{position:absolute;left:14px;bottom:64px;width:112px;height:112px;border-radius:50%;background:rgb(0 0 0/.12);border:2px solid rgb(255 255 255/.55);z-index:3;touch-action:none;box-shadow:0 2px 10px rgb(0 0 0/.18)}
.s3-joy[hidden]{display:none}
.s3-joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--panel);border:1px solid var(--line);box-shadow:0 1px 4px rgb(0 0 0/.25);pointer-events:none}
.s3.vis canvas{cursor:grab}
.s3.vis .s3-bar [data-v=iso],.s3.vis .s3-bar [data-v=top]{display:none}
.s3.s3-full{position:fixed;inset:0;z-index:60;background:var(--sheet)}
.s3-msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:24px;color:var(--mute);z-index:1}
.s3-msg[hidden]{display:none}
.s3-msg b{display:block;color:var(--ink);margin-bottom:4px}
@media (max-width:640px){.s3-sec{top:auto;bottom:8px;left:8px;right:8px;width:auto;max-height:50%;padding:6px 8px}.s3-leg{display:none}.s3-bar .btn,.s3-opt summary{font-size:12px;padding:4px 8px;min-height:28px}.s3-cap span{font-size:12px}}
`;document.head.appendChild(st)}

async function mount(el,cb){cb=cb||{};injectCss();el.innerHTML='';el.classList.add('s3');
const msg=document.createElement('div');msg.className='s3-msg';msg.innerHTML='<div><b>Vue 3D du site</b>Chargement…</div>';el.appendChild(msg);
const THREE=await lib();let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){msg.innerHTML='<div><b>Vue 3D indisponible</b>Ce navigateur ou cet appareil ne gère pas WebGL.</div>';return{update(){},highlight(){},setActive(){},dispose(){}}}
msg.hidden=true;renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;el.appendChild(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,0.2,20000),ctl=new OC(cam,renderer.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.49;ctl.screenSpacePanning=true;
scene.add(new THREE.HemisphereLight(0xffffff,0x9aa0a6,1.15));scene.add(new THREE.AmbientLight(0xffffff,0.3));const sun=new THREE.DirectionalLight(0xffffff,1.25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun,sun.target);
/* interface */
const bar=document.createElement('div');bar.className='s3-bar';bar.innerHTML='<button class="btn" data-v="iso">Vue d\'ensemble</button><button class="btn" data-v="top">Dessus</button><button class="btn" data-v="sel">Centrer la sélection</button><button class="btn" data-v="visit" aria-pressed="false">Visite</button><button class="btn" data-v="full" title="Afficher la 3D en plein écran">Plein écran</button><details class="s3-opt"><summary>Affichage</summary><div class="in"></div></details>';
const foot=document.createElement('div');foot.className='s3-foot';const cap=document.createElement('div');cap.className='s3-cap';cap.innerHTML='<span></span>';const leg=document.createElement('div');leg.className='s3-leg';const sec=document.createElement('div');sec.className='s3-sec';sec.hidden=true;foot.append(cap,leg);
el.append(bar,foot,sec);const optIn=bar.querySelector('.in');
let TRAY=null,GB=[-50,50,-50,50],OBS=null,XOBS=[],hlD=0,noBat=false,M=null,O=Object.assign({},DEF),root=null,bag=[],picks=[],linkMesh=[],eqMesh=new Map(),ring=null,ctr=new THREE.Vector3(),R=50,active=false,raf=0,anim=null,hl=null,pal=null,lastSel=null;
const keep=x=>{bag.push(x);return x};
function clear(){TRAY=null;if(root){scene.remove(root)}bag.forEach(x=>{try{x.dispose()}catch(e){}});bag=[];picks=[];linkMesh=[];eqMesh=new Map();ring=null;root=new THREE.Group();scene.add(root)}
function palette(){const sh=cssRGB('var(--sheet)',el),dark=(sh[0]*0.299+sh[1]*0.587+sh[2]*0.114)<110,ink=cssRGB('var(--ink)',el);
return{dark,ink:hexOf(ink),ground:dark?0x272d34:0xe6e9e4,floor:dark?0x323941:0xd3d6d9,wall:dark?0x9fb4c8:0x8aa4bd,edge:dark?0xaab4be:0x4a5561,text:dark?'#c9d0d8':'#3c4550',
galv:dark?0xa7b0ba:0xb3bbc3,galvE:dark?0xd2d9e0:0x5d6670,galvD:dark?0x8c959f:0x8a929b,cab:dark?0x111214:0x1c1e21,gaine:dark?0x737b84:0x7f8790,tray:0xe08a00,post:dark?0x6b737c:0x9aa1a8,tr:dark?0xe8eaee:0x22262b,dist:0x2a6fdb,rec:0x46a3dc,warn:0xe0a000,err:0xd93025,hl:0xff6a00,
kind:{tr:dark?0xc9ced6:0x2c3138,tgbt:0xd94b3d,td:0x2a6fdb,tt:0x2e9e5b,am:0x8b5cf6},type:{moteur:0x3b78d8,machine:0x6c7a96,eclairage:0xf2c500,prises:0x2e9e44,resistif:0xe0762b,autre:0x8a8f98},nob:0xf39c12}}
const mat=(c,x)=>keep(new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.7,metalness:0.05},x||{})));
function label(txt,o){const c=document.createElement('canvas'),fs=44,g=c.getContext('2d'),f=(o.w||600)+' '+fs+'px Barlow, Arial, sans-serif';g.font=f;c.width=Math.max(48,Math.ceil(g.measureText(txt).width)+22);c.height=fs+18;g.font=f;
if(o.bg){g.fillStyle=o.bg;const r=10;g.beginPath();g.moveTo(r,0);g.arcTo(c.width,0,c.width,c.height,r);g.arcTo(c.width,c.height,0,c.height,r);g.arcTo(0,c.height,0,0,r);g.arcTo(0,0,c.width,0,r);g.fill()}
if(o.border){g.strokeStyle=o.border;g.lineWidth=4;g.stroke()}g.fillStyle=o.fg||'#111';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,c.height/2+1);
const t=keep(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{t,ar:c.width/c.height}}
function sprite(txt,o,pos){const l=label(txt,o),m=keep(new THREE.SpriteMaterial({map:l.t,depthTest:!!o.depth,sizeAttenuation:false,transparent:true}));const s=new THREE.Sprite(m);const h=o.h||0.026;s.scale.set(h*l.ar,h,1);s.center.set(o.cx!=null?o.cx:0.5,0);s.position.copy(pos);s.renderOrder=o.depth?1:20;root.add(s);return s}
const W=(x,y)=>[x*M.sc-ctr.x,y*M.sc-ctr.z];
const BX=new THREE.BoxGeometry(1,1,1),CY=new THREE.CylinderGeometry(0.5,0.5,1,20);
function box(w,h,d,m,x,y,z,pk,ry){const b=new THREE.Mesh(BX,m);b.scale.set(w,h,d);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.castShadow=true;b.receiveShadow=true;root.add(b);if(pk){b.userData.pick=pk;picks.push(b)}return b}
/* chemins de câbles : texture (tôle perforée ou dalle en fil), câbles réels */
const texC={};
function trayTex(ty){if(texC[ty])return texC[ty];const c=document.createElement('canvas'),g=c.getContext('2d');c.width=128;c.height=128;
if(ty==='fil'){const gh=g.createLinearGradient(0,0,0,18);gh.addColorStop(0,'#9aa0a6');gh.addColorStop(0.5,'#ffffff');gh.addColorStop(1,'#9aa0a6');g.fillStyle=gh;g.fillRect(0,0,128,18);
const gv=g.createLinearGradient(0,0,11,0);gv.addColorStop(0,'#9aa0a6');gv.addColorStop(0.5,'#ffffff');gv.addColorStop(1,'#9aa0a6');g.fillStyle=gv;g.fillRect(0,0,11,128)}
else{g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let i=0;i<700;i++){const v=222+Math.floor(Math.random()*33);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*6,2+Math.random()*6)}
g.globalCompositeOperation='destination-out';const rr=(x,y,w,h)=>{const r=h/2;g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.arc(x+w-r,y+r,r,-Math.PI/2,Math.PI/2);g.lineTo(x+r,y+h);g.arc(x+r,y+r,r,Math.PI/2,Math.PI*1.5);g.fill()};rr(34,48,60,32);g.globalCompositeOperation='source-over'}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,20);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;texC[ty]=t;return t}
const EQT={};
function eqTex(n){if(EQT[n])return EQT[n];const c=document.createElement('canvas'),g=c.getContext('2d');let rep=[1,1];
if(n==='louvre'){c.width=64;c.height=64;g.fillStyle='#ffffff';g.fillRect(0,0,64,64);for(let i=0;i<6;i++){const y=4+i*10;const gr=g.createLinearGradient(0,y,0,y+8);gr.addColorStop(0,'#3a3d40');gr.addColorStop(1,'#9aa0a5');g.fillStyle=gr;g.fillRect(4,y,56,7)}}
else if(n==='din'){c.width=256;c.height=256;g.fillStyle='#b7bcc2';g.fillRect(0,0,256,256);const cols=['#ffffff','#ffffff','#ffffff','#f4f4f4'];
for(let r=0;r<4;r++){const y=12+r*62;g.fillStyle='#8d9399';g.fillRect(6,y+20,244,8);let x=10;while(x<240){const wmod=[1,1,1,2,1,4,2,1][Math.floor(Math.random()*8)]*13;if(x+wmod>246)break;g.fillStyle=cols[Math.floor(Math.random()*4)];g.fillRect(x,y,wmod-1,46);g.fillStyle='#2b2f33';g.fillRect(x+wmod/2-3,y+16,6,12);
if(wmod>26){g.fillStyle='#2f6fd0';g.fillRect(x+3,y+33,wmod-8,6)}g.fillStyle='#d0d4d8';g.fillRect(x+2,y+3,wmod-5,6);x+=wmod}}
g.fillStyle='#7d8389';g.fillRect(0,0,256,4);g.fillRect(0,252,256,4)}
else if(n==='sign'){c.width=c.height=128;g.fillStyle='#ffffff';g.fillRect(0,0,128,128);g.beginPath();g.moveTo(64,10);g.lineTo(122,114);g.lineTo(6,114);g.closePath();g.fillStyle='#111';g.fill();g.beginPath();g.moveTo(64,24);g.lineTo(110,106);g.lineTo(18,106);g.closePath();g.fillStyle='#f5c400';g.fill();
g.beginPath();g.moveTo(70,40);g.lineTo(52,76);g.lineTo(64,76);g.lineTo(56,100);g.lineTo(78,66);g.lineTo(66,66);g.lineTo(74,40);g.closePath();g.fillStyle='#111';g.fill()}
else if(n==='rack'){c.width=c.height=32;g.fillStyle='#4a4e54';g.fillRect(0,0,32,32);g.fillStyle='#0d0e10';[[8,8],[24,8],[16,22],[0,22],[32,22]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,5,0,7);g.fill()})}
else if(n==='grill'){c.width=c.height=32;g.clearRect(0,0,32,32);g.fillStyle='#ffffff';g.fillRect(0,0,32,7);g.fillRect(0,0,7,32)}
else if(n==='fan'){c.width=c.height=128;g.clearRect(0,0,128,128);g.strokeStyle='#ffffff';g.lineWidth=5;for(let r=12;r<62;r+=11){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*61,64+Math.sin(a)*61);g.stroke()}}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;EQT[n]=t;return t}
const PXM=new THREE.MeshBasicMaterial(),EQN=new Map();
function cabInfo(txt,kind){let s=String(txt||'').replace(/\s+/g,' ').trim(),n=1;const m=s.match(/^(\d+)\s*[×x]\s*\((.+)\)$/);if(m){n=+m[1];s=m[2]}
let A=0;const g=s.match(/^(\d+)\s*G\s*([\d.,]+)/i);if(g)A=+g[1]*parseFloat(g[2].replace(',','.'));else{const h=s.match(/^(\d+)\s*[×x]\s*([\d.,]+)(\s*\+\s*PE)?/i);if(h){const S=parseFloat(h[2].replace(',','.'));A=+h[1]*S+(h[3]?S/2:0)}}
if(!(A>0))A=kind==='tr'?540:kind==='dist'?80:10;return{n:Math.max(1,Math.min(8,n)),d:(1.8*Math.sqrt(A)+6)/1000,txt:m?s:String(txt||'')}}
function fillet(P,rad){if(P.length<3)return P;const out=[P[0]];for(let i=1;i<P.length-1;i++){const A=P[i-1],B=P[i],C=P[i+1],u1=B.clone().sub(A),u2=C.clone().sub(B),l1=u1.length(),l2=u2.length();if(l1<1e-6||l2<1e-6){out.push(B);continue}u1.divideScalar(l1);u2.divideScalar(l2);const cs=Math.max(-1,Math.min(1,u1.dot(u2)));if(cs>0.9995){out.push(B);continue}
const th=Math.acos(cs),t=Math.min(rad*Math.tan(th/2),l1*0.48,l2*0.48);if(t<2e-4){out.push(B);continue}const T1=B.clone().addScaledVector(u1,-t),T2=B.clone().addScaledVector(u2,t),k=Math.max(2,Math.ceil(th/0.28));
for(let j=0;j<=k;j++){const s=j/k,a=(1-s)*(1-s),b=2*(1-s)*s,c=s*s;out.push(new THREE.Vector3(T1.x*a+B.x*b+T2.x*c,T1.y*a+B.y*b+T2.y*c,T1.z*a+B.z*b+T2.z*c))}}out.push(P[P.length-1]);return out}
function polyTube(P,r,nr){const n=P.length,pos=new Float32Array(n*nr*3),nor=new Float32Array(n*nr*3),idx=[],T=[];
for(let i=0;i<n;i++){const t=new THREE.Vector3();if(i>0)t.add(P[i].clone().sub(P[i-1]).normalize());if(i<n-1)t.add(P[i+1].clone().sub(P[i]).normalize());if(t.lengthSq()<1e-10)t.copy(i<n-1?P[i+1].clone().sub(P[i]):P[i].clone().sub(P[i-1]));T.push(t.normalize())}
const N=new THREE.Vector3().crossVectors(T[0],Math.abs(T[0].x)<0.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1)).normalize(),q=new THREE.Quaternion(),Bv=new THREE.Vector3(),d=new THREE.Vector3();
for(let i=0;i<n;i++){if(i>0){q.setFromUnitVectors(T[i-1],T[i]);N.applyQuaternion(q).normalize()}Bv.crossVectors(T[i],N);
for(let k=0;k<nr;k++){const a=k/nr*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a);d.set(N.x*cs+Bv.x*sn,N.y*cs+Bv.y*sn,N.z*cs+Bv.z*sn);const o=(i*nr+k)*3;pos[o]=P[i].x+d.x*r;pos[o+1]=P[i].y+d.y*r;pos[o+2]=P[i].z+d.z*r;nor[o]=d.x;nor[o+1]=d.y;nor[o+2]=d.z}}
for(let i=0;i<n-1;i++)for(let k=0;k<nr;k++){const a=i*nr+k,b=i*nr+(k+1)%nr;idx.push(a,b,a+nr,b,b+nr,a+nr)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(idx);return g}
/* ---------- construction de la scène ---------- */
function build(){clear();if(!M)return;pal=palette();const sc=M.sc||1,bb=M.bbox;ctr.set((bb[0]+bb[2])/2*sc,0,(bb[1]+bb[3])/2*sc);const wS=Math.max(1,(bb[2]-bb[0])*sc),dS=Math.max(1,(bb[3]-bb[1])*sc);R=Math.max(wS,dS)/2;
const hB=+O.hB,hT=+O.hT;
/* sol */
const gw=wS*1.3+20,gd=dS*1.3+20;const gm=mat(pal.ground,{roughness:1});
if(M.img&&O.ground){const tex=keep(new THREE.TextureLoader().load(M.img.src,()=>draw()));tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const pm=keep(new THREE.MeshStandardMaterial({map:tex,roughness:1}));const pg=keep(new THREE.PlaneGeometry(M.img.w*sc,M.img.h*sc));const p=new THREE.Mesh(pg,pm);p.rotation.x=-Math.PI/2;const c=W(M.img.w/2,M.img.h/2);p.position.set(c[0],0.01,c[1]);p.receiveShadow=true;root.add(p)}
GB=[-gw/2,gw/2,-gd/2,gd/2];OBS=null;const g=new THREE.Mesh(keep(new THREE.PlaneGeometry(gw,gd)),gm);g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.position.y=-0.02;root.add(g);
/* bâtiments */
const blayers=O.bLayer==='auto'?M.layers.filter(l=>BAT_RE.test(nrm(l.name))).map(l=>l.name):O.bLayer==='none'?[]:[O.bLayer];
const polys=[];blayers.forEach(n=>{const L=M.layers.find(l=>l.name===n);if(!L)return;parsePaths(L.d).forEach(p=>{if(p.closed&&p.pts.length>=3){const q=p.pts.slice();const a=q[0],b=q[q.length-1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6)q.pop();if(q.length>=3&&area(q)*sc*sc>4)polys.push(q)}})});
const floorM=mat(pal.floor,{roughness:0.95}),wallM=O.bat==='opaque'?mat(pal.wall,{roughness:0.9,side:THREE.DoubleSide}):mat(pal.wall,{transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide,roughness:0.9}),roofM=mat(pal.wall,{transparent:true,opacity:0.07,depthWrite:false,side:THREE.DoubleSide}),edgeM=keep(new THREE.LineBasicMaterial({color:pal.edge,transparent:true,opacity:0.75}));
polys.forEach(q=>{const sh=new THREE.Shape(q.map(p=>{const w=W(p[0],p[1]);return new THREE.Vector2(w[0],-w[1])}));const fg=keep(new THREE.ShapeGeometry(sh));const f=new THREE.Mesh(fg,floorM);f.rotation.x=-Math.PI/2;f.position.y=0.015;f.receiveShadow=true;root.add(f);
if(O.bat==='none')return;const pos=[],e=[];for(let i=0;i<q.length;i++){const a=W(...q[i]),b=W(...q[(i+1)%q.length]);pos.push(a[0],0,a[1],b[0],0,b[1],b[0],hB,b[1],a[0],0,a[1],b[0],hB,b[1],a[0],hB,a[1]);e.push(a[0],0,a[1],b[0],0,b[1],a[0],hB,a[1],b[0],hB,b[1],a[0],0,a[1],a[0],hB,a[1])}
const wg=keep(new THREE.BufferGeometry());wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.computeVertexNormals();const wm=new THREE.Mesh(wg,wallM);wm.castShadow=O.bat==='opaque';wm.receiveShadow=true;root.add(wm);
const eg=keep(new THREE.BufferGeometry());eg.setAttribute('position',new THREE.Float32BufferAttribute(e,3));root.add(new THREE.LineSegments(eg,edgeM));
if(O.bat==='trans'){const r=new THREE.Mesh(fg,roofM);r.rotation.x=-Math.PI/2;r.position.y=hB;root.add(r)}});
const inside=pt=>polys.some(q=>pip(pt,q));
/* plan au sol */
if(O.ground&&M.layers.length){M.layers.forEach(L=>{if(!L.on||!L.d)return;const v=[];parsePaths(L.d).forEach(p=>{for(let i=0;i<p.pts.length-1;i++){const a=W(...p.pts[i]),b=W(...p.pts[i+1]);v.push(a[0],0.03,a[1],b[0],0.03,b[1])}});if(!v.length)return;const lg=keep(new THREE.BufferGeometry());lg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const c=cssRGB(L.col||'var(--ink)',el);root.add(new THREE.LineSegments(lg,keep(new THREE.LineBasicMaterial({color:hexOf(c),transparent:true,opacity:0.7}))))})}
if(O.texts&&O.ground){(M.texts||[]).slice(0,180).forEach(t=>{const h=t.h*sc;if(!(h>0.25))return;const l=label(t.t,{fg:pal.text,w:500});const m=keep(new THREE.MeshBasicMaterial({map:l.t,transparent:true,depthWrite:false}));const w=h*l.ar*1.05,pg=keep(new THREE.PlaneGeometry(w,h*1.3));const p=new THREE.Mesh(pg,m);p.rotation.x=-Math.PI/2;const c=W(t.x+w/sc/2,t.y-t.h/2);p.position.set(c[0],0.05,c[1]);root.add(p)})}
const postM=mat(pal.post,{roughness:0.6,metalness:0.3});
/* ---------- équipements dessinés comme en vrai ---------- */
const top={},mtop={};
if(O.eq==='simple'){
const bdim={tr:[6,2.8,3],tgbt:[2.4,2,0.6],td:[0.8,1.8,0.4],tt:[0.6,0.8,0.25],am:[1.2,2,0.5]};
M.boards.forEach(b=>{if(b.x==null)return;const w=W(b.x,b.y),d=bdim[b.kind]||bdim.td,y0=b.kind==='tt'?1:0,m=mat(pal.kind[b.kind]||pal.kind.td,{roughness:0.5});const o=box(d[0],d[1],d[2],m,w[0],y0+d[1]/2,w[1],{kind:'b',id:b.id});eqMesh.set('b:'+b.id,o);
if(b.kind==='tr'){box(d[0]+0.1,0.15,d[2]+0.1,mat(0x6d747b),w[0],d[1]+0.07,w[1]);box(1.6,1.6,0.04,mat(0xf2c500),w[0],1.4,w[1]+d[2]/2+0.03)}
if(b.kind==='tt')box(0.06,1,0.06,postM,w[0],0.5,w[1]);top[b.id]=[w[0],y0+d[1],w[1]]});
M.machines.forEach(r=>{if(r.x==null)return;const w=W(r.x,r.y),kw=Math.max(0.1,+r.P||1),col=r.board?(pal.type[r.type]||pal.type.autre):pal.nob,m=mat(col,r.type==='eclairage'?{emissive:0x7a5a00,emissiveIntensity:0.6,roughness:0.4}:{roughness:0.6});let tp;
if(r.type==='eclairage'){const y=Math.max(2.5,hT-0.8);if(O.recs)eqMesh.set('m:'+r.id,box(1.2,0.12,0.35,m,w[0],y,w[1],{kind:'m',id:r.id}));tp=[w[0],y+0.06,w[1]]}
else if(r.type==='prises'){if(O.recs){eqMesh.set('m:'+r.id,box(0.5,0.4,0.25,m,w[0],1.3,w[1],{kind:'m',id:r.id}));box(0.06,1.1,0.06,postM,w[0],0.55,w[1])}tp=[w[0],1.5,w[1]]}
else{const s=Math.min(3.2,0.8+0.32*Math.sqrt(kw)),h=Math.min(2.6,0.9+0.18*Math.sqrt(kw));if(O.recs){eqMesh.set('m:'+r.id,r.type==='resistif'?(()=>{const c=new THREE.Mesh(CY,m);c.scale.set(s*0.6,h,s*0.6);c.position.set(w[0],h/2,w[1]);c.castShadow=true;c.userData.pick={kind:'m',id:r.id};picks.push(c);root.add(c);return c})():box(s,h,s*0.75,m,w[0],h/2,w[1],{kind:'m',id:r.id}))}tp=[w[0],h,w[1]]}
mtop[r.id]=tp})}
else{
/* fusion des pièces par matière : peu d'objets à dessiner, même pour une grande usine */
const EQ={},MB=new THREE.Box3(),_v=new THREE.Vector3(),_n3=new THREE.Matrix3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),FR=new THREE.Matrix4(),LM=new THREE.Matrix4(),WM=new THREE.Matrix4(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
const G={c:keep(new THREE.CylinderGeometry(0.5,0.5,1,18)),c8:keep(new THREE.CylinderGeometry(0.5,0.5,1,8)),s:keep(new THREE.SphereGeometry(0.5,14,10)),t:keep(new THREE.TorusGeometry(0.5,0.09,8,22)),p:keep(new THREE.PlaneGeometry(1,1)),cone:keep(new THREE.CylinderGeometry(0.25,0.5,1,20)),pole:keep(new THREE.CylinderGeometry(0.35,0.5,1,10))};
let SK=false;const frame=(x,z,ry,y0)=>{FR.makeRotationY(ry||0);FR.setPosition(x,y0||0,z);MB.makeEmpty()};
const add=(key,g,lx,ly,lz,sx,sy,sz,rx,ry,rz,uvs)=>{if(SK)return;_e.set(rx||0,ry||0,rz||0);_q.setFromEuler(_e);LM.compose(_p.set(lx,ly,lz),_q,_s.set(sx,sy,sz));WM.multiplyMatrices(FR,LM);
let b=EQ[key];if(!b)b=EQ[key]={p:[],n:[],u:[],i:[]};const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,o=b.p.length/3;_n3.getNormalMatrix(WM);
for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k).applyMatrix4(WM);b.p.push(_v.x,_v.y,_v.z);MB.expandByPoint(_v);_v.fromBufferAttribute(N,k).applyMatrix3(_n3).normalize();b.n.push(_v.x,_v.y,_v.z);b.u.push(U?U.getX(k)*(uvs?uvs[0]:1):0,U?U.getY(k)*(uvs?uvs[1]:1):0)}
const I=g.index;if(I)for(let k=0;k<I.count;k++)b.i.push(I.getX(k)+o);else for(let k=0;k<P.count;k++)b.i.push(o+k)};
const B=(k,x,y,z,w,h,d,ry)=>add(k,BX,x,y+h/2,z,w,h,d,0,ry||0,0),Bc=(k,x,y,z,w,h,d,rx,ry,rz)=>add(k,BX,x,y,z,w,h,d,rx,ry,rz),
Cy=(k,x,y,z,dm,h,g)=>add(k,g||G.c,x,y+h/2,z,dm,h,dm),Cx=(k,x,y,z,dm,l,g)=>add(k,g||G.c,x,y,z,dm,l,dm,0,0,Math.PI/2),Cz=(k,x,y,z,dm,l,g)=>add(k,g||G.c,x,y,z,dm,l,dm,Math.PI/2,0,0),
Pz=(k,x,y,z,w,h,uvs)=>add(k,G.p,x,y,z,w,h,1,0,0,0,uvs),Px=(k,x,y,z,w,h,s,uvs)=>add(k,G.p,x,y,z,w,h,1,0,(s||1)*Math.PI/2,0,uvs),Pd=(k,x,y,z,w,d)=>add(k,G.p,x,y,z,w,d,1,Math.PI/2,0,0),
Sp=(k,x,y,z,dm)=>add(k,G.s,x,y,z,dm,dm,dm),Tz=(k,x,y,z,dm)=>add(k,G.t,x,y,z,dm,dm,dm),Tx=(k,x,y,z,dm)=>add(k,G.t,x,y,z,dm,dm,dm,0,Math.PI/2,0);
const toW=(lx,ly,lz)=>{const v=new THREE.Vector3(lx,ly,lz).applyMatrix4(FR);return[v.x,v.y,v.z]};
const proxy=(key,pk)=>{if(SK||MB.isEmpty())return null;const c=MB.getCenter(new THREE.Vector3()),s=MB.getSize(new THREE.Vector3()),m=new THREE.Mesh(BX,PXM);m.visible=false;m.scale.set(Math.max(0.35,s.x),Math.max(0.35,s.y),Math.max(0.35,s.z));m.position.copy(c);m.userData.pick=pk;picks.push(m);root.add(m);eqMesh.set(key,m);return m};
/* emprises du plan (calques autres que les bâtiments) et murs */
const fps=[];M.layers.forEach(L=>{if(blayers.includes(L.name))return;parsePaths(L.d).forEach(p=>{if(!p.closed||p.pts.length<4)return;const q=p.pts.slice();if(Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1])<1e-6)q.pop();if(q.length<3)return;const A=area(q)*sc*sc;if(A<0.15||A>4000)return;
const Q=q.map(v=>W(v[0],v[1]));let bl=0,u=[1,0];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;u=[(b[0]-a[0])/l,(b[1]-a[1])/l]}}
const n=[-u[1],u[0]];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;Q.forEach(v=>{const s=v[0]*u[0]+v[1]*u[1],t=v[0]*n[0]+v[1]*n[1];a0=Math.min(a0,s);a1=Math.max(a1,s);b0=Math.min(b0,t);b1=Math.max(b1,t)});const sm=(a0+a1)/2,tm=(b0+b1)/2;
fps.push({q,A,u,n,L:a1-a0,Wd:b1-b0,c:[u[0]*sm+n[0]*tm,u[1]*sm+n[1]*tm],circ:q.length>=12})})});
const fpOf=pl=>{let best=null;fps.forEach(f=>{if(pip(pl,f.q)&&(!best||f.A<best.A))best=f});return best};
const obb=q=>{const Q=q.map(v=>W(v[0],v[1]));let bl=0,u=[1,0];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;u=[(b[0]-a[0])/l,(b[1]-a[1])/l]}}const n=[-u[1],u[0]];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;Q.forEach(v=>{const s=v[0]*u[0]+v[1]*u[1],t=v[0]*n[0]+v[1]*n[1];a0=Math.min(a0,s);a1=Math.max(a1,s);b0=Math.min(b0,t);b1=Math.max(b1,t)});return{u,n,a0,a1,b0,b1}};
const wallOf=w=>{let best=null;polys.forEach(q=>{const Q=q.map(v=>W(v[0],v[1]));for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(l2<1e-6)continue;let t=((w[0]-a[0])*dx+(w[1]-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(w[0]-px,w[1]-pz);if(!best||d<best.d){const l=Math.sqrt(l2);let nx=-dz/l,nz=dx/l;if((w[0]-px)*nx+(w[1]-pz)*nz<0){nx=-nx;nz=-nz}best={d,n:[nx,nz]}}}});return best};
const angU=u=>Math.atan2(-u[1],u[0]),angF=n=>Math.atan2(n[0],n[1]);
const orient=(w,fp,wallMax)=>{if(fp)return angU(fp.u);const wl=wallOf(w);return wl&&wl.d<(wallMax||3)?angF(wl.n):0};
/* armoires électriques */
const cabinet=(w,h,d,o)=>{o=o||{};const y0=o.y0||0,pl=o.plinth===false?0:0.1;if(pl)B('plinth',0,y0,0,w-0.02,pl,d-0.04);B(o.body||'ral',0,y0+pl,0,w,h,d);const nd=o.doors||Math.max(1,Math.round(w/0.8)),dw=w/nd,yb=y0+pl;
for(let i=0;i<nd;i++){const cx=-w/2+dw*(i+0.5);B(o.door||'ral2',cx,yb+0.015,d/2,dw-0.014,h-0.03,0.014);B('anth',cx+(i%2?-1:1)*(dw/2-0.07),yb+h*0.48,d/2+0.014,0.026,0.15,0.03);
if(o.glass){Pz('din',cx,yb+h*0.55,d/2+0.0152,dw-0.14,h*0.6);Pz('glass',cx,yb+h*0.55,d/2+0.03,dw-0.1,h*0.66)}if(o.louvre&&h>1.2)Pz('louvre',cx,yb+0.26,d/2+0.0152,dw*0.55,0.17)}
if(o.label!==false)B('white',-w/2+dw/2,yb+h-0.16,d/2+0.014,Math.min(0.24,dw*0.4),0.06,0.006);if(o.band)B(o.band,0,yb+h,0,w+0.012,0.035,d+0.012);return yb+h+(o.band?0.035:0)};
const sigTower=(x,y,z)=>{Cy('anth',x,y,z,0.06,0.25,G.c8);Cy('ledg',x,y+0.25,z,0.07,0.06);Cy('ledo',x,y+0.31,z,0.07,0.06);Cy('ledr',x,y+0.37,z,0.07,0.06);Cy('white',x,y+0.43,z,0.07,0.015)};
const pendant=(x,y,z)=>{Bc('anth',x,y,z,0.06,0.06,0.5);B('dark',x,y-0.2,z+0.25,0.42,0.32,0.1);Pz('screen',x,y-0.04,z+0.301,0.3,0.2);Cz('red',x+0.15,y-0.15,z+0.31,0.04,0.03)};
const motor=(kw,x,y,z,o)=>{o=o||{};const ah=Math.min(0.45,Math.max(0.07,0.08*Math.pow(Math.max(0.1,kw),0.27))),D=ah*1.85,len=ah*3.2+0.08,yc=y+ah,c=o.col||'mblue';
B('anth',x,y,z-D*0.3,len*0.7,ah*0.35,0.05);B('anth',x,y,z+D*0.3,len*0.7,ah*0.35,0.05);Cx(c,x,yc,z,D,len);for(let i=1;i<6;i++)Cx(c,x-len/2+i*len/6,yc,z,D*1.07,0.016);
const cl=ah*0.6;Cx(c,x-len/2-cl/2,yc,z,D*0.98,cl);Cx('black',x-len/2-cl-0.003,yc,z,D*0.72,0.006);Cx('steel',x+len/2+ah*0.3,yc,z,D*0.2,ah*0.6);B(c,x+len*0.1,yc+D/2-0.03,z,ah*1.05,ah*0.6,ah*1.05);return{p:[x+len*0.1,yc+D/2-0.03+ah*0.6,z],len,D,h:yc+D/2}};
const vmotor=(kw,x,y,z)=>{const ah=Math.min(0.4,Math.max(0.07,0.08*Math.pow(Math.max(0.1,kw),0.27))),D=ah*1.85,len=ah*3+0.06;Cy('mblue',x,y,z,D,len);for(let i=1;i<5;i++)Cy('mblue',x,y+i*len/5,z,D*1.07,0.014);Cy('mblue',x,y+len,z,D*0.98,ah*0.5);Cy('black',x,y+len+ah*0.5,z,D*0.72,0.006);B('mblue',x+D/2,y+len*0.55,z,ah*0.7,ah*0.6,ah*0.7);return[x+D/2,y+len*0.55+ah*0.6,z]};
const sockets=(nm,y,z0)=>{const tri=/32\s*a|63\s*a|tri/.test(nm),n=tri?2:3;B('ral',0,y,z0,0.42,0.48,0.18);for(let i=0;i<n;i++){const x=-0.12+i*(0.24/(n-1||1));Cz(tri?'red':'blueS',x,y+0.15,z0+0.11,tri?0.085:0.07,0.06);Cz('white',x,y+0.15,z0+0.142,tri?0.06:0.05,0.005)}Cz('red',0.14,y+0.38,z0+0.1,0.05,0.03);B('white',-0.1,y+0.36,z0+0.091,0.16,0.04,0.004);return y+0.48};
const box3=(k,x,z,w,h,d)=>B(k,x,0,z,w,h,d);
/* les modèles */
const MODELS={
lathe(o){const[L,Wd]=[Math.min(3.6,o.L*0.8),Math.min(1.9,o.W*0.75)];B('plinth',0,0,0,L,0.12,Wd*0.9);B('cream',0,0.12,0,L*0.78,1.85,Wd*0.8);B('cblue',0,1.97,0,L*0.78,0.08,Wd*0.8);
B('ral2',-L*0.08,0.32,Wd*0.4,L*0.46,1.35,0.03);Pz('win',-L*0.08,1.12,Wd*0.4+0.02,L*0.38,0.7);pendant(L*0.39-0.05,1.6,Wd*0.4);sigTower(L*0.3,2.05,-Wd*0.25);
B('anth',-L*0.39-0.15,0.12,-Wd*0.2,0.5,0.7,0.8);B('ral',L*0.39+0.38,0,-Wd*0.15,0.75,1.9,0.5);B('ral2',L*0.39+0.38,0.02,-Wd*0.15+0.25,0.72,1.86,0.012);B('anth',L*0.39+0.66,0.9,-Wd*0.15+0.26,0.025,0.15,0.03);return[L*0.39+0.38,1.9,-Wd*0.15]},
mill(o){B('mtool',0,0,0,0.8,0.18,1.0);B('mtool',0,0.18,-0.3,0.55,1.45,0.5);B('mtool',0,0.18,0.25,0.5,0.75,0.45);B('steel',0,0.93,0.3,1.3,0.07,0.32);Tx('anth',0.72,0.98,0.3,0.16);Tx('anth',-0.72,0.98,0.3,0.16);
B('mtool',0,1.63,-0.15,0.42,0.3,0.95);B('mtool',0,1.25,0.32,0.3,0.4,0.3);Cy('steel',0,1.12,0.32,0.07,0.15);const m=vmotor(o.P,0,1.93,-0.35);B('ral',0.45,0.9,-0.3,0.3,0.4,0.15);return m},
drill(o){B('anth',0,0,0,0.5,0.08,0.7);Cy('steel',0,0.08,-0.2,0.1,1.6);B('mtool',0,0.75,0.05,0.35,0.05,0.4);B('mtool',0,1.42,-0.05,0.32,0.42,0.6);B('mtool',0,1.84,-0.05,0.28,0.12,0.55);Cy('steel',0,1.2,0.12,0.05,0.22);
for(let i=0;i<3;i++){const a=i*2.09;Bc('steel',0.2+Math.cos(a)*0.0,1.55+Math.sin(a)*0.12,0.1+Math.cos(a)*0.12,0.012,0.24,0.012,a,0,0)}return vmotor(o.P,0,1.96,-0.25)},
saw(o){B('ral',0,0,0,0.6,0.85,0.55);B('steel',0,0.85,0.05,1.1,0.05,0.7);B('mtool',-0.35,0.9,0,0.16,1.05,0.5);Cz('mtool',-0.1,1.95,0,0.75,0.12);Cz('mtool',-0.1,0.45,-0.05,0.75,0.12);B('mtool',-0.1,1.4,0.1,0.06,0.5,0.08);const m=motor(o.P,0.15,0.1,-0.05,{});return m.p},
ahu(o){const L=Math.min(o.L*0.82,6),Wd=Math.min(1.6,o.W*0.45),H=1.6;B('anth',0,0,0,L,0.12,Wd);B('ral',0,0.12,0,L,H,Wd);for(let i=1;i<4;i++)B('ral2',-L/2+i*L/4,0.12,Wd/2,0.02,H,0.012);
for(let i=0;i<4;i++){const cx=-L/2+L/8+i*L/4;B('anth',cx+L/10,0.8,Wd/2+0.01,0.03,0.12,0.03)}Px('louvre',L/2+0.002,0.95,0,Wd*0.8,H*0.7,1);
[-L*0.32,L*0.1].forEach(x=>{B('galv',x,0.12+H,0,0.7,Math.max(0.4,hB-0.12-H-0.05),0.45)});B('yel',L/2-0.2,0.9,Wd/2+0.012,0.18,0.24,0.1);Cz('red',L/2-0.2,1.02,Wd/2+0.07,0.05,0.04);return[L/2-0.2,1.14,Wd/2+0.06]},
fan(o){const y=Math.min(3,hT-0.6);B('steel',0,y-0.5,-0.08,0.06,1.1,0.06);Tz('anth',0,y,0,0.7);Cz('anth',0,y,-0.02,0.16,0.18);for(let i=0;i<5;i++){const a=i*1.2566;Bc('steel',Math.cos(a)*0.15,y+Math.sin(a)*0.15,0.02,0.26,0.07,0.01,0,0,a)}Pz('fan',0,y,0.06,0.62,0.62);B('yel',0.5,y-0.3,0,0.12,0.16,0.08);return[0.5,y-0.14,0]},
compressor(o){const L=Math.min(o.L*0.85,4),Wd=Math.min(o.W*0.7,2.4),bw=Math.min(1.9,L*0.5);B('plinth',-L/2+bw/2,0,0,bw+0.04,0.1,Math.min(1.1,Wd));B('cblue',-L/2+bw/2,0.1,0,bw,1.55,Math.min(1.05,Wd-0.04));
Px('louvre',-L/2+bw+0.002,0.95,0,Math.min(0.8,Wd*0.6),0.8,1);Pz('screen',-L/2+bw*0.78,1.3,Math.min(1.05,Wd-0.04)/2+0.002,0.22,0.15);Pz('louvre',-L/2+bw*0.35,0.55,Math.min(1.05,Wd-0.04)/2+0.002,bw*0.5,0.5);
const tx=L/2-0.5;Cy('ral',tx,0.25,0,0.75,1.55);Sp('ral',tx,1.8,0,0.75);Sp('ral',tx,0.25,0,0.75);[[0.25,0.25],[-0.25,0.25],[0.25,-0.25],[-0.25,-0.25]].forEach(([a,b])=>Cy('anth',tx+a,0,b,0.05,0.3));
Cx('steel',(-L/2+bw+tx)/2,1.7,0,0.06,tx+L/2-bw-0.3);Cy('steel',tx,2.1,0,0.05,0.25);Cy('red',tx,2.33,0.0,0.07,0.05);return[-L/2+bw*0.5,1.65,0]},
dryer(o){B('plinth',0,0,0,0.82,0.08,0.66);B('ral',0,0.08,0,0.8,1.05,0.64);Pz('louvre',0,0.5,0.322,0.5,0.4);Pz('screen',0.2,0.95,0.322,0.15,0.1);Cy('steel',-0.25,1.13,0,0.06,0.35);Cy('steel',0.25,1.13,0,0.06,0.35);return[0,1.13,0]},
heatpump(o){const n=o.L>2.6?2:1;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*1.45;B('anth',x,0,0,1.3,0.18,0.6);B('white',x,0.18,0,1.35,1.3,0.55);Tz('anth',x-0.2,0.85,0.29,0.66);Pz('fan',x-0.2,0.85,0.281,0.66,0.66);Pz('louvre',x+0.45,0.8,0.281,0.3,0.9)}return[(n-1)*0.72+0.45,1.48,0]},
waterheater(o){Cy('white',0,0.1,0,0.6,1.35);Sp('white',0,1.45,0,0.6);B('steel',0,0,-0.2,0.5,0.1,0.25);Cy('steel',-0.12,0,0.22,0.03,0.12);Cy('blueS',-0.12,0,0.24,0.035,0.25);Cy('red',0.12,0,0.24,0.035,0.25);B('ral',0,0.25,0.29,0.2,0.12,0.04);return[0,1.72,0]},
rack(o){B('black',0,0,0,0.62,2.0,1.0);Pz('rack',0,1.0,0.501,0.56,1.92,[6,22]);Pz('ledg',0.22,1.85,0.503,0.02,0.02);B('black',0.75,0,0.1,0.42,0.75,0.75);Pz('screen',0.75,0.6,0.476,0.14,0.08);Pz('louvre',0.75,0.3,0.476,0.3,0.25);return[0,2.0,0]},
charger(o){B('ral',0,0.45,0,0.6,1.1,0.4);B('plinth',0,0,0,0.5,0.45,0.08);Pz('screen',0,1.25,0.201,0.18,0.12);Pz('louvre',0,0.75,0.201,0.4,0.3);Cz('ledg',0.2,1.42,0.205,0.025,0.01);
B('black',-0.22,0.35,0.24,0.04,0.12,0.04);Bc('red',-0.22,0.28,0.3,0.12,0.08,0.06);Tx('black',-0.35,0.75,0.25,0.35);return[0,1.55,0]},
evse(o){B('concrete2',0,0,0,0.5,0.08,0.4);B('white',0,0.08,0,0.32,1.45,0.24);Pz('dark',0,1.0,0.121,0.26,0.9);Pz('screen',0,1.25,0.122,0.14,0.1);Pz('ledg',0,1.42,0.123,0.2,0.012);B('anth',0.17,0.85,0,0.05,0.2,0.1);Tz('black',0.28,0.7,0,0.4);Bc('anth',0.2,0.95,0.03,0.06,0.12,0.05);
if(o.fp&&o.fp.L>1.6){Pd('white',0,0.012,0.95,o.fp.L*0.9,0.05);Pd('white',-o.fp.L*0.45,0.012,1.9,0.05,1.9);Pd('white',o.fp.L*0.45,0.012,1.9,0.05,1.9)}return[0,1.53,0]},
wrapper(o){Cy('anth',0,0,0,1.9,0.12);Cy('steel',0,0.12,0,1.75,0.02);B('wood',0,0.14,0,1.2,0.15,0.8);B('film',0,0.29,0,1.15,1.1,0.78);B('ral',-1.15,0,0,0.3,2.6,0.3);B('yel',-1.0,1.1,0,0.15,0.45,0.25);B('ral',-1.15,0,0.45,0.45,1.2,0.3);Pz('screen',-1.15,1.0,0.601,0.18,0.12);return[-1.15,2.6,0]},
door(o){return null},
socketBox(o){const wall=o.wall&&o.wall.d<1.6,y=1.25;if(!wall){B('steel',0,0,-0.12,0.06,1.85,0.06);B('steel',0,0,-0.12,0.4,0.03,0.3)}const t=sockets(o.nm,y,wall?0:-0.0);return[0,t,0]},
trunking(o){B('white',0,0.25,0,2.0,0.12,0.07);for(let i=0;i<5;i++){B('white',-0.8+i*0.4,0.255,0.036,0.08,0.08,0.012);Cz('anth',-0.8+i*0.4-0.012,0.295,0.043,0.012,0.004);Cz('anth',-0.8+i*0.4+0.012,0.295,0.043,0.012,0.004)}B('ral',0.95,0.25,0.0,0.12,0.6,0.07);return[0.95,0.85,0]},
convector(o){B('white',0,0.18,0.0,1.0,0.6,0.1);Pz('louvre',0,0.7,0.051,0.9,0.08);B('steel',0,0.1,-0.03,0.9,0.05,0.04);return[0.45,0.8,0]},
cab(o){const y=cabinet(0.6,1.2,0.4,{label:true});Pz('screen',0,0.95,0.216,0.15,0.1);return[0,y,0]},
pump(o){B('steel',0,0,0,1.25,0.06,0.55);B('mblue',-0.25,0.06,0,0.7,0.45,0.5);const m=vmotor(o.P,0.35,0.06,0);Cz('cblue',0.35,0.12,0,0.3,0.22);Cy('steel',0.35,0.0,0.25,0.07,0.5);return m},
hpu(o){B('ral',0,0,0,1.0,0.7,0.65);B('steel',0,0.7,0,1.02,0.03,0.67);const m=vmotor(o.P,0.2,0.73,0);Cy('steel',-0.25,0.73,0.15,0.08,0.12);Cz('white',-0.25,0.92,0.2,0.1,0.03);Cy('steel',-0.3,0.73,-0.15,0.04,0.5);return m},
chips(o){Bc('anth',0,0.55,0,2.2,0.35,0.55,0,0,0.38);B('anth',1.0,0,0,0.3,1.3,0.55);B('blueS',1.45,0,0,0.6,0.7,0.6);const m=motor(o.P,0.95,1.32,0,{});return m.p},
servo(o){const y=cabinet(0.8,1.9,0.5,{label:true});return[0,y,0]},
spindle(o){return null},
motorBase(o){const ah=Math.min(0.45,Math.max(0.07,0.08*Math.pow(Math.max(0.1,o.P),0.27))),len=ah*3.2+0.08;B('steel',0,0,0,len+0.5,0.08,ah*2.4);const m=motor(o.P,0,0.08,0,{});Cx('ral',len/2+0.2,0.08+ah,0,ah*1.2,0.2);return m.p},
machine(o){const L=Math.min(3,Math.max(1.2,o.L*0.7)),Wd=Math.min(1.8,Math.max(0.9,o.W*0.6)),H=Math.min(2.2,1.4+0.04*o.P);B('plinth',0,0,0,L,0.1,Wd);B('cream',0,0.1,0,L*0.85,H,Wd*0.9);Pz('win',-L*0.1,0.1+H*0.55,Wd*0.45+0.002,L*0.4,H*0.4);pendant(L*0.32,1.55,Wd*0.45);sigTower(L*0.3,0.1+H,-Wd*0.2);return[-L*0.3,0.1+H,0]}
};
const pick=(r,nm,fp)=>{const t=r.type;
if(/pont roulant|palan|portique/.test(nm))return'crane';if(/porte|portail|rideau/.test(nm))return'door';if(/banderol/.test(nm))return'wrapper';
if(/candelab|lampadaire|projecteur ext|parking/.test(nm)&&t==='eclairage')return'lumext';if(t==='eclairage')return/bureau|salle|accueil|vestiaire/.test(nm)?'lumoff':'lumind';
if(/pompe a chaleur|\bpac\b|climatis|groupe froid/.test(nm))return'heatpump';if(/\bcta\b|traitement d.air/.test(nm))return'ahu';if(/ventil|extracteur|aerotherme/.test(nm))return fp&&fp.L>2.5?'ahu':'fan';
if(/compresseur/.test(nm))return'compressor';if(/secheur/.test(nm))return'dryer';if(/chauffe.eau|ballon|cumulus/.test(nm))return'waterheater';if(/baie|serveur|onduleur|informatique/.test(nm)&&t!=='prises')return'rack';
if(/chargeur/.test(nm))return'charger';if(/borne|recharge|irve/.test(nm))return'evse';if(/copeaux/.test(nm))return'chips';if(/hydraulique/.test(nm))return'hpu';if(/pompe/.test(nm))return'pump';
if(/servo|variateur|axes/.test(nm))return'servo';if(/broche/.test(nm))return'spindle';if(/\btour\b(?! de refroid)/.test(nm))return'lathe';if(/fraiseuse/.test(nm))return'mill';if(/perceuse/.test(nm))return'drill';if(/\bscie\b/.test(nm))return'saw';
if(/convoyeur|tapis/.test(nm))return'conv';if(/etiquet/.test(nm))return'labeler';if(/filmeuse|fardel|soudure/.test(nm))return'filmer';if(/encarton|palettis|emball/.test(nm))return'caser';
if(t==='prises')return/bureau|informatique/.test(nm)?'trunking':'socketBox';if(t==='resistif')return'convector';if(t==='moteur')return'motorBase';if(t==='machine')return'machine';return'cab'};

const pproxy=(bx,pk)=>{if(SK)return null;const c=bx.getCenter(new THREE.Vector3()),s=bx.getSize(new THREE.Vector3()),m=new THREE.Mesh(BX,PXM);m.visible=false;m.scale.set(Math.max(0.35,s.x),Math.max(0.35,s.y),Math.max(0.35,s.z));m.position.copy(c);m.userData.pick=pk;picks.push(m);root.add(m);return m};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const ceil=new Set(),chainCab=(pts)=>{if(pts.length<2||SK)return;const g=polyTube(pts,0.007,6);frame(0,0,0);add('cab',g,0,0,0,1,1,1);g.dispose()};
const lights=(r,kind,w,pl,o)=>{const kw=o.P,pk={kind:'m',id:r.id};let pos=[],near=null,bd=1e9,yL,note;
if(kind==='lumext'){const cs=fps.filter(f=>f.circ&&f.L>0.25&&f.L<1.6&&Math.hypot(f.c[0]-w[0],f.c[1]-w[1])<60).map(f=>f.c);pos=cs.length?cs:[w];
pos.forEach(p=>{frame(p[0],p[1],0);Cy('concrete',0,0,0,0.45,0.55);add('galv',G.pole,0,3.55,0,0.17,6,0.17);Bc('galv',0.35,6.5,0,0.75,0.05,0.05);B('anth',0.75,6.4,0,0.62,0.1,0.26);Pd('lamp',0.75,6.395,0,0.52,0.2);const d=Math.hypot(p[0]-w[0],p[1]-w[1]);if(d<bd){bd=d;near=p}});
pos.forEach(p=>{const bx=new THREE.Box3(V3(p[0]-0.4,0,p[1]-0.4),V3(p[0]+1.1,6.6,p[1]+0.4));const m=pproxy(bx,pk);if(m&&p===near)eqMesh.set('m:'+r.id,m)});
EQN.set(r.id,pos.length>1?pos.length+' candélabres repérés sur le plan, alimentés en boucle':'candélabre');return[near[0],0.55,near[1]]}
const bp=polys.find(q=>pip(pl,q)),ob=bp?obb(bp):{u:[1,0],n:[0,1]},off=kind==='lumoff',unit=off?40:150,n=Math.max(1,Math.min(16,Math.round(kw*1000/unit))),cols=Math.ceil(Math.sqrt(n*1.6)),rows=Math.ceil(n/cols),sp=off?2.4:6;
yL=off?Math.min(2.9,hT-0.3):Math.max(2.6,hT-0.8);const ord=[];
for(let i=0;i<rows;i++)for(let jj=0;jj<cols;jj++){if(pos.length>=n)break;const j=i%2?cols-1-jj:jj,a=(j-(cols-1)/2)*sp,b=(i-(rows-1)/2)*sp,p=[w[0]+ob.u[0]*a+ob.n[0]*b,w[1]+ob.u[1]*a+ob.n[1]*b];if(!bp||pip([(p[0]+ctr.x)/sc,(p[1]+ctr.z)/sc],bp))pos.push(p)}
if(!pos.length)pos=[w];
pos.forEach(p=>{frame(p[0],p[1],angU(ob.u));if(off){B('white',0,yL,0,0.62,0.04,0.62);Pd('lamp',0,yL-0.002,0,0.57,0.57)}
else{add('anth',G.cone,0,yL+0.12,0,0.5,0.24,0.5);Cy('anth',0,yL+0.24,0,0.2,0.1);Cy('lamp',0,yL-0.012,0,0.46,0.014);Cy('steel',0,yL+0.34,0,0.01,Math.max(0.1,hB-yL-0.34),G.c8)}
const d=Math.hypot(p[0]-w[0],p[1]-w[1]);if(d<bd){bd=d;near=p}});
chainCab(pos.map(p=>V3(p[0],yL+(off?0.12:0.36),p[1])));
if(off&&bp&&!SK&&!ceil.has(bp)){ceil.add(bp);const sh=new THREE.Shape(bp.map(v=>{const q=W(v[0],v[1]);return new THREE.Vector2(q[0],-q[1])})),cg=keep(new THREE.ShapeGeometry(sh)),cm=new THREE.Mesh(cg,mat(0xf4f4f1,{transparent:true,opacity:0.2,depthWrite:false,side:THREE.DoubleSide}));cm.rotation.x=-Math.PI/2;cm.position.y=yL+0.05;root.add(cm)}
pos.forEach(p=>{const bx=new THREE.Box3(V3(p[0]-0.35,yL-0.05,p[1]-0.35),V3(p[0]+0.35,yL+0.35,p[1]+0.35));const m=pproxy(bx,pk);if(m&&p===near)eqMesh.set('m:'+r.id,m)});
EQN.set(r.id,'représentation : '+pos.length+(off?' dalles LED de 40 W':' luminaires LED de 150 W')+' reliés en ligne');return[near[0],yL+(off?0.12:0.36),near[1]]};
const crane=(r,w,pl,o)=>{const wl=o.wall,wall=wl&&wl.d<2.5;frame(w[0],w[1],wall?angF(wl.n):0);if(!wall){B('steel',0,0,-0.15,0.06,1.95,0.06);B('steel',0,0,-0.15,0.4,0.03,0.35)}
B('ral',0,1.3,0,0.4,0.55,0.22);B('yel',0,1.55,0.111,0.14,0.14,0.006);Cz('red',0,1.62,0.12,0.05,0.02);Bc('red',0,1.62,0.135,0.03,0.11,0.025);proxy('m:'+r.id,{kind:'m',id:r.id});const tp=toW(0,1.85,0);
const bp=polys.find(q=>pip(pl,q));if(!bp||SK)return tp;const ob=obb(bp),hR=Math.max(hT+1.2,hB-0.9),sm=(ob.a0+ob.a1)/2,len=ob.a1-ob.a0-0.4,tm=(ob.b0+ob.b1)/2,span=ob.b1-ob.b0-0.7;
[ob.b0+0.35,ob.b1-0.35].forEach((t,i)=>{frame(ob.u[0]*sm+ob.n[0]*t,ob.u[1]*sm+ob.n[1]*t,angU(ob.u));B('anth',0,hR-0.45,0,len,0.45,0.26);B('steel',0,hR,0,len,0.05,0.06);if(i)B('yel',0,hR-0.7,-0.25,len,0.06,0.04);for(let x=-len/2+1;x<len/2;x+=6)B('anth',x,hR-0.85,i?0.18:-0.18,0.12,0.4,0.2)});
const ws=Math.max(ob.a0+3,Math.min(ob.a1-3,w[0]*ob.u[0]+w[1]*ob.u[1]+6));frame(ob.u[0]*ws+ob.n[0]*tm,ob.u[1]*ws+ob.n[1]*tm,angU(ob.n));
B('yel',0,hR+0.05,0,span,0.75,0.45);[-1,1].forEach(s=>B('yel',s*span/2,hR+0.05,0,0.4,0.42,2.6));const hx=-span*0.15,hk=2.4;B('anth',hx,hR-0.5,0,0.95,0.55,0.62);Cy('anth',hx,hR-0.42,0.38,0.32,0.3);
Cy('steel',hx,hk+0.3,0,0.025,hR-0.5-hk-0.3,G.c8);B('yel',hx,hk,0,0.26,0.32,0.16);Tz('steel',hx,hk-0.09,0,0.2);Cy('black',hx+0.35,1.25,0,0.012,hR-0.5-1.25,G.c8);B('yel',hx+0.35,1.0,0,0.1,0.26,0.08);
EQN.set(r.id,'coffret d’alimentation du pont roulant (portée '+(Math.round(span*10)/10).toString().replace('.',',')+' m)');return tp};
const sdoor=(r,w,pl,o)=>{let best=null;M.layers.forEach(L=>{if(!blayers.includes(L.name))return;parsePaths(L.d).forEach(p=>{if(!p.closed||p.pts.length<4)return;const q=p.pts.slice();if(Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1])<1e-6)q.pop();if(q.length<3)return;
const ob=obb(q),Lx=ob.a1-ob.a0,Wx=ob.b1-ob.b0;if(Wx>1.3||Lx<1.5||Lx>12)return;const c=[ob.u[0]*(ob.a0+ob.a1)/2+ob.n[0]*(ob.b0+ob.b1)/2,ob.u[1]*(ob.a0+ob.a1)/2+ob.n[1]*(ob.b0+ob.b1)/2],d=Math.hypot(c[0]-w[0],c[1]-w[1]);if(d<6&&(!best||d<best.d))best={d,c,u:ob.u,L:Lx}})});
let c=w,u=[1,0],Ld=4;if(best){c=best.c;u=best.u;Ld=best.L}else if(o.wall){u=[o.wall.n[1],-o.wall.n[0]]}const n=[-u[1],u[0]],Hd=Math.max(2.5,Math.min(5,hB-1.2)),zin=inside([(c[0]+n[0]*1.2+ctr.x)/sc,(c[1]+n[1]*1.2+ctr.z)/sc])?1:-1,s=((w[0]-c[0])*u[0]+(w[1]-c[1])*u[1])>=0?1:-1;
frame(c[0],c[1],angU(u));B('white',0,0,0,Ld,Hd,0.05);for(let y=0.55;y<Hd;y+=0.55){Bc('ral2',0,y,0.032,Ld,0.03,0.012);Bc('ral2',0,y,-0.032,Ld,0.03,0.012)}Bc('glass',0,Hd*0.66,0.03,Ld*0.85,0.32,0.012);Bc('glass',0,Hd*0.66,-0.03,Ld*0.85,0.32,0.012);
B('anth',-Ld/2-0.05,0,0,0.1,Hd+0.12,0.16);B('anth',Ld/2+0.05,0,0,0.1,Hd+0.12,0.16);B('anth',0,Hd,0,Ld+0.2,0.12,0.16);[-1,1].forEach(k=>Bc('steel',k*(Ld/2-0.05),Hd+0.1,zin*1.75,0.05,0.05,3.3));
const sx=s*(Ld/2+0.35);B('anth',sx,Hd-0.45,zin*0.16,0.26,0.42,0.22);B('ral',sx,1.25,zin*0.08,0.12,0.18,0.08);Cz('ledg',sx,1.38,zin*0.13,0.02,0.01);proxy('m:'+r.id,{kind:'m',id:r.id});
EQN.set(r.id,'porte de '+(Math.round(Ld*10)/10).toString().replace('.',',')+' m, moteur en tête de porte');return toW(sx,Hd-0.03,zin*0.16)};
/* ---- tableaux ---- */
EQN.clear();XOBS.length=0;
const nOut=id=>M.links.filter(l=>l.fromId===id).length;
M.boards.forEach(b=>{if(b.x==null)return;const w=W(b.x,b.y),pl=[b.x,b.y],kc='k_'+b.kind,fp=fpOf(pl),wl=wallOf(w);let ry=wl&&wl.d<2.5?angF(wl.n):0,tp;
if(b.kind==='tr'&&M.poste&&window.PST3D&&window.PST3D.make){const PM=M.poste,Lm=PM.room.L/1000,Wm=PM.room.W/1000,Hm=PM.room.H/1000;ry=fp?angU(fp.u):ry;const grp=new THREE.Group();
const mk=window.PST3D.make(THREE,PM,grp,{site:true,op:O.bat==='opaque'?1:O.bat==='none'?0.14:0.3,keepLbl:['IM','PT','DM1','GBC','T1','Tableau BT','TGBT']});mk.disp.forEach(x=>keep(x));
grp.traverse(x=>{if(x.isMesh){if(x.geometry!==mk.G&&x.geometry!==mk.CY)keep(x.geometry);if(x.material&&x.material.transparent)x.castShadow=false}});
const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),off=new THREE.Vector3(Lm/2,0,Wm/2).applyQuaternion(q);grp.scale.setScalar(0.001);grp.quaternion.copy(q);grp.position.set(w[0]-off.x,0.02,w[1]-off.z);root.add(grp);grp.updateMatrixWorld(true);
const LW=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).applyMatrix4(grp.matrixWorld);return[v.x,v.y,v.z]},rect=(x0,x1,z0,z1)=>{const P=[LW(x0,0,z0),LW(x1,0,z0),LW(x0,0,z1),LW(x1,0,z1)];return[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[2])),Math.max(...P.map(p=>p[2]))]};
XOBS.push(rect(PM.cx0,PM.cx0+PM.cw,50,990),rect(PM.tzx,PM.tzx+PM.tz.w,0,PM.tz.d),rect(PM.btx,PM.btx+PM.bt.W,50,50+PM.bt.D));
MB.makeEmpty();[[-200,0,-200],[PM.room.L+200,PM.room.H+200,PM.room.W+300]].forEach(v=>MB.expandByPoint(new THREE.Vector3(...LW(...v))));tp=LW(PM.btx+PM.bt.W/2,PM.bt.H,50+PM.bt.D/2);
const im=PM.cells.findIndex(c=>c.ty==='IM');let ix=PM.cx0;for(let i=0;i<im;i++)ix+=PM.cells[i].w;const ha=LW(ix+200,600,PM.room.W+900);
sprite('Arrivée HTA '+PM.U+' kV (réseau)',{fg:pal.dark?'#e8eaee':'#7a1f1f',bg:pal.dark?'rgba(21,24,28,.85)':'rgba(255,255,255,.9)',border:'#7a1f1f',h:0.018,w:600,depth:true},new THREE.Vector3(ha[0],ha[1],ha[2]));
EQN.set('b:'+b.id,(PM.S.type==='pref'?'poste préfabriqué '+(PM.room.ext?Math.round(PM.room.ext.L/1000)+' × '+String(PM.room.ext.W/1000).replace('.',','):'')+' m':'local poste '+String(Math.round(Lm*10)/10).replace('.',',')+' × '+String(Math.round(Wm*10)/10).replace('.',',')+' m')+(PM.cBT?' à comptage BT':' à comptage HTA')+' · cellules '+PM.cells.map(c=>c.id).join(', ')+' · T1 '+PM.Sn+' kVA '+(PM.tr.dry?'sec':'huile'));
proxy('b:'+b.id,{kind:'b',id:b.id});const pm=eqMesh.get('b:'+b.id);if(pm)pm.userData.noObs=true}
else if(b.kind==='tr'){const inB=inside(pl);ry=fp?angU(fp.u):ry;frame(w[0],w[1],ry);const L=fp?Math.max(3,fp.L):(inB?4.2:6),Wd=fp?Math.max(2.4,fp.Wd):(inB?3:3),s=Math.max(0.75,Math.min(1.5,Math.cbrt((M.kva||400)/400)));
if(inB){B('concrete2',0,0,0,L,0.05,Wd);const tw=1.45*s,td=0.8*s,th=1.55*s,cx=-L/2+Math.min(L*0.36,tw/2+0.75),hc=th*0.6,cd=tw/3.4;
B('steel',cx,0.05,0,tw*0.9,0.14,td*0.9);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>Cz('dark',cx+a*tw*0.38,0.08,c*td*0.42,0.12,0.06));B('steel',cx,0.19,0,tw*0.98,0.12,td*0.42);
for(let i=-1;i<=1;i++){Cy('resin',cx+i*tw/3,0.31,0,cd,hc);Cy('resin',cx+i*tw/3,0.31+hc,0,cd*0.8,0.04);Cy('copper',cx+i*tw/3,0.35+hc,-cd*0.25,0.035,0.2);Cy('copper',cx+i*tw/3,0.35+hc,cd*0.3,0.05,0.12)}
B('steel',cx,0.31+hc+0.04,0,tw*0.98,0.12,td*0.42);B('copper',cx,0.55+hc,-cd*0.25,tw*0.72,0.03,0.03);for(let i=-1;i<=2;i++)B('copper',cx+i*tw*0.22-tw*0.11,0.47+hc,cd*0.3+0.03,0.05,2.25-0.47-hc,0.012);
const gx0=cx-tw/2-0.45,gx1=cx+tw/2+0.45,gz=td/2+0.55,gh=2.2;Pz('grill',(gx0+gx1)/2,gh/2+0.05,gz,gx1-gx0,gh,[(gx1-gx0)/0.06,gh/0.06]);Pz('grill',(gx0+gx1)/2,gh/2+0.05,-gz,gx1-gx0,gh,[(gx1-gx0)/0.06,gh/0.06]);Px('grill',gx0,gh/2+0.05,0,2*gz,gh,1,[2*gz/0.06,gh/0.06]);Px('grill',gx1,gh/2+0.05,0,2*gz,gh,1,[2*gz/0.06,gh/0.06]);
[[gx0,gz],[gx1,gz],[gx0,-gz],[gx1,-gz],[(gx0+gx1)/2,gz]].forEach(([x,z])=>B('steel',x,0.05,z,0.05,gh,0.05));Pz('sign',(gx0+gx1)/2+0.5,1.5,gz+0.01,0.3,0.3);
const hx=gx1+0.35;for(let i=0;i<3&&hx+i*0.52+0.25<L/2+0.05;i++){frame(w[0],w[1],ry);FR.multiply(new THREE.Matrix4().makeTranslation(hx+0.25+i*0.52,0,-Wd/2+0.5));cabinet(0.5,1.55,0.8,{doors:1,label:true,band:i===0?null:null});Pz('dark',0,1.15,0.416,0.3,0.25);Pz('sign',0,0.62,0.416,0.14,0.14)}
frame(w[0],w[1],ry);MB.makeEmpty();[[gx0,0,-gz],[gx1,2.3,gz]].forEach(v=>MB.expandByPoint(new THREE.Vector3(...toW(...v))));tp=toW(cx,2.3,cd*0.3+0.03)}
else{const H=2.6;B('concrete',0,0,0,L,H,Wd);B('concrete2',0,H,0,L+0.3,0.15,Wd+0.3);[-L*0.25,L*0.2].forEach((x,i)=>{B('anth',x,0.0,Wd/2,1.2,2.2,0.03);Pz('louvre',x,1.1,Wd/2+0.016,1.1,2.1,[1,3]);Pz('sign',x,1.65,Wd/2+0.02,0.3,0.3)});Px('louvre',L/2+0.002,0.5,0,0.8,0.4,1);Px('louvre',-L/2-0.002,2.2,0,0.8,0.4,-1);B('concrete2',0,-0.0,Wd/2+0.4,L*0.7,0.12,0.8);tp=toW(0,H+0.15,0)}}
else{frame(w[0],w[1],ry);const nd=nOut(b.id);let y;
if(b.kind==='tgbt'){const n=Math.max(2,Math.min(6,2+Math.ceil(nd/6))),wd=n*0.8;y=cabinet(wd,2.0,0.6,{band:kc,louvre:true,doors:n});const cx=-wd/2+0.4;Pz('screen',cx,1.62,0.316,0.16,0.11);[['ledr',-0.08],['ledg',0],['white',0.08]].forEach(([k,dx])=>Cz(k,cx+dx,1.45,0.322,0.024,0.02))}
else if(b.kind==='td'){const wd=nd>12?1.2:0.8;y=cabinet(wd,1.8,0.4,{band:kc,glass:true,doors:wd>1?2:1})}
else if(b.kind==='tt'){const wall=wl&&wl.d<1.3;if(!wall){B('steel',-0.22,0,-0.16,0.05,1.95,0.05);B('steel',0.22,0,-0.16,0.05,1.95,0.05);B('steel',0,0,-0.16,0.6,0.04,0.45)}y=cabinet(0.6,0.8,0.25,{y0:1,plinth:false,glass:true,band:kc})}
else if(b.kind==='am'){y=cabinet(1.2,2.0,0.5,{band:kc,doors:2,louvre:true});B('yel',0.3,1.28,0.264,0.15,0.15,0.008);Cz('red',0.3,1.355,0.275,0.055,0.02);Bc('red',0.3,1.355,0.29,0.03,0.12,0.03);
B('yel',-0.12,1.02,0.264,0.1,0.1,0.008);Cz('red',-0.12,1.07,0.28,0.06,0.035);Pz('screen',-0.3,1.5,0.2655,0.26,0.19);[['ledg',-0.36],['ledo',-0.3],['ledr',-0.24]].forEach(([k,dx])=>Cz(k,dx,1.2,0.27,0.024,0.02));Px('louvre',0.601,0.5,0,0.2,0.2,1);Px('louvre',0.601,1.75,0,0.2,0.2,1)}
else y=cabinet(0.8,1.8,0.4,{band:kc,glass:true});tp=toW(0,y,0)}
if(!eqMesh.has('b:'+b.id))proxy('b:'+b.id,{kind:'b',id:b.id});top[b.id]=tp;const ly=tp[1]+(b.kind==='tr'?0.6:0.35);sprite(b.code||b.name,{fg:'#fff',bg:'#'+(pal.kind[b.kind]||0x2a6fdb).toString(16).padStart(6,'0'),h:b.kind==='tr'||b.kind==='tgbt'?0.03:0.026,w:700,cx:{tr:0.5,tgbt:0.5,td:0.92,tt:0.08,am:0.5}[b.kind]},new THREE.Vector3(tp[0],ly,tp[2]))});
/* ---- récepteurs ---- */
const fpG=new Map();M.machines.forEach(r=>{if(r.x==null)return;const f=fpOf([r.x,r.y]);if(f){if(!fpG.has(f))fpG.set(f,[]);fpG.get(f).push(r)}});
SK=!O.recs;const lines=new Set();
fpG.forEach((list,f)=>{if(list.length<2)return;const nms=list.map(r=>nrm(r.name||'').toLowerCase()),isLine=nms.filter(n=>/convoy|etiquet|film|encarton|palettis|emball|tapis/.test(n)).length>=2,isCell=nms.some(n=>/usinage|broche/.test(n));
if(isLine){const pts=list.map(r=>W(r.x,r.y)),ss=pts.map(p=>p[0]*f.u[0]+p[1]*f.u[1]),tm=pts.reduce((a,p)=>a+p[0]*f.n[0]+p[1]*f.n[1],0)/pts.length,s0=Math.min(...ss)-1.2,s1=Math.max(...ss)+1.2,sm=(s0+s1)/2,len=s1-s0;
frame(f.u[0]*sm+f.n[0]*tm,f.u[1]*sm+f.n[1]*tm,angU(f.u));B('steel',0,0.78,0.33,len,0.1,0.04);B('steel',0,0.78,-0.33,len,0.1,0.04);for(let x=-len/2+0.1;x<=len/2;x+=0.14)Cz('steel',x,0.85,0,0.055,0.64,G.c8);
for(let x=-len/2+0.3;x<=len/2;x+=1.6){B('anth',x,0,0.3,0.05,0.78,0.05);B('anth',x,0,-0.3,0.05,0.78,0.05)}for(let x=-len/2+1;x<len/2-0.5;x+=2.3)B('carton',x,0.88,0,0.4,0.3,0.3);list.forEach(r=>lines.add(r.id))}
if(isCell){const Lb=Math.min(f.L*0.42,5),Wb=Math.min(f.Wd*0.36,3.2),H=2.5;frame(f.c[0],f.c[1],angU(f.u));B('plinth',0,0,0,Lb,0.12,Wb);B('cream',0,0.12,0,Lb*0.92,H-0.12,Wb*0.92);B('cblue',0,H,0,Lb*0.92,0.08,Wb*0.92);
[-1,1].forEach(s=>{B('ral2',s*Lb*0.2,0.35,Wb*0.46,Lb*0.36,1.6,0.03);Pz('win',s*Lb*0.2,1.3,Wb*0.46+0.02,Lb*0.3,0.9)});pendant(Lb*0.46-0.1,1.65,Wb*0.46);sigTower(Lb*0.35,H+0.08,-Wb*0.3);B('cblue',-Lb*0.1,H+0.08,-Wb*0.1,0.6,0.35,0.6);
list.forEach(r=>{if(/broche/.test(nrm(r.name||'').toLowerCase()))lines.add('cell:'+r.id)});f.cell={Lb,Wb,H}}});
M.machines.forEach(r=>{if(r.x==null)return;const w=W(r.x,r.y),pl=[r.x,r.y],nm=nrm(r.name||'').toLowerCase(),f=fpOf(pl),kind=pick(r,nm,f),inB=inside(pl),wl=wallOf(w);
const o={P:Math.max(0.1,+r.P||1),nm,fp:f,L:f?f.L:3,W:f?f.Wd:2,wall:wl};let lp=null,ry=0,tp;
if(kind==='lumind'||kind==='lumoff'||kind==='lumext'){tp=lights(r,kind,w,pl,o);}
else if(kind==='crane'){tp=crane(r,w,pl,o)}
else if(kind==='door'){tp=sdoor(r,w,pl,o)}
else{ry=['socketBox','trunking','convector','charger','fan','waterheater','cab'].includes(kind)&&wl&&wl.d<2.5?angF(wl.n):orient(w,f,3);
if(kind==='spindle'&&f&&f.cell){frame(f.c[0],f.c[1],angU(f.u));const lx=(w[0]-f.c[0])*f.u[0]+(w[1]-f.c[1])*f.u[1],lz=(w[0]-f.c[0])*f.n[0]+(w[1]-f.c[1])*f.n[1];MB.makeEmpty();const m=vmotor(o.P,lx,f.cell.H+0.08,lz);tp=toW(m[0],m[1],m[2]);MB.expandByPoint(new THREE.Vector3(...toW(lx-0.8,0,-1))).expandByPoint(new THREE.Vector3(...toW(lx+0.8,f.cell.H+0.6,1)))}
else if(kind==='conv'){frame(w[0],w[1],f?angU(f.u):ry);const m=motor(o.P,0,0.3,0.45,{});B('anth',0,0,0.45,0.5,0.3,0.35);tp=toW(...m.p)}
else if(kind==='labeler'){frame(w[0],w[1],f?angU(f.u):ry);B('anth',0,0,0.75,0.5,0.06,0.5);Cy('steel',0,0.06,0.75,0.08,1.2);B('ral',0,1.0,0.6,0.45,0.35,0.35);Cz('white',0.12,1.17,0.5,0.25,0.06);Pz('screen',-0.1,1.2,0.776,0.14,0.1);tp=toW(0,1.35,0.6)}
else if(kind==='filmer'){frame(w[0],w[1],f?angU(f.u):ry);B('ral',0,0,0,1.8,0.75,1.1);B('ral',0,0.75,-0.55,1.8,0.95,0.06);B('ral',0,0.75,0.55,1.8,0.95,0.06);B('ral',0,1.7,0,1.8,0.12,1.16);Pz('win',0,1.22,0.586,1.5,0.8);Pz('screen',0.7,1.3,0.587,0.18,0.12);tp=toW(0,1.82,0)}
else if(kind==='caser'){frame(w[0],w[1],f?angU(f.u):ry);B('plinth',0,0,0,2.6,0.1,1.6);B('cream',0,0.1,0,2.5,0.7,1.5);for(const s of[-1,1])B('steel',0,0.8,s*0.73,2.5,1.2,0.04);B('cream',0,2.0,0,2.5,0.15,1.5);for(const x of[-1.22,1.22])for(const s of[-1,1])B('steel',x,0.8,s*0.73,0.06,1.2,0.06);
Pz('win',0,1.4,0.76,2.4,1.15);sigTower(1.05,2.15,-0.5);pendant(1.35,1.6,0.75);B('carton',-0.6,0.8,0,0.5,0.45,0.4);tp=toW(-0.9,2.15,0)}
else{const fn=MODELS[kind]||MODELS.cab;frame(w[0],w[1],ry);lp=fn(o);if(!lp)lp=[0,1.5,0];tp=toW(lp[0],lp[1],lp[2])}
proxy('m:'+r.id,{kind:'m',id:r.id})}
if(!r.board){frame(w[0],w[1],0);add('nob',G.t,0,0.04,0,1.6,1.6,1.6,Math.PI/2,0,0)}
mtop[r.id]=tp;if(O.recs&&O.tags)sprite(r.id,{fg:pal.dark?'#e8eaee':'#14171c',bg:pal.dark?'rgba(21,24,28,.85)':'rgba(255,255,255,.88)',h:0.02,w:600,depth:true},new THREE.Vector3(tp[0],tp[1]+0.25,tp[2]))});
SK=false;
/* matières et textures, puis un objet par matière */
const MD={ral:[0xd7dad6,.6,.1],ral2:[0xcdd0cc,.55,.1],anth:[0x3b4046,.5,.35],plinth:[0x232528,.8,.1],steel:[0xa7adb3,.35,.7],galv:[pal.galv,.45,.35],dark:[0x1f2226,.5,.3],black:[0x161719,.6,.1],white:[0xf2f2ef,.55,.03],cream:[0xe6e2d5,.55,.08],
mtool:[0x5c7e6d,.5,.25],mblue:[0x2f5b8a,.45,.4],cblue:[0x2c4d74,.5,.3],yel:[0xf0b400,.45,.2],red:[0xc62a1f,.45,.15],blueS:[0x2f6fd0,.45,.1],concrete:[0xc9c2b3,.95,0],concrete2:[0xb2ab9c,.95,0],resin:[0x2c2e31,.35,.2],copper:[0xbd7840,.35,.8],
wood:[0xb48a55,.9,0],carton:[0xc49a62,.85,0],film:[0xe6edf2,.25,0,0.72],glass:[0xa9cfe8,.08,.1,0.3],win:[0x2b3a48,.12,.5,1,0x0d1620,.3],screen:[0x0c1a2e,.3,.2,1,0x2a6fdb,.55],lamp:[0xfffaf0,.4,0,1,0xfff3d6,1.25],ledg:[0x2fbf5f,.4,0,1,0x2fbf5f,.9],ledr:[0xe03a2a,.4,0,1,0xe03a2a,.7],ledo:[0xf09a1a,.4,0,1,0xf09a1a,.6],
nob:[pal.nob,.5,0,1,pal.nob,.4],louvre:[0xd7dad6,.6,.15,1,0,0,'louvre'],din:[0xffffff,.6,0,1,0,0,'din'],sign:[0xffffff,.6,0,1,0,0,'sign'],rack:[0xffffff,.5,.3,1,0,0,'rack'],grill:[0xa7adb3,.4,.6,1,0,0,'grill'],fan:[0x9aa1a8,.5,.3,1,0,0,'fan'],cab:[pal.cab,.5,.02]};
Object.keys(pal.kind).forEach(k=>MD['k_'+k]=[pal.kind[k],.45,.1]);
Object.keys(EQ).forEach(k=>{const b=EQ[k];if(!b.i.length)return;const d=MD[k]||MD.ral,g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);
const o={color:d[0],roughness:d[1],metalness:d[2]};if(d[3]!=null&&d[3]<1){o.transparent=true;o.opacity=d[3];o.depthWrite=false;o.side=THREE.DoubleSide}if(d[4]){o.emissive=d[4];o.emissiveIntensity=d[5]}if(d[6]){o.map=eqTex(d[6]);if(d[6]==='grill'||d[6]==='fan'){o.alphaTest=0.5;o.side=THREE.DoubleSide}}
const m=new THREE.Mesh(g,mat(o.color,o));m.castShadow=!o.transparent&&k!=='lamp';m.receiveShadow=true;root.add(m)});
Object.values(G).forEach(g=>g.dispose())}

/* ---------- chemins de câbles réels et câbles posés dedans ---------- */
const yb=hT,STDW=[0.1,0.15,0.2,0.3,0.4,0.5,0.6],ORD={tr:0,dist:1,m:2};
const runs=(M.trays||[]).map(t=>({Q:t.map(p=>W(p[0],p[1])),pq:null})),pqOf=new Map();
/* piquage : le tronçon de chemin qui relie chaque tableau au réseau de chemins */
M.boards.forEach(b=>{if(b.x==null||!top[b.id])return;const P0=W(b.x,b.y);let P1=null;for(const l of M.links){if(l.est||!l.pts||l.pts.length<3)continue;if(l.fromId===b.id){P1=W(...l.pts[1]);break}if(l.toK==='b'&&l.toId===b.id){P1=W(...l.pts[l.pts.length-2]);break}}
if(P1&&Math.hypot(P1[0]-P0[0],P1[1]-P0[1])>0.3){pqOf.set(b.id,runs.length);runs.push({Q:[P0,P1],pq:b.id})}});
const SEGS=[],trayS=runs.map((r,ti)=>{const list=[];for(let i=0;i<r.Q.length-1;i++){const a=r.Q[i],b=r.Q[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1e-3)continue;const s={id:SEGS.length,ti,pq:r.pq,a,b,u:[dx/len,dz/len],n:[-dz/len,dx/len],len,str:[],slot:new Map(),gap:{L:[],R:[]},sum:0,w:0.1,hw:0.05,wh:0.06};SEGS.push(s);list.push(s)}return list});
const ldist=(P,s)=>{const vx=P[0]-s.a[0],vz=P[1]-s.a[1];return{t:vx*s.u[0]+vz*s.u[1],d:Math.abs(vx*s.n[0]+vz*s.n[1])}};
const segOf=(A,B)=>{let best=null,bd=1e9;for(const s of SEGS){const a=ldist(A,s),b=ldist(B,s);if(a.d<0.08&&b.d<0.08&&a.t>-0.08&&a.t<s.len+0.08&&b.t>-0.08&&b.t<s.len+0.08&&Math.abs(b.t-a.t)>1e-4&&a.d+b.d<bd){bd=a.d+b.d;best=s}}return best};
/* un toron par câble réel (les câbles en parallèle comptent chacun) */
const strands=[],LS=new Map();
M.links.forEach(l=>{if(!l.pts||l.pts.length<2)return;const ci=cabInfo(l.cable,l.kind),Pw=l.pts.map(p=>W(p[0],p[1])),sg=[];
for(let k=0;k<Pw.length-1;k++){const A=Pw[k],B=Pw[k+1];if(Math.hypot(B[0]-A[0],B[1]-A[1])<1e-3)continue;sg.push({A,B,s:l.est?null:segOf(A,B)})}
const me=[];for(let k=0;k<ci.n;k++){const st={l,k,n:ci.n,d:ci.d,r:ci.d/2,o:ORD[l.kind]==null?2:ORD[l.kind],txt:ci.txt};strands.push(st);me.push(st)}LS.set(l.i,{sg,me})});
strands.sort((a,b)=>a.o-b.o||b.d-a.d||a.l.i-b.l.i||a.k-b.k);strands.forEach((s,j)=>s.j=j);
strands.forEach(st=>LS.get(st.l.i).sg.forEach(x=>{if(x.s&&!x.s.str.includes(st))x.s.str.push(st)}));
SEGS.forEach(s=>{s.str.sort((a,b)=>a.j-b.j);s.sum=s.str.reduce((a,x)=>a+x.d,0)});
/* largeur normalisée par chemin : Σ Ø × 1,3 (30 % de réserve), puis pose jointive en nappe */
trayS.forEach(S=>{if(!S.length)return;const need=Math.max(...S.map(s=>s.sum))*1.3+0.02,w=STDW.find(v=>v>=need-1e-9)||0.6;S.forEach(s=>{s.w=w;s.hw=w/2;s.wh=w>=0.3?0.085:0.06;
let x=-s.hw+0.008,y=0,mx=0;s.str.forEach(st=>{if(x+st.d>s.hw-0.006&&x>-s.hw+0.009){x=-s.hw+0.008;y+=mx+0.001;mx=0}s.slot.set(st,[x+st.d/2,y+st.r]);x+=st.d+0.002;mx=Math.max(mx,st.d)});s.fill=Math.min(1,s.sum/s.w)})});
/* raccords entre chemins : té, angle, aboutement, croisement */
const ends=runs.map(()=>({s:{p:0,L:0,R:0,cap:0},e:{p:0,L:0,R:0,cap:0}})),done=new Set(),reds=[];
const setEnd=(ti,wh,v)=>{const x=ends[ti][wh];x.p=x.L=x.R=v};
trayS.forEach((S,ti)=>{if(!S.length)return;const lst=S[S.length-1];[['s',S[0],S[0].a,S[0].u],['e',lst,lst.b,[-lst.u[0],-lst.u[1]]]].forEach(([which,es,P,din])=>{
for(const h of SEGS){if(h.ti===ti)continue;const q=ldist(P,h);if(q.d>0.12||q.t<-0.12||q.t>h.len+0.12)continue;
const hS=trayS[h.ti],hEnd=(h===hS[0]&&q.t<0.12)?'s':(h===hS[hS.length-1]&&q.t>h.len-0.12)?'e':null,key=Math.min(ti,h.ti)+'-'+Math.max(ti,h.ti)+'@'+Math.round(P[0]*4)+','+Math.round(P[1]*4);
if(done.has(key))break;done.add(key);let host=h,hostEnd=hEnd,g={ti,which,es,din};
if(hEnd&&h.ti>ti){host=es;hostEnd=which;g={ti:h.ti,which:hEnd,es:h,din:hEnd==='s'?h.u:[-h.u[0],-h.u[1]]}}
const dot=g.din[0]*host.u[0]+g.din[1]*host.u[1];
if(hEnd&&Math.abs(dot)>0.9){if(Math.abs(host.hw-g.es.hw)>1e-4)reds.push({P,n:host.n,h1:Math.min(host.hw,g.es.hw),h2:Math.max(host.hw,g.es.hw),wh:Math.max(host.wh,g.es.wh)});break}
const hq=ldist(P,host),side=(g.din[0]*host.n[0]+g.din[1]*host.n[1])>0?'L':'R',ghw=g.es.hw/Math.max(0.3,Math.sqrt(Math.max(0,1-dot*dot)));
host.gap[side].push([hq.t-ghw,hq.t+ghw]);setEnd(g.ti,g.which,-host.hw);
if(hostEnd){const x=ends[host.ti][hostEnd];x.p=Math.max(x.p,ghw);x.L=Math.max(x.L,ghw);x.R=Math.max(x.R,ghw);x.cap=1}break}})});
for(let i=0;i<SEGS.length;i++)for(let j=i+1;j<SEGS.length;j++){const A=SEGS[i],B=SEGS[j];if(A.ti===B.ti)continue;const den=A.u[0]*B.u[1]-A.u[1]*B.u[0];if(Math.abs(den)<0.05)continue;const dx=B.a[0]-A.a[0],dz=B.a[1]-A.a[1],ta=(dx*B.u[1]-dz*B.u[0])/den,tb=(dx*A.u[1]-dz*A.u[0])/den;
if(ta<0.15||ta>A.len-0.15||tb<0.15||tb>B.len-0.15)continue;const sn=Math.abs(den);[[A,ta,B],[B,tb,A]].forEach(([s,t,o])=>{const g=o.hw/sn;s.gap.L.push([t-g,t+g]);s.gap.R.push([t-g,t+g])})}
/* descentes verticales au-dessus des tableaux */
const atB=new Map();strands.forEach(st=>[st.l.fromId,st.l.toK==='b'?st.l.toId:null].forEach(id=>{if(id==null||!top[id])return;if(!atB.has(id))atB.set(id,[]);atB.get(id).push(st)}));
const colX=new Map(),desc=[];
atB.forEach((list,id)=>{list.sort((a,b)=>a.j-b.j);const tp=top[id],back=Math.max(...list.map(s=>s.r))+0.012,ti=pqOf.get(id),sum=list.reduce((a,x)=>a+x.d+0.004,0);
if(ti==null||!trayS[ti].length){let x=-sum/2;list.forEach(st=>{colX.set(id+'|'+st.j,x+st.d/2);x+=st.d+0.004})}
if(hT>tp[1]+0.3){if(ti!=null&&trayS[ti].length){setEnd(ti,'s',back);desc.push({s:trayS[ti][0],back,tp})}else desc.push({s:null,back,tp,w:Math.max(0.1,sum+0.03)})}});
/* géométrie des chemins : fond et bords en tôle, arêtes, raccords */
const pos=[],uv=[],idx=[],fseg=[],wpos=[],wuv=[],widx=[],wseg=[],edges=[];
const quad=(P,U,I,F,sid,a,b,c,d,ua,ub,uc,ud)=>{const k=P.length/3;P.push(...a,...b,...c,...d);U.push(...ua,...ub,...uc,...ud);I.push(k,k+1,k+2,k,k+2,k+3);if(F)F.push(sid,sid)};
const mit=(p,n1,h1,u1,q,n2,h2,u2)=>{const A=[p[0]+n1[0]*h1,p[1]+n1[1]*h1],B=[q[0]+n2[0]*h2,q[1]+n2[1]*h2],den=u1[0]*u2[1]-u1[1]*u2[0];if(Math.abs(den)<1e-6)return null;const t=((B[0]-A[0])*u2[1]-(B[1]-A[1])*u2[0])/den;return[A[0]+u1[0]*t,A[1]+u1[1]*t]};
const tOn=(X,s,o)=>(X[0]-(s.a[0]+s.n[0]*o))*s.u[0]+(X[1]-(s.a[1]+s.n[1]*o))*s.u[1];
if(O.trays){trayS.forEach((S,ti)=>{if(!S.length)return;const E=ends[ti],dy=ti*0.0007;
S.forEach((s,i)=>{const rng={},pt=(t,o)=>[s.a[0]+s.u[0]*t+s.n[0]*o,s.a[1]+s.u[1]*t+s.n[1]*o];
[['L',1],['R',-1]].forEach(([sd,sg])=>{let t0,t1;if(i===0)t0=-E.s[sd];else{const p=S[i-1],X=mit(p.a,p.n,sg*p.hw,p.u,s.a,s.n,sg*s.hw,s.u);t0=X?tOn(X,s,sg*s.hw):0}
if(i===S.length-1)t1=s.len+E.e[sd];else{const nx=S[i+1],X=mit(s.a,s.n,sg*s.hw,s.u,nx.a,nx.n,sg*nx.hw,nx.u);t1=X?tOn(X,s,sg*s.hw):s.len}rng[sd]=[t0,t1]});
const f0=i===0?-E.s.p:null,f1=i===S.length-1?s.len+E.e.p:null,l0=f0!=null?f0:rng.L[0],l1=f1!=null?f1:rng.L[1],r0=f0!=null?f0:rng.R[0],r1=f1!=null?f1:rng.R[1];
const a=pt(l0,s.hw),b=pt(l1,s.hw),c=pt(r1,-s.hw),d=pt(r0,-s.hw),y=yb-0.002+dy;s.poly=[a,b,c,d];
quad(pos,uv,idx,fseg,s.id,[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],[l0,s.w],[l1,s.w],[r1,0],[r0,0]);edges.push(a[0],y,a[1],b[0],y,b[1],d[0],y,d[1],c[0],y,c[1]);
[['L',1],['R',-1]].forEach(([sd,sg])=>{let pc=[rng[sd]];s.gap[sd].forEach(g=>{const nx=[];pc.forEach(([p0,p1])=>{if(g[1]<=p0||g[0]>=p1){nx.push([p0,p1]);return}if(g[0]>p0)nx.push([p0,g[0]]);if(g[1]<p1)nx.push([g[1],p1])});pc=nx});
pc.forEach(([p0,p1])=>{if(p1-p0<0.01)return;const A=pt(p0,sg*s.hw),B=pt(p1,sg*s.hw),y0=yb-0.002,y1=yb+s.wh;quad(wpos,wuv,widx,wseg,s.id,[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],[p0,0],[p1,0],[p1,s.wh],[p0,s.wh]);edges.push(A[0],y1,A[1],B[0],y1,B[1])})});
/* fond d'extrémité côté angle */
[[i===0&&E.s.cap,-E.s.p],[i===S.length-1&&E.e.cap,s.len+E.e.p]].forEach(([on,t])=>{if(!on)return;const A=pt(t,s.hw),B=pt(t,-s.hw);quad(wpos,wuv,widx,wseg,s.id,[A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],yb+s.wh,B[1]],[A[0],yb+s.wh,A[1]],[0,0],[s.w,0],[s.w,s.wh],[0,s.wh]);edges.push(A[0],yb+s.wh,A[1],B[0],yb+s.wh,B[1])})})});
reds.forEach(r=>[1,-1].forEach(sg=>{const A=[r.P[0]+r.n[0]*sg*r.h1,r.P[1]+r.n[1]*sg*r.h1],B=[r.P[0]+r.n[0]*sg*r.h2,r.P[1]+r.n[1]*sg*r.h2];quad(wpos,wuv,widx,wseg,-1,[A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],yb+r.wh,B[1]],[A[0],yb+r.wh,A[1]],[0,0],[r.h2-r.h1,0],[r.h2-r.h1,r.wh],[0,r.wh]);edges.push(A[0],yb+r.wh,A[1],B[0],yb+r.wh,B[1])}));
desc.forEach(D=>{const tp=D.tp,y0=tp[1]+0.02,y1=yb;if(D.s){const s=D.s,c=[s.a[0]-s.u[0]*D.back,s.a[1]-s.u[1]*D.back],L=[c[0]+s.n[0]*s.hw,c[1]+s.n[1]*s.hw],R=[c[0]-s.n[0]*s.hw,c[1]-s.n[1]*s.hw];
quad(wpos,wuv,widx,wseg,s.id,[L[0],y0,L[1]],[R[0],y0,R[1]],[R[0],y1,R[1]],[L[0],y1,L[1]],[0,0],[s.w,0],[s.w,y1-y0],[0,y1-y0]);
[L,R].forEach(P=>{const F=[P[0]+s.u[0]*s.wh,P[1]+s.u[1]*s.wh];quad(wpos,wuv,widx,wseg,s.id,[P[0],y0,P[1]],[F[0],y0,F[1]],[F[0],y1+s.wh,F[1]],[P[0],y1+s.wh,P[1]],[0,0],[s.wh,0],[s.wh,y1-y0],[0,y1-y0]);edges.push(P[0],y0,P[1],P[0],y1,P[1],F[0],y0,F[1],F[0],y1+s.wh,F[1])})}
else{const z=tp[2]-D.back,x0=tp[0]-D.w/2,x1=tp[0]+D.w/2;quad(wpos,wuv,widx,wseg,-1,[x0,y0,z],[x1,y0,z],[x1,hT,z],[x0,hT,z],[0,0],[D.w,0],[D.w,hT-y0],[0,hT-y0]);[x0,x1].forEach(x=>{quad(wpos,wuv,widx,wseg,-1,[x,y0,z],[x,y0,z+0.06],[x,hT,z+0.06],[x,hT,z],[0,0],[0.06,0],[0.06,hT-y0],[0,hT-y0]);edges.push(x,y0,z,x,hT,z,x,y0,z+0.06,x,hT,z+0.06)})}});
if(pos.length){const tex=trayTex(O.trayType==='fil'?'fil':'perf'),tm=mat(pal.galv,{metalness:0.35,roughness:0.45,map:tex,alphaTest:0.5,alphaToCoverage:true,side:THREE.DoubleSide});
const mk=(P,U,I)=>{const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const plate=new THREE.Mesh(mk(pos,uv,idx),tm);plate.castShadow=true;plate.receiveShadow=true;plate.userData.pick={kind:'tray'};plate.userData.fseg=fseg;picks.push(plate);root.add(plate);
if(wpos.length){const wl=new THREE.Mesh(mk(wpos,wuv,widx),tm);wl.castShadow=true;wl.userData.pick={kind:'tray'};wl.userData.fseg=wseg;picks.push(wl);root.add(wl)}
const ge=keep(new THREE.BufferGeometry());ge.setAttribute('position',new THREE.Float32BufferAttribute(edges,3));root.add(new THREE.LineSegments(ge,keep(new THREE.LineBasicMaterial({color:pal.galvE}))))}
/* supports : tiges filetées et consoles sous la toiture, poteaux et bras dehors */
if(O.sup){const rods=[],bars=[],posts=[],arms=[];SEGS.forEach(s=>{const n=Math.max(1,Math.round(s.len/1.5));for(let k=0;k<=n;k++){const t=Math.min(s.len-0.1,Math.max(0.1,s.len*k/n)),P=[s.a[0]+s.u[0]*t,s.a[1]+s.u[1]*t];
if(inside([(P[0]+ctr.x)/sc,(P[1]+ctr.z)/sc])){if(hB>hT+0.25){[1,-1].forEach(g=>rods.push([P[0]+s.n[0]*g*(s.hw+0.02),P[1]+s.n[1]*g*(s.hw+0.02)]));bars.push([P,s])}}else if(k%2===0){posts.push([P[0]-s.n[0]*(s.hw+0.09),P[1]-s.n[1]*(s.hw+0.09)]);arms.push([P,s])}}});
const dm=new THREE.Object3D(),sm=mat(pal.galvD,{metalness:0.4,roughness:0.5}),inst=(geo,list,set)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,sm,list.length);list.forEach((x,i)=>{dm.rotation.set(0,0,0);set(x);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=true;root.add(im)};
inst(BX,rods,r=>{dm.position.set(r[0],(hT-0.03+hB)/2,r[1]);dm.scale.set(0.012,hB-hT+0.03,0.012)});
inst(BX,bars,([P,s])=>{dm.position.set(P[0],hT-0.022,P[1]);dm.rotation.y=-Math.atan2(s.n[1],s.n[0]);dm.scale.set(s.w+0.07,0.03,0.04)});
inst(BX,posts,p=>{dm.position.set(p[0],(hT-0.02)/2,p[1]);dm.scale.set(0.08,hT-0.02,0.08)});
inst(BX,arms,([P,s])=>{dm.position.set(P[0]-s.n[0]*0.045,hT-0.03,P[1]-s.n[1]*0.045);dm.rotation.y=-Math.atan2(s.n[1],s.n[0]);dm.scale.set(s.w+0.14,0.045,0.05)})}
if(O.trayLab)trayS.forEach(S=>{if(!S.length||S[0].pq)return;const tot=S.reduce((a,s)=>a+s.len,0);if(tot<5)return;const s=S.reduce((a,b)=>b.len>a.len?b:a);sprite(Math.round(s.w*1000)+' mm',{fg:pal.dark?'#e8eaee':'#2a3038',bg:pal.dark?'rgba(21,24,28,.82)':'rgba(255,255,255,.86)',border:pal.dark?'#6b737c':'#9aa1a8',h:0.017,w:600,depth:true},new THREE.Vector3(s.a[0]+s.u[0]*s.len/2,yb+s.wh+0.12,s.a[1]+s.u[1]*s.len/2))})}
/* câbles : gaine noire, rayon de courbure, posés à leur place dans le chemin */
const cabM={},gaineM=mat(pal.gaine,{roughness:0.85});
const colOf=l=>l.st==='err'?pal.err:(l.est||l.off)?pal.warn:O.cabCol==='role'?(l.kind==='tr'?pal.tr:l.kind==='dist'?pal.dist:pal.rec):pal.cab;
const colPos=(id,st)=>{const ti=pqOf.get(id);if(ti!=null&&trayS[ti].length){const s0=trayS[ti][0],sl=s0.slot.get(st);if(sl)return[s0.a[0]+s0.n[0]*sl[0],s0.a[1]+s0.n[1]*sl[0]]}const tp=top[id];return[tp[0]+(colX.get(id+'|'+st.j)||0),tp[2]]};
const endOf=(K,id,st)=>{if(K==='b'){if(!top[id])return null;const c=colPos(id,st);return[c[0],top[id][1],c[1]]}return mtop[id]||null};
if(O.links)strands.forEach(st=>{const l=st.l,L=LS.get(l.i),A3=endOf(l.fromK,l.fromId,st),B3=endOf(l.toK,l.toId,st);if(!A3||!B3||!L.sg.length)return;const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const ln=L.sg.map(x=>{const sl=x.s?x.s.slot.get(st):null,o=sl?sl[0]:0,n=x.s?x.s.n:[0,0];return{A:[x.A[0]+n[0]*o,x.A[1]+n[1]*o],B:[x.B[0]+n[0]*o,x.B[1]+n[1]*o],y:sl?yb+sl[1]:null,s:sl?x.s:null}});
ln.forEach((x,i)=>{if(x.y!=null)return;let k=null;for(let j=i-1;j>=0&&!k;j--)if(ln[j].s)k=ln[j];for(let j=i+1;j<ln.length&&!k;j++)if(ln[j].s)k=ln[j];x.y=!l.est&&k?yb+k.s.wh+st.r+0.006:hT+0.15});
const H=[[ln[0].A,ln[0].y]];for(let i=0;i<ln.length-1;i++){const p=ln[i],q=ln[i+1],pu=[p.B[0]-p.A[0],p.B[1]-p.A[1]],qu=[q.B[0]-q.A[0],q.B[1]-q.A[1]],den=pu[0]*qu[1]-pu[1]*qu[0],nn=Math.hypot(pu[0],pu[1])*Math.hypot(qu[0],qu[1]);let X=null;
if(Math.abs(den)>1e-6*nn){const t=((q.A[0]-p.A[0])*qu[1]-(q.A[1]-p.A[1])*qu[0])/den;X=[p.A[0]+pu[0]*t,p.A[1]+pu[1]*t];if(Math.hypot(X[0]-p.B[0],X[1]-p.B[1])>1.2)X=null}
if(X){H.push([X,p.y]);if(Math.abs(q.y-p.y)>1e-4)H.push([X,q.y])}else{H.push([p.B,p.y]);H.push([q.A,q.y])}}
const yl=ln[ln.length-1].y;H.push([ln[ln.length-1].B,yl]);
const raw=[V(A3[0],A3[1],A3[2]),V(A3[0],H[0][1],A3[2])];H.forEach(([p,y])=>raw.push(V(p[0],y,p[1])));raw.push(V(B3[0],yl,B3[2]),V(B3[0],B3[1],B3[2]));
const P2=[];raw.forEach(p=>{if(!P2.length||P2[P2.length-1].distanceToSquared(p)>1e-8)P2.push(p)});if(P2.length<2)return;
const rad=Math.min(0.6,Math.max(0.06,8*st.d)),FP=fillet(P2,rad),c=colOf(l);if(!cabM[c])cabM[c]=mat(c,{roughness:0.5,metalness:0.02});
const t=new THREE.Mesh(keep(polyTube(FP,Math.max(0.004,st.r),8)),cabM[c]);t.castShadow=true;t.userData.pick={kind:'link',i:l.i};t.userData.base=cabM[c];t.userData.pts=FP;t.userData.r=st.r;picks.push(t);root.add(t);linkMesh.push({l,mesh:t});
/* piquage vers un récepteur : sous conduit, du chemin jusqu'à l'appareil */
const lz=ln[ln.length-1];if(l.toK==='m'&&!lz.s&&!l.est){const ux=lz.B[0]-lz.A[0],uz=lz.B[1]-lz.A[1],lh=Math.hypot(ux,uz),pv=[...ln].reverse().find(x=>x.s),k0=lh>1e-3?Math.min(lh*0.5,(pv?pv.s.hw:0)+0.04)/lh:0,gr=st.r+0.011,GP=[V(lz.A[0]+ux*k0,yl,lz.A[1]+uz*k0),V(B3[0],yl,B3[2]),V(B3[0],B3[1]+0.02,B3[2])].filter((p,i,a)=>i===0||p.distanceToSquared(a[i-1])>1e-6);
if(GP.length>=2&&(lh>0.3||yl-B3[1]>0.4)){const gm=new THREE.Mesh(keep(polyTube(fillet(GP,rad+gr),gr,10)),gaineM);gm.castShadow=true;gm.userData.base=gaineM;root.add(gm);t.userData.gm=gm}}});
TRAY={SEGS,trayS};

/* lumière et légende */
sun.position.set(ctr.x*0+R*0.8,R*1.6+30,R*1.1);sun.target.position.set(0,0,0);const s=R*1.4+20;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:R*6+200});sun.shadow.camera.updateProjectionMatrix();
if(!vis.on){cam.near=Math.max(0.1,R/2000);cam.far=R*30+500;cam.updateProjectionMatrix()}
const chip=(c,t)=>'<span><i style="background:#'+c.toString(16).padStart(6,'0')+'"></i>'+t+'</span>';
leg.innerHTML=chip(pal.kind.tr,'Poste')+chip(pal.kind.tgbt,'TGBT')+chip(pal.kind.td,'TD')+chip(pal.kind.tt,'TT')+chip(pal.kind.am,'Armoire machine')+(O.eq==='simple'?chip(pal.type.moteur,'Moteur')+chip(pal.type.eclairage,'Éclairage')+chip(pal.type.prises,'Prises'):'')+chip(pal.galv,'Chemin de câbles')+(O.cabCol==='role'?chip(pal.tr,'Câble du poste')+chip(pal.dist,'Câble de tableau')+chip(pal.rec,'Câble de récepteur'):chip(pal.cab,'Câble U1000 R2V'))+chip(pal.warn,'Hors chemin')+chip(pal.err,'Point à corriger')+(M.machines.some(r=>r.x!=null&&!r.board)?chip(pal.nob,'Sans tableau'):'');
noBat=!polys.length&&M.layers.length>0&&O.bLayer==='auto';
applyHL()}
/* ---------- sélection : le chemin de l'énergie ---------- */
function chain(sel){if(!M||!sel)return null;const set=new Set(),byTo=new Map();M.links.forEach(l=>byTo.set(l.toK+':'+l.toId,l));
const up=(k)=>{let l=byTo.get(k),g=0;while(l&&g++<50){set.add(l.i);if(l.fromK!=='b')break;l=byTo.get('b:'+l.fromId)}};
if(sel.kind==='m')up('m:'+sel.id);else if(sel.kind==='b'){up('b:'+sel.id);const sub=new Set([sel.id]);let grow=true;while(grow){grow=false;M.boards.forEach(b=>{if(b.parent&&sub.has(b.parent)&&!sub.has(b.id)){sub.add(b.id);grow=true}})}M.links.forEach(l=>{if(l.fromK==='b'&&sub.has(l.fromId))set.add(l.i)})}
else if(sel.kind==='link'){const l=M.links.find(x=>x.i===sel.i);if(l){set.add(l.i);if(l.fromK==='b')up('b:'+l.fromId)}}
else if(sel.kind==='tray'){const g=TRAY&&TRAY.SEGS[sel.seg];if(g)g.str.forEach(st=>set.add(st.l.i))}return set}
let dimM=null,hiM=null,hiL=null,hlObj=[];
function applyHL(){if(!root)return;const set=chain(hl);hlObj.forEach(o=>{root.remove(o);o.geometry.dispose()});hlObj=[];if(!dimM){dimM=new THREE.MeshStandardMaterial({color:0x9aa1a8,transparent:true,opacity:0.18,depthWrite:false});hiM=new THREE.MeshStandardMaterial({color:pal?pal.hl:0xff6a00,emissive:0xff4a00,emissiveIntensity:0.55,roughness:0.4});hiL=new THREE.LineBasicMaterial({color:0xff6a00,depthTest:false,transparent:true})}
const dC=cam.position.distanceTo(ctl.target),wpp=2*dC*Math.tan(cam.fov*Math.PI/360)/Math.max(240,el.clientHeight);hlD=dC;
const u0=m=>m.userData;linkMesh.forEach(({l,mesh})=>{mesh.material=!set?mesh.userData.base:set.has(l.i)?hiM:dimM;const on=!!(set&&set.has(l.i));if(u0(mesh).gm)u0(mesh).gm.material=on?hiM:u0(mesh).gm.userData.base;if(on&&wpp*1.7>u0(mesh).r*1.15){const u=mesh.userData,g=polyTube(u.pts,Math.min(0.2,Math.max(u.r*1.35,wpp*1.7)),8),o=new THREE.Mesh(g,hiM);o.renderOrder=5;o.userData.pick=mesh.userData.pick;root.add(o);hlObj.push(o)}});
const tg=hl&&hl.kind==='tray'&&TRAY?TRAY.SEGS[hl.seg]:null;if(tg&&tg.poly){const y=+O.hT+tg.wh+0.01,v=[];tg.poly.forEach(p=>v.push(new THREE.Vector3(p[0],y,p[1])));const lg=new THREE.BufferGeometry().setFromPoints(v),lo=new THREE.LineLoop(lg,hiL);lo.renderOrder=30;root.add(lo);hlObj.push(lo)}
secPanel(tg);
if(ring){root.remove(ring);ring=null}const key=hl?(hl.kind==='link'?null:hl.kind+':'+hl.id):null,o=key?eqMesh.get(key):null;
if(o){const r=vis.on?Math.max(o.scale.x,o.scale.z)*0.55+0.25:Math.max(o.scale.x,o.scale.z)*0.9+0.6,rg=keep(new THREE.RingGeometry(r,r+(vis.on?0.05:0.25),64));ring=new THREE.Mesh(rg,keep(new THREE.MeshBasicMaterial({color:pal.hl,side:THREE.DoubleSide,transparent:true,opacity:0.9})));ring.rotation.x=-Math.PI/2;ring.position.set(o.position.x,0.06,o.position.z);root.add(ring)}
cap.firstChild.textContent=tg?'':hl?capOf(hl):vis.on?visHint():noBat?'Aucun calque de bâtiments reconnu : choisis-le dans « Affichage ».':'Clique un tableau, un récepteur ou un câble : le chemin de l’énergie s’allume depuis le transformateur. Clique un chemin de câbles pour voir sa coupe.';draw()}
function capOf(s){if(!M)return '';if(s.kind==='m'){const r=M.machines.find(x=>x.id===s.id);if(!r)return '';const b=M.boards.find(x=>x.id===r.board);const l=M.links.find(x=>x.toK==='m'&&x.toId===r.id);return r.id+' · '+(r.name||'')+(r.P?' · '+String(r.P).replace('.',',')+' kW':'')+(b?' · alimenté par ='+(b.code||b.name):' · sans tableau')+(l&&l.cap?' · '+l.cap:'')+(O.eq!=='simple'&&EQN.has(r.id)?' · '+EQN.get(r.id):'')}
if(s.kind==='b'){const b=M.boards.find(x=>x.id===s.id);if(!b)return '';const l=M.links.find(x=>x.toK==='b'&&x.toId===b.id),n=M.machines.filter(m=>m.board===b.id).length,nb=M.boards.filter(x=>x.parent===b.id).length;return '='+(b.code||'')+' '+(b.name||'')+(O.eq!=='simple'&&EQN.has('b:'+b.id)?' · '+EQN.get('b:'+b.id):'')+(l&&l.cap?' · '+l.cap:'')+' · '+n+' récepteur'+(n>1?'s':'')+(nb?' et '+nb+' tableau'+(nb>1?'x':''):'')}
if(s.kind==='link'){const l=M.links.find(x=>x.i===s.i);return l?(l.title||'')+(l.cap?' · '+l.cap:''):''}
if(s.kind==='tray'){const g=TRAY&&TRAY.SEGS[s.seg];return g?trayTitle(g):''}return ''}
function trayTitle(g){const n=g.str.length,b=g.pq?M.boards.find(x=>x.id===g.pq):null;return 'Chemin de câbles '+(O.trayType==='fil'?'en fil':'en tôle perforée')+' '+Math.round(g.w*1000)+' × '+Math.round(g.wh*1000)+' mm'+(b?' (piquage de ='+(b.code||b.name)+')':'')+' · '+n+' câble'+(n>1?'s':'')+(n?' · Σ Ø '+Math.round(g.sum*1000)+' mm · réserve '+Math.max(0,Math.round((1-g.fill)*100))+' % de la largeur':'')}
function secPanel(g){if(!g){sec.hidden=true;sec.innerHTML='';return}const Wm=g.w*1000,Hm=g.wh*1000;let top2=Hm;g.str.forEach(st=>{const sl=g.slot.get(st);if(sl)top2=Math.max(top2,(sl[1]+st.r)*1000)});
const nar=el.clientWidth<640,k=Math.min((nar?Math.max(200,el.clientWidth-90):320)/Wm,(nar?72:110)/top2),ox=24,oy=12+top2*k,X=mm=>ox+mm*k,hx=c=>'#'+c.toString(16).padStart(6,'0');
const last=g.str.reduce((a,st)=>{const sl=g.slot.get(st);return sl&&sl[1]<st.r+1e-4?Math.max(a,(sl[0]+st.r+g.hw)*1000):a},0);
const C=g.str.map((st,i)=>{const sl=g.slot.get(st);return sl?{st,i,cx:X((sl[0]+g.hw)*1000),cy:oy-sl[1]*1000*k,r:st.r*1000*k}:null}).filter(Boolean),dense=C.some((c,i)=>i&&c.cx-C[i-1].cx<15),yd=oy+(dense?36:26),vbW=X(Wm)+34,vbH=yd+22;
const T=(x,y,t,st)=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle" style="font:500 '+(st&&st.fs||11)+'px Barlow,system-ui,sans-serif;fill:'+(st&&st.fill||'currentColor')+(st&&st.op?';opacity:'+st.op:'')+'"'+(st&&st.mid?' dominant-baseline="central"':'')+'>'+t+'</text>';
let v='<svg viewBox="0 0 '+vbW.toFixed(1)+' '+vbH.toFixed(1)+'" width="'+vbW.toFixed(0)+'" height="'+vbH.toFixed(0)+'" role="img" aria-label="Coupe du chemin de câbles"><defs><pattern id="s3h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1" opacity=".35"/></pattern></defs>';
if(last<Wm-1){const rx=X(last),rw=X(Wm)-rx;v+='<rect x="'+rx.toFixed(1)+'" y="'+(oy-Hm*k).toFixed(1)+'" width="'+rw.toFixed(1)+'" height="'+(Hm*k).toFixed(1)+'" fill="url(#s3h)"/>';if(rw>52)v+=T(rx+rw/2,oy-Hm*k/2,'réserve',{op:.75,mid:1,fs:11})}
v+='<polyline points="'+[[X(0),oy-Hm*k],[X(0),oy],[X(Wm),oy],[X(Wm),oy-Hm*k]].map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" opacity=".8"/>';
C.forEach(c=>{const l=c.st.l,col=l.st==='err'?pal.err:(l.est||l.off)?pal.warn:O.cabCol==='role'?(l.kind==='tr'?pal.tr:l.kind==='dist'?pal.dist:pal.rec):0x1c1e21;
v+='<circle cx="'+c.cx.toFixed(1)+'" cy="'+c.cy.toFixed(1)+'" r="'+c.r.toFixed(2)+'" fill="'+hx(col)+'" stroke="#fff" stroke-width="'+Math.max(0.6,c.r/10).toFixed(2)+'"><title>'+(c.i+1)+' · '+esc(c.st.txt)+' · '+esc(l.title||'')+'</title></circle>';
v+=c.r>=6.5?T(c.cx,c.cy,c.i+1,{fill:'#fff',fs:Math.min(11,c.r*1.15),mid:1}):T(c.cx,oy+12+(dense&&c.i%2?11:0),c.i+1,{fs:10})});
v+='<path d="M'+X(0)+' '+yd+'H'+X(Wm)+'M'+X(0)+' '+(yd-5)+'v10M'+X(Wm)+' '+(yd-5)+'v10" stroke="currentColor" stroke-width="1"/>'+T((X(0)+X(Wm))/2,yd+15,Math.round(Wm)+' mm',{fs:11.5})+'<text x="'+(X(Wm)+6).toFixed(1)+'" y="'+(oy-Hm*k/2).toFixed(1)+'" dominant-baseline="central" style="font:500 11px Barlow,system-ui,sans-serif;fill:currentColor">'+Math.round(Hm)+'</text></svg>';
const li=g.str.map((st,i)=>'<li data-i="'+st.l.i+'"><b>'+esc(st.txt)+'</b> '+esc(st.l.title||'')+(st.n>1?' <span>(câble '+(st.k+1)+'/'+st.n+')</span>':'')+'</li>').join('');
sec.innerHTML='<div class="hd"><b>Coupe du chemin</b><button type="button" aria-label="Fermer">×</button></div><div class="sub">'+esc(trayTitle(g))+'</div>'+v+(li?'<ol>'+li+'</ol><div class="nt">Câbles numérotés de gauche à droite dans le sens du tracé ; touche une ligne pour suivre le câble. Plus les circuits jointifs sont nombreux, plus le facteur de groupement réduit leur courant admissible : le calcul (étape 6) en tient compte tronçon par tronçon.</div>':'<div class="nt">Aucun câble ne passe ici : chemin en attente.</div>');sec.hidden=false}
/* ---------- caméra ---------- */
function goto(v,inst){let tg=new THREE.Vector3(0,0,0),dir,dist=R*1.75+15;
if(v==='top'){dir=new THREE.Vector3(0,1,0.001)}else if(v==='sel'&&hl){const g=hl.kind==='tray'&&TRAY?TRAY.SEGS[hl.seg]:null,o=hl.kind==='link'||hl.kind==='tray'?null:eqMesh.get(hl.kind+':'+hl.id);if(g){tg=new THREE.Vector3(g.a[0]+g.u[0]*g.len*0.37,+O.hT,g.a[1]+g.u[1]*g.len*0.37);dist=Math.max(3.2,g.w*13)}else if(o){tg=o.position.clone();tg.y=Math.min(+O.hT,2)*0.6;dist=Math.max(10,Math.min(R*0.3,16))}dir=new THREE.Vector3(0.5,0.65,0.85)}else dir=new THREE.Vector3(0.55,0.6,0.95);
dir.normalize();if(cam.aspect<0.9)dist*=1.35;const to=tg.clone().add(dir.multiplyScalar(dist));anim={p0:cam.position.clone(),p1:to,t0:ctl.target.clone(),t1:tg,k:inst?1:0};draw()}
/* ---------- boucle ---------- */
function resize(){const w=Math.max(10,el.clientWidth),h=Math.max(10,el.clientHeight);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
const ro=new ResizeObserver(resize);ro.observe(el);
const mq=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null,onTheme=()=>{if(M)build()};if(mq&&mq.addEventListener)mq.addEventListener('change',onTheme);const mo=new MutationObserver(onTheme);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
let dirty=true;function draw(){dirty=true;if(active&&!raf)raf=requestAnimationFrame(loop)}
let lastT=0;function loop(){raf=0;if(!active)return;const now=performance.now(),dt=Math.min(0.1,lastT?(now-lastT)/1000:0.016);lastT=now;let moved=false,go=false;
if(vis.on){go=visStep(dt);visCam();moved=go}
else{if(anim){anim.k=Math.min(1,anim.k+0.07);const e=1-Math.pow(1-anim.k,3);cam.position.lerpVectors(anim.p0,anim.p1,e);ctl.target.lerpVectors(anim.t0,anim.t1,e);if(anim.k>=1)anim=null}moved=ctl.update()}
if(dirty||moved||anim){renderer.render(scene,cam);dirty=false}
if(anim||moved||go)raf=requestAnimationFrame(loop);else{lastT=0;if(hl&&hlD){const d=cam.position.distanceTo(ctl.target);if(Math.abs(Math.log(d/hlD))>0.45)applyHL()}}}
ctl.addEventListener('change',draw);
/* ---------- visite à hauteur d'homme ---------- */
const EYE=1.65,vis={on:false,yaw:0,pitch:-0.08,keys:new Set(),joy:[0,0],walk:null,face:null,look:null},coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
const joy=document.createElement('div');joy.className='s3-joy';joy.hidden=true;joy.setAttribute('aria-label','Manette de déplacement');joy.innerHTML='<i></i>';el.appendChild(joy);const vBtn=bar.querySelector('[data-v="visit"]');
const visHint=()=>coarse||el.clientWidth<640?'Manette : marcher · glisser : regarder · toucher le sol : y aller · toucher un équipement : s’en approcher.':'Visite : Z Q S D (ou W A S D) pour marcher, flèches pour tourner, Maj pour aller vite, glisse pour regarder, clique le sol pour y aller ou un équipement pour t’en approcher.';
const fwd=()=>new THREE.Vector3(Math.sin(vis.yaw)*Math.cos(vis.pitch),Math.sin(vis.pitch),Math.cos(vis.yaw)*Math.cos(vis.pitch));
function visCam(){ctl.target.copy(cam.position).addScaledVector(fwd(),5);cam.lookAt(ctl.target)}
function obst(){if(OBS)return OBS;OBS=picks.filter(m=>{const k=m.userData.pick&&m.userData.pick.kind;return(k==='b'||k==='m')&&!m.userData.noObs}).map(m=>{const y0=m.position.y-m.scale.y/2,y1=m.position.y+m.scale.y/2;if(y0>1.5||y1<0.25)return null;const g=0.28;return[m.position.x-m.scale.x/2-g,m.position.x+m.scale.x/2+g,m.position.z-m.scale.z/2-g,m.position.z+m.scale.z/2+g]}).filter(Boolean).concat(XOBS.map(b=>[b[0]-0.25,b[1]+0.25,b[2]-0.25,b[3]+0.25]));return OBS}
const blocked=(x,z)=>{if(x<GB[0]||x>GB[1]||z<GB[2]||z>GB[3])return true;for(const b of obst())if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return true;return false};
function tryMove(dx,dz){const p=cam.position;if(blocked(p.x,p.z)){p.x+=dx;p.z+=dz;return true}if(!blocked(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz;return true}if(!blocked(p.x+dx,p.z)){p.x+=dx;return true}if(!blocked(p.x,p.z+dz)){p.z+=dz;return true}return false}
const angD=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function faceTo(v,inst){const dx=v.x-cam.position.x,dz=v.z-cam.position.z,yaw=Math.atan2(dx,dz),pitch=Math.max(-0.9,Math.min(0.6,Math.atan2(v.y-EYE,Math.max(0.5,Math.hypot(dx,dz)))));if(inst){vis.yaw=yaw;vis.pitch=pitch;vis.face=null}else vis.face={yaw,pitch}}
function visStep(dt){const k=vis.keys;let mx=0,mz=0,go=false;if(k.has('f'))mz+=1;if(k.has('b'))mz-=1;if(k.has('l'))mx-=1;if(k.has('r'))mx+=1;mx+=vis.joy[0];mz-=vis.joy[1];
if(k.has('tl')){vis.yaw+=1.7*dt;go=true}if(k.has('tr')){vis.yaw-=1.7*dt;go=true}
const m=Math.hypot(mx,mz);if(m>0.05){vis.walk=null;if(m>1){mx/=m;mz/=m}const sp=1.6*(k.has('run')?2.8:1),fx=Math.sin(vis.yaw),fz=Math.cos(vis.yaw);tryMove((fx*mz-fz*mx)*sp*dt,(fz*mz+fx*mx)*sp*dt);go=true}
if(vis.walk){const w=vis.walk,dx=w.x-cam.position.x,dz=w.z-cam.position.z,d=Math.hypot(dx,dz);if(d<0.08){vis.walk=null;if(w.look)faceTo(w.look)}else{const st=Math.min(d,(d>8?4:2.4)*dt),ok=tryMove(dx/d*st,dz/d*st);if(!ok){vis.walk=null;if(w.look)faceTo(w.look)}else if(!w.look||d>2)vis.yaw+=angD(vis.yaw,Math.atan2(dx,dz))*Math.min(1,dt*5)}go=true}
if(vis.face){const f=vis.face,a=angD(vis.yaw,f.yaw),b=f.pitch-vis.pitch;vis.yaw+=a*Math.min(1,dt*6);vis.pitch+=b*Math.min(1,dt*6);if(Math.abs(a)<0.004&&Math.abs(b)<0.004)vis.face=null;go=true}
cam.position.y=EYE;return go}
function approach(o){if(!o)return;const half=Math.max(o.scale.x,o.scale.z)/2,dx=cam.position.x-o.position.x,dz=cam.position.z-o.position.z,d=Math.hypot(dx,dz)||1,want=half+2.2;const look=new THREE.Vector3(o.position.x,Math.min(o.position.y,1.6),o.position.z);
if(d>want+0.5)vis.walk={x:o.position.x+dx/d*want,z:o.position.z+dz/d*want,look};else faceTo(look);draw()}
function visEnter(){if(vis.on)return;vis.on=true;anim=null;ctl.enabled=false;el.classList.add('vis');cam.fov=62;cam.near=0.05;cam.far=R*6+300;cam.updateProjectionMatrix();vBtn.textContent='Quitter la visite';vBtn.setAttribute('aria-pressed','true');joy.hidden=!(coarse||el.clientWidth<640);
let o=hl&&(hl.kind==='b'||hl.kind==='m')?eqMesh.get(hl.kind+':'+hl.id):null;if(!o&&M){const b=M.boards.find(x=>x.kind==='tgbt')||M.boards.find(x=>x.x!=null);o=b?eqMesh.get('b:'+b.id):null}
if(o){const r=Math.max(o.scale.x,o.scale.z)/2+3;let best=null;for(let i=0;i<12;i++){const a=0.8+i*Math.PI/6,x=o.position.x+Math.sin(a)*r,z=o.position.z+Math.cos(a)*r;if(!blocked(x,z)){best=[x,z];break}}if(!best)best=[o.position.x+r,o.position.z+r];cam.position.set(best[0],EYE,best[1]);faceTo(new THREE.Vector3(o.position.x,Math.min(o.position.y,1.5),o.position.z),true)}
else{cam.position.set(0,EYE,0);vis.yaw=0;vis.pitch=-0.05}visCam();applyHL();draw()}
function visExit(v){if(!vis.on)return;vis.on=false;vis.keys.clear();vis.joy=[0,0];vis.walk=vis.face=null;ctl.enabled=true;el.classList.remove('vis');cam.fov=40;cam.near=Math.max(0.1,R/2000);cam.far=R*30+500;cam.updateProjectionMatrix();vBtn.textContent='Visite';vBtn.setAttribute('aria-pressed','false');joy.hidden=true;knob.style.transform='';goto(v||'iso');applyHL()}
const KM={z:'f',w:'f',arrowup:'f',s:'b',arrowdown:'b',q:'l',a:'l',d:'r',arrowleft:'tl',arrowright:'tr',shift:'run'};
const onKey=dn=>e=>{if(!vis.on||!active)return;const t=e.target;if(t&&/input|select|textarea/i.test(t.tagName))return;const a=KM[String(e.key).toLowerCase()];if(!a)return;e.preventDefault();if(dn)vis.keys.add(a);else vis.keys.delete(a);draw()};
const kd=onKey(true),ku=onKey(false),kb=()=>{vis.keys.clear()};window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',kb);
const knob=joy.firstChild;let jp=null;
joy.addEventListener('pointerdown',e=>{jp=e.pointerId;try{joy.setPointerCapture(e.pointerId)}catch(_){}jmove(e);e.preventDefault()});
const jmove=e=>{if(jp!==e.pointerId)return;const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),mx=r.width*0.36;if(d>mx){dx*=mx/d;dy*=mx/d}knob.style.transform='translate('+dx+'px,'+dy+'px)';vis.joy=[dx/mx,dy/mx];draw()};
joy.addEventListener('pointermove',jmove);const jend=e=>{if(jp!==e.pointerId)return;jp=null;vis.joy=[0,0];knob.style.transform='';draw()};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
renderer.domElement.addEventListener('wheel',e=>{if(!vis.on)return;e.preventDefault();const st=Math.max(-1.5,Math.min(1.5,-e.deltaY*0.004));tryMove(Math.sin(vis.yaw)*st,Math.cos(vis.yaw)*st);vis.walk=null;draw()},{passive:false});
let lk=null;renderer.domElement.addEventListener('pointermove',e=>{if(!vis.on||!dn||!lk)return;const dx=e.clientX-lk[0],dy=e.clientY-lk[1];lk=[e.clientX,e.clientY];const k=(cam.fov*Math.PI/180)/Math.max(200,el.clientHeight);vis.yaw+=dx*k;vis.pitch=Math.max(-1.3,Math.min(1.3,vis.pitch+dy*k));vis.face=null;draw()});
/* choix à la souris ou au doigt */
const rc=new THREE.Raycaster(),ndc=new THREE.Vector2();let dn=null;
renderer.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];lk=[e.clientX,e.clientY];if(vis.on){try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}}});
renderer.domElement.addEventListener('pointerup',e=>{if(!dn)return;const mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(mv>6)return;const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(ndc,cam);
const hits=rc.intersectObjects(picks,false).filter(h=>{const u=h.object.userData;return u.pick&&(u.pick.kind!=='tray'||(u.fseg&&u.fseg[h.faceIndex]>=0))}),hit=hits.find(h=>h.object.userData.pick.kind==='b'||h.object.userData.pick.kind==='m')||hits[0];
if(hit&&hit.object.userData.pick.kind==='tray'){const seg=hit.object.userData.fseg[hit.faceIndex];if(cb.onPick)cb.onPick(null);hl={kind:'tray',seg};applyHL();if(vis.on)faceTo(hit.point);return}
if(vis.on&&!hit){const q=new THREE.Vector3();if(rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),q)&&q.distanceTo(cam.position)<250){vis.walk={x:q.x,z:q.z,look:null};draw()}return}
const pk=hit?hit.object.userData.pick:null;if(cb.onPick)cb.onPick(pk);if(vis.on&&pk){if(pk.kind==='b'||pk.kind==='m')approach(eqMesh.get(pk.kind+':'+pk.id));else faceTo(hit.point)}});
sec.addEventListener('click',e=>{if(e.target.closest('.hd button')){if(cb.onPick)cb.onPick(null);hl=null;applyHL();return}const li=e.target.closest('li[data-i]');if(li&&cb.onPick)cb.onPick({kind:'link',i:+li.dataset.i})});
/* options */
function renderOpts(){const lay=M?M.layers:[];const sel=(k,list)=>'<select data-o="'+k+'">'+list.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(O[k])===String(v)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';const ck=(k,t)=>'<label><input type="checkbox" data-o="'+k+'"'+(O[k]?' checked':'')+'> '+t+'</label>';
optIn.innerHTML='<div class="row"><span>Bâtiments</span>'+sel('bat',[['trans','transparents'],['opaque','opaques, sans toit'],['none','sol seul']])+'</div>'+
'<div class="row"><span>Hauteur des bâtiments</span>'+sel('hB',[4,5,6,7,8,10,12,15].map(v=>[v,v+' m']))+'</div>'+
'<div class="row"><span>Hauteur des chemins</span>'+sel('hT',[2.5,3,3.5,4,5,6,8].map(v=>[v,String(v).replace('.',',')+' m']))+'</div>'+
(lay.length?'<div class="row"><span>Calque des bâtiments</span>'+sel('bLayer',[['auto','automatique'],['none','aucun']].concat(lay.map(l=>[l.name,l.name])))+'</div>':'')+
'<div class="row"><span>Équipements</span>'+sel('eq',[['real','comme en vrai'],['simple','blocs de couleur']])+'</div>'+'<div class="row"><span>Type de chemin</span>'+sel('trayType',[['perf','tôle perforée'],['fil','dalle en fil']])+'</div>'+'<div class="row"><span>Couleur des câbles</span>'+sel('cabCol',[['real','gaine noire (réelle)'],['role','selon leur rôle']])+'</div>'+ck('ground','Plan au sol')+ck('texts','Textes du plan')+ck('trays','Chemins de câbles')+ck('sup','Supports (tiges, consoles)')+ck('trayLab','Largeurs des chemins')+ck('links','Câbles')+ck('recs','Récepteurs')+ck('tags','Repères des récepteurs')+
'<span style="color:var(--mute);font-size:11.5px;line-height:1.35">Les hauteurs servent à la vue seulement : les longueurs de câbles comptent la descente réglée à l’étape 4. Largeur des chemins : Σ des diamètres des câbles + 30 % de réserve, arrondie à la largeur du commerce ; Ø estimé d’après la section (U1000 R2V).</span>'}
optIn.addEventListener('change',e=>{const t=e.target,k=t.dataset.o;if(!k)return;O[k]=t.type==='checkbox'?t.checked:(k==='hB'||k==='hT'?+t.value:t.value);if(cb.onOpt)cb.onOpt(Object.assign({},O));build()});
const fBtn=bar.querySelector('[data-v="full"]'),fsLab=()=>{const on=!!document.fullscreenElement||el.classList.contains('s3-full');fBtn.textContent=on?'Réduire':'Plein écran';fBtn.setAttribute('aria-pressed',on?'true':'false')};
const fullT=()=>{if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}if(el.classList.contains('s3-full')){el.classList.remove('s3-full');fsLab();return}const pseudo=()=>{el.classList.add('s3-full');fsLab()};if(document.fullscreenEnabled&&el.requestFullscreen)el.requestFullscreen().catch(pseudo);else pseudo()};
document.addEventListener('fullscreenchange',fsLab);const escF=e=>{if(e.key==='Escape'&&el.classList.contains('s3-full')){el.classList.remove('s3-full');fsLab()}};window.addEventListener('keydown',escF);
bar.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(v==='full'){fullT();return}if(v==='visit'){vis.on?visExit('iso'):visEnter();return}if(vis.on){if(v==='sel'){if(hl&&(hl.kind==='b'||hl.kind==='m'))approach(eqMesh.get(hl.kind+':'+hl.id));return}visExit(v);return}goto(v)});
let first=true;
return{update(m,sel){M=m;O=Object.assign({},DEF,m.opts||{});hl=sel||null;renderOpts();build();if(first){first=false;goto('iso',true)}},
highlight(sel){hl=sel||null;applyHL()},
visit(on){on?visEnter():visExit('iso')},visState(){return{on:vis.on,p:cam.position.toArray().map(v=>+v.toFixed(2)),yaw:+vis.yaw.toFixed(3),pitch:+vis.pitch.toFixed(3)}},
look(key,off,fr){let t;if(/^tray:/.test(key)){const g=TRAY&&TRAY.SEGS[+key.slice(5)];if(!g)return;const f=fr==null?0.5:fr;t=new THREE.Vector3(g.a[0]+g.u[0]*g.len*f,+O.hT,g.a[1]+g.u[1]*g.len*f)}else{const o=eqMesh.get(key);if(!o)return;t=o.position.clone();t.y=+O.hT*0.7}anim={p0:cam.position.clone(),p1:t.clone().add(new THREE.Vector3(...off)),t0:ctl.target.clone(),t1:t,k:1};draw()},
trays(){return TRAY?TRAY.SEGS.map(g=>({id:g.id,ti:g.ti,pq:g.pq,w:g.w,n:g.str.length,len:g.len,fill:g.fill})):[]},
screenOf(key){let v;if(/^tray:/.test(key)){const g=TRAY&&TRAY.SEGS[+key.slice(5)];if(!g)return null;v=new THREE.Vector3(g.a[0]+g.u[0]*g.len*0.37,+O.hT,g.a[1]+g.u[1]*g.len*0.37)}else{const o=eqMesh.get(key);if(!o)return null;v=o.position.clone();v.y+=o.scale.y*0.3}v.project(cam);const r=renderer.domElement.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},
setActive(b){active=b;if(!b&&el.classList.contains('s3-full')){el.classList.remove('s3-full');fsLab()}if(b){resize();draw()}else if(raf){cancelAnimationFrame(raf);raf=0}},
dispose(){active=false;window.removeEventListener('keydown',escF);document.removeEventListener('fullscreenchange',fsLab);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',kb);ro.disconnect();mo.disconnect();if(mq&&mq.removeEventListener)mq.removeEventListener('change',onTheme);clear();ctl.dispose();renderer.dispose();el.innerHTML=''}}}
return{mount}})();
