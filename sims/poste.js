/* Atelier BT — poste de livraison HTA/BT : cellules, transformateur, local, ventilation, unifilaire, plan, coupe, consignation.
   Dimensions et pertes : valeurs typiques, à remplacer par celles du constructeur retenu et vérifier avec le distributeur. */
window.PST=(function(){
'use strict';
const nf=(x,d)=>{if(x==null||!isFinite(x))return '—';const a=Math.abs(x);if(d===undefined)d=a>=100?0:a>=10?1:2;return x.toLocaleString('fr-FR',{maximumFractionDigits:d})};
const DEF={type:'pref',alim:'artere',U:20,tech:'huile',Ih:300,neutre:'imp',ntr:1};
/* transformateurs : L × l × H (mm), masse (kg), huile (L), P0 et Pk (W) — ordres de grandeur, 20 kV ; pertes = plafonds écoconception (UE) 548/2014 modifié 2019/1783, niveau 2 (huile) */
const TRT={100:[1050,650,1250,450,150,130,1250],160:[1150,700,1300,600,190,189,1750],250:[1250,750,1400,850,250,270,2350],315:[1300,800,1450,950,280,324,2800],400:[1350,850,1500,1150,330,387,3250],500:[1450,900,1550,1350,380,459,3900],630:[1500,950,1600,1600,430,540,4600],800:[1650,1000,1700,2000,520,585,6000],1000:[1750,1050,1800,2400,600,693,7600],1250:[1850,1100,1900,2900,700,855,9500],1600:[1950,1200,2000,3500,850,1080,12000],2000:[2100,1300,2150,4300,1000,1305,15000],2500:[2250,1350,2300,5200,1200,1575,18500]};
const CELL={IM:{w:375,lab:'Arrivée / départ boucle',sub:'interrupteur-sectionneur + sectionneur de terre'},IMC:{w:500,lab:'Interrupteur avec TC',sub:'interrupteur + TC'},QM:{w:375,lab:'Protection transformateur',sub:'interrupteur-fusibles combiné'},PM:{w:375,lab:'Interrupteur-fusibles associés',sub:'interrupteur + fusibles sans percuteur'},DM1:{w:750,lab:'Disjoncteur',sub:'disjoncteur + relais de protection'},DM2:{w:750,lab:'Disjoncteur double sectionnement',sub:'disjoncteur + 2 sectionneurs'},CM:{w:375,lab:'Mesure de tension',sub:'TT protégés par fusibles'},CM2:{w:500,lab:'Mesure de tension (2 jeux)',sub:'TT protégés par fusibles'},GBC:{w:750,lab:'Comptage HTA',sub:'TC et TT de comptage'},GAM:{w:500,lab:'Arrivée de câbles',sub:'sans appareil de coupure, avec sectionneur de terre'},GAM2:{w:375,lab:'Remontée de câbles',sub:'sans appareil de coupure'},SM:{w:375,lab:'Sectionnement',sub:'sectionneur'},NSM:{w:750,lab:'Permutation normal / secours',sub:'2 interrupteurs motorisés + automatisme'},TM:{w:375,lab:'Alimentation des auxiliaires',sub:'TT de puissance'}};
const FUS=[6.3,10,16,20,25,31.5,40,50,63];
function trOf(Sn,tech){const ks=Object.keys(TRT).map(Number).sort((a,b)=>a-b);const k=ks.find(v=>v>=Sn)||ks[ks.length-1];const t=TRT[k];const dry=tech==='sec';
return{Sn:k,L:Math.round(t[0]*(dry?1.12:1)),l:Math.round(t[1]*(dry?1.15:1)),H:t[2]+(dry?120:0),m:Math.round(t[3]*(dry?0.95:1)),oil:dry?0:t[4],P0:Math.round(t[5]*(dry?1.6:1)),Pk:Math.round(t[6]*(dry?1.4:1)),dry}}
const Q0STD=[250,400,630,800,1000,1250,1600,2000,2500,3200,4000],PDC=[25,36,50,65,85,100];
function build(snap,set0){const C=snap&&snap.calc;if(!C||!C.tr)return null;const S=Object.assign({},DEF,set0||{}),t=C.tr,Sn0=t.Sn,U=S.U;S.ntr=+S.ntr===2?2:1;
const nT=S.ntr,trs=[];for(let i=0;i<nT;i++)trs.push(Object.assign(trOf(nT===1?Sn0:Sn0/2,S.tech),{id:'T'+(i+1)}));const tr=trs[0],Sn=tr.Sn,Stot=Sn*nT;
const InH=Sn*1000/(Math.sqrt(3)*U*1000),IB=Stot*1000/(Math.sqrt(3)*U*1000),InB=Sn*1000/(Math.sqrt(3)*400),cBT=nT===1&&InB<=2000,fusGen=nT===1&&IB<=45&&cBT,ptQM=nT===1?fusGen:2.2*InH<=63,fus=FUS.find(f=>f>=2.2*InH)||FUS[FUS.length-1],IccH=snap.opts.scc*1e6/(Math.sqrt(3)*U*1000);
const genBrk=!fusGen,needCM=S.neutre==='comp'&&genBrk,IhEff=S.neutre==='comp'?40:+S.Ih,relG=S.neutre==='comp'?'51 + PWH':'51/51N';
const cells=[];const add=(ty,id,role)=>cells.push(Object.assign({ty,id,role},CELL[ty]));
if(S.alim==='double')add('NSM','NSM','Arrivées en double dérivation : câble normal et câble de secours, permutation automatique');
else{add('IM','IM1','Arrivée boucle (côté 1)');if(S.alim==='artere')add('IM','IM2','Arrivée boucle (côté 2)')}
if(needCM)add('CM','CM','Mesure de tension (TT) : tension résiduelle pour la protection wattmétrique homopolaire (neutre compensé)');
if(!cBT||nT===2){add('DM1','DM1','Protection générale (relais '+relG+')');add('GBC','GBC','Comptage HTA')}
const ptRole=k=>ptQM?'Protection du transformateur '+trs[k].id+' (fusibles '+nf(fus,1)+' A)':'Protection du transformateur '+trs[k].id+' (disjoncteur'+(nT===1&&cBT?', protection générale, relais '+relG:'')+')';
add(ptQM?'QM':'DM1','PT',ptRole(0));if(nT===2)add(ptQM?'QM':'DM1','PT2',ptRole(1));
const load=Math.min(1.3,(t.Sd||0)/Stot);
/* disjoncteur(s) BT général(aux) */
let Q0=t.Q0,Ik=t.Q0.Ik,ucc=t.ucc;if(nT===2){ucc=Sn<=630?4:6;Ik=Sn/(Math.sqrt(3)*0.41*ucc/100)/1000;Q0={In:Q0STD.find(v=>v>=InB)||4000,pdc:PDC.find(v=>v>=Ik*1.05)||100,Ik}}
/* TGBT et comptage BT */
let tg=null;const tgb=snap.boards.find(b=>b.kind==='tgbt');if(tgb&&window.ARM){const A=window.ARM.build(snap,tgb.id,(snap.encl||{})[tgb.id]);if(A&&!A.fail)tg={W:A.E.W,H:A.E.H,D:A.E.D,code:tgb.code,lab:A.E.lab}}if(!tg)tg={W:800,H:2000,D:500,code:'TGBT',lab:'Armoire TGBT'};
const bt=S.type==='pref'?{W:nT===2?Math.max(1200,Math.min(2000,2*Math.max(600,Math.min(1000,tg.W)))):Math.max(600,Math.min(1000,tg.W)),H:1800,D:400,lab:nT===2?'Tableau BT du poste (Q01, Q02 et coupleur)':'Tableau BT du poste (Q0'+(cBT?' et comptage':'')+')',tgbt:false}:{W:nT===2?Math.max(tg.W,1600):tg.W,H:tg.H,D:tg.D,lab:'='+tg.code+' '+tg.lab+(nT===2?' (deux arrivées et coupleur)':''),tgbt:true};
/* implantation le long du mur du fond : transformateur(s) | cellules | BT */
const CL=350,GAP=400,COR=1200,TG=200,cw=cells.reduce((a,c)=>a+c.w,0),tzs=trs.map(x=>({w:x.L+2*450,d:x.l+600})),tzW=tzs.reduce((a,z)=>a+z.w,0)+(nT-1)*TG;
const need={L:CL+tzW+GAP+cw+GAP+bt.W+CL,D:Math.max(Math.max(...tzs.map(z=>z.d)),990+COR,50+bt.D+COR)};
let room,std=null;if(S.type==='pref'){for(const w of [2400,3000])for(let l=4000;l<=10000;l+=1000){if(!std&&l-300>=need.L&&w-300>=need.D)std={L:l,W:w}}if(!std)std={L:Math.max(10000,Math.ceil((need.L+300)/500)*500),W:Math.max(3000,Math.ceil((need.D+300)/100)*100),over:true};room={L:std.L-300,W:std.W-300,H:std.W>=3000?2550:2350,ext:std}}
else room={L:Math.ceil(need.L/100)*100,W:Math.ceil(need.D/100)*100,H:3000,ext:null};
tzs.forEach(z=>{z.d=Math.min(z.d,room.W)});const x0=CL,tzxs=[];let xx=x0;tzs.forEach(z=>{tzxs.push(xx);xx+=z.w+TG});const tz=tzs[0],tzx=tzxs[0],cx0=x0+tzW+GAP,btx=cx0+cw+GAP;
const cellX=id=>{let x=cx0;for(const c of cells){if(c.id===id)return x+c.w/2;x+=c.w}return x};const htaLs=trs.map((x,k)=>Math.ceil((Math.abs(cellX(k?'PT2':'PT')-(tzxs[k]+450+x.L/2))/1000+2.5)*1.1)),htaL=htaLs[0];
/* ventilation (par transformateur) : S = 0,18 P / √H */
const Ptr=(tr.P0+tr.Pk)/1000,Pact=(tr.P0+tr.Pk*load*load)/1000,Pq=0.3,P=Ptr+Pq,FREE=0.5,gw=Math.min(tr.L,1200)/1000,b0=(tr.oil?150:0)/1000;let g2=0.6,Hv,Sv,Sv2,g1;for(let i=0;i<4;i++){Hv=Math.max(0.5,room.H/1000-0.12-g2/2-(b0+tr.H/2000));Sv=0.18*P/Math.sqrt(Hv);Sv2=1.1*Sv;g2=Math.min(1.2,Math.max(0.3,Sv2/FREE/gw))}g1=Math.min(1.2,Math.max(0.3,Sv/FREE/gw));const grOk=Sv2/FREE/gw<=1.2;
const site=window.ARM&&window.ARM.site?window.ARM.site(snap,(snap.encl||{}).__site):null,Rp=site?site.R:null;
const rg=snap.opts.regime,sch=rg==='TT'?'TTN (ou TTS)':rg==='IT'?'ITR (ou ITN, ITS)':'TNR';
return{htaL,htaLs,Pact,FREE,gw,g1,g2,grOk,S,Sn,Stot,nT,U,InH,IB,InB,cBT,fusOk:fusGen,fusGen,ptQM,genBrk,needCM,relG,fus,IccH,cells,cw,tr,trs,load,tg,bt,room,need,tz,tzs,tzx,tzxs,cx0,btx,COR,Ptr,P,Hv,Sv,Sv2,Rp,IhEff,Up:Rp!=null?Rp*IhEff:null,sch,rg,Q0,Ik,link:nT===1?t.link:null,ucc}}

/* ---------- enregistreur de dessin (même format que ARM) ---------- */
function Rec(){const it=[],hits=[];return{it,hits,
l(x1,y1,x2,y2,k,w){if(k==='gy')it.push({t:'l',x1,y1,x2,y2,k:'gyb',w});it.push({t:'l',x1,y1,x2,y2,k:k||'ln',w})},
r(x,y,w,h,k,o){it.push(Object.assign({t:'r',x,y,w,h,k:k||'ln'},o||{}))},c(cx,cy,r,k){it.push({t:'c',cx,cy,r,k:k||'ln'})},
p(pts,k,closed){it.push({t:'p',pts,k:k||'ln',closed:!!closed})},x(x,y,s,h,k,o){if(s==null||s==='')return;it.push(Object.assign({t:'x',x,y,s:String(s),h,k:k||'tx'},o||{}))},hit(x,y,w,h,ref){hits.push({x,y,w,h,ref})}}}

/* ---------- symboles ---------- */
function sw(R,x,y,open,k,len){len=len||40;R.l(x,y,x,y+10,k||'ln',2);if(open)R.l(x,y+len-10,x-16,y+14,k||'ln',2.4);else R.l(x,y+len-10,x,y+10,k||'ln',2.4);R.l(x-6,y+10,x+6,y+10,k||'ln',2);R.l(x,y+len-10,x,y+len,k||'ln',2)}
function brk(R,x,y,open){sw(R,x,y,open);R.l(x-5,y+5,x+5,y+15,'ln',1.6);R.l(x+5,y+5,x-5,y+15,'ln',1.6)}
function earthSw(R,x,y,closed,k){R.l(x,y,x+22,y,k||'ln',1.6);if(closed)R.l(x+22,y,x+22,y+22,k||'ln',2.2);else R.l(x+22,y+22,x+34,y+6,k||'ln',2.2);earthSym(R,x+22,y+22)}
function earthSym(R,x,y){R.l(x-9,y,x+9,y,'ln',2);R.l(x-6,y+4,x+6,y+4,'ln',2);R.l(x-3,y+8,x+3,y+8,'ln',2)}
function fuse(R,x,y){R.r(x-6,y,12,26,'fz');R.l(x,y-4,x,y+30,'ln',1.4)}
function ct(R,x,y){R.c(x,y,8,'ctc')}
function vpis(R,x,y,on){for(let i=0;i<3;i++)R.c(x+i*11,y,4,on?'lampOn':'lampOff');R.x(x+11,y+14,'VPIS',8,'ts',{a:'c'})}

/* ---------- unifilaire du poste (vertical : barres HTA en haut, transformateur(s) sous la cellule de protection) ---------- */
function drawUni(M,st){st=st||{};const live=!!st.live,R=Rec(),cells=M.cells,CW=120,yb=92,cwd=c=>c.ty==='NSM'?CW*1.6:CW;const xs=[];let acc=40;cells.forEach(c=>{xs.push(acc+cwd(c)/2);acc+=cwd(c)});const xEnd=acc;
const pis=[cells.findIndex(c=>c.id==='PT')];if(M.nT===2)pis.push(cells.findIndex(c=>c.id==='PT2'));const ty=yb+360,txs=[xs[pis[0]]];if(M.nT===2)txs.push(Math.max(xs[pis[1]],txs[0]+330));
const W=Math.max(xEnd+40,txs[txs.length-1]+(M.nT===2?200:250)),H=ty+266;R.bounds={x:0,y:0,w:W,h:H};
const kPT=!live?'ln':st.PT==='F'?'live':st.PTst==='F'?'earthd':'dead',kTR=kPT,kBT=!live?'ln':st.PT==='F'?'live':st.maltb?'earthd':'dead',kTG=!live?'ln':(st.PT==='F'&&st.Q0==='F')?'live':'dead',kH=live?'live':'ln';
const alimT=M.S.alim==='artere'?'coupure d\'artère (boucle)':M.S.alim==='double'?'double dérivation (permutation automatique)':'simple dérivation';
R.x(14,24,'Poste de livraison '+(M.nT===2?'2 × '+M.Sn+' kVA':M.Sn+' kVA')+' · '+M.U+' kV / 410 V',16,'tb',{v:'b'});R.x(14,44,'comptage '+(M.cBT?'BT':'HTA')+' · '+alimT+' · neutre HTA '+(M.S.neutre==='comp'?'compensé':'impédant')+' · schéma '+M.sch,12,'ts',{v:'b'});
R.l(28,yb,xEnd+12,yb,live?'liveB':'busH',5);R.x(28,yb-28,'barres HTA '+M.U+' kV',11,'ts',{v:'b'});
const arr=(x,lab)=>{R.l(x,yb+255,x,yb+330,live?'liveC':'cabH',3.4);R.p([[x-8,yb+330],[x,yb+342],[x+8,yb+330]],'ln',true);R.x(x-6,yb+322,lab,10,'ts',{a:'r'})};
cells.forEach((c,i)=>{const x=xs[i],w=cwd(c);R.r(x-w/2+6,yb-22,w-12,330,'cellf');R.x(x-w/2+12,yb+294,c.id,13,'tb');R.hit(x-w/2+6,yb-22,w-12,330,'cell:'+c.id);
if(c.ty==='IM'){R.l(x,yb,x,yb+20,kH,2);sw(R,x,yb+20,st[c.id]==='O');R.l(x,yb+60,x,yb+255,kH,2);earthSw(R,x,yb+130,st[c.id+'st']==='F');vpis(R,x+14,yb+200,true);arr(x,'boucle')}
else if(c.ty==='NSM'){[[-34,'normal'],[34,'secours']].forEach(([d,lab],k)=>{const xx=x+d;R.l(xx,yb,xx,yb+20,kH,2);sw(R,xx,yb+20,k===1);R.r(xx+8,yb+28,16,14,'box');R.x(xx+16,yb+35,'M',9,'tb',{a:'c'});R.l(xx,yb+60,xx,yb+255,kH,2);earthSw(R,xx,yb+130,false);vpis(R,xx-12,yb+212,true);arr(xx,lab)});
 R.r(x-22,yb+82,44,22,'box');R.x(x,yb+93,'ATS',9,'tb',{a:'c'});R.x(x,yb+118,'permutation',8,'ts',{a:'c'})}
else if(c.ty==='CM'){R.l(x,yb,x,yb+20,kH,2);sw(R,x,yb+20,false);fuse(R,x,yb+70);R.l(x,yb+96,x,yb+130,kH,2);R.c(x,yb+140,9,'ctc');R.c(x,yb+152,9,'ctc');R.x(x+14,yb+146,'TT',10,'ts');R.l(x,yb+161,x,yb+190,'ln',1.6);earthSym(R,x,yb+190);R.x(x,yb+226,'tension',9,'ts',{a:'c'});R.x(x,yb+238,'résiduelle',9,'ts',{a:'c'});R.x(x,yb+250,'→ PWH',9,'ts',{a:'c'})}
else if(c.ty==='GBC'){R.l(x,yb,x,yb+255,kH,2);ct(R,x,yb+70);ct(R,x,yb+90);R.x(x+12,yb+80,'TC',10,'ts');R.l(x,yb+140,x+18,yb+140,'ln',1.4);R.c(x+28,yb+140,9,'ctc');R.c(x+28,yb+152,9,'ctc');R.x(x+42,yb+146,'TT',10,'ts');R.r(x-28,yb+200,56,36,'box');R.x(x,yb+218,'kWh',12,'tb',{a:'c'})}
else{const isQM=c.ty==='QM',isPT=c.id==='PT'||c.id==='PT2',open=st[c.id]==='O';R.l(x,yb,x,yb+20,kH,2);if(isQM){sw(R,x,yb+20,open);fuse(R,x,yb+70);R.x(x+10,yb+84,nf(M.fus,1)+' A',10,'ts')}else{brk(R,x,yb+20,open);ct(R,x,yb+76);R.r(x+14,yb+64,44,22,'box');R.x(x+36,yb+75,!isPT||(M.nT===1&&M.cBT)?M.relG:'51',8,'tb',{a:'c'})}
const kd=c.id==='PT'?kPT:kH;R.l(x,yb+(isQM?96:60),x,yb+255,kd,2);earthSw(R,x,yb+150,st[c.id+'st']==='F');vpis(R,x+14,yb+212,c.id==='PT'?!(live&&st.PT!=='F'):true);
if(c.id==='PT'&&st.lockHT){R.r(x-30,yb+34,14,12,'lock');R.x(x-23,yb+30,'condamné',9,'te',{a:'c',v:'b'})}
if(c.id==='PT')R.l(x,yb+255,x,ty,live?(kPT==='live'?'liveC':kPT):'cabH',3.4);else if(c.id==='PT2'){const t2=txs[1],k2=live?'liveC':'cabH';if(Math.abs(t2-x)<1)R.l(x,yb+255,x,ty,k2,3.4);else{R.l(x,yb+255,x,ty-36,k2,3.4);R.l(x,ty-36,t2,ty-36,k2,3.4);R.l(t2,ty-36,t2,ty,k2,3.4)}}else R.l(x,yb+255,x,yb+300,kH,2)}});
/* transformateur(s) et côté BT */
const by=ty+76;M.trs.forEach((T,k)=>{const tx=txs[k],a=k===0,cT=a?kTR:(live?'live':'ln'),cB=a?kBT:(live?'live':'ln'),cG=a?kTG:(live?'live':'ln');
R.c(tx,ty+22,22,cT==='ln'?'trc':'trc'+cT);R.c(tx,ty+54,22,cT==='ln'?'trc':'trc'+cB);R.hit(tx-26,ty-2,52,82,'tr');
const lx=tx+34;R.x(lx,ty+14,T.id+' '+T.Sn+' kVA',13,'tb');R.x(lx,ty+30,M.U+' kV / 410 V · Dyn11',10,'ts');R.x(lx,ty+44,'ucc '+M.ucc+' % · '+(T.dry?'sec':'huile, DGPT2'),10,'ts');
if(a&&live&&st.door==='open')R.x(lx,ty+60,'accès ouvert',10,'te');
R.l(tx-22,ty+30,tx-70,ty+30,'gy',2);R.l(tx-70,ty+30,tx-70,ty+52,'gy',2);earthSym(R,tx-70,ty+52);if(a)R.x(tx-80,ty+40,'masses',9,'tg',{a:'r'});
R.l(tx,by,tx,by+30,cB==='ln'?'cabB':cB,3);if(M.cBT){ct(R,tx,by+16);R.x(tx+12,by+16,'comptage BT',9,'ts')}
if(a&&live&&st.maltb){R.l(tx,by+26,tx-44,by+26,'gy',2);earthSym(R,tx-44,by+26);R.x(tx-54,by+20,'MALT-CC BT',9,'te',{a:'r'})}
const q=M.nT===2?'Q0'+(k+1):'Q0';brk(R,tx,by+30,a&&st.Q0==='O');R.x(tx+14,by+48,q+' '+M.Q0.In+' A',12,'tb');R.x(tx+14,by+62,'PdC '+M.Q0.pdc+' kA',9,'ts');if(a)R.hit(tx-30,by+26,80,48,'Q0');
if(a&&st.lockBT){R.r(tx-30,by+42,14,12,'lock');R.x(tx-34,by+48,'condamné',9,'te',{a:'r'})}
R.l(tx,by+70,tx,by+92,cG,2);const x1=M.nT===2?(a?tx-90:tx-130):tx-90,x2=M.nT===2?(a?tx+130:tx+90):tx+110;R.l(x1,by+92,x2,by+92,cG==='ln'?'busB':cG==='live'?'liveB':cG,5)});
const tR=txs[txs.length-1];if(M.nT===2){const m=(txs[0]+txs[1])/2,ka=live?'dead':'ln';R.l(txs[0]+130,by+92,m-16,by+92,ka,2);R.l(m+16,by+92,txs[1]-130,by+92,ka,2);R.r(m-16,by+84,32,16,'box');R.x(m,by+92,'QC',9,'tb',{a:'c'});R.x(m,by+112,'coupleur ouvert, verrouillé',9,'ts',{a:'c'});R.x(m,by+124,'avec Q01 et Q02',9,'ts',{a:'c'})}
R.x(tR+(M.nT===2?96:116),by+96,M.bt.tgbt?'TGBT':'vers TGBT',12,'tb',{v:'m'});
R.x(14,H-44,M.S.neutre==='comp'?'Neutre HTA compensé : protection wattmétrique homopolaire (PWH), courant de défaut ≈ 40 A (à confirmer).':'Neutre HTA impédant : courant de défaut à la terre Ih = '+M.S.Ih+' A (donné par le distributeur).',10,'ts',{v:'b'});
R.x(14,H-30,'Neutre BT relié à la terre au poste.',10,'ts',{v:'b'});R.x(14,H-14,M.rg==='TT'?'Masses BT sur une prise de terre séparée (TT).':'Masses du poste, neutre et masses BT sur la même prise de terre ('+M.sch+').',10,'ts',{v:'b'});
if(live){const lg=[['liveB','sous tension'],['earthd','à la terre'],['dead','hors tension']];lg.forEach((g,i)=>{const x=W-130,y=24+i*16;R.l(x,y,x+22,y,g[0],4);R.x(x+28,y,g[1],10,'ts')})}
return R}

/* ---------- plan et coupe du local (mm) ---------- */
function mk(R,x,y,n,u){R.c(x,y,u*0.62,'mk');R.x(x,y,String(n),u*0.78,'tmk',{a:'c'})}
const LEG=[[1,'Transformateur sur rails, galets bloqués'],[2,'Bac de rétention d\'huile (volume ≥ huile du transformateur)'],[3,'Grillage de protection et portillon verrouillé (clé du sectionneur de terre)'],[4,'Cellules HTA, face avant côté couloir'],[5,'Caniveau de câbles HTA (et fourreaux vers l\'extérieur)'],[6,'Tableau BT'],[7,'Couloir de manœuvre, libre de tout obstacle'],[8,'Porte d\'accès, ouverture vers l\'extérieur, serrure du distributeur'],[9,'Porte ou panneau de manutention du transformateur'],[10,'Entrée d\'air basse, dans la porte du transformateur (en pointillé sur la coupe : mur avant)'],[11,'Sortie d\'air haute, sur le mur opposé : l\'air traverse le transformateur en montant'],[12,'Ceinture de terre et barre de terre du poste'],[13,'Équipements de sécurité : tapis, gants, perche, VAT, schéma affiché']];
function drawPlan(M){const R=Rec(),rm=M.room,T=M.tr,wall=200;const Lo=rm.L+2*wall,Wo=rm.W+2*wall,u=Math.max(130,Lo/36),X=x=>wall+x,Y=y=>wall+y;
R.r(0,0,Lo,Wo,'wall');R.r(wall,wall,rm.L,rm.W,'floor');
dimL(R,wall,-u*1.4,wall+rm.L,nf(rm.L/1000,2)+' m',u);dimV(R,-u*1.4,wall,wall+rm.W,nf(rm.W/1000,2)+' m',u);
const try_=150,vw=M.gw*1000;M.trs.forEach((Tk,k)=>{const tz=M.tzs[k],tzx=M.tzxs[k],trx=tzx+450;R.r(X(tzx),Y(0),tz.w,tz.d,'tzone');R.l(X(tzx),Y(tz.d),X(tzx+tz.w),Y(tz.d),'grille',u*0.12);R.r(X(tzx+tz.w-900),Y(tz.d)-u*0.15,800,u*0.3,'gate');
if(Tk.oil)R.r(X(trx-100),Y(try_-100),Tk.L+200,Tk.l+200,'bac');R.r(X(trx),Y(try_),Tk.L,Tk.l,'trtop');for(let i=0;i<3;i++)R.c(X(trx+Tk.L*(0.3+i*0.2)),Y(try_+Tk.l*0.32),u*0.22,'bush');R.x(X(trx+Tk.L/2),Y(try_+Tk.l*0.68),Tk.id,u*1.1,'tb',{a:'c'});R.hit(X(trx),Y(try_),Tk.L,Tk.l,'tr');
R.r(X(trx+Tk.L/2),Y(400+k*60),M.cx0-100-(trx+Tk.L/2),200,'trench');R.r(X(trx-100),Y(rm.W)-10,Tk.L+200,wall+20,'door2');R.r(X(trx),-10,vw,wall+20,'vent');R.r(X(trx+Tk.L-vw),Y(rm.W)+wall/2-u*0.2,vw,u*0.4,'vent')});
let cx=M.cx0;M.cells.forEach(c=>{R.r(X(cx),Y(50),c.w,940,'cellp');R.x(X(cx+c.w/2),Y(50+470),c.id,Math.min(u*0.9,c.w/3.2),'tx',{a:'c',rot:-90});R.hit(X(cx),Y(50),c.w,940,'cell:'+c.id);cx+=c.w});
R.r(X(M.cx0-100),Y(250),M.cw+200,500,'trench');
R.r(X(M.btx),Y(50),M.bt.W,M.bt.D,'btp');R.x(X(M.btx+M.bt.W/2),Y(50+M.bt.D/2),'BT',Math.min(u,M.bt.W/3),'tx',{a:'c'});R.hit(X(M.btx),Y(50),M.bt.W,M.bt.D,'bt');
const cy=rm.W-M.COR,cx1=M.cx0-200,cx2=Math.min(rm.L-60,M.btx+M.bt.W+300);R.r(X(cx1),Y(cy),cx2-cx1,M.COR-40,'corr');R.x(X((cx1+cx2)/2),Y(cy+M.COR/2),'couloir '+nf(M.COR/1000,1)+' m',u*0.8,'tc',{a:'c'});
const dx=M.cx0+M.cw/2-450;R.r(X(dx),Y(rm.W)-10,900,wall+20,'door');R.l(X(dx),Y(rm.W)+wall,X(dx)+900*0.7,Y(rm.W)+wall+900*0.7,'swing',2);
R.p([[X(70),Y(70)],[X(rm.L-70),Y(70)],[X(rm.L-70),Y(rm.W-70)],[X(70),Y(rm.W-70)]],'gyz',true);R.r(X(M.cx0-300),Y(80),200,60,'pebar');R.hit(X(M.cx0-300),Y(80),200,60,'pe');
const sx=Math.min(rm.L-500,cx2+250);R.r(X(sx),Y(cy+150),300,M.COR-300,'safe');
/* repères (sur le premier transformateur) */
const tz=M.tz,trx=M.tzx+450;mk(R,X(trx+T.L*0.82),Y(try_+T.l*0.72),1,u);if(T.oil)mk(R,X(trx-100)+u*0.5,Y(try_+T.l+100)-u*0.6,2,u);mk(R,X(M.tzx+tz.w*0.5),Y(tz.d)+u*0.8,3,u);mk(R,X(M.cx0+M.cw/2),Y(50)+940+u*0.9,4,u);
mk(R,X((trx+T.L+M.cx0-100)/2),Y(500),5,u);mk(R,X(M.btx+M.bt.W/2),Y(50+M.bt.D)+u*0.9,6,u);mk(R,X(cx1)+u*0.9,Y(cy+M.COR/2),7,u);mk(R,X(dx+450),Y(rm.W)+wall+u*1.0,8,u);mk(R,X(trx-100)-u*0.9,Y(rm.W)+wall/2,9,u);
mk(R,X(trx+vw/2),-u*0.9,11,u);mk(R,X(trx+T.L-vw/2),Y(rm.W)+wall+u*1.0+0,10,u);mk(R,X(rm.L-70),Y(rm.W/2),12,u);mk(R,X(sx+150),Y(cy+M.COR/2),13,u);
R.x(0,-u*3.2,'Vue en plan',u*1.1,'tb',{v:'b'});R.bounds={x:-u*3,y:-u*4.2,w:Lo+u*4.2,h:Wo+u*6.6};return R}
function drawCoupe(M){const R=Rec(),rm=M.room,T=M.tr,wall=200,Lo=rm.L+2*wall,H=rm.H,u=Math.max(130,Lo/36),X=x=>wall+x,Z=z=>H-z;
R.r(0,0,Lo,H,'floor');R.r(0,-wall,Lo,wall,'wall');R.r(0,H,Lo,wall,'wall');R.r(0,0,wall,H,'wall');R.r(Lo-wall,0,wall,H,'wall');R.r(-u,H+wall,Lo+2*u,u*0.6,'soil');
const trx=M.tzx+450,base=T.oil?150:0;M.trs.forEach((Tk,k)=>{const tx0=M.tzxs[k]+450;if(Tk.oil)R.r(X(tx0-100),Z(150),Tk.L+200,150,'bac');
if(!Tk.dry){const th=Tk.H*0.72;R.r(X(tx0+Tk.L*0.11),Z(base+th),Tk.L*0.78,th,'trel');for(let i=0;i<7;i++)R.r(X(tx0)+Tk.L*0.04+i*Tk.L*0.92/6-15,Z(base+th*0.92),30,th*0.84,'fin');R.r(X(tx0+Tk.L*0.08),Z(base+th+60),Tk.L*0.84,60,'trel');
for(let i=0;i<3;i++){const bx=X(tx0+Tk.L*(0.3+i*0.2));R.r(bx-35,Z(base+th+60+260),70,260,'bush')}R.r(X(tx0+Tk.L*0.8),Z(base+th+180),120,120,'dgpt')}
else{R.r(X(tx0),Z(Tk.H),Tk.L,Tk.H,'trdry');for(let i=0;i<3;i++)R.r(X(tx0+Tk.L*(0.2+i*0.3))-Tk.l*0.17,Z(Tk.H*0.83),Tk.l*0.34,Tk.H*0.72,'coil')}
if(k>0){const vw=M.gw*1000;R.r(X(tx0),Z(200+M.g1*1000),vw,M.g1*1000,'ventc');R.r(X(tx0),Z(H-120),vw,M.g2*1000,'vent')}});
let cx=M.cx0;M.cells.forEach(c=>{R.r(X(cx),Z(1600),c.w,1600,'cellp');R.x(X(cx+c.w/2),Z(1600)-u*0.5,c.id,Math.min(u*0.8,c.w/3),'tb',{a:'c',v:'b'});cx+=c.w});
R.r(X(M.cx0-100),Z(0),M.cw+200,600,'trench');R.r(X(M.btx),Z(M.bt.H),M.bt.W,M.bt.H,'btp');
const vw=M.gw*1000,gl1=M.g1*1000,gl=M.g2*1000;R.r(X(trx),Z(200+gl1),vw,gl1,'ventc');R.r(X(trx),Z(H-120),vw,gl,'vent');
const hm=base+T.H/2,ho=H-120-gl/2,dxH=X(trx)-u*1.2;R.l(dxH,Z(hm),dxH,Z(ho),'dim',u*0.03);R.l(dxH-u*0.3,Z(hm),dxH+u*0.3,Z(hm),'dim',u*0.03);R.l(dxH-u*0.3,Z(ho),dxH+u*0.3,Z(ho),'dim',u*0.03);R.x(dxH-u*0.4,(Z(hm)+Z(ho))/2,'H = '+nf(M.Hv,2)+' m',u*0.75,'dimt',{a:'c',rot:-90});
R.l(X(trx)+vw/2,Z(200+gl1/2),X(trx)+vw/2,Z(H-120-gl/2),'air',u*0.05);R.p([[X(trx)+vw/2-u*0.3,Z(H-120-gl/2)+u*0.5],[X(trx)+vw/2,Z(H-120-gl/2)],[X(trx)+vw/2+u*0.3,Z(H-120-gl/2)+u*0.5]],'airh',true);
dimV(R,Lo+u*1.4,0,H,nf(H/1000,2)+' m',u);
mk(R,X(trx)+vw+u*0.8,Z(200+gl1/2),10,u);mk(R,X(trx)+vw+u*0.8,Z(H-120-gl/2),11,u);mk(R,X(trx+T.L*0.5),Z(base+T.H*0.36),1,u);mk(R,X(M.cx0+M.cw/2),Z(800),4,u);mk(R,X(M.cx0+M.cw/2),Z(-300),5,u);mk(R,X(M.btx+M.bt.W/2),Z(M.bt.H/2),6,u);
R.x(0,-wall-u*1.2,'Coupe face aux équipements',u*1.1,'tb',{v:'b'});R.bounds={x:-u*1.4,y:-wall-u*2.4,w:Lo+u*3.8,h:H+wall+u*4.4};return R}
function dimL(R,x1,y,x2,t,u){R.l(x1,y,x2,y,'dim',u*0.03);R.l(x1,y-u*0.3,x1,y+u*0.3,'dim',u*0.03);R.l(x2,y-u*0.3,x2,y+u*0.3,'dim',u*0.03);R.x((x1+x2)/2,y-u*0.25,t,u*0.8,'dimt',{a:'c',v:'b'})}
function dimV(R,x,y1,y2,t,u){R.l(x,y1,x,y2,'dim',u*0.03);R.l(x-u*0.3,y1,x+u*0.3,y1,'dim',u*0.03);R.l(x-u*0.3,y2,x+u*0.3,y2,'dim',u*0.03);R.x(x-u*0.25,(y1+y2)/2,t,u*0.8,'dimt',{a:'c',rot:-90,v:'b'})}

/* ---------- consignation du transformateur ---------- */
const CSTEPS=[['id','Identifier l\'ouvrage : poste, cellule de protection, transformateur (plans, repères)'],['q0o','Ouvrir le disjoncteur BT général Q0 (couper la charge)'],['q0l','Condamner Q0 en position ouverte'],['swo','Ouvrir l\'appareil HTA de la cellule de protection'],['swl','Condamner l\'appareil HTA en position ouverte'],['vath','Vérifier l\'absence de tension côté HTA (VPIS et détecteur)'],['stc','Fermer le sectionneur de terre : mise à la terre et en court-circuit HTA'],['vatb','Vérifier l\'absence de tension côté BT du transformateur'],['maltb','Poser la mise à la terre et en court-circuit côté BT'],['door','Ouvrir l\'accès au transformateur (clé libérée par le sectionneur de terre)']];
const DSTEPS=[['doorc','Refermer l\'accès au transformateur (la clé revient au sectionneur de terre)'],['maltbo','Retirer la mise à la terre BT'],['sto','Ouvrir le sectionneur de terre'],['swlo','Retirer la condamnation HTA'],['swc','Fermer l\'appareil HTA de la cellule de protection'],['q0lo','Retirer la condamnation BT'],['q0c','Fermer le disjoncteur BT Q0']];
function cState(){return{id:false,Q0:'F',lockBT:false,PT:'F',lockHT:false,vath:false,PTst:'O',vatb:false,maltb:false,door:'closed',IM1:'F',IM2:'F',done:{},err:0,log:[]}}
function cAct(s,a){const ok=m=>{s.done[a]=true;s.log.unshift({ok:true,m});return true},no=m=>{s.err++;s.log.unshift({ok:false,m});return false},warn=m=>{s.log.unshift({ok:'warn',m})};
switch(a){
case 'id':s.id=true;return ok('Ouvrage identifié : cellule PT (protection du transformateur), transformateur T1, disjoncteur BT Q0. On consigne le bon appareil.');
case 'im':return no('Les cellules d\'arrivée (IM, ou NSM en double dérivation) appartiennent au réseau du distributeur : on n\'y touche pas, il continue d\'alimenter les autres postes.');
case 'q0o':if(s.Q0==='O')return no('Q0 est déjà ouvert.');s.Q0='O';return ok('Q0 ouvert : plus de courant de charge, la manœuvre HTA se fera à vide.');
case 'q0l':if(s.Q0!=='O')return no('On ne condamne qu\'un appareil ouvert : ouvre d\'abord Q0.');s.lockBT=true;return ok('Q0 condamné (cadenas, pancarte) : personne ne peut le refermer.');
case 'swo':if(s.PT==='O')return no('L\'appareil HTA est déjà ouvert.');if(s.Q0==='F')warn('Ouverture en charge : l\'interrupteur sait couper le courant de charge, mais on coupe d\'abord côté BT (Q0) pour limiter l\'arc.');s.PT='O';return ok('Appareil HTA ouvert : le transformateur est séparé du réseau HTA.');
case 'swl':if(s.PT!=='O')return no('Condamner un appareil fermé n\'a pas de sens : ouvre-le d\'abord.');s.lockHT=true;return ok('Appareil HTA condamné en position ouverte.');
case 'vath':if(!s.id)return no('Identifie d\'abord l\'ouvrage : une VAT sur la mauvaise cellule ne protège personne.');if(s.PT!=='O'){s.err++;s.log.unshift({ok:false,m:'Tension présente côté HTA : l\'appareil de protection est fermé. Les voyants VPIS sont allumés.'});return false}if(!s.lockHT)warn('L\'appareil est ouvert mais pas condamné : quelqu\'un pourrait le refermer pendant l\'intervention.');s.vath=true;return ok('Absence de tension vérifiée côté HTA (VPIS éteints, détecteur testé avant et après).');
case 'stc':if(s.PT!=='O')return no('Verrouillage mécanique : le sectionneur de terre ne se ferme pas tant que l\'interrupteur est fermé (on mettrait le réseau en court-circuit).');if(!s.vath)return no('Règle de sécurité : jamais de mise à la terre sans vérification d\'absence de tension juste avant.');s.PTst='F';return ok('Sectionneur de terre fermé : le câble HTA du transformateur est à la terre et en court-circuit.');
case 'vatb':if(s.PT!=='O')return no('Tension présente côté BT : le transformateur est encore alimenté par la HTA.');if(s.Q0!=='O')return no('Ouvre Q0 : sinon le TGBT pourrait être réalimenté par une autre source (groupe, onduleur).');s.vatb=true;return ok('Absence de tension vérifiée aux bornes BT du transformateur.');
case 'maltb':if(!s.vatb)return no('Pas de mise à la terre BT sans vérification d\'absence de tension BT juste avant.');s.maltb=true;return ok('Mise à la terre et en court-circuit posée côté BT : le transformateur est encadré par deux mises à la terre.');
case 'door':if(s.PTst!=='F')return no('Serrure à clé : la clé de la porte du transformateur n\'est libérée que lorsque le sectionneur de terre est fermé.');if(!s.maltb)warn('La mise à la terre BT n\'est pas posée : un retour de tension par la BT reste possible.');s.door='open';return ok('Accès au transformateur ouvert. Consignation terminée : on délimite la zone et on remet l\'attestation de consignation au chargé de travaux.');
case 'doorc':if(s.door!=='open')return no('L\'accès est déjà fermé.');s.door='closed';return ok('Porte refermée et verrouillée : la clé est de nouveau disponible.');
case 'maltbo':if(s.door==='open')return no('Fin de travaux d\'abord : personnel sorti, outillage retiré, porte refermée.');if(!s.maltb)return no('Pas de mise à la terre BT posée.');s.maltb=false;return ok('Mise à la terre BT retirée.');
case 'sto':if(s.door==='open')return no('Verrouillage : la clé de la porte est prisonnière, le sectionneur de terre ne s\'ouvre que porte refermée.');if(s.PTst!=='F')return no('Le sectionneur de terre est déjà ouvert.');if(s.maltb)warn('La mise à la terre BT est encore posée.');s.PTst='O';return ok('Sectionneur de terre ouvert.');
case 'swlo':if(!s.lockHT)return no('Pas de condamnation HTA à retirer.');s.lockHT=false;return ok('Condamnation HTA retirée.');
case 'swc':if(s.PTst==='F')return no('Verrouillage mécanique : impossible de fermer l\'interrupteur tant que le sectionneur de terre est fermé.');if(s.lockHT)return no('L\'appareil est condamné : retire d\'abord la condamnation.');if(s.maltb)return no('La mise à la terre BT est encore posée : on mettrait le transformateur en court-circuit.');s.PT='F';s.vath=false;s.vatb=false;return ok('Appareil HTA fermé : le transformateur est sous tension, à vide.');
case 'q0lo':if(!s.lockBT)return no('Pas de condamnation BT à retirer.');s.lockBT=false;return ok('Condamnation BT retirée.');
case 'q0c':if(s.lockBT)return no('Q0 est condamné : retire d\'abord la condamnation.');if(s.Q0==='F')return no('Q0 est déjà fermé.');if(s.PT==='O')warn('Le transformateur n\'est pas encore sous tension : on remet d\'abord la HTA, puis la charge.');s.Q0='F';return ok('Q0 fermé : le TGBT est réalimenté. Déconsignation terminée.')}
return false}

return{build,drawUni,drawPlan,drawCoupe,LEG,DEF,CELL,CSTEPS,DSTEPS,cState,cAct,trOf,nf}})();
