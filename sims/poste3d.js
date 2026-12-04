/* Atelier BT — vue 3D du poste de livraison (Three.js chargé à la demande)
   Câbles HTA unipolaires en trèfle, caniveau ouvert, connecteurs séparables, câbles BT par phase, terres,
   cellules ouvrables (tous les types du catalogue), un ou deux transformateurs, chemin du courant animé,
   mise en évidence des 12 étapes du cours « Câblage HTA », et mini-3D d'une cellule seule (catalogue). */
window.PST3D=(function(){
'use strict';
let T=null,OC=null;
async function lib(){if(!T){T=await import('../libs/three.module.min.js');OC=(await import('../libs/OrbitControls.js')).OrbitControls}return T}
function label(THREE,txt,fg,bg){const c=document.createElement('canvas'),fs=56,g=c.getContext('2d');g.font='700 '+fs+'px Barlow, Arial, sans-serif';c.width=Math.max(64,Math.ceil(g.measureText(txt).width)+28);c.height=fs+22;g.font='700 '+fs+'px Barlow, Arial, sans-serif';if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=fg||'#111';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,c.height/2+2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{t,ar:c.width/c.height}}
function stripes(THREE,a,b){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,64,64);g.fillStyle=b;for(let i=-64;i<128;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+16,0);g.lineTo(i+80,64);g.lineTo(i+64,64);g.closePath();g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function dashTex(THREE,col){const c=document.createElement('canvas');c.width=128;c.height=8;const g=c.getContext('2d');g.clearRect(0,0,128,8);const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.5,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,8);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function checker(THREE){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle='#9aa1a8';g.fillRect(0,0,64,64);g.strokeStyle='#c3c8cd';g.lineWidth=5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*16+8,y=j*16+8,a=(i+j)%2?1:-1;g.beginPath();g.moveTo(x-5,y-5*a);g.lineTo(x+5,y+5*a);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);t.colorSpace=THREE.SRGBColorSpace;return t}
const nf=(x,d)=>x.toLocaleString('fr-FR',{maximumFractionDigits:d==null?1:d});
const CABLE=['IM','IMC','QM','PM','NSM','GAM','GAM2'];
/* ---------- boîte à outils : matériaux, primitives ---------- */
function kit(THREE,scene,o){o=o||{};const disp=[],pick=[],tagged=[],fronts=[];const site=!!o.site,op=site&&o.op!=null?o.op:1;
const ms=(c,x)=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.65,metalness:0.05},x||{}));disp.push(m);return m},tr=(c,a,x)=>ms(c,Object.assign({transparent:true,opacity:a,depthWrite:false},x||{}));
const gyT=stripes(THREE,'#2e9e44','#f2c500'),ckT=checker(THREE);disp.push(gyT,ckT);const pref=o.pref!==false;
const Mt={floor:ms(0xb9bcbf,{roughness:0.9}),wall:ms(pref?0xd8d4cc:0xe9e7e2,op<1?{roughness:0.95,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}:{roughness:0.95}),door:ms(0x8f979e,{roughness:0.5,metalness:0.35}),roof:ms(pref?0xbdb7ab:0xd9d6cf,op<1?{roughness:0.95,transparent:true,opacity:Math.min(0.5,op*0.35),depthWrite:false,side:THREE.DoubleSide}:{roughness:0.95}),
conc:ms(0x8d9093,{roughness:0.95}),plate:tr(0xffffff,0.28,{map:ckT,roughness:0.6,metalness:0.4}),cell:ms(0xe6e8ea,{roughness:0.5}),cellf:ms(0xd3d7db,{roughness:0.5}),glass:tr(0xcfe3f5,0.12,{roughness:0.1}),dark:ms(0x2b2f34),
tank:ms(0x7d8a80,{roughness:0.55,metalness:0.2}),fin:ms(0x6e7a71,{roughness:0.55,metalness:0.2}),bush:ms(0xf2f0ea,{roughness:0.3}),bac:ms(0x3a3f45,{roughness:0.8}),coil:ms(0xb8643c,{roughness:0.5,metalness:0.3}),coilB:ms(0x5f7fae,{roughness:0.5}),core:ms(0x6b737b,{roughness:0.5,metalness:0.4}),
cabH:ms(0x8b1e1e,{roughness:0.55}),cabB:ms(0x1c1e21,{roughness:0.7}),cabN:ms(0x2f6fd0,{roughness:0.6}),conn:ms(0x3d434a,{roughness:0.45}),term:ms(0x4a4f56,{roughness:0.4}),four:tr(0xd35400,0.45),cu:ms(0xc8792f,{roughness:0.35,metalness:0.6}),
gy:ms(0xffffff,{map:gyT}),grille:ms(0x444a51,{transparent:true,opacity:0.35,depthWrite:false}),vent:ms(0x5d646c),bt:ms(0xd7d9db,{roughness:0.5}),lamp:ms(0xf5d061,{emissive:0x8a6b10,emissiveIntensity:0.5}),swh:tr(0x9fb4cc,0.55,{roughness:0.3}),fuse:ms(0xe9e2cf,{roughness:0.5}),red:ms(0xc0392b),led:ms(0x3fcf80,{emissive:0x2a8c55,emissiveIntensity:0.6}),line:ms(0x1d2024),yel:ms(0xf2c500),tray:ms(0x9aa1a8,{roughness:0.5,metalness:0.5}),vt:ms(0x3a3f45,{roughness:0.5}),mot:ms(0x5f6b73,{roughness:0.5,metalness:0.3})};
const G=new THREE.BoxGeometry(1,1,1),CY=new THREE.CylinderGeometry(1,1,1,24),CO=new THREE.CylinderGeometry(0.55,1,1,24),TO=new THREE.TorusGeometry(1,0.22,10,28);disp.push(G,CY,CO,TO);
const tag=(m,k)=>{if(k){m.userData.k=k;tagged.push(m)}return m};
const box=(w,h,d,m,x,y,z,key,k)=>{const b=new THREE.Mesh(G,m);b.scale.set(Math.max(1,w),Math.max(1,h),Math.max(1,d));b.position.set(x,y,z);b.castShadow=!m.transparent;b.receiveShadow=true;scene.add(b);if(key){b.userData.key=key;pick.push(b)}return tag(b,k)};
const cyl=(r,len,m,x,y,z,rot,key,k,geo)=>{const c=new THREE.Mesh(geo||CY,m);c.scale.set(r,len,r);c.position.set(x,y,z);if(rot)c.rotation.set(rot[0],rot[1],rot[2]);c.castShadow=!m.transparent;scene.add(c);if(key){c.userData.key=key;pick.push(c)}return tag(c,k)};
const lbl=(txt,w0,x,y,z,fg,bg,face)=>{if(site&&!(o.keepLbl||[]).some(k=>txt.indexOf(k)===0))return null;const w=w0*1.6;const l=label(THREE,txt,fg,bg);disp.push(l.t);const mat=new THREE.MeshBasicMaterial({map:l.t,transparent:!bg,depthWrite:false});disp.push(mat);const g=new THREE.PlaneGeometry(w,w/l.ar);disp.push(g);const p=new THREE.Mesh(g,mat);p.position.set(x,y,z);if(face)p.rotation.y=face;scene.add(p);return p};
const V=p=>new THREE.Vector3(p[0],p[1],p[2]);
const tube=(pts,r,m,key,k,tension)=>{const cv=new THREE.CatmullRomCurve3(pts.map(V),false,'catmullrom',tension==null?0.08:tension);const g=new THREE.TubeGeometry(cv,Math.max(24,pts.length*16),r,10,false);disp.push(g);const t=new THREE.Mesh(g,m);t.castShadow=true;scene.add(t);if(key){t.userData.key=key;pick.push(t)}return tag(t,k)};
function bundle(pts,n,r,sep,mats,key,k){const P=pts.map(V),out=[],offs=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];const t=b.clone().sub(a).normalize();const up=Math.abs(t.y)>0.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);const n1=new THREE.Vector3().crossVectors(t,up).normalize(),n2=new THREE.Vector3().crossVectors(t,n1).normalize();offs.push([n1,n2])}
 for(let j=0;j<n;j++){const ang=n===1?0:(j/n)*Math.PI*2+Math.PI/2,rr=n===1?0:sep;const q=P.map((p,i)=>p.clone().add(offs[i][0].clone().multiplyScalar(Math.cos(ang)*rr)).add(offs[i][1].clone().multiplyScalar(Math.sin(ang)*rr)));out.push(tube(q.map(v=>[v.x,v.y,v.z]),r,Array.isArray(mats)?mats[j%mats.length]:mats,key,k))}return out}
