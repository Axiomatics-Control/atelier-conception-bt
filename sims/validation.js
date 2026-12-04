/* Atelier BT — validation du moteur de calcul sur les valeurs chiffrées du guide UTE C 15-105 (juillet 2003).
   Chaque cas : valeur du guide, valeur calculée par le logiciel, écart, verdict.
   « dec » : nombre de décimales affichées par le guide (l'écart d'arrondi est accepté). */
window.VAL=(function(){
'use strict';
const C=window.CALC;
/* projet minimal : un TGBT, un départ, pour faire tourner le vrai moteur de l'étude */
function runCase(q){const P=q.ph==='mono'?230*q.Ib*q.cos/1000:Math.sqrt(3)*400*q.Ib*q.cos/1000;
const I={opts:{T:q.T||30,pose:q.pose||'E',grp:q.grp==null?'auto':q.grp,regime:q.regime||'TN-S',scc:q.scc||500,res:0,trS:q.trS||'auto',qc:0,ra:10,prot:q.prot||'dj'},trTech:q.tech||'huile',trL:5,trGroup:1,
boards:[{id:'b',kind:'tgbt',code:'TGBT',ks:'auto',deps:[{key:'d1',kind:'rec',tag:'-Q1',label:'Circuit',L:q.L==null?5:q.L,group:1,m:{P,eta:1,cos:q.cos||0.8,ku:1,ph:q.ph||'tri',U:q.ph==='mono'?230:400,type:q.type||'machine',dem:q.dem||'direct'}}]}],over:q.over?{d1:q.over}:{}};
return C.run(I)}
const dep=R=>R.deps.d1,tr=(S,scc,tech)=>runCase({Ib:10,trS:S,scc:scc||1e6,tech}).tr;
const RHO1G=23;/* résistivité ρ1 du guide pratique (1,25 ρ0) en mΩ·mm²/m */
const EXR='Le logiciel prend ρ1 = 1,28 ρ0 = 23,69 mΩ·mm²/m (UTE C 15-500, câble PR à 90 °C) ; le guide pratique arrondit à 23 (1,25 ρ0) : environ + 3 % sur la chute de tension.';
function groups(){const G=[];const g=(title,ref,rows)=>G.push({title,ref,rows});
/* ---------- A. source ---------- */
const a=[];[[125,0.14,1.4],[250,0.07,0.7],[500,0.04,0.35]].forEach(([s,rq,xq])=>{const t=tr(630,s);a.push({lab:'Réseau HTA Scc '+s+' MVA : RQ',ref:'CB',g:rq,dec:2,c:t.Ra,u:'mΩ'},{lab:'Réseau HTA Scc '+s+' MVA : XQ',ref:'CB',g:xq,dec:xq<1?2:1,c:t.Xa,u:'mΩ'})});
[[160,13.7,41.9],[250,8.7,26.8],[400,5.5,16.8],[630,3.5,10.6],[1000,3.3,10.0],[1600,2.1,6.3],[2500,1.3,4.0]].forEach(([S,r,x])=>{const t=tr(S);a.push({lab:'Transformateur immergé '+S+' kVA : RT',ref:'CC',g:r,dec:1,tol:0.01,c:t.Rt,u:'mΩ'},{lab:'Transformateur immergé '+S+' kVA : XT',ref:'CC',g:x,dec:1,tol:0.01,c:t.Xt,u:'mΩ'})});
[[250,13.1,40.2],[630,5.2,16]].forEach(([S,r,x])=>{const t=tr(S,null,'sec');a.push({lab:'Transformateur sec '+S+' kVA : RT',ref:'CD',g:r,dec:1,tol:0.01,c:t.Rt,u:'mΩ'},{lab:'Transformateur sec '+S+' kVA : XT',ref:'CD',g:x,dec:x>=10&&x%1===0?0:1,tol:0.01,c:t.Xt,u:'mΩ'})});
[[160,5.8],[250,9.0],[400,14.4],[630,22.7],[800,19.2],[1000,24.0]].forEach(([S,ik])=>a.push({lab:'Icc aux bornes d\'un transformateur immergé de '+S+' kVA',ref:'CE1',g:ik,dec:1,c:tr(S).Q0.Ik,u:'kA'}));
[[630,15.1],[1000,24.0]].forEach(([S,ik])=>a.push({lab:'Icc aux bornes d\'un transformateur sec de '+S+' kVA',ref:'CE2',g:ik,dec:1,c:tr(S,null,'sec').Q0.Ik,u:'kA'}));
g('Source : réseau HTA et transformateurs','Tableaux CB, CC, CD, CE1, CE2 (méthode des impédances, impédance HTA négligée pour CE1 et CE2)',a);
/* ---------- B. composition ---------- */
const b=[[16,1,14,20,8.9],[16,1,14,50,12.1],[95,1,58,25,11.9],[240,1,82,40,17.8],[1.5,1,5.1,10,2.9],[120,2,51,30,20.4]].map(([S,n,L,ika,ikb])=>({lab:(n>1?n+' × ':'')+String(S).replace('.',',')+' mm² cuivre sur '+String(L).replace('.',',')+' m, '+ika+' kA en amont',ref:'CE3',g:ikb,dec:1,tol:0.02,c:C.compo(ika,S,L,n),u:'kA',note:'Longueurs du tableau arrondies (14 m pour 13,7 m…) : 2 % de tolérance.'}));
g('Icc maximal en aval d\'un câble : méthode de composition','Tableau CE3 (cuivre, 230/400 V)',b);
/* ---------- C. longueurs maximales ---------- */
const lm=(S,Ia)=>C.lmaxConv({S,Ia,m:1});const c=[];
[['B',5,[[2.5,16,125],[25,63,317],[50,100,380]]],['C',10,[[1.5,10,60],[6,32,75],[35,63,222],[50,125,152]]],['D',20,[[2.5,20,25],[16,40,80],[25,63,79],[35,10,700]]]].forEach(([t,k,rows])=>rows.forEach(([S,In,L])=>c.push({lab:'Disjoncteur courbe '+t+' '+In+' A, '+String(S).replace('.',',')+' mm²',ref:t==='B'?'CH et DG':t==='C'?'CJ et DH':'CK et DJ',g:L,dec:0,tol:0.01,c:lm(S,k*In),u:'m'})));
[[10,100,333],[35,400,292],[95,1000,317],[150,1000,435],[185,1250,411],[240,1600,400]].forEach(([S,Im,L])=>c.push({lab:'Disjoncteur industriel Im '+Im+' A, '+S+' mm²',ref:S>=150||Im>=1000?'CL et DK':'DK',g:L,dec:0,tol:0.01,c:lm(S,1.2*Im),u:'m'}));
g('Longueurs maximales protégées (méthode conventionnelle)','Tableaux CH à CL (courts-circuits) et DG à DK (contacts indirects en TN) : L = 0,8 U0 S / (2 ρ1 Ia), ρ1 = 0,023 Ω·mm²/m, 50 mm² comptés 47,5, majoration des fortes sections, Ia = 1,2 Im pour les disjoncteurs industriels',c);
/* ---------- D. chute de tension ---------- */
const uG=100*1*(RHO1G*110/35*0.8+0.08*110*0.6)*140/(1000*230);
const d=[{lab:'Exemple : 110 m, 35 mm², 140 A, cos φ 0,8, triphasé, formule du guide (ρ1 = 23)',ref:'F',g:3.84,dec:2,c:uG,u:'%'},
{lab:'Même exemple calculé par le logiciel (ρ1 = 23,69)',ref:'F',g:3.84,dec:2,c:C.dUpct('tri',110,35,1,0.8,140),u:'%',expl:EXR}];
[[1.5,10,7.7],[16,32,25],[240,100,123]].forEach(([S,Ib,L])=>d.push({lab:'Longueur pour 1 % en monophasé 230 V, cos φ 1 : '+String(S).replace('.',',')+' mm², '+Ib+' A',ref:'FB',g:L,dec:L<10?1:0,tol:0.01,c:1/C.dUpct('mono',1,S,1,1,Ib),u:'m',expl:'Le tableau FB est établi avec une résistivité moyenne d\'environ 22,5 mΩ·mm²/m (valeurs moyennes entre PVC et PR) ; le logiciel prend celle du PR en service, 23,69 : longueurs 5 % plus courtes, donc côté sécurité.'}));
g('Chute de tension','Chapitre F et tableau FB',d);
/* ---------- E. tableaux de courants admissibles et facteurs ---------- */
const H=C.C52H,ix=S=>C.SEC.indexOf(S),e=[];
[[1,16,68,'B.4.1.1 (méthode B, PVC3)'],[1,25,89,'B.4.1.1'],[6,25,127,'B.4.1.2 (méthode E, PR3)'],[6,35,158,'B.4.1.2'],[6,70,246,'B.4.2'],[6,120,346,'B.4.3.1'],[7,70,268,'B.4.3.2 (méthode F, PR3)'],[7,95,328,'B.4.3.2'],[7,300,693,'B.6']].forEach(([col,S,v,ex])=>e.push({lab:'Tableau 52H colonne '+col+', '+S+' mm² ('+ex+')',ref:'BD',g:v,dec:0,c:H[col][ix(S)],u:'A'}));
e.push({lab:'Tableau 52H colonne 7, 630 mm² (B.6)',ref:'BD',g:1088,dec:0,c:C.C52HB[630][7],u:'A'});
e.push({lab:'Tableau 52J enterré PR3, 25 mm²',ref:'BE',g:144,dec:0,c:C.C52J[3][ix(25)],u:'A'});
e.push({lab:'Température 40 °C, isolant PR',ref:'BF1',g:0.91,dec:2,c:C.K1T[40],u:''});
e.push({lab:'Groupement sur tablettes perforées, 8 circuits',ref:'BG1 réf. 4',g:0.72,dec:2,c:C.KG.E[8],u:''},{lab:'Groupement sur tablettes perforées, 7 circuits',ref:'BG1 réf. 4',g:0.73,dec:2,c:C.KG.E[7],u:''},{lab:'Groupement de circuits enfermés, 6 circuits',ref:'BG1 réf. 1',g:0.55,dec:2,c:C.KG.B1[6],u:''});
e.push({lab:'Facteur k, cuivre isolé PR (contrainte thermique)',ref:'EA',g:143,dec:0,c:C.KTH,u:''});
g('Courants admissibles et facteurs de correction','Tableaux BD, BE, BF1, BG1, EA (repris de la NF C 15-100)',e);
/* ---------- F. exemples recalculés par le moteur de l'étude ---------- */
const f=[];
let R=runCase({Ib:77,cos:0.8,T:40,pose:'E',grp:0.72,L:5});
f.push({lab:'B.4.1.2 b : IB 77 A, chemin perforé, 40 °C, 8 circuits → calibre',ref:'B.4.1.2',g:80,dec:0,c:dep(R).In,u:'A'},{lab:'B.4.1.2 b : section',ref:'B.4.1.2',g:25,dec:0,c:dep(R).S,u:'mm²'});
R=runCase({Ib:136,cos:0.8,T:30,pose:'E',grp:0.73*0.84,L:5,over:{In:144}});
f.push({lab:'B.4.2 : IB 136 A, Ir 144 A, 7 circuits, neutre chargé (0,73 × 0,84) → section',ref:'B.4.2',g:70,dec:0,c:dep(R).S,u:'mm²'});
R=runCase({Ib:136,cos:0.8,T:30,pose:'E',grp:0.73*0.84,L:5,over:{In:200}});
f.push({lab:'B.4.3.1 : neutre déterminant, IB neutre 1,45 × 136 = 197 A, In 200 A → section',ref:'B.4.3.1',g:120,dec:0,c:dep(R).S,u:'mm²'});
R=runCase({Ib:140,cos:0.8,T:30,pose:'E',L:110,over:{S:35}});
f.push({lab:'Chapitre F : chute de tension du circuit de 110 m en 35 mm² sous 140 A',ref:'F',g:3.84,dec:2,c:dep(R).dU,u:'%',expl:EXR});
R=runCase({Ib:10,trS:630,scc:1e6});
f.push({lab:'Icc aux bornes BT d\'un 630 kVA immergé (étude complète, réseau HTA infini)',ref:'CE1',g:22.7,dec:1,c:R.tr.Q0.Ik,u:'kA'});
g('Exemples rédigés du guide, recalculés par le moteur de l\'étude','Projet minimal (un TGBT, un départ) passé dans le même calcul que l\'onglet Étude de projet',f);
/* ---------- H. fusibles gG et aM ---------- */
const fl=(S,Ia,rho)=>C.lmaxFuse({S,Ia,rho,m:1}),fcc=(ty,In,S,k)=>C.fuseIaCC(ty,In,S,k),fs_=v=>String(v).replace('.',','),h=[];
[[1.5,16,115,82],[1.5,20,115,59],[1.5,20,143,61],[16,63,115,179],[16,200,115,24],[16,200,143,30]].forEach(([S,In,k,gv])=>h.push({lab:'Courts-circuits, gG '+In+' A, '+fs_(S)+' mm² '+(k===115?'PVC':'PR')+' : longueur maximale (ρ2 = 0,028, fusion avant la limite thermique, 5 s au plus)',ref:'CF',g:gv,dec:0,c:fl(S,fcc('gG',In,S,k),28),u:'m'}));
[[2.5,16,143,67],[1.5,16,115,28],[1.5,16,143,33]].forEach(([S,In,k,gv])=>h.push({lab:'Courts-circuits, aM '+In+' A, '+fs_(S)+' mm² '+(k===115?'PVC':'PR')+' : longueur maximale',ref:'CG',g:gv,dec:0,c:fl(S,fcc('aM',In,S,k),28),u:'m'}));
[[1.5,16,53],[50,32,687]].forEach(([S,In,gv])=>h.push({lab:'TN 230 V, gG '+In+' A, '+fs_(S)+' mm² (SPE = S) : longueur maximale, fusion en 0,4 s',ref:'DE',g:gv,dec:0,c:fl(S,C.fuseIaCI('gG',In,false),23),u:'m'}));
[[16,16,301],[50,16,891]].forEach(([S,In,gv])=>h.push({lab:'TN 230 V, aM '+In+' A, '+fs_(S)+' mm² (SPE = S) : longueur maximale, fusion en 0,4 s',ref:'DF',g:gv,dec:0,c:fl(S,C.fuseIaCI('aM',In,false),23),u:'m'}));
h.push({lab:'TN : résistance maximale du PE, fusible gG 10 A (R ≤ U0 / 2 Ia, fusion en 0,4 s)',ref:'DC',g:1.37,dec:2,c:230/(2*C.fuseIaCI('gG',10,false)),u:'Ω'},
{lab:'TN : résistance maximale du PE, fusible aM 10 A',ref:'DC',g:0.89,dec:2,tol:0.03,c:230/(2*C.fuseIaCI('aM',10,false)),u:'Ω',note:'Le guide arrondit Ia à 13 In ; la loi I^4,55 t retenue ici donne 13,3 In, celle qui redonne les tableaux CG et DF : 3 % de tolérance.'});
R=runCase({Ib:77,cos:0.8,T:40,pose:'E',grp:0.72,L:5,prot:'fus'});
h.push({lab:'B.4.1.2 a : IB 77 A, fusibles gG, 40 °C, 8 circuits → calibre',ref:'B.4.1.2',g:80,dec:0,c:dep(R).In,u:'A'},{lab:'B.4.1.2 a : I\'z = 1,10 × 80 / (0,91 × 0,72)',ref:'B.4.1.2',g:134,dec:0,c:dep(R).Izreq,u:'A'},{lab:'B.4.1.2 a : section',ref:'B.4.1.2',g:35,dec:0,c:dep(R).S,u:'mm²'});
g('Fusibles gG et aM','Tableaux CF, CG (courts-circuits), DE, DF (TN), DC (PE) et exemple B.4.1.2 a ; loi I^n t = constante, I1 du tableau A4 de l\'UTE C 15-500 (gG), ≈ 10,9 In (aM)',h);
/* ---------- G. protection des personnes ---------- */
const p=[[10,5],[100,0.5],[167,0.3],[500,0.1]].map(([ra,i])=>({lab:'TT : prise de terre RA = '+ra+' Ω → IΔn maximal',ref:'DB',g:i,dec:i<1?1:0,c:50/ra,u:'A'}));
[['C',10,16,0.72],['B',5,10,2.3],['D',20,25,0.23]].forEach(([t,k,In,r])=>p.push({lab:'TN : résistance maximale du PE, disjoncteur '+t+' '+In+' A (contrôle à la réception)',ref:'DC',g:r,dec:2,c:230/(2*k*In),u:'Ω'}));
g('Protection des personnes : TT et contrôle du PE','Tableaux DB (IΔn ≤ 50 V / RA) et DC (R PE ≤ U0 / 2 Ia)',p);
return G}
function verdict(r){const d=Math.abs(r.c-r.g),rnd=0.5*Math.pow(10,-(r.dec==null?2:r.dec))+1e-9,rel=r.g?d/Math.abs(r.g):d,tl=r.tol==null?0.005:r.tol;r.ecart=r.g?(r.c-r.g)/Math.abs(r.g):0;r.v=(d<=rnd||rel<=tl)?'ok':r.expl?'expl':'ko';r.round=r.v==='ok'&&rel>tl;return r}
function run(){const G=groups();let n=0,ok=0,ex=0,ko=0;G.forEach(gr=>gr.rows.forEach(r=>{verdict(r);n++;if(r.v==='ok')ok++;else if(r.v==='expl')ex++;else ko++}));return{groups:G,n,ok,ex,ko}}
return{run,runCase}})();
