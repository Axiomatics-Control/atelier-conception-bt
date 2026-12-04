/* Atelier BT : schéma unifilaire en folios A3 (page de garde, synoptique, un folio par tableau)
   Rendu SVG (écran), PDF (jsPDF + police embarquée) et DXF R12 en mm (import Eplan / AutoCAD). */
window.UNI=(()=>{
'use strict';
const PW=420,PH=297,X0=15,Y0=8,X1=410,Y1=289,CT=262,PER=13;
const nf=(v,d)=>(Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d).replace('.',',');
const fP=v=>{let t=nf(v,v<10?2:1);if(t.includes(','))t=t.replace(/0+$/,'').replace(/,$/,'');return t};
const fL=v=>nf(v,0)+' m';

/* ---------- primitives ---------- */
function Pg(){const it=[],hits=[];return{it,hits,
l(x1,y1,x2,y2,w,L){it.push({t:'l',x1,y1,x2,y2,w:w||.25,L:L||'SCHEMA'})},
r(x,y,w,h,lw,L,fill){it.push({t:'r',x,y,w,h,lw:lw||.25,L:L||'SYMBOLES',fill:!!fill})},
c(cx,cy,r,lw,L,fill){it.push({t:'c',cx,cy,r,lw:lw||.25,L:L||'SYMBOLES',fill:!!fill})},
p(pts,lw,L,closed){it.push({t:'p',pts,lw:lw||.25,L:L||'SYMBOLES',closed:!!closed})},
x(x,y,s,h,o){if(s==null||s==='')return;o=o||{};it.push({t:'x',x,y,s:String(s),h,a:o.a||'l',v:o.v||'m',rot:o.rot||0,b:!!o.b,g:!!o.g,L:o.L||'TEXTES'})},
hit(x,y,w,h,ref){hits.push({x,y,w,h,ref})}}}
const arcPts=(cx,cy,r,a0,a1,n)=>{n=n||16;const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return o};
const ellPts=(cx,cy,rx,ry)=>{const o=[];for(let i=0;i<=28;i++){const a=i/28*2*Math.PI;o.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return o};
const CW=ch=>/[il.,:;'!|·]/.test(ch)?.3:/[fjrt\-() /\[\]]/.test(ch)?.37:/[mwMW]/.test(ch)?.8:/[A-ZÀÂÉÈÊËÎÏÔÙÛÜÇΔΩ0-9=~]/.test(ch)?.62:.52;
const tw=(s,h)=>{let w=0;for(const ch of String(s))w+=CW(ch);return w*h};
function fit(s,h,maxW){s=String(s);if(tw(s,h)<=maxW)return s;while(s.length>1&&tw(s+'…',h)>maxW)s=s.slice(0,-1);return s+'…'}
function wrap(s,h,maxW,maxL){const words=String(s||'').split(/\s+/).filter(Boolean),lines=[];let cur='';
for(const w of words){const t=cur?cur+' '+w:w;if(tw(t,h)<=maxW||!cur)cur=t;else{lines.push(cur);cur=w}}if(cur)lines.push(cur);
if(lines.length>maxL){const k=lines.slice(0,maxL);k[maxL-1]=fit(k[maxL-1]+' '+lines.slice(maxL).join(' '),h,maxW);if(!k[maxL-1].endsWith('…'))k[maxL-1]=fit(k[maxL-1],h,maxW-tw('…',h))+'…';return k.map(l=>fit(l,h,maxW))}
return lines.map(l=>fit(l,h,maxW))}

/* ---------- symboles (verticaux, le courant descend) ---------- */
// appareil de coupure : occupe y..y+14 ; kind dj | is | km | djm
function sw(pg,x,y,kind,tag,note){pg.l(x,y,x,y+4);pg.l(x,y+11,x,y+14);pg.l(x,y+11,x-3.6,y+4.7,.3,'SYMBOLES');
if(kind==='dj'||kind==='djm'){pg.l(x-1,y+3,x+1,y+5,.3,'SYMBOLES');pg.l(x-1,y+5,x+1,y+3,.3,'SYMBOLES')}
if(kind==='djm')pg.r(x+1.6,y+8.2,2.4,2.4,.2,'SYMBOLES');
if(kind==='is'){pg.l(x-1.3,y+4,x+1.3,y+4,.3,'SYMBOLES');pg.c(x,y+3.2,.75,.25)}
if(kind==='km')pg.p(arcPts(x,y+4.9,.9,180,360,10),.25);
if(kind==='fu'){/* interrupteur-sectionneur à fusibles : lame portant la cartouche + trait de sectionnement */const ux=-3.6/7.26,uy=-6.3/7.26,nx=-uy*.9,ny=ux*.9,a=1.2,b=6;pg.p([[x+ux*a+nx,y+11+uy*a+ny],[x+ux*b+nx,y+11+uy*b+ny],[x+ux*b-nx,y+11+uy*b-ny],[x+ux*a-nx,y+11+uy*a-ny]],.25,'SYMBOLES',true);pg.l(x-1.3,y+4,x+1.3,y+4,.3,'SYMBOLES')}
if(tag)pg.x(x-4.4,y+7.5,tag,2.3,{a:'r',b:true});if(note)pg.x(x+1.8,y+12.6,note,1.8,{g:true})}
function rth(pg,x,y,tag,note){/* relais thermique : rectangle et élément bilame */pg.r(x-2.6,y,5.2,6,.3);pg.p([[x,y],[x,y+1.6],[x-1.1,y+1.6],[x-1.1,y+4.4],[x,y+4.4],[x,y+6]],.25,'SYMBOLES');if(tag)pg.x(x-4.4,y+3.3,tag,2.3,{a:'r',b:true});if(note)pg.x(x+3.2,y+3.3,note,1.8,{g:true})}
function ddr(pg,x,y,lab){pg.p(ellPts(x,y,2.6,1.1),.25,'SYMBOLES',true);pg.l(x+2.6,y,x+3.6,y,.2);pg.x(x+4,y,lab,1.9)}
function vfd(pg,x,y,tag){pg.r(x-4,y,8,9,.3);pg.l(x-4,y+9,x+4,y,.2,'SYMBOLES');pg.x(x-2.1,y+2.6,'~',2.4,{a:'c'});pg.x(x+2.1,y+6.6,'~',2.4,{a:'c'});if(tag)pg.x(x-5.2,y+4.5,tag,2.3,{a:'r',b:true})}
// récepteur : sommet en y
function rec(pg,x,y,type,ph,o){o=o||{};
if(type==='moteur'){pg.c(x,y+4.6,4.6,.3);pg.x(x,y+3.8,'M',3.2,{a:'c',b:true});pg.x(x,y+6.9,ph==='mono'?'1~':'3~',2,{a:'c'});return 9.2}
if(type==='eclairage'){pg.c(x,y+3.6,3.6,.3);const k=3.6*Math.SQRT1_2;pg.l(x-k,y+3.6-k,x+k,y+3.6+k,.25,'SYMBOLES');pg.l(x-k,y+3.6+k,x+k,y+3.6-k,.25,'SYMBOLES');return 7.2}
if(type==='resistif'){pg.r(x-2.6,y,5.2,9,.3);for(let i=0;i<3;i++)pg.l(x-1.6,y+2.2+i*2.4,x+1.6,y+1+i*2.4,.2,'SYMBOLES');return 9}
if(type==='prises'){pg.l(x,y,x,y+3,.25);pg.p(arcPts(x,y+3,3.4,0,180,14),.3);pg.l(x-3.4,y+3,x+3.4,y+3,.3,'SYMBOLES');return 6.4}
if(type==='machine'){pg.r(x-6.5,y,13,9,.35);pg.x(x,y+3.3,'MACHINE',1.8,{a:'c',b:true});pg.x(x,y+6.4,'armoire fourn.',1.5,{a:'c'});return 9}
if(type==='board'){pg.r(x-8.5,y,17,10,.5);pg.x(x,y+3.6,o.code||'',2.5,{a:'c',b:true});pg.x(x,y+7.4,o.folio?('→ folio '+o.folio):'',1.9,{a:'c'});return 10}
pg.r(x-4,y,8,8,.3);pg.x(x,y+4,'~',3,{a:'c'});return 8}
function earth(pg,x,y){pg.l(x,y,x,y+2);pg.l(x-2.2,y+2,x+2.2,y+2,.3,'SYMBOLES');pg.l(x-1.4,y+2.9,x+1.4,y+2.9,.3,'SYMBOLES');pg.l(x-.6,y+3.8,x+.6,y+3.8,.3,'SYMBOLES')}
function transfo(pg,x,y){pg.c(x,y+5,5,.35);pg.c(x,y+11.5,5,.35);return 16.5}

/* ---------- cadre et cartouche ---------- */
function frame(pg,meta,f,total){
pg.r(X0,Y0,X1-X0,Y1-Y0,.5,'CADRE');const cw=(X1-X0)/10;pg.l(X0,Y0+4,X1,Y0+4,.18,'CADRE');
for(let i=0;i<10;i++){const x=X0+i*cw;if(i)pg.l(x,Y0,x,Y0+4,.18,'CADRE');pg.x(x+cw/2,Y0+2,String(i+1),2,{a:'c',L:'CADRE'})}
const C='CARTOUCHE',lab=(x,y,s)=>pg.x(x,y,s,1.8,{v:'b',g:true,L:C}),val=(x,y,s,h,b,w)=>pg.x(x,y,fit(s||'',h,w),h,{v:'b',b,L:C});
pg.l(X0,CT,X1,CT,.5,C);[95,215,335,375].forEach(x=>pg.l(x,CT,x,Y1,.25,C));pg.l(335,CT+9,375,CT+9,.18,C);pg.l(335,CT+18,375,CT+18,.18,C);
lab(X0+2,CT+3.6,'Établi par');val(X0+2,CT+10.5,meta.societe||'—',3.6,true,76);val(X0+2,CT+16.5,meta.auteur?('Dessiné par '+meta.auteur):'',2.4,false,76);
pg.x(X0+2,CT+24,'Atelier conception BT · schéma de principe',1.7,{v:'b',g:true,L:C});
lab(97,CT+3.6,'Projet');val(97,CT+11,meta.name,4,true,114);val(97,CT+17.5,[meta.client,meta.site].filter(Boolean).join(' · '),2.5,false,114);val(97,CT+23.5,'Régime de neutre '+meta.regime+' · '+meta.U+' V',2.2,false,114);
lab(217,CT+3.6,'Désignation du folio');val(217,CT+11,f.title,4,true,114);val(217,CT+17.5,f.sub||'',2.5,false,114);
lab(337,CT+3.2,'Date');val(337,CT+7.6,meta.date,2.6,false,36);lab(337,CT+12.2,'Indice');val(337,CT+16.6,meta.indice||'A',2.6,true,36);lab(337,CT+21.2,'Format');val(337,CT+25.6,'A3 paysage',2.4,false,36);
lab(377,CT+3.6,'Folio');pg.x(392.5,CT+15,String(f.num),7,{a:'c',b:true,L:C});pg.x(392.5,CT+23.5,'sur '+total,2.2,{a:'c',L:C})}

/* ---------- folio d'un tableau ---------- */
const PROT={dj:'Disjoncteur',djm:'Disj. moteur',is:'Interr.-sect.'};
const fA=v=>v>=1000?nf(v/1000,2)+' kA':nf(v,0)+' A';
function appText(d,dc){if(d.kind==='spare')return 'Réserve équipée';
if(dc)return dc.dev+(dc.ddr?' + ΔI '+dc.ddr+' mA':'')+(dc.vfd?' + variateur':dc.km?(d.yd?' + KM Y/Δ':' + KM '+dc.km+' A'):'');
if(d.kind==='board')return 'Disjoncteur';let s=PROT[d.prot]||'Disjoncteur';if(d.ddr)s+=' + ΔI '+d.ddr+' mA';if(d.vfd)s+=' + variateur';else if(d.km)s+=d.yd?' + Y/Δ':' + contacteur';return s}
function shortDev(dc){return dc.djm?'Ir '+nf(dc.In,1)+' A':(dc.curve?dc.curve+' ':'')+dc.In+' A'}
function boardPage(M,b,part,k,pages,num,folioOf){
const pg=Pg(),xA=40,yB=86,C=M.calc,rb=C&&C.boards[b.id];
pg.x(22,19.5,b.name,5,{b:true,v:'b'});pg.x(22+tw(b.name,5)*1.1+4,19.5,'='+b.code,3.2,{v:'b',g:true});
const from=b.kind==='tgbt'?(M.tr?'Alimenté par '+M.tr.name+' (=TR)':'Alimenté par le transformateur'):(b.parent?'Alimenté par ='+b.parentCode+' '+b.parentTag+(folioOf(b.parent)?' (folio '+folioOf(b.parent)+')':''):'Non raccordé : choisis son tableau amont');
const kp=rb?['S demandée '+fP(rb.S)+' kVA (ks '+nf(rb.ks,2)+')','Icc jeu de barres '+nf(rb.Ik||0,1)+' kA','ΔU arrivée '+nf(rb.dU||0,2)+' %']:['P installée '+fP(b.Pinst)+' kW',b.deps.filter(d=>d.kind!=='spare').length+' départs'];
pg.x(22,26,fit([b.zone?'Emplacement : '+b.zone:'',from].concat(kp).filter(Boolean).join('  ·  '),2.5,380),2.5,{v:'b'});
if(k===0){
if(b.kind==='tgbt'){pg.x(xA,33,'Réseau HTA 20 kV'+(C?' · Scc '+C.scc+' MVA':''),2.2,{a:'c',v:'b'});pg.l(xA,34,xA,36);transfo(pg,xA,36);
pg.x(xA+8,40,'=TR  '+(M.tr?M.tr.name:'Transformateur'),2.6,{b:true});pg.x(xA+8,44.2,'HTA/BT 20 kV / 410 V · Dyn11',2.1);pg.x(xA+8,48.2,C?(C.tr.Sn+' kVA · ucc '+C.tr.ucc+' % · In '+nf(C.tr.In,0)+' A'):'Puissance : étape 3',2.1,{g:!C,b:!!C});
pg.l(xA+4.2,50,xA+12,54.5,.25);if(M.meta.regime==='IT'){pg.r(xA+10.5,54.5,3,4.4,.25);pg.l(xA+12,58.9,xA+12,59.5);earth(pg,xA+12,59.5);pg.x(xA+15,57,'Neutre isolé ou impédant + CPI',1.9)}else{earth(pg,xA+12,54.5);pg.x(xA+15,57,'Neutre à la terre ('+M.meta.regime+')',1.9)}
pg.l(xA,52.5,xA,58);const w0=C?C.tr.link:null;pg.x(xA-2,55.5,'-W0'+(w0?' · '+w0.cable:'')+(M.tr&&M.tr.L!=null?' · '+fL(M.tr.L):''),1.9,{a:'r'});sw(pg,xA,58,'dj','-Q0');pg.x(xA+1.8,69.5,C?'Disj. général '+C.tr.Q0.In+' A · PdC '+C.tr.Q0.pdc+' kA':'Disj. général',1.8,{g:!C});pg.l(xA,72,xA,yB)}
else{pg.p([[xA-1.3,34.5],[xA+1.3,34.5],[xA,37]],.25,'SYMBOLES',true);pg.l(xA,36,xA,52);
pg.x(xA,31.5,b.parent?('De ='+b.parentCode+' '+b.parentTag+(folioOf(b.parent)?' · folio '+folioOf(b.parent):'')):'Origine à définir',2.1,{a:'c',v:'b'});
const fd=C&&b.parentKey?C.deps[b.parentKey]:null;
if(b.feedL!=null)pg.x(xA+1.8,44,'='+b.parentCode+b.parentCable+(fd&&fd.cable?' · '+fd.cable:'')+' · '+(b.feedEst?'≈ ':'')+fL(b.feedL),1.9);
sw(pg,xA,52,b.arr,'-Q0');pg.x(xA+1.8,63.5,(b.arr==='dj'?'Disj. de tête':'Interr.-sect. de tête')+(rb&&rb.InQ0?' '+rb.InQ0+' A':''),1.8,{g:!rb});
let y=66;if(M.meta.regime==='TT'){pg.l(xA,y,xA,y+3);ddr(pg,xA,y+5,'ΔI tête'+(C?' sélectif (S)':''));pg.l(xA,y+6.1,xA,y+8);y+=8}pg.l(xA,y,xA,yB)}}
else{pg.x(24,yB-4,'← suite du folio '+(num-1),2.2,{v:'b'})}
const xs=part.map((_,i)=>66+i*26.5),xEnd=(xs.length?xs[xs.length-1]:xA)+9;
pg.l(k===0?xA-5:24,yB,xEnd,yB,1.1,'BARRES');
pg.x(xEnd,yB-2.2,'Jeu de barres '+(M.meta.regime==='TN-C'?'3P + PEN':'3P + N + PE')+' · '+M.meta.U+' V'+(rb&&rb.Ik?' · Icc '+nf(rb.Ik,1)+' kA':''),1.9,{a:'r',v:'b'});
if(k<pages-1)pg.x(xEnd+1.5,yB,'→ folio '+(num+1),2.2,{v:'m'});
const yT=176,yR=160,rows=[['Départ',5.5],['Récepteur',5.5],['Désignation',10],['Puissance',5.5],['Ib',5.5],['Protection',9],['Câble U1000 R2V',9],['Longueur',5.5],['ΔU cumulée',5.5],['Icc → PdC',5.5],['Id / Im (Ia)',5.5]];
part.forEach((d,i)=>{const x=xs[i],dc=C&&d.kind!=='spare'?C.deps[d.key]:null;pg.c(x,yB,.65,.2,'BARRES',true);pg.l(x,yB,x,yB+4);let y=yB+4;
if(d.kind==='spare'){sw(pg,x,y,C&&part.some(q=>C.deps[q.key]&&C.deps[q.key].fuse)?'fu':'dj',d.tag);pg.l(x,y+14,x,y+18);pg.x(x+1.8,y+34,'Réserve',2.4,{rot:90,a:'c',g:true});pg.hit(x-13.25,yB-3,26.5,yT+72-yB+3,d.key);return}
sw(pg,x,y,dc&&dc.fuse?'fu':d.kind==='board'?'dj':d.prot,d.tag);if(dc&&dc.In)pg.x(x+4.6,y+6.2,shortDev(dc),1.9,{b:true});y+=14;
const ddv=dc?dc.ddr:d.ddr;if(ddv){pg.l(x,y,x,y+6);ddr(pg,x,y+3,(ddv>=1000?fP(ddv/1000)+' A':ddv+' mA')+(dc&&dc.ddrS?' S':''));y+=6}
if(d.km){sw(pg,x,y,'km','-KM'+d.n,(d.yd?'Y/Δ ':'')+(dc&&dc.km?dc.km+' A':''));y+=14;if(dc&&dc.fuse&&dc.fuse.mot){pg.l(x,y,x,y+2);rth(pg,x,y+2,'-F'+d.n,'Ir '+nf(dc.fuse.Ir,1)+' A');pg.l(x,y+8,x,y+10);y+=10}}else if(d.vfd){pg.l(x,y,x,y+2);vfd(pg,x,y+2,'-U'+d.n);y+=11}
pg.l(x,y,x,yR);
pg.x(x+1.9,(y+yR)/2,d.cable+(dc&&dc.cable?' · '+dc.cable:'')+' · '+(d.L==null?'?':(d.est?'≈ ':'')+fL(d.L)),2,{rot:90,a:'c'});
rec(pg,x,yR,d.kind==='board'?'board':d.type,d.ph,{code:'='+d.label,folio:d.kind==='board'?folioOf(d.ref):''});
pg.hit(x-13.25,yB-3,26.5,yT+72-yB+3,d.key)});
// tableau des départs
const xL=17,xR=xs.length?xs[xs.length-1]+13.25:66;let y=yT;pg.l(xL,y,xR,y,.25,'TABLEAU');
rows.forEach(r=>{pg.x(xL+1.2,y+(r[1]>6?3:r[1]/2),r[0],1.9,{b:true,g:true,L:'TABLEAU'});y+=r[1];pg.l(xL,y,xR,y,.18,'TABLEAU')});
pg.l(xL,yT,xL,y,.25,'TABLEAU');const yE=y;xs.forEach(x=>pg.l(x+13.25,yT,x+13.25,yE,.18,'TABLEAU'));pg.l(52.75,yT,52.75,yE,.25,'TABLEAU');
part.forEach((d,i)=>{const x=xs[i],dc=C?C.deps[d.key]:null,st=dc&&dc.status||[];let y=yT;const cell=(r,s,o)=>{pg.x(x,y+r/2,s,o&&o.h||2,Object.assign({a:'c',L:'TABLEAU'},o||{}));y+=r};
cell(5.5,d.tag,{b:true,h:2.3});
if(d.kind==='spare'){cell(5.5,'—');pg.x(x,y+3,'Réserve',2,{a:'c',g:true,L:'TABLEAU'});return}
cell(5.5,d.kind==='board'?'='+d.label:d.label,{b:d.kind==='board'});
wrap(d.name,1.9,24.5,3).forEach((s,j)=>pg.x(x,y+2.1+j*2.8,s,1.9,{a:'c',L:'TABLEAU'}));y+=10;
const cb=d.kind==='board'&&C?C.boards[d.ref]:null;
cell(5.5,cb?'S '+fP(cb.S)+' kVA':d.kind==='board'?'Σ '+fP(d.P)+' kW':fP(d.P)+' kW'+(d.ph==='mono'?' mono':''));
cell(5.5,dc?nf(dc.Ib,1)+' A':d.kind==='board'?'étape 3':nf(d.Ib,1)+' A',{g:!dc&&d.kind==='board'});
const ap=wrap(appText(d,dc),1.85,24.5,2);ap.forEach((s,j)=>pg.x(x,y+(ap.length>1?2.9+j*2.9:4.5),s,1.85,{a:'c',L:'TABLEAU'}));y+=9;
if(dc){pg.x(x,y+2.9,dc.cable,2,{a:'c',b:true,L:'TABLEAU'});pg.x(x,y+6.2,'Iz '+nf(dc.Iz,0)+' A · k '+nf(dc.k,2)+(st.includes('Iz')?' !':''),1.7,{a:'c',L:'TABLEAU'});y+=9}else cell(9,'étape 3',{g:true});
cell(5.5,d.L==null?'—':(d.est?'≈ ':'')+fL(d.L)+(d.off?' !':''));
cell(5.5,dc?nf(dc.dUcum,2)+' %'+(st.includes('ΔU')?' !':''):'—',{b:st.includes('ΔU')});
cell(5.5,dc?nf(dc.Ik,1)+' → '+dc.pdc+' kA':'—');
cell(5.5,dc?fA(dc.Id)+' / '+(dc.Im>0?fA(dc.Im):'—')+(dc.Id>=dc.Im?' ✓':' !'):'—',{b:st.includes('Lmax')})});
pg.x(xL,yE+4.5,'Longueurs : chemins de câbles + descentes + réserve. « ≈ » longueur estimée, « ! » à corriger. '+(C?'Hypothèses et détail : note de calcul. Id : courant de défaut en bout de ligne, Im : seuil magnétique'+(part.some(d=>C.deps[d.key]&&C.deps[d.key].fuse)?', Ia : courant de fusion des fusibles (0,4 s ou 5 s).':'.'):'Calibres et sections : étape 3.'),1.8,{g:true,v:'b'});
return pg}

/* ---------- synoptique ---------- */
function terrePage(M){const pg=Pg();pg.x(22,19.5,'Liaisons à la terre',5,{b:true,v:'b'});const snap={calc:M.calc,boards:M.boards,opts:{regime:M.meta.regime,ra:M.ra},encl:M.encl};
const S=window.ARM.site(snap,(M.encl||{}).__site);if(!S)return pg;const R=window.ARM.drawSite(S),b=R.bounds,s=Math.min(388/b.w,200/b.h);window.ARM.toPg(R,pg,22,32,s,{minH:1.1,minTag:1.6});
let y=32+b.h*s+8;const T=t=>{wrap(t,2.2,380,2).forEach(l=>{if(y<258){pg.x(22,y,l,2.2,{v:'b'});y+=3.2}})};
T('Prise de terre : '+window.ARM.ETYPE[S.s.type].toLowerCase()+', ρ = '+S.s.rho+' Ω·m → R ≈ '+(Math.round(S.R*10)/10).toString().replace('.',',')+' Ω. '+S.form.filter(Boolean).join(' ; ')+'.');
T('Conducteur de terre Cu nu 25 mm² avec barrette de mesure ; liaisons équipotentielles principales '+S.LEP+' mm² (eau, gaz, charpente, chemins de câbles) ; PE de chaque tableau selon le tableau des liaisons de l\'onglet Armoires.');
S.chk.forEach(c=>T((c.lvl==='ok'?'✓ ':'! ')+c.t));return pg}
function armPage(M,b){const pg=Pg();const snap={calc:M.calc,boards:M.boards,opts:{regime:M.meta.regime},encl:M.encl};
const L=window.ARM.build(snap,b.id,(M.encl||{})[b.id]);pg.x(22,19.5,'Implantation · ='+b.code+' '+b.name,5,{b:true,v:'b'});
if(!L||L.fail){pg.x(22,40,L&&L.notes[0]?L.notes[0].t:'Pas de calcul pour ce tableau.',3,{v:'b'});return{pg,real:null}}
const A=window.ARM.draw(L,'open',{noBottom:true}),B=window.ARM.draw(L,'face',{noBottom:true}),ba=A.bounds;
const s0=Math.min((276-12)/(2*ba.w),220/ba.h),SC=[5,10,15,20,25,30,40,50,75,100],n=SC.find(k=>1/k<=s0)||100,s=1/n;
const wv=ba.w*s,x1=22-ba.x*s,y1=36-ba.y*s,x2=22+wv+12-ba.x*s;
window.ARM.toPg(A,pg,x1,y1,s,{minH:0.9,minTag:1.3});window.ARM.toPg(B,pg,x2,y1,s,{minH:0.9,minTag:1.3});
const yl=36+ba.h*s+4;pg.x(22+wv/2,yl,'Porte ouverte (plaque de montage)',2.4,{a:'c',v:'b',b:true});pg.x(22+wv*1.5+12,yl,'Façade, porte fermée',2.4,{a:'c',v:'b',b:true});
pg.x(22,27,'Échelle 1:'+n+' · cotes en mm · dimensions des appareils indicatives (à confirmer sur catalogue)',2.2,{v:'b',g:true});
/* colonne de droite */
let y=36;const xr=300,wr=105,th=L.th,E=L.E,pe=L.pe;const T=(t,h,o)=>{wrap(t,h||2.1,wr,3).forEach(l=>{pg.x(xr,y,l,h||2.1,Object.assign({v:'b'},o||{}));y+=(h||2.1)*1.45})};
T('Caractéristiques',3,{b:true});y+=1;
[['Enveloppe',E.lab+' mm'],['Local',L.env.lab+' → IP'+L.env.ip+' / IK'+String(L.env.ik).padStart(2,'0')],['Forme',L.S.forme],['Réserve',Math.round(L.resReal)+' % (demandé '+L.S.res+' %)'],['Pertes',Math.round(th.Pv)+' W → θ intérieure '+(Math.round(th.Ti*10)/10).toString().replace('.',',')+' °C (ambiance '+th.Ta+' °C, admis '+th.Tmax+' °C)'],['Refroidissement',th.need==='none'?'convection naturelle':th.need==='fan'?'ventilateur à filtre '+th.fan+' m³/h':'climatiseur '+th.clim+' W'],['Terre','barre Cu '+pe.bar.w+' × '+pe.bar.e+', tresse de porte '+pe.braid+' mm², PE d\'arrivée '+String(pe.arr).replace('.',',')+' mm²'],['Arrivée',(L.arr.cab.cable||'—')+' '+L.arr.cab.from]].forEach(([k,v])=>{pg.x(xr,y,k,2.1,{v:'b',b:true});const ls=wrap(v,2.1,wr-24,3);ls.forEach((l,i)=>pg.x(xr+24,y+i*3.05,l,2.1,{v:'b'}));y+=Math.max(1,ls.length)*3.05+0.6});
y+=3;T('Liste du matériel',3,{b:true});y+=1;
for(const o of L.nom){if(y>255){pg.x(xr,y,'… suite dans l\'onglet Armoires',2,{v:'b',g:true});break}pg.x(xr,y,String(o.q),2,{v:'b',b:true,a:'r'});const ls=wrap(o.nm,2,wr-8,2);ls.forEach((l,i)=>pg.x(xr+3,y+i*2.9,l,2,{v:'b'}));y+=ls.length*2.9+0.5}
/* dessin à l'échelle 1:1 pour Eplan */
const R1=window.ARM.draw(L,'open'),rb=R1.bounds,real={it:[]};const pr={l:(a,b2,c,d,w,La)=>real.it.push({t:'l',x1:a,y1:b2,x2:c,y2:d,w:w,L:La}),r:(x,yy,w,h,lw,La,fill)=>real.it.push({t:'r',x,y:yy,w,h,lw,L:La,fill:!!fill}),c:(cx,cy,r,lw,La,fill)=>real.it.push({t:'c',cx,cy,r,lw,L:La,fill:!!fill}),p:(pts,lw,La,closed)=>real.it.push({t:'p',pts,lw,L:La,closed:!!closed}),x:(x,yy,s2,h,o)=>{o=o||{};real.it.push({t:'x',x,y:yy,s:String(s2),h,a:o.a||'l',v:o.v||'m',rot:o.rot||0,b:!!o.b,g:!!o.g,L:o.L||'TEXTES'})}};
window.ARM.toPg(R1,pr,-rb.x,-rb.y,1,{lw:0});
return{pg,real:{pg:real,size:{w:rb.w,h:rb.h},code:b.code}}}
function synoPage(M,folioOf){
const pg=Pg(),C=M.calc;pg.x(22,19.5,'Schéma général de distribution',5,{b:true,v:'b'});
pg.x(22,26,'Du poste de transformation aux tableaux terminaux et armoires machine : chaque case renvoie à son folio.',2.5,{v:'b'});
const nodes=new Map();
if(M.tr)nodes.set('tr',{id:'tr',code:'TR',name:M.tr.name,kind:'tr',kids:[],L:null});
M.boards.forEach(b=>nodes.set(b.id,{id:b.id,code:b.code,name:b.name,kind:b.kind,kids:[],b}));
const roots=[];M.boards.forEach(b=>{const n=nodes.get(b.id);let p=b.kind==='tgbt'?(M.tr?'tr':null):b.parent;if(p&&nodes.has(p))nodes.get(p).kids.push(n);else roots.push(n)});
if(M.tr)roots.unshift(nodes.get('tr'));
const leaves=n=>n.kids.length?n.kids.reduce((a,k)=>a+leaves(k),0):1,depth=n=>1+(n.kids.length?Math.max(...n.kids.map(depth)):0);
const NL=roots.reduce((a,r)=>a+leaves(r),0)||1,ND=Math.max(1,...roots.map(depth));
const slot=380/NL,bw=Math.min(72,slot-6),s=Math.max(.62,Math.min(1.3,bw/54)),bh=20*Math.max(.8,s);
const gap=Math.min(56,(240-40-bh)/Math.max(1,ND-1));
let cur=22;
function place(n,d){const lv=leaves(n);n.cx=cur+lv*slot/2;n.y=40+d*gap;if(n.kids.length){const c0=cur;n.kids.forEach(k=>place(k,d+1));cur=c0+lv*slot}else cur+=slot}
roots.forEach(r=>place(r,0));
function draw(n){const x=n.cx-bw/2,rb=C&&n.b?C.boards[n.id]:null;
pg.r(x,n.y,bw,bh,n.kind==='tgbt'||n.kind==='tr'?.6:.4,'SYMBOLES');
if(n.kind==='tr'){pg.c(x+6.5*s,n.y+bh/2-2.4*s,3.2*s,.3);pg.c(x+6.5*s,n.y+bh/2+2.4*s,3.2*s,.3)}
const tx=n.kind==='tr'?x+12.5*s:x+2.5,mw=bw-(tx-x)-2;
pg.x(tx,n.y+4.2*s,'='+n.code,3.1*s,{b:true});pg.x(tx,n.y+8.6*s,fit(n.name,2.4*s,mw),2.4*s);
const l3=n.b?(rb?'S '+fP(rb.S)+' kVA · ks '+nf(rb.ks,2):'Σ '+fP(n.b.Pinst)+' kW · '+n.b.deps.filter(d=>d.kind!=='spare').length+' départs'):(C?C.tr.Sn+' kVA · ucc '+C.tr.ucc+' %':'20 kV / 410 V');
const l4=n.b?(rb?'Icc '+nf(rb.Ik||0,1)+' kA · ΔU '+nf(rb.dU||0,1)+' % · f. '+folioOf(n.id):'folio '+folioOf(n.id)):(C?'In '+nf(C.tr.In,0)+' A':'Poste HTA/BT');
pg.x(tx,n.y+12.6*s,fit(l3,2*s,mw),2*s);pg.x(tx,n.y+16.4*s,fit(l4,2*s,mw),2*s,{g:true});
if(n.b)pg.hit(x,n.y,bw,bh,'b:'+n.id);
n.kids.forEach(k=>{const yb=n.y+bh,ym=yb+(k.y-yb)/2;pg.l(n.cx,yb,n.cx,ym,.3);pg.l(n.cx,ym,k.cx,ym,.3);pg.l(k.cx,ym,k.cx,k.y,.3);
const fd=C&&k.b&&k.b.parentKey?C.deps[k.b.parentKey]:null;
const lab=k.kind==='tgbt'?('-W0'+(C?' · '+C.tr.link.cable:'')+(M.tr&&M.tr.L!=null?' · '+fL(M.tr.L):'')):(k.b.parentCable?(k.b.parentTag+(fd?' '+shortDev(fd):'')+' / '+k.b.parentCable+(fd?' '+fd.cable:'')+(k.b.feedL!=null?' · '+(k.b.feedEst?'≈ ':'')+fL(k.b.feedL):'')):'');
pg.x(k.cx+1.2,k.y-2.2,fit(lab,1.9*s+.1,slot-3),1.9*s+.1,{v:'b'});draw(k)})}
roots.forEach(draw);
const orph=roots.filter(r=>r.kind!=='tr'&&r.kind!=='tgbt');if(orph.length)pg.x(22,250,'Tableaux sans tableau amont : '+orph.map(o=>'='+o.code).join(', ')+'. Choisis leur alimentation à l\'étape 3.',2.2,{v:'b'});
pg.x(22,256,'Légende : =TGBT, =TD… repère du tableau (fonction). -Q3 départ, -W3 câble. S puissance demandée, Icc courant de court-circuit au jeu de barres, ΔU chute de tension à l\'arrivée.',1.9,{g:true,v:'b'});
return pg}

/* ---------- bilan de puissance ---------- */
function bilanPage(M,folioOf){const pg=Pg(),C=M.calc,T=C.tr;
pg.x(22,19.5,'Bilan de puissance et choix du transformateur',5,{b:true,v:'b'});
pg.x(22,26,'Chaque tableau additionne ses départs (puissance utilisée = ku × puissance absorbée), applique son coefficient de simultanéité ks, puis transmet sa puissance demandée au tableau amont.',2.4,{v:'b'});
const cols=[['Tableau',20,'l'],['Désignation',56,'l'],['Alimenté par',26,'l'],['Départs',16],['ΣP absorbée (kW)',26],['ΣP utilisée (kW)',26],['ks',12],['P (kW)',20],['Q (kvar)',20],['S (kVA)',20],['cos φ',14],['I (A)',18],['Icc (kA)',18],['ΔU (%)',16],['Folio',14]];
let y=34;const x0=22;const xs=[];let x=x0;cols.forEach(c=>{xs.push(x);x+=c[1]});const xE=x;
const row=(vals,h,b,g)=>{vals.forEach((v,i)=>{const c=cols[i],cx=c[2]==='l'?xs[i]+1.5:xs[i]+c[1]/2;pg.x(cx,y+h/2,fit(String(v),2.1,c[1]-2),2.1,{a:c[2]==='l'?'l':'c',b,g,L:'TABLEAU'})});y+=h;pg.l(x0,y,xE,y,.18,'TABLEAU')};
pg.l(x0,y,xE,y,.3,'TABLEAU');const y0=y;row(cols.map(c=>c[0]),8,true,true);
M.boards.forEach(b=>{const r=C.boards[b.id];if(!r)return;row(['='+b.code,b.name,b.parent?'='+b.parentCode:(b.kind==='tgbt'?'=TR':'—'),r.n,fP(r.Pi),fP(r.Pu),nf(r.ks,2)+(r.ksAuto?'':' *'),fP(r.P),fP(r.Q),fP(r.S),nf(r.cos,2),nf(r.I,0),r.Ik!=null?nf(r.Ik,1):'—',r.dU!=null?nf(r.dU,2):'—',folioOf(b.id)],6,b.kind==='tgbt')});
xs.concat([xE]).forEach(xx=>pg.l(xx,y0,xx,y,.18,'TABLEAU'));
y+=8;pg.r(22,y,250,44,.4,'TABLEAU');pg.x(26,y+6,'Choix du transformateur',3.2,{b:true});
const L=['Puissance demandée au TGBT : S = '+fP(T.Sd)+' kVA',
'Réserve pour extensions : '+C.res+' % → S nécessaire = '+fP(T.Sneed)+' kVA',
'Transformateur retenu : '+T.Sn+' kVA'+(T.auto?' (puissance normalisée immédiatement supérieure)':' (imposé)')+' · taux de charge '+nf(100*T.load,0)+' %',
'ucc '+T.ucc+' % · courant nominal In = '+nf(T.In,0)+' A · Icc aux bornes BT '+nf(T.Q0.Ik,1)+' kA',
'Disjoncteur général '+T.Q0.In+' A, pouvoir de coupure '+T.Q0.pdc+' kA · liaison -W0 : '+T.link.cable+(M.tr&&M.tr.L!=null?', '+fL(M.tr.L):', longueur supposée 5 m')];
L.forEach((t,i)=>pg.x(26,y+13+i*6.2,t,2.6));
pg.x(280,y+6,'À retenir',3.2,{b:true});
['ku (utilisation) : part de la puissance réellement appelée par un récepteur.','ks (simultanéité) : tous les départs ne tournent pas en même temps ;','plus il y a de départs, plus ks est faible (0,9 à 0,6).','La puissance demandée remonte de l\'aval vers l\'amont,','tableau par tableau, jusqu\'au transformateur.','* ks imposé à la main.'].forEach((t,i)=>pg.x(280,y+13+i*5.2,t,2.2,{g:i===5}));
return pg}

/* ---------- note de calcul ---------- */
const NCOL=[['Tableau',18,'l'],['Départ',12],['Récepteur',44,'l'],['Ib (A)',14],['Protection',40,'l'],['Icc → PdC (kA)',22],['Câble U1000 R2V',36],['L (m)',12],['k',12],['Iz (A)',14],['ΔU (%)',14],['ΔU cumulée (%)',18],['Id / Im ou Ia (A)',28],['Remarque',96,'l']];
function noteRows(M){const C=M.calc,T=C.tr,out=[];const tl=T.link;
out.push({key:'tr',v:['=TR','-W0','Liaison transformateur → TGBT',nf(C.boards[M.boards[0].id].I,1),'Disj. général '+T.Q0.In+' A',nf(T.Q0.Ik,1)+' → '+T.Q0.pdc,tl.cable,M.tr&&M.tr.L!=null?nf(M.tr.L,0):'5 ?',nf(tl.k,2),nf(tl.Iz,0),nf(tl.dU,2),nf(tl.dUcum,2),fA(tl.Id)+' / '+fA(tl.Im),'section : '+tl.why]});
M.boards.forEach(b=>b.deps.forEach(d=>{if(d.kind==='spare')return;const c=C.deps[d.key];if(!c)return;
const rem=(c.status.length?'à corriger : '+c.status.join(', '):'conforme')+(c.why!=='thermique'?' · section : '+c.why:'')+(c.over?' · imposée':'');
out.push({key:d.key,bad:c.status.some(s=>s==='ΔU'||s==='Lmax'||s==='Iz'),v:['='+b.code,d.tag,(d.kind==='board'?'=':'')+d.label+' '+(d.name||''),nf(c.Ib,1),appText(d,c),nf(c.Ik,1)+' → '+c.pdc,c.cable,d.L==null?'—':nf(d.L,0),nf(c.k,2),nf(c.Iz,0),nf(c.dU,2),nf(c.dUcum,2),fA(c.Id)+' / '+(c.Im>0?fA(c.Im):'—'),rem]})}));return out}
function notePage(M,rows,first){const pg=Pg(),C=M.calc;let y=19.5;
pg.x(22,y,'Note de calcul',5,{b:true,v:'b'});y=26;
if(first){pg.x(22,y,'Hypothèses',2.8,{b:true,v:'b'});y+=4.5;C.hyp.forEach(h=>{wrap(h,2.1,380,2).forEach(l=>{pg.x(24,y,'· '+l,2.1,{v:'b'});y+=3.4})});y+=2}
const x0=22;const xs=[];let x=x0;NCOL.forEach(c=>{xs.push(x);x+=c[1]});const xE=x;const y0=y;
const row=(r,h,hdr)=>{r.v.forEach((v,i)=>{const c=NCOL[i],cx=c[2]==='l'?xs[i]+1.2:xs[i]+c[1]/2;pg.x(cx,y+h/2,fit(String(v),1.9,c[1]-1.8),1.9,{a:c[2]==='l'?'l':'c',b:hdr||(r.bad&&i===13),g:hdr,L:'TABLEAU'})});if(!hdr)pg.hit(x0,y,xE-x0,h,r.key);y+=h;pg.l(x0,y,xE,y,.15,'TABLEAU')};
pg.l(x0,y,xE,y,.3,'TABLEAU');row({v:NCOL.map(c=>c[0])},6.5,true);rows.forEach(r=>row(r,4.6));
xs.concat([xE]).forEach(xx=>pg.l(xx,y0,xx,y,.15,'TABLEAU'));return pg}

/* ---------- page de garde ---------- */
function gardePage(M,list){
const pg=Pg(),m=M.meta;
pg.x(30,40,'DOSSIER ÉLECTRIQUE',9,{b:true,v:'b'});pg.x(30,50,'Distribution basse tension · schémas unifilaires',4.6,{v:'b'});
pg.l(30,56,215,56,.6,'TEXTES');
wrap(m.name,6.4,185,2).forEach((s,i)=>pg.x(30,68+i*8,s,6.4,{b:true,v:'b'}));
const info=[['Client',m.client],['Site',m.site],['Établi par',[m.societe,m.auteur].filter(Boolean).join(' · ')],['Indice',(m.indice||'A')+' du '+m.date],['Réseau',m.U+' V · régime de neutre '+m.regime]];
info.forEach((r,i)=>{pg.x(30,92+i*6.5,r[0],2.6,{g:true,v:'b'});pg.x(60,92+i*6.5,fit(r[1]||'—',3.2,155),3.2,{v:'b'})});
// sommaire
pg.x(232,40,'Sommaire',4.6,{b:true,v:'b'});const rh=Math.min(6,205/Math.max(1,list.length));let y=46;pg.l(230,y,402,y,.3,'TEXTES');
list.forEach(f=>{pg.x(233,y+rh/2,String(f.num),Math.min(2.8,rh*.5),{b:true});pg.x(246,y+rh/2,fit(f.title+(f.sub?' · '+f.sub:''),Math.min(2.6,rh*.46),154),Math.min(2.6,rh*.46));y+=rh;pg.l(230,y,402,y,.15,'TEXTES')});
// légende
pg.x(30,134,'Légende des symboles',4,{b:true,v:'b'});
const L=[['dj','Disjoncteur'],['is','Interrupteur-sectionneur'],['djm','Disjoncteur moteur (magnéto-thermique)'],['km','Contacteur'],['ddr','Dispositif différentiel (ΔI)'],['vfd','Variateur de vitesse'],
['moteur','Moteur'],['eclairage','Éclairage'],['prises','Prises de courant'],['resistif','Résistance, chauffage'],['machine','Machine livrée avec son armoire'],['board','Tableau aval (renvoi de folio)']];
L.forEach((it,i)=>{const cx=34+(i%2)*95+6,cy=140+Math.floor(i/2)*18.5;
if(['dj','is','djm','km'].includes(it[0]))sw(pg,cx,cy,it[0]);else if(it[0]==='ddr'){pg.l(cx,cy+2,cx,cy+12);pg.p(ellPts(cx,cy+7,2.6,1.1),.25,'SYMBOLES',true)}else if(it[0]==='vfd'){pg.l(cx,cy+1,cx,cy+3);vfd(pg,cx,cy+3)}
else{pg.l(cx,cy+1,cx,cy+3);rec(pg,cx,cy+3,it[0],'tri',{code:'=TD1',folio:5})}
pg.x(cx+13,cy+7,it[1],2.8)});
pg.x(30,252,'Schéma de principe généré automatiquement à partir de l\'implantation. Calibres, sections et vérifications (chute de tension, Icc, protection des personnes) : étape 3, à valider selon la NF C 15-100.',2,{g:true,v:'b'});
return pg}

/* ---------- poste de livraison HTA/BT ---------- */
function pstModel(M){if(!window.PST||!M.calc||!M.calc.tr)return null;const snap={calc:M.calc,boards:M.boards,opts:{regime:M.meta.regime,ra:M.ra,scc:M.scc||500},encl:M.encl||{}};try{return window.PST.build(snap,(M.encl||{}).__poste)}catch(e){console.error(e);return null}}
function pstUniPage(M){const pg=Pg(),P=pstModel(M);pg.x(22,19.5,'Poste de livraison HTA/BT · schéma unifilaire',5,{b:true,v:'b'});if(!P)return pg;const nf=window.PST.nf;
const R=window.PST.drawUni(P,{}),b=R.bounds,s=Math.min(240/b.w,222/b.h);window.ARM.toPg(R,pg,22,30,s,{minH:1.1,minTag:1.6});
let y=36;const xr=274,wr=131,T=(t,h,o)=>{wrap(t,h||2.2,wr,4).forEach(l=>{if(y<256){pg.x(xr,y,l,h||2.2,Object.assign({v:'b'},o||{}));y+=(h||2.2)*1.45}})},H=t=>{y+=1.5;T(t,2.6,{b:true});y+=0.6};
H('Cellules HTA');P.cells.forEach(c=>T(c.id+' ('+c.ty+', '+c.w+' mm) : '+c.role+'.'));
H(P.nT===2?'Transformateurs':'Transformateur');T((P.nT===2?'T1 et T2 ':'T1 ')+P.Sn+' kVA, '+P.U+' kV / 410 V, Dyn11, ucc '+P.ucc+' %, '+(P.tr.dry?'sec enrobé, sondes de température':'huile ('+P.tr.oil+' L), relais DGPT2')+'.');T('≈ '+P.tr.L+' × '+P.tr.l+' × '+P.tr.H+' mm, '+nf(P.tr.m/1000,1)+' t.');
H('Courants');T('In HTA '+nf(P.InH,2)+' A ; In BT '+nf(P.InB,0)+' A.');T('Icc au point de livraison '+nf(P.IccH/1000,1)+' kA ; aux bornes BT '+nf(P.Ik,1)+' kA.');
H('Protection et comptage');if(!P.fusGen)T('Protection générale par disjoncteur HTA, relais '+P.relG+', réglages avec le distributeur.');T((P.nT===2?'Chaque transformateur : ':'Transformateur : ')+(P.ptQM?'interrupteur-fusibles, fusibles '+nf(P.fus,1)+' A (à confirmer, tableau du constructeur).':'disjoncteur HTA avec relais.'));if(P.needCM)T('Neutre compensé : cellule CM (TT) pour la protection wattmétrique homopolaire.');if(P.S.alim==='double')T('Double dérivation : cellule NSM, permutation automatique normal / secours.');T('Comptage '+(P.cBT?'BT (un transformateur, In BT ≤ 2 000 A).':'HTA (cellule TC/TT).'));T((P.nT===2?'Q01 et Q02 ':'Q0 ')+P.Q0.In+' A, PdC '+P.Q0.pdc+' kA'+(P.nT===2?' ; coupleur ouvert, verrouillé.':'.'));
H('Terres');T('Schéma '+P.sch+'.'+(P.Rp!=null?' R ≈ '+nf(P.Rp,1)+' Ω ; défaut HTA (Ih '+(P.IhEff||P.S.Ih)+' A) : R × Ih ≈ '+nf(P.Up,0)+' V.':''));
H('Consignation du transformateur');T('Ouvrir et condamner Q0 ; ouvrir et condamner la cellule de protection ; VAT HTA ; fermer le sectionneur de terre ; VAT BT ; MALT-CC BT ; la clé libérée ouvre l\'accès au transformateur. Cellules d\'arrivée : distributeur seul.');
pg.x(22,256,'Règles résumées de la NF C 13-100 et dimensions indicatives : à confirmer avec le distributeur et le constructeur des cellules.',2,{g:true,v:'b'});return pg}
function pstImplPage(M){const pg=Pg(),P=pstModel(M);pg.x(22,19.5,'Poste de livraison HTA/BT · implantation',5,{b:true,v:'b'});if(!P)return{pg,real:null};const nf=window.PST.nf;
const A=window.PST.drawPlan(P),B=window.PST.drawCoupe(P),a=A.bounds,c=B.bounds,s0=Math.min(262/Math.max(a.w,c.w),214/(a.h+c.h)),SC=[20,25,30,40,50,75,100,150,200],n=SC.find(k=>1/k<=s0)||200,s=1/n;
window.ARM.toPg(A,pg,22-a.x*s,32-a.y*s,s,{minH:1,minTag:1.6});window.ARM.toPg(B,pg,22-c.x*s,32+a.h*s-c.y*s,s,{minH:1,minTag:1.6});
pg.x(22,27,'Échelle 1:'+n+' · cotes en m · '+(P.S.type==='pref'?'poste préfabriqué '+nf(P.room.ext.L/1000,0)+' × '+nf(P.room.ext.W/1000,1)+' m (extérieur)':'local maçonné')+' · intérieur '+nf(P.room.L/1000,2)+' × '+nf(P.room.W/1000,2)+' × '+nf(P.room.H/1000,2)+' m',2.2,{v:'b',g:true});
let y=36;const xr=296,wr=110,T=(t,h,o)=>{wrap(t,h||2.1,wr,4).forEach((l,i)=>{if(y<256){pg.x(xr+(o&&o.ind&&i?4:0),y,l,h||2.1,Object.assign({v:'b'},o||{}));y+=(h||2.1)*1.45}})},H=t=>{y+=1.5;T(t,2.6,{b:true});y+=0.6};
H('Repères');window.PST.LEG.filter(l=>l[0]!==2||P.tr.oil).forEach(l=>T(l[0]+'  '+l[1],2.1,{ind:true}));
H('Ventilation naturelle');T('Pertes P = '+nf(P.P,2)+' kW (transformateur à pleine charge + appareillage).');T('H = '+nf(P.Hv,2)+' m ; S = 0,18 × P / √H = '+nf(P.Sv,2)+' m² (bas) ; S\' = 1,1 × S = '+nf(P.Sv2,2)+' m² (haut), sections nettes.');
H('Points à respecter');T('Couloir de manœuvre '+nf(P.COR/1000,1)+' m libre devant les cellules ; porte ouvrant vers l\'extérieur.');if(P.tr.oil)T('Bac de rétention ≥ '+P.tr.oil+' L.');T('Ceinture de terre et barre de terre : cellules, cuve, grillage, portes, écrans des câbles HTA.');
pg.x(22,256,'Dimensions indicatives (cellules modulaires de 375 et 750 mm, transformateur de catalogue) : à remplacer par celles du matériel retenu.',2,{g:true,v:'b'});
const real={it:[]},pr={l:(a,b2,c2,d,w,La)=>real.it.push({t:'l',x1:a,y1:b2,x2:c2,y2:d,w:w,L:La}),r:(x,yy,w,h,lw,La,fill)=>real.it.push({t:'r',x,y:yy,w,h,lw,L:La,fill:!!fill}),c:(cx,cy,r,lw,La,fill)=>real.it.push({t:'c',cx,cy,r,lw,L:La,fill:!!fill}),p:(pts,lw,La,closed)=>real.it.push({t:'p',pts,lw,L:La,closed:!!closed}),x:(x,yy,s2,h,o)=>{o=o||{};real.it.push({t:'x',x,y:yy,s:String(s2),h,a:o.a||'l',v:o.v||'m',rot:o.rot||0,b:!!o.b,g:!!o.g,L:o.L||'TEXTES'})}};
window.ARM.toPg(A,pr,-a.x,-a.y,1,{lw:0});window.ARM.toPg(B,pr,-c.x,a.h-c.y,1,{lw:0});return{pg,real:{pg:real,size:{w:Math.max(a.w,c.w),h:a.h+c.h},code:'poste'}}}

/* ---------- assemblage ---------- */
function build(M){
const plan=[{kind:'garde',title:'Page de garde et sommaire'},{kind:'syno',title:'Schéma général de distribution',sub:'Synoptique des tableaux'}];
const ok=M.calc&&M.calc.tr;if(ok)plan.push({kind:'bilan',title:'Bilan de puissance',sub:'Choix du transformateur'});
M.boards.forEach(b=>{const pages=Math.max(1,Math.ceil(b.deps.length/PER));for(let k=0;k<pages;k++)plan.push({kind:'board',board:b.id,k,pages,title:b.name+(pages>1?' ('+(k+1)+'/'+pages+')':''),sub:'Schéma unifilaire · ='+b.code+(b.zone?' · '+b.zone:'')})});
let nrows=[],chunks=[];if(ok){nrows=noteRows(M);const hl=M.calc.hyp.reduce((a,h)=>a+wrap(h,2.1,380,2).length,0);let first=Math.floor((250-(37+hl*3.4+8.5))/4.6),i=0;while(i<nrows.length){const n=chunks.length?Math.floor((250-32.5)/4.6):first;chunks.push(nrows.slice(i,i+n));i+=n}
chunks.forEach((c,k)=>plan.push({kind:'note',k,rows:c,title:'Note de calcul'+(chunks.length>1?' ('+(k+1)+'/'+chunks.length+')':''),sub:'Protections, sections, chutes de tension, courts-circuits'}))}
if(ok&&window.ARM&&M.encl){plan.push({kind:'terre',title:'Liaisons à la terre',sub:'Prise de terre, borne principale, liaisons équipotentielles, PE des tableaux'});M.boards.forEach(b=>plan.push({kind:'arm',board:b.id,title:'Implantation · '+b.name,sub:'Plan de disposition · ='+b.code+(b.zone?' · '+b.zone:'')}));if(window.PST){plan.push({kind:'pu',title:'Poste de livraison · unifilaire',sub:'Cellules HTA, transformateur, comptage, protections'});plan.push({kind:'pi',title:'Poste de livraison · implantation',sub:'Plan et coupe du local, ventilation, terres'})}}
plan.forEach((f,i)=>f.num=i+1);
const first=new Map();plan.forEach(f=>{if(f.kind==='board'&&!first.has(f.board))first.set(f.board,f.num)});const folioOf=id=>first.get(id)||'';
const byId=new Map(M.boards.map(b=>[b.id,b]));
plan.forEach(f=>{if(f.kind==='board'){const b=byId.get(f.board);f.pg=boardPage(M,b,b.deps.slice(f.k*PER,(f.k+1)*PER),f.k,f.pages,f.num,folioOf)}else if(f.kind==='arm'){const r=armPage(M,byId.get(f.board));f.pg=r.pg;f.real=r.real}else if(f.kind==='terre')f.pg=terrePage(M);else if(f.kind==='pu')f.pg=pstUniPage(M);else if(f.kind==='pi'){const r=pstImplPage(M);f.pg=r.pg;f.real=r.real}else if(f.kind==='syno')f.pg=synoPage(M,folioOf);else if(f.kind==='bilan')f.pg=bilanPage(M,folioOf);else if(f.kind==='note')f.pg=notePage(M,f.rows,f.k===0)});
plan[0].pg=gardePage(M,plan);
plan.forEach(f=>frame(f.pg,M.meta,f,plan.length));
return plan}

/* ---------- rendu SVG ---------- */
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=v=>Math.round(v*100)/100;
function svg(f,sel){let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+PW+' '+PH+'" font-family="DVC, \'DejaVu Sans Condensed\', \'Arial Narrow\', sans-serif"><rect width="'+PW+'" height="'+PH+'" fill="#fff"/>';
for(const h of f.pg.hits)if(sel&&h.ref===sel)s+='<rect x="'+N(h.x)+'" y="'+N(h.y)+'" width="'+N(h.w)+'" height="'+N(h.h)+'" fill="#d9262622" stroke="#d92626" stroke-width=".4"/>';
for(const it of f.pg.it){switch(it.t){
case 'l':s+='<line x1="'+N(it.x1)+'" y1="'+N(it.y1)+'" x2="'+N(it.x2)+'" y2="'+N(it.y2)+'" stroke="#111" stroke-width="'+it.w+'" stroke-linecap="round"/>';break;
case 'r':s+='<rect x="'+N(it.x)+'" y="'+N(it.y)+'" width="'+N(it.w)+'" height="'+N(it.h)+'" fill="'+(it.fill?'#111':'none')+'" stroke="#111" stroke-width="'+it.lw+'"/>';break;
case 'c':s+='<circle cx="'+N(it.cx)+'" cy="'+N(it.cy)+'" r="'+N(it.r)+'" fill="'+(it.fill?'#111':'none')+'" stroke="#111" stroke-width="'+it.lw+'"/>';break;
case 'p':s+='<'+(it.closed?'polygon':'polyline')+' points="'+it.pts.map(p=>N(p[0])+','+N(p[1])).join(' ')+'" fill="none" stroke="#111" stroke-width="'+it.lw+'" stroke-linejoin="round"/>';break;
case 'x':{const y=it.y+(it.v==='m'?.36*it.h:0);s+='<text x="'+N(it.x)+'" y="'+N(y)+'" style="font:'+(it.b?'700 ':'400 ')+it.h+'px DVC,\'DejaVu Sans Condensed\',\'Arial Narrow\',sans-serif;fill:'+(it.g?'#6b6b6b':'#111')+';stroke:none;letter-spacing:0"'+(it.a!=='l'?' text-anchor="'+(it.a==='c'?'middle':'end')+'"':'')+(it.rot?' transform="rotate(-90 '+N(it.x)+' '+N(it.y)+')"':'')+'>'+E(it.s)+'</text>'}}}
for(const h of f.pg.hits)s+='<rect class="hit" data-ref="'+E(h.ref)+'" x="'+N(h.x)+'" y="'+N(h.y)+'" width="'+N(h.w)+'" height="'+N(h.h)+'" fill="transparent"/>';
return s+'</svg>'}

/* ---------- PDF ---------- */
function pdf(folios,fonts,meta){const J=window.jspdf&&window.jspdf.jsPDF;if(!J)throw new Error('Module PDF indisponible');
const d=new J({orientation:'landscape',unit:'mm',format:'a3',compress:true});
d.addFileToVFS('dvc.ttf',fonts.r);d.addFont('dvc.ttf','DVC','normal');d.addFileToVFS('dvcb.ttf',fonts.b);d.addFont('dvcb.ttf','DVC','bold');
d.setProperties({title:'Dossier électrique · '+meta.name,subject:'Schémas unifilaires',author:meta.auteur||meta.societe||'',creator:'Atelier conception BT'});
d.setLineCap('round');d.setLineJoin('round');d.setDrawColor(17);
folios.forEach((f,i)=>{if(i)d.addPage('a3','landscape');
for(const it of f.pg.it){switch(it.t){
case 'l':d.setLineWidth(it.w);d.line(it.x1,it.y1,it.x2,it.y2);break;
case 'r':d.setLineWidth(it.lw);if(it.fill){d.setFillColor(17);d.rect(it.x,it.y,it.w,it.h,'FD')}else d.rect(it.x,it.y,it.w,it.h,'S');break;
case 'c':d.setLineWidth(it.lw);if(it.fill){d.setFillColor(17);d.circle(it.cx,it.cy,it.r,'FD')}else d.circle(it.cx,it.cy,it.r,'S');break;
case 'p':{d.setLineWidth(it.lw);const P=it.pts;for(let k=0;k<P.length-1;k++)d.line(P[k][0],P[k][1],P[k+1][0],P[k+1][1]);if(it.closed)d.line(P[P.length-1][0],P[P.length-1][1],P[0][0],P[0][1]);break}
case 'x':{d.setFont('DVC',it.b?'bold':'normal');d.setFontSize(it.h*2.8346);d.setTextColor(it.g?107:17);const w=d.getTextWidth(it.s),off=it.v==='m'?.36*it.h:0;
if(!it.rot){const x=it.a==='c'?it.x-w/2:it.a==='r'?it.x-w:it.x;d.text(it.s,x,it.y+off)}
else{const y=it.a==='c'?it.y+w/2:it.a==='r'?it.y+w:it.y;d.text(it.s,it.x+off,y,{angle:90})}}}}});
return d.output('arraybuffer')}

/* ---------- DXF R12 (mm, A3, origine en bas à gauche) ---------- */
function dxf(f,withFrame){const o=[],g=(c,v)=>{o.push(String(c),String(v))},pw=f.size?f.size.w:PW,ph=f.size?f.size.h:PH,Y=y=>(ph-y).toFixed(3),X=x=>x.toFixed(3);
const enc=s=>String(s).replace(/→/g,'->').replace(/←/g,'<-').replace(/≈ ?/g,'~').replace(/Σ /g,'Total ');
const LAY={CADRE:8,CARTOUCHE:8,SCHEMA:7,SYMBOLES:7,TEXTES:7,BARRES:1,TABLEAU:8,ARMOIRE:8,APPAREILS:7,TERRE:3,COTES:8};
g(0,'SECTION');g(2,'HEADER');g(9,'$ACADVER');g(1,'AC1009');g(9,'$INSUNITS');g(70,4);g(9,'$EXTMIN');g(10,0);g(20,0);g(9,'$EXTMAX');g(10,pw);g(20,ph);g(9,'$DWGCODEPAGE');g(3,'ANSI_1252');g(0,'ENDSEC');
g(0,'SECTION');g(2,'TABLES');g(0,'TABLE');g(2,'LTYPE');g(70,1);g(0,'LTYPE');g(2,'CONTINUOUS');g(70,0);g(3,'Solid line');g(72,65);g(73,0);g(40,'0.0');g(0,'ENDTAB');
g(0,'TABLE');g(2,'LAYER');g(70,Object.keys(LAY).length+1);g(0,'LAYER');g(2,'0');g(70,0);g(62,7);g(6,'CONTINUOUS');
for(const k in LAY){g(0,'LAYER');g(2,k);g(70,0);g(62,LAY[k]);g(6,'CONTINUOUS')}g(0,'ENDTAB');
g(0,'TABLE');g(2,'STYLE');g(70,1);g(0,'STYLE');g(2,'STANDARD');g(70,0);g(40,'0.0');g(41,'0.85');g(50,'0.0');g(71,0);g(42,'2.5');g(3,'txt');g(4,'');g(0,'ENDTAB');g(0,'ENDSEC');
g(0,'SECTION');g(2,'ENTITIES');
const poly=(pts,L,closed,w)=>{g(0,'POLYLINE');g(8,L);g(66,1);g(10,0);g(20,0);g(30,0);g(70,closed?1:0);if(w){g(40,w.toFixed(3));g(41,w.toFixed(3))}pts.forEach(p=>{g(0,'VERTEX');g(8,L);g(10,X(p[0]));g(20,Y(p[1]));g(30,0)});g(0,'SEQEND');g(8,L)};
for(const it of f.pg.it){if(!withFrame&&(it.L==='CADRE'||it.L==='CARTOUCHE'))continue;switch(it.t){
case 'l':if(it.w>=.7)poly([[it.x1,it.y1],[it.x2,it.y2]],it.L,false,it.w);else{g(0,'LINE');g(8,it.L);g(10,X(it.x1));g(20,Y(it.y1));g(30,0);g(11,X(it.x2));g(21,Y(it.y2));g(31,0)}break;
case 'r':poly([[it.x,it.y],[it.x+it.w,it.y],[it.x+it.w,it.y+it.h],[it.x,it.y+it.h]],it.L,true,it.fill?Math.min(it.w,it.h):0);break;
case 'c':if(it.fill){poly([[it.cx-it.r/2,it.cy],[it.cx+it.r/2,it.cy]],it.L,false,it.r)}g(0,'CIRCLE');g(8,it.L);g(10,X(it.cx));g(20,Y(it.cy));g(30,0);g(40,it.r.toFixed(3));break;
case 'p':poly(it.pts,it.L,it.closed);break;
case 'x':{const ha=it.a==='c'?1:it.a==='r'?2:0,va=it.v==='m'?2:0;g(0,'TEXT');g(8,it.L);g(10,X(it.x));g(20,Y(it.y));g(30,0);g(40,(it.h*.72).toFixed(3));g(1,enc(it.s));if(it.rot)g(50,90);g(41,'0.85');g(7,'STANDARD');if(ha)g(72,ha);if(ha||va){g(11,X(it.x));g(21,Y(it.y));g(31,0)}if(va)g(73,va)}}}
g(0,'ENDSEC');g(0,'EOF');return cp1252(o.join('\r\n')+'\r\n')}
const W1252={0x20AC:0x80,0x201A:0x82,0x192:0x83,0x201E:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x2C6:0x88,0x2030:0x89,0x160:0x8A,0x2039:0x8B,0x152:0x8C,0x17D:0x8E,0x2018:0x91,0x2019:0x92,0x201C:0x93,0x201D:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x2DC:0x98,0x2122:0x99,0x161:0x9A,0x203A:0x9B,0x153:0x9C,0x17E:0x9E,0x178:0x9F};
function cp1252(str){const out=[];for(const ch of str){const c=ch.codePointAt(0);if(c<0x80||(c>=0xA0&&c<=0xFF))out.push(c);else if(W1252[c])out.push(W1252[c]);else for(const k of '\\U+'+c.toString(16).toUpperCase().padStart(4,'0'))out.push(k.charCodeAt(0))}return new Uint8Array(out)}

/* ---------- zip (stockage) ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zip(files){const te=new TextEncoder(),now=new Date(),dd=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),tt=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
const loc=[],cen=[];let off=0;
for(const f of files){const nm=te.encode(f.name),data=typeof f.data==='string'?te.encode(f.data):f.data,c=crc32(data);
const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tt,true);h.setUint16(12,dd,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x0800,true);z.setUint16(10,0,true);z.setUint16(12,tt,true);z.setUint16(14,dd,true);z.setUint32(16,c,true);z.setUint32(20,data.length,true);z.setUint32(24,data.length,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);
loc.push(new Uint8Array(h.buffer),nm,data);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+data.length}
const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
const all=loc.concat(cen,[new Uint8Array(e.buffer)]),out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length}return out}

return{build,svg,pdf,dxf,zip,PER}})();