return{THREE,scene,disp,pick,tagged,fronts,Mt,G,CY,CO,TO,tag,box,cyl,lbl,tube,bundle,site}}
/* ---------- une cellule (coque, face avant ouvrable, intérieur selon le type) ; x0 = bord gauche ---------- */
function cell3d(K,c,x0,o){o=o||{};const {box,cyl,tube,Mt,CO,TO,lbl,fronts}=K;const w=c.w,x=x0+w/2,key='cell:'+c.id,k=c.ty==='IM'||c.ty==='NSM'?'im':/^PT/.test(c.id)?'pt':'jdb',ke=c.ty==='IM'||c.ty==='NSM'?'ext':k,ty=c.ty;
const cable=o.cable!=null?o.cable:CABLE.indexOf(ty)>=0;
box(w-6,1600,12,Mt.cell,x,800,56,key);box(10,1600,940,Mt.cell,x0+5,800,520,key);box(10,1600,940,Mt.cell,x0+w-5,800,520,key);box(w-6,12,940,Mt.cell,x,1594,520,key);box(w-6,10,940,Mt.dark,x,5,520,key);
fronts.push(box(w-40,560,8,Mt.cellf,x,1250,994,key),box(w-40,760,8,Mt.cellf,x,480,994,key));box(w-6,120,60,Mt.cell,x,1660,920,key);
box(w*0.5,6,4,Mt.line,x,1250,1000);box(6,300,4,Mt.line,x,1300,1000);if(['CM','CM2','TM','GBC'].indexOf(ty)<0)for(let i=0;i<3;i++)cyl(9,10,Mt.lamp,x-24+i*24,1450,1000,[Math.PI/2,0,0]);cyl(16,14,Mt.dark,x-w*0.18,1150,1000,[Math.PI/2,0,0]);cyl(16,14,Mt.dark,x+w*0.18,1150,1000,[Math.PI/2,0,0]);
const relay=(txt,col)=>{box(200,110,10,Mt.dark,x,1735,1000);lbl(txt,Math.min(110,w*0.35),x,1735,1006,col||'#ffd27a')};
if(ty==='DM1'||ty==='DM2')relay(o.relay||'51/51N');if(ty==='GBC'){box(200,110,10,Mt.dark,x,1735,1000);box(170,90,4,Mt.led,x,1735,1006)}if(ty==='NSM')relay('ATS','#7CFFB0');if(ty==='CM'&&o.relay)relay(o.relay);
const grp=ty==='NSM'?[[x-w*0.25,Math.min(60,w*0.11)],[x+w*0.25,Math.min(60,w*0.11)]]:[[x,Math.min(110,w*0.26)]],out={cx:x,groups:[]};
grp.forEach(([gx,kk])=>{const ph=[gx-kk,gx,gx+kk];out.groups.push(gx);
 const riser=(y0,y1)=>ph.forEach(p=>cyl(16,y1-y0,Mt.cu,p,(y0+y1)/2,560,null,null,k));
 if(ty==='GBC'){ph.forEach(p=>{cyl(60,30,Mt.dark,p,1050,650,null,null,'jdb',TO);cyl(14,700,Mt.cu,p,1100,650,null,null,'jdb')});cyl(70,160,Mt.vt,x-60,600,650,null,null,'jdb');cyl(70,160,Mt.vt,x+60,600,650,null,null,'jdb');return}
 if(ty==='DM1'||ty==='DM2'){riser(900,1450);ph.forEach(p=>{cyl(45,300,Mt.dark,p,720,680,null,null,k);cyl(50,26,Mt.dark,p,520,700,null,null,k,TO)});if(ty==='DM2')ph.forEach(p=>{cyl(12,220,Mt.dark,p,1180,640,[0,0,0.35],null,k);cyl(12,180,Mt.dark,p,360,700,[0,0,0.35],null,k)});
  if(!cable)box(w*0.6,20,60,Mt.cu,x0+w*0.7,470,700,null,k)}
 else if(ty==='SM'){riser(1250,1450);ph.forEach(p=>cyl(14,260,Mt.dark,p,1110,640,[0,0,0.6],null,k));riser(500,980)}
 else if(ty==='GAM'||ty==='GAM2'){riser(520,1450)}
 else{const sw=ty==='NSM'?2*kk+90:w-60;box(sw,330,420,Mt.swh,gx,1080,620,null,k);ph.forEach(p=>{cyl(16,420,Mt.cu,p,1280,560,null,null,k);cyl(14,240,Mt.dark,p,1060,640,[0,0,0.5],null,k)});
  if(ty==='NSM')box(110,110,110,Mt.mot,gx,1300,900,null,k);
  if(ty==='QM'||ty==='PM')ph.forEach(p=>{cyl(30,380,Mt.fuse,p,700,700,null,null,k);cyl(31,40,Mt.core,p,525,700,null,null,k);cyl(31,40,Mt.core,p,875,700,null,null,k);if(ty==='QM')cyl(8,30,Mt.red,p,495,700,null,null,k)});
  if(ty==='IMC')ph.forEach(p=>cyl(50,26,Mt.dark,p,620,700,null,null,k,TO));
  if(ty==='CM'||ty==='CM2')ph.forEach(p=>{cyl(22,200,Mt.fuse,p,820,700,null,null,k);cyl(55,180,Mt.vt,p,560,700,null,null,k);if(ty==='CM2')cyl(40,120,Mt.vt,p,360,700,null,null,k)});
  if(ty==='TM'){ph.forEach(p=>cyl(22,200,Mt.fuse,p,820,700,null,null,k));box(w*0.6,320,320,Mt.vt,x,500,700,null,k)}}
 if(cable){ph.forEach(p=>{cyl(22,40,Mt.core,p,500,700,null,null,ke);cyl(36,120,Mt.term,p,420,700,[Math.PI,0,0],null,ke,CO);tube([[p+10,360,710],[p+50,300,760],[x0+w-30,160,900]],7,Mt.gy,null,'pe')});box(2*kk+70,30,90,Mt.core,gx,230,700,null,k==='jdb'?'jdb':k)}});
if(cable)box(80,30,40,Mt.gy,x0+w-40,150,920,null,'pe');
lbl(c.id,Math.min(220,w*0.6),x,1560,1001,'#111','#ffffff');return out}
/* ---------- un transformateur ---------- */
function trafo3d(K,Tr,trx,trz,id){const {box,cyl,tube,lbl,Mt}=K;const base=Tr.oil?150:0,th=Tr.dry?Tr.H:Tr.H*0.72,top=Tr.dry?Tr.H:base+th+60;
const bx=[0,1,2].map(i=>trx+Tr.L*0.28+i*Tr.L*0.16),bz=trz+Tr.l*0.74,lx=[0,1,2,3].map(i=>trx+Tr.L*0.24+i*Tr.L*0.17),lz=trz+Tr.l*0.28;
if(Tr.oil)box(Tr.L+200,150,Tr.l+200,Mt.bac,trx+Tr.L/2,75,trz+Tr.l/2,'tr','trw');
if(!Tr.dry){box(Tr.L*0.78,th,Tr.l*0.62,Mt.tank,trx+Tr.L/2,base+th/2,trz+Tr.l/2,'tr','trw');box(Tr.L*0.84,60,Tr.l*0.7,Mt.tank,trx+Tr.L/2,base+th+30,trz+Tr.l/2,'tr','trw');
 const nfin=Math.max(6,Math.round(Tr.L/110));for(let i=0;i<nfin;i++){const x=trx+Tr.L*0.12+i*(Tr.L*0.76)/(nfin-1);box(18,th*0.86,Tr.l*0.18,Mt.fin,x,base+th*0.48,trz+Tr.l*0.1,'tr','trw');box(18,th*0.86,Tr.l*0.18,Mt.fin,x,base+th*0.48,trz+Tr.l*0.9,'tr','trw')}
 for(let i=0;i<3;i++){const x=trx+Tr.L*(0.25+i*0.25);cyl(Tr.l*0.06,th*0.8,Mt.core,x,base+th*0.5,trz+Tr.l/2,null,null,'trw');cyl(Tr.l*0.11,th*0.6,Mt.coilB,x,base+th*0.5,trz+Tr.l/2,null,null,'trw');cyl(Tr.l*0.16,th*0.66,Mt.coil,x,base+th*0.5,trz+Tr.l/2,null,null,'trw')}
 box(Tr.L*0.7,th*0.08,Tr.l*0.16,Mt.core,trx+Tr.L/2,base+th*0.88,trz+Tr.l/2,null,'trw');box(Tr.L*0.7,th*0.08,Tr.l*0.16,Mt.core,trx+Tr.L/2,base+th*0.12,trz+Tr.l/2,null,'trw');
 bx.forEach(x=>{cyl(32,90,Mt.bush,x,top+45,bz,null,'tr','trh');cyl(40,200,Mt.conn,x,top+160,bz,null,'cabh','trh');cyl(40,190,Mt.conn,x+95,top+230,bz,[0,0,Math.PI/2],'cabh','trh');cyl(22,30,Mt.dark,x,top+275,bz,null,null,'trh');tube([[x-20,top+120,bz+40],[x-50,top+60,bz+70],[x-60,top+10,bz+80]],7,Mt.gy,null,'pe')});
 lx.forEach(x=>{cyl(26,150,Mt.bush,x,top+75,lz,null,'tr','trb');box(90,16,60,Mt.cu,x,top+158,lz,null,'trb')});
 box(140,120,100,Mt.dark,trx+Tr.L*0.9,top+60,trz+Tr.l*0.5,'tr','trw');lbl('DGPT2',130,trx+Tr.L*0.9,top+60,trz+Tr.l*0.5+52,'#fff');
 for(let i=0;i<4;i++)cyl(40,30,Mt.dark,trx+Tr.L*(i<2?0.2:0.8),base+20,trz+Tr.l*(i%2?0.2:0.8),[Math.PI/2,0,0])}
else{box(Tr.L,80,Tr.l,Mt.dark,trx+Tr.L/2,40,trz+Tr.l/2,'tr','trw');box(Tr.L,80,Tr.l*0.4,Mt.dark,trx+Tr.L/2,Tr.H-40,trz+Tr.l/2,'tr','trw');for(let i=0;i<3;i++){cyl(Tr.l*0.17,Tr.H*0.72,Mt.coil,trx+Tr.L*(0.2+i*0.3),Tr.H*0.47,trz+Tr.l/2,null,'tr','trw')}box(Tr.L+100,Tr.H+60,6,Mt.grille,trx+Tr.L/2,(Tr.H+60)/2,trz+Tr.l+60);
 bx.forEach(x=>{cyl(30,80,Mt.bush,x,top+40,bz,null,'tr','trh');cyl(36,160,Mt.conn,x,top+150,bz,null,'cabh','trh');cyl(36,190,Mt.conn,x+95,top+210,bz,[0,0,Math.PI/2],'cabh','trh')});lx.forEach(x=>{cyl(24,120,Mt.bush,x,top+60,lz,null,'tr','trb');box(80,14,50,Mt.cu,x,top+126,lz,null,'trb')})}
return{bx,bz,lx,lz,top,base,th}}
function make(THREE,M,scene,o){o=o||{};const rm=M.room,Tr=M.tr,L=rm.L,W=rm.W,H=rm.H;const K=kit(THREE,scene,Object.assign({pref:M.S.type==='pref'},o));const {box,cyl,lbl,tube,bundle,Mt,disp,pick,site}=K;
/* ---------- cellules ---------- */
const cellX=c=>{let x=M.cx0;for(const k of M.cells){if(k===c)break;x+=k.w}return x};const CI={};
M.cells.forEach(c=>{const isPT=/^PT/.test(c.id);CI[c.id]=cell3d(K,c,cellX(c),{cable:CABLE.indexOf(c.ty)>=0||isPT,relay:c.ty==='DM1'?(c.id==='DM1'||(M.nT===1&&M.cBT)?M.relG:'51'):c.ty==='CM'?'PWH':null})});
const pt=M.cells.find(c=>c.id==='PT')||M.cells[M.cells.length-1],ptx=CI[pt.id].cx,pt2=M.cells.find(c=>c.id==='PT2');
const arrX=[];M.cells.forEach(c=>{if(c.ty==='IM'||c.ty==='NSM')CI[c.id].groups.forEach(g=>arrX.push(g))});
const by=1450,bzB=330;[-60,0,60].forEach(d=>cyl(14,M.cw-40,Mt.cu,M.cx0+M.cw/2,by+d,bzB,[0,0,Math.PI/2],null,'jdb'));lbl('Cellules HTA',700,M.cx0+M.cw/2,1950,520,'#111','#ffffff');
/* ---------- transformateurs ---------- */
const TI=M.trs.map((T2,k)=>{const trx=M.tzxs[k]+450,tz=M.tzs[k];box(tz.w,2000,6,Mt.grille,M.tzxs[k]+tz.w/2,1000,tz.d,null,'pe');box(40,2000,40,Mt.dark,M.tzxs[k],1000,tz.d);box(40,2000,40,Mt.dark,M.tzxs[k]+tz.w,1000,tz.d);
 const r=trafo3d(K,T2,trx,150,T2.id);lbl(T2.id+' '+T2.Sn+' kVA',500,trx+T2.L/2,Math.min(H-200,r.top+760),-40,'#111','#ffffff');return Object.assign(r,{trx,rx:trx+T2.L+170})});
const t1=TI[0],trx=t1.trx,trz=150,top=t1.top,base=t1.base,th=t1.th,bx=t1.bx,bz=t1.bz,lx=t1.lx,lz=t1.lz,rx=t1.rx,cy0=-420;
/* ---------- local, caniveau ouvert ---------- */
const ax0=arrX.length?Math.min(...arrX)-120:M.cx0,ax1=arrX.length?Math.max(...arrX)+120:M.cx0+300;
const holes=[[M.cx0-60,M.cx0+M.cw+60,260,760],[Math.min(rx-140,M.cx0-60),M.cx0-60,360,640],[ax0,ax1,760,W]];
const fx=[-200,L+200],fz=[-200,W+200];holes.forEach(h=>{fx.push(h[0],h[1]);fz.push(h[2],h[3])});const xs=[...new Set(fx.map(v=>Math.max(-200,Math.min(L+200,v))))].sort((a,b)=>a-b),zs=[...new Set(fz.map(v=>Math.max(-200,Math.min(W+200,v))))].sort((a,b)=>a-b);
for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const cx=(xs[i]+xs[i+1])/2,cz=(zs[j]+zs[j+1])/2;if(holes.some(h=>cx>h[0]&&cx<h[1]&&cz>h[2]&&cz<h[3]))continue;box(xs[i+1]-xs[i],40,zs[j+1]-zs[j],Mt.floor,cx,-20,cz)}
holes.forEach(h=>{const w=h[1]-h[0],d=h[3]-h[2],cx=(h[0]+h[1])/2,cz=(h[2]+h[3])/2;box(w,30,d,Mt.conc,cx,-615,cz,null,'cpt');box(w,8,d,Mt.plate,cx,-4,cz,null,'cpt')});
holes.forEach((h,i)=>{const w=h[1]-h[0],d=h[3]-h[2],cx=(h[0]+h[1])/2,cz=(h[2]+h[3])/2;if(i!==2)box(w,600,30,Mt.conc,cx,-300,h[2]-15);if(i===0||i===1)box(w,600,30,Mt.conc,cx,-300,h[3]+15);if(i===0)box(30,600,d,Mt.conc,h[1]+15,-300,cz);if(i===1)box(30,600,d,Mt.conc,h[0]-15,-300,cz);if(i===2){box(30,600,d,Mt.conc,h[0]-15,-300,cz);box(30,600,d,Mt.conc,h[1]+15,-300,cz)}});
box(L+400,H,200,Mt.wall,L/2,H/2,-100);box(200,H,W+200,Mt.wall,-100,H/2,W/2);box(200,H,W+200,Mt.wall,L+100,H/2,W/2);
if(!site)box(L+400,500,200,Mt.wall,L/2,250,W+100);
else{box(L+400,H,200,Mt.wall,L/2,H/2,W+100);box(L+700,160,W+700,Mt.roof,L/2,H+80,W/2);const dz=W+205,dr=(x0,w,k)=>{box(w,2150,10,Mt.door,x0+w/2,1075,dz,k);box(26,120,30,Mt.dark,x0+w-90,1050,dz+15);box(190,170,4,Mt.yel,x0+w/2,1600,dz+7);box(70,100,4,Mt.dark,x0+w/2,1590,dz+10);const nl=k==='door-tr'?12:4,y0=k==='door-tr'?250:200;for(let i=0;i<nl;i++){box(w*0.62,22,16,Mt.dark,x0+w/2,y0+i*(k==='door-tr'?95:60),dz+10)}};dr(Math.max(100,M.cx0-50),Math.min(1400,M.cw+100),'door-hta');M.tzs.forEach((tz,k)=>dr(M.tzxs[k]+tz.w/2-Math.min(700,tz.w/2),Math.min(1400,tz.w),'door-tr'));dr(M.btx-50,Math.min(1000,M.bt.W+100),'door-bt');box(L+1000,120,W+1000,Mt.floor,L/2,-60,W/2)}
lbl((M.S.type==='pref'?'Poste préfabriqué ':'Local ')+(rm.ext?nf(rm.ext.L/1000,0)+' × '+nf(rm.ext.W/1000,1)+' m':nf(L/1000,1)+' × '+nf(W/1000,1)+' m'),900,L/2,H+260,-90,'#111','#ffffff');
/* ---------- câbles HTA ---------- */
const sep=46,rc=26;
arrX.forEach(x=>{bundle([[x,360,700],[x,120,700],[x,cy0+60,700],[x,cy0,760],[x,cy0,W-60],[x,cy0,W+300],[x,cy0-200,W+1400]],3,rc,sep,Mt.cabH,'cabim','res');tube([[x,cy0,W-160],[x,cy0,W+300],[x,cy0-170,W+1300]],78,Mt.four,null,'res')});
const zr=TI.length>1?[420,580]:[500];const toTr=(cx,ti,k)=>{bundle([[cx,360,700],[cx,120,700],[cx,cy0+60,700],[cx,cy0,640],[cx-200,cy0,zr[k]],[M.cx0-120,cy0,zr[k]],[ti.rx,cy0,zr[k]],[ti.rx,0,500],[ti.rx,ti.top+80,ti.bz+80],[ti.rx-20,ti.top+230,ti.bz]],3,rc,sep,Mt.cabH,'cabh',k?null:'cpt');ti.bx.forEach((x,i)=>tube([[x+190,ti.top+230,ti.bz],[x+260+i*20,ti.top+232,ti.bz+(i-1)*30],[ti.rx-30,ti.top+240,ti.bz+(i-1)*36]],rc,Mt.cabH,'cabh',k?null:'cpt'))};
toTr(ptx,t1,0);if(pt2&&TI[1])toTr(CI[pt2.id].cx,TI[1],1);
/* ---------- BT : câbles par phase, chemin de câbles, tableau ---------- */
const bt=M.bt,yT=Math.min(H-220,Math.max(top+520,1850)),zT=260,xBT=M.btx+bt.W/2;
box(Math.abs(xBT-lx[0])+300,30,380,Mt.tray,(xBT+lx[0])/2,yT-70,zT,null,'trb');for(let x=Math.min(xBT,lx[0])-120;x<Math.max(xBT,lx[0])+150;x+=300)box(30,60,380,Mt.tray,x,yT-40,zT);
TI.forEach((ti,kT)=>{const xb=TI.length>1?M.btx+bt.W*(kT?0.72:0.28):xBT;ti.lx.forEach((x,i)=>{const m=i===0?Mt.cabN:Mt.cabB;for(let k=0;k<2;k++){const dz=(k-0.5)*60+kT*120-(TI.length>1?60:0),dx=(i-1.5)*70;tube([[x+(k-0.5)*36,ti.top+170,ti.lz],[x+(k-0.5)*36,yT-120,ti.lz-40],[x+(k-0.5)*36,yT-20,zT+dz+60],[x+dx*0.2+200,yT-20,zT+dz],[xb+dx-40,yT-20,zT+dz],[xb+dx-40,bt.H+120,Math.max(zT+dz,50+bt.D/2+dz-100)],[xb+dx-40,bt.H-80,50+bt.D/2+dz]],17,m,'cabb',kT?null:'trb')}})});
box(bt.W,bt.H,bt.D,Mt.bt,M.btx+bt.W/2,bt.H/2,50+bt.D/2,'bt','trb');box(16,bt.H*0.14,30,Mt.dark,M.btx+bt.W-60,bt.H/2,50+bt.D+10,null,'trb');lbl(bt.tgbt?'TGBT':'Tableau BT',Math.min(500,bt.W*0.8),M.btx+bt.W/2,bt.H-180,50+bt.D+6,'#111','#ffffff');
/* ---------- ventilation (par transformateur) ---------- */
const vw=M.gw*1000,h1=M.g1*1000,h2=M.g2*1000;TI.forEach(ti=>{const x=ti.trx;box(vw,h1,40,Mt.vent,x+vw/2,200+h1/2,-10,'vent');box(vw,h2,40,Mt.vent,x+vw/2,H-120-h2/2,-10,'vent');for(let i=0;i<Math.floor(h1/70);i++)box(vw-20,14,30,Mt.dark,x+vw/2,235+i*70,10);for(let i=0;i<Math.floor(h2/70);i++)box(vw-20,14,30,Mt.dark,x+vw/2,H-155-i*70,10)});
lbl('entrée d\'air basse',420,trx+vw/2,860,12,'#111','#ffffff');lbl('sortie d\'air haute',420,trx+vw/2,H-60,12,'#111','#ffffff');
/* ---------- terres ---------- */
const ex=M.cx0-300;box(500,50,20,Mt.gy,ex,350,15,'pe','pe');tube([[60,300,60],[L-60,300,60],[L-60,300,W-60],[60,300,W-60],[60,300,60]],8,Mt.gy,'pe','pe');
TI.forEach((ti,k)=>tube([[ex-k*60,350,30],[ti.trx+M.trs[k].L*0.2,300,trz+M.trs[k].l*0.5],[ti.trx+M.trs[k].L*0.2,ti.base+80,trz+M.trs[k].l*0.5]],8,Mt.gy,'pe','pe'));tube([[ex+240,350,30],[M.btx+40,300,60],[M.btx+40,120,60]],8,Mt.gy,'pe','pe');
let cx=M.cx0;M.cells.forEach(c=>{tube([[ex+200,340,30],[cx+c.w-30,260,60],[cx+c.w-30,150,70]],7,Mt.gy,null,'pe');cx+=c.w});
box(60,40,40,Mt.gy,ex-280,350,30,null,'pe');tube([[ex-280,330,30],[ex-280,-200,30],[ex-280,-700,30]],8,Mt.gy,null,'pe');
/* ---------- chemin du courant (animé) ---------- */
const fT=[dashTex(THREE,'rgba(255,140,0,1)'),dashTex(THREE,'rgba(40,160,255,1)')];disp.push(...fT);const ms=(c,x)=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:c},x));disp.push(m);return m};const fM=[ms(0xffffff,{map:fT[0],transparent:true,depthWrite:false,emissive:0xff7a00,emissiveIntensity:0.8,emissiveMap:fT[0]}),ms(0xffffff,{map:fT[1],transparent:true,depthWrite:false,emissive:0x1f9bff,emissiveIntensity:0.8,emissiveMap:fT[1]})];
const im1x=arrX.length?arrX[0]:ptx;const flowH=[[im1x,cy0-200,W+1400],[im1x,cy0,W+300],[im1x,cy0,760],[im1x,cy0+60,700],[im1x,120,700],[im1x,500,700],[im1x,1080,640],[im1x,by,bzB],[ptx,by,bzB],[ptx,1080,640],[ptx,700,700],[ptx,420,700],[ptx,120,700],[ptx,cy0+60,700],[ptx,cy0,640],[ptx-200,cy0,zr[0]],[rx,cy0,zr[0]],[rx,0,500],[rx,top+80,bz+80],[rx-20,top+240,bz],[bx[1]+190,top+230,bz],[bx[1],top+160,bz],[bx[1],top,bz],[trx+Tr.L/2,base+th*0.5,trz+Tr.l/2]];
const xb1=TI.length>1?M.btx+bt.W*0.28:xBT,flowB=[[trx+Tr.L/2,base+th*0.5,trz+Tr.l/2],[lx[2],top+170,lz],[lx[2],yT-120,lz-40],[lx[2],yT+20,zT+60],[lx[2]+200,yT+20,zT],[xb1,yT+20,zT],[xb1,bt.H+120,50+bt.D/2],[xb1,bt.H-80,50+bt.D/2]];
const flows=[tube(flowH,40,fM[0],null,null,0.02),tube(flowB,34,fM[1],null,null,0.02)];flows.forEach(f=>{f.visible=false;f.castShadow=false});fT.forEach((t,i)=>t.repeat.set(i?10:26,1));
/* ---------- repères des étapes ---------- */
const im1=im1x,FOC={1:[[im1,cy0,W+500],[0.6,0.35,1],4200],2:[[im1,cy0+200,820],[0.55,0.45,1],3000],3:[[im1,420,720],[0.15,0.15,1],1500],4:[[im1,700,700],[0.25,0.2,1],2500],5:[[M.cx0+M.cw/2,1300,500],[0.1,0.2,1],3200],6:[[ptx,700,700],[0.25,0.2,1],2400],7:[[(ptx+rx)/2,cy0+200,500],[0.25,1,0.75],4200],8:[[bx[1],top+150,bz],[0.5,0.45,1],2100],9:[[trx+Tr.L/2,base+th/2,trz+Tr.l/2],[0.3,0.35,1],3000],10:[[(lx[1]+xBT)/2,yT-400,zT+300],[0.3,0.35,1],4600],11:[[L/2,300,W/2],[0.2,1,0.6],Math.max(L,W)*1.25],12:[[L/2,900,W/2],[0.35,0.55,1],null]};
const marks={};if(!site)Object.keys(FOC).forEach(n=>{if(+n>=11)return;const p=FOC[n][0];const m=lbl(String(n),70,p[0],p[1]+(+n<=2?300:+n===7?360:+n===3?190:330),p[2]+(+n<=2?0:260),'#ffffff','#e8590c');if(m){m.visible=false;marks[n]=m}});
const trTank=scene.children.filter(m=>m.userData.k==='trw'&&(m.material===Mt.tank||m.material===Mt.fin));
return{pick,disp,G:K.G,CY:K.CY,tagged:K.tagged,fronts:K.fronts,flows,fT,trTank,FOC,marks,Mt}}
async function mount(el,M,o){o=o||{};const THREE=await lib();const rm=M.room,L=rm.L,W=rm.W,H=rm.H;
const scene=new THREE.Scene(),wpx=Math.max(300,el.clientWidth||600),hpx=Math.round(Math.min(window.innerHeight*0.78,Math.max(340,wpx*0.72)));
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){throw new Error('WebGL indisponible sur cet appareil')}
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(wpx,hpx);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.style.width='100%';renderer.domElement.style.display='block';renderer.domElement.style.touchAction='none';el.appendChild(renderer.domElement);
const cam=new THREE.PerspectiveCamera(36,wpx/hpx,20,80000),ctl=new OC(cam,renderer.domElement);ctl.enableDamping=true;ctl.target.set(L/2,900,W/2);
scene.add(new THREE.HemisphereLight(0xffffff,0x8d939a,1.2));scene.add(new THREE.AmbientLight(0xffffff,0.35));const dl=new THREE.DirectionalLight(0xffffff,1.4);dl.position.set(L*0.7,H*2.2,W*3+2000);dl.castShadow=true;const sz=Math.max(L,W)*0.8+1500;Object.assign(dl.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:100,far:30000});dl.shadow.mapSize.set(2048,2048);dl.target.position.set(L/2,0,W/2);scene.add(dl,dl.target);
const mk=make(THREE,M,scene,o),pick=mk.pick,disp=mk.disp,G=mk.G,CY=mk.CY;
/* caméra */
const r=Math.sqrt(L*L+W*W+H*H)/2,dist=r/Math.sin(cam.fov*Math.PI/360)*1.0,views={iso:[0.35,0.55,1],front:[0,0.15,1],top:[0,1,0.05]};
const anim={cam:null};function fly(tg,dir,d,inst){const dv=new THREE.Vector3(...dir).normalize(),t=new THREE.Vector3(...tg);const k=cam.aspect<0.8?1.3:1;anim.cam={from:cam.position.clone(),to:t.clone().add(dv.multiplyScalar((d||dist*0.92)*k)),tf:ctl.target.clone(),tt:t,t:inst?1:0}}
function setView(v,inst){fly([L/2,900,W/2],views[v]||views.iso,dist*0.92,inst)}
setView('iso',true);cam.position.copy(anim.cam.to);anim.cam=null;
/* états pédagogiques */
const hlC=new Map();const hm=m=>{if(m.transparent)return m;let h=hlC.get(m.uuid);if(!h){h=m.clone();h.emissive=new THREE.Color(0xff7a1a);h.emissiveIntensity=0.42;hlC.set(m.uuid,h);disp.push(h)}return h};
let open=!!o.open,flow=!!o.flow,step=0;const tankClear=mk.Mt.tank.clone(),finClear=mk.Mt.fin.clone();[tankClear,finClear].forEach(m=>{m.transparent=true;m.opacity=0.18;m.depthWrite=false});disp.push(tankClear,finClear);
function apply(){const keys=step&&window.PCAB?window.PCAB.STEPS[step-1].k:[];const openNow=open||[3,4,5,6].indexOf(step)>=0;const clear=step===9;
 mk.tagged.forEach(m=>{if(m.userData.m0===undefined)m.userData.m0=m.material;let base0=m.userData.m0;if(clear&&(base0===mk.Mt.tank))base0=tankClear;if(clear&&base0===mk.Mt.fin)base0=finClear;m.material=step&&step<12&&keys.indexOf(m.userData.k)>=0?hm(base0):base0});
 mk.fronts.forEach(f=>{f.material=openNow?mk.Mt.glass:mk.Mt.cellf});mk.flows.forEach(f=>f.visible=flow);Object.keys(mk.marks).forEach(n=>{mk.marks[n].visible=+n===step})}
