/* Atelier BT : mode Étude de projet
   Étape 1 : plans, implantation, chemins de câbles, longueurs. Étape 2 : schéma unifilaire (folios, PDF, DXF Eplan). */
{
'use strict';
const NB=' ',nf=BT.nf,esc=BT.esc,$=id=>document.getElementById(id);
const svg=$('plan'),gPlan=$('gPlan'),gTrays=$('gTrays'),gRoutes=$('gRoutes'),gEq=$('gEq'),gTmp=$('gTmp'),stage=$('stage'),uniBox=$('uni');
svg.setAttribute('preserveAspectRatio','none');
const UNITS={0:null,1:0.0254,2:0.3048,4:0.001,5:0.01,6:1};
const today=()=>{const d=new Date();return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()};
const blank=()=>({v:2,name:'Projet sans nom',plan:null,scale:1,calib:false,machines:[],boards:[],trays:[],opts:{reserve:10,drop:2,maxOff:12,regime:'TN-S',scc:500,trS:'auto',res:20,T:30,pose:'E',grp:'auto',ra:10,qc:0,src:'none',srcS:0,prot:'dj'},over:{},encl:{},tests:{},doc:{client:'',site:'',societe:'',auteur:'',indice:'A',date:today(),dxfFrame:false},demo:false});
let P=blank(),view={x:0,y:0,w:100,h:60},mode='pan',ortho=true,step='plan',sel=null,selU=null,placing=null,draft=null,measure=null,calib=null,hover=null,imp=null,links=[],graph=null,note='',noteK='',vmode='plan',zoomU=1,G={};
const hist=[];
function snap(){hist.push(JSON.stringify({m:P.machines,b:P.boards,t:P.trays}));if(hist.length>40)hist.shift()}
function undo(){const s=hist.pop();if(!s)return;const o=JSON.parse(s);P.machines=o.m;P.boards=o.b;P.trays=o.t;changed()}
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ppu=()=>stage.clientWidth/view.w;
const placed=o=>o&&o.x!=null&&o.y!=null;
const xy=o=>[o.x,o.y];
const fm=v=>nf(v,v<10?1:0)+NB+'m';
const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function say(t,k){note=t;noteK=k||'';const el=$('msg');if(el){el.textContent=t;el.className='msg '+noteK}}
const KIND={tr:'Poste de transformation',tgbt:'TGBT',td:'Tableau divisionnaire',tt:'Tableau terminal',am:'Armoire machine'};
const KCOL={tr:'var(--ink)',tgbt:'var(--fault)',td:'var(--n)',tt:'var(--ok)',am:'#8b5cf6'};
const KORD={tr:0,tgbt:1,td:2,tt:3,am:4};
const TYPES=[['moteur','Moteur'],['machine','Machine (armoire fournisseur)'],['eclairage','Éclairage'],['prises','Prises de courant'],['resistif','Résistif, chauffage'],['autre','Autre']];
const STOP=new Set(['de','du','des','la','le','les','d','l','et','a','au','aux','en','pour']);
function codeOf(name,kind,self){const pre={tr:'TR',tgbt:'TGBT',td:'TD',tt:'TT',am:'AM'}[kind]||'TD';let c=pre;
if(kind!=='tr'&&kind!=='tgbt'){let w=String(name||'').normalize('NFD').replace(/[̀-ͯ]/g,'').split(/[^A-Za-z0-9]+/).filter(Boolean);
if(w.length&&w[0].toLowerCase()===pre.toLowerCase())w=w.slice(1);if(w[0]&&/^(armoire|tableau|coffret|machine)$/i.test(w[0]))w=w.slice(1);
c=pre+w.filter(x=>!STOP.has(x.toLowerCase())).map(x=>/^\d+$/.test(x)?x:x[0].toUpperCase()).join('').slice(0,4);if(c===pre)c=pre+'1'}
let u=c,i=2;while(P.boards.some(b=>b!==self&&b.code===u))u=c+i++;return u}
const kindOf=s=>{const n=norm(s);return n.startsWith('tgbt')?'tgbt':/^(am|armoire)/.test(n)?'am':/^(tt|tableauterminal|coffret)/.test(n)?'tt':'td'};
function migrate(){P.v=2;P.opts=Object.assign(blank().opts,P.opts||{});P.over=P.over||{};P.encl=P.encl&&typeof P.encl==='object'?P.encl:{};P.tests=P.tests&&typeof P.tests==='object'?P.tests:{};P.doc=Object.assign(blank().doc,P.doc||{});
P.boards.forEach(b=>{if(!b.code)b.code=codeOf(b.name,b.kind,b);if(!b.arr)b.arr=b.kind==='tgbt'?'dj':'is';if(b.spare==null)b.spare=0});
P.machines.forEach(m=>{m.type=normType(m.type)})}
function normType(t){const s=norm(t);return /mot/.test(s)?'moteur':/machine/.test(s)?'machine':/resist|chauf|four/.test(s)?'resistif':/eclair|lum|led/.test(s)?'eclairage':/prise|pc/.test(s)?'prises':'autre'}

/* ---------------- lecture DXF ---------------- */
function parseDXF(text){
const DP=window.DxfParser&&(window.DxfParser.default||window.DxfParser);if(!DP)throw new Error('Lecteur DXF indisponible');
const dxf=new DP().parseSync(text);const blocks=dxf.blocks||{},paths={},texts=[],bb=[Infinity,Infinity,-Infinity,-Infinity];let count=0;
const ext=p=>{if(!isFinite(p[0])||!isFinite(p[1]))return;if(p[0]<bb[0])bb[0]=p[0];if(p[1]<bb[1])bb[1]=p[1];if(p[0]>bb[2])bb[2]=p[0];if(p[1]>bb[3])bb[3]=p[1]};
const T=(m,x,y)=>[m[0]*x+m[2]*y+m[4],-(m[1]*x+m[3]*y+m[5])];
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const add=(L,pts,cl)=>{pts=pts.filter(p=>isFinite(p[0])&&isFinite(p[1]));if(pts.length<2)return;pts.forEach(ext);count++;(paths[L]=paths[L]||[]).push('M'+pts.map(p=>p[0].toFixed(3)+' '+p[1].toFixed(3)).join('L')+(cl?'Z':''))};
const arc=(m,cx,cy,r,a0,a1)=>{if(a1<=a0)a1+=2*Math.PI;const n=Math.max(8,Math.ceil((a1-a0)/(Math.PI/24))),o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push(T(m,cx+r*Math.cos(a),cy+r*Math.sin(a)))}return o};
const bulge=(m,a,b,bu)=>{const th=4*Math.atan(bu),dx=b.x-a.x,dy=b.y-a.y,c=Math.hypot(dx,dy);if(c<1e-12)return[];const d=(c/2)/Math.tan(th/2),cx=(a.x+b.x)/2-dy/c*d,cy=(a.y+b.y)/2+dx/c*d,r=Math.hypot(a.x-cx,a.y-cy),s=Math.atan2(a.y-cy,a.x-cx),n=Math.max(4,Math.ceil(Math.abs(th)/(Math.PI/24))),o=[];for(let i=1;i<n;i++){const t=s+th*i/n;o.push(T(m,cx+r*Math.cos(t),cy+r*Math.sin(t)))}return o};
const clean=s=>String(s).replace(/\\P/g,' ').replace(/\\[A-Za-z][^;\\]*;/g,'').replace(/\\~/g,' ').replace(/[{}]/g,'').replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±').trim();
function ents(list,m,lay0,depth){for(const e of list||[]){const L=(e.layer==='0'&&lay0)?lay0:(e.layer||'0');try{switch(e.type){
case 'LINE':add(L,e.vertices.map(v=>T(m,v.x,v.y)));break;
case 'LWPOLYLINE':case 'POLYLINE':{const v=(e.vertices||[]).filter(q=>q&&isFinite(q.x)),n=v.length,cl=!!(e.shape||e.closed),pts=[];for(let i=0;i<n;i++){pts.push(T(m,v[i].x,v[i].y));if(v[i].bulge&&(i<n-1||cl))pts.push(...bulge(m,v[i],v[(i+1)%n],v[i].bulge))}if(cl&&n)pts.push(T(m,v[0].x,v[0].y));add(L,pts);break}
case 'CIRCLE':add(L,arc(m,e.center.x,e.center.y,e.radius,0,2*Math.PI));break;
case 'ARC':add(L,arc(m,e.center.x,e.center.y,e.radius,e.startAngle||0,e.endAngle||2*Math.PI));break;
case 'ELLIPSE':{const mj=e.majorAxisEndPoint,a=Math.hypot(mj.x,mj.y),b=a*(e.axisRatio||1),rot=Math.atan2(mj.y,mj.x);let s=e.startAngle||0,f=e.endAngle||2*Math.PI;if(f<=s)f+=2*Math.PI;const o=[];for(let i=0;i<=48;i++){const t=s+(f-s)*i/48,x=a*Math.cos(t),y=b*Math.sin(t);o.push(T(m,e.center.x+x*Math.cos(rot)-y*Math.sin(rot),e.center.y+x*Math.sin(rot)+y*Math.cos(rot)))}add(L,o);break}
case 'SPLINE':{const cp=(e.fitPoints&&e.fitPoints.length?e.fitPoints:e.controlPoints)||[];add(L,cp.map(p=>T(m,p.x,p.y)));break}
case 'SOLID':case '3DFACE':{const p=e.points||e.vertices||[];add(L,p.map(q=>T(m,q.x,q.y)),true);break}
case 'TEXT':case 'MTEXT':case 'ATTRIB':{const pos=e.startPoint||e.position||e.insertionPoint;if(!pos)break;const t=clean(e.text||'');if(!t)break;const sc=Math.hypot(m[0],m[1])||1,h=(e.textHeight||e.height||1)*sc,q=T(m,pos.x,pos.y);if(e.type==='MTEXT')q[1]+=h;texts.push({x:q[0],y:q[1],h,t,L});ext(q);break}
case 'INSERT':{if(depth>5)break;const b=blocks[e.name];if(!b||!e.position)break;const bp=b.position||{x:0,y:0},r=(e.rotation||0)*Math.PI/180,sx=e.xScale||1,sy=e.yScale||1;const k=[Math.cos(r)*sx,Math.sin(r)*sx,-Math.sin(r)*sy,Math.cos(r)*sy,e.position.x,e.position.y];ents(b.entities,mul(m,mul(k,[1,0,0,1,-bp.x,-bp.y])),L,depth+1);if(e.attribs)ents(e.attribs,m,L,depth+1);break}
}}catch(err){}}}
ents(dxf.entities,[1,0,0,1,0,0],null,0);
try{const lines=text.split(/\r?\n/);let inEnt=false;for(let i=0;i<lines.length-1;i+=2){const c=lines[i].trim(),v=lines[i+1].trim();
if(c==='2'&&v==='ENTITIES'){inEnt=true;continue}if(c==='0'&&v==='ENDSEC'){if(inEnt)break;continue}
if(inEnt&&c==='0'&&v==='ATTRIB'){const a={};let j=i+2;for(;j<lines.length-1;j+=2){const cc=lines[j].trim();if(cc==='0')break;a[cc]=lines[j+1].trim()}i=j-2;
const t=clean(a['1']||'');if(!t||(+a['70']&1))continue;const al=(+a['72']||+a['74'])&&a['11']!=null,x=+(al?a['11']:a['10']),y=+(al?a['21']:a['20']),h=+(a['40']||1);if(isFinite(x)&&isFinite(y)){texts.push({x,y:-y,h,t,L:a['8']||'0'});ext([x,-y])}}}}catch(err){}
if(!isFinite(bb[0]))throw new Error('Aucune entité lisible dans ce DXF');
const lt=(dxf.tables&&dxf.tables.layer&&dxf.tables.layer.layers)||{};
const col=c=>{if(c==null)return 'var(--ink)';const r=(c>>16)&255,g=(c>>8)&255,b=c&255,l=(r*299+g*587+b*114)/1000;if(l>225||l<30)return 'var(--ink)';return '#'+(c&0xffffff).toString(16).padStart(6,'0')};
const names=[...new Set(Object.keys(paths).concat(texts.map(t=>t.L)))].sort();
const layers=names.map(n=>({name:n,col:col(lt[n]&&lt[n].color),on:!(lt[n]&&lt[n].visible===false)}));
const p={};for(const k in paths)p[k]=paths[k].join('');
return{kind:'dxf',bbox:bb,paths:p,texts,layers,count,units:dxf.header?dxf.header['$INSUNITS']:null}}

/* ---------------- PDF et images ---------------- */
async function readImage(file){const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});return{kind:'img',bbox:[0,0,im.naturalWidth,im.naturalHeight],img:{src:url,w:im.naturalWidth,h:im.naturalHeight},layers:[]}}
async function readPDF(buf){const L=window.pdfjsLib;if(!L)throw new Error('Lecteur PDF indisponible');L.GlobalWorkerOptions.workerSrc='../libs/pdf.worker.min.js';
const pdf=await L.getDocument({data:new Uint8Array(buf)}).promise,page=await pdf.getPage(1),v1=page.getViewport({scale:1}),sc=Math.min(4,3200/Math.max(v1.width,v1.height)),vp=page.getViewport({scale:sc});
const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);await page.render({canvasContext:ctx,viewport:vp}).promise;
return{kind:'img',bbox:[0,0,c.width,c.height],img:{src:c.toDataURL('image/jpeg',0.85),w:c.width,h:c.height},layers:[],pdf:true}}
async function loadPlanFile(file){try{say('Lecture du plan…');let plan;const n=file.name.toLowerCase();
if(n.endsWith('.dwg'))throw new Error('le format .dwg n\'est pas lisible ici');
if(n.endsWith('.dxf'))plan=parseDXF(await file.text());else if(n.endsWith('.pdf'))plan=await readPDF(await file.arrayBuffer());else plan=await readImage(file);
setPlan(plan);}catch(e){say('Impossible de lire ce fichier : '+(e.message||e)+'. Pour un .dwg, enregistre-le d\'abord au format DXF depuis AutoCAD.','warn')}}
function setPlan(plan){P.plan=plan;if(plan.kind==='dxf'){const u=UNITS[plan.units];P.scale=u||1;P.calib=!!u;}else{P.scale=1;P.calib=false}
renderPlan();fit();autoPlace();changed();
const w=(plan.bbox[2]-plan.bbox[0])*P.scale,h=(plan.bbox[3]-plan.bbox[1])*P.scale;
say(plan.kind==='dxf'?('Plan DXF chargé : '+plan.count+' éléments, '+plan.layers.length+' calques, environ '+fm(w)+' × '+fm(h)+'.'+(P.calib?'':' Unités inconnues : choisis l\'unité ou calibre avec une cote connue.')):'Plan chargé. Calibre maintenant l\'échelle avec une cote connue (bouton ci-dessous).',P.calib?'ok':'warn')}

