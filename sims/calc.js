/* Atelier BT : étape 3 de l'étude — bilan de puissance, transformateur, protections, sections,
   chute de tension cumulée, courants de court-circuit, protection des personnes (méthode conventionnelle).
   Valeurs de tableaux d'après NF C 15-100 / IEC 60364-5-52 (à vérifier sur l'édition en vigueur). */
window.CALC=(()=>{
'use strict';
/* Paramètres de l'UTE C 15-500 (juillet 2003) : facteurs de tension c et de charge m, résistivités, réactance linéique */
const U0=230,UN=400,CMAX=1.05,CMIN=0.95,MLOAD=1.05,UMAX=CMAX*MLOAD*U0,UMIN=CMIN*MLOAD*U0,RHO0=18.51,RHO1=1.28*18.51,LAMBDA=0.08;
const Sr=S=>S===50?47.5:S;/* section réelle à prendre en compte pour 50 mm² (UTE C 15-500, tableau A6) */
const SPEstd=S=>S<=35?S:[16,25,35,50,70,95,120,150,185,240].find(v=>v>=S/2-1e-9)||S/2;/* PE : même section dans un câble G jusqu'à 35 mm², moitié au-delà (tableau 54C) */
const SEC=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300];
/* Courants admissibles, cuivre PR, NF C 15-100 tableau 52H (colonnes 4 à 9) et 52J (enterré) — repris dans l'UTE C 15-105, tableaux BD et BE */
const C52H1={1:[15.5,21,28,36,50,68,89,110,134,171,207,239,null,null,null,null],2:[17.5,24,32,41,57,76,96,119,144,184,223,259,299,341,403,464],3:[18.5,25,34,43,60,80,101,126,153,196,238,276,319,364,430,497],9:[null,null,null,null,null,null,161,200,242,310,377,437,504,575,679,783]};
/* 400 à 630 mm² : colonnes 5 à 8 du tableau 52H */
const C52HB={400:{5:656,6:754,7:825,8:940},500:{5:749,6:868,7:946,8:1083},630:{5:855,6:1005,7:1088,8:1254}};
const C52H={4:[19.5,27,36,48,63,85,112,138,168,213,258,299,344,392,461,530],5:[22,30,40,51,70,94,119,147,179,229,278,322,371,424,500,576],6:[23,31,42,54,75,100,127,158,192,246,298,346,395,450,538,621],7:[24,33,45,58,80,107,138,169,207,268,328,382,441,506,599,693],8:[26,36,49,63,86,115,149,185,225,289,352,410,473,542,641,741]};
const C52J={3:[31,41,53,66,87,113,144,174,206,254,301,343,387,434,501,565],2:[37,48,63,80,104,136,173,208,247,304,360,410,463,518,598,677]};
/* méthode de référence → colonne PR3 / PR2 ; pose D sous conduit enterré : × 0,80 (pose 61) */
const IZF={E:{3:C52H[6],2:C52H[8]},C:{3:C52H[5],2:C52H[7]},B1:{3:C52H[4],2:C52H[6]},D:{3:C52J[3].map(v=>Math.round(v*0.8*10)/10),2:C52J[2].map(v=>Math.round(v*0.8*10)/10)}};
const IZ={E:IZF.E[3],C:IZF.C[3],B1:IZF.B1[3],D:IZF.D[3]};
/* groupements : tableau 52N (BG1) réf. 1 enfermés, 2 simple couche sur paroi, 4 tablettes perforées ; enterré sous conduits jointifs : 52S (BK2) */
const KG={E:{1:1,2:.88,3:.82,4:.77,5:.75,6:.73,7:.73,8:.72,9:.72},C:{1:1,2:.85,3:.79,4:.75,5:.73,6:.72,7:.72,8:.71,9:.7},B1:{1:1,2:.8,3:.7,4:.65,5:.6,6:.55,7:.55,8:.5,9:.5,12:.45,16:.4,20:.4},D:{1:1,2:.87,3:.77,4:.72,5:.68,6:.65}};
const K1={10:1.15,15:1.12,20:1.08,25:1.04,30:1,35:.96,40:.91,45:.87,50:.82,55:.76,60:.71};
const MOD=[1,2,3,4,6,10,13,16,20,25,32,40,50,63,80,100,125],MCCB=[160,200,250,320,400,500,630,800,1000,1250,1600,2000,2500,3200,4000];
const PDC_MOD=[6,10,15,25,36,50],PDC_MCCB=[25,36,50,70,100,150];
const IS=[40,63,80,100,125,160,250,400,630,800,1000,1250,1600,2000,2500,3200];
const KM=[9,12,18,25,32,40,50,65,80,95,115,150,185,225,265,330,400,500,630,800];
const TRL=[100,160,250,315,400,500,630,800,1000,1250,1600,2000,2500];
const POSE={E:'E, chemin de câbles perforé',C:'C, fixé sur une paroi',B1:'B, sous conduit ou goulotte',D:'D, enterré sous conduit (sol à 20 °C, × 0,80)'};
/* outils des méthodes du guide UTE C 15-105, partagés avec les onglets Méthodes et Validation */
const corrX=S=>S>=300?1.3:S>=240?1.25:S>=185?1.2:S>=150?1.15:1;/* majoration de R pour la réactance (C.2.3.2) */
function lmaxConv(q){const rho=(q.rho||23)/1000;return 0.8*U0*Sr(q.S)*(q.n||1)*(q.alpha||1)*(q.al?0.63:1)/(rho*corrX(q.S)*(1+(q.m||1))*q.Ia)}/* longueur maximale, méthode conventionnelle (C.2.3.10, D.7.9) */
function compo(IkA,S,L,n){const Zc=corrX(S)*RHO0*L/((n||1)*Sr(S));const Ik=UMAX/Zc;return IkA*Ik/(IkA+Ik)}/* méthode de composition (C.2.2), kA */
function dUpct(ph,L,S,n,cos,Ib){const sin=Math.sqrt(Math.max(0,1-cos*cos));return 100*(ph==='mono'?2:1)*(RHO1*L/((n||1)*Sr(S))*cos+LAMBDA*L/(n||1)*sin)*Ib/(1000*U0)}/* chute de tension (UTE C 15-500 § 13), % */
/* fusibles (NF EN 60269) : loi approchée I^n × t = a (UTE C 15-500 § 7.2), n = 4 en gG, 4,55 en aM ; a = I1^n, I1 courant de fusion en 1 s
   gG : I1 du tableau A4 de l'UTE C 15-500 ; aM : I1 ≈ 10,87 In, valeur qui redonne les tableaux CG, DF et DC de l'UTE C 15-105 */
const GG=[2,4,6,10,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250];
const GG1={2:13,4:26,6:38,10:67,16:90,20:120,25:150,32:220,40:260,50:380,63:440,80:660,100:820,125:1180,160:1320,200:2000,250:2300,315:3300,400:4300,500:5700,630:7400,800:10500,1000:13000,1250:19400};
const AM=[2,4,6,8,10,12,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630],AM1=10.87,RHO2=1.6*18.51;
const fI1=(ty,In)=>{if(ty==='aM')return AM1*In;if(GG1[In])return GG1[In];const lo=GG.filter(v=>v<In).pop()||GG[0],hi=GG.find(v=>v>In)||GG[GG.length-1];if(lo===hi)return GG1[lo]*In/lo;const f=Math.log(In/lo)/Math.log(hi/lo);return Math.exp(Math.log(GG1[lo])+f*Math.log(GG1[hi]/GG1[lo]))};
const fN=ty=>ty==='aM'?4.55:4;
function fuseI(ty,In,t){return fI1(ty,In)*Math.pow(t,-1/fN(ty))}/* courant de fusion en t secondes */
function fuseT(ty,In,I){return Math.pow(fI1(ty,In)/I,fN(ty))}/* temps de fusion sous I */
function fuseIaCC(ty,In,S,k){const n=fN(ty),Ith=Math.pow(fI1(ty,In)*Math.pow((k||143)*Sr(S),-2/n),n/(n-2));return Math.max(Ith,fuseI(ty,In,5))}/* courts-circuits : fusion dans le temps que tient le câble, 5 s au plus (C.2.3.10) */
function fuseIaCI(ty,In,dist){const i=fuseI(ty,In,0.4);return dist?i/(ty==='aM'?1.53:1.88):i}/* contacts indirects : 0,4 s (circuit terminal 230 V) ou 5 s (distribution, D.7.4) */
const k3gG=In=>In<16?1.31:1.10;
const gGsel=mx=>{const i=GG.findIndex(v=>v>=mx-1e-9);return i<0?GG[GG.length-1]:GG[Math.min(GG.length-1,i+2)]};/* gG en tête d'un tableau : deux calibres au-dessus du plus gros départ aval (rapport ≈ 1,6, sélectivité entre fusibles) */
const ggMot=(ib,kd)=>GG.find(v=>v>=ib&&fuseI('gG',v,5)>=kd*ib)||GG[GG.length-1];/* gG devant un moteur : tenir le démarrage (kd × Ib pendant 5 s) *//* fusibles gG : Iz ≥ k3 In (UTE C 15-105, B.1.1) */
function lmaxFuse(q){/* longueur maximale, méthode conventionnelle avec fusible : Ia donné, ρ en mΩ·mm²/m */return 0.8*U0*Sr(q.S)*(q.n||1)*(q.alpha||1)/((q.rho/1000)*corrX(q.S)*(1+(q.m||1))*q.Ia)}
const KTH=143,DDRS=[30,100,300,500,1000,3000],XDG=0.30,X0G=0.06,KD={direct:6,yd:2};
const ksAuto=n=>n<=1?1:n<=3?0.9:n<=5?0.8:n<=9?0.7:0.6;
const kgOf=(pose,n)=>{const t=KG[pose];let v=1;Object.keys(t).map(Number).sort((a,b)=>a-b).forEach(k=>{if(k<=n)v=t[k]});return v};
const nf=(v,d)=>(Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d).replace('.',',');
const fS=s=>String(s).replace('.',',');
const up=(list,v)=>list.find(x=>x>=v-1e-9);
const fE=v=>v>=1e6?nf(v/1e6,2)+'·10⁶':v>=1e3?nf(v/1e3,1)+'·10³':nf(v,0);
function cableTxt(ph,neutral,S,n){const c=ph==='mono'?3:neutral?5:4;const b=S<=35?c+'G'+fS(S):(c-1)+'×'+fS(S)+' + PE';return n>1?n+' × ('+b+')':b}

/* canalisations électriques préfabriquées : canalisations fictives de référence de l'UTE C 15-500 (tableau A3), mΩ/m
   [In, phase Rb0 Rb1 Xb, ph-ph Rb0 Rb1 Rb2 Xb, ph-N Rb0 Rb1 Rb2 Xb, ph-PE Rb1 Rb2 Xb, Ip max kA] */
const CEPT=[[40,3.0,3.6,.77,5.0,6.0,7.2,1.5,5.0,6.0,7.2,1.9,3.6,4.3,1.65,7],[63,1.7,2.05,.70,2.83,3.4,4.08,1.4,2.83,3.4,4.08,1.75,2.1,2.5,1.50,9],[80,1.3,1.56,.63,2.17,2.6,3.12,1.2,2.17,2.6,3.12,1.60,1.6,1.92,1.35,13],[100,1.0,1.20,.56,1.67,2.0,2.40,1.1,1.67,2.0,2.40,1.40,1.24,1.49,1.20,15],
[160,.55,.66,.42,.92,1.10,1.32,.8,1.03,1.24,1.49,1.10,.70,.84,.90,22],[250,.33,.39,.28,.55,.66,.79,.6,.62,.74,.89,.75,.45,.54,.60,32],[400,.18,.21,.175,.30,.36,.43,.35,.33,.40,.48,.45,.28,.34,.375,46],[500,.14,.17,.126,.23,.28,.34,.25,.27,.32,.38,.30,.24,.29,.27,56],
[800,.08,.10,.070,.13,.16,.19,.14,.15,.18,.22,.20,.18,.22,.15,80],[1000,.06,.07,.065,.10,.12,.144,.13,.12,.14,.16,.19,.16,.19,.12,100],[1600,.035,.04,.041,.06,.07,.084,.08,.07,.08,.10,.10,.135,.162,.075,140],[2000,.025,.03,.030,.04,.05,.060,.06,.046,.055,.068,.08,.125,.150,.052,175],[2500,.020,.024,.020,.03,.04,.048,.04,.037,.045,.054,.06,.12,.144,.037,200]];
const CEP=CEPT.map(r=>r[0]);
function cepData(I){const r=CEPT.find(x=>x[0]===I)||CEPT[CEPT.length-1];return{In:r[0],R0:r[1],R1:r[2],X:r[3],pp:{R1:r[5],X:r[7]},pn:{R1:r[9],X:r[11]},pe:{R1:r[12],X:r[14]},Ip:r[15],A:Math.round(r[0]/2.2)}}
const crest=I=>I<=5?1.5:I<=10?1.7:I<=20?2:I<=50?2.1:2.2;/* facteur de crête n (UTE C 15-500, tableau 9) */
function run(I){
const o=I.opts,B=new Map(I.boards.map(b=>[b.id,b])),R={boards:{},deps:{},alerts:[],hyp:[],scc:o.scc,res:o.res};
const k1=K1[o.T]||1,pose=o.pose||'E';
// ---------- 1. bilan de puissance, de l'aval vers l'amont ----------
const busy=new Set();
function bil(b){if(R.boards[b.id])return R.boards[b.id];if(busy.has(b.id))return{Pi:0,Pu:0,P:0,Q:0,S:0,I:0,cos:1,n:0,ks:1};busy.add(b.id);
let Pi=0,Pu=0,Q=0,n=0;
for(const d of b.deps){if(d.kind==='spare')continue;n++;
if(d.kind==='rec'){const m=d.m,pa=m.P/(m.eta||1),cos=Math.min(1,m.cos||1),pu=pa*(m.ku==null?1:m.ku),tan=Math.tan(Math.acos(cos));Pi+=pa;Pu+=pu;Q+=pu*tan;
d._ib=m.ph==='mono'?pa*1000/((m.U||230)*cos):pa*1000/(Math.sqrt(3)*(m.U||400)*cos);d._cos=cos;d._pa=pa}
else if(d.kind==='board'){const c=B.get(d.ref);if(c){const r=bil(c);Pi+=r.Pi;Pu+=r.P;Q+=r.Q;d._ib=r.I;d._cos=r.cos;d._pa=r.P}}}
const ks=b.ks&&b.ks!=='auto'?+b.ks:ksAuto(n),P=ks*Pu,Qd=ks*Q,S=Math.hypot(P,Qd),Ib=S*1000/(Math.sqrt(3)*UN);
return R.boards[b.id]={Pi,Pu,ks,ksAuto:!(b.ks&&b.ks!=='auto'),n,P,Q:Qd,S,cos:S>0?P/S:1,I:Ib}}
const root=I.boards.find(b=>b.kind==='tgbt');if(!root)return R;
I.boards.forEach(bil);const rb=R.boards[root.id];
if(o.qc>0){rb.Qbefore=rb.Q;rb.cosBefore=rb.cos;rb.Sbefore=rb.S;rb.qc=+o.qc;rb.Q=Math.max(0,rb.Q-o.qc);rb.S=Math.hypot(rb.P,rb.Q);rb.cos=rb.S>0?rb.P/rb.S:1;rb.I=rb.S*1000/(Math.sqrt(3)*UN)}
// ---------- 2. transformateur et source ----------
const dry=I.trTech==='sec',Sneed=rb.S*(1+o.res/100),Sn=o.trS==='auto'||!o.trS?(up(TRL,Sneed)||TRL[TRL.length-1]):+o.trS,ucc=dry?6:Sn<=630?4:6,Itr=Sn*1000/(Math.sqrt(3)*UN);
/* UTE C 15-500 § 6.2 : ZQ = (m Un)² / SkQ, XQ = 0,995 ZQ, RQ = 0,1 XQ ; ZT = (m Un)² ukr / SrT, RT = 0,31 ZT, XT = 0,95 ZT */
const mU2=(MLOAD*UN)*(MLOAD*UN),Za=mU2/(o.scc*1e6)*1000,Xa=0.995*Za,Ra=0.1*Xa,Zt=ucc/100*mU2/(Sn*1000)*1000,Rt=0.31*Zt,Xt=0.95*Zt;
const ik=(r,x)=>UMAX/Math.hypot(r,x);// Ik3 max en kA (r, x en mΩ) : c max × m × U0 / Z
R.tr={Sd:rb.S,Sneed,Sn,ucc,dry,In:Itr,load:Sneed/Sn,Za,Ra,Xa,Zt,Rt,Xt,auto:o.trS==='auto'||!o.trS};
if(Sneed>Sn)R.alerts.push({key:'tr',lvl:'err',msg:'Transformateur de '+Sn+' kVA trop faible : il faut '+nf(Sneed,0)+' kVA avec la réserve.'});
// ---------- dimensionnement d'une liaison ----------
const lim=d=>d.kind==='board'||d.kind==='tr'?3:(d.m&&d.m.type==='eclairage'?6:8);
function cepLink(d,ctx,In,Im,ph,neutral,cos,Ib,L,over){const lines=[],sin=Math.sqrt(1-cos*cos),rep=over.cep==='rep',b=ph==='mono'?2:1,T=o.T||30,kt=T<=30?1:Math.max(0.7,1-0.01*(T-30)),rg=o.regime;
const BB=I.boards.find(x=>x.id===d.ref),nT=rep?Math.max(1,BB?BB.deps.filter(x=>x.kind!=='spare').length:4):1,Kc=rep?(nT+1)/(2*nT):1;
let j=CEP.findIndex(v=>v*kt>=In-1e-9);if(j<0)j=CEP.length-1;const j0=j;
const dUof=c=>100*b*((ph==='mono'?0.5*c.pn.R1:c.R1)*L*cos+(ph==='mono'?0.5*c.pn.X:c.X)*L*sin)*Kc*Ib/(1000*U0);
const alpha=rg==='IT'?(neutral?0.5:0.86):1,ttN=neutral||ph==='mono',L0=Math.max(L,0.1);
const lp=c=>rg==='TT'?(ttN?{U:UMIN,R0:ctx.Rn,X0:ctx.Xn,r:c.pn.R1,x:c.pn.X,kind:'n'}:{U:UMIN*Math.sqrt(3)/2,R0:ctx.Rp1,X0:ctx.X,r:0.5*c.pp.R1,x:0.5*c.pp.X,kind:'2'}):{U:UMIN*alpha,R0:ctx.Rf,X0:ctx.Xf,r:c.pe.R1,x:c.pe.X,kind:'pe'};
const IdOf=c=>{const q=lp(c);return 1000*q.U/Math.hypot(q.R0+q.r*L0,q.X0+q.x*L0)},LmaxOf=c=>{const q=lp(c),Zt=1000*q.U/Im,a=q.r*q.r+q.x*q.x,bb=2*(q.R0*q.r+q.X0*q.x),cc=q.R0*q.R0+q.X0*q.X0-Zt*Zt;return cc>=0?0:(-bb+Math.sqrt(bb*bb-4*a*cc))/(2*a)};
let why='courant';const target=lim(d)-ctx.dU;while(j<CEP.length-1&&dUof(cepData(CEP[j]))>Math.max(target,0.0001)){j++;why='chute de tension'}
while(j<CEP.length-1&&IdOf(cepData(CEP[j]))<Im&&!rep){j++;why='longueur maximale (Lmax)'}
const Ic=CEP[j],c=cepData(Ic),dU=dUof(c),Id=IdOf(c),Lmax=LmaxOf(c),q=lp(c),nC=crest(ctx.Ik),Ipp=nC*ctx.Ik,okIp=Ipp<=c.Ip;
const f=rep?0.5:1,next={R:ctx.R+c.R0*L*f,X:ctx.X+c.X*L*f,Rp1:ctx.Rp1+c.R1*L*f,Rf:ctx.Rf+c.pe.R1*L*f,Xf:ctx.Xf+c.pe.X*L*f,Rn:ctx.Rn+c.pn.R1*L*f,Xn:ctx.Xn+c.pn.X*L*f};
lines.push('Canalisation électrique préfabriquée '+(rep?'à charges réparties ('+nT+' dérivations)':'alimentant une charge en bout')+' : calibre ≥ In / k1 = '+nf(In,1)+' / '+nf(kt,2)+' (ambiance '+T+' °C, courant assigné Inc donné à 30 °C) → '+CEP[j0]+' A'+(j>j0?', relevé à '+Ic+' A ('+why+')':'')+'.');
lines.push('Canalisation de référence '+Ic+' A de l\'UTE C 15-500 (tableau A3, valeurs fictives servant à vérifier les logiciels) : phase Rb0 = '+nf(c.R0,3)+', Rb1 = '+nf(c.R1,3)+', Xb = '+nf(c.X,3)+' mΩ/m ; boucle phase-PE Rb1 = '+nf(c.pe.R1,3)+', Xb = '+nf(c.pe.X,3)+' mΩ/m ; Ip max = '+c.Ip+' kA. À remplacer par le catalogue du constructeur.');
lines.push('Chute de tension : ΔU = '+b+' × (Rb1 L cos φ + Xb L sin φ) × Ib'+(rep?' × Kc, Kc = (n + 1) / 2n = '+nf(Kc,2)+' pour '+nT+' dérivations réparties':'')+' = '+nf(dU,2)+' % ; cumulée '+nf(ctx.dU+dU,2)+' % (limite '+lim(d)+' %).');
lines.push((q.kind==='pe'?'Courant de défaut phase-PE en bout':'Court-circuit minimal en bout')+' (méthode des impédances, boucle '+(q.kind==='pe'?'phase-PE':q.kind==='n'?'phase-neutre':'biphasée')+' de la canalisation) : '+(q.kind==='pe'?'If':'Ik min')+' = '+nf(Id,0)+' A ; Im = '+nf(Im,0)+' A → '+(Id>=Im?'la protection coupe à temps.':rep?'chaque dérivation est protégée par son propre appareil, à vérifier dérivation par dérivation.':'trop faible.')+' Lmax = '+nf(Lmax,0)+' m.');
lines.push('Efforts électrodynamiques (UTE C 15-500 § 10) : Icc au départ '+nf(ctx.Ik,1)+' kA × facteur de crête n = '+nf(nC,1)+' → Ip présumé '+nf(Ipp,1)+' kA '+(okIp?'≤':'>')+' Ip max '+c.Ip+' kA'+(okIp?' : correct.':' : disjoncteur limiteur obligatoire, avec Ip limité ≤ '+c.Ip+' kA (courbes de limitation du constructeur).'));
return{cep:{In:Ic,rep,kt,Kc,nT,R1:c.R1,R0:c.R0,X:c.X,pe:c.pe,Ip:c.Ip,crest:nC,Ipp,okIp,Icw:null,okIcw:okIp},th:{ok:okIp,okPe:true,cep:true,I2t:0,Smin:0,te:0,Spe:c.A,SpeMin:0,tPe:0},pose:'CEP',Ib,cos,sin,L,ph,Izreq:In/kt,Sth:c.A,nth:1,IzTh:Ic*kt,Sdu:c.A,ndu:1,Izt:Ic,m:1,S:c.A,n:1,Iz:Ic*kt,k:kt,k1:kt,g:1,fs:1,group:1,dU,dUcum:ctx.dU+dU,lim:lim(d),Id,Im,Lmax,loop:{R:q.R0+q.r*L0,X:q.X0+q.x*L0,R0:q.R0,X0:q.X0,U:q.U,kind:q.kind,alpha},why,cable:'Canalisation préfabriquée '+Ic+' A',R:next.R,X:next.X,ctx:next,Ik_end:ik(next.R,next.X),lines,over:false}}
function link(d,ctx,In,Im,ph,neutral,cos,Ib,L,group,over,dc,fz){if(over&&over.cep)return cepLink(d,ctx,In,Im,ph,neutral,cos,Ib,L,over);const lines=[];const Ireq=fz?fz.Iov:In;const sin=Math.sqrt(1-cos*cos);const ps=over&&over.pose&&IZ[over.pose]?over.pose:pose,bur=ps==='D',nc=ph==='mono'?2:3,T=IZF[ps][nc],rg=o.regime,NMAX=4;
const kt=bur?1:k1,gOf=nn=>o.grp!=='auto'?+o.grp:bur?(KG.D[Math.min(6,nn)]||KG.D[6]):kgOf(ps,Math.max(1,(group||1)-1+nn)),fsOf=nn=>nn>1?0.8:1,kOf=nn=>kt*gOf(nn)*fsOf(nn);
const thOk=(j,nn)=>nn*T[j]*kOf(nn)>=Ireq-1e-9&&(nn===1||SEC[j]>=95),first=nn=>T.findIndex((z,j)=>thOk(j,nn));
let n=1,i=-1;
if(over&&over.S){i=SEC.indexOf(+over.S);n=over.n||1}else{for(n=1;n<=NMAX;n++){i=first(n);if(i>=0)break}}
const noFit=i<0;if(noFit){i=SEC.length-1;n=NMAX;R.alerts.push({key:d.key||'tr',lvl:'err',msg:(d.kind==='tr'?'Liaison transformateur → TGBT':(d.label||'Départ'))+' : '+nf(Ireq,0)+' A, même 4 câbles de 300 mm² en parallèle ne suffisent pas (UTE C 15-105 : 4 câbles au plus, fs = 0,8). Choisis une canalisation préfabriquée pour cette liaison, ou des câbles unipolaires posés en trèfle de façon symétrique (fs = 1, à justifier).'})}
const kTh=kOf(n),gTh=gOf(n);
lines.push('Facteurs de correction : k1 = '+nf(kt,2)+(bur?' (sol à 20 °C, câble enterré)':' (ambiance '+o.T+' °C, PR, tableau 52K)')+', k2 = '+nf(gTh,2)+(o.grp!=='auto'?' (valeur imposée)':bur?(n>1?' ('+n+' conduits jointifs, tableau 52S)':' (un conduit, pas de câble voisin)'):' ('+((group||1)-1+n)+' circuit'+(((group||1)-1+n)>1?'s':'')+' sur le tronçon le plus chargé du chemin de câbles'+(n>1?', dont les '+n+' câbles en parallèle':'')+', tableau 52N)')+(n>1?', fs = 0,8 (câbles multiconducteurs en parallèle, UTE C 15-105 B.6)':'')+' ; k = '+nf(kTh,2)+'.');
lines.push('Courant admissible requis : '+(fz?(fz.ty==='gG'&&!fz.mot?'Iz ≥ k3 In / k = '+nf(fz.k3,2)+' × '+In+' / '+nf(kTh,2):'Iz ≥ Ir / k = '+nf(fz.Ir,1)+' / '+nf(kTh,2)):'Iz ≥ In / k = '+nf(In,1)+' / '+nf(kTh,2))+' = '+nf(Ireq/kTh,1)+' A'+(n>1?', soit '+nf(Ireq/(n*kTh),1)+' A par câble':'')+' (pose '+POSE[ps]+(over&&over.pose?', choisie pour ce câble':'')+' ; '+(nc===2?'monophasé : 2 conducteurs chargés, colonne PR2':'3 conducteurs chargés, colonne PR3')+' du tableau '+(bur?'52J':'52H')+').');
const dUof=(S,nn)=>dUpct(ph,L,S,nn,cos,Ib);
const iTh=i,nTh=n;lines.push('Section thermique : '+(n>1?n+' × ':'')+fS(SEC[i])+' mm², Iz tableau = '+(n>1?n+' × ':'')+T[i]+' A, Iz corrigé = '+nf(n*T[i]*kTh,1)+' A'+(over&&over.S?' (section imposée)':'')+'.');
let why='thermique';const L0=Math.max(L,0.1);
const bump=()=>{if(i<SEC.length-1){i++;return true}if(n<NMAX){n++;i=Math.max(SEC.indexOf(95),first(n));if(i<0)i=SEC.length-1;return true}return false};
if(!(over&&over.S)){const target=lim(d)-ctx.dU;if(target>0.05)while(dUof(SEC[i],n)>Math.max(target,0.0001)){if(!bump())break;why='chute de tension'}}
const iDu=i,nDu=n;
/* boucle de défaut en bout de ligne : méthode des impédances (UTE C 15-500 § 11 et § 12.3) */
const alpha=rg==='IT'?(neutral?0.5:0.86):1,ttN=neutral||ph==='mono';
/* fusibles : ρ2 = 1,6 ρ0 pour les courants minimaux de court-circuit et les défauts coupés en 5 s (le conducteur s'échauffe pendant la fusion), ρ1 pour les défauts coupés en 0,4 s */
const rSc=fz?RHO2:RHO1,rF=fz&&fz.t0>=5?RHO2:RHO1;
const loopSC=(S,nn)=>{const rp=rSc/(nn*Sr(S)),x=LAMBDA/nn;return ttN?{U:UMIN,R0:ctx.Rn,X0:ctx.Xn,r:2*rp,x:2*x,kind:'n'}:{U:UMIN*Math.sqrt(3)/2,R0:ctx.Rp1,X0:ctx.X,r:rp,x,kind:'2'}};
const loop=(S,nn)=>{if(rg==='TT')return loopSC(S,nn);const rp=rF/(nn*Sr(S)),x=LAMBDA/nn,rpe=rF/(nn*Sr(SPEstd(S)));return{U:UMIN*alpha,R0:ctx.Rf,X0:ctx.Xf,r:rp+rpe,x:2*x,kind:'pe'}};
const Iof=(c)=>1000*c.U/Math.hypot(c.R0+c.r*L0,c.X0+c.x*L0);
const IdOf=(S,nn)=>Iof(loop(S,nn)),IscOf=(S,nn)=>Iof(loopSC(S,nn));
const IaSC=(S,nn)=>fz?fuseIaCC(fz.ty,fz.In,S,KTH*nn):Im;
const scOnly=!!(fz&&(fz.ty==='aM'||fz.mot));/* fusibles qui ne protègent que contre les courts-circuits */
const thr=(S,nn)=>!fz?Im:rg==='TT'?(scOnly?IaSC(S,nn):0):fz.Ia;
const sc2=scOnly&&rg!=='TT';
const LmaxOf=(c,Ia)=>{if(!(Ia>0))return null;const Zt=1000*c.U/Ia,a=c.r*c.r+c.x*c.x,b=2*(c.R0*c.r+c.X0*c.x),cc=c.R0*c.R0+c.X0*c.X0-Zt*Zt;if(cc>=0)return 0;return(-b+Math.sqrt(b*b-4*a*cc))/(2*a)};
const fail=(S,nn)=>IdOf(S,nn)<thr(S,nn)||(sc2&&IscOf(S,nn)<IaSC(S,nn));
if(!(over&&over.S)&&d.kind!=='tr'){while(fail(SEC[i],n)){if(!bump())break;why='longueur maximale (Lmax)'}}
const S=SEC[i],k=kOf(n),g=gOf(n),Iz=n*T[i]*k,dU=dUof(S,n),Id=IdOf(S,n),Spe=SPEstd(S),m=S/Spe,lp=loop(S,n),ImE=thr(S,n);
let Lmax=LmaxOf(lp,ImE);let sc=null;if(sc2||(fz&&rg==='TT')){const c=loopSC(S,n),Ia=IaSC(S,n),I=Iof(c);sc={I,Ia,ok:I>=Ia,Lmax:LmaxOf(c,Ia),t:fuseT(fz.ty,fz.In,I),info:!scOnly,chk:sc2};if(sc2&&sc.Lmax!=null)Lmax=Lmax==null?sc.Lmax:Math.min(Lmax,sc.Lmax)}
const Srr=Sr(S),rp0=RHO0*L/(n*Srr),rp1=RHO1*L/(n*Srr),xx=LAMBDA*L/n,rpe=RHO1*L/(n*Sr(Spe));
const next={R:ctx.R+rp0,X:ctx.X+xx,Rp1:ctx.Rp1+rp1,Rf:ctx.Rf+rp1+(d.kind==='tr'?0:rpe),Xf:ctx.Xf+(d.kind==='tr'?xx:2*xx),Rn:ctx.Rn+2*rp1,Xn:ctx.Xn+2*xx};
const Rend=next.R,Xend=next.X;
lines.push('Section retenue : '+(n>1?n+' × ':'')+fS(S)+' mm² ('+why+') ; câble U1000 R2V '+cableTxt(ph,neutral,S,n)+', L = '+nf(L,0)+' m'+(n>NMAX-1&&why!=='thermique'||n===NMAX?' (4 câbles en parallèle au plus : au-delà, préférer une canalisation préfabriquée)':'')+'.');
const uV=dU*U0/100;
lines.push('Chute de tension (UTE C 15-500 § 13) : u = '+(ph==='mono'?'2':'1')+' × (ρ1 L / S × cos φ + λ L × sin φ) × Ib = '+(ph==='mono'?'2':'1')+' × (23,69 × '+nf(L,0)+' / '+(n>1?n+'×':'')+fS(Srr)+' × '+nf(cos,2)+' + 0,08 × '+nf(L,0)+(n>1?' / '+n:'')+' × '+nf(sin,2)+') × '+nf(Ib,1)+' A / 1000 = '+nf(uV,2)+' V, soit '+nf(dU,2)+' % de 230 V ; cumulée depuis le transformateur : '+nf(ctx.dU+dU,2)+' % (limite '+lim(d)+' %'+(lim(d)===3?', choix de conception pour la distribution':d.m&&d.m.type==='eclairage'?', éclairage':', autres usages')+').');
// contrainte thermique : énergie laissée passer par la protection ≤ k² S²
const IkA=ctx.Ik*1000,te=dc==='mod'||dc==='djm'?(In>63?0.0015:0.0008):dc==='mccb'?0.003:0.03,I2t=fz?0.25*fz.I1*fz.I1:IkA*IkA*te,Sth2=Math.sqrt(I2t)/(KTH*n),okTh=S>=Sth2-1e-9;
const tPe=fz?Math.min(5,fuseT(fz.ty,fz.In,Math.max(Id,1))):dc==='mod'||dc==='djm'?0.02:0.1,IfPe=rg==='TT'?0:Id,I2tPe=(IfPe/n)*(IfPe/n)*tPe,SpeMin=Math.sqrt(I2tPe)/KTH,okPe=rg==='TT'||Id<ImE||Spe>=SpeMin-1e-9;
const th={I2t,te,Smin:Sth2,ok:okTh,Spe,tPe,I2tPe,SpeMin,okPe};
lines.push('Contrainte thermique : au court-circuit maximal ('+nf(ctx.Ik,1)+' kA), la protection laisse passer I²t ≈ '+fE(I2t)+' A²s ('+(fz?'fusible limiteur, I²t de fonctionnement pris à 0,25 I1², ordre de grandeur prudent à remplacer par la valeur du constructeur':dc==='acb'?'disjoncteur non limiteur, ≈ 30 ms':'appareil limiteur, ordre de grandeur')+'). Il faut k² S² ≥ I²t, k = 143 (cuivre PR) : S ≥ √I²t / k = '+nf(Sth2,2)+' mm²'+(n>1?' par câble':'')+' → '+(okTh?fS(S)+' mm² convient.':fS(S)+' mm² ne tient pas.')+(rg==='TT'?' PE : en TT, le courant de défaut est limité par les prises de terre, pas de contrainte sur le PE.':' PE '+fS(Spe)+' mm²'+(n>1?' par câble':'')+' au courant de défaut If ('+(fz?'fusion en '+nf(tPe,tPe<1?2:1)+' s':Id>=Im?'coupé en '+nf(tPe*1000,0)+' ms':'non coupé par le magnétique')+') : S PE ≥ '+nf(SpeMin,2)+' mm²'+(okPe?' : correct.':' : insuffisant.')));
const fl=v=>nf(v,v<10?2:1),Zl=Math.hypot(lp.R0+lp.r*L0,lp.X0+lp.x*L0);
const rC=rg==='TT'?rSc:rF,conv=rg==='TT'?(ttN?0.8*U0*1000/(2*rC*L0/(n*Srr)):0.8*U0*Math.sqrt(3)/2*1000/(rC*L0/(n*Srr))):0.8*alpha*U0*1000/(rC*L0*(1/(n*Srr)+1/(n*Sr(Spe))));
lines.push((lp.kind==='pe'?'Courant de défaut phase-PE en bout de ligne'+(rg==='IT'?' (double défaut IT, '+(neutral?'neutre distribué, α = 0,5':'neutre non distribué, α = 0,86')+')':' (TN)'):lp.kind==='n'?'Court-circuit minimal phase-neutre en bout de ligne (en TT, le défaut à la masse est traité par le différentiel)':'Court-circuit minimal biphasé en bout de ligne (circuit sans neutre ; en TT, le défaut à la masse est traité par le différentiel)')+', méthode des impédances (UTE C 15-500) : '+(lp.kind==='2'?'Ik2 min = c min × m × U0 × √3 / (2 Z)':'I = c min × m × '+(lp.kind==='pe'&&rg==='IT'?'α × ':'')+'U0 / Z')+', c min = 0,95, m = 1,05, '+(rC===RHO2?'ρ2 = 1,6 ρ0 = '+nf(RHO2,2)+' mΩ·mm²/m (protection par fusibles : le câble s\'échauffe pendant la fusion, UTE C 15-500)':'ρ1 = 23,69 mΩ·mm²/m (PR en service)')+'.');
const rN=rC===RHO2?'ρ2':'ρ1';lines.push('Z = √((R amont '+fl(lp.R0)+' + '+(lp.kind==='pe'?rN+' L (1/S + 1/SPE)':lp.kind==='n'?'2 '+rN+' L / S':rN+' L / S')+' = '+fl(lp.r*L0)+')² + (X amont '+fl(lp.X0)+' + '+(lp.kind==='2'?'λ L':'2 λ L')+' = '+fl(lp.x*L0)+')²) = '+fl(Zl)+' mΩ'+(lp.kind==='pe'?' (S = '+(n>1?n+'×':'')+fS(Srr)+', SPE = '+(n>1?n+'×':'')+fS(Sr(Spe))+' mm²)':'')+' → '+(lp.kind==='pe'?'If':'Ik min')+' = '+nf(Id,0)+' A ; '+(!fz?'seuil magnétique Im = '+nf(Im,0)+' A → '+(Id>=Im?'la protection coupe à temps.':'la protection ne coupe pas assez vite.')+' Lmax = '+nf(Lmax,0)+' m.':ImE>0?(rg==='TT'?'courant qui fait fondre les fusibles '+fz.ty+' avant que le câble dépasse sa contrainte thermique (temps limité à 5 s) : Ia = '+nf(ImE,0)+' A':'courant de fusion des fusibles '+fz.ty+' '+fz.In+' A en '+(fz.t0<1?'0,4 s (circuit terminal, NF C 15-100 tableau 41A)':'5 s (circuit de distribution ou circuit de plus de 32 A, NF C 15-100 411.3.2.3)')+' : Ia = '+nf(ImE,0)+' A')+' → '+(Id>=ImE?'les fusibles fondent à temps (fusion en '+nf(fuseT(fz.ty,fz.In,Id),2)+' s).':'les fusibles ne fondent pas assez vite.')+' Lmax = '+nf(LmaxOf(lp,ImE),0)+' m.':'pour information, fusion des gG en '+nf(Math.min(99,fuseT(fz.ty,fz.In,Id)),1)+' s.')+' Pour comparer, la méthode conventionnelle (0,8 U0, amont non calculé) donne ≈ '+nf(conv,0)+' A.');
if(sc&&sc2)lines.push('Courts-circuits (fusibles '+fz.ty+', qui ne protègent pas ici contre les surcharges) : le court-circuit minimal en bout de ligne doit faire fondre les fusibles avant que le câble atteigne sa limite thermique, k² S² / I², et en 5 s au plus. '+(sc.info?'':'Ik min '+(ttN?'phase-neutre':'biphasé')+' (ρ2) = '+nf(sc.I,0)+' A ; seuil Ia = max(I fusion en 5 s ; '+(fz.ty==='aM'?'[I1 × (k S)^(-2/4,55)]^(4,55/2,55)':'I1² / (k S)')+') = '+nf(sc.Ia,0)+' A → '+(sc.ok?'correct':'insuffisant')+', Lmax = '+nf(sc.Lmax,0)+' m.'));
if(sc&&sc.info)lines.push('En TT, le différentiel protège les personnes. Les fusibles gG protégeant aussi contre les surcharges (Iz ≥ k3 In), la protection contre les courts-circuits est réputée assurée (NF C 15-100, 435.1) : pas de longueur maximale imposée. Pour information, Ik min = '+nf(sc.I,0)+' A, fusion en '+nf(Math.min(99,sc.t),1)+' s.');
return{th,pose:ps,Ib,cos,sin,L,ph,Izreq:Ireq/kTh,Sth:SEC[iTh],nth:nTh,IzTh:nTh*T[iTh]*kTh,Sdu:SEC[iDu],ndu:nDu,Izt:T[i],nc,m,Spe,S,n,Iz,k,k1:kt,g,fs:fsOf(n),group:group||1,dU,uV,dUcum:ctx.dU+dU,lim:lim(d),Id,Im:ImE,Lmax,sc,conv,loop:{R:lp.R0+lp.r*L0,X:lp.X0+lp.x*L0,R0:lp.R0,X0:lp.X0,U:lp.U,kind:lp.kind,alpha},why,cable:cableTxt(ph,neutral,S,n),R:Rend,X:Xend,ctx:next,Ik_end:ik(Rend,Xend),lines,over:!!(over&&over.S)}}
// ---------- 3. de la source vers l'aval ----------
const ovr=I.over||{};
// liaison transformateur → TGBT
const Ltr=I.trL==null?5:I.trL,InQ0=up(MCCB.concat([5000]),Itr)||Itr;
const trd={kind:'tr'},RS=Ra+Rt,XS=Xa+Xt,ctx0={R:RS,X:XS,Rp1:RS,Rf:RS,Xf:XS,Rn:RS,Xn:XS,dU:0,Ik:ik(RS,XS)};R.tr.RS=RS;R.tr.XS=XS;
const nA0=R.alerts.length;let ImQ0=InQ0*12,lk0=link(trd,ctx0,InQ0,ImQ0,'tri',true,rb.cos||0.9,rb.I,Ltr,I.trGroup||1,ovr.tr,InQ0>630?'acb':'mccb'),isdQ0=10;
/* disjoncteur général : déclencheur électronique, on abaisse le court-retard Isd plutôt que de grossir la liaison (circuit de distribution) */
if(lk0.Id<ImQ0){const k=Math.floor(lk0.Id/(1.2*InQ0)*2)/2;isdQ0=Math.max(1.5,k);ImQ0=1.2*isdQ0*InQ0;R.alerts.length=nA0;lk0=link(trd,ctx0,InQ0,ImQ0,'tri',true,rb.cos||0.9,rb.I,Ltr,I.trGroup||1,ovr.tr,InQ0>630?'acb':'mccb');
lk0.lines.push('Disjoncteur général : le courant '+(o.regime==='TT'?'de court-circuit minimal':'de défaut')+' au TGBT ('+nf(lk0.Id,0)+' A) est inférieur à 10 Ir + 20 % : on règle le court-retard Isd à '+nf(isdQ0,1)+' × Ir = '+nf(isdQ0*InQ0,0)+' A (Im = '+nf(ImQ0,0)+' A avec la tolérance), ce que permet un déclencheur électronique. Sur un circuit de distribution, un temps de coupure jusqu\'à 5 s est admis.');
if(lk0.Id<ImQ0)R.alerts.push({key:'tr',lvl:'err',msg:'Disjoncteur général : courant de défaut au TGBT '+nf(lk0.Id,0)+' A, inférieur même à 1,5 Ir + 20 % : protection des personnes non assurée au TGBT, prévoir un dispositif différentiel ou revoir la source.'})}
R.tr.Q0={In:InQ0,pdc:up(PDC_MCCB,ctx0.Ik)||150,Ik:ctx0.Ik,Im:ImQ0,isd:isdQ0};R.tr.link=lk0;R.tr.Lest=I.trL==null;
R.tr.lines=(rb.qc?['Compensation : batterie de '+nf(rb.qc,0)+' kvar au TGBT → Q passe de '+nf(rb.Qbefore,1)+' à '+nf(rb.Q,1)+' kvar, cos φ de '+nf(rb.cosBefore,2)+' à '+nf(rb.cos,2)+', S de '+nf(rb.Sbefore,1)+' à '+nf(rb.S,1)+' kVA.']:[]).concat(['Bilan au TGBT : S = '+nf(rb.S,1)+' kVA ; réserve '+o.res+' % → S nécessaire = '+nf(Sneed,1)+' kVA → transformateur '+Sn+' kVA'+(R.tr.auto?' (puissance normalisée immédiatement supérieure)':' (imposé)')+', taux de charge '+nf(100*Sneed/Sn,0)+' %.',
'In transformateur = '+Sn+' kVA / (√3 × 400 V) = '+nf(Itr,0)+' A → disjoncteur général '+InQ0+' A.',
'Impédances (UTE C 15-500 § 6.2, m Un = 1,05 × 400 = 420 V) : réseau HTA Scc '+o.scc+' MVA → ZQ = 420² / SkQ = '+nf(Za,3)+' mΩ (XQ = 0,995 ZQ, RQ = 0,1 XQ) ; transformateur '+(dry?'sec':'immergé')+' ucc '+ucc+' % → ZT = 420² × ucc / SrT = '+nf(Zt,2)+' mΩ, RT = 0,31 ZT = '+nf(Rt,2)+' mΩ, XT = 0,95 ZT = '+nf(Xt,2)+' mΩ.',
'Icc triphasé maximal aux bornes BT : Ik3 = c max × m × U0 / Z = 1,05 × 1,05 × 230 / '+nf(Math.hypot(RS,XS),2)+' mΩ = '+nf(ctx0.Ik,1)+' kA.']).concat(lk0.lines);
if(I.trL==null)R.alerts.push({key:'tr',lvl:'warn',msg:'Liaison transformateur → TGBT inconnue (poste non placé) : 5 m pris par défaut.'});
// calibre de chaque départ (sans l'amont) et plus gros départ de chaque tableau
const BM=new Map(I.boards.map(b=>[b.id,b])),maxIn={},seen=new Set();
const protOf=d=>{if(d.kind==='spare')return'dj';const ov=ovr[d.key]||{},isMot=d.kind==='rec'&&d.m.type==='moteur',dol=isMot&&d.m.dem!=='variateur';let p=ov.prot||(o.prot==='fus'?(dol?'aM':'gG'):'dj');if(p==='aM'&&!dol)p='gG';return p};
const inOf=d=>{const ov=ovr[d.key]||{};if(ov.In)return +ov.In;const pt=protOf(d),isMot=d.kind==='rec'&&d.m.type==='moteur'&&d.m.dem!=='variateur';const ib=d._ib||0;if(pt==='aM')return up(AM,ib)||ib;if(pt==='gG'&&isMot)return ggMot(ib,KD[d.m.dem]||6);if(pt==='gG'){let v=up(GG,ib)||ib;if(d.kind==='board'){const mx=mxOf(d.ref);if(mx>0)v=Math.max(v,gGsel(mx))}return v}if(isMot)return Math.ceil(ib*10)/10;let v=up(MOD,ib)||up(MCCB,ib)||ib;if(d.kind==='board'){const mx=mxOf(d.ref);if(mx>v)v=up(MOD,mx)||up(MCCB,mx)||mx}return v};
function mxOf(id){if(id in maxIn)return maxIn[id];if(seen.has(id))return 0;seen.add(id);const b=BM.get(id);maxIn[id]=b?Math.max(0,...b.deps.filter(d=>d.kind!=='spare').map(inOf)):0;return maxIn[id]}
I.boards.forEach(b=>mxOf(b.id));
const IdnTT=50/(o.ra||10),recDdr=d=>d.kind==='rec'&&d.m&&d.m.type==='prises'?30:(o.regime==='TT'?(IdnTT>=0.3?300:30):0);
const fdM={};function feedDdr(id){if(fdM[id])return fdM[id];fdM[id]={v:0,down:0};const b=BM.get(id);if(!b)return fdM[id];let mx=0,dS=false;b.deps.forEach(d=>{if(d.kind==='rec')mx=Math.max(mx,recDdr(d));else if(d.kind==='board'){const f=feedDdr(d.ref);mx=Math.max(mx,f.v);if(f.S)dS=true}});
const v=o.regime==='TT'?(mx?(up(DDRS,Math.max(2*mx,IdnTT>=0.3?300:30))||3000):(IdnTT>=0.3?300:30)):0;return fdM[id]={v,down:mx,S:v>0&&mx>0,downS:dS}}
const visited=new Set();
function down(b,ctx){if(visited.has(b.id))return;visited.add(b.id);ctx.Ik=ik(ctx.R,ctx.X);const rbx=R.boards[b.id];rbx.Ik=ctx.Ik;rbx.dU=ctx.dU;rbx.R=ctx.R;rbx.X=ctx.X;rbx.ctx=ctx;
if(rbx.dU>3.0001)R.alerts.push({key:'b:'+b.id,lvl:'warn',msg:'='+b.code+' : chute de tension déjà de '+nf(rbx.dU,2)+' % à l\'arrivée du tableau.'});
for(const d of b.deps){if(d.kind==='spare'){R.deps[d.key]={spare:true};continue}
const ov=ovr[d.key]||{},m=d.m,isMot=d.kind==='rec'&&m.type==='moteur',vfd=isMot&&m.dem==='variateur',dol=isMot&&!vfd,pt=protOf(d),fu=pt!=='dj',djm=dol&&!fu;
const Ib=d._ib||0,cos=d._cos||0.9,ph=d.kind==='rec'?m.ph:'tri',neutral=d.kind==='board'?true:(ph==='mono'||!isMot&&m.type!=='machine'?true:false);
let In,dev,Im,curve='';
let raised=0;if(ov.In){In=+ov.In}else if(djm){In=Math.ceil(Ib*10)/10}else if(fu){In=pt==='gG'&&dol?ggMot(Ib,KD[m.dem]||6):up(pt==='aM'?AM:GG,Ib)||Ib;if(d.kind==='board'){const mx=maxIn[d.ref]||0;if(mx>0&&gGsel(mx)>In){raised=mx;In=gGsel(mx)}}}else{In=up(MOD,Ib)||up(MCCB,Ib)||Ib;if(d.kind==='board'){const mx=maxIn[d.ref]||0;if(mx>In){raised=mx;In=up(MOD,mx)||up(MCCB,mx)||mx}}}
let fz=null;
if(fu){const prises=d.kind==='rec'&&m.type==='prises',dist=d.kind==='board'||In>(prises?63:32),t0=dist?5:0.4,Ia=fuseIaCI(pt,In,dist),k3=pt==='gG'&&!dol?k3gG(In):1,Ir=dol?Math.round(Ib*10)/10:0;
fz={ty:pt,In,t0,dist,Ia,k3,Ir,mot:dol,Iov:dol?Ir:k3*In,I1:fI1(pt,In),I04:fuseI(pt,In,0.4),I5:fuseI(pt,In,5)};curve=pt;dev=(pt==='aM'?'Fusibles aM ':'Fusibles gG ')+In+' A'+(dol?' + relais thermique '+nf(Ir,1)+' A':'');Im=Ia}
else if(djm){dev='Disj. moteur Ir '+nf(In,1)+' A';Im=15.6*In}
else if(In<=125){curve='C';dev='Disj. C '+In+' A';Im=10*In}
else{dev='Disj. électronique '+In+' A';Im=12*In}
const pdcList=fu?[100]:In<=125?PDC_MOD:PDC_MCCB,pdc=up(pdcList,ctx.Ik*1.0001)||pdcList[pdcList.length-1];
const lines=[];
if(d.kind==='rec')lines.push('Ib = '+(ph==='mono'?nf(d._pa,2)+' kW / (230 V × cos φ '+nf(cos,2)+')':nf(d._pa,2)+' kW / (√3 × 400 V × cos φ '+nf(cos,2)+')')+' = '+nf(Ib,1)+' A (puissance absorbée = '+nf(m.P,2)+' / rendement '+nf(m.eta||1,2)+' ; ku ne réduit pas le courant du circuit : il sert au bilan amont).');
else{const c=R.boards[d.ref];lines.push('Ib = S demandée par ='+d.label+' = '+nf(c.S,1)+' kVA / (√3 × 400 V) = '+nf(Ib,1)+' A (ks '+nf(c.ks,2)+' appliqué à ses '+c.n+' départs).')}
lines.push(fz?(fz.ty==='gG'&&dol?'Protection : fusibles gG '+In+' A + contacteur + relais thermique réglé à Ir = Ib = '+nf(fz.Ir,1)+' A. Le relais protège le moteur et le câble contre les surcharges (Iz ≥ Ir) ; les fusibles ne servent plus qu\'aux courts-circuits. Calibre choisi pour tenir le démarrage : fusion en 5 s à '+nf(fz.I5,0)+' A ≥ '+(KD[m.dem]||6)+' × Ib = '+nf((KD[m.dem]||6)*Ib,0)+' A (au calibre juste au-dessus de Ib, les gG fondraient pendant le démarrage ; c\'est pourquoi on leur préfère les aM).':fz.ty==='gG'?'Protection : fusibles gG (NF EN 60269), calibre In = '+In+' A ≥ Ib'+(ov.In?' (imposé)':'')+'. Surcharges : courant conventionnel de fusion I2 = '+(In<16?'1,9':'1,6')+' In ; la condition I2 ≤ 1,45 Iz donne Iz ≥ k3 In, k3 = '+nf(fz.k3,2)+' (UTE C 15-105, B.1.1). Fusion : I1 = '+nf(fz.I1,0)+' A en 1 s (UTE C 15-500, tableau A4), loi I⁴ t = constante → '+nf(fz.I04,0)+' A en 0,4 s, '+nf(fz.I5,0)+' A en 5 s.':'Protection : fusibles aM '+In+' A (accompagnement moteur : ils ne protègent que contre les courts-circuits) + contacteur + relais thermique réglé à Ir = Ib = '+nf(fz.Ir,1)+' A, qui protège le moteur et le câble contre les surcharges (Iz ≥ Ir). Fusion : I1 ≈ 10,9 In = '+nf(fz.I1,0)+' A en 1 s, loi I^4,55 t = constante → '+nf(fz.I04,0)+' A en 0,4 s, '+nf(fz.I5,0)+' A en 5 s. Le fusible aM supporte le courant de démarrage (≈ 6 à 8 In pendant quelques secondes).')+' Pouvoir de coupure des cartouches : 100 kA.':djm?'Protection : disjoncteur moteur réglé à Ir = '+nf(In,1)+' A (≈ Ib), déclenchement magnétique 13 × Ir + 20 % de tolérance (NF EN 60947-2) = '+nf(Im,0)+' A.':'Protection : calibre normalisé In = '+In+' A ≥ Ib'+(ov.In?' (imposé)':'')+(In<=125?', courbe C (magnétique 5 à 10 In, on retient 10 In = '+nf(Im,0)+' A).':', disjoncteur électronique, Isd ≈ 10 Ir + 20 % de tolérance = '+nf(Im,0)+' A.'));
if(raised)lines.push(fu?'Calibre relevé à '+In+' A : sélectivité entre fusibles gG, deux calibres au-dessus du plus gros départ alimenté ('+nf(raised,raised<10?1:0)+' A sur ='+d.label+'), soit un rapport d\'au moins 1,6 environ (NF EN 60269).':'Calibre relevé à '+In+' A : la protection d\'un tableau doit rester au moins égale au plus gros départ qu\'elle alimente ('+nf(raised,raised<10?1:0)+' A sur ='+d.label+').');
lines.push('Pouvoir de coupure : Icc au jeu de barres de ='+b.code+' = '+nf(ctx.Ik,1)+' kA → PdC '+pdc+' kA.');
const L=d.L==null?0:d.L;
const lk=link(d,ctx,In,Im,ph,neutral,cos,Ib,L,d.group,{S:ov.S,n:ov.n,pose:ov.pose,cep:ov.cep},fz?'fuse':djm?'djm':In<=125?'mod':In<=630?'mccb':'acb',fz);
const r=Object.assign({Ib,In,dev,curve,Im,pdc,Ik:ctx.Ik,djm,vfd,prot:pt,fuse:fz,km:isMot&&!vfd?(up(KM,Ib)||Ib):0},lk);r.lines=lines.concat(lk.lines);r.R0=ctx.R;r.X0=ctx.X;r.dU0=ctx.dU;
if(d.kind==='rec'&&m.type==='prises')r.ddr=30;
if(d.kind==='board'){const f=feedDdr(d.ref);if(f.v){r.ddr=f.v;r.ddrS=f.S;r.ddrDown=f.down;r.ddrDownS=f.downS}}
if(o.regime==='TT'){const IdnMax=IdnTT;r.ddr=r.ddr||(IdnMax>=0.3?300:30);r.lines.push('Régime TT : protection des personnes par différentiel. RA = '+nf(o.ra||10,0)+' Ω → IΔn ≤ 50 V / RA = '+nf(IdnMax*1000,0)+' mA'+(r.ddrS?'.':' → '+r.ddr+' mA.'));
if(r.ddr/1000>IdnMax+1e-9)R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : différentiel '+r.ddr+' mA > 50 V / RA = '+nf(IdnMax*1000,0)+' mA. Améliore la prise de terre ou abaisse les différentiels en aval.'})}
if(r.ddrS)r.lines.push('Sélectivité différentielle : en aval, des différentiels jusqu\'à '+r.ddrDown+' mA. L\'amont doit avoir IΔn ≥ 2 × '+r.ddrDown+' mA (un différentiel peut déclencher dès IΔn / 2) et être retardé (type S) pour laisser l\'aval couper d\'abord → '+(r.ddr>=1000?nf(r.ddr/1000,0)+' A':r.ddr+' mA')+' type S'+(r.ddrDownS?', avec un retard réglé au-dessus de celui du différentiel retardé en aval (relais différentiel à retard réglable)':'')+'.');
if(dol){const kd=KD[m.dem]||KD.direct,cd=0.35,sd=Math.sqrt(1-cd*cd),Ilr=kd*Ib;const dUl=100*(ph==='mono'?2:1)*(RHO1*L/(r.n*Sr(r.S))*cd+LAMBDA*L/r.n*sd)*Ilr/(1000*U0),dUu=100*Math.max(0,Ilr-Ib)*(ctx.Rp1*cd+ctx.X*sd)/1000/U0,dUs=ctx.dU+dUu+dUl;
r.start={kd,Ilr,cd,dUl,dUu,dU0:ctx.dU,dUs,lim:15};
r.lines.push('Démarrage '+(m.dem==='yd'?'étoile-triangle':'direct')+' : Id ≈ '+kd+' × Ib = '+nf(Ilr,0)+' A sous cos φ ≈ 0,35. ΔU au démarrage = '+nf(ctx.dU,2)+' % (amont, en service) + '+nf(dUu,2)+' % (appel du moteur sur l\'impédance amont) + '+nf(dUl,2)+' % (câble) = '+nf(dUs,1)+' % (limite usuelle 15 %).');
if(dUs>15)R.alerts.push({key:d.key,lvl:'warn',msg:'='+b.code+d.tag+' '+(d.label||'')+' : chute de tension au démarrage '+nf(dUs,1)+' % > 15 % : démarrage étoile-triangle, progressif ou variateur, ou section plus forte.'});
r.lines.push(fz?'Coordination type 2 (NF EN 60947-4-1) : fusibles '+fz.ty+' '+In+' A, contacteur AC-3 '+r.km+' A et relais thermique '+(fz.Ir?nf(fz.Ir,1)+' A':'')+' pris dans la même table du constructeur (calibre maximal de fusible admis par le contacteur et le relais). Après un court-circuit, on remplace les cartouches (les trois à la fois).':'Coordination type 2 : disjoncteur-moteur Ir '+nf(In,1)+' A et contacteur AC-3 '+r.km+' A pris dans la même table de coordination du constructeur, avec un pouvoir de coupure de l\'association Iq ≥ '+nf(ctx.Ik,1)+' kA. Après un court-circuit, le départ redémarre sans remplacement de pièce (légère soudure des contacts admise).')}
else if(r.ddr)r.lines.push('Prises de courant : différentiel 30 mA obligatoire (protection complémentaire).');
if(isMot)r.lines.push(vfd?'Moteur sur variateur : le variateur assure la protection du moteur ; le câble moteur est souvent blindé (CEM).':'Contacteur AC-3 ≥ Ib → '+r.km+' A'+(m.dem==='yd'?' (étoile-triangle : en réalité 2 câbles parcourus par Ib/√3 ; calcul fait sur Ib, prudent).':'.'));
const st=[];if(d.L==null){st.push('longueur inconnue');R.alerts.push({key:d.key,lvl:'warn',msg:'='+b.code+d.tag+' '+(d.label||'')+' : récepteur non placé, longueur inconnue.'})}
if(d.est)st.push('longueur estimée');
if(r.dUcum>r.lim+1e-6){st.push('ΔU');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : chute de tension '+nf(r.dUcum,2)+' % > '+r.lim+' %'+(r.over?' (section imposée)':'')+'.'})}
if(r.Im>0&&r.Id<r.Im&&!(r.cep&&r.cep.rep)){st.push('Lmax');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : Id '+nf(r.Id,0)+' A < '+(fz?'Ia (fusion en '+nf(fz.t0,1)+' s) ':'Im ')+nf(r.Im,0)+' A (Lmax '+nf(r.Lmax,0)+' m) : '+(fz?'section plus forte, ligne plus courte ou différentiel.':'ajoute un différentiel ou raccourcis la ligne.')})}
if(r.sc&&r.sc.chk&&!r.sc.ok){st.push('Ik min');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : Ik min '+nf(r.sc.I,0)+' A < '+nf(r.sc.Ia,0)+' A : les fusibles aM ne coupent pas le court-circuit minimal avant que le câble chauffe trop (Lmax '+nf(r.sc.Lmax,0)+' m).'})}
if(!r.th.ok){st.push('I²t');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : '+(r.cep?'canalisation préfabriquée : Icc au départ supérieur à sa tenue Icw, protection limitatrice à prévoir.':'contrainte thermique non tenue en court-circuit ('+fS(r.S)+' mm² < '+nf(r.th.Smin,1)+' mm²).')})}
if(!r.th.okPe){st.push('PE I²t');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : PE trop faible pour le courant de défaut.'})}
if(r.start&&r.start.dUs>15)st.push('démarrage');
const Iov=fz?fz.Iov:In;if(r.Iz+1e-6<Iov){st.push('Iz');R.alerts.push({key:d.key,lvl:'err',msg:'='+b.code+d.tag+' '+(d.label||'')+' : Iz '+nf(r.Iz,1)+' A < '+(fz?(fz.ty==='gG'?'k3 In = '+nf(Iov,1):'Ir = '+nf(Iov,1)):'In '+In)+' A (section imposée trop faible).'})}
if(ctx.Ik>pdcList[pdcList.length-1])st.push('PdC');
if(d.kind==='board'){const mx=maxIn[d.ref]||0;r.selRatio=mx>0?In/mx:null;if(mx>0&&In<1.6*mx-1e-9&&!(fz&&In>=gGsel(mx)))R.alerts.push({key:d.key,lvl:'info',msg:'='+b.code+d.tag+' → ='+d.label+' : '+In+' A en amont de départs jusqu\'à '+nf(mx,mx<10?1:0)+' A (rapport '+nf(In/mx,2)+' < 1,6). Sélectivité ampèremétrique non garantie : à confirmer avec les tables du constructeur (onglet Sélectivité).'})}
r.status=st;R.deps[d.key]=r;
if(d.kind==='board'){const c=B.get(d.ref);if(c){const InIS=up(IS,In)||In;R.boards[c.id]&&(R.boards[c.id].InQ0=InIS);down(c,Object.assign({},lk.ctx,{dU:r.dUcum}))}}}}
down(root,Object.assign({},lk0.ctx,{dU:lk0.dUcum}));R.boards[root.id].InQ0=InQ0;
// ---------- 4. source de secours (groupe électrogène ou ASI) reprenant tout le TGBT ----------
if(o.src&&o.src!=='none'&&+o.srcS>0){const Sg=+o.srcS,Ing=Sg*1000/(Math.sqrt(3)*UN),Zb=UN*UN/(Sg*1000)*1000,ge=o.src==='ge',Xg=XDG*Zb,X0g=X0G*Zb,XgF=(2*Xg+X0g)/3;
R.src={type:o.src,S:Sg,In:Ing,Zb,Xg,X0g,XgF,Ik3:ge?1000*UMAX/Xg:2*Ing,Ik1:ge?3000*UMAX/(2*Xg+X0g):2*Ing,ok:true,maxStart:0};
if(Sg<rb.S)R.alerts.push({key:'tr',lvl:'warn',msg:(ge?'Groupe électrogène':'ASI')+' de '+Sg+' kVA pour '+nf(rb.S,0)+' kVA demandés au TGBT : il ne peut pas tout reprendre (délestage à prévoir).'});
for(const key in R.deps){const r=R.deps[key];if(!r||r.spare||!r.loop)continue;const lp=r.loop,Rl=Math.max(0,lp.R-RS),Xl=Math.max(0,lp.X-XS),Xsg=lp.kind==='2'?Xg:XgF;
const Zl=Math.hypot(Rl,Xl)/1000,Id=ge?1000*lp.U/Math.hypot(Rl,Xl+Xsg):Math.min(2*Ing,lp.U/Math.max(Zl,1e-6)),ok=Id>=r.Im||o.regime==='TT'||(r.ddr&&o.regime!=='IT');
r.src={Id,ok,Zl};r.lines.push('Sur '+(ge?'groupe électrogène '+Sg+' kVA (UTE C 15-500 § 6.3 : X\'d ≈ 30 %, X0 ≈ 6 % ; Ik3 = c max m U0 / X\'d = '+nf(R.src.Ik3,0)+' A ; pour '+(lp.kind==='2'?'un court-circuit biphasé la source compte pour X\'d':'un défaut phase-'+(lp.kind==='pe'?'PE':'neutre')+' elle compte pour (2 X\'d + X0) / 3')+' = '+nf(Xsg,1)+' mΩ, résistance négligée)':'ASI '+Sg+' kVA (courant limité par l\'électronique à ≈ 2 In = '+nf(2*Ing,0)+' A)')+' : '+(lp.kind==='pe'?'If':'Ik min')+' ≈ '+nf(Id,0)+' A pour Im = '+nf(r.Im,0)+' A → '+(Id>=r.Im?'la protection coupe aussi sur secours.':o.regime==='TT'||r.ddr?'le différentiel assure la protection.':'le magnétique ne coupe pas : différentiel ou déclencheur à seuil bas (courbe B, Isd réglé bas) à prévoir.'));
if(!ok){R.src.ok=false;R.alerts.push({key,lvl:'warn',msg:'Sur '+(ge?'groupe':'ASI')+' : '+(r.dev||'')+' — Id ≈ '+nf(Id,0)+' A < Im '+nf(r.Im,0)+' A, la protection des personnes n\'est plus assurée par le magnétique.'})}
if(r.start&&ge){const sd=Math.sqrt(1-r.start.cd*r.start.cd),dUg=100*r.start.Ilr*(Xg/1000*sd)/U0;r.start.dUg=dUg;R.src.maxStart=Math.max(R.src.maxStart,dUg);if(dUg>20)R.alerts.push({key,lvl:'warn',msg:'Démarrage sur groupe : chute de tension ≈ '+nf(dUg,0)+' % au démarrage de '+(r.dev||'ce moteur')+'. Démarrage progressif, variateur ou groupe plus puissant.'})}}}
I.boards.forEach(b=>{if(!visited.has(b.id)&&b.kind!=='tgbt')R.alerts.push({key:'b:'+b.id,lvl:'warn',msg:'='+b.code+' n\'est pas raccordé au TGBT : pas de calcul.'})});
R.hyp=['Calculs selon les guides UTE C 15-500 (paramètres de référence des logiciels) et UTE C 15-105 (méthodes pratiques), éditions de juillet 2003, appliqués à la NF C 15-100 : facteur de tension c max = 1,05 (courants maximaux) et c min = 0,95 (courants minimaux), facteur de charge m = 1,05.',
'Réseau HTA : Scc '+o.scc+' MVA, ZQ = (m Un)² / SkQ, XQ = 0,995 ZQ, RQ = 0,1 XQ. Transformateur '+(R.tr.dry?'sec, ucc 6 %':'immergé, ucc 4 % jusqu\'à 630 kVA, 6 % au-delà')+' (tableaux CC et CD de l\'UTE C 15-105), ZT = (m Un)² ukr / SrT, RT = 0,31 ZT, XT = 0,95 ZT.',
'Bilan : puissance absorbée = P nominale / rendement ; P utilisée = ku × P absorbée ; ks selon le nombre de départs (2-3 : 0,9 ; 4-5 : 0,8 ; 6-9 : 0,7 ; 10 et plus : 0,6) ; réserve d\'extension '+o.res+' % (l\'UTE C 15-105 recommande au moins 20 % en industrie)'+(o.qc>0?' ; compensation de '+o.qc+' kvar au TGBT':'')+'.',
'Câbles cuivre U1000 R2V (PR, 90 °C), pose '+POSE[pose]+' ; courants admissibles du tableau 52H (52J pour la pose enterrée, × 0,80 sous conduit) : colonne PR3 en triphasé, PR2 en monophasé ; ambiance '+o.T+' °C (tableau 52K).',
'Groupement : '+(o.grp==='auto'?'nombre de circuits comptés sur le tronçon le plus chargé du chemin de câbles emprunté (une couche, tableau 52N) ; câbles en parallèle comptés chacun, facteur de symétrie fs = 0,8 pour des câbles multiconducteurs en parallèle, 4 câbles en parallèle au plus (UTE C 15-105, B.6).':'facteur imposé '+nf(+o.grp,2)+'.'),
'Résistivités (UTE C 15-500, tableau 2, PR) : ρ0 = 18,51 mΩ·mm²/m à 20 °C pour les courants maximaux ; ρ1 = 1,28 ρ0 = 23,69 mΩ·mm²/m en service pour la chute de tension, les courants minimaux et les courants de défaut (protection par disjoncteurs). Réactance λ = 0,08 mΩ/m (câbles multiconducteurs). Section de 50 mm² comptée pour 47,5 mm². Impédance des jeux de barres négligée.',
'Chute de tension : limites NF C 15-100 pour un poste privé, éclairage 6 %, autres usages 8 % ; distribution (TGBT, TD) limitée à 3 % par choix de conception.',
'Protection des personnes et courts-circuits minimaux : méthode des impédances de l\'UTE C 15-500 (§ 11 et 12), boucle complète depuis la source ; régime '+o.regime+(/^TN/.test(o.regime)?' : défaut phase-PE, α = 1, PE compté depuis le TGBT':o.regime==='IT'?' : double défaut, α = 0,5 avec neutre distribué, 0,86 sans neutre':' : court-circuit minimal phase-neutre (biphasé sans neutre), le défaut à la masse est traité par les différentiels, RA = '+(o.ra||10)+' Ω')+'. PE : même section que la phase dans les câbles G jusqu\'à 35 mm², moitié au-delà (tableau 54C).',
'Disjoncteurs : courbe C (Im = 10 In, haut de la plage) jusqu\'à 125 A, électroniques au-delà (Im = 10 Ir + 20 % de tolérance), disjoncteurs moteurs Im = 13 Ir + 20 %.',
'Contrainte thermique : k = 143 (cuivre isolé PR, tableau 54) ; énergie laissée passer estimée par I²t ≈ Icc² × t, t ≈ 0,8 à 1,5 ms pour un appareil modulaire limiteur, 3 ms pour un boîtier moulé limiteur, 30 ms pour un disjoncteur ouvert. Ordres de grandeur : les courbes de limitation du constructeur font foi. Un disjoncteur non retardé, placé à l\'origine du câble, dispense en principe de cette vérification sur les conducteurs actifs (UTE C 15-105, E.3.1).',
'Démarrage direct : Id ≈ 6 In (étoile-triangle ≈ 2 In), cos φ ≈ 0,35 ; ΔU au démarrage limitée à 15 % (UTE C 15-105, chapitre F).',
'Sélectivité différentielle : IΔn amont ≥ 2 × IΔn aval et amont retardé (type S).'+(o.src&&o.src!=='none'?' Secours : '+(o.src==='ge'?'groupe électrogène':'ASI')+' '+o.srcS+' kVA reprenant tout le TGBT ; groupe X\'d ≈ 30 %, X0 ≈ 6 % (UTE C 15-500 § 6.3), ASI limitée à 2 In.':''),
'Canalisations préfabriquées : canalisations fictives de référence de l\'UTE C 15-500 (tableau A3), courant assigné à 30 °C (− 1 % par °C au-delà, indicatif), charges réparties : coefficient Kc = (n + 1) / 2n, tenue vérifiée en valeur de crête (facteur n du tableau 9). Valeurs à remplacer par le catalogue du constructeur.',
'Les tableaux ont été repris de l\'édition de la NF C 15-100 citée par ces guides : à vérifier sur l\'édition en vigueur.'];
if(Object.values(R.deps).some(r=>r&&r.fuse))R.hyp.splice(R.hyp.length-1,0,'Fusibles (NF EN 60269) : loi de fusion I^n t = constante (UTE C 15-500 § 7.2), n = 4 en gG avec le courant de fusion en 1 s du tableau A4, n = 4,55 en aM avec I1 ≈ 10,9 In. gG : surcharges et courts-circuits, Iz ≥ k3 In (k3 = 1,31 sous 16 A, 1,10 au-delà). aM : courts-circuits seulement, avec contacteur et relais thermique (Iz ≥ Ir) ; le court-circuit minimal doit les faire fondre avant la limite thermique du câble (5 s au plus). Protection des personnes en TN et IT : fusion en 0,4 s pour les circuits terminaux jusqu\'à 32 A (63 A pour les prises), 5 s pour la distribution et les autres circuits. Résistivité ρ2 = 1,6 ρ0 pour les courants minimaux et les défauts coupés en 5 s, ρ1 pour ceux coupés en 0,4 s.');
return R}
return{run,SEC,TRL,K1:Object.keys(K1).map(Number),K1T:K1,cableTxt,IZF,IZ,KG,CEPT,SPEstd,Sr,RHO0,RHO1,RHO2,LAMBDA,GG,GG1,AM,AM1,fuseI,fuseT,fuseIaCC,fuseIaCI,k3gG,lmaxFuse,CMAX,CMIN,MLOAD,U0,UMAX,UMIN,C52H:Object.assign({},C52H1,C52H),C52HB,C52J,KTH,corrX,lmaxConv,compo,dUpct}})();
