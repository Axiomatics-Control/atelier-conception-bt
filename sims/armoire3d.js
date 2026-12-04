/* Atelier BT — vue 3D d'une armoire : même implantation que le plan 2D, en volume.
   Three.js est chargé à la demande depuis ../libs (fonctionne hors ligne). */
window.ARM3D=(function(){
'use strict';
let T=null,OC=null;
async function lib(){if(!T){T=await import('../libs/three.module.min.js');OC=(await import('../libs/OrbitControls.js')).OrbitControls}return T}
function stripes(THREE,a,b,n){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,64,64);g.fillStyle=b;for(let i=-64;i<128;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+16,0);g.lineTo(i+80,64);g.lineTo(i+64,64);g.closePath();g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n||4,1);t.colorSpace=THREE.SRGBColorSpace;return t}
function label(THREE,txt,o){o=o||{};const c=document.createElement('canvas'),fs=56;const g=c.getContext('2d');g.font='700 '+fs+'px Barlow, Arial, sans-serif';const tw=Math.ceil(g.measureText(txt).width)+24;c.width=Math.max(64,tw);c.height=fs+20;
g.font='700 '+fs+'px Barlow, Arial, sans-serif';if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=o.fg||'#111';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,c.height/2+2);
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{t,ar:c.width/c.height}}

