/* Atelier BT — cours « Câbler la HTA, de l'arrivée au secondaire du transformateur »
   Dessins SVG didactiques (vue d'ensemble en coupe + un détail par étape) et contenu des 12 étapes. */
window.PCAB=(function(){
'use strict';
const nf=(x,d)=>(x==null||isNaN(x))?'–':Number(x).toLocaleString('fr-FR',{maximumFractionDigits:d==null?1:d});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const K={ink:'#1b1f24',mute:'#5f6b73',hta:'#8b1e1e',htaL:'#c0392b',bt:'#1d2024',neu:'#2f6fd0',pe:'#2e9e44',yel:'#f2c500',cu:'#c8792f',al:'#b9bec4',sc:'#2b2f34',xl:'#f3efe0',
  sheath:'#c0392b',steel:'#8a939c',cell:'#e9ecef',cellS:'#4a5058',soil:'#d8c7ad',conc:'#c9c6bf',wall:'#a9afb6',tank:'#7d8a80',bush:'#f4f2ec',term:'#4a4f56',fuse:'#e9e2cf',ok:'#157a45',bad:'#c62828',warn:'#a86400',blue:'#1f63d1',sand:'#efe3c2'};
/* ---------- primitives ---------- */
const at=o=>Object.keys(o).filter(k=>o[k]!=null&&o[k]!==false).map(k=>k.replace(/_/g,'-')+'="'+o[k]+'"').join(' ');
const R=(x,y,w,h,f,s,sw,o)=>'<rect '+at(Object.assign({x,y,width:w,height:h,fill:f||'none',stroke:s||'none',stroke_width:sw||1},o||{}))+'/>';
const L=(x1,y1,x2,y2,s,sw,o)=>'<line '+at(Object.assign({x1,y1,x2,y2,stroke:s||K.ink,stroke_width:sw||2,stroke_linecap:'round'},o||{}))+'/>';
const PL=(p,s,sw,f,o)=>'<polyline '+at(Object.assign({points:p.map(q=>q[0]+','+q[1]).join(' '),fill:f||'none',stroke:s||K.ink,stroke_width:sw||2,stroke_linejoin:'round',stroke_linecap:'round'},o||{}))+'/>';
const PG=(p,f,s,sw,o)=>'<polygon '+at(Object.assign({points:p.map(q=>q[0]+','+q[1]).join(' '),fill:f||'none',stroke:s||'none',stroke_width:sw||1,stroke_linejoin:'round'},o||{}))+'/>';
const C=(x,y,r,f,s,sw,o)=>'<circle '+at(Object.assign({cx:x,cy:y,r,fill:f||'none',stroke:s||'none',stroke_width:sw||1},o||{}))+'/>';
const PA=(d,s,sw,f,o)=>'<path '+at(Object.assign({d,fill:f||'none',stroke:s||K.ink,stroke_width:sw||2,stroke_linejoin:'round',stroke_linecap:'round'},o||{}))+'/>';
function T(x,y,str,o){o=o||{};const s=o.s||20,lines=String(str).split('\n'),lh=s*1.18;
  return '<text '+at({x,y,font_size:s,text_anchor:o.a||'start',font_weight:o.w||500,fill:o.f||K.ink,style:'font-size:'+s+'px;fill:'+(o.f||K.ink)+';font-weight:'+(o.w||500),font_style:o.i?'italic':null,dominant_baseline:o.mid?'middle':null})+'>'+lines.map((t,i)=>'<tspan x="'+x+'" dy="'+(i?lh:0)+'">'+esc(t)+'</tspan>').join('')+'</text>'}
/* étiquette avec trait de rappel : point sur l'objet (x1,y1), texte en (x2,y2) */
function lab(x1,y1,x2,y2,str,o){o=o||{};const a=o.a||(x2<x1?'end':'start'),dx=a==='end'?-6:a==='start'?6:0;return L(x1,y1,x2,y2,o.c||K.mute,1.6)+C(x1,y1,3.5,o.c||K.mute)+T(x2+dx,y2+(o.dy!=null?o.dy:6),str,Object.assign({s:o.s||19,a},o))}
const num=(x,y,n,on)=>C(x,y,17,on?'#e8590c':'#ffffff',on?'#e8590c':K.ink,2.5)+T(x,y+1,n,{s:19,a:'middle',w:700,f:on?'#fff':K.ink,mid:true});
const DEFS='<defs><pattern id="pcgy" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#2e9e44"/><rect width="7" height="14" fill="#f2c500"/></pattern>'+
'<pattern id="pcsoil" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6d8c0"/><circle cx="5" cy="6" r="1.6" fill="#b49a74"/><circle cx="15" cy="15" r="1.3" fill="#b49a74"/><circle cx="18" cy="4" r="1" fill="#9c8462"/></pattern>'+
'<pattern id="pcsand" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f3e7c6"/><circle cx="3" cy="3" r="1" fill="#cdb98a"/><circle cx="9" cy="8" r="1" fill="#cdb98a"/></pattern>'+
'<pattern id="pcconc" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#cfccc5"/><path d="M0 16 L16 0" stroke="#b3afa6" stroke-width="1.2"/></pattern>'+
'<marker id="pcar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#5f6b73"/></marker>'+
'<marker id="pcarR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#c62828"/></marker>'+
'<filter id="pcglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b"/><feFlood flood-color="#ff8a00" flood-opacity="0.9"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
const SVGv=(vb,body,title)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb.join(' ')+'" class="pc" role="img" aria-label="'+esc(title||'')+'">'+DEFS+R(vb[0],vb[1],vb[2],vb[3],'#ffffff')+body+'</svg>';
const SVG=(w,h,body,title)=>SVGv([0,0,w,h],body,title);
const ttl=(w,str,sub)=>T(24,40,str,{s:26,w:700})+(sub?T(24,68,sub,{s:18,f:K.mute}):'');
const gy=(x,y,w,h)=>R(x,y,w,h,'url(#pcgy)','#1e6b2e',1);
const earth=(x,y,s)=>{s=s||1;return L(x,y,x,y+10*s,K.pe,3)+L(x-14*s,y+10*s,x+14*s,y+10*s,K.pe,3)+L(x-9*s,y+16*s,x+9*s,y+16*s,K.pe,3)+L(x-4*s,y+22*s,x+4*s,y+22*s,K.pe,3)};
const ok=(x,y)=>C(x,y,13,K.ok)+PL([[x-6,y],[x-1,y+5],[x+7,y-5]],'#fff',3);
const ko=(x,y)=>C(x,y,13,K.bad)+L(x-5,y-5,x+5,y+5,'#fff',3)+L(x+5,y-5,x-5,y+5,'#fff',3);

/* ---------- géométrie de la vue d'ensemble ---------- */
const cwOf=ty=>{const w=(window.PST&&PST.CELL&&PST.CELL[ty]?PST.CELL[ty].w:375);return w>=750?204:w>=500?152:124};
function geo(M){const x0=330,xw=250;let xx=x0;const cells=M.cells.map(c=>{const w=cwOf(c.ty),o={id:c.id,ty:c.ty,x:xx,w,cx:xx+w/2};xx+=w;return o});const xEnd=xx,cw=124;
const xT=xEnd+170,xB=xT+330+170,xR=xB+200+70,W=xR+40,pt=cells.find(c=>c.id==='PT')||cells[cells.length-1],pt2=cells.find(c=>c.id==='PT2')||null;
const arrs=[];cells.forEach(c=>{if(c.ty==='IM')arrs.push({c,gx:c.cx,k:24});if(c.ty==='NSM'){arrs.push({c,gx:c.cx-c.w*0.25,k:15});arrs.push({c,gx:c.cx+c.w*0.25,k:15})}});
return{cw,x0,xw,cells,xEnd,xT,xB,xR,W,pt,pt2,arrs,yt:270,yb:560}}
const CABLE_T=['IM','IMC','QM','PM','NSM','GAM','GAM2','DM2'];
/* intérieur d'une cellule de type ty, face avant transparente ; x à gauche, largeur w, haut yt=270, bas yb=560 */
function cellDraw(ty,x,w,o){o=o||{};const yt=270,yb=560,cx=x+w/2;let s='';const cable=o.cable!=null?o.cable:CABLE_T.indexOf(ty)>=0;
s+=R(x+3,yt,w-6,yb-yt,K.cell,K.cellS,2.5)+R(x+3,yt-34,w-6,32,'#dfe2e6',K.cellS,2)+L(x+8,326,x+w-8,326,'#9aa2aa',1.5,{stroke_dasharray:'6 5'});
const grp=ty==='NSM'?[[cx-w*0.25,15],[cx+w*0.25,15]]:[[cx,Math.min(24,w*0.19)]],relay=(t,col)=>R(cx-34,yt-29,68,22,'#2b2f34')+T(cx,yt-13,t,{s:13,a:'middle',w:700,f:col||'#ffd27a'});
const swBox=(gx,k)=>{let r='';const ph=[gx-k,gx,gx+k];ph.forEach(p=>{r+=L(p,312,p,342,K.ink,3)});r+=R(gx-k-16,338,2*k+32,56,'#dbe3ec',K.ink,2.5);ph.forEach(p=>{r+=C(p,348,3.5,K.ink)+L(p,348,p+10,380,K.ink,3)+C(p,384,3.5,K.ink)});return r};
const brkBox=(gx,k,y0,y1)=>{let r='';r+=R(gx-k-16,y0,2*k+32,y1-y0,'#dbe3ec',K.ink,2.5);[gx-k,gx,gx+k].forEach(p=>{const m=(y0+y1)/2;r+=L(p-7,m-10,p+7,m+10,K.ink,3)+L(p+7,m-10,p-7,m+10,K.ink,3)});return r};
const knife=(gx,k,y,open)=>[gx-k,gx,gx+k].map(p=>C(p,y,3.5,K.ink)+L(p,y,open?p+12:p,y+26,K.ink,3)+C(p,y+30,3.5,K.ink)).join('');
const term=(gx,k)=>{let r='';[gx-k,gx,gx+k].forEach((p,i)=>{r+=PG([[p-8,472],[p+8,472],[p+4,505],[p-4,505]],K.term,'#22262a',1.5)+L(p,505,p+(i-1)*-2,yb+2,K.hta,5)});r+=R(gx-k-12,524,2*k+24,9,'#6c737c','#3d434a',1.5);[gx-k,gx,gx+k].forEach(p=>{r+=PA('M'+p+' 510 q 10 8 '+(gx+k+22-p)*0.6+' 20 T'+(gx+k+22)+' 545',K.pe,2,'none',{stroke_dasharray:'2 2'})});return r};
const est=(gx,k)=>L(gx-k-10,462,gx+k+14,462,K.pe,1.5,{stroke_dasharray:'3 3'})+L(gx+k+14,462,gx+k+24,474,K.pe,2.5)+earth(gx+k+24,474,0.5);
const vt=(px,y)=>R(px-9,y,18,34,'#3a3f45','#22262a',1.5,{rx:4})+C(px,y+42,8,'none',K.ink,2);
grp.forEach(([gx,k])=>{const ph=[gx-k,gx,gx+k];
 if(ty==='GBC'){ph.forEach(p=>{s+=L(p,312,p,430,K.ink,3)+C(p,372,10,'none',K.ink,2.5)});s+=PL([[ph[0],430],[ph[2],430]],K.ink,3);s+=C(cx-14,470,11,'#fff',K.ink,2.5)+C(cx+2,470,11,'#fff',K.ink,2.5)+L(cx-6,430,cx-6,459,K.ink,2.5)+T(cx+22,476,'TT',{s:15,w:700})+T(cx+k+14,378,'TC',{s:15,w:700});s+=relay('kWh','#7CFFB0');return}
 if(ty==='DM1'||ty==='DM2'){if(ty==='DM2')s+=knife(gx,k,316,false);ph.forEach(p=>{if(ty!=='DM2')s+=L(p,312,p,342,K.ink,3);s+=L(p,412,p,470,K.ink,3)+C(p,440,9,'none',K.ink,2.5)});s+=brkBox(gx,k,342,412);if(ty==='DM2')s+=knife(gx,k,446,false);s+=relay(o.relay||'51/51N');if(!cable)s+=PL([[gx+k,470],[x+w-6,470]],K.cu,4)+T(x+w-10,488,'barres',{s:12,a:'end',f:K.cu})}
 else if(ty==='CM'||ty==='CM2'||ty==='TM'){ph.forEach(p=>{s+=L(p,312,p,350,K.ink,3)});s+=swBox(gx,k).replace(/<line[^>]*\/>/g,m=>m);ph.forEach(p=>{s+=L(p,394,p,404,K.ink,3)+R(p-6,404,12,36,K.fuse,'#6b5a3a',2)+L(p,440,p,452,K.ink,3)});
  if(ty==='TM'){s+=R(cx-30,452,60,64,'#3a3f45','#22262a',1.5,{rx:6})+T(cx,490,'TT',{s:14,a:'middle',w:700,f:'#fff'})+PL([[cx+30,500],[x+w-8,500],[x+w-8,yb+2]],'#777',3)+T(x+w-12,550,'BT aux.',{s:11,a:'end',f:K.mute})}
  else{ph.forEach(p=>{s+=vt(p,452)});if(ty==='CM2')ph.forEach(p=>{s+=R(p-4,500,8,20,'#3a3f45')});s+=L(ph[0]-12,520,ph[2]+12,520,K.pe,2)+earth(ph[2]+12,520,0.5)}}
 else if(ty==='GAM'||ty==='GAM2'){ph.forEach(p=>{s+=L(p,312,p,472,K.ink,3)})}
 else if(ty==='SM'){ph.forEach(p=>{s+=L(p,312,p,342,K.ink,3)});s+=knife(gx,k,346,true);ph.forEach(p=>{s+=L(p,376,p,cable?470:505,K.ink,3)});if(!cable)s+=PL([[gx-k,505],[gx+k,505]],K.ink,3)+PL([[gx+k,505],[x+w-6,505]],K.cu,4)+T(x+w-10,524,'barres',{s:12,a:'end',f:K.cu})}
 else{s+=swBox(gx,k);if(ty==='NSM')s+=R(gx-10,404,20,16,'#5f6b73')+T(gx,416,'M',{s:12,a:'middle',w:700,f:'#fff'});
  if(ty==='QM'||ty==='PM'){ph.forEach(p=>{s+=L(p,394,p,404,K.ink,3)+R(p-7,404,14,52,K.fuse,'#6b5a3a',2)+R(p-7,404,14,6,'#9aa2aa')+R(p-7,450,14,6,'#9aa2aa')+L(p,456,p,470,K.ink,3)});if(ty==='QM')s+=L(gx-k-24,394,gx-k-24,470,'#6b5a3a',1.5,{stroke_dasharray:'4 4'})}
  else ph.forEach(p=>{s+=L(p,394,p,470,K.ink,3)});if(ty==='IMC')ph.forEach(p=>{s+=C(p,440,9,'none',K.ink,2.5)})}
 if(['IM','IMC','QM','PM','NSM','DM1','DM2','SM','GAM'].indexOf(ty)>=0)s+=est(gx,k);
 if(['CM','CM2','TM','GBC'].indexOf(ty)<0)ph.forEach(p=>{s+=C(p,yt+12,5.5,'#f5d061','#4a5058',1.5)});
 if(cable)s+=term(gx,k)});
if(ty==='NSM')s+=relay('ATS','#7CFFB0');if(ty==='CM'&&o.relay)s+=relay('Vo → PWH','#ffd27a');
return s}
function cellIn(c,g,M){const rel=c.ty==='DM1'?(c.id==='DM1'||(M.nT===1&&M.cBT)?M.relG:'51'):null;return cellDraw(c.ty,c.x,c.w,{cable:c.ty==='IM'||c.ty==='NSM'||/^PT/.test(c.id),relay:c.ty==='CM'?'PWH':rel})}
function over(M,st,o){o=o||{};const g=geo(M),H=880,on=k=>!st||(STEPS[st-1].k.indexOf(k)>=0),cls=k=>' class="pc-g '+(st?(on(k)?'pc-on':'pc-dim'):'')+'"';
const xT=g.xT,xB=g.xB,xR=g.xR,pt=g.pt,im=g.cells.filter(c=>c.ty==='IM'||c.ty==='NSM'),arrs=g.arrs;let s='';
s+=T(24,40,'Le chemin de l’énergie, de l’arrivée HTA au secondaire du transformateur',{s:26,w:700})+T(24,68,'Coupe de principe du poste (pas à l’échelle). Les numéros renvoient aux 12 étapes du cours.',{s:18,f:K.mute});
/* sol, dalle, murs, toit */
const xw=g.xw;s+=R(0,575,g.W,H-575,'url(#pcsoil)');s+=R(xw,560,xR-xw+22,30,'url(#pcconc)','#8e8a82',1.5);s+=R(0,560,xw,15,'#c9d3c3')+T(12,548,'Extérieur',{s:18,f:K.mute});
s+=R(xw,150,22,440,'url(#pcconc)','#8e8a82',1.5)+R(xw,590,22,140,'url(#pcconc)','#8e8a82',1.5)+R(xR,150,22,440,'url(#pcconc)','#8e8a82',1.5)+R(xw-10,136,xR-xw+42,16,'#bdb7ab','#8e8a82',1.5);
/* caniveau */
s+='<g'+cls('cpt')+'>'+R(xw+30,560,xT+40-xw-30,140,'#e9ebee','#7d848c',2)+R(xw+30,690,xT+40-xw-30,10,'#cfd3d8')+T(xT-200,690,'caniveau HTA',{s:17,f:K.mute,a:'end'})+'</g>';
/* fourreaux et câbles du distributeur */
const yF=[625,660];s+='<g'+cls('res')+'>';yF.forEach((y,i)=>{s+=R(0,y-12,xw+32,24,'#fbe9df','#d35400',2.5);for(let k=0;k<3;k++)s+=L(0,y-6+k*6,xw+32,y-6+k*6,K.hta,2.4)});
s+=L(0,598,xw-2,598,'#e53935',3,{stroke_dasharray:'10 6'})+T(8,592,'grillage avertisseur rouge',{s:15,f:'#c62828'});
arrs.forEach((a,i)=>{const y=yF[i]||yF[0],ph=[a.gx-a.k,a.gx,a.gx+a.k];ph.forEach((p,k)=>{s+=PL([[xw+32,y-6+k*6],[p-34+k*4,y-6+k*6],[p,y-30-k*4],[p,g.yb+2]],K.hta,4)})});
s+=T(8,700,'câbles HTA du distributeur\nen fourreaux ('+(M.S.alim==='double'?'normal et secours':M.S.alim==='artere'?'boucle':'antenne')+')',{s:17,w:600,f:K.hta})+'</g>';
/* cellules */
g.cells.forEach(c=>{const k=c.ty==='IM'||c.ty==='NSM'?'im':c.id==='PT'?'pt':'jdb';s+='<g'+cls(k)+'>'+cellIn(c,g,M)+T(c.cx,g.yb-6+0,'',{s:1})+'</g>'});
s+='<g'+cls('ext')+'>';arrs.forEach(a=>{[a.gx-a.k,a.gx,a.gx+a.k].forEach(p=>{s+=PG([[p-8,472],[p+8,472],[p+4,505],[p-4,505]],K.term,'#22262a',1.5)})});s+='</g>';
s+='<g'+cls('jdb')+'>';[296,304,312].forEach((y,i)=>{s+=L(g.x0+8,y,g.xEnd-8,y,K.cu,4.5)});s+=L(g.xEnd-8,304,g.xEnd+8,304,K.cu,4.5)+T(g.xEnd+10,290,'jeu de\nbarres',{s:16,f:K.cu,w:700})+'</g>';
g.cells.forEach(c=>{s+=T(c.cx,g.yt-44,c.id+(c.id.indexOf(c.ty)===0?'':' · '+c.ty),{s:18,w:700,a:'middle'})});
/* câble cellule PT → transformateur */
const cr=[0,1,2].map(k=>xT-34-k*9);s+='<g'+cls('cpt')+'>';[pt.cx-24,pt.cx,pt.cx+24].forEach((p,k)=>{s+=PL([[p,g.yb+2],[p,630+k*9],[cr[k]-20,630+k*9],[cr[k],610+k*9],[cr[k],300+k*0],[cr[k],292-k*9]],K.hta,4.5)});
s+=R((pt.cx+xT)/2-40,618,80,40,'none','#6c737c',2,{rx:6})+T((pt.cx+xT)/2,676,'brides',{s:14,a:'middle',f:K.mute});if(g.pt2){const p2=g.pt2;[p2.cx-24,p2.cx,p2.cx+24].forEach((p,k)=>{s+=PL([[p,g.yb+2],[p,662+k*7],[p2.cx+90,662+k*7]],K.hta,4)});s+=T(p2.cx+96,676,'vers T2 (même câblage)',{s:14,f:K.hta,w:600})}s+='</g>';
/* transformateur */
s+='<g'+cls('trw')+'>';s+=R(xT-30,540,390,20,'#3a3f45','#2b2f35',2)+T(xT+165,580,'bac de rétention',{s:14,a:'middle',f:'#fff'});
for(let i=0;i<10;i++){s+=L(xT-12+0,372+i*16,xT-2,372+i*16,K.tank,5);s+=L(xT+332,372+i*16,xT+342,372+i*16,K.tank,5)}
s+=R(xT,362,330,178,K.tank,'#2b2f35',2.5)+R(xT-6,352,342,12,K.tank,'#2b2f35',2.5)+C(xT+40,548,7,'#2b2f34')+C(xT+290,548,7,'#2b2f34');
s+=R(xT+24,382,282,146,'#f6f5f1','#2b2f35',1.5,{stroke_dasharray:'6 4'});
[xT+75,xT+165,xT+255].forEach(x=>{s+=R(x-7,390,14,132,'#7b838c')+R(x-22,402,13,108,'#6d8fbf','#2c4a76',1.2)+R(x+9,402,13,108,'#6d8fbf','#2c4a76',1.2)+R(x-38,398,15,116,'#c9765a','#7a2e1a',1.2)+R(x+23,398,15,116,'#c9765a','#7a2e1a',1.2)});
s+=T(xT+165,544-16,'',{s:1})+R(xT+146,334,46,20,'#2b2f34')+T(xT+169,349,'DGPT2',{s:12,a:'middle',w:700,f:'#fff'})+'</g>';
s+='<g'+cls('trh')+'>';[0,1,2].forEach(k=>{const x=xT+50+k*40;s+=R(x-8,318,16,36,K.bush,'#4a5058',2,{rx:4})+PA('M'+x+' 318 L'+x+' 300 Q'+x+' 292 '+(x-8)+' 292 L'+(cr[k]-0)+' '+(292-k*9),'#3d434a',9)+PA('M'+x+' 318 L'+x+' 300 Q'+x+' 292 '+(x-8)+' 292 L'+(cr[k])+' '+(292-k*9),K.term,5);s+=L(x+10,306,x+18,350,K.pe,1.6,{stroke_dasharray:'3 3'})});
s+=T(xT+50,250,'1U 1V 1W',{s:15,w:700})+'</g>';
/* BT : traversées, câbles, chemin de câbles, tableau */
const bx=[xT+200,xT+235,xT+270,xT+305],bl=['2N','2U','2V','2W'];s+='<g'+cls('trb')+'>';
bx.forEach((x,i)=>{s+=R(x-6,332,12,22,K.bush,'#4a5058',1.6,{rx:3})+R(x-9,326,18,7,K.cu,'#7a4a1a',1)+T(x,320,bl[i],{s:13,a:'middle',w:700})});
s+=R(xT+180,196,xB+120-(xT+180),14,'#d0d4d8','#6c737c',1.5);for(let x=xT+190;x<xB+110;x+=26)s+=L(x,196,x,210,'#8a939c',1.5);s+=T(xT+190,188,'chemin de câbles BT',{s:15,f:K.mute});
bx.forEach((x,i)=>{const c=i===0?K.neu:K.bt,xx=xB+40+i*14;s+=PL([[x,326],[x,236-i*7],[xx-4,236-i*7],[xx,250],[xx,300]],c,3.6)});
s+=R(xB,300,200,260,'#d7d9db','#4a5058',2.5)+T(xB+100,292,M.bt&&M.bt.tgbt?'TGBT':'Tableau BT',{s:17,a:'middle',w:700});
[1,2,3].forEach(i=>{const xx=xB+40+i*14;if(M.cBT)s+=C(xx,330,7,'none','#b35c00',2.4);s+=L(xx,300,xx,400,K.bt,3)});s+=L(xB+40,300,xB+40,505,K.neu,3);
if(M.cBT){s+=R(xB+120,318,64,34,'#2b2f34')+T(xB+152,340,'kWh',{s:15,a:'middle',w:700,f:'#7CFFB0'})+PA('M'+(xB+90)+' 330 L'+(xB+120)+' 335','#b35c00',1.6,'none',{stroke_dasharray:'3 3'})+T(xB+100,368,'TC de comptage',{s:13,f:'#b35c00'})}
s+=R(xB+60,400,80,62,'#eef1f4',K.ink,2.5)+T(xB+100,437,'Q0',{s:20,a:'middle',w:700})+T(xB+100,456,(M.Q0?M.Q0.In:'')+' A',{s:13,a:'middle',f:K.mute});
[1,2,3].forEach(i=>{const xx=xB+40+i*14;s+=L(xx,462,xx,548,K.bt,3)});s+=PL([[xB+40,505],[xB+40,548]],K.neu,3);
s+=PL([[xB+82,548],[xB+182,548],[xR+60,548]],K.bt,4,'none',{marker_end:'url(#pcar)'})+T(xR-6,532,'vers le TGBT',{s:15,a:'end',f:K.mute});s+='</g>';
/* terres */
s+='<g'+cls('pe')+'>'+gy(xw+30,596,xB+200-xw-30,8);g.cells.forEach(c=>{s+=L(c.cx+51,548,c.cx+51,596,K.pe,2.4)});s+=L(xT+20,540,xT+20,596,K.pe,2.4)+L(xB+20,560,xB+20,596,K.pe,2.4);
s+=PL([[xB+40,505],[xB+20,520],[xB+20,560]],K.pe,2.4,'none',{stroke_dasharray:'5 3'})+T(xB+48,525,'liaison neutre–terre',{s:12,f:K.pe,w:700});
s+=L(xw+38,596,xw+38,540,K.pe,3)+R(xw+28,516,34,24,'#fff',K.pe,2.5)+L(xw+33,528,xw+57,528,K.pe,2)+PL([[xw+52,540],[xw+52,556],[xw+16,556],[xw+16,830]],K.pe,3)+L(40,830,xR+40,830,K.pe,3,{stroke_dasharray:'14 8'})+T(xR+30,820,'prise de terre (boucle à fond de fouille)',{s:15,a:'end',f:K.pe,w:600})+T(xw+46,506,'barrette',{s:12,f:K.pe,w:700,a:'middle'})+'</g>';
/* flux d'énergie animé */
if(o.flow){const fl=[];const live=k=>!st||st>=k;const im1=arrs.length?{cx:arrs[0].gx}:pt;
  if(live(1))fl.push(['h',[[0,yF[0]],[im1.cx-34,yF[0]],[im1.cx,yF[0]-30],[im1.cx,g.yb]]]);
  if(live(4))fl.push(['h',[[im1.cx,g.yb],[im1.cx,304]]]);if(live(5))fl.push(['h',[[im1.cx,304],[pt.cx,304]]]);
  if(live(6))fl.push(['h',[[pt.cx,304],[pt.cx,g.yb]]]);if(live(7))fl.push(['h',[[pt.cx,g.yb],[pt.cx,639],[cr[1]-20,639],[cr[1],619],[cr[1],292],[xT+90,292]]]);
  if(live(8))fl.push(['h',[[xT+90,292],[xT+90,360],[xT+165,450]]]);if(live(10))fl.push(['b',[[xT+165,450],[xT+235,360],[xT+235,229],[xB+54,229],[xB+54,400]]]);
  if(live(12))fl.push(['b',[[xB+100,430],[xB+100,548],[xR+50,548]]]);
  s+=fl.map(f=>PL(f[1],f[0]==='h'?'#ff7a00':'#1f9bff',5,'none',{class:'pc-flow',opacity:0.95})).join('')}
/* repères d'étapes */
const i1=arrs.length?{cx:arrs[0].gx}:pt;const mk=[[1,xw-30,520],[2,i1.cx-62,640],[3,g.x0+12,522],[4,i1.cx-52,g.yt-50],[5,g.xEnd+30,348],[6,pt.cx-58,g.yt-50],[7,(pt.cx+xT)/2,600],[8,xT+120,280],[9,xT+165,462],[10,xT+290,222],[11,xw+45,470],[12,xB+170,430]];
s+=mk.map(m=>num(m[1],m[2],m[0],st===m[0])).join('');
const fc=o.crop?FOCUS(M,st):null;return fc?SVGv(fc,s,'Où se trouve l’étape '+st+' dans le poste'):SVG(g.W,H,s,'Vue d’ensemble du câblage HTA')}
function FOCUS(M,st){const g=geo(M),xT=g.xT,xB=g.xB,xw=g.xw,pt=g.pt,x0=g.x0,cw=g.cw;const F={1:[0,470,xw+300,330],2:[xw-120,420,560,300],3:[x0-60,380,2*cw+140,260],4:[x0-70,180,2*cw+150,440],5:[x0-50,196,g.xEnd-x0+200,250],6:[pt.x-90,180,pt.w+240,440],7:[pt.x-60,250,xT-pt.x+160,470],8:[xT-110,200,360,380],9:[xT-50,300,440,290],10:[xT+150,150,xB+280-(xT+150),430],11:[xw-90,430,xB+300-(xw-90),440]};const f=F[st];if(!f)return[0,0,g.W,880];const cx=f[0]+f[2]/2,cy=f[1]+f[3]/2;let h=Math.max(f[3]*1.08,f[2]*1.08/2,400),w=Math.min(g.W,h*2);h=w/2;let x=Math.max(0,Math.min(g.W-w,cx-w/2)),y=Math.max(0,Math.min(880-h,cy-h/2));return[Math.round(x),Math.round(y),Math.round(w),Math.round(h)]}

/* ---------- dessins de détail : dessin à gauche, repères numérotés, légende à droite ---------- */
const DW=860;
function wrap(str,n){const out=[];String(str).split('\n').forEach(par=>{let cur='';par.split(' ').forEach(w=>{if((cur+' '+w).trim().length>n&&cur){out.push(cur);cur=w}else cur=(cur?cur+' ':'')+w});out.push(cur)});return out}
const pin=(fx,fy,px,py,n)=>(fx!=null?L(fx,fy,px,py,'#e8590c',1.8)+C(fx,fy,3.2,'#e8590c'):'')+C(px,py,13,'#e8590c','#ffffff',2)+T(px,py+1,String(n),{s:14,a:'middle',w:700,f:'#fff',mid:true});
function legend(items,x,y,w){x=x||548;y=y||104;w=w||292;let s='',yy=y;const n=Math.floor((w-26)/7.6);
  items.forEach((t,i)=>{const ls=wrap(t,n);s+=C(x+12,yy+2,12,'#e8590c')+T(x+12,yy+3,String(i+1),{s:13,a:'middle',w:700,f:'#fff',mid:true});ls.forEach((l,k)=>{s+=T(x+32,yy+8+k*19,l,{s:15})});yy+=ls.length*19+11});return{s,y:yy}}
function frame(title,sub,items,body,foot,h){let s=T(24,40,title,{s:25,w:700})+(sub?T(24,66,sub,{s:16,f:K.mute}):'');s+=R(540,88,DW-556,10,'none');
  const lg=legend(items),fl=foot?wrap(foot,108):[];s+=L(530,96,530,Math.max(lg.y,h-60),'#d4d8de',1.5)+lg.s+body;const H=Math.max(h||520,lg.y+18+fl.length*19);
  if(foot){s+=fl.map((l,k)=>T(24,H-14-(fl.length-1-k)*19,l,{s:14.5,f:K.mute,w:k===0&&foot.startsWith('!')?700:500})).join('')}
  return{s,H,parts:{title,sub,items,body,foot,h:h||520}}}
const tre=(x,y,r)=>[[0,-r*0.6],[-r*0.55,r*0.4],[r*0.55,r*0.4]].map(d=>C(x+d[0],y+d[1],r*0.58,K.sheath,'#5a1111',1.2)+C(x+d[0],y+d[1],r*0.22,K.al)).join('');
function fin(t,M){return SVG(DW,t.H,t.s,'détail')}

function d1(M){let b='';
/* tranchée */
b+=R(30,120,230,340,'url(#pcsoil)')+R(30,112,230,8,'#9a8f7f');b+=PG([[70,120],[220,120],[202,460],[88,460]],'#efe4d2','#8d7b62',2);b+=R(91,362,108,96,'url(#pcsand)');
b+=L(78,300,212,300,'#e53935',4,{stroke_dasharray:'12 6'});
[[122,412],[170,412]].forEach(p=>{b+=C(p[0],p[1],22,'#fff','#d35400',4)+tre(p[0],p[1]+1,22)});
b+=L(244,120,244,412,K.mute,1.5,{marker_start:'url(#pcar)',marker_end:'url(#pcar)'});
/* entrée dans le poste */
b+=R(280,120,240,340,'url(#pcsoil)')+R(376,96,30,310,'url(#pcconc)','#8e8a82',1.5)+R(406,240,114,18,'url(#pcconc)','#8e8a82',1.5)+R(406,258,114,124,'#e9ebee','#7d848c',2);
b+=PG([[280,322],[406,306],[406,330],[280,346]],'#fbe9df','#d35400',2.5);for(let k=0;k<3;k++)b+=PA('M280 '+(328+k*6)+' L406 '+(312+k*6)+' Q450 '+(310+k*6)+' '+(462+k*8)+' 258',K.hta,3);
b+=R(402,302,9,32,'#5f6b73');b+=L(300,372,360,364,K.mute,1.6,{marker_start:'url(#pcar)'});
b+=pin(150,300,150,276,1)+pin(100,440,56,440,2)+pin(122,392,60,372,3)+pin(170,400,224,352,4)+pin(244,250,244,250,5)+pin(406,318,446,292,6)+pin(330,368,330,404,7)+pin(470,360,490,420,8);
const t=frame('1. L’arrivée du réseau','Coupe de la tranchée (à gauche) et entrée dans le poste (à droite)',[
'Grillage avertisseur rouge, au moins 20 cm au-dessus des câbles.','Lit et enrobage de sable : pas de cailloux contre les fourreaux.','Fourreau rouge en matière plastique : un circuit par fourreau.','Les trois câbles unipolaires d’un circuit, posés en trèfle, toujours ensemble.','Profondeur et protections mécaniques : règles du distributeur.','Obturateur étanche à l’entrée du fourreau (eau, gaz, rongeurs).','Fourreau en pente vers l’extérieur : l’eau ne coule pas vers le poste.','Caniveau du poste : les câbles y remontent vers les cellules d’arrivée.'],b,
'Ces câbles et leurs extrémités appartiennent au distributeur : toi, tu prépares les fourreaux, le caniveau et les accès selon les plans approuvés.',520);return t}

function d2(M){let b='';const cx=160,cy=290;
[[118,K.sheath],[106,'#c8792f'],[98,K.sc],[92,K.xl],[56,K.sc],[50,K.al]].forEach(l=>{b+=C(cx,cy,l[0],l[1],'#22262a',1.2)});
for(let a=0;a<360;a+=30)b+=C(cx+28*Math.cos(a*Math.PI/180),cy+28*Math.sin(a*Math.PI/180),10.5,'#c9ced3','#8a939c',1);b+=C(cx,cy,10.5,'#c9ced3','#8a939c',1);
for(let a=0;a<360;a+=15)b+=L(cx+59*Math.cos(a*Math.PI/180),cy+59*Math.sin(a*Math.PI/180),cx+89*Math.cos(a*Math.PI/180),cy+89*Math.sin(a*Math.PI/180),'#e8590c',1.3,{opacity:0.8});
b+=T(cx,cy+148,'champ électrique (orange) : radial\net régulier dans l’isolant',{s:15,a:'middle',f:'#c2410c'});
const y0=300,seg=[[310,22,K.al],[342,30,K.sc],[356,64,K.xl],[420,70,K.sc],[452,76,'#c8792f'],[482,84,K.sheath]];
seg.forEach((g,i)=>{b+=R(g[0],y0-g[1]/2,522-g[0],g[1],g[2],'#22262a',1.2)});for(let i=0;i<4;i++)b+=L(314+i*7,y0-8,320+i*7,y0+8,'#8a939c',1.5);
const mid=[326,349,388,436,467,502];seg.forEach((g,i)=>{b+=pin(mid[i],y0-g[1]/2,mid[i],y0-70-(i%2)*34,i+1)});
b+=T(410,y0+80,'écorché : chaque couche\nretirée sur une longueur',{s:14,a:'middle',f:K.mute});
const t=frame('2. Le câble HTA, couche par couche','Câble synthétique unipolaire 12/20 (24) kV à âme aluminium : coupe et écorché',[
'Âme en aluminium câblé : elle conduit le courant.','Semi-conducteur interne : il lisse la surface de l’âme.','Isolant PR (polyéthylène réticulé), environ 5,5 mm en 12/20 kV : il tient la tension.','Semi-conducteur externe : il lisse le champ côté écran. Il s’arrête net au bout du câble.','Écran métallique (rubans ou fils de cuivre, feuillard alu) : relié à la terre, il écoule le courant capacitif et le courant de défaut.','Gaine extérieure : étanchéité et protection mécanique.'],b,
'Là où le semi-conducteur externe s’arrête, le champ se concentre : c’est pourquoi toute extrémité contient un contrôle de champ (étape 3). Sections usuelles : 150 à 240 mm² Al sur le réseau, 50 à 95 mm² vers le transformateur d’un poste (selon l’étude).',540);return t}

function d3(M){let b='';const y=190;const seg=[[30,80,40,'#c8792f'],[110,120,52,K.xl],[230,90,76,'#3a3f45'],[320,50,58,K.sc],[370,50,64,'#c8792f'],[420,100,70,K.sheath]];
seg.forEach((g,i)=>{b+=R(g[0],y-g[2]/2,g[1]+(i===2?0:1),g[2],g[3],'#22262a',1.2,i===2?{rx:18}:{})});for(let i=0;i<3;i++)b+=R(42+i*22,y-18,9,36,'#8f5a26');
b+=PA('M398 '+(y+30)+' q 14 40 64 54 L 520 '+(y+84),'url(#pcgy)',8);
const mid=[70,170,275,345,395,470];mid.forEach((m,i)=>{b+=pin(m,y-seg[i][2]/2,m,y-70-(i%2)*30,i+1)});
const y2=410;[[30,false],[285,true]].forEach(([x0,good])=>{b+=R(x0,y2-78,235,138,'#f7f8fa','#d4d8de',1.2,{rx:8})+T(x0+12,y2-56,good?'Avec contrôle de champ':'Sans contrôle de champ',{s:16,w:700,f:good?K.ok:K.bad});
 b+=R(x0+12,y2-20,210,22,K.xl,'#22262a',1)+R(x0+112,y2-26,110,6,K.sc)+R(x0+12,y2+2,210,7,K.al);
 if(good){b+=PA('M'+(x0+112)+' '+(y2-26)+' C '+(x0+92)+' '+(y2-46)+' '+(x0+62)+' '+(y2-48)+' '+(x0+40)+' '+(y2-46),'#3a3f45',9);for(let i=0;i<6;i++)b+=L(x0+40+i*14,y2-20,x0+30+i*14,y2+2,'#e8590c',1.5)}
 else for(let i=0;i<6;i++)b+=L(x0+112,y2-20,x0+96-i*12,y2+2,'#e8590c',1.5);
 b+=(good?ok(x0+220,y2-60):ko(x0+220,y2-60));b+=T(x0+12,y2+36,good?'contraintes réparties :\nl’extrémité dure':'contraintes concentrées au bord :\nclaquage à terme',{s:13.5,f:good?K.ok:K.bad})});
const t=frame('3. Préparer et poser l’extrémité','Le câble préparé, de la cosse à la gaine, aux cotes du kit du fabricant',[
'Cosse sertie avec l’outil et la matrice de la section (bimétal sur âme aluminium).','Isolant nettoyé, sans entaille ni trace d’outil.','Contrôle de champ (cône ou déflecteur) : il prolonge le semi-conducteur et étale les contraintes.','Fin du semi-conducteur externe : coupe nette, à la cote du kit.','Écran repris en tresse, reliée à la barre de terre.','Gaine coupée à la cote du kit.'],b,
'Ordre des gestes : couper à longueur, dégainer, reprendre l’écran, ôter le semi-conducteur sans marquer l’isolant, nettoyer de l’isolant vers le semi-conducteur (jamais l’inverse), poser le contrôle de champ, sertir. Personnel formé au kit utilisé.',540);return t}

function cellSide(o){o=o||{};let s='';const w=300,h=400;
s+=R(0,0,w,h,K.cell,K.cellS,3)+R(0,-50,w,46,'#dfe2e6',K.cellS,2)+T(12,-22,'caisson BT',{s:14,f:K.mute});
s+=R(10,10,w-20,80,'#f6f7f8','#9aa2aa',1.5,{stroke_dasharray:'5 4'})+[0,1,2].map(i=>C(120+i*40,50,11,K.cu,'#7a4a1a',1.5)).join('');
s+=R(50,110,170,120,'#dbe3ec',K.ink,2.5,{rx:14});
s+=L(160,61,160,150,K.ink,4)+C(160,150,5,K.ink)+L(160,150,130,190,K.ink,4)+C(160,200,5,K.ink)+L(160,200,160,250,K.ink,4)+C(100,180,5,K.pe)+L(100,180,100,212,K.pe,3)+earth(100,212,0.6);
const yt=o.qm?335:250;if(o.qm)s+=L(160,250,160,262,K.ink,4)+R(148,262,24,70,K.fuse,'#6b5a3a',2);
s+=R(145,yt,30,14,'#7b838c','#3d434a',1.5)+PG([[146,yt+14],[174,yt+14],[168,yt+70],[152,yt+70]],K.term,'#22262a',1.5)+L(160,yt+70,160,h+50,K.hta,7);
s+=R(130,h-44,60,12,'#6c737c','#3d434a',1.5)+R(80,h-4,160,8,'#5f6b73');
s+=PA('M168 '+(yt+78)+' q 30 10 52 40 L232 '+(h-22),K.pe,3,'none',{stroke_dasharray:'3 3'})+R(222,h-26,30,10,'url(#pcgy)','#1e6b2e');
s+=L(w,0,w,h,'#2b2f35',5)+C(w-14,170,7,'#f5d061','#4a5058',1.5)+R(w-22,300,16,26,K.yel,'#8a6b10',1.5,{rx:3});return s}
function d4(M){let b='<g transform="translate(70,150) scale(0.84)">'+cellSide({})+pin(160,50,240,30,1)+pin(140,170,92,140,2)+pin(100,190,30,240,3)+pin(175,257,240,262,4)+pin(170,300,240,308,5)+pin(190,362,250,356,6)+pin(232,378,270,420,7)+pin(140,400,90,440,8)+pin(286,170,340,150,9)+pin(300,313,346,313,10)+'</g>';
b+=T(70,92,'vue de côté (la face avant est à droite)',{s:14,f:K.mute});
const t=frame('4. Raccorder un câble sur une cellule','Coupe latérale d’une cellule d’arrivée IM : le câble monte du caniveau et se boulonne sur la borne',[
'Jeu de barres (400 ou 630 A), commun à toutes les cellules.','Interrupteur-sectionneur dans son enveloppe : souvent à trois positions (fermé, ouvert, à la terre).','Sectionneur de terre : met le câble à la terre et en court-circuit.','Borne (traversée) : la cosse s’y boulonne au couple du constructeur.','Extrémité du câble.','Bride : le câble est tenu, l’extrémité ne porte pas son poids.','Tresse de l’écran vers la barre de terre de la cellule.','Plaque passe-câbles, puis le caniveau.','Voyants VPIS : présence de tension sur le câble.','Panneau d’accès aux câbles, verrouillé : il ne s’ouvre que sectionneur de terre fermé.'],b,
'On raccorde toujours un câble mis à la terre. Les câbles d’arrivée sont raccordés par le distributeur ; tu raccordes de la même façon ton départ vers le transformateur.',580);return t}

function d5(M){let b='';const pos=[['Fermé','le câble alimente\nle jeu de barres',1],['Ouvert','coupure visible\nou garantie',0],['À la terre','câble à la terre\net en court-circuit',2]];
pos.forEach((p,i)=>{const x=24+i*168,y=100;b+=R(x,y,156,330,'#f4f5f7','#c3c8ce',1.5,{rx:10})+T(x+78,y+30,p[0],{s:19,a:'middle',w:700});
 b+=L(x+16,y+62,x+140,y+62,K.cu,6)+L(x+78,y+62,x+78,y+102,K.ink,4)+C(x+78,y+104,5,K.ink);
 if(p[2]===1)b+=L(x+78,y+104,x+78,y+168,K.ink,5);else if(p[2]===0)b+=L(x+78,y+104,x+108,y+152,K.ink,5);else b+=L(x+78,y+104,x+108,y+144,K.ink,5)+L(x+78,y+170,x+38,y+146,K.pe,5);
 b+=C(x+78,y+170,5,K.ink)+C(x+38,y+146,5,K.pe)+earth(x+38,y+146,0.7)+L(x+78,y+170,x+78,y+240,K.hta,7);
 const live=p[2]!==2;[0,1,2].forEach(k=>{b+=C(x+48+k*30,y+262,9,live?'#f5d061':'#d4d7db','#4a5058',1.5)});b+=T(x+78,y+300,p[1],{s:13,a:'middle',f:K.mute})});
b+=pin(24+78,162,24+130,132,1)+pin(24+168+108,252,24+168+140,220,2)+pin(24+336+38,246,24+336+20,214,3)+pin(24+48,362,24+22,330,4);
const t=frame('5. L’interrupteur et ses trois positions','Le synoptique de la cellule et les voyants dans chaque position',[
'Fermé : le câble est relié au jeu de barres.','Ouvert : le câble est séparé du jeu de barres.','À la terre : le câble est relié à la terre et en court-circuit.','Voyants VPIS : allumés si le câble est sous tension. Éteints ne suffit pas : on vérifie l’absence de tension avec le dispositif prévu avant la mise à la terre.'],b,
'Les verrouillages empêchent de passer directement de « fermé » à « à la terre », et de fermer l’interrupteur quand la terre est en place.',500);return t}

function d6(M){const qm=M.ptQM!=null?M.ptQM:M.fusOk;let b='';
if(qm){const x=40,y=120;[0,1,2].forEach(k=>{const px=x+60+k*70;b+=L(px,y,px,y+30,K.ink,4)+C(px,y+32,5,K.ink)+L(px,y+32,px+18,y+80,K.ink,4)+C(px,y+86,5,K.ink)+L(px,y+86,px,y+110,K.ink,4);
  b+=R(px-14,y+110,28,130,K.fuse,'#6b5a3a',2)+R(px-14,y+110,28,12,'#9aa2aa')+R(px-14,y+228,28,12,'#9aa2aa')+PG([[px-6,y+240],[px+6,y+240],[px,y+252]],K.bad)+L(px,y+252,px,y+300,K.ink,4)});
 b+=L(x+20,y+56,x+230,y+56,'#6b5a3a',2,{stroke_dasharray:'6 4'})+L(x+20,y+56,x+20,y+252,'#6b5a3a',2,{stroke_dasharray:'6 4'})+L(x+20,y+252,x+194,y+252,'#6b5a3a',2,{stroke_dasharray:'6 4'});
 b+=L(x+232,y+98,x+266,y+98,K.pe,3)+earth(x+266,y+98,0.6)+L(x+232,y+280,x+266,y+280,K.pe,3)+earth(x+266,y+280,0.6);
 b+=L(x+130,y+300,x+130,y+350,K.hta,8)+T(x+146,y+346,'vers le transformateur',{s:14,f:K.hta,w:600});
 b+=pin(x+148,y+56,x+300,y+40,1)+pin(x+232,y+98,x+300,y+118,2)+pin(x+130,y+175,x+300,y+180,3)+pin(x+200,y+246,x+300,y+238,4)+pin(x+20,y+150,x-4,y+120,5)+pin(x+232,y+280,x+300,y+290,6)+pin(x+130,y+330,x+60,y+340,7);
 const t=frame('6. La protection du transformateur : cellule QM','Combiné interrupteur-fusibles : le fusible coupe le court-circuit, son percuteur fait ouvrir les trois phases',[
 'Interrupteur : il coupe le courant de charge, pas le court-circuit.','Sectionneur de terre amont.','Fusibles HTA '+nf(M.fus,1)+' A pour ton poste (estimation ; calibre exact dans le tableau du constructeur).','Percuteur : quand un fusible fond, il sort.','Tringlerie : le percuteur déclenche l’ouverture de l’interrupteur sur les trois phases.','Sectionneur de terre aval (côté câble), verrouillé avec l’interrupteur.','Départ du câble vers le transformateur, raccordé comme à l’étape 4.'],b,
 'Les fusibles se changent par trois, au calibre, à la tension et à la longueur prévus par la cellule, percuteur orienté comme indiqué. La bobine de déclenchement reçoit aussi l’ordre du DGPT2 du transformateur.',540);return t}
const x=40,y=120;[0,1,2].forEach(k=>{const px=x+40+k*60;b+=L(px,y,px,y+40,K.ink,4)+L(px,y+120,px,y+300,K.ink,4)+C(px,y+176,12,'none',K.ink,3)});b+=R(x+10,y+40,180,80,'#dbe3ec',K.ink,2.5)+T(x+100,y+86,'disjoncteur',{s:15,a:'middle',w:700});
b+=R(x+220,y+30,110,60,'#2b2f34')+T(x+275,y+58,'relais',{s:15,a:'middle',w:700,f:'#fff'})+T(x+275,y+78,'51 / 51N',{s:13,a:'middle',f:'#ffd27a'});
b+=PA('M'+(x+172)+' '+(y+176)+' L'+(x+250)+' '+(y+176)+' L'+(x+250)+' '+(y+90),'#b35c00',2,'none',{stroke_dasharray:'5 3'})+PA('M'+(x+220)+' '+(y+50)+' L'+(x+196)+' '+(y+50)+' L'+(x+196)+' '+(y+72),K.bad,2,'none',{stroke_dasharray:'5 3',marker_end:'url(#pcarR)'});
const tx=380,ty=150;b+=R(tx-10,ty-40,150,330,'#f4f5f7','#c3c8ce',1.5,{rx:10})+L(tx+65,ty-20,tx+65,ty+270,K.hta,12)+R(tx+30,ty+110,70,20,'none','#b35c00',5,{rx:9});
b+=PA('M'+(tx+72)+' '+(ty+40)+' C '+(tx+130)+' '+(ty+50)+' '+(tx+100)+' '+(ty+150)+' '+(tx+70)+' '+(ty+170)+' L'+(tx+40)+' '+(ty+230)+' L'+(tx+10)+' '+(ty+250),K.pe,4)+earth(tx+10,ty+250,0.6);
b+=pin(x+100,y+60,x+100,y+20,1)+pin(x+52,y+176,x+10,y+210,2)+pin(x+275,y+60,x+340,y+20,3)+pin(x+196,y+60,x+180,y+150,4)+pin(tx+65,ty+120,tx+125,ty+100,5)+pin(tx+105,ty+120,tx+125,ty+200,6);
const t=frame('6. La protection du transformateur : cellule DM1','Disjoncteur commandé par un relais qui mesure les courants par des TC',[
'Disjoncteur : il coupe le court-circuit.','TC (transformateurs de courant) : l’image des courants pour le relais.','Relais 51/51N : réglages de la fiche du distributeur, puis essais et scellés.','Ordre d’ouverture du relais vers le disjoncteur.','Tore homopolaire sur un départ.','Si l’écran est mis à la terre au-dessus du tore, sa tresse repasse dans le tore : sinon le tore mesure aussi le courant d’écran.'],b,
'Pas de tore sur les câbles d’arrivée du distributeur. La bobine de déclenchement reçoit aussi l’ordre du DGPT2 du transformateur.',540);return t}

function d7(M){let b='';
b+=R(30,110,230,180,'#e9ebee','#7d848c',2)+R(44,240,200,10,'#9aa2aa')+R(44,124,10,126,'#9aa2aa')+tre(150,206,30)+R(108,229,86,8,'#6c737c')+PA('M110 231 Q 150 150 190 231','#6c737c',4);
b+=T(145,280,'coupe du caniveau',{s:13,a:'middle',f:K.mute});
b+=PA('M300 130 L390 130 Q 480 130 480 220 L 480 290',K.hta,12)+PA('M390 130 Q 480 130 480 220',K.mute,1.5,'none',{stroke_dasharray:'4 4'})+L(390,220,476,220,K.mute,1.5,{marker_end:'url(#pcar)'})+C(390,220,4,K.mute)+T(400,212,'R',{s:18,w:700});
const y=340;b+=R(40,y,170,70,'#a7adb4','#5f6b73',2);[0,1,2].forEach(k=>{b+=C(80+k*45,y+35,14,'#fff','#5f6b73',2)+C(80+k*45,y+35,7,K.sheath)});b+=ko(222,y+12)+T(40,y+92,'acier, une phase par trou',{s:13,f:K.bad,w:600});
b+=R(290,y,170,70,'#e3e6ea','#5f6b73',2)+C(375,y+35,30,'#fff','#5f6b73',2)+tre(375,y+36,24)+ok(472,y+12)+T(290,y+92,'plaque amagnétique, 3 phases ensemble',{s:13,f:K.ok,w:600});
b+=pin(150,190,60,150,1)+pin(150,233,230,180,2)+pin(49,200,40,300,3)+pin(440,175,500,150,4)+pin(80,y+35,110,y-18,5)+pin(375,y+35,420,y-18,6);
const t=frame('7. Le câble vers le transformateur','Trois unipolaires en trèfle, bridés, sans rayon trop serré ni boucle magnétique',[
'Les trois phases en trèfle, au contact.','Bride (collier) tous les 0,6 à 1 m selon le fabricant : elle tient les efforts d’un court-circuit.','Support fixé au caniveau.','Rayon de courbure ≥ 15 à 20 fois le diamètre extérieur (valeur du fabricant) : il fixe la profondeur du caniveau.','À éviter : une phase seule dans un trou d’une pièce en acier (courants induits, échauffement).','À faire : les trois phases ensemble, dans une plaque amagnétique (aluminium, inox).'],b,
'Ton projet : environ '+nf(M.htaL,0)+' m de câble par phase entre la cellule et le transformateur. Pas de jonction dans le poste ; repérage des phases aux deux bouts.',520);return t}

function d8(M){let b='';const x=60,y=120;
b+=R(x-20,y+250,300,70,K.tank,'#2b2f35',2.5)+R(x-30,y+238,320,14,K.tank,'#2b2f35',2)+T(x+130,y+296,'cuve du transformateur',{s:14,a:'middle',f:'#fff'});
b+=PG([[x+110,y+238],[x+150,y+238],[x+140,y+170],[x+120,y+170]],'#c9b98f','#6b5a3a',2);
b+=PA('M'+(x+130)+' '+(y+236)+' L'+(x+130)+' '+(y+110)+' Q'+(x+130)+' '+(y+60)+' '+(x+80)+' '+(y+60)+' L'+(x-10)+' '+(y+60),'#3d434a',52,'none',{stroke_linecap:'butt'})+R(x+104,y+110,52,128,'#3d434a',null,1,{rx:8});
b+=PA('M'+(x+130)+' '+(y+226)+' L'+(x+130)+' '+(y+100),'#c8792f',7)+PA('M'+(x-40)+' '+(y+60)+' L'+(x+20)+' '+(y+60),K.sheath,24,'none',{stroke_linecap:'butt'});
b+=C(x+130,y+70,11,'#9aa2aa','#2b2f34',2)+PA('M'+(x+156)+' '+(y+200)+' q 30 10 40 46','url(#pcgy)',6);
b+=R(330,300,180,150,'#f4f5f7','#c3c8ce',1.5,{rx:10})+T(420,326,'commutateur de prises',{s:14,w:700,a:'middle'})+C(420,386,30,'#dfe2e6','#4a5058',2);
['+5','+2,5','0','−2,5','−5'].forEach((t,i)=>{const a=(-150+i*30)*Math.PI/180;b+=T(420+46*Math.cos(a),386+46*Math.sin(a)+5,t,{s:11,a:'middle'})});b+=L(420,386,420,362,K.ink,5)+T(420,438,'%',{s:12,a:'middle',f:K.mute});
b+=pin(x+130,y+200,x+200,y+190,1)+pin(x+104,y+140,x+40,y+150,2)+pin(x+80,y+40,x+80,y+10,3)+pin(x+190,y+246,x+230,y+220,4)+pin(x+130,y+70,x+190,y+70,5)+pin(x-20,y+60,x-20,y+110,6)+pin(420,386,352,424,7);
const t=frame('8. Le raccordement sur le transformateur','Traversée embrochable et connecteur séparable : un raccordement blindé, sans partie nue',[
'Traversée embrochable : interface A (250 A, embrochée) ou C (630 A, boulonnée). Le contact se fait dans un cône isolant.','Connecteur séparable coudé ou en T, adapté au câble et à l’interface.','Enveloppe extérieure semi-conductrice : toucher sans danger tant qu’elle est à la terre.','Fil de terre du connecteur vers la cuve et la barre de terre.','Point de test capacitif, sous capuchon (présence de tension).','Câble venant de la cellule de protection.','Commutateur de prises : il règle la tension BT ; à manœuvrer hors tension uniquement.'],b,
'Bornes HTA repérées 1U, 1V, 1W : respecte l’ordre des phases de la cellule. Interface graissée avec le produit du fabricant, connecteur embroché à fond et verrouillé. Ton transformateur : '+M.Sn+' kVA, '+M.U+' kV, In HTA '+nf(M.InH,2)+' A.',540);return t}

function d9(M){let b='';const x=36,y=150;const col=[x+50,x+150,x+250];
col.forEach(c=>{b+=R(c-8,y+40,16,220,'#7b838c')+R(c-40,y+60,22,180,'#c9765a','#7a2e1a',1.5)+R(c+18,y+60,22,180,'#c9765a','#7a2e1a',1.5)+R(c-18,y+76,9,148,'#6d8fbf')+R(c+9,y+76,9,148,'#6d8fbf')});
b+=R(x-6,y+24,320,16,'#7b838c')+R(x-6,y+260,320,16,'#7b838c');
b+=PL([[col[0]-29,y+60],[col[0]-29,y-6],[col[1]-29,y-6],[col[1]-29,y+60]],K.htaL,2.5)+PL([[col[1]+29,y+60],[col[1]+29,y+4],[col[2]-29,y+4],[col[2]-29,y+60]],K.htaL,2.5)+PL([[col[2]+29,y+60],[col[2]+29,y-16],[col[0]+29,y-16],[col[0]+29,y+60]],K.htaL,2.5);
['1U','1V','1W'].forEach((t,i)=>b+=T(col[i],y-24,t,{s:14,w:700,f:K.htaL,a:'middle'}));
b+=L(col[0]+14,y+240,col[0]+14,y+300,K.neu,2.5)+L(col[1]+14,y+240,col[1]+14,y+300,K.neu,2.5)+L(col[2]+14,y+240,col[2]+14,y+300,K.neu,2.5)+L(col[0]+14,y+300,col[2]+14,y+300,K.neu,2.5)+L(col[2]+14,y+300,col[2]+50,y+300,K.neu,2.5)+T(col[2]+54,y+305,'2N',{s:14,w:700,f:K.neu});
const vx=440,vy=250,rr=62;b+=C(vx,vy,rr+22,'#f7f8fa','#d4d8de',1.5);for(let h=1;h<=12;h++){const a=(h*30-90)*Math.PI/180;b+=T(vx+(rr+12)*Math.cos(a),vy+(rr+12)*Math.sin(a)+4,String(h),{s:11,a:'middle',f:K.mute})}
const A=a=>[vx+rr*Math.cos((a-90)*Math.PI/180),vy+rr*Math.sin((a-90)*Math.PI/180)];b+=PG([A(0),A(120),A(240)],'none',K.htaL,3);
[[330,'2U'],[90,'2V'],[210,'2W']].forEach(p=>{const e=[vx+rr*0.62*Math.cos((p[0]-90)*Math.PI/180),vy+rr*0.62*Math.sin((p[0]-90)*Math.PI/180)];b+=L(vx,vy,e[0],e[1],K.blue,3)});b+=C(vx,vy,4,K.neu);
b+=pin(col[0],y+150,col[0]-2,y+330,1)+pin(col[1]-14,y+120,col[1]-60,y+330,2)+pin(col[1]+29,y+100,col[1]+60,y+330,3)+pin(col[1],y-6,col[1]+30,y-40,4)+pin(col[2]+50,y+300,col[2]+50,y+330,5)+pin(vx,vy-rr,vx+70,vy-80,6);
const k=M.U*1000/410;const t=frame('9. Dans le transformateur : le couplage Dyn11','Primaire HTA en triangle (D), secondaire BT en étoile avec neutre sorti (yn), déphasage 330°',[
'Circuit magnétique à trois colonnes.','Enroulement BT (bleu), près du noyau, en étoile.','Enroulement HTA (rouge), autour, en triangle.','Bornes HTA 1U, 1V, 1W : pas de neutre côté HTA.','Neutre BT sorti (2N).','Diagramme : 2U est à « 11 heures » quand 1U est à « 12 heures » (indice 11).'],b,
'Rapport à vide : '+nf(M.U*1000,0)+' V / 410 V = '+nf(k,1)+'. Pourquoi Dyn11 : le neutre BT est disponible, les courants de rang 3 circulent dans le triangle, et une charge monophasée BT se répartit sur deux phases HTA.',540);return t}

function d10(M){let b='';const x=40,y=150;b+=R(x,y+150,280,36,K.tank,'#2b2f35',2)+T(x+140,y+174,'couvercle, côté BT',{s:13,a:'middle',f:'#fff'});
['2N','2U','2V','2W'].forEach((t,i)=>{const bx=x+40+i*66;b+=R(bx-9,y+112,18,38,K.bush,'#4a5058',2,{rx:4})+R(bx-21,y+98,42,14,K.cu,'#7a4a1a',1.5)+T(bx+13,y+138,t,{s:13,w:700,f:i?K.ink:K.neu});
 for(let k=0;k<2;k++)b+=PA('M'+(bx-9+k*18)+' '+(y+98)+' L'+(bx-9+k*18)+' '+(y+40)+' L'+(bx-9+k*18+20)+' '+(y-10),i?K.bt:K.neu,4)});
b+=R(x+10,y+28,270,8,'#9aa2aa');
const tx=370,ty=150;b+=R(tx-20,ty-40,170,290,'#f4f5f7','#c3c8ce',1.5,{rx:10})+L(tx+30,ty-30,tx+30,ty+240,K.bt,8)+R(tx+6,ty+60,48,28,'none','#b35c00',5,{rx:11})+T(tx-2,ty+60,'P1',{s:13,a:'end',f:'#b35c00',w:700})+T(tx-2,ty+98,'P2',{s:13,a:'end',f:'#b35c00',w:700});
b+=PA('M'+(tx+54)+' '+(ty+68)+' L'+(tx+110)+' '+(ty+68)+' L'+(tx+110)+' '+(ty+20),'#b35c00',2)+PA('M'+(tx+54)+' '+(ty+80)+' L'+(tx+126)+' '+(ty+80)+' L'+(tx+126)+' '+(ty+20),'#b35c00',2)+R(tx+92,ty-10,52,30,'#2b2f34')+T(tx+118,ty+10,'S1 S2',{s:11,a:'middle',f:'#fff',w:700});
b+=R(tx+6,ty+150,50,60,'#eef1f4',K.ink,2)+T(tx+31,ty+186,'Q0',{s:15,a:'middle',w:700});
b+=pin(x+106,y+105,x+106,y+222,1)+pin(x+40,y+105,x+40,y+222,2)+pin(x+132,y+40,x+180,y+10,3)+pin(x+31,y+60,x+10,y+20,4)+pin(x+150,y+32,x+230,y+60,5)+pin(tx+30,ty+74,tx+90,ty+130,6)+pin(tx+118,ty+20,tx+150,ty+60,7)+pin(tx+56,ty+180,tx+100,ty+200,8);
const t=frame('10. Le secondaire : bornes BT, câbles, comptage, Q0','Des bornes du transformateur au disjoncteur général',[
'Bornes 2U, 2V, 2W : cosses serties, serrage au couple, bornes capotées.','Borne de neutre 2N, câble repéré bleu.','Câbles par groupes : chaque groupe réunit une phase de chaque, de même longueur, pour partager le courant.','Neutre : section donnée par l’étude.','Support (chemin de câbles, rail) : les traversées ne portent pas les câbles.',M.cBT?'TC de comptage : P1 côté transformateur, P2 côté charge.':'Comptage en HTA dans ton poste : pas de TC de comptage BT.','Secondaire S1-S2 vers un bornier d’essai : jamais ouvert en charge (surtension dangereuse) ; on le court-circuite d’abord.','Q0, premier appareil BT : il sépare le transformateur du TGBT.'],b,
'Ton projet : Q0 '+(M.Q0?M.Q0.In+' A, '+M.Q0.pdc+' kA':'')+(M.link&&M.link.cable?' ; liaison '+M.link.cable:'')+'. In BT '+nf(M.InB,1)+' A.',540);return t}

function d11(M){let b='';const bx=150,by=280;b+=R(bx,by,220,24,'url(#pcgy)','#1e6b2e',2);
const it=[['Cellules',50,130],['Écrans HTA',200,110],['Cuve',350,130],['Grillage, portes',40,420],['Tableau BT',200,440],['Neutre BT',360,420]];
it.forEach((p,i)=>{b+=R(p[1],p[2],130,40,'#ffffff',K.pe,2,{rx:8})+T(p[1]+65,p[2]+26,p[0],{s:14,a:'middle',w:600});const yy=p[2]<by?p[2]+40:p[2];b+=L(p[1]+65,yy,bx+30+i*32,p[2]<by?by:by+24,K.pe,2.6)});
b+=L(bx+110,by+24,bx+110,by+60,K.pe,4)+R(bx+90,by+60,40,22,'#fff',K.pe,2.5)+L(bx+96,by+71,bx+124,by+71,K.pe,2);
b+=PL([[bx+130,by+71],[480,by+71],[480,500]],K.pe,4)+L(30,500,500,500,K.pe,4,{stroke_dasharray:'16 8'});
b+=pin(115,170,115,170,1)+pin(265,150,265,150,2)+pin(415,170,415,170,3)+pin(105,420,105,420,4)+pin(265,440,265,440,5)+pin(425,420,425,420,6)+pin(bx+110,by+71,bx+170,by+100,7)+pin(60,500,60,476,8);
const t=frame('11. Les terres du poste','Tout ce qui est métallique et ne doit pas être sous tension est relié à la barre de terre',[
'Masses de chaque cellule (barre de terre du tableau HTA).','Écrans des câbles HTA, aux deux extrémités.','Cuve du transformateur.','Grillage, portes, huisseries métalliques.','Masse du tableau BT.',(M.sch&&M.sch.slice(2)==='R'?'Neutre BT, relié à la même terre (schéma '+M.sch+').':'Neutre BT : selon le schéma du poste ('+M.sch+').'),'Barrette de mesure : on l’ouvre pour mesurer la prise de terre.','Ceinture en cuivre nu à fond de fouille, complétée par des piquets si besoin.'],b,
'Une liaison par masse, pas en guirlande. Sections de l’étude (tenue au courant de défaut), en pratique 25 à 50 mm² Cu. Ton projet : schéma '+M.sch+(M.Up!=null?', R × Ih ≈ '+nf(M.Up,0)+' V':'')+'.',560);return t}

function d12(M){let b='';const x=30,y=110;b+=R(x,y,480,190,'#f4f5f7','#c3c8ce',1.5,{rx:10})+T(x+14,y+26,'Mesure d’isolement d’un câble HTA',{s:15,w:700});
b+=R(x+20,y+50,90,70,'#ffd54f','#8a6b10',2,{rx:8})+T(x+65,y+82,'5 kV',{s:17,a:'middle',w:700})+T(x+65,y+104,'MΩ',{s:13,a:'middle'});
[0,1,2].forEach(k=>{const yy=y+70+k*30;b+=L(x+200,yy,x+440,yy,K.hta,7)});
b+=PA('M'+(x+110)+' '+(y+66)+' L'+(x+180)+' '+(y+66)+' L'+(x+180)+' '+(y+70)+' L'+(x+200)+' '+(y+70),K.bad,2.5)+PA('M'+(x+110)+' '+(y+104)+' L'+(x+160)+' '+(y+104)+' L'+(x+160)+' '+(y+160),K.pe,2.5)+L(x+160,y+100,x+200,y+100,K.pe,2.5)+L(x+160,y+130,x+200,y+130,K.pe,2.5)+earth(x+160,y+160,0.6);
b+=T(x+200,y+172,'une âme contre l’écran, les autres\nà la terre ; puis on tourne',{s:13,f:K.mute});
const y2=320;b+=R(x,y2,480,170,'#f4f5f7','#c3c8ce',1.5,{rx:10})+T(x+14,y2+26,'Première mise sous tension',{s:15,w:700});
b+=L(x+30,y2+80,x+90,y2+80,K.hta,5)+R(x+90,y2+64,50,32,'#dbe3ec',K.ink,2)+T(x+115,y2+86,'PT',{s:13,a:'middle',w:700})+L(x+140,y2+80,x+180,y2+80,K.hta,5)+C(x+200,y2+80,18,'none',K.htaL,3)+C(x+222,y2+80,18,'none',K.blue,3)+L(x+240,y2+80,x+300,y2+80,K.bt,5);
b+=L(x+300,y2+80,x+322,y2+66,K.bt,5)+L(x+330,y2+80,x+380,y2+80,K.bt,5)+T(x+346,y2+106,'Q0 ouvert',{s:13,f:K.bad,w:700})+C(x+270,y2+118,15,'#fff',K.ink,2)+T(x+270,y2+123,'V',{s:14,a:'middle',w:700})+L(x+270,y2+103,x+270,y2+82,K.ink,1.5);
b+=T(x+30,y2+158,'≈ 410 V entre phases, 237 V phase-neutre, ordre des phases vérifié',{s:13,f:K.mute});
b+=pin(x+100,y+116,x+126,y+146,1)+pin(x+115,y2+64,x+115,y2+46,6)+pin(x+285,y2+118,x+330,y2+130,7)+pin(x+311,y2+76,x+360,y2+46,8);
const t=frame('12. Contrôler, puis mettre sous tension','Les essais, puis la première mise sous tension dans un ordre précis',[
'Contrôle visuel ; couples serrés et marqués d’un trait de peinture.','Isolement des câbles HTA, essai de gaine, essai après pose (valeurs et durées du fabricant).','Continuité des écrans et des terres ; mesure de la prise de terre.','Transformateur : position de prise, isolement, DGPT2 essayé, fusibles au bon calibre.','Verrouillages, VPIS, schéma affiché, équipements de sécurité.','Q0 ouvert : fermer la cellule de protection, le transformateur est sous tension à vide.','Mesurer la BT à vide et vérifier l’ordre des phases.','Fermer Q0, puis les départs du TGBT un à un.'],b,
'Les étapes 6 à 8 viennent après l’accord du distributeur et sa mise en service : jusque-là, le poste reste hors tension.',540);return t}

/* ---------- les 12 étapes ---------- */
const STEPS=[
{k:['res'],t:'L’arrivée du réseau',s:'Les câbles du distributeur arrivent sous terre et entrent dans le caniveau du poste.',d:d1,
 voir:['Deux circuits HTA en coupure d’artère (un seul en simple dérivation), chacun fait de 3 câbles unipolaires posés en trèfle dans un fourreau rouge.','Un grillage avertisseur rouge au-dessus, du sable autour, puis l’entrée dans le caniveau par le mur ou la dalle.'],
 gestes:['Tu poses les fourreaux en attente et le caniveau selon les plans approuvés ; le distributeur tire ses câbles et fait ses extrémités.','Fourreaux en pente vers l’extérieur, obturés côté poste (eau, gaz, rongeurs).','Un circuit par fourreau, les trois phases ensemble.'],
 verif:['Diamètre et nombre de fourreaux demandés par le distributeur, plus une réserve.','Rayon de courbure possible à l’entrée du caniveau.','Profondeur et protections mécaniques conformes à ses règles.'],
 err:['Fourreau qui remonte vers le poste : l’eau entre et stagne dans le caniveau.','Phases séparées dans des fourreaux différents (échauffement par induction).'],
 proj:M=>['Schéma d’alimentation : '+(M.S.alim==='artere'?'coupure d’artère, deux circuits':M.S.alim==='double'?'double dérivation, deux circuits venant de deux artères':'simple dérivation, un circuit')+'.']},
{k:['res'],t:'Le câble HTA, couche par couche',s:'Comprendre le câble pour comprendre pourquoi on le prépare avec tant de soin.',d:d2,
 voir:['Âme en aluminium, semi-conducteur interne, isolant PR, semi-conducteur externe, écran métallique, gaine.','Les deux semi-conducteurs rendent le champ électrique régulier dans l’isolant ; l’écran, relié à la terre, écoule le courant capacitif et le courant de défaut.'],
 gestes:['Stocker les tourets fermés, extrémités capuchonnées (l’humidité dans l’âme est un défaut durable).','Respecter l’effort de tirage et le rayon de courbure pendant la pose.'],
 verif:['Tension assignée 12/20 (24) kV en 20 kV (8,7/15 (17,5) kV en 15 kV).','Section et matière de l’âme conformes à l’étude.'],
 err:['Gaine blessée pendant le tirage : l’eau atteint l’écran, puis l’isolant.'],
 proj:M=>['Réseau : '+M.U+' kV ; câble client vers le transformateur dimensionné par la tenue au court-circuit (étape 8 de la partie 4 du guide).']},
{k:['ext','res'],t:'L’extrémité (ou le connecteur)',s:'Là où le câble est coupé, le champ se concentre : l’extrémité le maîtrise.',d:d3,
 voir:['Une extrémité intérieure (sur une borne de cellule) ou un connecteur séparable (sur une traversée embrochable).','Le contrôle de champ (cône, déflecteur) prolonge le semi-conducteur et étale les contraintes.'],
 gestes:['Suivre la notice du kit, cote par cote : dégainage, reprise de l’écran en tresse, retrait du semi-conducteur sans entailler l’isolant.','Nettoyer de l’isolant vers le semi-conducteur, jamais l’inverse (on ramènerait du carbone sur l’isolant).','Sertir la cosse avec l’outil et la matrice de la section ; cosse bimétal sur âme alu.','Personnel formé au kit utilisé ; les extrémités du réseau sont faites par le distributeur.'],
 verif:['Kit adapté au câble (section, tension, type d’écran) et à l’interface (borne ou traversée).','Aucune trace d’outil sur l’isolant ; longueurs conformes.'],
 err:['Entaille dans l’isolant au retrait du semi-conducteur : claquage des mois plus tard.','Nettoyage dans le mauvais sens, ou doigts sur l’isolant nettoyé.'],
 proj:M=>[]},
{k:['im','ext'],t:'Raccorder sur la cellule d’arrivée',s:'Le câble monte du caniveau, est bridé, et sa cosse se boulonne sur la borne de la cellule.',d:d4,
 voir:['Le compartiment câbles en bas de la cellule, la borne (traversée) de chaque phase, la bride, la tresse d’écran.','Le panneau d’accès ne s’ouvre que sectionneur de terre fermé.'],
 gestes:['Câble mis à la terre (sectionneur de terre fermé) avant toute intervention.','Présenter le câble à la bonne longueur, le brider : l’extrémité ne doit pas porter le poids du câble.','Boulonner la cosse au couple du constructeur, marquer le serrage.','Relier la tresse d’écran à la barre de terre de la cellule ; respecter l’ordre des phases L1, L2, L3.'],
 verif:['Concordance des phases avec le réseau (le distributeur la vérifie).','Distances entre phases et vers la masse respectées, aucun câble en appui sur une autre extrémité.'],
 err:['Câble non bridé : l’extrémité se fissure sous le poids et les vibrations.','Tresse d’écran oubliée : l’écran flotte, risque de décharges et de tension de contact.'],
 proj:M=>['Cellules d’arrivée de ton poste : '+M.cells.filter(c=>c.ty==='IM'||c.ty==='NSM').map(c=>c.id).join(' et ')+(M.S.alim==='double'?' (deux câbles, normal et secours, dans une seule cellule de permutation)':'')+' ; manœuvrées par le distributeur.']},
{k:['jdb','im'],t:'L’interrupteur et le jeu de barres',s:'Le jeu de barres relie les cellules ; l’interrupteur relie le câble au jeu de barres.',d:d5,
 voir:['Trois barres de cuivre qui traversent toutes les cellules, en haut.','Un interrupteur-sectionneur par câble, souvent à trois positions : fermé, ouvert, à la terre.'],
 gestes:['Si les cellules arrivent séparément, raccorder les jeux de barres entre elles au couple du constructeur (pièces de liaison fournies).','Vérifier le fonctionnement des manœuvres et des verrouillages à vide.'],
 verif:['Courant assigné du jeu de barres (400 ou 630 A) cohérent avec la boucle.','Voyants VPIS fonctionnels (testés à la mise sous tension).'],
 err:['Raccord de barres serré « à la main » : point chaud, puis destruction.'],
 proj:M=>['Tableau HTA : '+M.cells.map(c=>c.id+' ('+c.ty+')').join(' + ')+'.']},
{k:['pt','jdb'],t:'La protection du transformateur',s:'Une cellule QM (fusibles) ou DM1 (disjoncteur et relais) entre le jeu de barres et le câble du transformateur.',d:d6,
 voir:['QM : interrupteur, trois fusibles à percuteur, sectionneurs de terre de part et d’autre.','DM1 : disjoncteur, TC, relais 51/51N, sectionneur de terre.'],
 gestes:['QM : poser les fusibles du calibre du tableau du constructeur, percuteur orienté comme indiqué sur la cellule.','DM1 : câbler les TC et le relais, afficher les réglages de la fiche du distributeur.','Relier la bobine de déclenchement au DGPT2 (ou aux sondes du transformateur sec).'],
 verif:['Calibre, tension et longueur des fusibles ; essai du déclenchement par percuteur.','DM1 : essai du relais par injection avant les contrôles du distributeur.'],
 err:['Fusible monté à l’envers : le percuteur ne peut pas ouvrir l’interrupteur.','Tresse d’écran qui ne repasse pas dans un tore homopolaire placé au-dessus de sa mise à la terre.'],
 proj:M=>[(M.ptQM?'QM, fusibles '+nf(M.fus,1)+' A (estimation, In HTA '+nf(M.InH,2)+' A).':'DM1 avec relais.')+(M.nT===2?' Une cellule par transformateur (PT et PT2).':'')+(M.fusGen?'':' Protection générale par disjoncteur'+(M.cells.some(c=>c.id==='DM1')?' (cellule DM1)':' (la cellule PT elle-même)')+'.')]},
{k:['cpt'],t:'Le câble vers le transformateur',s:'Ton câble : de la cellule de protection aux traversées du transformateur, par le caniveau.',d:d7,
 voir:['Trois unipolaires en trèfle, bridés, qui suivent le caniveau puis remontent vers le couvercle du transformateur.'],
 gestes:['Dérouler sans dépasser l’effort de tirage ; respecter le rayon de courbure.','Brider en trèfle à intervalle régulier ; garder les trois phases ensemble.','Prévoir la longueur pour faire les extrémités au propre (pas de jonction dans le poste).'],
 verif:['Section conforme à la note de calcul ; repérage des phases aux deux bouts.','Pas de passage d’une phase seule dans une pièce en acier.'],
 err:['Rayon trop serré au pied de la cellule.','Câble posé à plat dans le caniveau sans brides : il se déplace au premier court-circuit.'],
 proj:M=>['Longueur estimée : ≈ '+nf(M.htaL,0)+' m par phase.']},
{k:['trh'],t:'Le raccordement au transformateur',s:'Traversées embrochables et connecteurs séparables : un raccordement blindé, sans partie nue.',d:d8,
 voir:['Trois traversées HTA (1U, 1V, 1W) sur le couvercle ou la paroi.','Un connecteur séparable par phase, dont l’enveloppe extérieure est reliée à la terre.'],
 gestes:['Graisser l’interface avec le produit du fabricant, embrocher à fond, verrouiller (ou boulonner au couple pour l’interface C).','Relier le fil de terre de chaque connecteur ; poser les capuchons des points de test.','Régler le commutateur de prises sur la position décidée (hors tension).'],
 verif:['Ordre des phases identique à celui de la cellule.','Interface du connecteur = interface de la traversée (A ou C, 250 ou 630 A).'],
 err:['Connecteur non verrouillé ou mal embroché : décharges, puis claquage.','Fil de terre du connecteur oublié : l’enveloppe flotte et devient dangereuse.'],
 proj:M=>['T1 '+M.Sn+' kVA, '+M.U+' kV / 410 V, In HTA '+nf(M.InH,2)+' A.']},
{k:['trw'],t:'Dans le transformateur',s:'Couplage Dyn11 : comment la HTA devient de la BT.',d:d9,
 voir:['Trois colonnes, un enroulement HTA et un enroulement BT sur chacune.','Primaire en triangle (pas de neutre HTA), secondaire en étoile avec neutre sorti.'],
 gestes:['Rien à câbler à l’intérieur ; tu contrôles la plaque signalétique et le rapport d’essais.','Transformateur à huile : DGPT2 raccordé (alarme et déclenchement).'],
 verif:['Plaque : puissance, tensions, couplage Dyn11, ucc, pertes.','Rapport d’essais individuels du constructeur (à remettre au distributeur).'],
 err:['Oublier que la BT peut réalimenter le transformateur par l’aval (groupe, onduleur) : d’où la consignation des deux côtés.'],
 proj:M=>['ucc '+M.ucc+' %, In BT '+nf(M.InB,1)+' A, Icc BT ≈ '+nf(M.Ik,1)+' kA.']},
{k:['trb'],t:'Le secondaire et la liaison BT',s:'Des bornes BT au disjoncteur général Q0, en passant par le comptage.',d:d10,
 voir:['Bornes 2U, 2V, 2W et 2N ; plusieurs câbles par phase ou une canalisation préfabriquée ; les TC de comptage ; Q0.'],
 gestes:['Former des groupes L1-L2-L3-N de même longueur pour partager le courant.','Sertir les cosses, serrer au couple, capoter les bornes.','Supporter les câbles pour ne pas charger les traversées ; neutre repéré bleu.','TC : P1 côté transformateur, P2 côté charge ; secondaire court-circuité tant que le compteur n’est pas raccordé.'],
 verif:['Section du neutre conforme à l’étude.','Ordre des phases jusqu’au TGBT.'],
 err:['Tous les câbles d’une même phase dans un même chemin : déséquilibre et échauffement.','Secondaire de TC laissé ouvert en charge.'],
 proj:M=>['Q0 '+(M.Q0?M.Q0.In+' A, '+M.Q0.pdc+' kA':'')+(M.link&&M.link.cable?' ; liaison : '+M.link.cable:'')+'. Comptage '+(M.cBT?'BT':'HTA')+'.']},
{k:['pe'],t:'Les terres du poste',s:'Masses, écrans, cuve, neutre : chaque conducteur de terre a une raison d’être.',d:d11,
 voir:['Une barre principale de terre, sa barrette de mesure, et la ceinture à fond de fouille.'],
 gestes:['Poser la ceinture avant le béton ; raccorder chaque masse par un conducteur dédié (pas en guirlande).','Relier les écrans HTA aux deux extrémités ; relier le neutre selon le schéma du poste.'],
 verif:['Continuité de chaque liaison ; mesure de la prise de terre, barrette ouverte.','Valeur compatible avec le schéma et Ih (partie 2.7 du guide).'],
 err:['Grillage ou porte métallique non reliés.','Neutre relié à la terre à deux endroits sur une installation en TN-S (courants vagabonds dans le PE).'],
 proj:M=>['Schéma '+M.sch+(M.Up!=null?', montée en potentiel R × Ih ≈ '+nf(M.Up,0)+' V':'')+'.']},
{k:['res','im','jdb','pt','cpt','trh','trw','trb','pe'],t:'Contrôler, puis mettre sous tension',s:'Essais câblés, puis première mise sous tension dans l’ordre.',d:d12,
 voir:['Les essais des câbles, des terres, du transformateur et des verrouillages, puis la mise sous tension à vide.'],
 gestes:['Faire les essais et consigner les résultats (dossier de mise en service).','Mise sous tension : Q0 ouvert, fermer la protection du transformateur, mesurer la BT à vide, vérifier l’ordre des phases, puis fermer Q0.'],
 verif:['≈ 410 V entre phases et 237 V entre phase et neutre à vide ; DGPT2 sans alarme ; aucun bruit anormal.'],
 err:['Fermer Q0 et les départs avant d’avoir mesuré la BT : une inversion de phases fait tourner les moteurs à l’envers.'],
 proj:M=>['Pour ton poste : mise sous tension de T1 '+M.Sn+' kVA à vide par '+(M.ptQM?'la cellule QM':'le disjoncteur DM1')+(M.nT===2?', puis T2 de la même façon':'')+'.']}];
const DF=[d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11,d12],DET=DF.map(f=>M=>fin(f(M))),DETP=DF.map(f=>M=>{const p=f(M).parts;return{title:p.title,sub:p.sub,items:p.items,foot:p.foot,svg:SVGv([0,80,532,p.h-122],'<g class="pc-body">'+p.body+'</g>',p.title)}});
return{STEPS,over,DET,DETP,FOCUS,cellDraw,nf,esc,U:{R,L,PL,PG,C,PA,T,lab,SVG,K,earth,gy,ok,ko,geo,num}}})();
