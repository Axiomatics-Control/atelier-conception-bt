/* Atelier BT — mise en enveloppe : implantation des appareils, terres, bilan thermique, IP et forme.
   Toutes les cotes sont en mm. Dimensions d'appareils : ordres de grandeur de catalogue, à confirmer avec le constructeur retenu. */
window.ARM=(function(){
'use strict';
const MD=18,K_TH=5.5,F_AIR=3.1,PEZ=70;
const nf=(x,d)=>{if(x==null||!isFinite(x))return '—';const a=Math.abs(x);if(d===undefined)d=a>=100?0:a>=10?1:a>=1?1:2;return x.toLocaleString('fr-FR',{maximumFractionDigits:d})};
const fS=s=>nf(s,s%1?1:0);
const up=(L,v)=>{for(const x of L)if(x>=v-1e-9)return x;return null};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- locaux, pose, formes ---------- */
const ENV={
local:{lab:'Local électrique réservé',ip:31,ik:7,why:'accès réservé au personnel averti, ni poussière ni projection d\'eau (AD1, AE1)'},
atelier:{lab:'Atelier',ip:54,ik:8,why:'poussières et projections d\'eau occasionnelles, chocs possibles (AD4, AE4, AG2)'},
poussieres:{lab:'Local poussiéreux',ip:65,ik:8,why:'poussières fines abondantes : bois, farine, ciment (AE5, AE6)'},
exterieur:{lab:'Extérieur',ip:55,ik:10,why:'pluie et jets d\'eau, soleil, chocs (AD5, AN2, AG3)'},
lavage:{lab:'Lavage au jet',ip:66,ik:8,why:'nettoyage au jet puissant (AD6) : inox conseillé'}};
const INST=[
['seul-libre','Seule, au milieu du local',(H,W,D)=>1.8*H*(W+D)+1.4*W*D,'1,8·H·(L+P) + 1,4·L·P'],
['seul-mur','Seule, contre un mur',(H,W,D)=>1.4*W*(H+D)+1.8*D*H,'1,4·L·(H+P) + 1,8·P·H'],
['bout-libre','En bout de rangée, dos libre',(H,W,D)=>1.4*D*(H+W)+1.8*W*H,'1,4·P·(H+L) + 1,8·L·H'],
['bout-mur','En bout de rangée, contre un mur',(H,W,D)=>1.4*H*(W+D)+1.4*W*D,'1,4·H·(L+P) + 1,4·L·P'],
['milieu-libre','Au milieu d\'une rangée, dos libre',(H,W,D)=>1.8*W*H+1.4*W*D+D*H,'1,8·L·H + 1,4·L·P + P·H'],
['milieu-mur','Au milieu d\'une rangée, contre un mur',(H,W,D)=>1.4*W*(H+D)+D*H,'1,4·L·(H+P) + P·H'],
['milieu-toit','Au milieu, contre un mur, dessus couvert',(H,W,D)=>1.4*W*H+0.7*W*D+D*H,'1,4·L·H + 0,7·L·P + P·H']];
const FORME={'1':'Forme 1 : aucune séparation intérieure. Simple et compact, mais toute intervention se fait tableau hors tension.',
'2a':'Forme 2a : le jeu de barres est séparé des unités fonctionnelles ; les bornes de raccordement restent dans le même volume que les barres.',
'2b':'Forme 2b : le jeu de barres est séparé des unités fonctionnelles et des bornes de raccordement. On raccorde un câble sans approcher les barres.',
'3a':'Forme 3a : en plus, chaque unité fonctionnelle est dans son propre compartiment ; bornes non séparées des barres.',
'3b':'Forme 3b : chaque unité fonctionnelle est séparée des autres, et les bornes sont séparées du jeu de barres.',
'4a':'Forme 4a : chaque unité fonctionnelle et ses bornes sont dans leur propre compartiment : on intervient sur un départ, les voisins restent sous tension.',
'4b':'Forme 4b : comme 4a, mais les bornes de chaque départ ont un compartiment à elles, séparé de l\'appareil.'};
const DEF=k=>({res:20,size:'auto',env:k==='tgbt'?'local':'atelier',Ta:k==='tgbt'?30:35,inst:'seul-mur',forme:k==='tgbt'?'2b':'1',spd:k==='tgbt'?1:0,Tmax:40});

/* ---------- enveloppes ---------- */
const ENC=[[400,300,200],[500,400,200],[600,400,250],[600,600,250],[700,500,250],[800,600,300],[1000,600,300],[1000,800,300],[1200,800,300],[1200,1000,300]].map(([H,W,D])=>({id:'c'+H+'x'+W,fam:'c',H,W,D,cells:1,cw:W,lab:'Coffret mural '+H+' × '+W+' × '+D}))
.concat([[1800,600,400],[1800,800,500],[2000,800,500],[2000,1000,600],[2000,1200,600]].map(([H,W,D])=>({id:'a'+H+'x'+W,fam:'a',H,W,D,cells:1,cw:W,lab:'Armoire au sol '+H+' × '+W+' × '+D})))
.concat([2,3,4,5,6].flatMap(n=>[800,1000].map(cw=>({id:'j'+n+'x'+cw,fam:'a',H:2000,W:n*cw,D:cw>=1000?600:500,cells:n,cw,lab:n+' cellules juxtaposées de 2000 × '+cw+' (largeur '+n*cw+')'}))));
function geo(E){const plH=E.fam==='c'?E.H-50:E.H-150,plW=E.cw-(E.fam==='c'?50:100),wd=E.cw<=600?40:E.cw<=800?60:80,hd=E.H<=800?40:60;return{plH,plW,wd,hd,rowW:plW-2*wd-20}}

/* ---------- catalogue (dimensions types) ---------- */
const TB=[[2.5,5.2],[4,6.2],[6,8.2],[10,10.2],[16,12.2],[35,16],[50,20],[95,27]];
const pitch=S=>(TB.find(t=>S<=t[0])||TB[TB.length-1])[1];
const GL=[[12,'M20',20],[17,'M25',25],[21,'M32',32],[28,'M40',40],[35,'M50',50],[44,'M63',63]];
const BARS=[[12,4,150],[20,5,255],[25,5,315],[30,5,380],[30,10,580],[40,10,760],[50,10,945],[60,10,1120],[80,10,1450],[100,10,1770]];
const PEB=[[12,4],[20,5],[30,5],[40,5],[50,5],[40,10],[50,10],[60,10],[80,10]];
const STD=[16,20,25,32,40,50,63,80,100,125,160,200,250,320,400,500,630,800,1000,1250,1600,2000,2500,3200];
const npol=p=>p==='1P+N'?2:3;
function mcb(In,p,I,tag,cb){const big=In>63,mod=p==='1P+N'?(big?3:2):p==='3P'?(big?4.5:3):(big?6:4);
return{ty:'mcb',nm:'Disjoncteur modulaire '+p+' '+(cb||'C')+' '+In+' A',w:mod*MD,h:big?90:85,d:big?80:75,mod,tag,tb:(cb||'C')+In,loss:(1.2+0.055*In)*npol(p)*Math.min(1,(I/In)**2)}}
function vigi(In,p,ddr,I){const big=In>63,mod=p==='1P+N'?(big?3:2):(big?4.5:3.5);
return{ty:'vigi',nm:'Bloc différentiel '+ddr+' mA associé',w:mod*MD,h:big?90:85,d:75,mod,tb:ddr+' mA',loss:0.2*(1.2+0.055*In)*npol(p)*Math.min(1,(I/In)**2)}}
function mccb(In,p,I,tag,ddr){const n4=p==='4P';let g;if(In<=250)g={w:n4?140:105,h:161,d:86};else if(In<=630)g={w:n4?185:140,h:255,d:110};else if(In<=1600)g={w:n4?344:274,h:270,d:220,acb:1};else g={w:n4?534:414,h:440,d:300,acb:1};
const o={ty:g.acb?'acb':'mccb',nm:(g.acb?'Disjoncteur ouvert ':'Disjoncteur boîtier moulé ')+p+' '+In+' A, déclencheur électronique',w:g.w,h:g.h+(ddr?100:0),d:g.d,tag,tb:In+' A',loss:(g.acb?0.04:0.05)*In*3*Math.min(1,(I/In)**2)};if(ddr){o.nm+=' + bloc différentiel '+ddr+' mA';o.vig=1}return o}
function isw(In,p,I,tag,am){if(am){const g=In<=63?{w:90,h:120,d:120}:In<=125?{w:120,h:160,d:140}:In<=250?{w:150,h:200,d:160}:{w:220,h:280,d:200};
return Object.assign({ty:'isw',nm:'Interrupteur-sectionneur général cadenassable '+In+' A, commande en façade',tag,tb:In+' A',loss:0.02*In*3*Math.min(1,(I/In)**2)},g)}
if(In<=125)return{ty:'iswm',nm:'Interrupteur-sectionneur modulaire 4P '+In+' A',w:4*MD,h:85,d:75,mod:4,tag,tb:In+' A',loss:0.015*In*3*Math.min(1,(I/In)**2)};
const g=In<=250?{w:136,h:180,d:100}:In<=630?{w:230,h:270,d:150}:{w:300,h:400,d:220};
return Object.assign({ty:'isw',nm:'Interrupteur-sectionneur 4P '+In+' A',tag,tb:In+' A',loss:0.02*In*3*Math.min(1,(I/In)**2)},g)}
function starter(Ir,yd,I,tag){let w=Ir<=32?45:Ir<=65?55:Ir<=100?75:140,h=Ir<=32?200:Ir<=65?230:Ir<=100?280:400;if(yd)w=w*3+10;const r=Math.min(1,(I/Ir)**2);
return{ty:'starter',nm:yd?'Démarreur étoile-triangle : disjoncteur-moteur + 3 contacteurs, Ir '+nf(Ir,1)+' A':'Départ-moteur : disjoncteur-moteur Ir '+nf(Ir,1)+' A + contacteur',w,h,d:Ir<=32?100:130,tag,tb:'Ir '+nf(Ir,1),yd:!!yd,loss:(1+0.08*Ir)*3*r+(yd?3:1)*(2+0.02*Ir*3*r)}}
/* fusibles : sectionneur porte-fusibles modulaire jusqu'à 125 A (cartouches 10×38, 14×51, 22×58), interrupteur-sectionneur à fusibles NH au-delà ; pertes ≈ (1 + 0,07 In) W par cartouche à In */
function fuseLoss(In,nf_,I){return(1+0.07*In)*nf_*Math.min(1,(I/In)**2)}
function fuseMod(In,p,I,tag,ty){const c=In<=32?'10×38':In<=50?'14×51':'22×58',pm=In<=32?1:In<=50?1.5:2,np=p==='1P+N'?2:p==='3P'?3:4,mod=pm*np,nfz=p==='1P+N'?1:3;
return{ty:'fuse',nm:'Sectionneur porte-fusibles '+p+' '+c+', cartouches '+ty+' '+In+' A',w:mod*MD,h:85,d:75,mod,tag,tb:ty+' '+In,loss:fuseLoss(In,nfz,I)}}
function fuseSw(In,p,I,tag,ty,ddr){const nh=In<=160?'NH00':In<=250?'NH1':In<=400?'NH2':In<=630?'NH3':'NH4a',n4=p==='4P',g=In<=160?{w:n4?130:106,h:220,d:120}:In<=250?{w:n4?230:185,h:280,d:150}:In<=400?{w:n4?260:210,h:320,d:170}:In<=630?{w:n4?310:250,h:350,d:190}:{w:n4?380:300,h:450,d:230};
const o=Object.assign({ty:'fsw',nm:'Interrupteur-sectionneur à fusibles '+p+' '+nh+', cartouches '+ty+' '+In+' A',tag,tb:ty+' '+In,loss:fuseLoss(In,3,I)+0.01*In*3*Math.min(1,(I/In)**2)},g);if(ddr){o.nm+=' + relais différentiel à tore séparé '+(ddr>=1000?nf(ddr/1000,0)+' A':ddr+' mA');o.h+=60;o.vig=1}return o}
function idSw(In,p,ddr,I){const r=[25,40,63,80,100,125].find(v=>v>=In)||125,mod=p==='1P+N'?2:4;return{ty:'vigi',nm:'Interrupteur différentiel '+(p==='1P+N'?'2P':'4P')+' '+r+' A '+ddr+' mA',w:mod*MD,h:85,d:75,mod,tb:ddr+' mA',loss:0.2*(1.2+0.055*In)*npol(p)*Math.min(1,(I/In)**2)}}
function starterF(c,yd,I,tag){const o=starter(c.fuse.Ir||c.Ib,yd,I,tag),Ir=c.fuse.Ir||c.Ib;o.w+=c.In<=32?20:c.In<=125?36:60;o.nm=(yd?'Démarreur étoile-triangle : sectionneur porte-fusibles ':'Départ-moteur : sectionneur porte-fusibles ')+c.fuse.ty+' '+c.In+' A + '+(yd?'3 contacteurs':'contacteur')+' + relais thermique Ir '+nf(Ir,1)+' A';o.tb=c.fuse.ty+' '+c.In;o.loss+=fuseLoss(c.In,3,I);return o}
function vfd(P,ku,tag){const T=[[2.2,90,230],[5.5,130,300],[11,155,350],[22,180,460],[45,240,580],[90,320,700],[1e9,400,900]],r=T.find(t=>P<=t[0]);
return{ty:'vfd',nm:'Variateur de vitesse '+nf(P,1)+' kW',w:r[1],h:r[2],d:200,tag,tb:nf(P,1)+' kW',loss:30*P*(ku==null?1:ku)+15}}
function term(S,lab,num){return{ty:lab==='PE'?'termpe':lab==='N'?'termn':'term',nm:'Borne à vis '+fS(S)+' mm²'+(lab==='PE'?' de protection (vert-jaune)':''),w:pitch(S),h:60,d:45,lab,num,S}}
const coresOf=cable=>{const s=String(cable).replace(/^\d+ × \(/,'');let m=s.match(/^(\d+)G/);if(m)return +m[1];m=s.match(/^(\d+)×/);return m?+m[1]+1:4};
const LBL={3:['L','N','PE'],4:['L1','L2','L3','PE'],5:['L1','L2','L3','N','PE']};
const odOf=(cores,S,Spe)=>5+1.9*Math.sqrt((cores-1)*S+Spe);
const glandOf=od=>{const g=GL.find(x=>od<=x[0]);return g?{m:g[1],hole:g[2]}:{m:'passe-câble à membrane',hole:Math.ceil(od+10)}};
const pePhase=S=>S<=16?S:S<=35?16:S<=400?S/2:S<=800?200:S/4;
const SEC=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300];
const peCab=S=>S<=35?S:(up(SEC,pePhase(S))||S/2);

/* ---------- construction ---------- */
function U(cls,key,parts,gap,o){gap=gap||0;const w=parts.reduce((a,p)=>a+p.w,0)+gap*(parts.length-1);return Object.assign({cls,key,parts,gap,w,h:Math.max(...parts.map(p=>p.h))},o||{})}
function polesOf(d,reg){if(d.kind==='board')return reg==='TN-C'?'3P':'4P';if(d.ph==='mono')return '1P+N';if(d.type==='moteur'||d.type==='machine')return '3P';return reg==='TN-C'?'3P':'4P'}
const gapB=(a,b)=>a.cls==='term'&&b.cls==='term'?0:a.cls==='mod'&&b.cls==='mod'?0:a.cls==='vfd'?40:a.cls==='plate'?20:9;
const STREAMS=[['bus',['bus']],['rail',['arr','mod','starter']],['plate',['plate']],['vfd',['vfd']],['ctrl',['ctrl']],['term',['term']]];
function pack(units,rowW,res){const rows=[];
for(const [cls,cl] of STREAMS){const us=[];cl.forEach(c=>units.forEach(u=>{if(u.cls===c)us.push(u)}));if(!us.length)continue;
if(cls==='bus'){rows.push({cls,units:us,w:rowW,h:us[0].h,cl:15});continue}
const cap=rowW*(1-res/100);let cur=null;
for(const u of us){if(u.w>rowW+1e-6)return null;const last=cur&&cur.units[cur.units.length-1],g=last?gapB(last,u):0;
if(!cur||cur.w+g+u.w>cap+1e-6){cur={cls,units:[],w:0,h:0,cl:cls==='vfd'?60:15};rows.push(cur);cur.w=u.w}else cur.w+=g+u.w;
cur.units.push(u);cur.h=Math.max(cur.h,u.h)}}
return rows}
function fitIn(units,E,res){const g=geo(E);if(g.rowW<100)return null;const rows=pack(units,g.rowW,res);if(!rows)return null;
const bus=rows.find(r=>r.cls==='bus'),busH=bus?bus.h+2*bus.cl+g.hd:0;const cells=[[]];let h=g.hd+PEZ;
for(const r of rows){const rh=r.h+2*r.cl+g.hd;if(h+rh>g.plH+1e-6){if(!cells[cells.length-1].length||cells.length>=E.cells)return null;cells.push([]);h=g.hd+PEZ+busH}cells[cells.length-1].push(r);h+=rh}
return{E,g,rows,cells,used:cells.map(c=>c.reduce((a,r)=>a+r.h+2*r.cl+g.hd,g.hd+PEZ))}}

function build(snap,id,set0){
const C=snap&&snap.calc,b=snap&&snap.boards.find(x=>x.id===id);if(!b||!C||!C.tr)return null;
const S=Object.assign(DEF(b.kind),set0||{}),rb=C.boards[id]||{},reg=snap.opts.regime||'TN-S',units=[],deps=[],glands=[],peList=[],notes=[],est=[];
const isAM=b.kind==='am',Iarr=rb.I||0;
/* arrivée */
let arrIn,arrCab,arrLab,arrP;
if(b.kind==='tgbt'){const q=C.tr.Q0,lk=C.tr.link||{};arrIn=q.In;arrCab={S:lk.S||0,n:lk.n||1,m:lk.m||1,cable:lk.cable||'',from:'du transformateur (-W0)'};
arrP=q.In<=125?mcb(q.In,'4P',Iarr,'-Q0','C'):mccb(q.In,reg==='TN-C'?'3P':'4P',Iarr,'-Q0');arrP.nm=arrP.nm.replace(/^Disjoncteur /,'Disjoncteur général ')+', PdC ≥ '+q.pdc+' kA';arrLab='Q0 général'}
else{const fc=b.parentKey?C.deps[b.parentKey]:null;const fIn=fc?fc.In:(up(STD,Iarr*1.25)||16);arrIn=up(STD,fIn)||fIn;arrCab=fc?{S:fc.S,n:fc.n||1,m:fc.m||1,cable:fc.cable,from:'de ='+b.parentCode+' '+(b.parentTag||'')}:{S:0,n:1,m:1,cable:'',from:'(amont non raccordé)'};
if(isAM){arrP=isw(arrIn,'3P',Iarr,'-QS1',true)}
else if(b.arr==='dj'){arrP=arrIn<=125?mcb(arrIn,reg==='TN-C'?'3P':'4P',Iarr,'-Q0','C'):mccb(arrIn,'4P',Iarr,'-Q0');arrP.nm='Disjoncteur de tête : '+arrP.nm.charAt(0).toLowerCase()+arrP.nm.slice(1)}
else arrP=isw(arrIn,'4P',Iarr,'-Q0');arrLab='Appareil de tête'}
const arrParts=[arrP];
if(S.spd&&!isAM){arrParts.push({ty:'spd',nm:'Parafoudre type 2, 3P+N (Imax 40 kA)',w:4*MD,h:85,d:75,mod:4,tag:'-F0',tb:'Type 2',loss:0.5},{ty:'mcb',nm:'Disjoncteur de déconnexion du parafoudre 4P C40 A',w:4*MD,h:85,d:75,mod:4,tag:'-Q01',tb:'C40',loss:0.3})}
if(b.kind==='tgbt')arrParts.push({ty:'fuse',nm:'Sectionneur-fusibles 4P 2 A (prise de tension de la centrale de mesure)',w:4*MD,h:85,d:75,mod:4,tag:'-F1',tb:'2 A',loss:1});
const modDeps=b.deps.some(d=>{const c=C.deps[d.key];return c&&!c.spare&&!c.djm&&!(c.fuse&&c.fuse.mot)&&c.In<=125});
let bar=null;
if(b.kind==='tgbt'||arrIn>125){const bb=BARS.find(x=>x[2]>=arrIn)||BARS[BARS.length-1];bar={w:bb[0],e:bb[1],Iadm:bb[2],txt:bb[0]+' × '+bb[1]};units.push(U('bus',null,[{ty:'bus',nm:'Jeu de barres '+(reg==='TN-C'?'3':'4')+' × Cu '+bar.txt+' mm (≈ '+bb[2]+' A en enveloppe)',w:0,h:80,d:120,tb:bar.txt,loss:0}],0,{full:1}))}
else if(modDeps&&!isAM)arrParts.push({ty:'rep',nm:'Répartiteur modulaire 4P '+(arrIn<=125?125:160)+' A',w:6*MD,h:85,d:75,mod:6,tag:'',tb:'4P',loss:1});
arrParts.forEach((p,i)=>units.push(U('arr','arr:'+i,[p],0,{tag:p.tag})));
/* départs */
let tn=0;const X1=[];
const addTerm=(d,c,cores,Spe)=>{const lab=LBL[cores]||LBL[4];const parts=lab.map(l=>term(l==='PE'?Spe:c.S,l,++tn));X1.push({key:d.key,from:parts[0].num,to:parts[parts.length-1].num});units.push(U('term',d.key,parts,0,{tag:'X1'}))};
for(const d of b.deps){
if(d.kind==='spare'){const fB=b.deps.some(x=>{const c=C.deps[x.key];return c&&c.fuse});units.push(U('mod',d.key,[fB?{ty:'spare',nm:'Sectionneur porte-fusibles 4P 10×38 de réserve équipée (cartouches gG 16 A)',w:4*MD,h:85,d:75,mod:4,tag:d.tag,tb:'rés.',loss:0}:{ty:'spare',nm:'Disjoncteur de réserve équipée 4P C16 A',w:4*MD,h:85,d:75,mod:4,tag:d.tag,tb:'rés.',loss:0}],0,{tag:d.tag}));continue}
const c=C.deps[d.key];if(!c||c.spare)continue;
const p=polesOf(d,reg),ku=d.kind==='rec'&&d.m&&d.m.ku!=null?d.m.ku:1,I=c.Ib*ku,yd=d.dem==='yd'||(d.m&&d.m.dem==='yd');
const lab=d.kind==='board'?'='+d.label+' '+(d.name||''):(d.label+' '+(d.name||''));
if(c.fuse&&c.fuse.mot)units.push(U('starter',d.key,[starterF(c,yd,I,d.tag)],0,{tag:d.tag}));
else if(c.djm)units.push(U('starter',d.key,[starter(c.In,yd,I,d.tag)],0,{tag:d.tag}));
else if(c.fuse&&c.In<=125){const parts=[fuseMod(c.In,p,I,d.tag,c.fuse.ty)];if(c.ddr)parts.push(idSw(c.In,p,c.ddr,I));units.push(U('mod',d.key,parts,0,{tag:d.tag}))}
else if(c.fuse)units.push(U('plate',d.key,[fuseSw(c.In,p,I,d.tag,c.fuse.ty,c.ddr)],0,{tag:d.tag}));
else if(c.In<=125){const parts=[mcb(c.In,p,I,d.tag,c.curve||'C')];if(c.ddr)parts.push(vigi(c.In,p,c.ddr,I));units.push(U('mod',d.key,parts,0,{tag:d.tag}))}
else units.push(U('plate',d.key,[mccb(c.In,p,I,d.tag,c.ddr)],0,{tag:d.tag}));
if(c.vfd)units.push(U('vfd',d.key,[vfd(d.P||0,ku,'-U'+d.n)],0,{tag:'-U'+d.n}));
const cores=coresOf(c.cable),Spe=peCab(c.S),od=odOf(cores,c.S,Spe),gl=glandOf(od);
const viaT=!c.cep&&c.S<=16&&(c.n||1)===1;if(viaT)addTerm(d,c,cores,Spe);
if(c.cep)glands.push({key:d.key,tag:d.cable||'',lab:c.cable+' (boîte d\'alimentation en toiture ou en fond)',od:60,gl:{m:'découpe pour canalisation',hole:70}});else for(let k=0;k<(c.n||1);k++)glands.push({key:d.key,tag:d.cable||'',lab:(c.n>1?(k+1)+'/'+c.n+' ':'')+c.cable,od,gl});
peList.push({key:d.key,tag:d.tag,lab,S:c.S,n:c.n||1,Spe,where:c.cep?'barre PE (conducteur PE de la canalisation)':viaT?'borne PE du bornier X1':'barre PE (raccordement direct)'});
deps.push({key:d.key,tag:d.tag,lab,c,viaT,p})}
/* armoire de machine : partie commande (estimée) */
if(isAM){const nM=deps.filter(x=>x.c.djm||x.c.vfd||(x.c.fuse&&x.c.fuse.mot)).length,nKM=deps.reduce((a,x)=>a+(x.c.djm||(x.c.fuse&&x.c.fuse.mot)?(x.c.km===false?0:1):0),0),VA=up([63,100,160,250,400,630,1000],60+25*nKM+40)||1000;
const trG=VA<=160?{w:80,h:85}:VA<=400?{w:100,h:110}:{w:125,h:140};
units.push(U('ctrl','kt',[{ty:'mcb',nm:'Protection primaire du transformateur 2P',w:2*MD,h:85,d:75,mod:2,tag:'-Q90',tb:'2P',loss:0.5},Object.assign({ty:'tr',nm:'Transformateur de commande 400 / 230 V '+VA+' VA',d:110,tag:'-T1',tb:VA+' VA',loss:0.08*VA},trG),{ty:'mcb',nm:'Protection secondaire 1P+N',w:2*MD,h:85,d:75,mod:2,tag:'-Q91',tb:'1P+N',loss:0.3}],9,{tag:'-T1'}));
const A=up([2.5,5,10,20],1.5+0.25*nM)||20;units.push(U('ctrl','psu',[{ty:'psu',nm:'Alimentation 24 V CC '+nf(A,1)+' A',w:A<=2.5?36:A<=5?54:A<=10?72:110,h:90,d:110,tag:'-G1',tb:'24 V',loss:A*24*0.12}],0,{tag:'-G1'}));
const nIO=8+4*nM,cards=Math.ceil(nIO/16);units.push(U('ctrl','plc',[{ty:'plc',nm:'Automate (unité centrale)',w:100,h:120,d:90,tag:'-A1',tb:'API',loss:12}].concat(Array.from({length:cards},(_,i)=>({ty:'io',nm:'Carte d\'entrées-sorties 16 voies',w:35,h:120,d:90,tag:'-A1.'+(i+1),tb:'E/S',loss:3}))),2,{tag:'-A1'}));
units.push(U('ctrl','ks',[{ty:'relay',nm:'Relais de sécurité pour l\'arrêt d\'urgence',w:22.5,h:100,d:115,tag:'-K0',tb:'AU',loss:2}],0,{tag:'-K0'}));
const x2=[];for(let i=0;i<nIO+4;i++)x2.push(term(2.5,i<2?'+24':i<4?'0V':'',i+1));x2.forEach(t=>{t.ty='termc';t.nm='Borne de commande 2,5 mm²'});units.push(U('term','x2',x2,0,{tag:'X2'}));
est.push('Partie commande estimée : transformateur '+VA+' VA, alimentation 24 V '+nf(A,1)+' A, automate avec '+cards+' carte'+(cards>1?'s':'')+' d\'E/S ('+nIO+' voies, soit 8 + 4 par moteur), relais de sécurité. Remplace-la par la configuration réelle de la machine.');
glands.push({key:'ctrl',tag:'',lab:'Câbles capteurs et commande (≈ '+(2*nM+2)+')',od:8,gl:glandOf(8),qty:2*nM+2})}
/* choix de l'enveloppe */
const fam=b.kind==='tgbt'?ENC.filter(e=>e.fam==='a'):ENC;
let F=null,forced=false;
if(S.size&&S.size!=='auto'){const E=ENC.find(e=>e.id===S.size);if(E){F=fitIn(units,E,S.res);forced=true;if(!F)notes.push({lvl:'err',t:'L\'enveloppe choisie ('+E.lab+') est trop petite pour ces appareils avec '+S.res+' % de réserve : le logiciel garde la plus petite qui convient.'})}}
if(!F){forced=false;for(const E of fam){F=fitIn(units,E,S.res);if(F)break}}
if(!F){notes.push({lvl:'err',t:'Aucune enveloppe standard ne convient : réduis la réserve ou répartis les départs sur plusieurs tableaux.'});return{b,S,units,deps,glands,peList,notes,est,fail:true}}
const E=F.E,g=F.g;
/* réserve réelle */
const railRows=F.rows.filter(r=>r.cls!=='bus');const usedW=railRows.reduce((a,r)=>a+r.w,0),capW=railRows.length*g.rowW,freeVert=F.used.reduce((a,u)=>a+Math.max(0,g.plH-u),0);
const resReal=capW>0?(capW-usedW)/capW*100:100;
/* terres */
const peArr=arrCab.S?peCab(arrCab.S):0,peArrTot=peArr*(arrCab.n||1),peNeed=Math.max(peArrTot,arrCab.S?pePhase(arrCab.S*(arrCab.n||1)):0);
const peb=PEB.find(x=>x[0]*x[1]>=peNeed)||PEB[PEB.length-1];
const doorDev=b.kind==='tgbt'||isAM,braid=doorDev?16:6;
const termRows=F.rows.filter(r=>r.cls==='term').length;
const holes=Math.ceil((1+deps.filter(x=>!x.viaT).length+2+termRows)*1.2)+1;
const pe={arr:peArr,arrN:arrCab.n||1,need:peNeed,bar:{w:peb[0],e:peb[1],A:peb[0]*peb[1]},holes,braid,doorDev,termRows,rule:arrCab.S?'S phase '+fS(arrCab.S)+(arrCab.n>1?' × '+arrCab.n:'')+' mm² → PE ≥ '+fS(peNeed)+' mm²':''};
/* thermique */
const parts=[];F.rows.forEach(r=>r.units.forEach(u=>u.parts.forEach(p=>parts.push(p))));
let Pdev=parts.reduce((a,p)=>a+(p.loss||0),0);let Pbus=0;if(bar){const Lb=E.W/1000,R=0.0225/(bar.w*bar.e);Pbus=3*Iarr*Iarr*R*Lb}
const Pw=0.1*Pdev,Pv=Pdev+Pbus+Pw;const inst=INST.find(x=>x[0]===S.inst)||INST[1];
const Hm=E.H/1000,Wm=E.W/1000,Dm=E.D/1000,A=inst[2](Hm,Wm,Dm),dT=Pv/(K_TH*A),Ti=S.Ta+dT,Tmax=S.Tmax||40;
const th={Pdev,Pbus,Pw,Pv,A,inst,dT,Ti,Ta:S.Ta,Tmax,need:'none'};
if(Ti>Tmax+1e-9){const marg=Tmax-S.Ta;const Qk=Pv-K_TH*A*Math.max(0,marg);
if(marg>=5){const V=F_AIR*Qk/marg,Vn=up([55,105,180,230,300,550,700,900,1100],V/0.7);th.Qk=Qk;th.V=V;if(Vn){th.need='fan';th.fan=Vn}else{th.need='clim';th.clim=up([300,500,750,1000,1500,2000,2500,3000,4000],Qk)||Math.ceil(Qk/100)*100}}
else{th.need='clim';th.Qk=Qk;th.clim=up([300,500,750,1000,1500,2000,2500,3000,4000],Qk)||Math.ceil(Qk/100)*100}}
const env=ENV[S.env]||ENV.atelier;const ipOk=!(th.need==='fan'&&env.ip>54);
/* vérifications */
const chk=[];const ok=(c,t,w)=>chk.push({lvl:c?'ok':(w?'warn':'err'),t});
ok(resReal>=S.res-0.5,'Réserve de place sur les rails : '+nf(resReal,0)+' % (demandé '+S.res+' %)'+(freeVert>150?', plus de la place libre en hauteur':''),true);
ok(true,'Enveloppe : '+E.lab+(forced?' (choisie)':' (la plus petite qui convient)'));
ok(th.need==='none','Échauffement : '+nf(Ti,1)+' °C à l\'intérieur pour '+S.Ta+' °C dehors'+(th.need==='none'?' : la convection naturelle suffit':th.need==='fan'?' : ventilation forcée nécessaire ('+th.fan+' m³/h)':' : climatiseur nécessaire ('+th.clim+' W)'),true);
ok(ipOk,'Indice de protection : '+env.lab+' → IP'+env.ip+' / IK'+String(env.ik).padStart(2,'0')+(ipOk?'':'. Un ventilateur à filtre limite à IP54 : prends un échangeur air/air ou un climatiseur.'),true);
ok(pe.bar.A>=pe.need,'Barre de terre Cu '+pe.bar.w+' × '+pe.bar.e+' ('+pe.bar.A+' mm²) ≥ PE d\'arrivée '+fS(pe.need)+' mm²');
if(isAM){ok(true,'Sectionneur général cadenassable à commande en façade, borne PE de l\'arrivée repérée « PE » près des bornes de phase (IEC 60204-1)');ok(true,'Circuits de commande alimentés par transformateur, arrêt d\'urgence par relais de sécurité câblé (pas seulement dans l\'automate)')}
if(b.kind==='tgbt'&&!S.spd)ok(false,'Pas de parafoudre en tête : à justifier par l\'analyse du risque foudre (NF C 15-100, partie 4-443).',true);
if(deps.some(x=>x.c.vfd))notes.push({lvl:'info',t:'Variateurs : garde l\'espace libre au-dessus et au-dessous indiqué par le constructeur (≈ 100 mm) pour la circulation de l\'air ; leurs pertes dominent souvent le bilan thermique.'});
/* nomenclature */
const nom=new Map();parts.forEach(p=>{if(p.ty==='bus')return;const k=p.nm;const o=nom.get(k)||{nm:p.nm,q:0,w:p.w,h:p.h,d:p.d,tags:[]};o.q++;if(p.tag&&o.tags.length<40&&!/^X/.test(p.tag))o.tags.push(p.tag);nom.set(k,o)});
const nomL=[...nom.values()];
nomL.push({nm:E.lab+' mm, IP'+(th.need==='fan'?54:Math.max(env.ip,E.fam==='c'?55:54))+', IK'+String(Math.max(env.ik,8)).padStart(2,'0'),q:1});
if(bar)nomL.push({nm:'Jeu de barres '+(reg==='TN-C'?3:4)+' barres Cu '+bar.txt+' mm, longueur '+E.W+' mm, sur supports isolants',q:1});
nomL.push({nm:'Barre de terre Cu '+pe.bar.w+' × '+pe.bar.e+' mm, '+pe.holes+' trous',q:1},{nm:'Tresse de masse '+braid+' mm² (porte)',q:E.cells},{nm:'Goulotte '+g.wd+' × 80 (verticale) et '+g.hd+' × 60 (horizontale)',q:1},{nm:'Rail DIN 35 mm',q:F.rows.filter(r=>r.cls!=='plate'&&r.cls!=='vfd'&&r.cls!=='bus').length});
const gs=new Map();glands.forEach(x=>{const k=x.gl.m;gs.set(k,(gs.get(k)||0)+(x.qty||1))});gs.forEach((q,m)=>nomL.push({nm:m.startsWith('M')?'Presse-étoupe '+m+' laiton nickelé':m.startsWith('découpe')?'Découpe de toit ou de fond pour canalisation préfabriquée':'Passe-câbles à membrane',q}));
if(th.need==='fan')nomL.push({nm:'Ventilateur à filtre '+th.fan+' m³/h + grille de sortie filtrée',q:1});if(th.need==='clim')nomL.push({nm:'Climatiseur d\'armoire '+th.clim+' W',q:1});
if(b.kind==='tgbt')nomL.push({nm:'Transformateurs de courant '+(up([100,150,200,250,400,600,800,1000,1250,1600,2000,2500,3200],arrIn)||arrIn)+'/5 A (sur les barres)',q:3});
if(isAM||b.kind==='tgbt')nomL.push({nm:isAM?'Voyant « sous tension », arrêt d\'urgence, bouton de réarmement (porte)':'Centrale de mesure 96 × 96 et 3 voyants de présence tension (porte)',q:1});
return{b,S,E,g,F,units,deps,glands,peList,pe,bar,th,env,chk,notes,est,nom:nomL,resReal,arr:{In:arrIn,P:arrP,cab:arrCab,lab:arrLab,I:Iarr},X1,reg,isAM}}

/* ---------- dessin (mm, y vers le bas) ---------- */
function Rec(){const it=[],hits=[],parts=[];return{it,hits,parts,part(p,x,y,u){parts.push({p,x,y,key:u.key,u})},
l(x1,y1,x2,y2,k,w){if(k==='gy')it.push({t:'l',x1,y1,x2,y2,k:'gyb',w});it.push({t:'l',x1,y1,x2,y2,k:k||'ln',w})},
r(x,y,w,h,k,o){it.push(Object.assign({t:'r',x,y,w,h,k:k||'ln'},o||{}))},
c(cx,cy,r,k){it.push({t:'c',cx,cy,r,k:k||'ln'})},
p(pts,k,closed){it.push({t:'p',pts,k:k||'ln',closed:!!closed})},
x(x,y,s,h,k,o){if(s==null||s==='')return;it.push(Object.assign({t:'x',x,y,s:String(s),h,k:k||'tx'},o||{}))},
hit(x,y,w,h,ref){hits.push({x,y,w,h,ref})}}}
const fitTxt=(s,h,w)=>{s=String(s);const cw=h*0.56;if(s.length*cw<=w)return s;const n=Math.max(1,Math.floor(w/cw)-1);return s.slice(0,n)+'…'};
function dev(R,p,x,y,fs,key){const w=p.w,h=p.h;
const T=(s,yy,k,hh)=>R.x(x+w/2,yy,fitTxt(s,hh||fs,w-2),Math.min(hh||fs,Math.max(5,w*0.42)),k||'tx',{a:'c'});
switch(p.ty){
case 'mcb':case 'spare':case 'iswm':case 'fuse':case 'spd':case 'rep':case 'vigi':
R.r(x,y,w,h,p.ty==='spare'?'spare':'mod');
if(p.ty==='vigi'){R.r(x+w*0.2,y+h*0.22,w*0.6,h*0.2,'vg');T('Δ',y+h*0.6,'tx');T(p.tb,y+h*0.85,'ts',fs*0.8);break}
if(p.ty==='spd'){for(let i=0;i<4;i++)R.r(x+3+i*(w-6)/4,y+h*0.3,(w-6)/4-2,h*0.35,'spdw');T(p.tag,y+h*0.17,'tb');T(p.tb,y+h*0.85,'ts',fs*0.8);break}
if(p.ty==='rep'){['L1','L2','L3','N'].forEach((c,i)=>R.r(x+4,y+h*0.25+i*h*0.13,w-8,h*0.07,'c'+c));T('Répart.',y+h*0.85,'ts',fs*0.8);break}
if(p.ty==='fuse'){for(let i=0;i<4;i++)R.r(x+3+i*(w-6)/4,y+h*0.3,(w-6)/4-2,h*0.4,'fz');T(p.tag,y+h*0.17,'tb');break}
R.r(x+w/2-Math.min(6,w*0.18),y+h*0.33,Math.min(12,w*0.36),h*0.22,p.ty==='spare'?'tgl0':'tgl');
T(p.tag,y+h*0.17,'tb');T(p.tb,y+h*0.8,'ts',fs*0.8);break;
case 'mccb':case 'acb':
R.r(x,y,w,h,'mccb');R.r(x+w*0.12,y+h*0.1,w*0.76,(p.vig?h-100:h)*0.8,'mccbf');R.r(x+w/2-w*0.08,y+h*0.25,w*0.16,(p.vig?h-100:h)*0.25,'tgl');
if(p.vig){R.r(x+w*0.12,y+h-92,w*0.76,80,'vg');T('Vigi',y+h-45,'tx')}
T(p.tag,y+h*0.08+fs*0.6,'tw');T(p.tb,y+(p.vig?h-100:h)*0.72,'tw');if(p.ty==='acb')T('débrochable',y+(h)*0.86,'ts',fs*0.75);break;
case 'isw':R.r(x,y,w,h,'iswb');R.c(x+w/2,y+h*0.5,Math.min(w,h)*0.28,'knobb');R.r(x+w/2-Math.min(w,h)*0.05,y+h*0.5-Math.min(w,h)*0.3,Math.min(w,h)*0.1,Math.min(w,h)*0.6,'knob');T(p.tag,y+fs*0.9,'tb');T(p.tb,y+h-fs*0.5,'ts',fs*0.8);break;
case 'fsw':{R.r(x,y,w,h,'iswb');const hh=(p.vig?h-60:h),fw=(w-16)/3;for(let i=0;i<3;i++)R.r(x+8+i*fw+2,y+hh*0.18,fw-4,hh*0.42,'fz');R.r(x+w*0.15,y+hh*0.66,w*0.7,hh*0.1,'knob');if(p.vig){R.r(x+w*0.12,y+h-52,w*0.76,44,'vg');T('Δ',y+h-26,'tx')}T(p.tag,y+fs*0.9,'tb');T(p.tb,y+hh-fs*0.5,'ts',fs*0.8);break}
case 'starter':{const h1=h*0.45;R.r(x,y,w,h1,'djm');const n=p.yd?3:1,cw=p.yd?(w-10)/3:w;R.c(x+w/2,y+h1*0.55,Math.min(w,h1)*0.22,'knobb');R.l(x+w/2,y+h1*0.55,x+w/2+Math.min(w,h1)*0.18,y+h1*0.4,'knobl');
for(let i=0;i<n;i++){const cx=p.yd?x+i*(cw+5):x;R.r(cx,y+h1+4,cw,h-h1-4,'km');R.r(cx+cw*0.3,y+h1+4+(h-h1)*0.35,cw*0.4,(h-h1)*0.18,'kmb')}
T(p.tag,y+fs*0.9,'tw');T(p.tb,y+h-fs*0.4,'ts',fs*0.75);break}
case 'vfd':R.r(x,y,w,h,'vfd');R.r(x+w*0.18,y+h*0.12,w*0.64,h*0.16,'scr');for(let i=0;i<3;i++)R.c(x+w*(0.3+i*0.2),y+h*0.38,Math.min(w,h)*0.035,'btn');R.r(x+w*0.1,y+h*0.55,w*0.8,h*0.35,'vent');T(p.tag,y+h*0.5,'tw');T(p.tb,y+h-fs*0.5,'tw',fs*0.8);break;
case 'tr':R.r(x,y,w,h,'trb');R.r(x+w*0.15,y+h*0.2,w*0.3,h*0.6,'coil');R.r(x+w*0.55,y+h*0.2,w*0.3,h*0.6,'coil');T(p.tag,y+fs*0.8,'tb');break;
case 'psu':R.r(x,y,w,h,'psu');R.c(x+w*0.8,y+h*0.15,2.5,'led');T(p.tag,y+h*0.45,'tb');T('24 V',y+h*0.75,'ts',fs*0.8);break;
case 'plc':case 'io':R.r(x,y,w,h,'plc');if(p.ty==='io'){for(let i=0;i<8;i++){R.c(x+w*0.3,y+h*0.25+i*h*0.07,1.6,'led');R.c(x+w*0.7,y+h*0.25+i*h*0.07,1.6,'led')}}else{R.r(x+w*0.1,y+h*0.12,w*0.5,h*0.12,'scr');T(p.tag,y+h*0.55,'tw')}break;
case 'relay':R.r(x,y,w,h,'rel');T(p.tag,y+h*0.5,'tx',fs*0.7);break;
case 'tc':for(let i=0;i<3;i++){R.r(x+i*50+3,y+8,44,h-16,'tcb');R.c(x+i*50+25,y+h/2,12,'tch')}T(p.tag,y+fs*0.6,'tx',fs*0.7);break;
case 'term':case 'termn':case 'termpe':case 'termc':R.r(x,y,w,h,p.ty==='termpe'?'tpe':p.ty==='termn'?'tn':'tm');break;
default:R.r(x,y,w,h,'mod')}
if(key)R.hit(x,y,w,h,key)}
function bus(R,x,y,w,h,L){const cols=L.reg==='TN-C'?['L1','L2','L3']:['L1','L2','L3','N'];const bh=Math.min(10,L.bar?L.bar.e*1.6:8);
for(let i=0;i<cols.length;i++){const yy=y+12+i*(h-20)/cols.length;R.r(x,yy,w,bh,'bus'+cols[i]);R.x(x+4,yy-2,cols[i],8,'ts')}
for(let s=x+60;s<x+w-20;s+=300)R.r(s,y+4,14,h-8,'ins');
if(L.b.kind==='tgbt'){for(let i=0;i<3;i++){const yy=y+12+i*(h-20)/cols.length+4;R.c(x+130+i*34,yy,13,'tch')}R.x(x+164,y+h+2,'TC de la centrale de mesure',8,'ts',{a:'c',v:'t'})}}
function draw(L,view,o){o=o||{};const R=Rec();if(!L||L.fail)return R;const {E,g,F}=L,H=E.H,W=E.W,fs=Math.max(8,Math.min(15,W/(E.cells*55)));
const plinth=E.fam==='a'?100:0;R.fs=fs;
/* cotes */
const dim=(x1,y1,x2,y2,t,vert)=>{R.l(x1,y1,x2,y2,'dim');const tk=8;if(vert){R.l(x1-tk,y1,x1+tk,y1,'dim');R.l(x2-tk,y2,x2+tk,y2,'dim');R.x(x1-12,(y1+y2)/2,t,fs*1.1,'dimt',{a:'c',rot:-90})}else{R.l(x1,y1-tk,x1,y1+tk,'dim');R.l(x2,y2-tk,x2,y2+tk,'dim');R.x((x1+x2)/2,y1-10,t,fs*1.1,'dimt',{a:'c',v:'b'})}};
dim(0,-58,W,-58,W+' mm');dim(-45,0,-45,H,H+' mm',true);
R.x(W,-14,'Profondeur '+E.D+' mm',fs*0.9,'ts',{a:'r',v:'b'});
R.r(0,0,W,H,'encl');if(plinth)R.r(0,H,W,plinth,'plinth');
for(let i=1;i<E.cells;i++){R.l(i*E.cw-3,0,i*E.cw-3,H,'encl');R.l(i*E.cw+3,0,i*E.cw+3,H,'encl')}
if(view==='face')face(R,L,fs);else open(R,L,fs);
if(o.noBottom){R.bounds={x:-70,y:-75,w:W+90,h:H+plinth+75+70};return R}
/* vue de dessous : entrées de câbles */
const y0=H+plinth+110;
let gx=25,gy=y0+20,rowH=0;const gl=[...L.glands].map(x=>({...x}));gl.unshift({key:'arr',lab:L.arr.cab.cable||'arrivée',gl:glandOf(L.arr.cab.S?odOf(coresOf(L.arr.cab.cable),L.arr.cab.S,peCab(L.arr.cab.S)):20),qty:L.arr.cab.n||1,arr:1});
let need=0;{let ax=25,ay=20,ah=0;gl.forEach(x=>{for(let k=0;k<(x.qty||1);k++){const d=x.gl.hole;if(ax+d+20>W){ax=25;ay+=ah+22;ah=0}ax+=d+14;ah=Math.max(ah,d)}});need=ay+ah+20}
const GD=Math.min(E.D-40,Math.max(110,need));R.x(0,y0-18,'Vue de dessous : plaque passe-câbles '+W+' × '+Math.round(E.D-40)+' (entrées par le bas)',fs,'tb',{v:'b'});R.r(0,y0,W,GD,'gland');
const over=[];for(const x of gl){const q=x.qty||1;for(let k=0;k<q;k++){const d=x.gl.hole;if(gx+d+20>W){gx=25;gy+=rowH+22;rowH=0}if(gy+d>y0+GD-8){over.push(x);continue}
R.c(gx+d/2,gy+d/2,d/2,x.arr?'gla':'glc');if(d>=25&&k===0)R.x(gx+d/2,gy+d/2,x.gl.m.startsWith('M')?x.gl.m:'mb.',Math.min(fs*0.8,d*0.3),'ts',{a:'c'});R.hit(gx,gy,d,d,x.key==='ctrl'||x.key==='arr'?null:x.key);gx+=d+14;rowH=Math.max(rowH,d)}}
if(over.length)R.x(W/2,y0+GD+fs*1.2,'Plaque trop petite pour toutes les entrées : passe-câbles à membrane ou entrée par le haut',fs*0.8,'te',{a:'c'});
R.bounds={x:-70,y:-75,w:W+90,h:y0+GD+(over.length?fs*2:0)+30+75};return R}
function open(R,L,fs){const {E,g,F}=L;
const top=(E.H-g.plH)/2;R.x(E.W/2,top-8,'Porte ouverte : plaque de montage',fs*0.9,'ts',{a:'c',v:'b'});
let peY=0;const cellX=i=>i*E.cw+(E.cw-g.plW)/2;
F.cells.forEach((rows,ci)=>{const px=cellX(ci),py=top;R.r(px,py,g.plW,g.plH,'plate');
R.r(px,py,g.wd,g.plH,'duct');R.r(px+g.plW-g.wd,py,g.wd,g.plH,'duct');
let y=py;R.r(px+g.wd,y,g.plW-2*g.wd,g.hd,'duct');y+=g.hd;
if(ci>0&&L.bar){const br=F.rows.find(r=>r.cls==='bus');y+=br.h+2*br.cl;R.r(px+g.wd,y,g.plW-2*g.wd,g.hd,'duct');y+=g.hd}
const x0=px+g.wd+10;
rows.forEach(r=>{y+=r.cl;const rail=r.cls!=='plate'&&r.cls!=='vfd'&&r.cls!=='bus';
if(r.cls==='bus'){const xb=E.cells>1?cellX(0)+g.wd+10:x0,wb=E.cells>1?cellX(E.cells-1)+g.plW-g.wd-10-xb:g.rowW;bus(R,xb,y,wb,r.h,L);R.hit(xb,y,wb,r.h,'bus');
if(L.S.forme!=='1')R.r(xb-6,y-r.cl+3,wb+12,r.h+2*r.cl-6,'part');}
else{if(rail)R.r(x0-5,y+r.h/2-17.5,g.rowW+10,35,'rail');let x=x0;
r.units.forEach((u,ui)=>{if(ui)x+=gapB(r.units[ui-1],u);let xx=x;u.parts.forEach((p,pi)=>{if(pi)xx+=u.gap;dev(R,p,xx,y+(r.h-p.h)/2,fs,u.key);R.part(p,xx,y+(r.h-p.h)/2,u);xx+=p.w});
if(r.cls==='term'){R.x(x+u.w/2,y-3,u.tag==='X2'?'X2':'',fs*0.7,'ts',{a:'c',v:'b'})}
if((L.S.forme[0]==='3'||L.S.forme[0]==='4')&&r.cls==='plate')R.r(x-8,y-r.cl+4,u.w+16,r.h+2*r.cl-8,'part');
if(L.S.forme[0]==='4'&&r.cls==='term')R.r(x-2,y-6,u.w+4,r.h+12,'part');
x+=u.w});
if(r.cls==='term'&&r.units.length&&r.units[0].tag!=='X2')R.x(x0,y+r.h+fs*0.9,'X1 : bornes des départs'+(r.units.some(u=>u.tag==='X2')?' · X2 : commande':''),fs*0.75,'ts');
const free=x0+g.rowW-x;if(free>12){R.r(x+4,y+4,free-8,r.h-8,'res');if(free>60)R.x(x+free/2,y+r.h/2,'réserve',Math.min(fs*0.9,free/6),'tres',{a:'c'})}}
y+=r.h+r.cl;R.r(px+g.wd,y,g.plW-2*g.wd,g.hd,'duct');y+=g.hd});
/* goulottes : étiquette */
if(ci===0)R.x(px+g.wd/2,py+g.plH/2,'goulotte '+g.wd,Math.min(fs*0.8,g.wd*0.4),'ts',{a:'c',rot:-90});
peY=py+g.plH-PEZ+18});
/* barre de terre et liaisons */
const pe=L.pe,bh=Math.max(14,pe.bar.w*0.6);const last=E.cells-1;
const blen=E.cells>1?cellX(last)+g.plW-g.wd-10-(cellX(0)+g.wd+10):Math.min(g.rowW,Math.max(170,pe.holes*20+40));
const bx=E.cells>1?cellX(0)+g.wd+10:cellX(0)+g.plW-g.wd-10-blen,by=peY;
R.r(bx,by,blen,bh,'pebar');const nh=Math.min(pe.holes,Math.floor((blen-20)/18));for(let i=0;i<nh;i++)R.c(bx+15+i*((blen-30)/Math.max(1,nh-1)),by+bh/2,3.2,'hole');
R.hit(bx,by,blen,bh,'pe');R.x(bx+blen/2,by+bh+fs*1.1,'Barre de terre Cu '+pe.bar.w+' × '+pe.bar.e+(E.cells>1?' continue':''),fs*0.8,'tg',{a:'c'});
/* tresse de porte : côté charnières (gauche) */
const hy=by+bh/2;R.l(bx,hy,6,hy,'gy',3);R.x(cellX(0)+g.wd+16,hy-6,'tresse porte '+pe.braid+' mm²',fs*0.75,'tg',{v:'b'});R.p([[6,hy-14],[0.5,hy-7],[6,hy],[0.5,hy+7],[6,hy+14]],'gyz');
/* liaison plaque */
R.l(bx+blen,hy,bx+blen+12,hy,'gy',3);R.l(bx+blen+12,hy,bx+blen+12,hy+20,'gy',3);
/* arrivée PE */
const ax=bx+18;R.l(ax,by+bh,ax,E.H+40,'gy',4);R.x(ax+8,E.H+28,'PE arrivée '+fS(pe.arr)+(pe.arrN>1?' × '+pe.arrN:'')+' mm²',fs*0.8,'tg');
if(L.b.kind==='tgbt')R.x(ax+8,E.H+28+fs,'→ borne principale de terre (MET) et prise de terre',fs*0.75,'tg');
/* liaison des rails de bornes PE : un trait vertical dans la goulotte droite */
const xr=cellX(last)+g.plW-g.wd/2;R.l(bx+blen,hy-4,xr,hy-4,'gy',2);
let yt=(E.H-g.plH)/2+g.hd;const termY=[];F.cells[last].forEach(r=>{yt+=r.cl;if(r.cls==='term')termY.push(yt+r.h/2);yt+=r.h+r.cl+g.hd});
if(termY.length){const ymin=Math.min(...termY);R.l(xr,hy-4,xr,ymin,'gy',2);termY.forEach(ty=>R.l(xr-g.wd/2-6,ty,xr,ty,'gy',2))}
/* légende des terres */
}
function face(R,L,fs){const {E,g,F}=L,H=E.H,W=E.W,top=(E.H-g.plH)/2,cellX=i=>i*E.cw+(E.cw-g.plW)/2;
for(let i=0;i<E.cells;i++){const x=i*E.cw+12,w=E.cw-24;R.r(x,12,w,H-24,'door');R.r(x+w-28,H/2-(E.fam==='a'?80:35),14,E.fam==='a'?160:70,'hdl');R.r(x+4,40,6,40,'hinge');R.r(x+4,H-80,6,40,'hinge')}
const tg=L.b;R.r(W/2-110,30,220,38,'plq');R.x(W/2,49,'='+tg.code+' '+(tg.name||''),Math.min(fs*1.2,14),'tb',{a:'c'});
/* danger */
R.p([[40,40],[70,40],[55,66]],'warnT',true);R.x(55,58,'⚡',12,'tx',{a:'c'});
/* fenêtre sur les rangées modulaires */
if(!L.isAM){F.cells.forEach((rows,ci)=>{let yy=top+g.hd;if(ci>0&&L.bar){const br=F.rows.find(r=>r.cls==='bus');yy+=br.h+2*br.cl+g.hd}
rows.forEach(r=>{yy+=r.cl;if(r.cls==='rail'){const x0=cellX(ci)+g.wd+10;R.r(x0-6,yy-8,g.rowW+12,r.h+16,'plast');let x=x0;r.units.forEach((u,ui)=>{if(ui)x+=gapB(r.units[ui-1],u);let xx=x;u.parts.forEach((p,pi)=>{if(pi)xx+=u.gap;if(p.mod){R.r(xx,yy+(r.h-p.h)/2+p.h*0.28,p.w,p.h*0.44,p.ty==='spare'?'spare':'modf');R.r(xx+p.w/2-Math.min(5,p.w*0.15),yy+(r.h-p.h)/2+p.h*0.36,Math.min(10,p.w*0.3),p.h*0.18,'tgl');R.hit(xx,yy,p.w,r.h,u.key)}else{R.r(xx,yy,p.w,r.h,'blank')}xx+=p.w});x+=u.w});
const free=x0+g.rowW-x;if(free>10)R.r(x,yy+r.h*0.28,free,r.h*0.44,'obt')}
yy+=r.h+r.cl+g.hd})});
R.x(W/2,top+g.hd-6,'Porte vitrée : on voit les manettes, les plastrons cachent les parties actives (IP2X)',fs*0.75,'ts',{a:'c',v:'b'})}
/* appareils de porte */
if(L.b.kind==='tgbt'){R.r(W-200,90,96,96,'meter');R.x(W-152,140,'kWh',12,'tw',{a:'c'});R.x(W-152,200,'centrale de mesure',fs*0.7,'ts',{a:'c'});['L1','L2','L3'].forEach((c,i)=>{R.c(W-80,110+i*30,10,'lamp');R.x(W-62,110+i*30,c,fs*0.75,'ts')})}
else if(!L.isAM){['L1','L2','L3'].forEach((c,i)=>{R.c(W-100+i*30,95,9,'lamp')});R.x(W-70,118,'présence tension',fs*0.7,'ts',{a:'c'})}
if(L.isAM){const cx=W-110,cy=130;R.r(cx-45,cy-45,90,90,'yel');R.c(cx,cy,30,'knobb');R.r(cx-6,cy-40,12,80,'red');R.x(cx,cy+58,'0 – I  sectionneur',fs*0.7,'ts',{a:'c'});
R.c(W-110,300,34,'yelc');R.c(W-110,300,22,'redc');R.x(W-110,350,'arrêt d\'urgence',fs*0.7,'ts',{a:'c'});
R.c(W-170,420,12,'lampw');R.x(W-170,445,'sous tension',fs*0.65,'ts',{a:'c'});R.c(W-110,420,12,'lampr');R.x(W-110,445,'défaut',fs*0.65,'ts',{a:'c'});R.c(W-50,420,12,'blue');R.x(W-50,445,'réarmement',fs*0.65,'ts',{a:'c'})}
/* ventilation */
if(L.th.need==='fan'){const s=L.th.fan<=105?150:L.th.fan<=300?204:255;R.r(W/2-s/2,H-60-s,s,s,'fan');for(let i=1;i<6;i++)R.l(W/2-s/2+8,H-60-s+i*s/6,W/2+s/2-8,H-60-s+i*s/6,'grill');R.x(W/2,H-60-s-6,'ventilateur à filtre '+L.th.fan+' m³/h',fs*0.75,'ts',{a:'c',v:'b'});
R.r(W/2-s/2,-24,s,24,'fan');for(let i=1;i<4;i++)R.l(W/2-s/2+6,-24+i*6,W/2+s/2-6,-24+i*6,'grill');R.x(W/2+s/2+8,-12,'sortie d\'air filtrée (toit)',fs*0.75,'ts')}
if(L.th.need==='clim'){const cw=Math.min(300,E.cw*0.45),ch=Math.min(700,H*0.4);R.r(W/2-cw/2,H-80-ch,cw,ch,'clim');R.x(W/2,H-80-ch/2,'climatiseur',fs,'tw',{a:'c'});R.x(W/2,H-80-ch/2+fs*1.3,L.th.clim+' W',fs,'tw',{a:'c'})}
}

/* ---------- rendu SVG ---------- */
function svg(Rr,sel,cls){if(!Rr||!Rr.bounds)return '';const b=Rr.bounds;let s='<svg class="'+(cls||'arm')+'" viewBox="'+b.x+' '+b.y+' '+b.w+' '+b.h+'" xmlns="http://www.w3.org/2000/svg" role="img">';
s+='<defs><pattern id="gyp" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#2e9e44"/><rect width="8" height="16" fill="#f2c500"/></pattern><pattern id="hat" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" class="hatl"/></pattern><pattern id="slot" width="12" height="12" patternUnits="userSpaceOnUse"><rect x="3" y="2" width="6" height="8" class="slot"/></pattern></defs>';
for(const o of Rr.it){if(o.t==='l')s+='<line class="k-'+o.k+'" x1="'+o.x1.toFixed(1)+'" y1="'+o.y1.toFixed(1)+'" x2="'+o.x2.toFixed(1)+'" y2="'+o.y2.toFixed(1)+'"'+(o.w?' style="stroke-width:'+o.w+'"':'')+'/>';
else if(o.t==='r')s+='<rect class="k-'+o.k+'" x="'+o.x.toFixed(1)+'" y="'+o.y.toFixed(1)+'" width="'+Math.max(0,o.w).toFixed(1)+'" height="'+Math.max(0,o.h).toFixed(1)+'"'+(/^(mod|modf|mccb|vfd|plate|encl|door|meter|plq|clim|psu|plc|trb|km|djm|iswb)$/.test(o.k)?' rx="2"':'')+'/>';
else if(o.t==='c')s+='<circle class="k-'+o.k+'" cx="'+o.cx.toFixed(1)+'" cy="'+o.cy.toFixed(1)+'" r="'+o.r.toFixed(1)+'"/>';
else if(o.t==='p')s+='<'+(o.closed?'polygon':'polyline')+' class="k-'+o.k+'" points="'+o.pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"/>';
else if(o.t==='x'){const an=o.a==='c'?'middle':o.a==='r'?'end':'start',db=o.v==='b'?'auto':o.v==='t'?'hanging':'central';s+='<text class="k-'+o.k+'" x="'+o.x.toFixed(1)+'" y="'+o.y.toFixed(1)+'" style="font-size:'+o.h.toFixed(1)+'px" text-anchor="'+an+'" dominant-baseline="'+db+'"'+(o.rot?' transform="rotate('+o.rot+' '+o.x.toFixed(1)+' '+o.y.toFixed(1)+')"':'')+'>'+esc(o.s)+'</text>'}}
for(const h of Rr.hits){if(!h.ref)continue;s+='<rect class="hit'+(sel&&h.ref===sel?' on':'')+'" data-ref="'+esc(h.ref)+'" x="'+h.x.toFixed(1)+'" y="'+h.y.toFixed(1)+'" width="'+h.w.toFixed(1)+'" height="'+h.h.toFixed(1)+'"/>'}
return s+'</svg>'}

/* ---------- réseau de terre du site ---------- */
const RHO=[[50,'Terre arable humide, remblais compacts'],[100,'Argile, marne'],[300,'Calcaire tendre, terrain mélangé'],[500,'Sable, gravier'],[1500,'Sol pierreux'],[3000,'Roche']];
const ETYPE={boucle:'Boucle à fond de fouille',ceinture:'Câble enfoui en tranchée',piquets:'Piquets verticaux'};
const SDEF={type:'boucle',rho:100,L:120,n:2,Lp:2};
function site(snap,set){const C=snap&&snap.calc;if(!C||!C.tr)return null;const s=Object.assign({},SDEF,set||{});const reg=snap.opts.regime||'TN-S',raP=snap.opts.ra||10;
let R,form,k=1;if(s.type==='piquets'){const R1=s.rho/s.Lp;k=s.n<=1?1:s.n<=4?1.2:1.3;R=R1*k/s.n;form=['Un piquet : R1 = ρ / L = '+nf(s.rho)+' / '+nf(s.Lp)+' = '+nf(R1,1)+' Ω',s.n>1?s.n+' piquets espacés d\'au moins leur longueur : R ≈ R1 × '+nf(k,1)+' / '+s.n+' = '+nf(R,1)+' Ω (le coefficient '+nf(k,1)+' tient compte de l\'influence mutuelle)':'']}
else{R=2*s.rho/s.L;form=['Conducteur enfoui horizontalement : R = 2ρ / L = 2 × '+nf(s.rho)+' / '+nf(s.L)+' = '+nf(R,1)+' Ω']}
const ddr=Object.values(C.deps).reduce((a,c)=>Math.max(a,c&&c.ddr||0),0),Idn=(ddr||(reg==='TT'?300:0))/1000,RAmax=Idn?50/Idn:null;
const boards=snap.boards,tg=boards.find(b=>b.kind==='tgbt');const lk=C.tr.link||{};const pe0=lk.S?peCab(lk.S)*(lk.n||1):16;
const feeds=boards.filter(b=>b.parentKey&&C.deps[b.parentKey]).map(b=>{const c=C.deps[b.parentKey];return{id:b.id,code:b.code,name:b.name,parent:b.parent,parentCode:b.parentCode,S:c.S,n:c.n||1,pe:peCab(c.S),cable:c.cable}});
const PEmax=Math.max(pe0,...feeds.map(f=>f.pe*f.n),...Object.values(C.deps).filter(c=>c&&c.S).map(c=>peCab(c.S)*(c.n||1)));
const LEP=up(SEC,Math.max(6,Math.min(25,PEmax/2)))||25;
const masses=boards.map(b=>({id:b.id,recs:b.deps.filter(d=>d.kind==='rec'&&C.deps[d.key]).map(d=>({key:d.key,label:d.label,name:d.name,type:d.type,pe:peCab(C.deps[d.key].S)}))}));
const chk=[];const ok=(c,t,w)=>chk.push({lvl:c?'ok':(w?'warn':'err'),t});
if(reg==='TT'){ok(R<=RAmax,'TT : RA = '+nf(R,1)+' Ω ≤ 50 V / IΔn = 50 / '+nf(Idn,2)+' = '+nf(RAmax,0)+' Ω');ok(Math.abs(R-raP)<=Math.max(1,0.1*raP)||R<=raP,'Valeur de RA utilisée par les calculs du projet : '+nf(raP,1)+' Ω'+(R>raP+1e-9?' : la prise de terre calculée est moins bonne, mets à jour le projet.':''),true)}
else if(reg==='IT')ok(true,'IT : au premier défaut, Id est très faible et RA × Id reste bien sous 50 V ; un contrôleur permanent d\'isolement (CPI) surveille le réseau.');
else ok(true,'TN : le courant de défaut revient par le PE, la protection ne dépend pas de R. Une valeur basse limite la montée en potentiel des masses (défaut côté HTA, foudre).');
ok(true,'Conducteur de terre Cu nu 25 mm² (enterré sans protection contre la corrosion), avec barrette de mesure démontable');
ok(true,'Liaisons équipotentielles principales '+LEP+' mm² (moitié du plus gros PE '+fS(PEmax)+' mm², entre 6 et 25 mm²)');
return{s,R,form,k,reg,raP,Idn,RAmax,pe0,lk,feeds,PEmax,LEP,masses,chk,tg,boards,C}}
function drawSite(S){const R=Rec();if(!S)return R;const fs=13;const kids=new Map();S.boards.forEach(b=>{if(b.kind==='tr')return;const p=b.kind==='tgbt'?null:b.parent;if(!kids.has(p))kids.set(p,[]);kids.get(p).push(b)});
const NW=170,NH=62,GX=26,LV=210,x0=440;
const leaves=b=>{const k=kids.get(b.id)||[];return k.length?k.reduce((a,c)=>a+leaves(c),0):1};
const pos=new Map();let maxD=0;const place=(b,xl,d)=>{const n=leaves(b),w=n*(NW+GX);pos.set(b.id,{x:xl+w/2,y:60+d*LV,b});maxD=Math.max(maxD,d);let x=xl;(kids.get(b.id)||[]).forEach(c=>{place(c,x,d+1);x+=leaves(c)*(NW+GX)})};
const tg=S.tg;if(!tg)return R;place(tg,x0,0);const W=x0+leaves(tg)*(NW+GX)+20,soilY=60+maxD*LV+NH+150,H=soilY+170;
R.r(x0-110,30,W-x0+100,soilY-40,'bld');R.x(x0-100,46,'Bâtiment',fs,'ts',{v:'b'});
/* sol et prise de terre */
R.r(0,soilY,W,150,'soil');R.x(10,soilY+18,'Sol : ρ = '+nf(S.s.rho)+' Ω·m',fs,'tw2',{v:'b'});
const mx=pos.get(tg.id),metX=x0-50,metY=150;
if(S.s.type==='piquets'){const n=S.s.n,sp=Math.min(160,(W-x0)/(n+1));for(let i=0;i<n;i++){const px=x0+40+i*sp;R.r(px-4,soilY+20,8,100,'rod');R.l(px,soilY+20,i?px-sp:metX-0,soilY+20,'gy',4)}R.x(x0+40,soilY+140,n+' piquet'+(n>1?'s':'')+' de '+nf(S.s.Lp)+' m, espacés d\'au moins '+nf(S.s.Lp)+' m',fs,'tw2',{v:'b'})}
else{R.p([[x0-10,soilY+40],[W-30,soilY+40],[W-70,soilY+110],[x0-50,soilY+110]],'gyz',true);R.x(x0,soilY+138,(S.s.type==='boucle'?'Boucle à fond de fouille':'Câble enfoui en tranchée')+' Cu nu 25 mm², L = '+nf(S.s.L)+' m',fs,'tw2',{v:'b'})}
/* conducteur de terre, barrette, borne principale */
const bY=soilY-70;R.l(metX,metY+10,metX,bY-14,'gy',4);R.r(metX-18,bY-14,36,28,'bar2');R.c(metX,bY-5,4,'hole');R.c(metX,bY+5,4,'hole');R.l(metX,bY+14,metX,soilY+40,'gy',4);
R.x(metX-26,bY,'Barrette de mesure (démontable)',fs*0.9,'tx',{a:'r',v:'m'});R.x(metX-9,(metY+bY)/2,'Conducteur de terre Cu nu 25 mm²',fs*0.85,'tg',{a:'c',rot:-90});
R.r(metX-50,metY-8,100,18,'pebar');R.x(metX,metY+26,'Borne principale',fs*0.85,'tb',{a:'c',v:'t'});R.x(metX,metY+26+fs,'de terre (MET)',fs*0.85,'tb',{a:'c',v:'t'});R.l(metX+50,metY,mx.x-NW/2,metY,'gy',3);R.l(mx.x-NW/2,metY,mx.x-NW/2,mx.y+NH-10,'gy',3);R.x((metX+50+mx.x-NW/2)/2,metY-6,'PE du TGBT',fs*0.8,'tg',{a:'c',v:'b'});R.hit(metX-50,metY-8,100,18,'met');
/* transformateur et neutre */
const tx=110,ty=70;R.c(tx,ty,26,'trc');R.c(tx,ty+36,26,'trc');R.x(tx+36,ty+18,'Transformateur',fs,'tb',{v:'m'});R.l(tx+26,ty+18,mx.x-NW/2,mx.y+NH/2,'ln',2);R.x((tx+mx.x-NW/2)/2+20,ty+12,'liaison -W0 (phases, N'+(S.reg==='TN-C'?'':', PE')+')',fs*0.8,'ts',{a:'c',v:'b'});
const nx=tx,ny=ty+62;R.l(nx,ny,nx,ny+40,'ln',2);R.x(nx+8,ny+20,'neutre',fs*0.8,'ts',{v:'m'});
if(S.reg==='IT'){R.r(nx-12,ny+40,24,40,'zbox');R.x(nx+18,ny+60,'impédance ou neutre isolé + CPI',fs*0.8,'ts',{v:'m'});R.l(nx,ny+80,nx,soilY+30,'gy',3)}
else R.l(nx,ny+40,nx,soilY+30,'gy',3);
R.r(nx-20,soilY+30,40,10,'rod');
if(S.reg==='TT'){R.x(nx,soilY+60,'Terre du neutre RB, séparée',fs*0.85,'tw2',{a:'c',v:'b'});R.x(nx,soilY+76,'de la terre des masses RA',fs*0.85,'tw2',{a:'c',v:'b'})}
else{R.l(nx+20,soilY+35,x0-40,soilY+60,'gy',2);R.x(nx,soilY+60,S.reg==='IT'?'Terre du neutre':'Terre du neutre',fs*0.85,'tw2',{a:'c',v:'b'});R.x(nx,soilY+76,'reliée à la prise de terre des masses',fs*0.85,'tw2',{a:'c',v:'b'})}
/* liaisons équipotentielles principales */
const LE=[['Canalisation d\'eau','pipeW'],['Canalisation de gaz','pipeG'],['Charpente métallique','beam'],['Chemins de câbles','tray']],cx=metX-75;
LE.forEach((e,i)=>{const yy=262+i*54;R.r(135,yy,26,26,e[1]);R.x(168,yy+11,e[0],fs*0.85,'tx',{v:'m'});R.l(161,yy+26,cx,yy+26,'gy',2)});
R.l(cx,262+3*54+26,cx,metY+4,'gy',2);R.l(cx,metY+4,metX-50,metY+4,'gy',2);
R.x(135,232,'Liaisons équipotentielles',fs*0.9,'tb',{v:'b'});R.x(135,248,'principales '+S.LEP+' mm²',fs*0.9,'tb',{v:'b'});
/* arbre des tableaux */
pos.forEach((p,id)=>{const b=p.b,x=p.x-NW/2,y=p.y;
(kids.get(id)||[]).forEach(c=>{const q=pos.get(c.id),f=S.feeds.find(z=>z.id===c.id);const xm=(p.x+q.x)/2;R.l(p.x,y+NH,p.x,y+NH+30,'gy',3);R.l(p.x,y+NH+30,q.x,y+NH+30,'gy',3);R.l(q.x,y+NH+30,q.x,q.y,'gy',3);if(f)R.x(q.x+6,q.y-12,'PE '+fS(f.pe)+(f.n>1?' × '+f.n:'')+' mm²',fs*0.85,'tg',{v:'b'})});
R.r(x,y,NW,NH,b.kind==='am'?'ndam':'nd');R.x(x+8,y+18,'='+b.code,fs,'tb',{v:'m'});R.x(x+8,y+36,fitTxt(b.name||'',fs*0.8,NW-16),fs*0.8,'ts',{v:'m'});R.r(x+10,y+NH-14,NW-20,8,'pebar');R.hit(x,y,NW,NH,'b:'+id);
const m=(S.masses.find(z=>z.id===id)||{recs:[]}).recs;const show=m.slice(0,4);show.forEach((r,i)=>{const mx2=x+8+i*40,my=y+NH+58;R.r(mx2,my,32,26,'mass');R.l(mx2+16,my+26,mx2+16,my+40,'gy',2);R.l(mx2+8,my+40,mx2+24,my+40,'gyb',2);R.x(mx2+16,my+13,fitTxt(r.label,9,30),9,'tx',{a:'c'});R.hit(mx2,my,32,26,r.key)});
if(m.length)R.x(x+8,y+NH+108,m.length+' masse'+(m.length>1?'s':'')+' : PE dans chaque câble'+(m.length>4?' (4 montrées)':''),fs*0.75,'ts',{v:'b'})});
R.bounds={x:0,y:0,w:W,h:H};R.siteWH={W,H};return R}

/* ---------- vers une page du dossier (PDF, DXF) ---------- */
const DARK=/^(tgl|hdl|led|hinge)$/;
const layK=k=>/^(encl|plate|duct|rail|plinth|door|plq|gland|part|res|plast|obt|blank|fan|grill|clim|warnT)$/.test(k)?'ARMOIRE':/^(gy|gyz|pebar|hole|tpe)$/.test(k)?'TERRE':/^(dim|dimt)$/.test(k)?'COTES':'APPAREILS';
function toPg(R,pg,ox,oy,s,o){o=o||{};const X=x=>ox+x*s,Y=y=>oy+y*s,lw=o.lw||1;
for(const it of R.it){const L=layK(it.k);
if(it.t==='l'){if(it.k==='gyb')continue;pg.l(X(it.x1),Y(it.y1),X(it.x2),Y(it.y2),(it.k==='gy'?.35:it.k==='encl'?.5:.18)*lw,L)}
else if(it.t==='r'){if(it.w*s<0.12&&it.h*s<0.12)continue;pg.r(X(it.x),Y(it.y),it.w*s,it.h*s,(it.k==='encl'?.5:it.k==='pebar'?.35:.18)*lw,L,DARK.test(it.k))}
else if(it.t==='c')pg.c(X(it.cx),Y(it.cy),it.r*s,.18*lw,L,it.k==='led')
else if(it.t==='p')pg.p(it.pts.map(p=>[X(p[0]),Y(p[1])]),.25*lw,L,it.closed)
else if(it.t==='x'){let h=it.h*s;const tag=it.k==='tb'||it.k==='tw';if(o.minTag&&tag)h=Math.max(h,o.minTag);if(h<(o.minH||0))continue;
pg.x(X(it.x),Y(it.y),it.s,h,{a:it.a||'l',v:it.v||'m',rot:it.rot?-90:0,b:it.k==='tb',g:/^(ts|dimt|tres)$/.test(it.k),L:L==='COTES'?'COTES':L==='TERRE'?'TERRE':'TEXTES'})}}}
return{build,draw,svg,toPg,site,drawSite,RHO,ETYPE,SDEF,ENV,INST,FORME,ENC,DEF,geo,fS,nf}})();
