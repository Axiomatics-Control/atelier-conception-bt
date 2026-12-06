/* Outils communs à tous les onglets de l'Atelier BT */
window.BT=(function(){
const NB=' ';
const TABS=[['parcours','Parcours'],['etude','Étude de projet',1],['fiche','Fiche récepteur',1],['armoires','Armoires',1],['essais','Essais',1],['metre','Métré et chiffrage',1],['poste','Poste HTA',1],['autocad','Tuto AutoCAD',1],['caneco','Tuto Caneco BT',1],['bilan','Bilan de puissance'],['disjoncteur','Le disjoncteur'],['typescables','Câbles et fils'],['cables','Section des câbles'],['chute','Chute de tension'],['icc','Court-circuit'],['methodes','Méthodes de calcul'],['validation','Validation'],['cep','Canalisations préfabriquées'],['regimes','Régimes de neutre'],['selectivite','Sélectivité'],['reactif','Énergie réactive'],['harmoniques','Harmoniques'],['securite','Éclairage de sécurité']];
const nf=(x,d)=>{if(!isFinite(x))return '∞';const a=Math.abs(x);if(d===undefined)d=a>=1000?0:a>=100?1:a>=10?1:a>=1?2:3;return x.toLocaleString('fr-FR',{maximumFractionDigits:d})};
const fI=I=>!isFinite(I)?'∞':I<1?nf(I*1000,I<0.01?1:0)+NB+'mA':I>=10000?nf(I/1000,1)+NB+'kA':nf(I,I<100?2:1)+NB+'A';
const fV=V=>nf(V)+NB+'V';
const fT=t=>!isFinite(t)?'jamais':t<0.1?nf(t*1000,0)+NB+'ms':t<60?nf(t,t<10?2:1)+NB+'s':t<3600?nf(t/60,1)+NB+'min':nf(t/3600,1)+NB+'h';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function seg(k,lab,opts,cur,hint,dis){return '<div class="ctl"><span class="lab" id="l-'+k+'">'+lab+'</span><div class="seg" role="group" aria-labelledby="l-'+k+'">'+opts.map(o=>'<button data-k="'+k+'" data-v="'+o[0]+'"'+(typeof o[0]==='string'?' data-s="1"':'')+' aria-pressed="'+(String(cur)===String(o[0]))+'"'+(dis||(o[2]===false)?' disabled':'')+'>'+o[1]+'</button>').join('')+'</div>'+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>'}
function sel(k,lab,list,cur,fmt,hint){return '<div class="ctl"><label for="c-'+k+'">'+lab+'</label><select id="c-'+k+'" data-k="'+k+'"'+(list.some(v=>typeof (Array.isArray(v)?v[0]:v)==='string')?' data-s="1"':'')+'>'+list.map(v=>{const val=Array.isArray(v)?v[0]:v,t=Array.isArray(v)?v[1]:(fmt?fmt(v):v);return '<option value="'+val+'"'+(String(val)===String(cur)?' selected':'')+'>'+t+'</option>'}).join('')+'</select>'+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>'}
function rng(k,lab,min,max,step,cur,fmt,hint,log){const p=log?Math.round(1000*Math.log(cur/min)/Math.log(max/min)):cur;return '<div class="ctl"><label for="c-'+k+'">'+lab+'<output id="o-'+k+'">'+fmt(cur)+'</output></label><input type="range" id="c-'+k+'" data-k="'+k+'"'+(log?' data-log="'+min+','+max+'" min="0" max="1000" step="1"':' min="'+min+'" max="'+max+'" step="'+step+'"')+' value="'+p+'">'+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>'}
function num(k,lab,cur,unit,min,max,step,hint){return '<div class="ctl"><label for="c-'+k+'">'+lab+'<output>'+unit+'</output></label><input type="number" inputmode="decimal" id="c-'+k+'" data-k="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+cur+'">'+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>'}
const nice=x=>x<1?Math.round(x*100)/100:x<10?Math.round(x*10)/10:x<100?Math.round(x):x<1000?Math.round(x/5)*5:Math.round(x/50)*50;
/* relie les commandes d'un conteneur à l'état ; fmt[k] formate la sortie d'un curseur */
function bind(root,st,onChange,fmt){
root.addEventListener('click',e=>{const b=e.target.closest('.seg button[data-k]');if(!b||b.disabled||!root.contains(b))return;const k=b.dataset.k;st[k]=b.dataset.s?b.dataset.v:+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));onChange(k)});
root.addEventListener('change',e=>{const t=e.target;if(t.tagName!=='SELECT'||!t.dataset.k)return;st[t.dataset.k]=t.dataset.s?t.value:+t.value;onChange(t.dataset.k)});
root.addEventListener('input',e=>{const t=e.target;const k=t.dataset.k;if(!k)return;
if(t.type==='range'){if(t.dataset.log){const[a,b]=t.dataset.log.split(',').map(Number);st[k]=nice(a*Math.pow(b/a,+t.value/1000))}else st[k]=+t.value;const o=document.getElementById('o-'+k);if(o&&fmt&&fmt[k])o.textContent=fmt[k](st[k]);onChange(k)}
else if(t.type==='number'){const v=parseFloat(String(t.value).replace(',','.'));if(isFinite(v)){st[k]=Math.min(+t.max||Infinity,Math.max(+t.min||0,v));onChange(k)}}})}
function state(key,def){const st=JSON.parse(JSON.stringify(def));try{Object.assign(st,JSON.parse(localStorage.getItem('atelierbt-'+key)||'{}'))}catch(e){}return st}
function save(key,st){try{localStorage.setItem('atelierbt-'+key,JSON.stringify(st))}catch(e){}}
function onSize(el,fn){const go=()=>{const W=el.clientWidth,H=el.clientHeight;if(W&&H)fn(W,H)};const ro=new ResizeObserver(go);ro.observe(el);return go}
const inFrame=(()=>{try{return window.parent!==window}catch(e){return true}})();
function go(id){if(inFrame)window.parent.postMessage({go:id},'*');else location.href=id+'.html'}
window.addEventListener('message',e=>{const d=e.data;if(d&&typeof d==='object'&&'theme' in d){if(d.theme)document.documentElement.dataset.theme=d.theme;else delete document.documentElement.dataset.theme}});
function nav(){const me=document.body.dataset.tab,el=document.getElementById('nextnav');if(!el)return;const SEQ=TABS.filter(t=>!t[2]),i=SEQ.findIndex(t=>t[0]===me);if(i<0)return;const p=SEQ[i-1],n=SEQ[i+1];
el.innerHTML=(p?'<button data-go="'+p[0]+'">← '+p[1]+'</button>':'<span></span>')+(n?'<button class="go" data-go="'+n[0]+'">Étape suivante : '+n[1]+' →</button>':'');
el.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b)go(b.dataset.go)})}
document.addEventListener('DOMContentLoaded',()=>{nav();if(inFrame)window.parent.postMessage({ready:document.body.dataset.tab},'*')});
/* courbes de déclenchement : bandes [lo, hi] = temps le plus court / le plus long */
const MAG={B:[3,5],C:[5,10],D:[10,20]};
const th=(x,k,tau)=>x>k?tau*Math.log(x*x/(x*x-k*k)):Infinity;
function modBand(In,cb){const m=MAG[cb];return{lo:I=>{const x=I/In;return x>=m[0]?0.01:th(x,1.15,40)},hi:I=>{const x=I/In;return x>=m[1]?0.02:th(x,1.40,150)},m1:m[0]*In,m2:m[1]*In}}
function elecBand(p){const Ir=p.In*p.ir,Isd=Ir*p.isd,Ii=p.In*p.ii;const lt=(I,k,f)=>I>k*Ir?f*p.tr*36*Ir*Ir/(I*I):Infinity;
return{Ir,Isd,Ii,lo:I=>{let t=lt(I,1.05,0.8);if(I>=0.9*Isd)t=Math.min(t,p.tsd>0?p.tsd*0.85:0.02);if(I>=0.9*Ii)t=Math.min(t,0.01);return t},
hi:I=>{let t=lt(I,1.2,1.2);if(I>=1.1*Isd)t=Math.min(t,p.tsd>0?p.tsd+0.08:0.05);if(I>=1.1*Ii)t=Math.min(t,0.03);return t}}}
/* diagramme temps-courant log-log ; renvoie les fonctions d'échelle */
function tcChart(W,H,o){const m={l:52,r:14,t:14,b:38};const L=Math.log10;
const lx=v=>m.l+(L(v)-L(o.x0))/(L(o.x1)-L(o.x0))*(W-m.l-m.r),ly=v=>m.t+(1-(L(Math.min(Math.max(v,o.y0),o.y1))-L(o.y0))/(L(o.y1)-L(o.y0)))*(H-m.t-m.b);
let s='<rect x="'+m.l+'" y="'+m.t+'" width="'+(W-m.l-m.r)+'" height="'+(H-m.t-m.b)+'" fill="none" stroke="var(--line)"/>';
for(let e=Math.ceil(L(o.x0));e<=Math.floor(L(o.x1));e++){const v=Math.pow(10,e),x=lx(v);s+='<line x1="'+x+'" y1="'+m.t+'" x2="'+x+'" y2="'+(H-m.b)+'" stroke="var(--line)"/>';s+='<text x="'+x+'" y="'+(H-m.b+16)+'" text-anchor="middle" style="fill:var(--mute)">'+(o.xf?o.xf(v):nf(v))+'</text>'}
const yt=[[0.01,'10 ms'],[0.1,'0,1 s'],[1,'1 s'],[10,'10 s'],[100,'100 s'],[3600,'1 h']];
yt.forEach(q=>{if(q[0]<o.y0||q[0]>o.y1)return;const y=ly(q[0]);s+='<line x1="'+m.l+'" y1="'+y+'" x2="'+(W-m.r)+'" y2="'+y+'" stroke="var(--line)"/><text x="'+(m.l-6)+'" y="'+(y+4)+'" text-anchor="end" style="fill:var(--mute)">'+q[1]+'</text>'});
s+='<text x="'+(W-m.r)+'" y="'+(H-4)+'" text-anchor="end" style="fill:var(--mute)">'+(o.xlab||'courant')+'</text>';
function band(b,col,op){const N=180,up=[],lo=[];let out='';const flush=()=>{if(up.length>1)out+='<polygon points="'+up.concat(lo.reverse()).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="'+col+'" fill-opacity="'+(op||.22)+'" stroke="'+col+'" stroke-width="1.6"/>';up.length=0;lo.length=0};
for(let i=0;i<=N;i++){const I=Math.pow(10,L(o.x0)+(L(o.x1)-L(o.x0))*i/N),a=b.lo(I),c=b.hi(I);if(!isFinite(a)||a>o.y1){flush();continue}const x=lx(I);up.push([x,ly(isFinite(c)?c:o.y1)]);lo.push([x,ly(a)])}flush();return out}
return{s,lx,ly,band,m}}
/* Liaison avec le projet de l'onglet « Étude de projet » : sélecteur, valeurs du projet, « Appliquer au projet » */
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
function withCur(opts,cur,lab){return opts.some(o=>String(o[0])===String(cur))?opts:opts.concat([[cur,lab!=null?lab:nf(+cur)]]).sort((a,b)=>(+a[0])-(+b[0]))}
/* départs du projet, groupés par tableau ; opt.withTr ajoute la liaison transformateur → TGBT */
function projDeps(snap,opt){opt=opt||{};const out=[];const C=snap.calc||{deps:{}};
if(opt.withTr&&snap.calc&&snap.calc.tr)out.push({v:'tr',label:'=TR -W0 · liaison transformateur → TGBT',group:'Source'});
snap.boards.forEach(b=>b.deps.forEach(d=>{if(d.kind==='spare'||!C.deps[d.key])return;if(opt.filter&&!opt.filter(d,C.deps[d.key]))return;out.push({v:d.key,label:'='+b.code+' '+d.tag+' · '+(d.kind==='board'?'='+d.label+' ':d.label+' ')+(d.name||''),group:'='+b.code+' '+b.name})}));return out}
/* chaîne de liaisons de la source jusqu'au départ (transformateur, TGBT, TD…, départ) */
function projChain(snap,key){const C=snap.calc;if(!C)return[];const byId=new Map(snap.boards.map(b=>[b.id,b])),own=new Map();snap.boards.forEach(b=>b.deps.forEach(d=>own.set(d.key,{b,d})));
const segs=[];let k=key;const guard=new Set();
while(k&&k!=='tr'&&!guard.has(k)){guard.add(k);const o=own.get(k);if(!o)break;const c=C.deps[k],d=o.d,b=o.b;
segs.unshift({key:k,lab:'='+b.code+d.cable,from:'='+b.code,to:d.kind==='board'?'='+d.label:d.label,toName:d.name||'',L:d.L==null?0:d.L,S:c.S,n:c.n||1,I:c.Ib,cos:c.cos||0.9,ph:d.kind==='rec'?d.ph:'tri',lim:c.lim,kind:d.kind,c,d,board:b});
k=b.kind==='tgbt'?'tr':b.parentKey}
const t=C.tr,l=t.link;segs.unshift({key:'tr',lab:'=TR-W0',from:'=TR',to:'=TGBT',toName:'',L:snap.tr&&snap.tr.L!=null?snap.tr.L:5,S:l.S,n:l.n||1,I:l.Ib,cos:l.cos||0.9,ph:'tri',lim:3,kind:'tr',c:l});
return segs}
function projFind(snap,key){if(key==='tr'){const t=snap.calc.tr;return{c:Object.assign({},t.link,{In:t.Q0.In,dev:'Disj. général '+t.Q0.In+' A',pdc:t.Q0.pdc,Ik:t.Q0.Ik,status:[]}),d:null,b:null}}for(const b of snap.boards)for(const d of b.deps)if(d.key===key)return{c:snap.calc.deps[key],d,b};return{}}
const depCol=['Départ',(s,k)=>{if(k==='tr')return '-W0 → =TGBT';const o=projFind(s,k);return esc(o.d.tag)+' '+esc(o.d.kind==='board'?'='+o.d.label:o.d.label)}];
const okMark=ok=>ok?'<span class="good">✓</span>':'<span class="bad">✕</span>';
function proj(cfg){if(!inFrame)return null;
const tab=document.body.dataset.tab,kM='atelierbt-pm-'+tab,kS='atelierbt-ps-'+tab,kB='atelierbt-bk-'+tab,kT='atelierbt-pt-'+tab;
let snap=null,mode=LS.get(kM)==='projet'?'projet':'cours',sel=LS.get(kS)||'',pending=false,loaded=false;
const bar=document.createElement('section');bar.className='band projbar';bar.setAttribute('aria-label','Mon projet');bar.innerHTML='<div class="wrap"><div class="pb"></div></div>';
const main=document.querySelector('main.band');main.parentNode.insertBefore(bar,main);const pb=bar.querySelector('.pb');
const api={get snap(){return snap},get on(){return mode==='projet'&&!!snap&&!snap.empty&&loaded},get sel(){return sel},changed:render,reload:load};
function load(){if(!snap||snap.empty)return;if(!LS.get(kB))LS.set(kB,cfg.backup());const o=cfg.options(snap);if(!o.length){loaded=false;render();return}if(!o.some(x=>x.v===sel))sel=(cfg.def&&cfg.def(snap,o))||o[0].v;LS.set(kS,sel);loaded=true;cfg.load(snap,sel);render()}
function setMode(m){if(m===mode)return;if(m==='projet'){LS.set(kB,cfg.backup());mode='projet';LS.set(kM,mode);load()}else{mode='cours';LS.set(kM,mode);loaded=false;const b=LS.get(kB);if(b)cfg.restore(b);render()}}
function render(){if(!snap){pb.innerHTML='<p class="pbinfo">Recherche du projet de l\'onglet « Étude de projet »…</p>';return}
const seg='<div class="seg" role="group" aria-label="Source des valeurs"><button data-m="cours" aria-pressed="'+(mode!=='projet'||snap.empty)+'">Exemple du cours</button><button data-m="projet" aria-pressed="'+(mode==='projet'&&!snap.empty)+'"'+(snap.empty?' disabled':'')+'>Mon projet</button></div>';
if(snap.empty){pb.innerHTML='<div class="pbrow">'+seg+'<span class="pbinfo">Pas encore de projet : crée-le dans « Étude de projet », ou charges-y l\'exemple d\'usine.</span><button class="ghost" data-x="study">Ouvrir l\'étude</button></div>';return}
if(mode!=='projet'){pb.innerHTML='<div class="pbrow">'+seg+'<span class="pbinfo">Passe sur « Mon projet » pour retrouver ici les vraies valeurs de <b>'+esc(snap.name)+'</b>.</span></div>';return}
const o=cfg.options(snap);if(!o.length){pb.innerHTML='<div class="pbrow">'+seg+'<span class="pbinfo">'+(cfg.none||'Rien à afficher dans cet onglet pour ce projet.')+'</span></div>';return}
let og='',cur=null;o.forEach(x=>{if(x.group!==cur){if(cur!==null)og+='</optgroup>';og+='<optgroup label="'+esc(x.group||'')+'">';cur=x.group}og+='<option value="'+esc(x.v)+'"'+(x.v===sel?' selected':'')+'>'+esc(x.label)+'</option>'});og+='</optgroup>';
const df=loaded?cfg.diff(snap,sel):[];const info=loaded&&cfg.info?cfg.info(snap,sel):'';
const ix=o.findIndex(x=>x.v===sel);
pb.innerHTML='<div class="pbrow">'+seg+'<b class="pbname">'+esc(snap.name)+'</b></div><div class="pbrow"><label for="pb-sel">'+esc(cfg.label)+'</label><button class="pbnav" data-mv="-1" aria-label="Précédent"'+(ix<=0?' disabled':'')+'>‹</button><select id="pb-sel">'+og+'</select><button class="pbnav" data-mv="1" aria-label="Suivant"'+(ix>=o.length-1?' disabled':'')+'>›</button><span class="pbcnt">'+(ix+1)+' / '+o.length+'</span></div>'+(info?'<p class="pbinfo">'+info+'</p>':'')
+'<div class="pbrow"><button class="pbapply" data-x="apply"'+(df.length?'':' disabled')+'>'+(pending?'Envoi…':'Appliquer au projet'+(df.length?' ('+df.length+')':''))+'</button><button class="ghost" data-x="reload"'+(df.length?'':' disabled')+'>Revenir aux valeurs du projet</button><button class="ghost" data-x="study">Voir dans l\'étude</button>'+(cfg.fiche!==false&&sel&&sel.indexOf(':')>0?'<button class="ghost" data-x="fiche">Fiche complète de ce départ →</button>':'')+'</div>'
+(df.length?'<ul class="pbdiff">'+df.map(x=>'<li>'+esc(x.lab)+'</li>').join('')+'</ul>':'<p class="pbinfo pbsmall">Modifie un réglage ci-dessous pour simuler : rien ne change dans le projet tant que tu ne cliques pas « Appliquer au projet ».'+(cfg.note?' '+cfg.note:'')+'</p>')+(cfg.cols?allTable(o):'')}
function allTable(o){const open=LS.get(kT)!=='0';let h='<details class="pball"'+(open?' open':'')+'><summary>'+esc(cfg.allLabel||'Tous les départs du projet')+' ('+o.length+') : clique une ligne pour l\'étudier</summary><div class="pbscroll"><table class="pbt"><thead><tr>'+cfg.cols.map(c=>'<th>'+esc(c[0])+'</th>').join('')+'</tr></thead><tbody>';let cur=null;
o.forEach(x=>{if(x.group!==cur){cur=x.group;h+='<tr class="g"><td colspan="'+cfg.cols.length+'">'+esc(cur||'')+'</td></tr>'}h+='<tr data-pk="'+esc(x.v)+'"'+(x.v===sel?' class="on"':'')+'>'+cfg.cols.map(c=>{let v='';try{v=c[1](snap,x.v)}catch(e){}return '<td>'+v+'</td>'}).join('')+'</tr>'});return h+'</tbody></table></div></details>'}
pb.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('pball'))LS.set(kT,e.target.open?'1':'0')},true);
pb.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m&&!m.disabled){setMode(m.dataset.m);return}
const mv=e.target.closest('[data-mv]');if(mv&&!mv.disabled){const o=cfg.options(snap),i=o.findIndex(x=>x.v===sel),j=i+(+mv.dataset.mv);if(o[j]){sel=o[j].v;LS.set(kS,sel);load()}return}
const pk=e.target.closest('tr[data-pk]');if(pk){sel=pk.dataset.pk;LS.set(kS,sel);load();bar.scrollIntoView({block:'start',behavior:'smooth'});return}const x=e.target.closest('[data-x]');if(!x||x.disabled)return;
if(x.dataset.x==='apply'){const df=cfg.diff(snap,sel);if(!df.length)return;pending=true;render();window.parent.postMessage({apply:df},'*')}
else if(x.dataset.x==='reload')load();
else if(x.dataset.x==='fiche'){LS.set('atelierbt-ps-fiche',sel);window.parent.postMessage({go:'fiche',pick:sel},'*')}
else if(x.dataset.x==='study')window.parent.postMessage({focus:mode==='projet'&&sel?(cfg.focus?cfg.focus(sel):sel):''},'*')});
pb.addEventListener('change',e=>{if(e.target.id==='pb-sel'){sel=e.target.value;LS.set(kS,sel);load()}});
window.addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object')return;if(d.pick){if(mode!=='projet'){LS.set(kB,cfg.backup());mode='projet';LS.set(kM,mode)}sel=d.pick;LS.set(kS,sel);if(snap&&!snap.empty)load();else render();return}if(!d.snap)return;const first=!snap;snap=d.snap;
if(mode==='projet'&&!snap.empty){if(first||pending||!loaded||!cfg.diff(snap,sel).length){pending=false;load()}else render()}else{pending=false;render()}});
render();window.parent.postMessage({needSnap:true},'*');return api}
return{NB,TABS,nf,fI,fV,fT,esc,seg,sel,rng,num,bind,state,save,onSize,go,modBand,elecBand,tcChart,MAG,nice,proj,projDeps,projChain,projFind,depCol,okMark,withCur}})();