/* ---------------- import Excel ---------------- */
const FIELDS=[['id','Repère',1],['name','Désignation'],['zone','Zone / bâtiment'],['P','Puissance',1],['U','Tension (V)'],['ph','Phases (mono/tri)'],['cos','cos φ'],['eta','Rendement'],['ku','ku'],['type','Type'],['dem','Démarrage'],['qty','Quantité'],['tab','Tableau / armoire'],['x','X'],['y','Y']];
const SYN={id:['repere','rep','tag','code','reference','ref','numero','id'],name:['designation','libelle','denomination','description','nom','machine','equipement'],zone:['zone','batiment','local','atelier','hangar','secteur','emplacement'],ph:['phase','monotri','monoutri'],U:['tension','volt'],cos:['cos','facteurdepuissance'],eta:['rendement','eta'],ku:['ku','utilisation'],qty:['quantite','qte','qty','nombre'],dem:['demarrage','start'],tab:['tableau','armoire','alimentepar','alimentation','coffret','origine'],type:['type','nature','categorie'],P:['puissance','kw','pnom','puiss']};
function guess(headers){const H=headers.map(norm),used=new Set(),map={};const order=['id','name','zone','ph','U','cos','eta','ku','qty','dem','tab','type','P'];
for(const f of order){let k=-1;for(const s of SYN[f]){k=H.findIndex((h,i)=>!used.has(i)&&h&&(f==='id'?h.startsWith(s):h.includes(s)));if(k>=0)break}if(k>=0){map[f]=k;used.add(k)}}
['x','y'].forEach(f=>{const k=H.findIndex((h,i)=>!used.has(i)&&(h===f||h.startsWith(f+'optionnel')||h==='pos'+f));if(k>=0){map[f]=k;used.add(k)}});return map}
function readXls(buf,isText){if(!window.XLSX)throw new Error('Lecteur Excel indisponible');const wb=isText?XLSX.read(buf,{type:'string',raw:true}):XLSX.read(buf,{type:'array'});const sh=wb.SheetNames.includes('Machines')?'Machines':wb.SheetNames[0];return prepSheet(wb,sh)}
function prepSheet(wb,sh){const rows=XLSX.utils.sheet_to_json(wb.Sheets[sh],{header:1,defval:'',raw:true});let h=0;for(let i=0;i<Math.min(15,rows.length);i++){if(rows[i].filter(c=>typeof c==='string'&&c.trim()).length>=3){h=i;break}}
const headers=(rows[h]||[]).map(c=>String(c).trim());const data=rows.slice(h+1).filter(r=>r.some(c=>String(c).trim()!==''));return{wb,sheet:sh,headers,data,map:guess(headers),unit:'kW'}}
const num=v=>{if(typeof v==='number')return v;const x=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(x)?x:null};
function rowsToMachines(I){const g=(r,f)=>I.map[f]!=null?r[I.map[f]]:'';const out=[];
for(const r of I.data){let id=String(g(r,'id')).trim();if(!id)continue;let Pk=num(g(r,'P'));if(Pk==null)continue;if(I.unit==='W')Pk/=1000;
let U=num(g(r,'U')),phs=norm(g(r,'ph'));let ph=/tri|3/.test(phs)?'tri':/mono|1/.test(phs)?'mono':null;if(!ph)ph=U&&U<300?'mono':'tri';if(!U)U=ph==='tri'?400:230;
let cos=num(g(r,'cos'));if(cos>1)cos/=100;if(!cos||cos<=0)cos=0.85;let eta=num(g(r,'eta'));if(eta>1)eta/=100;if(!eta||eta<=0)eta=1;
const type=String(g(r,'type')).trim()?normType(g(r,'type')):'autre';
let ku=num(g(r,'ku'));if(ku>1)ku/=100;if(ku==null||ku<0)ku=type==='moteur'?0.75:1;
const ds=norm(g(r,'dem')),dem=/var/.test(ds)?'variateur':/etoile|yd|triangle/.test(ds)?'yd':/dir/.test(ds)?'direct':type==='moteur'?'direct':'—';
const qty=Math.max(1,Math.round(num(g(r,'qty'))||1)),X=num(g(r,'x')),Y=num(g(r,'y')),tab=String(g(r,'tab')||'').trim();
for(let q=1;q<=qty;q++)out.push({id:qty>1?id+'-'+q:id,name:String(g(r,'name')).trim(),zone:String(g(r,'zone')).trim(),P:Pk,U,ph,cos,eta,ku,type,dem,x:X!=null&&Y!=null&&P.plan?(P.plan.kind==='dxf'?X:X/P.scale):null,y:X!=null&&Y!=null&&P.plan?(P.plan.kind==='dxf'?-Y:Y/P.scale):null,board:null,_tab:tab})}
return out}
function resolveTabs(list){const made=[];for(const m of list){const t=m._tab;delete m._tab;if(!t)continue;const k=norm(t);
let b=P.boards.find(x=>norm(x.name)===k||norm(x.code)===k);
if(!b){const kind=kindOf(t);b={id:kind+'-'+Date.now().toString(36)+made.length,kind,name:t,code:'',x:null,y:null,parent:null,arr:kind==='tgbt'?'dj':'is',spare:0};b.code=codeOf(t,kind,b);
P.boards.push(b);made.push(b)}m.board=b.id}
const tg=P.boards.find(x=>x.kind==='tgbt'),tr=P.boards.find(x=>x.kind==='tr');
made.forEach(b=>{if(b.parent)return;if(b.kind==='tgbt'){if(tr)b.parent=tr.id;return}if(b.kind==='td'){if(tg)b.parent=tg.id;return}
const zs={};list.filter(m=>m.board===b.id&&m.zone).forEach(m=>zs[m.zone]=(zs[m.zone]||0)+1);const z=Object.keys(zs).sort((a,c)=>zs[c]-zs[a])[0];
const cand=z?P.boards.filter(x=>x.kind==='td'&&list.some(m=>m.board===x.id&&m.zone===z)):[];if(cand.length===1)b.parent=cand[0].id;else if(tg)b.parent=tg.id});
return made}
function applyImport(list){snap();const old=new Map(P.machines.map(m=>[m.id,m]));const made=resolveTabs(list);
P.machines=list.map(m=>{const o=old.get(m.id);if(o){if(m.x==null){m.x=o.x;m.y=o.y}if(!m.board)m.board=o.board}return m});const n=autoPlace();imp=null;changed();
say(list.length+' récepteurs importés'+(n?', dont '+n+' placés automatiquement d\'après les repères du plan':'')+'.'+(made.length?' '+made.length+' tableau'+(made.length>1?'x':'')+' créé'+(made.length>1?'s':'')+' d\'après la colonne « Tableau » ('+made.map(b=>b.name).join(', ')+') : place-les et vérifie l\'alimentation proposée à l\'étape 3.':''),'ok')}
function autoPlace(){if(!P.plan||P.plan.kind!=='dxf')return 0;const idx=new Map();for(const t of P.plan.texts){const k=t.t.trim().toUpperCase();if(!idx.has(k))idx.set(k,t)}let n=0;
for(const m of P.machines){if(placed(m))continue;const t=idx.get(String(m.id).toUpperCase());if(t){m.x=t.x+0.3*t.h*t.t.length;m.y=t.y-0.5*t.h;n++}}return n}

/* ---------------- réseau de chemins de câbles ---------------- */
function tolW(){return Math.max(0.03/(P.scale||1),1e-9)}
function segInter(a,b,c,d){const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-12)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;const e=1e-9;if(t<-e||t>1+e||u<-e||u>1+e)return null;return[t,u]}
function proj(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;let t=l2?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2:0;t=Math.max(0,Math.min(1,t));const q=[a[0]+t*dx,a[1]+t*dy];return{t,q,d:D(p,q)}}
function buildGraph(){const segs=[];P.trays.forEach(t=>{for(let i=0;i<t.length-1;i++)if(D(t[i],t[i+1])>0)segs.push([t[i],t[i+1]])});if(!segs.length)return null;
const tol=tolW(),cut=segs.map(()=>[0,1]);
for(let i=0;i<segs.length;i++)for(let j=i+1;j<segs.length;j++){const x=segInter(segs[i][0],segs[i][1],segs[j][0],segs[j][1]);if(x){cut[i].push(x[0]);cut[j].push(x[1])}}
const verts=[];P.trays.forEach(t=>t.forEach(v=>verts.push(v)));
segs.forEach((s,i)=>{for(const v of verts){const p=proj(v,s[0],s[1]);if(p.d<tol&&p.t>0&&p.t<1)cut[i].push(p.t)}});
const nodes=[],key=new Map(),adj=[],edges=[];
const nid=p=>{const k=Math.round(p[0]/tol)+','+Math.round(p[1]/tol);if(key.has(k))return key.get(k);const i=nodes.length;nodes.push(p);adj.push([]);key.set(k,i);return i};
segs.forEach((s,i)=>{const ts=[...new Set(cut[i].map(t=>Math.round(t*1e9)/1e9))].sort((a,b)=>a-b);for(let k=0;k<ts.length-1;k++){const a=[s[0][0]+(s[1][0]-s[0][0])*ts[k],s[0][1]+(s[1][1]-s[0][1])*ts[k]],b=[s[0][0]+(s[1][0]-s[0][0])*ts[k+1],s[0][1]+(s[1][1]-s[0][1])*ts[k+1]];const ia=nid(a),ib=nid(b);if(ia===ib)continue;const w=D(nodes[ia],nodes[ib]);adj[ia].push([ib,w]);adj[ib].push([ia,w]);edges.push([ia,ib])}});
return{nodes,adj,edges}}
function nearest(p){let best=null;graph.edges.forEach((e,k)=>{const r=proj(p,graph.nodes[e[0]],graph.nodes[e[1]]);if(!best||r.d<best.d)best={k,a:e[0],b:e[1],q:r.q,d:r.d}});return best}
function dijkstra(src){const n=graph.nodes.length,dist=new Array(n).fill(Infinity),prev=new Array(n).fill(-1),done=new Array(n).fill(false);src.forEach(s=>{if(s[1]<dist[s[0]])dist[s[0]]=s[1]});
for(;;){let u=-1,bd=Infinity;for(let i=0;i<n;i++)if(!done[i]&&dist[i]<bd){bd=dist[i];u=i}if(u<0)break;done[u]=true;for(const[v,w]of graph.adj[u])if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}}return{dist,prev}}
const ek=(a,b)=>a<b?a+'-'+b:b+'-'+a;
function route(p1,p2){if(graph){const n1=nearest(p1),n2=nearest(p2);if(n1&&n2){const off=Math.max(n1.d,n2.d);if(n1.k===n2.k){const pts=[p1,n1.q,n2.q,p2];return{pts,len:D(p1,n1.q)+D(n1.q,n2.q)+D(n2.q,p2),est:false,off,edges:[ek(n1.a,n1.b)]}}
const G2=graph.nodes,{dist,prev}=dijkstra([[n1.a,D(n1.q,G2[n1.a])],[n1.b,D(n1.q,G2[n1.b])]]);const ca=dist[n2.a]+D(G2[n2.a],n2.q),cb=dist[n2.b]+D(G2[n2.b],n2.q);
if(isFinite(Math.min(ca,cb))){let u=ca<=cb?n2.a:n2.b;const chain=[],ids=[];while(u>=0){chain.unshift(G2[u]);ids.unshift(u);u=prev[u]}const pts=[p1,n1.q,...chain,n2.q,p2];let len=0;for(let i=0;i<pts.length-1;i++)len+=D(pts[i],pts[i+1]);const edges=[ek(n1.a,n1.b),ek(n2.a,n2.b)];for(let i=0;i<ids.length-1;i++)edges.push(ek(ids[i],ids[i+1]));return{pts,len,est:false,off,edges}}}}
return{pts:[p1,[p2[0],p1[1]],p2],len:Math.abs(p2[0]-p1[0])+Math.abs(p2[1]-p1[1]),est:true,off:0}}
const bById=id=>P.boards.find(b=>b.id===id);
function computeLinks(){graph=buildGraph();links=[];
[...P.boards].sort((a,b)=>KORD[a.kind]-KORD[b.kind]).forEach(b=>{const p=bById(b.parent);if(p&&placed(p)&&placed(b))links.push({from:p,to:b,kind:b.kind==='tgbt'?'tr':'dist'})});
P.boards.forEach(b=>{P.machines.filter(m=>m.board===b.id&&placed(m)).forEach(m=>{if(placed(b))links.push({from:b,to:m,kind:'m'})})});
const o=P.opts;links.forEach(l=>{const r=route(xy(l.from),xy(l.to));l.pts=r.pts;l.est=r.est;l.offM=r.off*P.scale;l.off=!r.est&&l.offM>o.maxOff;l.plan=r.len*P.scale;l.tot=(l.plan+2*o.drop)*(1+o.reserve/100);l.edges=[...new Set(r.edges||[])]});
const cnt=new Map();links.forEach(l=>l.edges.forEach(e=>cnt.set(e,(cnt.get(e)||0)+1)));links.forEach(l=>{l.group=Math.max(1,...l.edges.map(e=>cnt.get(e)||1))})}
const linkOf=(kind,id)=>links.find(l=>(kind==='m'?l.kind==='m':l.kind!=='m')&&l.to.id===id);