async function mount(el,L,o){o=o||{};const THREE=await lib();
const R=window.ARM.draw(L,'open',{noBottom:true}),E=L.E,H=E.H,W=E.W,D=E.D,plinth=E.fam==='a'?100:0,Pz=24,disp=[];
const X=x=>x-W/2,Y=y=>plinth+H-y;
const scene=new THREE.Scene();
const wpx=Math.max(300,el.clientWidth||600),hpx=Math.round(Math.min(window.innerHeight*0.78,Math.max(380,wpx*1.05)));
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!o.keep})}catch(e){throw new Error('WebGL indisponible sur cet appareil')}
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(wpx,hpx);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.domElement.style.display='block';renderer.domElement.style.width='100%';renderer.domElement.style.touchAction='none';el.appendChild(renderer.domElement);
const cam=new THREE.PerspectiveCamera(32,wpx/hpx,20,40000),ctl=new OC(cam,renderer.domElement);ctl.enableDamping=true;ctl.dampingFactor=0.12;ctl.target.set(0,plinth+H/2,D/2);
scene.add(new THREE.HemisphereLight(0xffffff,0x9aa0a6,1.25));const amb=new THREE.AmbientLight(0xffffff,0.4);scene.add(amb);
const dl=new THREE.DirectionalLight(0xffffff,1.5);dl.position.set(W*0.8+600,plinth+H*1.4+800,D+2600);dl.castShadow=true;const S=Math.max(W,H)*0.9+400;Object.assign(dl.shadow.camera,{left:-S,right:S,top:S,bottom:-S,near:100,far:12000});dl.shadow.mapSize.set(2048,2048);dl.shadow.bias=-0.0004;dl.target.position.set(0,plinth+H/2,0);scene.add(dl);scene.add(dl.target);
const fill=new THREE.DirectionalLight(0xffffff,0.45);fill.position.set(-W-1500,plinth+H*0.6,D+1500);scene.add(fill);
/* matériaux */
const ms=(c,o2)=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.6,metalness:0.05},o2||{}));disp.push(m);return m};
const gyT=stripes(THREE,'#2e9e44','#f2c500',6);disp.push(gyT);
const M={steel:ms(0xd9dadb,{roughness:0.55,metalness:0.15}),plate:ms(0xbfc4c9,{roughness:0.45,metalness:0.55}),duct:ms(0xb7bcc2,{roughness:0.8}),rail:ms(0xa9afb6,{metalness:0.8,roughness:0.35}),
white:ms(0xf3f3f0,{roughness:0.5}),dark:ms(0x2b2f34,{roughness:0.55}),dark2:ms(0x454b52,{roughness:0.5}),tgl:ms(0x1d2024,{roughness:0.4}),vg:ms(0xcfe0f4),green:ms(0x7fcf96),beige:ms(0xe5dcc3),
cu:ms(0xc27d3a,{metalness:0.85,roughness:0.32}),ins:ms(0xd8c690,{roughness:0.7}),term:ms(0xb9bec4),termN:ms(0x2f6fd0),gy:ms(0xffffff,{map:gyT}),cable:ms(0x1c1e21,{roughness:0.7}),
screen:ms(0x9fd3c7,{emissive:0x3a7f70,emissiveIntensity:0.6}),yel:ms(0xf2c500),red:ms(0xd23b2f),blue:ms(0x2f6fd0),led:ms(0x3fcf80,{emissive:0x3fcf80,emissiveIntensity:0.8}),
lamp:ms(0xf5d061,{emissive:0x8a6b10,emissiveIntensity:0.4}),plinth:ms(0x4a4f56),psu:ms(0xdfe6ee),coil:ms(0xb8742f,{metalness:0.6,roughness:0.4}),
glass:ms(0xbcd6ea,{transparent:true,opacity:0.18,roughness:0.05,metalness:0.1,depthWrite:false}),part:new THREE.LineBasicMaterial({color:0xd08a00}),floor:new THREE.ShadowMaterial({opacity:0.18})};disp.push(M.part,M.floor);
const G=new THREE.BoxGeometry(1,1,1);disp.push(G);const CY=new THREE.CylinderGeometry(1,1,1,24);disp.push(CY);
const pick=[],byKey=new Map();
const box=(w,h,d,m,cx,cy,cz,par,key)=>{const b=new THREE.Mesh(G,m);b.scale.set(Math.max(0.5,w),Math.max(0.5,h),Math.max(0.5,d));b.position.set(cx,cy,cz);b.castShadow=true;b.receiveShadow=true;(par||scene).add(b);if(key){b.userData.key=key;pick.push(b);if(!byKey.has(key))byKey.set(key,[]);byKey.get(key).push(b)}return b};
const cyl=(r,len,m,cx,cy,cz,rot,par,key)=>{const c=new THREE.Mesh(CY,m);c.scale.set(r,len,r);c.position.set(cx,cy,cz);if(rot)c.rotation.set(rot[0],rot[1],rot[2]);c.castShadow=true;(par||scene).add(c);if(key){c.userData.key=key;pick.push(c)}return c};
const lbl=(txt,w,h,cx,cy,cz,fg,bg,par)=>{const l=label(THREE,txt,{fg,bg});disp.push(l.t);let pw=w,ph=w/l.ar;if(ph>h){ph=h;pw=h*l.ar}const m=new THREE.MeshBasicMaterial({map:l.t,transparent:!bg,depthWrite:false});disp.push(m);const pl=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),m);disp.push(pl.geometry);pl.position.set(cx,cy,cz);pl.userData.isLabel=1;(par||scene).add(pl);return pl};
const labels=[];
/* enveloppe */
const t=15;box(W,H,t,M.steel,0,plinth+H/2,-t/2);box(t,H,D,M.steel,-W/2+t/2,plinth+H/2,D/2);box(t,H,D,M.steel,W/2-t/2,plinth+H/2,D/2);box(W,t,D,M.steel,0,plinth+H-t/2,D/2);box(W,t,D,M.steel,0,plinth+t/2,D/2);
for(let i=1;i<E.cells;i++)box(30,H,D,M.steel,-W/2+i*E.cw,plinth+H/2,D/2);
if(plinth){box(W,plinth,D-30,M.plinth,0,plinth/2,D/2)}
const fl=new THREE.Mesh(new THREE.PlaneGeometry(W*5+4000,D*6+4000),M.floor);disp.push(fl.geometry);fl.rotation.x=-Math.PI/2;fl.position.set(0,plinth?0:plinth-1,D/2);fl.receiveShadow=true;if(plinth)scene.add(fl);
if(!plinth){const wall=new THREE.Mesh(new THREE.PlaneGeometry(W*4+3000,H*3+2000),M.floor);disp.push(wall.geometry);wall.position.set(0,H/2,-t-2);wall.receiveShadow=true;scene.add(wall)}
/* éléments repris du plan */
const rect=(it,d,m,z0,key)=>box(it.w,it.h,d,m,X(it.x+it.w/2),Y(it.y+it.h/2),z0+d/2,null,key);
for(const it of R.it){if(it.t==='r'){
if(it.k==='plate')rect(it,4,M.plate,Pz-4);
else if(it.k==='duct')rect(it,it.w<it.h?80:60,M.duct,Pz);
else if(it.k==='rail')rect(it,7.5,M.rail,Pz);
else if(/^bus/.test(it.k))rect(it,Math.max(5,(L.bar?L.bar.e:5)),M.cu,Pz+48,'bus');
else if(it.k==='ins')rect(it,52,M.ins,Pz);
else if(it.k==='pebar'){const b=rect(it,10,M.gy,Pz+26,'pe');box(it.w*0.02+8,it.h,26,M.ins,X(it.x+8),Y(it.y+it.h/2),Pz+13);box(8,it.h,26,M.ins,X(it.x+it.w-8),Y(it.y+it.h/2),Pz+13)}
else if(it.k==='part'){const g=new THREE.EdgesGeometry(new THREE.BoxGeometry(it.w,it.h,170));disp.push(g);const ls=new THREE.LineSegments(g,M.part);ls.position.set(X(it.x+it.w/2),Y(it.y+it.h/2),Pz+85);scene.add(ls)}}
else if(it.t==='c'&&it.k==='tch'){const tr=new THREE.Mesh(new THREE.TorusGeometry(it.r,4.5,10,28),M.dark);disp.push(tr.geometry);tr.rotation.y=Math.PI/2;tr.position.set(X(it.cx),Y(it.cy),Pz+52);tr.castShadow=true;scene.add(tr)}
else if(it.t==='l'&&it.k==='gy'){const x1=X(it.x1),y1=Y(Math.min(it.y1,H-5)),x2=X(it.x2),y2=Y(Math.min(it.y2,H-5));const len=Math.hypot(x2-x1,y2-y1);if(len<2)continue;
const tx=gyT.clone();tx.needsUpdate=true;tx.repeat.set(1,Math.max(1,len/45));disp.push(tx);const mg=ms(0xffffff,{map:tx});cyl(3.2,len,mg,(x1+x2)/2,(y1+y2)/2,Pz+60,[0,0,Math.atan2(y2-y1,x2-x1)-Math.PI/2],null,'pe')}}
/* appareils */
const RAIL=/^(mcb|vigi|spd|rep|fuse|iswm|spare|starter|relay|psu|plc|io|term|termn|termpe|termc)$/;
for(const q of R.parts){const p=q.p,k=q.key,w=p.w,h=p.h,d=p.d||70,cx=X(q.x+w/2),cy=Y(q.y+h/2),zb=Pz+(RAIL.test(p.ty)?7.5:0),zf=zb+d,grp=k;
switch(p.ty){
case 'mcb':case 'spare':case 'iswm':case 'fuse':case 'spd':case 'rep':case 'vigi':{
box(w-0.6,h,d-14,p.ty==='vigi'?M.vg:M.white,cx,cy,zb+(d-14)/2,null,grp);box(w-0.6,h*0.46,14,M.white,cx,cy,zf-7,null,grp);
if(p.ty==='spd'){for(let i=0;i<4;i++)box((w-8)/4-2,h*0.3,2,M.green,cx-w/2+4+(i+0.5)*(w-8)/4,cy,zf+1)}
else if(p.ty==='rep'){[M.cu,M.dark,M.term,M.blue].forEach((m,i)=>box(w-8,5,2,m,cx,cy+h*0.18-i*9,zf+1))}
else if(p.ty==='fuse'){for(let i=0;i<4;i++)box((w-8)/4-2,h*0.36,6,M.beige,cx-w/2+4+(i+0.5)*(w-8)/4,cy,zf+3)}
else if(p.ty==='vigi'){box(Math.min(8,w*0.3),6,4,M.blue,cx,cy+h*0.1,zf+2)}
else box(Math.min(9,w*0.32),h*0.17,11,p.ty==='spare'?M.term:M.tgl,cx,cy+3,zf+5);
if(p.tag)labels.push(lbl(p.tag,w-3,10,cx,cy+h*0.36,zb+d-14+0.5,'#111'));break}
case 'mccb':case 'acb':{box(w,h,d,M.dark,cx,cy,zb+d/2,null,grp);const hf=p.vig?h-100:h;box(w*0.76,hf*0.8,6,M.dark2,cx,cy+h/2-hf/2,zf+3,null,grp);box(w*0.16,hf*0.25,16,M.tgl,cx,cy+h/2-hf*0.45,zf+8);
if(p.vig)box(w*0.76,80,6,M.vg,cx,cy-h/2+50,zf+3);labels.push(lbl(p.tag+'  '+p.tb,w*0.7,16,cx,cy+h/2-hf*0.12,zf+6.5,'#fff'));break}
case 'fsw':{box(w,h,d,M.white,cx,cy,zb+d/2,null,grp);const fw=(w-16)/3;for(let i=0;i<3;i++)box(fw-4,h*0.4,8,M.dark2,cx-w/2+8+fw*(i+0.5),cy+h*0.1,zf+4);box(w*0.7,h*0.1,10,M.red,cx,cy-h*0.22,zf+6);labels.push(lbl(p.tag+'  '+p.tb,w*0.8,12,cx,cy+h*0.42,zf+0.5,'#111'));break}
case 'isw':{box(w,h,d,M.white,cx,cy,zb+d/2,null,grp);cyl(Math.min(w,h)*0.26,14,M.dark,cx,cy,zf+7,[Math.PI/2,0,0]);box(Math.min(w,h)*0.1,Math.min(w,h)*0.55,10,M.red,cx,cy,zf+18);labels.push(lbl(p.tag,w*0.8,12,cx,cy+h*0.4,zf+0.5,'#111'));break}
case 'starter':{const h1=h*0.45,n=p.yd?3:1,cw=p.yd?(w-10)/3:w;box(w,h1,d,M.dark,cx,cy+h/2-h1/2,zb+d/2,null,grp);cyl(Math.min(w,h1)*0.2,10,M.dark2,cx,cy+h/2-h1*0.55,zf+5,[Math.PI/2,0,0]);
for(let i=0;i<n;i++){const x0=cx-w/2+i*(cw+5)+cw/2;box(cw,h-h1-4,d-10,M.white,x0,cy-h1/2-2,zb+(d-10)/2,null,grp);box(cw*0.4,(h-h1)*0.18,6,M.term,x0,cy-h1/2-2,zb+d-10+3)}
labels.push(lbl(p.tag,w*0.9,11,cx,cy+h/2-8,zf+0.5,'#fff'));break}
case 'vfd':{box(w,h,d,M.dark,cx,cy,zb+d/2,null,grp);box(w*0.64,h*0.16,2,M.screen,cx,cy+h/2-h*0.2,zf+1);for(let i=0;i<3;i++)cyl(Math.min(w,h)*0.035,4,M.term,cx-w*0.2+i*w*0.2,cy+h/2-h*0.38,zf+2,[Math.PI/2,0,0]);box(w*0.8,h*0.35,3,M.dark2,cx,cy-h/2+h*0.27,zf+1.5);labels.push(lbl(p.tag+' · '+p.tb,w*0.8,14,cx,cy+h*0.02,zf+0.6,'#fff'));break}
case 'tr':{box(w,h,d*0.5,M.dark2,cx,cy,zb+d*0.25,null,grp);box(w*0.3,h*0.6,d*0.7,M.coil,cx-w*0.2,cy,zb+d*0.4);box(w*0.3,h*0.6,d*0.7,M.coil,cx+w*0.2,cy,zb+d*0.4);labels.push(lbl(p.tag,w*0.6,10,cx,cy+h*0.42,zb+d*0.5+1,'#fff'));break}
case 'psu':box(w,h,d,M.psu,cx,cy,zb+d/2,null,grp);box(4,4,2,M.led,cx+w*0.3,cy+h*0.35,zf+1);labels.push(lbl(p.tag,w*0.8,10,cx,cy,zf+0.5,'#111'));break;
case 'plc':case 'io':box(w,h,d,M.dark,cx,cy,zb+d/2,null,grp);if(p.ty==='plc'){box(w*0.5,h*0.12,2,M.screen,cx-w*0.15,cy+h*0.35,zf+1);labels.push(lbl(p.tag,w*0.6,12,cx,cy,zf+0.5,'#fff'))}else for(let i=0;i<8;i++){box(3,3,2,M.led,cx-w*0.2,cy+h*0.3-i*h*0.07,zf+1);box(3,3,2,M.led,cx+w*0.2,cy+h*0.3-i*h*0.07,zf+1)}break;
case 'relay':box(w,h,d,M.yel,cx,cy,zb+d/2,null,grp);break;
case 'term':case 'termn':case 'termpe':case 'termc':box(w-0.4,h,d,p.ty==='termpe'?M.gy:p.ty==='termn'?M.termN:M.term,cx,cy,zb+d/2,null,grp);break;
default:box(w,h,d,M.white,cx,cy,zb+d/2,null,grp)}}
/* câbles qui montent de la plaque passe-câbles jusqu'aux borniers */
const termRowsY=new Map();R.parts.filter(q=>/^term/.test(q.p.ty)&&q.u.tag==='X1').forEach(q=>{const u=q.u;if(!termRowsY.has(u))termRowsY.set(u,{x:q.x,y:q.y+q.p.h,w:u.w})});
termRowsY.forEach((v,u)=>{const gl=L.glands.find(g=>g.key===u.key);const r=gl?Math.max(4,gl.od/2):6,y0=plinth+t,y1=Y(v.y)-8;if(y1-y0>20)cyl(r,y1-y0,M.cable,X(v.x+v.w/2),(y0+y1)/2,Pz+35,null,null,u.key)});
/* porte(s) */
const doors=[];const glazed=!L.isAM&&L.b.kind!=='tgbt';
for(let i=0;i<E.cells;i++){const piv=new THREE.Group();const x0=-W/2+i*E.cw+4,dw=E.cw-8;piv.position.set(x0,plinth+H/2,D);scene.add(piv);
const dh=H-8;if(glazed){const fr=60;box(dw,fr,20,M.steel,dw/2,dh/2-fr/2,10,piv);box(dw,fr,20,M.steel,dw/2,-dh/2+fr/2,10,piv);box(fr,dh,20,M.steel,fr/2,0,10,piv);box(fr,dh,20,M.steel,dw-fr/2,0,10,piv);const gl=new THREE.Mesh(new THREE.PlaneGeometry(dw-2*fr,dh-2*fr),M.glass);disp.push(gl.geometry);gl.position.set(dw/2,0,10);piv.add(gl)}
else box(dw,dh,20,M.steel,dw/2,0,10,piv);
box(16,E.fam==='a'?170:80,28,M.dark,dw-34,0,34,piv);
if(i===0){const pl=lbl('='+L.b.code+' '+(L.b.name||''),Math.min(260,dw*0.6),36,dw/2,dh/2-70,21,'#111','#ffffff',piv);
const th=L.th;if(L.b.kind==='tgbt'){box(96,96,40,M.dark,dw-150,dh/2-160,40,piv);for(let k2=0;k2<3;k2++)cyl(11,16,M.lamp,dw-60,dh/2-130-k2*32,28,[Math.PI/2,0,0],piv)}
else if(!L.isAM){for(let k2=0;k2<3;k2++)cyl(10,16,M.lamp,dw-110+k2*30,dh/2-110,28,[Math.PI/2,0,0],piv)}
if(L.isAM){box(90,90,6,M.yel,dw-110,dh/2-140,23,piv);cyl(30,24,M.dark,dw-110,dh/2-140,32,[Math.PI/2,0,0],piv);box(12,80,14,M.red,dw-110,dh/2-140,48,piv);
cyl(36,8,M.yel,dw-110,dh/2-320,24,[Math.PI/2,0,0],piv);cyl(24,40,M.red,dw-110,dh/2-320,44,[Math.PI/2,0,0],piv);
[[M.lampW||M.white,-170],[M.red,-110],[M.blue,-50]].forEach(([m,dx])=>cyl(12,16,m,dw+dx,dh/2-440,28,[Math.PI/2,0,0],piv))}
if(th.need==='fan'){const s=th.fan<=105?150:th.fan<=300?204:255;box(s,s,24,M.duct,dw/2,-dh/2+60+s/2,30,piv);for(let k2=1;k2<6;k2++)box(s-16,5,4,M.dark2,dw/2,-dh/2+60+k2*s/6,43,piv)}
if(th.need==='clim'){const cw2=Math.min(300,dw*0.45),ch=Math.min(700,dh*0.4);box(cw2,ch,160,M.dark2,dw/2,-dh/2+80+ch/2,100,piv)}}
doors.push(piv)}
if(L.th.need==='fan'){const s=L.th.fan<=105?150:L.th.fan<=300?204:255;box(s,40,Math.min(D*0.6,s),M.duct,-W/2+E.cw/2,plinth+H+20,D/2);for(let k2=1;k2<4;k2++)box(s-12,4,Math.min(D*0.6,s)+2,M.dark2,-W/2+E.cw/2,plinth+H+8+k2*8,D/2)}
/* tresse de porte : souple, de la paroi à la charnière */
{const pe=R.it.find(it=>it.k==='pebar');if(pe){const yb=Y(pe.y+pe.h/2);const crv=new THREE.CatmullRomCurve3([new THREE.Vector3(-W/2+t+4,yb,Pz+60),new THREE.Vector3(-W/2+t+12,yb+40,D-40),new THREE.Vector3(-W/2+20,yb+10,D+6)]);const tg=new THREE.TubeGeometry(crv,24,4,8,false);disp.push(tg);const tb=new THREE.Mesh(tg,M.gy);tb.userData.key='pe';pick.push(tb);scene.add(tb)}}
/* caméra */
const rad=Math.sqrt(W*W+H*H+D*D)/2,fov=cam.fov*Math.PI/180;let dist=rad/Math.sin(fov/2)*1.05;
const views={iso:[0.62,0.32,1],front:[0,0.04,1],side:[1,0.2,0.35]};
function setView(v,inst){const dir=new THREE.Vector3(...(views[v]||views.iso)).normalize();const tgt=new THREE.Vector3(0,plinth+H/2,D/2);anim.cam={from:cam.position.clone(),to:tgt.clone().add(dir.multiplyScalar(dist*(cam.aspect<0.8?1.35:1))),t:inst?1:0}}
/* animation */
const anim={door:0,doorTo:o.door==='closed'?0:1,cam:null};anim.door=anim.doorTo;
let raf=0,alive=true;const clock=new THREE.Clock();
function frame(){if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(0.05,clock.getDelta());
if(Math.abs(anim.door-anim.doorTo)>0.001){anim.door+=(anim.doorTo-anim.door)*Math.min(1,dt*5)}doors.forEach(dd=>dd.rotation.y=-anim.door*1.83);
if(anim.cam){anim.cam.t=Math.min(1,anim.cam.t+dt*2.2);const e=1-Math.pow(1-anim.cam.t,3);cam.position.lerpVectors(anim.cam.from,anim.cam.to,e);if(anim.cam.t>=1)anim.cam=null}
ctl.update();renderer.render(scene,cam)}
setView('iso',true);cam.position.copy(anim.cam.to);anim.cam=null;frame();
/* sélection */
let selBox=null;const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let down=null;
function select(key){if(selBox){scene.remove(selBox);selBox.geometry.dispose();selBox=null}const ms2=key?(byKey.get(key)||[]):[];if(!ms2.length)return;const bb=new THREE.Box3();ms2.forEach(m=>bb.expandByObject(m));const sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
const g=new THREE.BoxGeometry(sz.x+10,sz.y+10,sz.z+10);selBox=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1f6feb,transparent:true,opacity:0.22,depthWrite:false}));disp.push(selBox.material);selBox.position.copy(c);scene.add(selBox)}
renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pt,cam);const hit=ray.intersectObjects(pick,false)[0];if(hit&&o.onPick)o.onPick(hit.object.userData.key);else if(!hit&&o.onPick)o.onPick(null)});
const ro=new ResizeObserver(()=>{const w2=Math.max(300,el.clientWidth),h2=Math.round(Math.min(window.innerHeight*0.78,Math.max(380,w2*1.05)));renderer.setSize(w2,h2);cam.aspect=w2/h2;cam.updateProjectionMatrix()});ro.observe(el);
if(o.sel)select(o.sel);
return{door(open){anim.doorTo=open?1:0},isOpen:()=>anim.doorTo>0.5,view:v=>setView(v),select,labels(on){labels.forEach(l=>l.visible=on)},
snapshot:()=>{renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')},
dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();scene.traverse(x=>{if(x.isMesh&&x.geometry&&x.geometry!==G&&x.geometry!==CY)x.geometry.dispose()});disp.forEach(x=>{try{x.dispose()}catch(e){}});renderer.dispose();renderer.domElement.remove()}}}
return{mount}})();