function setStep(n,inst){step=Math.max(0,Math.min(12,n|0));apply();const f=mk.FOC[step];if(step&&f)fly(f[0],f[1],f[2]||dist*0.92,inst);else if(!step)setView('iso',inst)}
let raf=0,alive=true;const clock=new THREE.Clock();(function frame(){if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(0.05,clock.getDelta());
 if(anim.cam){anim.cam.t=Math.min(1,anim.cam.t+dt*1.8);const e=1-Math.pow(1-anim.cam.t,3);cam.position.lerpVectors(anim.cam.from,anim.cam.to,e);ctl.target.lerpVectors(anim.cam.tf,anim.cam.tt,e);if(anim.cam.t>=1)anim.cam=null}
 if(flow)mk.fT.forEach(t=>{t.offset.x-=dt*0.9});ctl.update();renderer.render(scene,cam)})();
const ray=new THREE.Raycaster(),pt2=new THREE.Vector2();let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const rc=renderer.domElement.getBoundingClientRect();pt2.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(pt2,cam);const h=ray.intersectObjects(pick,false)[0];if(o.onPick)o.onPick(h?h.object.userData.key:null)});
const ro=new ResizeObserver(()=>{const w2=Math.max(300,el.clientWidth),h2=Math.round(Math.min(window.innerHeight*0.78,Math.max(340,w2*0.72)));renderer.setSize(w2,h2);cam.aspect=w2/h2;cam.updateProjectionMatrix()});ro.observe(el);
if(o.step)setStep(o.step,true);else apply();if(anim.cam&&o.step){cam.position.copy(anim.cam.to);ctl.target.copy(anim.cam.tt);anim.cam=null}
return{view:v=>{setView(v)},setStep,setOpen(b){open=!!b;apply()},setFlow(b){flow=!!b;apply()},state:()=>({step,open,flow}),dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();scene.traverse(x=>{if(x.isMesh&&x.geometry&&x.geometry!==G&&x.geometry!==CY)x.geometry.dispose()});disp.forEach(x=>{try{x.dispose()}catch(e){}});renderer.dispose();renderer.domElement.remove()}}}
/* ---------- mini 3D d'une cellule seule (catalogue) ---------- */
async function mountCell(el,ty,o){o=o||{};const THREE=await lib();const w0=((window.PST&&PST.CELL[ty])||{w:375}).w;
const scene=new THREE.Scene(),wpx=Math.max(220,el.clientWidth||300),hpx=Math.round(Math.max(260,wpx*0.9));
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){throw new Error('WebGL indisponible sur cet appareil')}
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(wpx,hpx);renderer.outputColorSpace=THREE.SRGBColorSpace;Object.assign(renderer.domElement.style,{width:'100%',display:'block',touchAction:'none'});el.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x8d939a,1.3));scene.add(new THREE.AmbientLight(0xffffff,0.4));const dl=new THREE.DirectionalLight(0xffffff,1.25);dl.position.set(1800,3200,4200);scene.add(dl);
const K=kit(THREE,scene,{});const r=cell3d(K,{id:ty,ty,w:w0},-w0/2,{cable:CABLE.indexOf(ty)>=0||ty==='DM1'||ty==='DM2',relay:ty==='DM1'||ty==='DM2'?'51/51N':ty==='CM'?'PWH':null});
[-60,0,60].forEach(d=>K.cyl(14,w0+260,K.Mt.cu,0,1450+d,330,[0,0,Math.PI/2]));K.lbl('barres HTA',260,w0/2+150,1640,330,'#8a4b12','#ffffff');
if(CABLE.indexOf(ty)>=0||ty==='DM1'||ty==='DM2')r.groups.forEach(gx=>{K.bundle([[gx,360,700],[gx,120,700],[gx,-160,700],[gx,-420,760]],3,24,42,K.Mt.cabH)});
K.box(w0+700,10,1500,K.Mt.plate,0,-5,540);
let open=o.open!==false;const setOpen=b=>{open=!!b;K.fronts.forEach(f=>{f.material=open?K.Mt.glass:K.Mt.cellf})};setOpen(open);
const cam=new THREE.PerspectiveCamera(34,wpx/hpx,10,60000),ctl=new OC(cam,renderer.domElement);ctl.enableDamping=true;ctl.target.set(0,820,540);const d=Math.max(3700,w0*5);cam.position.set(d*0.42,820+d*0.28,540+d*0.86);ctl.update();
let alive=true,raf=0;(function f(){if(!alive)return;raf=requestAnimationFrame(f);ctl.update();renderer.render(scene,cam)})();
const ro=new ResizeObserver(()=>{const w2=Math.max(220,el.clientWidth),h2=Math.round(Math.max(260,w2*0.9));renderer.setSize(w2,h2);cam.aspect=w2/h2;cam.updateProjectionMatrix()});ro.observe(el);
return{setOpen,state:()=>({open}),dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();scene.traverse(x=>{if(x.isMesh&&x.geometry&&x.geometry!==K.G&&x.geometry!==K.CY)x.geometry.dispose()});K.disp.forEach(x=>{try{x.dispose()}catch(e){}});renderer.dispose();renderer.domElement.remove()}}}
return{mount,make,mountCell}})();