/* ---------------- dessin du plan ---------------- */
function renderPlan(){const p=P.plan;$('empty').hidden=!!p;if(!p){gPlan.innerHTML='';return}
if(p.kind==='img'){gPlan.innerHTML='<image href="'+p.img.src+'" x="0" y="0" width="'+p.img.w+'" height="'+p.img.h+'" preserveAspectRatio="none" opacity=".9"/>';return}
let s='';for(const L of p.layers){if(!L.on)continue;const d=p.paths[L.name];if(d)s+='<path d="'+d+'" fill="none" stroke="'+L.col+'" stroke-width="1" vector-effect="non-scaling-stroke" stroke-opacity=".8"/>'}
const on=new Set(p.layers.filter(l=>l.on).map(l=>l.name));for(const t of p.texts)if(on.has(t.L))s+='<text x="'+t.x+'" y="'+t.y+'" style="font-size:'+t.h+'px;font-weight:400;fill:var(--mute);stroke-width:0">'+esc(t.t)+'</text>';
gPlan.innerHTML=s}
function renderDyn(){if(vmode!=='plan'){hint();return}if(!stage.clientWidth)return;const k=1/ppu();let s='';
P.trays.forEach((t,i)=>{s+='<polyline points="'+t.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#e08a00" stroke-opacity="'+(hover&&hover.tray===i?.95:.55)+'" stroke-width="'+(hover&&hover.tray===i?10:7)+'" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'});
gTrays.innerHTML=s;s='';
links.forEach((l,i)=>{const on=sel&&sel.kind==='link'&&sel.i===i,w=on?4:l.kind==='tr'?3.5:l.kind==='dist'?3:1.6,c=on?'var(--fault)':l.off?'var(--warn)':l.kind==='m'?'var(--ld)':l.kind==='tr'?'var(--ink)':'var(--n)';s+='<polyline points="'+l.pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" vector-effect="non-scaling-stroke"'+(l.est||l.off?' stroke-dasharray="6 5"':'')+(on?'':' stroke-opacity=".85"')+'/>'});
gRoutes.innerHTML=s;s='';
const lab=(x,y,t,c,w)=>'<text x="'+(x+8*k)+'" y="'+(y-7*k)+'" style="font-size:'+(12*k)+'px;font-weight:'+(w||600)+';fill:'+c+';stroke-width:'+(3*k)+'px">'+esc(t)+'</text>';
const shown=[];const room=(x,y,r)=>{for(const q of shown)if(Math.abs(q[0]-x)<r*k*1.6&&Math.abs(q[1]-y)<r*k*.55)return false;return true};
let eq='',labs='';
P.boards.forEach(b=>{if(!placed(b))return;const on=sel&&sel.kind==='b'&&sel.id===b.id,z=(b.kind==='td'||b.kind==='tt'?7:b.kind==='am'?7.5:9)*k;
if(on)eq+='<rect x="'+(b.x-z-5*k)+'" y="'+(b.y-z-5*k)+'" width="'+(2*z+10*k)+'" height="'+(2*z+10*k)+'" fill="none" stroke="var(--fault)" stroke-width="'+(2*k)+'"/>';
if(b.kind==='am')eq+='<polygon points="'+[[b.x,b.y-z*1.25],[b.x+z*1.25,b.y],[b.x,b.y+z*1.25],[b.x-z*1.25,b.y]].map(p=>p.join(',')).join(' ')+'" fill="'+KCOL.am+'" stroke="var(--sheet)" stroke-width="'+(1.5*k)+'"/>';
else eq+='<rect x="'+(b.x-z)+'" y="'+(b.y-z)+'" width="'+(2*z)+'" height="'+(2*z)+'" fill="'+KCOL[b.kind]+'" stroke="var(--sheet)" stroke-width="'+(1.5*k)+'"/>';
labs+=lab(b.x+z-4*k,b.y-z+6*k,b.code||b.name,KCOL[b.kind],700);shown.push([b.x+z,b.y-z])});
P.machines.forEach(m=>{if(!placed(m))return;const on=(sel&&sel.kind==='m'&&sel.id===m.id)||(placing&&placing.kind==='m'&&placing.id===m.id),c=m.board?'var(--ld)':'var(--warn)';
if(on)eq+='<circle cx="'+m.x+'" cy="'+m.y+'" r="'+(11*k)+'" fill="none" stroke="var(--fault)" stroke-width="'+(2*k)+'"/>';eq+='<circle cx="'+m.x+'" cy="'+m.y+'" r="'+(5*k)+'" fill="'+c+'" stroke="var(--sheet)" stroke-width="'+(1.5*k)+'"/>';
if(on||!m.board||room(m.x,m.y,26)){labs+=lab(m.x,m.y,m.id,m.board?'var(--ink)':'var(--warn)');shown.push([m.x,m.y])}});
gEq.innerHTML=eq+labs;s='';
const pl=(pts,c,dash)=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.5" vector-effect="non-scaling-stroke"'+(dash?' stroke-dasharray="6 4"':'')+'/>';
if(draft){const pts=hover&&hover.p?draft.concat([hover.p]):draft;s+=pl(pts,'#e08a00',true);draft.forEach(p=>{s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(4*k)+'" fill="#e08a00"/>'})}
if(measure&&measure.length){const pts=hover&&hover.p&&mode==='measure'?measure.concat([hover.p]):measure;s+=pl(pts,'var(--fault)',true)}
if(calib&&calib.length){const pts=calib.length<2&&hover&&hover.p?calib.concat([hover.p]):calib;s+=pl(pts,'var(--n)',false);calib.forEach(p=>{s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(5*k)+'" fill="var(--n)"/>'})}
if(hover&&hover.snap&&(mode==='tray'))s+='<circle cx="'+hover.p[0]+'" cy="'+hover.p[1]+'" r="'+(8*k)+'" fill="none" stroke="var(--ok)" stroke-width="'+(2*k)+'"/>';
gTmp.innerHTML=s;hint()}
function hint(){let t='';
if(vmode==='uni')t='';
else if(mode==='place')t=placing?'Clique sur le plan pour placer '+(placing.kind==='m'?'le récepteur '+placing.id:(bById(placing.id)||{}).name)+'.':'Choisis un récepteur ou un tableau à placer dans le panneau (bouton « Placer »).';
else if(mode==='tray')t=draft&&draft.length?'Clique pour chaque angle. Double-clic ou Entrée pour terminer, Retour arrière pour annuler le dernier point.'+(ortho?' Ortho actif.':''):'Clique pour commencer un chemin de câbles. Il se raccorde aux chemins existants qu\'il touche.';
else if(mode==='erase')t='Clique sur un chemin de câbles pour le supprimer.';
else if(mode==='measure')t=measure&&measure.length?'Longueur : '+fm(pathLen(hover&&hover.p?measure.concat([hover.p]):measure)*P.scale)+'. Échap pour recommencer.':'Clique pour mesurer une distance (plusieurs points possibles).';
else if(mode==='calib')t=calib&&calib.length>=2?'Saisis la distance réelle dans le panneau.':'Clique sur les deux extrémités d\'une cote connue.';
else t=P.plan&&stage.clientWidth>=600?'Glisse pour te déplacer, molette ou pincement pour zoomer. Glisse un récepteur ou un tableau pour le déplacer.':'';
$('hint').textContent=t}
const pathLen=pts=>{let l=0;for(let i=0;i<pts.length-1;i++)l+=D(pts[i],pts[i+1]);return l};

/* ---------------- vue ---------------- */
function fit(){const W=stage.clientWidth||600,H=stage.clientHeight||400,bb=P.plan?P.plan.bbox:[0,0,100,60];let w=(bb[2]-bb[0])*1.08||100,h=(bb[3]-bb[1])*1.08||60;const ar=W/H;if(w/h>ar)h=w/ar;else w=h*ar;view={x:(bb[0]+bb[2])/2-w/2,y:(bb[1]+bb[3])/2-h/2,w,h};applyView()}
function applyView(){svg.setAttribute('viewBox',view.x+' '+view.y+' '+view.w+' '+view.h);renderDyn()}
function zoomAt(f,cx,cy){const r=svg.getBoundingClientRect(),wx=view.x+(cx-r.left)/r.width*view.w,wy=view.y+(cy-r.top)/r.height*view.h;view.w*=f;view.h*=f;view.x=wx-(cx-r.left)/r.width*view.w;view.y=wy-(cy-r.top)/r.height*view.h;applyView()}
let sized=false;new ResizeObserver(()=>{const W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return;if(!sized){sized=true;fit();return}const cx=view.x+view.w/2,cy=view.y+view.h/2;view.h=view.w*H/W;view.y=cy-view.h/2;view.x=cx-view.w/2;applyView()}).observe(stage);
const toW=ev=>{const r=svg.getBoundingClientRect();return[view.x+(ev.clientX-r.left)/r.width*view.w,view.y+(ev.clientY-r.top)/r.height*view.h]};

/* ---------------- interactions sur le plan ---------------- */
function hitEq(p){const tol=12/ppu();let best=null,bd=tol;P.boards.forEach(b=>{if(placed(b)){const d=D(p,xy(b));if(d<bd){bd=d;best={kind:'b',id:b.id}}}});P.machines.forEach(m=>{if(placed(m)){const d=D(p,xy(m));if(d<bd){bd=d;best={kind:'m',id:m.id}}}});return best}
function hitTray(p){const tol=10/ppu();let best=-1,bd=tol;P.trays.forEach((t,i)=>{for(let j=0;j<t.length-1;j++){const d=proj(p,t[j],t[j+1]).d;if(d<bd){bd=d;best=i}}});return best}
function hitLink(p){const tol=8/ppu();let best=-1,bd=tol;links.forEach((l,i)=>{for(let j=0;j<l.pts.length-1;j++){const d=proj(p,l.pts[j],l.pts[j+1]).d;if(d<bd){bd=d;best=i}}});return best}
function snapPt(p){const k=1/ppu();let best=null,bd=12*k;P.trays.forEach(t=>t.forEach(v=>{const d=D(p,v);if(d<bd){bd=d;best=v.slice()}}));if(draft)draft.forEach(v=>{const d=D(p,v);if(d<bd&&draft.length>2){bd=d;best=v.slice()}});
if(best)return{p:best,snap:true};let sb=null,sd=8*k;P.trays.forEach(t=>{for(let j=0;j<t.length-1;j++){const r=proj(p,t[j],t[j+1]);if(r.d<sd){sd=r.d;sb=r.q}}});if(sb)return{p:sb,snap:true};
if(ortho&&draft&&draft.length){const l=draft[draft.length-1];return{p:Math.abs(p[0]-l[0])>=Math.abs(p[1]-l[1])?[p[0],l[1]]:[l[0],p[1]],snap:false}}return{p,snap:false}}
const ptrs=new Map();let drag=null,pinch=null,down=null;
svg.addEventListener('pointerdown',ev=>{svg.setPointerCapture(ev.pointerId);ptrs.set(ev.pointerId,[ev.clientX,ev.clientY]);
if(ptrs.size===2){const a=[...ptrs.values()];pinch={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),w:view.w};drag=null;return}
const p=toW(ev);down={x:ev.clientX,y:ev.clientY,p,moved:false};
if(mode==='pan'){const h=hitEq(p);if(h){snap();drag={kind:'eq',h}}}if(!drag)drag={kind:'pan',v:{...view},x:ev.clientX,y:ev.clientY}});
svg.addEventListener('pointermove',ev=>{if(ptrs.has(ev.pointerId))ptrs.set(ev.pointerId,[ev.clientX,ev.clientY]);
if(pinch&&ptrs.size===2){const a=[...ptrs.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(d>0)zoomAt(pinch.w*pinch.d/d/view.w,(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2);return}
const p=toW(ev);if(down&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>4)down.moved=true;
if(drag&&drag.kind==='pan'){const r=svg.getBoundingClientRect();view.x=drag.v.x-(ev.clientX-drag.x)/r.width*view.w;view.y=drag.v.y-(ev.clientY-drag.y)/r.height*view.h;applyView();return}
if(drag&&drag.kind==='eq'&&down&&down.moved){const o=drag.h.kind==='b'?bById(drag.h.id):P.machines.find(m=>m.id===drag.h.id);if(o){o.x=p[0];o.y=p[1];computeLinks();renderDyn()}return}
if(mode==='tray'){hover=snapPt(p)}else if(mode==='erase'){hover={tray:hitTray(p)}}else hover={p};if(hover&&!hover.p)hover.p=p;renderDyn()});
function endPtr(ev){ptrs.delete(ev.pointerId);if(pinch){if(ptrs.size<2)pinch=null;down=null;return}
const d=down;down=null;const dr=drag;drag=null;if(!d)return;
if(dr&&dr.kind==='eq'){if(d.moved){if(dr.h.kind==='b')G.movedBoard=true;changed();return}hist.pop();select(dr.h);return}
if(dr&&dr.kind==='pan'){if(d.moved)return;if(mode==='pan'){const li=hitLink(d.p);select(li>=0?{kind:'link',i:li}:null);return}}
click(d.p)}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('dblclick',ev=>{if(mode==='tray'){ev.preventDefault();finishTray()}});
svg.addEventListener('wheel',ev=>{ev.preventDefault();zoomAt(Math.pow(1.0015,ev.deltaY),ev.clientX,ev.clientY)},{passive:false});
let lastTap=null;
function click(p){
if(mode==='place'&&placing){snap();const o=placing.kind==='m'?P.machines.find(m=>m.id===placing.id):bById(placing.id);if(o){o.x=p[0];o.y=p[1]}
if(placing.kind==='m'){const nx=P.machines.find(m=>!placed(m));placing=nx?{kind:'m',id:nx.id}:null;if(!nx){setMode('pan');say('Tous les récepteurs sont placés.','ok')}}else{const nb=P.boards.find(b=>!placed(b));placing=null;setMode('pan');if(nb)say(nb.name+' n\'est pas encore placé.','')}changed();return}
if(mode==='tray'){const now=Date.now(),sp=lastTap&&D(p,lastTap.p)*ppu()<12&&now-lastTap.t<450;lastTap={p,t:now};if(sp&&draft){lastTap=null;finishTray();return}const q=snapPt(p).p;if(!draft)draft=[q];else if(D(q,draft[draft.length-1])>1e-9)draft.push(q);renderDyn();return}
if(mode==='erase'){const i=hitTray(p);if(i>=0){snap();P.trays.splice(i,1);hover=null;changed()}return}
if(mode==='measure'){measure=(measure||[]).concat([p]);if(measure.length>=2)G.measured=true;renderDyn();return}
if(mode==='calib'){calib=(calib||[]);if(calib.length>=2)calib=[];calib.push(p);if(calib.length===2){step='plan';renderPane();const i=$('cDist');if(i)i.focus()}renderDyn();return}}
function finishTray(){if(draft&&draft.length>=2){snap();P.trays.push(draft);draft=null;changed()}else{draft=null;renderDyn()}}
document.addEventListener('keydown',ev=>{if(ev.target.closest('input,select,textarea'))return;
if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();undo();return}
if(ev.key==='Escape'){draft=null;measure=null;calib=null;placing=null;if(mode!=='pan')setMode('pan');renderDyn()}
if(ev.key==='Enter'&&mode==='tray')finishTray();
if(ev.key==='Backspace'&&mode==='tray'&&draft){ev.preventDefault();draft.pop();if(!draft.length)draft=null;renderDyn()}
if((ev.key==='Delete'||ev.key==='Backspace')&&mode==='pan'&&vmode==='plan'&&sel&&sel.kind!=='link'){ev.preventDefault();delSel()}});
function setMode(m){mode=m;if(m!=='tray')draft=null;if(m!=='measure')measure=null;if(m!=='calib')calib=null;if(m!=='place')placing=null;hover=null;
document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));svg.classList.toggle('cross',m!=='pan');renderDyn()}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{const m=b.dataset.mode;let pl=null;if(m==='place'){const nx=P.machines.find(x=>!placed(x));const nb=P.boards.find(x=>!placed(x));pl=nx?{kind:'m',id:nx.id}:nb?{kind:'b',id:nb.id}:null}setMode(m);if(pl){placing=pl;renderDyn()}if(m==='tray'){step='chem';renderPane()}}));
$('bOrtho').addEventListener('click',e=>{ortho=!ortho;e.currentTarget.setAttribute('aria-pressed',String(ortho));renderDyn()});
$('bUndo').addEventListener('click',undo);
$('bZin').addEventListener('click',()=>{if(vmode==='uni'){setZoomU(zoomU*1.4);return}const r=svg.getBoundingClientRect();zoomAt(1/1.4,r.left+r.width/2,r.top+r.height/2)});
$('bZout').addEventListener('click',()=>{if(vmode==='uni'){setZoomU(zoomU/1.4);return}const r=svg.getBoundingClientRect();zoomAt(1.4,r.left+r.width/2,r.top+r.height/2)});
$('bFit').addEventListener('click',()=>{if(vmode==='uni')setZoomU(1);else fit()});
function startPlace(kind,id){if(vmode!=='plan')setView('plan');placing={kind,id};mode='place';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='place')));svg.classList.add('cross');renderDyn()}
function select(s){sel=s;if(s&&s.kind==='m')step='mach';else if(s&&s.kind==='b')step='tab';else if(s&&s.kind==='link')step='liai';renderPane();renderDyn();if(vmode==='3d'&&s3)s3.highlight(sel)}
function center(o){if(!placed(o))return;if(vmode!=='plan')setView('plan');view.x=o.x-view.w/2;view.y=o.y-view.h/2;applyView()}
function delSel(){if(!sel)return;snap();if(sel.kind==='m')P.machines=P.machines.filter(m=>m.id!==sel.id);else if(sel.kind==='b'){P.boards=P.boards.filter(b=>b.id!==sel.id);P.boards.forEach(b=>{if(b.parent===sel.id)b.parent=null});P.machines.forEach(m=>{if(m.board===sel.id)m.board=null})}sel=null;changed()}

/* ---------------- tableaux ---------------- */
function descendants(id){const out=new Set([id]);let grow=true;while(grow){grow=false;P.boards.forEach(b=>{if(b.parent&&out.has(b.parent)&&!out.has(b.id)){out.add(b.id);grow=true}})}return out}
function parentChoices(b){const ex=descendants(b.id);return P.boards.filter(x=>!ex.has(x.id)&&(b.kind==='tgbt'?x.kind==='tr':b.kind==='td'?(x.kind==='tgbt'||x.kind==='td'):(x.kind==='tgbt'||x.kind==='td'||x.kind==='tt')))}
function addBoard(kind){snap();const n=P.boards.filter(b=>b.kind===kind).length+1,tr=P.boards.find(b=>b.kind==='tr'),tg=P.boards.find(b=>b.kind==='tgbt'),td=P.boards.filter(b=>b.kind==='td');
const name=kind==='tr'?'Poste TR'+(n>1?' '+n:''):kind==='tgbt'?'TGBT'+(n>1?' '+n:''):kind==='td'?'TD '+n:kind==='tt'?'TT '+n:'AM '+n;
const b={id:kind+'-'+Date.now().toString(36),kind,name,code:'',x:null,y:null,parent:kind==='tgbt'?(tr?tr.id:null):kind==='td'?(tg?tg.id:null):(td.length?td[td.length-1].id:tg?tg.id:null),arr:kind==='tgbt'?'dj':'is',spare:0};b.code=codeOf(name,kind,b);
if(kind==='tr'){const t=P.boards.find(x=>x.kind==='tgbt'&&!x.parent);if(t)t.parent=b.id}
P.boards.push(b);sel={kind:'b',id:b.id};changed();startPlace('b',b.id)}
function autoAssign(){const bs=P.boards.filter(b=>b.kind!=='tr'&&placed(b));if(!bs.length){say('Place d\'abord au moins un TGBT ou un tableau divisionnaire.','warn');return}const todo=P.machines.filter(m=>placed(m)&&!m.board);if(!todo.length){say('Tous les récepteurs ont déjà un tableau. Pour en changer un, utilise la liste ci-dessous.','');return}snap();graph=buildGraph();
todo.forEach(m=>{let best=null,bl=Infinity;bs.forEach(b=>{if(b.kind==='am')return;const l=route(xy(b),xy(m)).len;if(l<bl){bl=l;best=b}});if(best)m.board=best.id});changed();say(todo.length+' récepteur'+(todo.length>1?'s':'')+' sans tableau affecté'+(todo.length>1?'s':'')+' au tableau le plus proche par les chemins de câbles (armoires machine exclues).','ok')}

/* ---------------- modèle unifilaire ---------------- */
const pabs=m=>m.P/(m.eta||1);
const ibOf=m=>{const p=pabs(m)*1000;return m.ph==='mono'?p/((m.U||230)*(m.cos||1)):p/(Math.sqrt(3)*(m.U||400)*(m.cos||1))};
function depKeys(b){const kids=P.boards.filter(x=>x.parent===b.id&&x.kind!=='tr'&&x.kind!=='tgbt').sort((a,c)=>KORD[a.kind]-KORD[c.kind]||a.name.localeCompare(c.name,'fr')).map(x=>'b:'+x.id);
const ms=P.machines.filter(m=>m.board===b.id).sort((a,c)=>a.id.localeCompare(c.id,'fr',{numeric:true})).map(m=>'m:'+m.id);
const sp=[];for(let i=0;i<(b.spare||0);i++)sp.push('s:'+b.id+':'+i);const all=kids.concat(ms),set=new Set(all);
const ord=(b.order||[]).filter(k=>set.has(k));all.forEach(k=>{if(!ord.includes(k))ord.push(k)});return ord.concat(sp)}
function pinst(b,seen){seen=seen||new Set();if(seen.has(b.id))return 0;seen.add(b.id);let s=P.machines.filter(m=>m.board===b.id).reduce((a,m)=>a+pabs(m),0);P.boards.filter(x=>x.parent===b.id&&x.kind!=='tgbt').forEach(x=>{s+=pinst(x,seen)});return s}
let owner=new Map();
function uniModel(){owner=new Map();const tr=P.boards.find(b=>b.kind==='tr'),out=[],seen=new Set();
const mk=b=>{const keys=depKeys(b);const deps=keys.map((key,i)=>{const n=i+1,base={key,n,tag:'-Q'+n,cable:'-W'+n};owner.set(key,b.id);
if(key[0]==='s')return Object.assign(base,{kind:'spare'});
if(key[0]==='b'){const c=bById(key.slice(2)),l=linkOf('b',c.id);return Object.assign(base,{kind:'board',ref:c.id,label:c.code,name:c.name,P:pinst(c),L:l?l.tot:null,est:l?l.est:false,off:l?l.off:false,group:l?l.group:1})}
const m=P.machines.find(x=>x.id===key.slice(2)),l=linkOf('m',m.id);
return Object.assign(base,{kind:'rec',ref:m.id,label:m.id,name:m.name,P:m.P,Ib:ibOf(m),L:l?l.tot:null,est:l?l.est:false,off:l?l.off:false,group:l?l.group:1,m,type:m.type,ph:m.ph,prot:m.type==='moteur'?'djm':'dj',ddr:m.type==='prises'?30:0,km:m.type==='moteur'&&m.dem!=='variateur',vfd:m.type==='moteur'&&m.dem==='variateur',yd:m.dem==='yd'})});
return{id:b.id,code:b.code,name:b.name,kind:b.kind,zone:zoneOf(b),parent:b.kind==='tgbt'?null:b.parent,arr:b.arr||'is',deps,Pinst:pinst(b)}};
const visit=b=>{if(seen.has(b.id))return;seen.add(b.id);const m=mk(b);out.push(m);m.deps.filter(d=>d.kind==='board').forEach(d=>visit(bById(d.ref)))};
P.boards.filter(b=>b.kind==='tgbt').forEach(visit);P.boards.filter(b=>b.kind!=='tr'&&b.kind!=='tgbt').sort((a,c)=>KORD[a.kind]-KORD[c.kind]).forEach(b=>{if(!seen.has(b.id)&&!(b.parent&&bById(b.parent)))visit(b)});P.boards.filter(b=>b.kind!=='tr').forEach(visit);
const byId=new Map(out.map(b=>[b.id,b]));out.forEach(b=>{if(!b.parent||!byId.has(b.parent)){b.parent=b.kind==='tgbt'?null:(byId.has(b.parent)?b.parent:null);return}const p=byId.get(b.parent),d=p.deps.find(x=>x.kind==='board'&&x.ref===b.id);b.parentCode=p.code;if(d){b.parentKey=d.key;b.parentTag=d.tag;b.parentCable=d.cable;b.feedL=d.L;b.feedEst=d.est}});
const tgl=P.boards.find(b=>b.kind==='tgbt');const ltr=tgl?links.find(l=>l.kind==='tr'&&l.to.id===tgl.id):null;
let calc=null;if(out.some(b=>b.kind==='tgbt')&&window.CALC){try{calc=CALC.run({opts:P.opts,trTech:((P.encl||{}).__poste||{}).tech||'huile',trL:ltr?ltr.tot:null,trGroup:ltr?ltr.group:1,boards:out.map(b=>({id:b.id,kind:b.kind,code:b.code,ks:(bById(b.id)||{}).ks,deps:b.deps})),over:P.over||{}})}catch(e){console.error(e)}}
const d=P.doc;return{meta:{name:P.name,client:d.client,site:d.site,societe:d.societe,auteur:d.auteur,indice:d.indice,date:d.date,regime:P.opts.regime,U:400},tr:tr?{name:tr.name,L:ltr?ltr.tot:null}:null,boards:out,calc,encl:P.encl||{},ra:P.opts.ra,scc:P.opts.scc}}
function zoneOf(b){if(b.zone)return b.zone;if(!placed(b)||b.kind==='tgbt')return '';const z=P.machines.filter(m=>m.board===b.id&&m.zone).map(m=>m.zone);if(!z.length)return '';const c={};z.forEach(x=>c[x]=(c[x]||0)+1);return Object.entries(c).sort((a,c2)=>c2[1]-a[1])[0][0]}

/* ---------------- vue unifilaire ---------------- */
let folios=[],uT=null;
function setView(v){vmode=v;$('stage').hidden=v!=='plan';uniBox.hidden=v!=='uni';$('v3d').hidden=v!=='3d';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));document.querySelectorAll('.ptool').forEach(b=>b.hidden=v!=='plan');document.querySelectorAll('.zt').forEach(b=>b.hidden=v==='3d');
if(s3&&v!=='3d')s3.setActive(false);
if(v==='uni'){G.uni=true;if(mode!=='pan')setMode('pan');renderUni();}else if(v==='3d'){G.v3d=true;if(mode!=='pan')setMode('pan');render3d()}else{renderDyn()}hint()}
/* ---------------- vue 3D du site ---------------- */
var s3=null,s3p=null,s3T=null;
function site3dModel(){const p=P.plan,C=lastCalc||uniModel().calc,deps=(C&&C.deps)||{},dxf=p&&p.kind==='dxf';
const layers=dxf?p.layers.map(L=>({name:L.name,col:L.col,on:L.on,d:p.paths[L.name]||''})):[];
const on=new Set(dxf?p.layers.filter(l=>l.on).map(l=>l.name):[]),texts=dxf?p.texts.filter(t=>on.has(t.L)):[];
let bb=p?p.bbox.slice():[Infinity,Infinity,-Infinity,-Infinity];const ext=q=>{if(!q||!isFinite(q[0])||!isFinite(q[1]))return;bb[0]=Math.min(bb[0],q[0]);bb[1]=Math.min(bb[1],q[1]);bb[2]=Math.max(bb[2],q[0]);bb[3]=Math.max(bb[3],q[1])};
P.boards.forEach(b=>placed(b)&&ext(xy(b)));P.machines.forEach(m=>placed(m)&&ext(xy(m)));(P.trays||[]).forEach(t=>t.forEach(ext));if(!isFinite(bb[0]))bb=[0,0,100,60];
const L=links.map((l,i)=>{const toK=l.kind==='m'?'m':'b',c=l.kind==='tr'?(C&&C.tr&&C.tr.link):deps[toK+':'+l.to.id],st=c&&c.status&&c.status.length?'err':'';
const title='='+(l.from.code||l.from.name)+' → '+(toK==='m'?l.to.id+' '+(l.to.name||''):'='+(l.to.code||l.to.name));
const cap=(c&&c.cable?c.cable+' · ':'')+fm(c&&c.L?c.L:l.tot)+(c&&c.dUcum!=null?' · ΔU '+nf(c.dUcum,2)+' %':'')+(l.est?' · liaison estimée, hors chemin de câbles':l.off?' · piquage long hors chemin':'')+(st?' · point à corriger':'');
return{i,kind:l.kind,fromK:'b',fromId:l.from.id,toK,toId:l.to.id,pts:l.pts,est:l.est,off:l.off,st,cap,title,cable:c&&c.cable||''}});
let poste=null;try{if(window.PST&&C&&C.tr){const UM=uniModel();poste=PST.build({calc:C,boards:UM.boards,opts:{regime:P.opts.regime,ra:P.opts.ra,scc:P.opts.scc||500},encl:P.encl||{}},(P.encl||{}).__poste)}}catch(e){console.error(e)}
return{sc:P.scale||1,bbox:bb,layers,texts,kva:C&&C.tr&&C.tr.Sn||null,poste,img:p&&p.kind==='img'?{src:p.img.src,w:p.img.w,h:p.img.h}:null,opts:P.v3d||{},
boards:P.boards.map(b=>({id:b.id,kind:b.kind,code:b.code,name:b.name,x:placed(b)?b.x:null,y:placed(b)?b.y:null,parent:b.parent})),
machines:P.machines.map(m=>({id:m.id,name:m.name,type:m.type,P:m.P,board:m.board,x:placed(m)?m.x:null,y:placed(m)?m.y:null})),trays:P.trays||[],links:L}}
async function render3d(){if(vmode!=='3d')return;const box=$('v3d');try{if(!window.SITE3D)throw new Error('module 3D absent');
if(!s3){s3p=s3p||SITE3D.mount(box,{onPick:pk=>{if(!pk){select(null);return}select(pk.kind==='link'?{kind:'link',i:pk.i}:{kind:pk.kind,id:pk.id})},onOpt:o=>{P.v3d=o;save()}});s3=await s3p}
if(vmode!=='3d')return;s3.setActive(true);s3.update(site3dModel(),sel)}catch(e){box.innerHTML='<div class="s3-msg"><div><b>Vue 3D indisponible</b>'+esc(e.message||String(e))+'</div></div>'}}
function schedule3d(){clearTimeout(s3T);s3T=setTimeout(render3d,150)}
function setZoomU(z){zoomU=Math.max(1,Math.min(5,z));uniBox.style.setProperty('--z',zoomU);}
function renderUni(){if(vmode!=='uni')return;const M=uniModel();
if(!M.boards.length){uniBox.innerHTML='<div class="uempty"><b>Pas encore de tableau</b>Ajoute au moins un TGBT à l\'étape 3 : le schéma unifilaire se construit à partir des tableaux, de leurs départs et des longueurs de câbles.</div>';folios=[];return}
folios=UNI.build(M);const st=uniBox.scrollTop;uniBox.innerHTML='<div class="pages">'+folios.map(f=>'<figure class="page" data-n="'+f.num+'">'+UNI.svg(f,selU)+'<figcaption>Folio '+f.num+' · '+esc(f.title)+'</figcaption></figure>').join('')+'</div>';uniBox.scrollTop=st}
function scheduleUni(){clearTimeout(uT);uT=setTimeout(renderUni,120)}
uniBox.addEventListener('click',e=>{const h=e.target.closest('.hit');if(!h)return;selU=h.dataset.ref;step='uni';renderPane();renderUni()});
function goFolio(n){const el=uniBox.querySelector('.page[data-n="'+n+'"]');if(el)uniBox.scrollTop=el.offsetTop-8}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.view;if(v==='uni')step='uni';else if(step==='uni')step='liai';setView(v);renderPane()}));

/* ---------------- panneau ---------------- */
const STEPS=[['guide','Guide'],['plan','1. Plan'],['mach','2. Récepteurs'],['tab','3. Tableaux'],['chem','4. Chemins'],['liai','5. Liaisons'],['calc','6. Calculs'],['uni','7. Unifilaire']];
let lastCalc=null;
function done(id){if(id==='plan')return !!P.plan;if(id==='mach')return P.machines.length>0&&P.machines.every(placed);
if(id==='tab')return P.boards.some(b=>b.kind==='tgbt'&&placed(b))&&P.machines.length>0&&P.machines.every(m=>m.board)&&P.boards.every(placed);
if(id==='chem')return P.trays.length>0;if(id==='liai')return links.length>0&&!links.some(l=>l.est||l.off);if(id==='calc')return !!(lastCalc&&lastCalc.tr&&!lastCalc.alerts.some(a=>a.lvl==='err'))&&done('liai');if(id==='uni')return !!P.doc.exported;return false}
function renderSteps(){const S=STEPS;$('steps').innerHTML=S.map(s=>'<button role="tab" aria-selected="'+(s[0]===step)+'" data-s="'+s[0]+'">'+(s[0]==='guide'&&!P.demo?'Avancement':s[1])+(done(s[0])?' <span class="ok">✓</span>':'')+'</button>').join('');
const c=$('steps').querySelector('[aria-selected=true]');if(c){const Sx=$('steps');Sx.scrollLeft=Math.max(0,c.offsetLeft-(Sx.clientWidth-c.offsetWidth)/2)}}
$('steps').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;step=b.dataset.s;if(step==='uni'&&vmode!=='uni')setView('uni');else if(step!=='uni'&&step!=='guide'&&step!=='calc'&&vmode==='uni')setView('plan');renderPane()});
const opt=(v,t,c)=>'<option value="'+esc(v)+'"'+(String(v)===String(c)?' selected':'')+'>'+esc(t)+'</option>';
const boardOpts=(cur)=>opt('','— sans tableau —',cur||'')+P.boards.filter(b=>b.kind!=='tr').sort((a,c)=>KORD[a.kind]-KORD[c.kind]).map(b=>opt(b.id,b.name+' (='+b.code+')',cur)).join('');
const H3=t=>'<h3 style="font-size:16px;margin:16px 0 4px">'+t+'</h3>';
function paneGuide(){return (P.demo?paneDemo():'<h2>Avancement du projet</h2><p class="muted">La liste de ce qui est fait et de ce qui reste, dans l\'ordre de l\'étude. Chaque ligne ouvre l\'étape concernée.</p><div class="msg" id="msg"></div>')+paneProgress()}
function paneDemo(){const h3=P.machines.find(m=>m.id==='H03'),lh3=h3&&linkOf('m','H03'),tot=links.reduce((a,l)=>a+l.tot,0);
const ex=[
['Le plan','Le plan de masse vient d\'un fichier DXF dessiné en mètres : 5 bâtiments, un parking, la voirie. À l\'étape 1, tu peux masquer des calques. Mesure la longueur de l\'atelier avec l\'outil Mesurer : tu dois trouver 70 m. Le bouton 3D, au-dessus du plan, montre l\'usine en volume : clique un récepteur ou un tableau, le chemin de l\'énergie s\'allume depuis le transformateur.',!!G.measured,'<button class="btn" data-a="gMeasure">Mesurer</button> <button class="btn" data-a="g3d">Voir en 3D</button>'],
['L\'architecture du site','Poste TR → TGBT → 4 tableaux divisionnaires (TD), un par bâtiment. Sous les TD : 2 tableaux terminaux (TT) pour l\'éclairage et les prises, et 2 armoires machine (AM) qui alimentent chacune les moteurs d\'une machine. Le tour CN et le pont roulant arrivent avec leur propre armoire : un seul départ depuis le TD.',null,'<button class="btn" data-a="gStep" data-s="tab">Voir les tableaux</button>'],
['Exercice 1 : un récepteur sans tableau','La banderoleuse H03, nouvelle machine du hangar, est en orange : elle n\'a pas de tableau. Affecte-la au TT Hangar ou au TD Hangar (étape 3, liste d\'affectation en bas).',!!(h3&&h3.board),'<button class="btn" data-a="gShow" data-id="H03">Montre-moi H03</button>'],
['Exercice 2 : un câble hors chemin','Une fois affectée, sa liaison passe à travers le hangar sur environ 20 m sans chemin de câbles (tracé orange en pointillés, repère « ! »). Trace un chemin depuis celui du hangar jusqu\'à elle : le piquage devient court.',!!(lh3&&!lh3.off),'<button class="btn" data-a="gTray">Tracer un chemin</button>'],
['Exercice 3 : déplacer un tableau','Le TD Bureaux est à plus de 100 m du TGBT. Glisse le TGBT ou un TD sur le plan, et regarde le total de câbles changer à l\'étape 5.',!!G.movedBoard,'<button class="btn" data-a="gStep" data-s="liai">Voir les liaisons</button>'],
['Exercice 4 : le dimensionnement','Ouvre l\'étape 6 Calculs et clique la liaison du TD Bureaux (=TGBT -Q2, 126 m). Lis le détail : la section vient de la chute de tension, pas de l\'échauffement. Impose 4 mm² : un point à corriger apparaît. Remets « automatique ».',!!G.overTried,'<button class="btn" data-a="gCalc">Ouvrir les calculs</button>'],
['Le schéma unifilaire','L\'unifilaire se construit tout seul : page de garde, synoptique, puis un folio par tableau. Clique un départ pour le déplacer ou changer son tableau. Exporte le PDF pour le dossier et les DXF pour Eplan.',!!G.uni,'<button class="btn pri" data-a="gUni">Ouvrir l\'unifilaire</button>']];
return '<h2>Prise en main avec l\'exemple</h2><p class="muted">Une usine de mécanique : 38 récepteurs, 10 tableaux, 13 chemins de câbles, du plan jusqu\'au dossier calculé. Suis les étapes dans l\'ordre ; une coche verte apparaît quand un exercice est réussi.</p><div class="msg" id="msg"></div>'
+ex.map((e,i)=>'<div class="gcard'+(e[2]?' done':'')+'"><div class="gh"><span class="gn">'+(e[2]?'✓':i+1)+'</span><b>'+e[0]+'</b></div><p>'+e[1]+'</p><div class="row">'+e[3]+'</div></div>').join('')
+'<div class="gcard"><div class="gh"><span class="gn">★</span><b>À retenir</b></div><ul><li>Longueur d\'un câble = parcours sur les chemins + une descente à chaque bout + une réserve.</li><li>Une machine livrée avec son armoire = un seul départ. Une armoire que tu conçois = un tableau avec ses moteurs.</li><li>Un tableau terminal regroupe les petits circuits : éclairage, prises (avec différentiel 30 mA).</li><li>Un câble qui sort longtemps du chemin de câbles (« ! ») n\'est pas réaliste : ajoute un chemin.</li><li>La section retenue est la plus forte de trois exigences : l\'échauffement (Iz), la chute de tension et la longueur maximale (Id ≥ Im).</li></ul></div>'}
function pane0(){let h='<h2>Le plan</h2><p class="muted">Plan de masse et implantation : DXF exporté d\'AutoCAD, PDF ou image (PNG, JPG).</p><div class="row"><button class="btn pri" data-a="impPlan">Importer un plan…</button></div><p class="muted">Tu as un fichier .dwg ? Dans AutoCAD, fais « Enregistrer sous » et choisis le type DXF.</p><div class="msg" id="msg"></div>';
if(P.plan){const w=(P.plan.bbox[2]-P.plan.bbox[0])*P.scale,hh=(P.plan.bbox[3]-P.plan.bbox[1])*P.scale;
h+='<div class="kpi"><div><small>Emprise du plan</small><b>'+fm(w)+' × '+fm(hh)+'</b></div><div><small>Échelle</small><b>'+(P.calib?'calibrée':'à vérifier')+'</b></div></div>';
if(P.plan.kind==='dxf')h+='<div class="f"><label for="pU">Unité du dessin</label><select id="pU" data-a="unit">'+[[1,'mètre'],[0.01,'centimètre'],[0.001,'millimètre'],[0.0254,'pouce']].map(u=>opt(u[0],u[1],P.scale)).join('')+(![1,0.01,0.001,0.0254].includes(P.scale)?opt(P.scale,'calibrée ('+nf(P.scale,5)+' m/unité)',P.scale):'')+'</select></div>';
h+=H3('Calibrer l\'échelle')+'<p class="muted">Clique sur les deux extrémités d\'une cote connue (un bâtiment, une trame), puis saisis sa longueur réelle.</p>';
if(calib&&calib.length===2)h+='<div class="f"><label for="cDist">Distance réelle (m)</label><input id="cDist" type="number" inputmode="decimal" min="0" step="0.01" placeholder="ex. 70"></div><div class="row"><button class="btn pri" data-a="calibOk">Valider l\'échelle</button><button class="btn" data-a="calibCancel">Annuler</button></div>';
else h+='<div class="row"><button class="btn" data-a="calib">Calibrer avec une cote</button></div>';
if(P.plan.layers.length){h+=H3('Calques')+P.plan.layers.map((l,i)=>'<label class="lay"><input type="checkbox" data-a="layer" data-i="'+i+'"'+(l.on?' checked':'')+'><i style="background:'+l.col+'"></i>'+esc(l.name)+'</label>').join('')}}
return h}
function pane1(){let h='<h2>Les récepteurs</h2><div class="row"><button class="btn pri" data-a="impXls">Importer un listing Excel…</button><button class="btn" data-a="tpl">Modèle Excel</button><button class="btn" data-a="addM">+ Récepteur</button></div><div class="msg" id="msg"></div>';
if(imp){h+=H3('Correspondance des colonnes')+'<p class="muted">Vérifie à quelle colonne de ton fichier correspond chaque information. '+imp.data.length+' lignes trouvées.</p>';
if(imp.wb.SheetNames.length>1)h+='<div class="f"><label for="iSh">Feuille</label><select id="iSh" data-a="sheet">'+imp.wb.SheetNames.map(n=>opt(n,n,imp.sheet)).join('')+'</select></div>';
h+=FIELDS.map(f=>'<div class="f"><label for="map-'+f[0]+'">'+f[1]+(f[2]?' *':'')+'</label><select id="map-'+f[0]+'" data-a="map" data-f="'+f[0]+'">'+opt('','— absent —',imp.map[f[0]]??'')+imp.headers.map((c,i)=>opt(i,c||('colonne '+(i+1)),imp.map[f[0]]??'')).join('')+'</select></div>').join('');
h+='<div class="f"><label for="iU">Puissance exprimée en</label><select id="iU" data-a="punit">'+opt('kW','kW',imp.unit)+opt('W','W',imp.unit)+'</select></div>';
const ok=imp.map.id!=null&&imp.map.P!=null;h+='<div class="row"><button class="btn pri" data-a="doImp"'+(ok?'':' disabled')+'>Importer les récepteurs</button><button class="btn" data-a="cancelImp">Annuler</button></div>'+(ok?'':'<p class="muted">Le repère et la puissance sont obligatoires.</p>');return h}
const n=P.machines.length,np=P.machines.filter(placed).length,Pt=P.machines.reduce((a,m)=>a+pabs(m),0);
if(n){h+='<div class="kpi"><div><small>Récepteurs placés</small><b>'+np+' / '+n+'</b></div><div><small>Puissance absorbée totale</small><b>'+nf(Pt,1)+NB+'kW</b></div></div>';
if(np<n)h+='<div class="row"><button class="btn pri" data-a="placeAll">Placer les '+(n-np)+' récepteurs restants</button></div>';
const m=sel&&sel.kind==='m'?P.machines.find(x=>x.id===sel.id):null;
if(m){h+='<div class="box" style="margin:10px 0"><h3 style="font-size:16px">Récepteur '+esc(m.id)+'</h3>'+[['name','Désignation','text'],['zone','Zone','text'],['P','Puissance nominale (kW)','number'],['cos','cos φ','number'],['eta','Rendement','number'],['ku','ku','number']].map(f=>'<div class="f"><label for="e-'+f[0]+'">'+f[1]+'</label><input id="e-'+f[0]+'" type="'+f[2]+'" step="any" data-a="edit" data-f="'+f[0]+'" value="'+esc(m[f[0]])+'"></div>').join('')
+'<div class="f"><label for="e-ph">Réseau</label><select id="e-ph" data-a="edit" data-f="ph">'+opt('tri','Triphasé 400 V',m.ph)+opt('mono','Monophasé 230 V',m.ph)+'</select></div><div class="f"><label for="e-type">Type</label><select id="e-type" data-a="edit" data-f="type">'+TYPES.map(o=>opt(o[0],o[1],m.type)).join('')+'</select></div><div class="f"><label for="e-dem">Démarrage</label><select id="e-dem" data-a="edit" data-f="dem">'+[['direct','Direct'],['yd','Étoile-triangle'],['variateur','Variateur'],['—','—']].map(o=>opt(o[0],o[1],m.dem)).join('')+'</select></div><div class="f"><label for="e-board">Tableau</label><select id="e-board" data-a="edit" data-f="board">'+boardOpts(m.board)+'</select></div><div class="row"><button class="btn" data-a="placeOne" data-id="'+esc(m.id)+'">'+(placed(m)?'Replacer':'Placer')+' sur le plan</button><button class="btn" data-a="del">Supprimer</button></div></div>'}
const T=Object.fromEntries(TYPES);h+='<table class="lst"><thead><tr><th>Repère</th><th>Désignation</th><th>kW</th><th>Tableau</th></tr></thead><tbody>'+P.machines.map((m,i)=>{const b=bById(m.board);return '<tr data-i="'+i+'" data-a="selM"'+(sel&&sel.kind==='m'&&sel.id===m.id?' class="sel"':'')+'><td><b>'+esc(m.id)+'</b></td><td>'+esc(m.name)+'<br><span class="muted">'+esc(T[m.type]||'')+(m.ph==='mono'?' · mono':'')+'</span></td><td class="n">'+nf(m.P,m.P<10?2:1)+'</td><td>'+(b?'<span class="tag">='+esc(b.code)+'</span>':'<span class="tag warn">aucun</span>')+(placed(m)?'':' <span class="tag warn">à placer</span>')+'</td></tr>'}).join('')+'</tbody></table>'}
else h+='<p class="muted">Importe le listing du client, ou télécharge le modèle Excel pour le remplir. Si le plan DXF contient les repères (M01, M02…), les récepteurs se placent tout seuls. La colonne « Tableau / armoire » rattache chaque récepteur à son tableau.</p>';
return h}
function pane2(){let h='<h2>Poste et tableaux</h2><p class="muted">De l\'amont vers l\'aval : poste, TGBT, tableaux divisionnaires (TD), tableaux terminaux (TT) et armoires machine (AM).</p><div class="row">'+(P.boards.some(b=>b.kind==='tr')?'':'<button class="btn" data-a="addB" data-k="tr">+ Poste</button>')+(P.boards.some(b=>b.kind==='tgbt')?'':'<button class="btn" data-a="addB" data-k="tgbt">+ TGBT</button>')+'<button class="btn" data-a="addB" data-k="td">+ TD</button><button class="btn" data-a="addB" data-k="tt">+ TT</button><button class="btn" data-a="addB" data-k="am">+ Armoire machine</button></div><div class="msg" id="msg"></div>';
const order=[];const seen=new Set();const vis=(b,d)=>{if(seen.has(b.id))return;seen.add(b.id);order.push([b,d]);P.boards.filter(x=>x.parent===b.id).sort((a,c)=>KORD[a.kind]-KORD[c.kind]).forEach(x=>vis(x,d+1))};
P.boards.filter(b=>!b.parent||!bById(b.parent)).sort((a,c)=>KORD[a.kind]-KORD[c.kind]).forEach(b=>vis(b,0));P.boards.forEach(b=>vis(b,0));
h+=order.map(([b,d])=>{const on=sel&&sel.kind==='b'&&sel.id===b.id,nr=P.machines.filter(m=>m.board===b.id).length;return '<div class="bcard'+(on?' sel':'')+'" style="margin-left:'+Math.min(d,4)*12+'px;border-left-color:'+KCOL[b.kind]+'"><div class="brow"><input type="text" data-a="bname" data-id="'+b.id+'" value="'+esc(b.name)+'" aria-label="Nom du tableau"><input type="text" class="code" data-a="bcode" data-id="'+b.id+'" value="'+esc(b.code)+'" aria-label="Repère du tableau" title="Repère (fonction =)"></div><div class="brow"><span class="tag">'+KIND[b.kind]+(nr?' · '+nr+' réc.':'')+'</span>'+(b.kind==='tr'?'<span class="muted">réseau HTA</span>':'<label class="sr" for="bp-'+b.id+'">Alimenté par</label><select id="bp-'+b.id+'" data-a="bpar" data-id="'+b.id+'" aria-label="Alimenté par">'+opt('','— amont ? —',b.parent||'')+parentChoices(b).map(x=>opt(x.id,'← '+x.name,b.parent)).join('')+'</select>')+'<button class="btn sm" data-a="placeB" data-id="'+b.id+'">'+(placed(b)?'Replacer':'Placer')+'</button><button class="btn sm" data-a="delB" data-id="'+b.id+'" aria-label="Supprimer '+esc(b.name)+'">✕</button></div></div>'}).join('');
if(P.machines.length&&P.boards.some(b=>b.kind!=='tr')){const na=P.machines.filter(m=>!m.board).length;h+=H3('Affectation des récepteurs')+'<p class="muted">'+(na?na+' récepteur'+(na>1?'s':'')+' sans tableau (en orange sur le plan).':'Tous les récepteurs ont un tableau.')+'</p>'+(na?'<div class="row"><button class="btn pri" data-a="auto">Affecter les '+na+' au tableau le plus proche</button></div>':'')+'<table class="lst"><thead><tr><th>Repère</th><th>Zone</th><th>Tableau</th></tr></thead><tbody>'+P.machines.map(m=>'<tr'+(m.board?'':' class="sel"')+'><td><b>'+esc(m.id)+'</b></td><td>'+esc(m.zone)+'</td><td><select data-a="mb" data-id="'+esc(m.id)+'" aria-label="Tableau de '+esc(m.id)+'">'+boardOpts(m.board)+'</select></td></tr>').join('')+'</tbody></table>'}
return h}
function pane3(){const tl=P.trays.reduce((a,t)=>a+pathLen(t),0)*P.scale;let h='<h2>Chemins de câbles</h2><p class="muted">Trace le réseau de chemins de câbles, caniveaux et fourreaux : un clic par angle, double-clic ou Entrée pour finir. Un tracé qui touche un chemin existant s\'y raccorde. Chaque liaison suit ensuite le plus court chemin.</p><div class="row"><button class="btn pri" data-a="trayMode">'+(mode==='tray'?'Tracé en cours…':'Tracer un chemin')+'</button>'+(draft?'<button class="btn" data-a="trayEnd">Terminer ce tracé</button>':'')+'<button class="btn" data-a="eraseMode">Effacer un chemin</button></div><div class="msg" id="msg"></div>';
h+='<div class="kpi"><div><small>Longueur des chemins</small><b>'+fm(tl)+'</b></div><div><small>Tracés</small><b>'+P.trays.length+'</b></div></div>';
h+=H3('Longueur des câbles')+'<p class="muted">À la longueur mesurée sur le plan, on ajoute la descente ou la remontée à chaque extrémité, puis une réserve. Un récepteur loin de tout chemin est signalé (« piquage long »).</p>';
h+=BT.seg('drop','Descente / remontée à chaque extrémité',[[0,'0'],[1,'1 m'],[2,'2 m'],[3,'3 m'],[5,'5 m']],P.opts.drop)+BT.seg('reserve','Réserve',[[0,'0 %'],[5,'5 %'],[10,'10 %'],[15,'15 %'],[20,'20 %']],P.opts.reserve)+BT.seg('maxOff','Piquage maximal hors chemin',[[5,'5 m'],[8,'8 m'],[12,'12 m'],[20,'20 m']],P.opts.maxOff);
return h}
function pane4(){const tot=links.reduce((a,l)=>a+l.tot,0),ne=links.filter(l=>l.est).length,no=links.filter(l=>l.off).length;let h='<h2>Liaisons et longueurs</h2><div class="msg" id="msg"></div>';
if(!links.length)return h+'<p class="muted">Aucune liaison pour l\'instant : place le poste et les tableaux, indique qui alimente qui, et affecte les récepteurs à un tableau (étape 3).</p>';
h+='<div class="kpi"><div><small>Longueur totale de câbles</small><b>'+fm(tot)+'</b></div><div><small>Liaisons</small><b>'+links.length+'</b></div></div>';
if(ne)h+='<div class="msg warn">'+ne+' liaison'+(ne>1?'s':'')+' sans chemin de câbles : longueur estimée en L (pointillés). Trace ou raccorde les chemins.</div>';
if(no)h+='<div class="msg warn">'+no+' liaison'+(no>1?'s':'')+' avec un piquage de plus de '+P.opts.maxOff+' m hors chemin (orange, « ! ») : rapproche un chemin de câbles.</div>';
if(!P.calib)h+='<div class="msg warn">L\'échelle du plan n\'est pas calibrée : les longueurs ne sont pas fiables (étape 1).</div>';
h+='<div class="row"><button class="btn pri" data-a="xlsOut">Exporter en Excel</button><button class="btn" data-a="copy">Copier le tableau</button></div>';
const groups=new Map();links.forEach((l,i)=>{const k=l.from.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)});
const ordB=[...P.boards].sort((a,c)=>KORD[a.kind]-KORD[c.kind]);
h+='<table class="lst"><thead><tr><th>Vers</th><th>Plan</th><th>Total</th></tr></thead><tbody>'+ordB.filter(b=>groups.has(b.id)).map(b=>{const ids=groups.get(b.id),st=ids.reduce((a,i)=>a+links[i].tot,0);
return '<tr class="grp"><td colspan="3"><b style="color:'+KCOL[b.kind]+'">='+esc(b.code)+'</b> '+esc(b.name)+' <span class="muted">· '+ids.length+' liaison'+(ids.length>1?'s':'')+' · '+fm(st)+'</span></td></tr>'+ids.map(i=>{const l=links[i];return '<tr data-i="'+i+'" data-a="selL"'+(sel&&sel.kind==='link'&&sel.i===i?' class="sel"':'')+'><td><b>'+esc(l.kind==='m'?l.to.id:'='+l.to.code)+'</b> <span class="muted">'+esc(l.to.name||'')+'</span></td><td class="n">'+fm(l.plan)+(l.est?' <span class="tag warn">estimée</span>':'')+(l.off?' <span class="tag warn">! '+fm(l.offM)+'</span>':'')+'</td><td class="n"><b>'+fm(l.tot)+'</b></td></tr>'}).join('')}).join('')+'</tbody></table>';
h+='<div class="msg" style="margin-top:14px">Étape suivante : le schéma unifilaire (onglet 6), construit à partir de ces tableaux et de ces longueurs.</div>';return h}
function paneUni(){let h='<h2>Schéma unifilaire</h2><div class="msg" id="msg"></div>';
const M=uniModel();if(!M.boards.length)return h+'<p class="muted">Ajoute un TGBT et des tableaux (étape 3) : l\'unifilaire se construit à partir d\'eux.</p>';
h+='<p class="muted">'+(folios.length||'')+' folios A3 : page de garde et sommaire, synoptique, puis un folio par tableau. Clique un départ sur un folio pour le modifier.</p>';
h+='<div class="row"><button class="btn pri" data-a="pdf">PDF du dossier</button><button class="btn" data-a="dxf">DXF pour Eplan (.zip)</button><button class="btn" data-a="deps">Note de calcul (Excel)</button><button class="btn" data-a="caneco">Saisie Caneco BT (.zip)</button></div>';
h+='<label class="lay"><input type="checkbox" data-a="dxfFrame"'+(P.doc.dxfFrame?' checked':'')+'>Inclure le cadre et le cartouche dans les DXF</label><p class="muted">Dans Eplan, les DXF s\'importent page par page (menu Page, Importer, fichier DXF/DWG selon ta version), au format A3, en millimètres et à l\'échelle 1:1. Sans cadre, le schéma prend place dans le formulaire de page Eplan.</p>';
// départ sélectionné
if(selU){const ow=owner.get(selU);const b=M.boards.find(x=>x.id===ow);const d=b&&b.deps.find(x=>x.key===selU);
if(d){const idx=b.deps.indexOf(d),realN=b.deps.filter(x=>x.kind!=='spare').length;h+='<div class="box" style="margin:12px 0"><h3 style="font-size:16px;margin:0 0 4px">Départ ='+esc(b.code)+' '+d.tag+'</h3><p class="muted" style="margin:0 0 8px">'+(d.kind==='spare'?'Réserve équipée':d.kind==='board'?'Alimente ='+esc(d.label)+' '+esc(d.name):esc(d.label)+' · '+esc(d.name))+'</p>';
if(d.kind!=='spare')h+='<div class="row"><button class="btn sm" data-a="mv" data-d="-1"'+(idx===0?' disabled':'')+'>← Avancer</button><button class="btn sm" data-a="mv" data-d="1"'+(idx>=realN-1?' disabled':'')+'>Reculer →</button>'+(d.kind==='board'?'<button class="btn sm" data-a="goF" data-id="'+esc(d.ref)+'">Voir son folio</button>':'')+'<button class="btn sm" data-a="onPlan">Voir sur le plan</button></div>';
if(d.kind==='rec')h+='<div class="f"><label for="u-b">Alimenté par</label><select id="u-b" data-a="uRecB">'+boardOpts(P.machines.find(m=>m.id===d.ref).board)+'</select></div>';
if(d.kind==='board'){const c=bById(d.ref);h+='<div class="f"><label for="u-p">'+esc(c.name)+' alimenté par</label><select id="u-p" data-a="uParent">'+parentChoices(c).map(x=>opt(x.id,x.name,c.parent)).join('')+'</select></div>'}
if(d.kind==='spare')h+='<div class="row"><button class="btn sm" data-a="spare" data-id="'+esc(ow)+'" data-d="-1">Supprimer cette réserve</button></div>';
const c=M.calc&&M.calc.deps[d.key];if(c&&!c.spare)h+='<div class="kv"><span>Protection <b>'+esc(c.dev)+'</b></span><span>'+(c.cep?'Liaison':'Câble')+' <b>'+esc(c.cable)+'</b></span><span>ΔU cumulée <b>'+nf(c.dUcum,2)+' %</b></span><span>'+(c.fuse?'Id / Ia':'Id / Im')+' <b>'+nf(c.Id,0)+' / '+(c.Im>0?nf(c.Im,0):'—')+' A</b></span></div>'+(c.status.length?'<p class="bad">À corriger : '+esc(c.status.join(', '))+'</p>':'')+'<div class="row"><button class="btn sm" data-a="selC" data-k="'+esc(d.key)+'">Détail du calcul</button><button class="btn sm" data-a="sim" data-t="fiche" data-k="'+esc(d.key)+'">Fiche complète →</button></div>';
h+='</div>'}else if(selU.startsWith('b:')){const c=bById(selU.slice(2));if(c)h+='<div class="box" style="margin:12px 0"><b>='+esc(c.code)+' '+esc(c.name)+'</b><div class="row"><button class="btn sm" data-a="goF" data-id="'+esc(c.id)+'">Voir son folio</button></div></div>'}}
h+=H3('Tableaux et folios')+'<table class="lst"><thead><tr><th>Tableau</th><th>Folio</th><th>Tête</th><th>Réserves</th></tr></thead><tbody>'+M.boards.map(b=>{const f=folios.find(x=>x.board===b.id),src=bById(b.id);return '<tr><td><b>='+esc(b.code)+'</b><br><span class="muted">'+esc(b.name)+'</span></td><td><button class="btn sm" data-a="goN" data-n="'+(f?f.num:'')+'">'+(f?f.num:'—')+'</button></td><td>'+(b.kind==='tgbt'?'<span class="muted">Disj.</span>':'<select data-a="arr" data-id="'+b.id+'" aria-label="Appareil de tête">'+opt('is','Interr.-sect.',src.arr)+opt('dj','Disjoncteur',src.arr)+'</select>')+'</td><td class="n"><button class="btn sm" data-a="spare" data-id="'+b.id+'" data-d="-1" aria-label="Une réserve de moins"'+(src.spare?'':' disabled')+'>−</button> '+(src.spare||0)+' <button class="btn sm" data-a="spare" data-id="'+b.id+'" data-d="1" aria-label="Une réserve de plus">+</button></td></tr>'}).join('')+'</tbody></table>';
h+=H3('Cartouche')+[['name','Projet',P.name],['client','Client',P.doc.client],['site','Site, adresse',P.doc.site],['societe','Établi par (société)',P.doc.societe],['auteur','Dessiné par',P.doc.auteur],['indice','Indice',P.doc.indice],['date','Date',P.doc.date]].map(f=>'<div class="f"><label for="d-'+f[0]+'">'+f[1]+'</label><input id="d-'+f[0]+'" type="text" data-a="doc" data-f="'+f[0]+'" value="'+esc(f[2]||'')+'"></div>').join('');
h+=BT.seg('regime','Régime de neutre',[['TN-S','TN-S'],['TN-C','TN-C'],['TT','TT'],['IT','IT']],P.opts.regime)+'<p class="muted">Les hypothèses de calcul (transformateur, pose, température…) se règlent à l\'étape 6.</p>';
return h}
function paneProgress(){const C=lastCalc,errs=C?C.alerts.filter(a=>a.lvl==='err').length:null,bs=P.boards;
const L=[['Plan importé',!!P.plan,'plan'],['Échelle du plan calibrée',!!P.plan&&P.calib,'plan'],['Listing des récepteurs importé',P.machines.length>0,'mach'],['Tous les récepteurs placés sur le plan',P.machines.length>0&&P.machines.every(placed),'mach'],
['Poste et TGBT placés',bs.some(b=>b.kind==='tr'&&placed(b))&&bs.some(b=>b.kind==='tgbt'&&placed(b)),'tab'],['Tous les tableaux placés et raccordés à leur amont',bs.length>1&&bs.every(b=>placed(b)&&(b.kind==='tr'||(b.parent&&bById(b.parent)))),'tab'],
['Chaque récepteur a son tableau',P.machines.length>0&&P.machines.every(m=>m.board),'tab'],['Chemins de câbles tracés',P.trays.length>0,'chem'],['Liaisons sur chemins de câbles (ni estimées, ni piquage long)',links.length>0&&!links.some(l=>l.est||l.off),'liai'],
['Calculs sans point à corriger',errs===0,'calc'],['Cartouche rempli (société, client)',!!(P.doc.societe&&P.doc.client),'uni'],['Dossier PDF exporté',!!P.doc.exported,'uni']];
const n=L.filter(x=>x[1]).length;
return H3('Avancement : '+n+' / '+L.length)+'<div class="prog"><i style="width:'+Math.round(100*n/L.length)+'%"></i></div><ul class="chk">'+L.map(x=>'<li class="'+(x[1]?'ok':'')+'"><span>'+(x[1]?'✓':'○')+'</span><button class="lk" data-a="gStep" data-s="'+x[2]+'">'+x[0]+(x[0]==='Calculs sans point à corriger'&&errs?' ('+errs+' à corriger)':'')+'</button></li>').join('')+'</ul>'}
const SECS=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300],INS=[1,2,3,4,6,10,13,16,20,25,32,40,50,63,80,100,125,160,200,250,320,400,500,630,800,1000,1250,1600,2000,2500];
function calcDetail(C,key){if(key==='tr'){const t=C.tr,o=P.over.tr||{};return '<div class="box det"><h3>Transformateur et liaison -W0</h3><ol>'+t.lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ol>'+overSel('tr',o)+'<p class="muted" style="margin:8px 0 2px">Simuler dans les autres onglets :</p><div class="row">'+[['icc','Court-circuit','tr'],['cables','Section des câbles','tr'],['chute','Chute de tension','tr'],['bilan','Bilan du TGBT',(P.boards.find(x=>x.kind==='tgbt')||{}).id],['reactif','Énergie réactive',(P.boards.find(x=>x.kind==='tgbt')||{}).id],['harmoniques','Harmoniques',(P.boards.find(x=>x.kind==='tgbt')||{}).id]].map(t=>'<button class="btn sm" data-a="sim" data-t="'+t[0]+'" data-k="'+esc(t[2]||'')+'">'+t[1]+' →</button>').join('')+'</div></div>'}
const c=C.deps[key];if(!c||c.spare)return '';const ow=owner.get(key),b=bById(ow);const ref=key.slice(2),o=P.over[key]||{};
const nm=key[0]==='m'?(P.machines.find(m=>m.id===ref)||{}):(bById(ref)||{});
return '<div class="box det"><h3>='+esc(b?b.code:'')+' · '+esc(key[0]==='m'?ref:'='+(nm.code||''))+' '+esc(nm.name||'')+'</h3><div class="kv"><span>Protection <b>'+esc(c.dev)+'</b></span><span>'+(c.cep?'Liaison':'Câble')+' <b>'+esc(c.cable)+'</b></span><span>ΔU cumulée <b>'+nf(c.dUcum,2)+' %</b></span><span>'+(c.fuse?'Id / Ia':'Id / Im')+' <b>'+nf(c.Id,0)+' / '+(c.Im>0?nf(c.Im,0):'—')+' A</b></span></div>'+(c.status.length?'<p class="bad">À corriger : '+esc(c.status.join(', '))+'</p>':'<p class="good">Conforme aux vérifications de l\'outil.</p>')+'<ol>'+c.lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ol>'+overSel(key,o,c)+'<div class="row"><button class="btn sm" data-a="toUni">Voir sur l\'unifilaire</button></div><p class="muted" style="margin:8px 0 2px">Simuler ce départ dans les autres onglets :</p><div class="row">'+[['fiche','Fiche complète'],['cables','Section des câbles'],['chute','Chute de tension'],['icc','Court-circuit'],['selectivite','Sélectivité'],['regimes','Régimes de neutre'],['armoires','Armoire']].concat(c.In<=125&&!c.fuse?[['disjoncteur','Le disjoncteur']]:[]).concat([['bilan','Bilan de ='+(b?b.code:'')]]).map(t=>'<button class="btn sm" data-a="sim" data-t="'+t[0]+'" data-k="'+esc(t[0]==='bilan'?ow:key)+'">'+esc(t[1])+' →</button>').join('')+'</div></div>'}
const FUS_G=[2,4,6,10,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250],FUS_M=[2,4,6,8,10,12,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630];
function protSel(key,o,c){const dol=key[0]==='m'&&c&&(c.djm||c.prot==='aM'||(c.km&&!c.vfd));const def=(P.opts.prot||'dj')==='fus'?(dol?'fusibles aM':'fusibles gG'):(dol?'disjoncteur moteur':'disjoncteur');
return '<div class="f"><label for="ov-prot">Protection de ce départ</label><select id="ov-prot" data-a="ovProt" data-k="'+esc(key)+'">'+opt('','comme le projet ('+def+')',o.prot||'')+opt('dj',dol?'Disjoncteur moteur':'Disjoncteur',o.prot||'')+opt('gG','Fusibles gG'+(dol?' + contacteur + relais thermique':''),o.prot||'')+(dol?opt('aM','Fusibles aM + contacteur + relais thermique',o.prot||''):'')+'</select></div>'}
function overSel(key,o,c){const isF=c&&c.fuse,lst=isF?(c.fuse.ty==='aM'?FUS_M:FUS_G):INS;return (key==='tr'?'':protSel(key,o,c))+'<div class="f"><label for="ov-cep">Liaison</label><select id="ov-cep" data-a="ovCep" data-k="'+esc(key)+'">'+opt('','Câble',o.cep||'')+opt('conc','Canalisation préfabriquée, charge en bout',o.cep||'')+opt('rep','Canalisation préfabriquée, charges réparties',o.cep||'')+'</select></div>'+(o.cep?'':'<div class="f"><label for="ov-pose">Pose de ce câble</label><select id="ov-pose" data-a="ovPose" data-k="'+esc(key)+'">'+opt('','comme le projet ('+P.opts.pose+')',o.pose||'')+[['E','Chemin de câbles (E)'],['C','Fixé au mur (C)'],['B1','Sous conduit (B)'],['D','Enterré sous conduit (D)']].map(x=>opt(x[0],x[1],o.pose||'')).join('')+'</select></div>')+(o.cep?'':'<div class="f"><label for="ov-S">Section imposée</label><select id="ov-S" data-a="ovS" data-k="'+esc(key)+'">'+opt('','automatique',o.S||'')+SECS.map(s=>opt(s,String(s).replace('.',',')+' mm²',o.S||'')).join('')+'</select></div>')+(o.S&&!o.cep?'<div class="f"><label for="ov-n">Câbles en parallèle</label><select id="ov-n" data-a="ovN" data-k="'+esc(key)+'">'+[1,2,3,4,5,6].map(n=>opt(n,n,o.n||1)).join('')+'</select></div>':'')+(key==='tr'?'':'<div class="f"><label for="ov-In">'+(isF?'Calibre des fusibles imposé':'Calibre imposé')+'</label><select id="ov-In" data-a="ovIn" data-k="'+esc(key)+'">'+opt('','automatique',o.In||'')+lst.map(v=>opt(v,v+' A',o.In||'')).join('')+'</select></div>')}
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('details.hyp'))G.hypOpen=t.open},true);
function paneCalc(){const M=uniModel(),C=M.calc;let h='<h2>Calculs</h2><div class="msg" id="msg"></div>';
if(!C||!C.tr)return h+'<p class="muted">Ajoute un TGBT et ses tableaux (étape 3) : le bilan, les protections, les sections et les vérifications se calculent à partir d\'eux et des longueurs de câbles.</p>';
const tg=M.boards.find(b=>b.kind==='tgbt'),rt=C.boards[tg.id],errs=C.alerts.filter(a=>a.lvl==='err');
h+='<div class="kpi"><div><small>Puissance demandée au TGBT</small><b>'+nf(rt.S,0)+NB+'kVA</b></div><div><small>Transformateur</small><b>'+C.tr.Sn+NB+'kVA</b></div><div><small>Icc au TGBT</small><b>'+nf(rt.Ik||0,1)+NB+'kA</b></div><div><small>Points à corriger</small><b style="color:'+(errs.length?'var(--fault)':'var(--ok)')+'">'+errs.length+'</b></div></div>';
if(selU&&(selU==='tr'||C.deps[selU]))h+=calcDetail(C,selU);
const alw=C.alerts.filter(a=>a.lvl!=='info'),ali=C.alerts.filter(a=>a.lvl==='info');const alB=a=>'<button class="al '+a.lvl+'" data-a="selC" data-k="'+esc(a.key)+'">'+(a.lvl==='err'?'✕ ':a.lvl==='info'?'i ':'! ')+esc(a.msg)+'</button>';
h+=alw.length?H3('À vérifier')+'<div class="alerts">'+alw.map(a=>'<button class="al '+a.lvl+'" data-a="selC" data-k="'+esc(a.key)+'">'+(a.lvl==='err'?'✕ ':'! ')+esc(a.msg)+'</button>').join('')+'</div>':'<div class="msg ok">Aucun point à corriger : protections, sections, chutes de tension et courants de défaut sont cohérents avec les hypothèses.</div>';
if(ali.length)h+=H3('Sélectivité à confirmer')+'<p class="muted">Le logiciel garde chaque arrivée de tableau au moins égale au plus gros départ qu\'elle alimente. Au-delà, la sélectivité dépend des appareils choisis : vérifie ces couples dans l\'onglet Sélectivité.</p><div class="alerts">'+ali.map(alB).join('')+'</div>';
h+='<details class="hyp"'+(G.hypOpen?' open':'')+'><summary>Hypothèses de calcul</summary>'+BT.seg('scc','Réseau HTA : puissance de court-circuit',[[250,'250 MVA'],[500,'500 MVA']],P.opts.scc)
+'<div class="f"><label for="c-tr">Transformateur</label><select id="c-tr" data-a="copt" data-k="trS">'+opt('auto','Automatique (selon le bilan)',P.opts.trS)+CALC.TRL.map(v=>opt(v,v+' kVA',P.opts.trS)).join('')+'</select></div>'
+BT.seg('res','Réserve pour extensions',[[0,'0 %'],[10,'10 %'],[20,'20 %'],[30,'30 %']],P.opts.res)+'<div class="f"><label for="c-qc">Condensateurs au TGBT</label><select id="c-qc" data-a="copt" data-k="qc">'+[...new Set([0,10,20,30,40,50,60,75,100,125,150,200,250,300,400,P.opts.qc||0])].sort((a,b)=>a-b).map(v=>opt(v,v?v+' kvar':'Aucun',P.opts.qc||0)).join('')+'</select></div>'+BT.seg('T','Température ambiante',[[30,'30 °C'],[35,'35 °C'],[40,'40 °C'],[45,'45 °C']],P.opts.T)
+BT.seg('pose','Mode de pose (par défaut)',[['E','Chemin de câbles (E)'],['C','Fixé au mur (C)'],['B1','Sous conduit (B)'],['D','Enterré (D)']],P.opts.pose)+BT.seg('grp','Groupement des câbles',[['auto','D\'après les chemins'],[1,'Aucun'],[0.8,'0,8'],[0.7,'0,7']],P.opts.grp)
+BT.seg('regime','Régime de neutre',[['TN-S','TN-S'],['TN-C','TN-C'],['TT','TT'],['IT','IT']],P.opts.regime)+BT.seg('prot','Protection des départs',[['dj','Disjoncteurs'],['fus','Fusibles (gG, aM pour les moteurs)']],P.opts.prot||'dj')+(P.opts.regime==='TT'?BT.seg('ra','Résistance de la prise de terre RA',[[1,'1 Ω'],[10,'10 Ω'],[30,'30 Ω'],[100,'100 Ω']],P.opts.ra):'')
+'<div class="f"><label for="c-src">Source de secours (reprend tout le TGBT)</label><select id="c-src" data-a="copt" data-k="src">'+opt('none','Aucune',P.opts.src||'none')+opt('ge','Groupe électrogène',P.opts.src)+opt('asi','Onduleur (ASI)',P.opts.src)+'</select></div>'+(P.opts.src&&P.opts.src!=='none'?'<div class="f"><label for="c-srcS">Puissance de la source</label><select id="c-srcS" data-a="copt" data-k="srcS">'+opt(0,'choisir…',P.opts.srcS||0)+[20,30,40,60,80,100,150,200,250,300,400,500,630,800,1000,1250].map(v=>opt(v,v+' kVA',P.opts.srcS||0)).join('')+'</select></div>':'')
+'<ul class="hl">'+C.hyp.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
h+=H3('Résultats par tableau')+'<p class="muted">Clique une ligne pour voir le détail du calcul, ou imposer une section ou un calibre.</p>';
h+='<table class="lst calc"><tbody><tr class="grp" data-a="selC" data-k="tr"><td colspan="4"><b>=TR → =TGBT</b> <span class="muted">'+C.tr.Sn+' kVA · -W0 '+esc(C.tr.link.cable)+' · Q0 '+C.tr.Q0.In+' A</span></td></tr>';
M.boards.forEach(b=>{const r=C.boards[b.id];if(!r)return;h+='<tr class="grp"><td colspan="4"><b style="color:'+KCOL[b.kind]+'">='+esc(b.code)+'</b> '+esc(b.name)+' <span class="muted">· S '+nf(r.S,1)+' kVA · Icc '+nf(r.Ik||0,1)+' kA · ΔU '+nf(r.dU||0,2)+' %</span> <select data-a="ks" data-id="'+b.id+'" aria-label="ks de '+esc(b.name)+'">'+opt('auto','ks auto ('+nf(r.ksAuto?r.ks:0.7,2)+')',(bById(b.id)||{}).ks||'auto')+[0.6,0.7,0.8,0.9,1].map(v=>opt(v,'ks '+nf(v,1),(bById(b.id)||{}).ks)).join('')+'</select></td></tr>';
b.deps.forEach(d=>{if(d.kind==='spare')return;const c=C.deps[d.key];if(!c)return;const bad=c.status.filter(s=>s!=='longueur estimée');h+='<tr data-a="selC" data-k="'+esc(d.key)+'"'+(selU===d.key?' class="sel"':'')+'><td><b>'+d.tag+'</b> '+esc(d.kind==='board'?'='+d.label:d.label)+'</td><td>'+esc(c.dev.replace('Disj. ',''))+'<br><span class="muted">'+esc(c.cable)+'</span></td><td class="n">'+nf(c.dUcum,1)+' %</td><td>'+(bad.length?'<span class="tag warn">'+esc(bad.join(', '))+'</span>':'<span class="tag ok">✓</span>')+'</td></tr>'})});
h+='</tbody></table><div class="row" style="margin-top:12px"><button class="btn pri" data-a="deps">Note de calcul (Excel)</button><button class="btn" data-a="gUni">Voir l\'unifilaire</button></div>';
return h}
const PANES={guide:paneGuide,plan:pane0,mach:pane1,tab:pane2,chem:pane3,liai:pane4,calc:paneCalc,uni:paneUni};
function renderPane(){lastCalc=uniModel().calc;renderSteps();$('pane').innerHTML=PANES[step]();if(note){const el=$('msg');if(el){el.textContent=note;el.className='msg '+noteK}}}
const pane=$('pane');
function moveDep(dir){const ow=owner.get(selU),b=bById(ow);if(!b)return;const keys=depKeys(b).filter(k=>k[0]!=='s'),i=keys.indexOf(selU),j=i+dir;if(i<0||j<0||j>=keys.length)return;[keys[i],keys[j]]=[keys[j],keys[i]];b.order=keys;changed()}
pane.addEventListener('click',e=>{const sb=e.target.closest('.seg button[data-k]');if(sb){const k=sb.dataset.k,v=sb.dataset.v;P.opts[k]=isNaN(+v)?v:+v;changed();return}const t=e.target.closest('[data-a]');if(!t||t.tagName==='SELECT'||t.tagName==='INPUT')return;const a=t.dataset.a;
if(a==='impPlan')$('fPlan').click();else if(a==='impXls')$('fXls').click();
else if(a==='tpl')getTemplate();
else if(a==='addM'){snap();let k=P.machines.length+1,id;do{id='M'+String(k).padStart(2,'0');k++}while(P.machines.some(m=>m.id===id));P.machines.push({id,name:'Nouveau récepteur',zone:'',P:5,U:400,ph:'tri',cos:0.85,eta:0.9,ku:0.75,type:'moteur',dem:'direct',x:null,y:null,board:null});sel={kind:'m',id};changed();startPlace('m',id)}
else if(a==='calib'){setView('plan');setMode('calib');calib=[];renderDyn()}
else if(a==='calibCancel'){calib=null;setMode('pan');renderPane()}
else if(a==='calibOk'){const v=num($('cDist').value);if(!v||!calib||calib.length<2){say('Saisis une distance en mètres.','warn');return}P.scale=v/D(calib[0],calib[1]);P.calib=true;calib=null;setMode('pan');changed();say('Échelle calibrée : 1 unité du plan = '+nf(P.scale,5)+' m.','ok')}
else if(a==='doImp'){try{applyImport(rowsToMachines(imp))}catch(err){say('Import impossible : '+err.message,'warn')}}
else if(a==='cancelImp'){imp=null;renderPane()}
else if(a==='placeAll'){const nx=P.machines.find(m=>!placed(m));if(nx)startPlace('m',nx.id);renderPane()}
else if(a==='placeOne')startPlace('m',t.dataset.id);
else if(a==='del')delSel();
else if(a==='selM'){const m=P.machines[+t.dataset.i];sel={kind:'m',id:m.id};center(m);renderPane();renderDyn()}
else if(a==='addB')addBoard(t.dataset.k);
else if(a==='placeB')startPlace('b',t.dataset.id);
else if(a==='delB'){sel={kind:'b',id:t.dataset.id};delSel()}
else if(a==='auto')autoAssign();
else if(a==='trayMode'){setView('plan');setMode('tray');renderPane()}
else if(a==='trayEnd'){finishTray();renderPane()}
else if(a==='eraseMode'){setView('plan');setMode('erase')}
else if(a==='selL'){sel={kind:'link',i:+t.dataset.i};renderPane();renderDyn()}
else if(a==='xlsOut')exportXls();
else if(a==='copy')copyTable();
else if(a==='gMeasure'){setView('plan');setMode('measure');fit()}
else if(a==='g3d'){setView('3d')}
else if(a==='gStep'){step=t.dataset.s;if(vmode!=='plan')setView('plan');renderPane()}
else if(a==='gShow'){const m=P.machines.find(x=>x.id===t.dataset.id);if(m){sel={kind:'m',id:m.id};center(m);step='tab';renderPane();renderDyn()}}
else if(a==='gTray'){const m=P.machines.find(x=>x.id==='H03');if(m)center(m);setMode('tray');step='chem';renderPane()}
else if(a==='gCalc'){step='calc';const tb=P.boards.find(b=>b.code==='TDB');selU=tb?'b:'+tb.id:null;renderPane()}
else if(a==='gUni'){step='uni';setView('uni');renderPane()}
else if(a==='pdf')exportPDF();else if(a==='dxf')exportDXF();else if(a==='deps')exportDeps();else if(a==='caneco')exportCaneco();
else if(a==='mv')moveDep(+t.dataset.d);
else if(a==='goF'){const f=folios.find(x=>x.board===t.dataset.id);if(f)goFolio(f.num)}
else if(a==='goN'){if(t.dataset.n)goFolio(t.dataset.n)}
else if(a==='onPlan'){const ref=selU.slice(2),o=selU[0]==='m'?P.machines.find(m=>m.id===ref):bById(ref);if(o){sel={kind:selU[0]==='m'?'m':'b',id:ref};setView('plan');center(o);step=sel.kind==='m'?'mach':'tab';renderPane()}}
else if(a==='selC'){selU=t.dataset.k;step='calc';renderPane();if(vmode==='uni')renderUni();const det=pane.querySelector('.det');if(det)det.scrollIntoView({block:'nearest'})}
else if(a==='sim'){const tb=t.dataset.t,k=t.dataset.k;try{localStorage.setItem('atelierbt-pm-'+tb,'projet');localStorage.setItem('atelierbt-ps-'+tb,k)}catch(x){}publish(true);window.parent.postMessage({go:tb,pick:k},'*')}
else if(a==='toUni'){step='uni';setView('uni');renderPane();const k=selU&&owner.get(selU);const f=k&&folios.find(x=>x.board===k);if(f)goFolio(f.num)}
else if(a==='spare'){const b=bById(t.dataset.id);if(b){b.spare=Math.max(0,(b.spare||0)+(+t.dataset.d));if(selU&&selU.startsWith('s:'))selU=null;changed()}}});
pane.addEventListener('change',e=>{const t=e.target,a=t.dataset.a;if(!a)return;
if(a==='unit'){P.scale=+t.value;P.calib=true;changed()}
else if(a==='layer'){P.plan.layers[+t.dataset.i].on=t.checked;renderPlan();save()}
else if(a==='map'){imp.map[t.dataset.f]=t.value===''?null:+t.value;renderPane()}
else if(a==='punit'){imp.unit=t.value}
else if(a==='sheet'){imp=prepSheet(imp.wb,t.value);renderPane()}
else if(a==='edit'){const m=P.machines.find(x=>sel&&x.id===sel.id);if(!m)return;const f=t.dataset.f;m[f]=t.type==='number'?(num(t.value)??m[f]):t.value||(f==='board'?null:t.value);if(f==='ph')m.U=m.ph==='tri'?400:230;changed(true)}
else if(a==='bpar'){const b=bById(t.dataset.id);if(b){snap();b.parent=t.value||null;changed()}}
else if(a==='mb'){const m=P.machines.find(x=>x.id===t.dataset.id);if(m){snap();m.board=t.value||null;changed()}}
else if(a==='bname'){const b=bById(t.dataset.id);if(b){b.name=t.value.trim()||b.name;changed(true)}}
else if(a==='bcode'){const b=bById(t.dataset.id);if(b){const v=t.value.trim().replace(/^=/,'').toUpperCase().replace(/[^A-Z0-9_.]/g,'');if(v&&!P.boards.some(x=>x!==b&&x.code===v))b.code=v;else{t.value=b.code;say('Ce repère est vide ou déjà utilisé.','warn')}changed(true)}}
else if(a==='uRecB'){const m=P.machines.find(x=>x.id===selU.slice(2));if(m){snap();m.board=t.value||null;changed()}}
else if(a==='uParent'){const c=bById(selU.slice(2));if(c){snap();c.parent=t.value||null;changed()}}
else if(a==='arr'){const b=bById(t.dataset.id);if(b){b.arr=t.value;changed(true)}}
else if(a==='doc'){const f=t.dataset.f;if(f==='name'){P.name=t.value;$('pname').value=P.name}else P.doc[f]=t.value;changed(true)}
else if(a==='dxfFrame'){P.doc.dxfFrame=t.checked;save()}
else if(a==='copt'){const v=t.value;P.opts[t.dataset.k]=isNaN(+v)?v:+v;changed()}
else if(a==='ks'){const b=bById(t.dataset.id);if(b){b.ks=t.value==='auto'?'auto':+t.value;changed()}}
else if(a==='ovS'||a==='ovN'||a==='ovIn'||a==='ovPose'||a==='ovCep'||a==='ovProt'){const k=t.dataset.k,o=P.over[k]=P.over[k]||{};const v=t.value?+t.value:null;if(a==='ovProt'){if(t.value)o.prot=t.value;else delete o.prot;delete o.In}else if(a==='ovCep'){if(t.value){o.cep=t.value;delete o.S;delete o.n}else delete o.cep}else if(a==='ovPose'){if(t.value)o.pose=t.value;else delete o.pose}else if(a==='ovS'){o.S=v;if(!v)delete o.n;else G.overTried=true}else if(a==='ovN')o.n=v||1;else o.In=v;if(!o.S)delete o.S;if(!o.In)delete o.In;if(!o.S&&!o.In&&!o.pose&&!o.cep&&!o.prot)delete P.over[k];changed()}});
$('fPlan').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f){step='plan';renderPane();loadPlanFile(f)}});
async function csvText(f){const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(x){return new TextDecoder('windows-1252').decode(b)}}
$('fXls').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{imp=/\.(csv|txt)$/i.test(f.name)?readXls(await csvText(f),true):readXls(await f.arrayBuffer());step='mach';say('Fichier lu : vérifie la correspondance des colonnes, puis importe.','');renderPane()}catch(err){say('Lecture impossible : '+err.message,'warn');renderPane()}});

/* ---------------- enregistrement et exports ---------------- */
let rq=0;const waits={};
window.addEventListener('message',e=>{const d=e.data;if(d&&d.saveResult&&waits[d.saveResult.id]){waits[d.saveResult.id](d.saveResult);delete waits[d.saveResult.id]}});
function saveFile(filename,data){return new Promise(res=>{const id=++rq;waits[id]=res;try{window.parent.postMessage({save:{id,filename,data}},'*')}catch(e){res({saved:false})}setTimeout(()=>{if(waits[id]){delete waits[id];res({saved:false,error:'timeout'})}},120000)})}
const slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'projet';
const why=r=>r.error==='declined'?' (refusé).':r.error==='host_unavailable'?' : ouvre l\'Atelier dans un navigateur ou sur ordinateur pour enregistrer.':'.';
async function done2(r,ok,ko){say(r.saved?ok:ko+why(r),r.saved?'ok':'warn')}
async function getTemplate(){try{const b64=(await (await fetch('../modele/modele-machines.b64.txt')).text()).trim(),bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);done2(await saveFile('modele-machines.xlsx',u.buffer),'Modèle Excel enregistré.','Le téléchargement n\'a pas abouti')}catch(e){say('Modèle indisponible.','warn')}}
async function exportXls(){const rows=[['De','Vers','Désignation','Longueur sur plan (m)','Descentes (m)','Réserve (%)','Longueur totale (m)','Estimée','Piquage hors chemin (m)']].concat(links.map(l=>['='+l.from.code,l.kind==='m'?l.to.id:'='+l.to.code,l.to.name||'',Math.round(l.plan*10)/10,2*P.opts.drop,P.opts.reserve,Math.round(l.tot*10)/10,l.est?'oui':'non',Math.round((l.offM||0)*10)/10]));
const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=[{wch:10},{wch:10},{wch:32},{wch:12},{wch:10},{wch:10},{wch:12},{wch:8},{wch:12}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Liaisons');
done2(await saveFile(slug(P.name)+'-liaisons.xlsx',XLSX.write(wb,{type:'array',bookType:'xlsx'})),'Export Excel enregistré.','L\'export n\'a pas abouti')}
async function copyTable(){const tsv=[['De','Vers','Désignation','Plan (m)','Total (m)']].concat(links.map(l=>['='+l.from.code,l.kind==='m'?l.to.id:'='+l.to.code,l.to.name||'',nf(l.plan,1),nf(l.tot,1)])).map(r=>r.join('\t')).join('\n');
try{await navigator.clipboard.writeText(tsv);say('Tableau copié : colle-le dans Excel.','ok')}catch(e){say('Copie refusée par le navigateur.','warn')}}
let FONTS=null;
async function b64of(u){const b=new Uint8Array(await (await fetch(u)).arrayBuffer());let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
function ensureFolios(){if(!folios.length){const M=uniModel();if(M.boards.length)folios=UNI.build(M)}return folios.length}
async function exportPDF(){if(!ensureFolios()){say('Ajoute d\'abord un TGBT.','warn');return}say('Création du PDF…');try{if(!FONTS)FONTS={r:await b64of('../fonts/dejavu-condensed.ttf'),b:await b64of('../fonts/dejavu-condensed-Bold.ttf')};
const buf=UNI.pdf(folios,FONTS,uniModel().meta);const r=await saveFile(slug(P.name)+'-unifilaire.pdf',buf);if(r.saved){P.doc.exported=today();save()}done2(r,'PDF du dossier enregistré ('+folios.length+' folios).','Le PDF n\'a pas été enregistré')}catch(e){say('PDF impossible : '+(e.message||e),'warn')}}
async function exportDXF(){if(!ensureFolios()){say('Ajoute d\'abord un TGBT.','warn');return}
const files=folios.filter(f=>f.kind==='syno'||f.kind==='board'||f.kind==='arm'||f.kind==='terre'||f.kind==='pu'||f.kind==='pi').map(f=>({name:'F'+String(f.num).padStart(2,'0')+'_'+(f.kind==='syno'?'synoptique':slug(f.title))+'.dxf',data:UNI.dxf(f,P.doc.dxfFrame)}));
folios.filter(f=>f.kind==='arm'&&f.real).forEach(f=>files.push({name:'echelle-1-1/implantation_'+slug(f.real.code)+'_1-1_mm.dxf',data:UNI.dxf(f.real,false)}));folios.filter(f=>f.kind==='pi'&&f.real).forEach(f=>files.push({name:'echelle-1-1/poste_plan_et_coupe_1-1_mm.dxf',data:UNI.dxf(f.real,false)}));
files.push({name:'LISEZMOI.txt',data:'Folios DXF de l\'unifilaire : '+P.name+'\r\nUnités : millimètre, format A3 paysage (420 x 297), échelle 1:1.\r\nCalques : SCHEMA, SYMBOLES, BARRES, TEXTES, TABLEAU'+(P.doc.dxfFrame?', CADRE, CARTOUCHE':'')+'.\r\nEplan : importe chaque fichier sur une page de schéma (Page > Importer > Fichier DXF/DWG selon la version), échelle 1:1.\r\nLes éléments importés sont du graphisme : remplace-les par tes macros pour obtenir des appareils intelligents.\r\n\r\nPlans d\'implantation (folios « implantation ») : face avant porte ouverte et façade, à l\'échelle indiquée sur le folio. Calques ARMOIRE, APPAREILS, TERRE, COTES, TEXTES.\r\nDossier echelle-1-1 : la face avant de chaque tableau en vraie grandeur (1 unité = 1 mm), à importer avec une échelle 1:10 sur une page de plan de disposition, ou comme gabarit de perçage de la plaque.\r\nDimensions des appareils indicatives : vérifie-les sur le catalogue du constructeur retenu.\r\n'});
done2(await saveFile(slug(P.name)+'-unifilaire-dxf.zip',UNI.zip(files)),(files.filter(f=>!f.name.startsWith('echelle')).length-1)+' folios DXF et '+files.filter(f=>f.name.startsWith('echelle')).length+' plans d\'implantation à l\'échelle 1:1 enregistrés (fichier .zip).','Le fichier DXF n\'a pas été enregistré')}
async function exportDeps(){const M=uniModel();if(!M.boards.length){say('Ajoute d\'abord un TGBT.','warn');return}ensureFolios();const C=M.calc,fo=id=>{const f=folios.find(x=>x.board===id);return f?f.num:''};
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,TY=Object.fromEntries(TYPES);
const rows=[['Folio','Tableau','Départ','Repère complet','Récepteur','Désignation','Type','Réseau','P nominale (kW)','Ib (A)','Protection','In / Ir (A)','Im (A)','Icc amont (kA)','PdC (kA)','DDR (mA)','Câble U1000 R2V','Sections en parallèle','Section (mm²)','Longueur (m)','k1','k2','Circuits groupés','Iz corrigé (A)','ΔU ligne (%)','ΔU cumulée (%)','Limite ΔU (%)','Id (A)','Lmax (m)','Raison de la section','Pose','S min. contrainte thermique (mm²)','ΔU au démarrage (%)','Id sur secours (A)','À corriger']];
if(C&&C.tr){const t=C.tr,l=t.link;rows.push(['','=TR','-W0','=TR-W0','=TGBT','Liaison transformateur → TGBT','Liaison','400 V tri','',r1(C.boards[M.boards[0].id].I),'Disjoncteur général',t.Q0.In,r1(l.Im),r1(t.Q0.Ik),t.Q0.pdc,'',l.cable,l.n,l.S,M.tr&&M.tr.L!=null?r1(M.tr.L):'',r2(l.k1),r2(l.g),l.group,r1(l.Iz),r2(l.dU),r2(l.dUcum),l.lim,Math.round(l.Id),Math.round(l.Lmax),l.why,l.pose||'',l.th?r2(l.th.Smin):'','','',''])}
M.boards.forEach(b=>b.deps.forEach(d=>{const c=C&&C.deps[d.key];const base=[fo(b.id),'='+b.code,d.tag,'='+b.code+d.tag,d.kind==='spare'?'Réserve':d.kind==='board'?'='+d.label:d.label,d.name||'',d.kind==='board'?'Tableau':d.kind==='spare'?'':TY[d.type]||'',d.kind==='rec'?(d.ph==='mono'?'230 V mono':'400 V tri'):d.kind==='board'?'400 V tri':'',d.kind==='spare'?'':r2(d.P)];
if(!c||c.spare){rows.push(base.concat(['','Réserve équipée']));return}
rows.push(base.concat([r1(c.Ib),c.dev,c.In,Math.round(c.Im),r1(c.Ik),c.pdc,c.ddr?(c.ddr+(c.ddrS?' S':'')):'',c.cable,c.n,c.S,d.L==null?'':r1(d.L),r2(c.k1),r2(c.g),c.group,r1(c.Iz),r2(c.dU),r2(c.dUcum),c.lim,Math.round(c.Id),Math.round(c.Lmax),c.why,c.pose||'',c.th?r2(c.th.Smin):'',c.start?r1(c.start.dUs):'',c.src?Math.round(c.src.Id):'',c.status.join(', ')]))}));
const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=[6,9,7,13,10,30,14,10,10,8,26,9,9,9,8,8,16,8,9,9,6,6,8,9,9,9,8,8,8,18,22].map(w=>({wch:w}));ws['!freeze']={xSplit:0,ySplit:1};XLSX.utils.book_append_sheet(wb,ws,'Départs');
if(C&&C.tr){const br=[['Tableau','Désignation','Alimenté par','Départs','ΣP absorbée (kW)','ΣP utilisée (kW)','ks','P (kW)','Q (kvar)','S (kVA)','cos φ','I (A)','Icc jeu de barres (kA)','ΔU arrivée (%)','Folio']];
M.boards.forEach(b=>{const r=C.boards[b.id];if(r)br.push(['='+b.code,b.name,b.parent?'='+b.parentCode:'=TR',r.n,r2(r.Pi),r2(r.Pu),r.ks,r2(r.P),r2(r.Q),r2(r.S),r2(r.cos),r1(r.I),r.Ik!=null?r1(r.Ik):'',r.dU!=null?r2(r.dU):'',fo(b.id)])});
br.push([]);br.push(['Transformateur','S demandée (kVA)',r1(C.tr.Sd),'Réserve (%)',C.res,'S nécessaire (kVA)',r1(C.tr.Sneed),'Retenu (kVA)',C.tr.Sn,'ucc (%)',C.tr.ucc,'In (A)',Math.round(C.tr.In)]);
const wb2=XLSX.utils.aoa_to_sheet(br);wb2['!cols']=[10,30,12,8,12,12,6,10,10,10,8,8,12,10,6].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,wb2,'Bilan');
const hy=[['Hypothèses de calcul']].concat(C.hyp.map(h=>[h])).concat([[],['Points à vérifier']]).concat(C.alerts.map(a=>[(a.lvl==='err'?'À corriger : ':a.lvl==='info'?'À confirmer : ':'Attention : ')+a.msg]));const w3=XLSX.utils.aoa_to_sheet(hy);w3['!cols']=[{wch:140}];XLSX.utils.book_append_sheet(wb,w3,'Hypothèses')}
done2(await saveFile(slug(P.name)+'-note-de-calcul.xlsx',XLSX.write(wb,{type:'array',bookType:'xlsx'})),'Note de calcul enregistrée (Excel).','La note de calcul n\'a pas été enregistrée')}
$('bSave').addEventListener('click',async()=>{const r=await saveFile(slug(P.name)+'.json',JSON.stringify(P));say(r.saved?'Projet enregistré.':'L\'enregistrement n\'a pas abouti'+(r.error==='declined'?' (refusé).':'. Ton projet reste sauvegardé automatiquement dans ce navigateur.'),r.saved?'ok':'warn')});
$('bOpen').addEventListener('click',()=>$('fProj').click());
$('fProj').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(!o||!Array.isArray(o.machines))throw new Error('format');P=Object.assign(blank(),o);migrate();hist.length=0;sel=null;selU=null;G={};renderPlan();fit();changed();say('Projet ouvert.','ok')}catch(err){say('Ce fichier n\'est pas un projet de l\'Atelier BT.','warn');renderPane()}});
$('bNew').addEventListener('click',()=>{if(P.machines.length||P.plan){if(!confirmNew())return}P=blank();hist.length=0;sel=null;selU=null;G={};step='plan';setView('plan');renderPlan();fit();changed();say('Nouveau projet.','')});
let armed=0;function confirmNew(){const b=$('bNew');if(Date.now()-armed<4000){b.textContent='Nouveau';return true}armed=Date.now();b.textContent='Confirmer ?';setTimeout(()=>{b.textContent='Nouveau'},4000);return false}
$('pname').addEventListener('input',e=>{P.name=e.target.value;save();if(vmode==='uni')scheduleUni()});
const IDB={db:null,async open(){if(this.db)return this.db;this.db=await new Promise(res=>{const to=setTimeout(()=>res(null),2500);try{const r=indexedDB.open('atelierbt',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{clearTimeout(to);res(r.result)};r.onerror=()=>{clearTimeout(to);res(null)}}catch(e){clearTimeout(to);res(null)}});return this.db},
async get(k){const db=await this.open();if(!db)return null;return new Promise(res=>{setTimeout(()=>res(null),2500);try{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})},
async set(k,v){const db=await this.open();if(!db)return;try{db.transaction('kv','readwrite').objectStore('kv').put(v,k)}catch(e){}}};
let st=null;function save(){clearTimeout(st);st=setTimeout(()=>IDB.set('projet',JSON.parse(JSON.stringify(P))),600)}
function changed(keepPane){computeLinks();renderDyn();if(!keepPane)renderPane();else renderSteps();$('pname').value=P.name;save();if(vmode==='uni'){if(keepPane)scheduleUni();else renderUni()}if(vmode==='3d')schedule3d();publish()}
/* ---------------- liaison avec les autres onglets ---------------- */
let pT=null,booted=false;const inbox=[];
async function exportCaneco(){const S=snapshot();if(!S.calc){say('Ajoute d\'abord un TGBT et ses départs : la saisie Caneco part du calcul.','warn');return}
const C=S.calc,byId={};S.boards.forEach(b=>{byId[b.id]=b});
const fr=(x,n)=>{let t=Number(x).toFixed(n==null?2:n);if(t.indexOf('.')>=0)t=t.replace(/0+$/,'').replace(/\.$/,'');return t},vf=t=>String(t).replace('.',',');
const order=[],seen=new Set(),walk=b=>{if(!b||seen.has(b.id))return;seen.add(b.id);order.push(b);b.deps.forEach(d=>{if(d.kind==='board')walk(byId[d.ref])})};
S.boards.filter(b=>!b.parent||!byId[b.parent]).forEach(walk);S.boards.forEach(walk);
const files=[],cos=[],rend=[],ksL=[];
order.forEach((b,i)=>{const L1=[],L2=[];
b.deps.forEach(d=>{if(d.kind==='spare')return;const r=C.deps[d.key]||{},rep=b.code+d.tag;let style,cont,conso='',prot='Disjonct. C',des,du,ku='1',cs='';
if(d.kind==='board'){const t=byId[d.ref];style='Tableau';cont='3P+N+PE';des=t?t.name:(d.name||'');du='3'}
else{const m=d.m||{},P=+m.P||0,eta=+m.eta||1,vfd=m.dem==='variateur',cab=String(r.cable||'');
cont=m.ph==='mono'?'P+N+PE':(/^5G/.test(cab)?'3P+N+PE':'3P+PE');
style=/^[ée]clairage$/.test(m.type)?'Eclairage':/^r[ée]sistif$/.test(m.type)?'Chauffage':(m.type==='moteur'&&!vfd)?'Moteur':'Divers';
conso=fr(style==='Divers'&&m.type==='moteur'?P/eta:P)+'kW';if(style==='Moteur'){prot='Disjonct. Mot';rend.push(rep+'\t'+vf(fr(eta)))}
des=(d.ref||'')+' '+(d.name||'')+(vfd?' (variateur, P absorbée)':'');du=style==='Eclairage'?'6':'8';ku=fr(m.ku==null?1:m.ku);cs=fr(m.cos==null?0.8:m.cos)}
L1.push([rep,style,cont,'1',conso,String(Math.round(Math.round((+d.L||0)*10)/10)),prot,'Prot Base','','0','Normal','',des].join('\t'));
L2.push([du,'1',fr(r.g==null?0.72:r.g),'1',ku].join('\t'));if(cs)cos.push(rep+'\t'+vf(cs))});
const ksv=(C.boards[b.id]||{}).ks;ksL.push(b.code+'\t'+b.name+'\t'+vf(fr(ksv==null?1:ksv)));
const nn=String(i+1).padStart(2,'0');files.push({name:'1-'+nn+'-'+b.code+'-circuits.txt',data:L1.join('\r\n')+'\r\n'},{name:'2-'+nn+'-'+b.code+'-coefficients.txt',data:L2.join('\r\n')+'\r\n'})});
files.push({name:'3-cos-phi.txt',data:'Circuit\tCos phi (à taper avec une virgule)\r\n'+cos.join('\r\n')+'\r\n'},{name:'4-rendements-moteurs.txt',data:'Circuit\tRendement (fiche circuit)\r\n'+rend.join('\r\n')+'\r\n'},{name:'5-coefficients-ks.txt',data:'Tableau\tDésignation\tCoefficient de foisonnement\r\n'+ksL.join('\r\n')+'\r\n'});
files.unshift({name:'LISEZMOI.txt',data:['SAISIE CANECO BT - '+P.name,'','Les départs de ton projet, prêts à coller dans le tableur de Caneco BT (Affichage > Tableur).','Ils reprennent les hypothèses de l\'Atelier : puissances, cos phi, ku, rendements, ks, longueurs.','','FICHIERS','  1-<tableau>-circuits.txt       une ligne par départ (colonnes Repère à Désignation)','  2-<tableau>-coefficients.txt   colonnes DU Max, K Temp., K Prox., K Complém., K Utilisation','  3-cos-phi.txt                  le cos phi de chaque récepteur, à taper au clavier','  4-rendements-moteurs.txt       le rendement de chaque moteur, à taper dans sa fiche','  5-coefficients-ks.txt          le coefficient de foisonnement de chaque tableau','','MÉTHODE : voir l\'onglet « Tuto Caneco BT » de l\'Atelier, leçons 7 à 12.','  - Crée la source, puis au TGBT les départs de style Tableau ; renomme chaque tableau.','  - Colle les circuits UNE ligne à la fois sur une ligne vide, puis vérifie la ligne.','  - Colle les coefficients une ligne à la fois, dans la case DU Max du circuit.','  - Tape les cos phi avec une virgule (0,95) ; saisis les rendements dans les fiches.','  - Circuits > Calcul automatique (F8) : Complet, toujours continuer le calcul.','','PIÈGES : consommation sans unité = ampères ; longueurs en mètres entiers ; ne colle pas la','colonne Type Câble ; coefficient complémentaire à 1 ; après une correction, ajuste les','intensités dans Distributions > Bilan.'].join('\r\n')+'\r\n'});
done2(await saveFile(slug(P.name)+'-saisie-caneco.zip',UNI.zip(files)),'Saisie Caneco enregistrée : '+order.length+' tableaux. Ouvre LISEZMOI.txt, puis le Tuto Caneco BT.','La saisie Caneco n\'a pas été enregistrée')}
function snapshot(){const M=uniModel(),C=M.calc,ok=!!(C&&C.tr);
const trayLen=(P.trays||[]).reduce((t,tr)=>{let l=0;for(let i=1;i<(tr||[]).length;i++)l+=Math.hypot(tr[i][0]-tr[i-1][0],tr[i][1]-tr[i-1][1]);return t+l},0);
return{v:1,name:P.name,demo:!!P.demo,empty:!ok,trayLen,tests:P.tests||{},doc:{client:P.doc.client,site:P.doc.site,societe:P.doc.societe,auteur:P.doc.auteur},opts:P.opts,tr:M.tr,calc:ok?{tr:C.tr,boards:C.boards,deps:C.deps,scc:C.scc,res:C.res,alerts:C.alerts,hyp:C.hyp,src:C.src||null}:null,over:P.over,encl:P.encl||{},
boards:M.boards.map(b=>({id:b.id,code:b.code,name:b.name,kind:b.kind,zone:b.zone,parent:b.parent,parentCode:b.parentCode,parentKey:b.parentKey,parentTag:b.parentTag,ks:(bById(b.id)||{}).ks||'auto',arr:b.arr,
deps:b.deps.map(d=>({key:d.key,n:d.n,tag:d.tag,cable:d.cable,kind:d.kind,ref:d.ref,label:d.label,name:d.name,P:d.P,L:d.L,est:!!d.est,group:d.group,type:d.type,ph:d.ph,dem:d.m?d.m.dem:null,m:d.m?{id:d.m.id,P:d.m.P,eta:d.m.eta,cos:d.m.cos,ku:d.m.ku,U:d.m.U,ph:d.m.ph,type:d.m.type,dem:d.m.dem}:null}))}))}}
function publish(now){if(!booted)return;clearTimeout(pT);const f=()=>{try{window.parent.postMessage({snap:JSON.parse(JSON.stringify(snapshot()))},'*')}catch(e){console.error('Atelier BT : projet non transmis',e)}};if(now)f();else pT=setTimeout(f,250)}
function applyExt(list){if(!Array.isArray(list))list=[list];snap();const labs=[];
list.forEach(a=>{if(a.t==='over'){const o=Object.assign({},P.over[a.key]||{});['S','n','In'].forEach(k=>{if(k in a){if(a[k]==null)delete o[k];else o[k]=a[k]}});if(!o.S)delete o.n;if(a.pose!==undefined){if(a.pose)o.pose=a.pose;else delete o.pose}if(a.cep!==undefined){if(a.cep)o.cep=a.cep;else delete o.cep}if(a.prot!==undefined){if(a.prot)o.prot=a.prot;else delete o.prot}if(!o.S&&!o.In&&!o.pose&&!o.cep&&!o.prot)delete P.over[a.key];else P.over[a.key]=o}
else if(a.t==='ks'){const b=bById(a.board);if(b)b.ks=a.ks}
else if(a.t==='opt')P.opts[a.k]=a.v;
else if(a.t==='test'&&a.key){P.tests=P.tests||{};const o=Object.assign({},P.tests[a.key]||{});if(a.v===''||a.v==null)delete o[a.f];else o[a.f]=a.v;if(Object.keys(o).length)P.tests[a.key]=o;else delete P.tests[a.key]}
else if(a.t==='encl'&&a.board){P.encl=P.encl||{};if(!a.set)delete P.encl[a.board];else{const o=Object.assign({},P.encl[a.board]||{},a.set);P.encl[a.board]=o}}
else if(a.t==='mach'){const m=P.machines.find(x=>x.id===a.id);if(m)['P','cos','ku','eta'].forEach(k=>{if(a[k]!=null)m[k]=a[k]})}
if(a.lab)labs.push(a.lab)});
changed();say('Modifié depuis un autre onglet : '+labs.join(' ; ')+'.','ok')}
function handleExt(d){if(d.demo){loadDemo();return}if(d.publish)publish(true);if(d.apply)applyExt(d.apply);if(d.focus!==undefined&&d.focus){selU=d.focus;step='calc';renderPane();const det=pane.querySelector('.det');if(det)det.scrollIntoView({block:'nearest'})}}
window.addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object'||!(d.publish||d.apply||d.demo||'focus' in d))return;if(booted)handleExt(d);else inbox.push(d)});

/* ---------------- exemple ---------------- */
const DEMO={boards:[['tr','tr','Poste TR','TR',104,25,null],['tgbt','tgbt','TGBT','TGBT',114,20,'tr',2],['tda','td','TD Atelier','TDA',77,55,'tgbt',1],['tdh','td','TD Hangar','TDH',97,55,'tgbt',1],['tdb','td','TD Bureaux','TDB',52,15,'tgbt',1],['tdu','td','TD Utilités','TDU',127,18,'tgbt',1],
['tta','tt','TT Atelier','TTA',73,57,'tda',1],['tth','tt','TT Hangar','TTH',102,55,'tdh',1],['amcu','am',"AM Centre d'usinage",'AMCU',30,80,'tda',0],['amlc','am','AM Ligne de conditionnement','AMLC',110,77,'tdh',0]],
trays:[[[100,20],[118,20]],[[110,20],[110,42]],[[52,42],[110,42]],[[77,42],[77,78]],[[12,78],[77,78]],[[12,60],[77,60]],[[97,42],[97,72]],[[97,53],[148,53]],[[97,72],[148,72]],[[52,42],[52,16]],[[12,22],[52,22]],[[100,20],[82,20],[82,13]],[[118,20],[124,20],[124,22],[145,22]]]};
$('bDemo').addEventListener('click',loadDemo);
async function loadDemo(){try{say('Chargement de l\'exemple…');const txt=await (await fetch('../exemple/plan-exemple.dxf.txt')).text();P=blank();P.name='Exemple : usine de mécanique';P.demo=true;P.doc.client='Client exemple';P.doc.site='Zone industrielle des Exemples';hist.length=0;sel=null;selU=null;G={};
const plan=parseDXF(txt);plan.layers.forEach(l=>{if(l.name==='REPERES')l.on=false});P.plan=plan;P.scale=UNITS[plan.units]||1;P.calib=true;
P.boards=DEMO.boards.map(r=>({id:r[0],kind:r[1],name:r[2],code:r[3],x:r[4],y:-r[5],parent:r[6],arr:r[1]==='tgbt'?'dj':'is',spare:r[7]||0,zone:r[1]==='tgbt'||r[1]==='tr'?'Local technique':''}));
const I=readXls(await (await fetch('../exemple/machines-exemple.csv')).text(),true);const list=rowsToMachines(I);resolveTabs(list);P.machines=list;autoPlace();
P.trays=DEMO.trays.map(t=>t.map(p=>[p[0],-p[1]]));
step='guide';setView('plan');renderPlan();fit();changed();G.total0=links.reduce((a,l)=>a+l.tot,0);renderPane();
say('Exemple chargé : suis le guide ci-dessous, exercice par exercice.','ok')}catch(e){say('Exemple indisponible : '+e.message,'warn')}}

/* ---------------- démarrage ---------------- */
(async()=>{const o=await IDB.get('projet');if(o&&(o.plan||o.machines&&o.machines.length)){P=Object.assign(blank(),o);migrate();step=P.demo?'guide':o.plan?(o.machines.length?'liai':'mach'):'plan'}renderPlan();fit();changed();if(!P.plan)say('Commence par importer un plan, ou clique sur « Charger l\'exemple ».','');booted=true;publish(true);inbox.splice(0).forEach(handleExt)})();
}
