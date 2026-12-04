/* Atelier BT — « S'entraîner » sur le poste HTA : repérage, ordre des opérations, trouver l'erreur, questions */
window.PQUIZ=(function(){
'use strict';
const U=PCAB.U,{R,L,PL,PG,C,PA,T,SVG,K,earth,ok,ko}=U,esc=PCAB.esc;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LSK='atelierbt-pquiz';const best=(()=>{try{return JSON.parse(localStorage.getItem(LSK)||'{}')}catch(e){return{}}})();
const saveBest=()=>{try{localStorage.setItem(LSK,JSON.stringify(best))}catch(e){}};

/* ---------- 1. repérage sur la vue d'ensemble ---------- */
function targets(M){const g=U.geo(M),arrs=g.arrs||[],pt=g.pt,xT=g.xT,xB=g.xB,xw=g.xw,T0=[];
const add=(id,q,why,rects)=>T0.push({id,q,why,rects});
if(arrs.length)add('ext','les extrémités des câbles d’arrivée','Les extrémités terminent les câbles du distributeur sur les bornes des cellules '+(M.S.alim==='double'?'de la NSM':'IM')+', avec leur contrôle de champ.',arrs.map(a=>[a.gx-a.k-14,466,2*a.k+28,44]));
add('jdb','le jeu de barres','Trois barres de cuivre qui relient toutes les cellules, en haut du tableau.',[[g.x0,292,g.xEnd-g.x0,26]]);
if(M.ptQM)add('fus','les fusibles HTA du transformateur','Dans la cellule QM'+(g.pt2?' de chaque transformateur':'')+' : ils coupent le court-circuit, leur percuteur ouvre l’interrupteur.',[pt].concat(g.pt2?[g.pt2]:[]).map(c=>[c.x+8,398,c.w-16,60]));
else add('dj','le disjoncteur qui protège le transformateur','Dans la cellule PT (DM1) : commandé par son relais et ses TC.',[pt].concat(g.pt2?[g.pt2]:[]).map(c=>[c.x,336,c.w,84]));
const EST=['IM','IMC','QM','PM','NSM','DM1','DM2','SM','GAM'],gr=c=>c.ty==='NSM'?[[c.cx-c.w*0.25,15],[c.cx+c.w*0.25,15]]:[[c.cx,24]];
add('stc','un sectionneur de terre','Les cellules à câble en ont un, côté câble : il met le câble à la terre et en court-circuit.',[].concat(...g.cells.filter(c=>EST.indexOf(c.ty)>=0).map(c=>gr(c).map(([gx,k])=>[gx+k+6,452,32,40]))));
add('vpis','les voyants de présence de tension (VPIS)','Un voyant par phase, en haut de chaque cellule d’arrivée ou de protection.',g.cells.filter(c=>['CM','CM2','TM','GBC'].indexOf(c.ty)<0).map(c=>[c.x+6,(g.yt||270)+2,c.w-12,18]));
const cm=g.cells.find(c=>c.ty==='CM'),nsm=g.cells.find(c=>c.ty==='NSM'),gbc=g.cells.find(c=>c.ty==='GBC');
if(cm)add('tt','les transformateurs de tension de la cellule CM','Ils donnent la tension résiduelle à la protection wattmétrique homopolaire (neutre compensé).',[[cm.x+6,446,cm.w-12,82]]);
if(nsm)add('ats','l’automatisme de permutation normal / secours','En haut de la NSM : il bascule sur le câble secours si la tension normale disparaît.',[[nsm.cx-40,236,80,30]]);
if(gbc)add('gbc','le comptage HTA (TC et TT)','La cellule GBC : pas d’appareil de coupure, des TC et des TT de comptage.',[[gbc.x+6,340,gbc.w-12,150]]);
add('trh','les traversées HTA du transformateur (1U, 1V, 1W)','Sur le couvercle : les connecteurs séparables des câbles HTA s’y embrochent.',[[xT+30,286,112,72]]);
add('trb','les bornes BT du transformateur','2N, 2U, 2V, 2W : le départ des câbles BT vers Q0.',[[xT+194,314,128,46]]);
add('enr','les enroulements du transformateur','HTA en triangle autour, BT en étoile près du noyau, sur trois colonnes.',[[xT+24,382,282,146]]);
add('cpt','ton câble HTA vers le transformateur','Il part de la cellule de protection, suit le caniveau et remonte vers les traversées.',[[pt.cx-34,600,xT-pt.cx,60],[xT-62,286,44,330]]);
add('four','le fourreau des câbles du distributeur','Un circuit par fourreau, en pente vers l’extérieur, obturé à l’entrée.',[[0,610,xw+32,62]]);
add('bar','la barrette de mesure de la terre','On l’ouvre pour mesurer la résistance de la prise de terre.',[[xw+22,508,46,38]]);
add('q0','le disjoncteur général BT Q0','Premier appareil BT : on l’ouvre en premier pour consigner, on le ferme en dernier à la mise sous tension.',[[xB+56,396,88,70]]);
add('dgpt','le relais DGPT2','Sur le couvercle du transformateur à huile : gaz, pression, température, il fait déclencher la protection HTA.',[[xT+142,330,52,28]]);
if(M.cBT)add('tc','les TC de comptage BT','Sur les phases, P1 côté transformateur : ils alimentent le compteur.',[[xB+44,318,52,26]]);
return T0}
/* ---------- 2. remettre dans l'ordre ---------- */
const ORD=[
{t:'Le chemin de l’énergie, de l’arrivée au secondaire',it:['Câble du distributeur en fourreau','Extrémité sur la borne de la cellule d’arrivée','Interrupteur de la cellule d’arrivée','Jeu de barres','Protection du transformateur (fusibles ou disjoncteur)','Ton câble HTA dans le caniveau','Connecteur séparable sur la traversée HTA','Enroulement HTA (triangle)','Enroulement BT (étoile)','Bornes BT et câbles BT','Disjoncteur général Q0']},
{t:'Préparer une extrémité de câble HTA',it:['Couper le câble à longueur','Dégainer à la cote du kit','Reprendre l’écran en tresse','Ôter le semi-conducteur externe sans marquer l’isolant','Nettoyer de l’isolant vers le semi-conducteur','Poser le contrôle de champ','Sertir la cosse']},
{t:'Première mise sous tension du poste',it:['Faire les essais et contrôles (isolement, terres, verrouillages)','Obtenir l’accord et la mise en service du distributeur','Vérifier que Q0 est ouvert','Fermer la cellule de protection : transformateur à vide','Mesurer la BT à vide et l’ordre des phases','Fermer Q0','Fermer les départs du TGBT un à un']},
{t:'Raccorder ton câble sur la cellule de protection',it:['Mettre le câble à la terre (sectionneur de terre fermé)','Ouvrir le panneau d’accès aux câbles','Présenter le câble et le brider','Boulonner la cosse au couple et marquer le serrage','Relier la tresse d’écran à la barre de terre','Refermer le panneau']}];
/* ---------- 3. trouver l'erreur ---------- */
const W=760,H=400;const zone=(x,y,w,h,k,lt)=>'<rect class="pq-z" data-z="'+k+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="transparent" stroke="#1f63d1" stroke-width="2.5" stroke-dasharray="7 5"/>'+C(x+16,y+16,14,'#1f63d1')+T(x+16,y+17,lt,{s:15,a:'middle',w:700,f:'#fff',mid:true});
const tre=(x,y,r)=>[[0,-r*0.6],[-r*0.55,r*0.4],[r*0.55,r*0.4]].map(d=>C(x+d[0],y+d[1],r*0.58,K.sheath,'#5a1111',1.2)+C(x+d[0],y+d[1],r*0.22,K.al)).join('');
const ERR=[
{t:'Le départ DM1 et son tore homopolaire',bad:'b',why:'La tresse de l’écran est reliée à la terre au-dessus du tore mais ne repasse pas dedans : le tore mesure aussi le courant qui circule dans l’écran. Résultat : déclenchements intempestifs, ou défaut à la terre non vu. Il faut faire repasser la tresse dans le tore.',
 svg:()=>{let s=T(20,34,'Départ vers le transformateur, vu de face',{s:18,w:700});s+=PG([[360,60],[400,60],[392,110],[368,110]],K.term,'#22262a',1.5)+L(380,110,380,380,K.hta,14)+R(330,210,100,24,'none','#b35c00',6,{rx:11});
  s+=PA('M388 150 C 470 160 480 220 470 300 L 470 360','url(#pcgy)',6)+earth(470,360,0.8)+R(340,300,80,12,'#6c737c');
  s+=zone(300,190,160,64,'a','A')+zone(440,130,90,250,'b','B')+zone(320,280,120,50,'c','C');s+=T(20,390,'A : tore autour du câble · B : tresse d’écran · C : bride',{s:14,f:K.mute});return SVG(W,H,s,'tore')}},
{t:'Le passage d’une paroi',bad:'a',why:'Chaque phase passe seule dans un trou d’une tôle d’acier : le champ magnétique de chaque phase induit des courants dans l’acier autour d’elle, qui chauffe. Les trois phases doivent passer ensemble, ou la plaque doit être amagnétique (aluminium, inox).',
 svg:()=>{let s=T(20,34,'Traversée d’une paroi entre le caniveau et la zone transformateur',{s:18,w:700});s+=R(60,90,200,120,'#a7adb4','#5f6b73',2);[0,1,2].forEach(k=>{s+=C(105+k*55,150,18,'#fff','#5f6b73',2)+C(105+k*55,150,9,K.sheath)});s+=T(70,232,'tôle d’acier',{s:14,f:K.mute});
  s+=R(300,170,200,12,'#6c737c')+tre(400,140,34);s+=T(320,232,'bride en trèfle',{s:14,f:K.mute});s+=PA('M560 120 L640 120 Q 720 120 720 200 L720 300',K.hta,12);s+=T(560,232,'courbe du câble',{s:14,f:K.mute});
  s+=zone(45,75,230,150,'a','A')+zone(290,85,220,140,'b','B')+zone(540,90,200,230,'c','C');return SVG(W,H,s,'paroi')}},
{t:'Le câble dans le compartiment d’une cellule',bad:'b',why:'Le câble n’est pas bridé : tout son poids et les efforts de pose tirent sur l’extrémité et la borne. Avec les vibrations et les cycles thermiques, l’extrémité se fissure et finit par claquer. On bride le câble sur le support prévu.',
 svg:()=>{let s=T(20,34,'Compartiment câbles d’une cellule (vue de face)',{s:18,w:700});s+=R(200,60,360,320,K.cell,K.cellS,2.5);
  s+=R(360,80,40,14,'#7b838c')+PG([[362,94],[398,94],[390,160],[370,160]],K.term,'#22262a',1.5)+PA('M380 160 Q 384 260 420 380',K.hta,12)+R(250,300,80,10,'#6c737c')+T(250,326,'support',{s:13,f:K.mute});
  s+=PA('M392 168 q 40 14 70 60 L 480 300','url(#pcgy)',5)+R(470,296,40,12,'url(#pcgy)','#1e6b2e')+C(530,110,8,'#f5d061','#4a5058',1.5);
  s+=zone(440,170,100,150,'a','A')+zone(220,200,220,150,'b','B')+zone(505,85,50,50,'c','C');s+=T(20,394,'A : tresse d’écran · B : câble et support · C : voyant VPIS',{s:14,f:K.mute});return SVG(W,H,s,'cellule')}},
{t:'Le TC de comptage BT pendant les travaux',bad:'b',why:'Le secondaire du TC est ouvert alors que le câble est en charge : un TC impose son courant, et secondaire ouvert, il développe une tension très élevée (danger pour la personne et pour le TC). On court-circuite le secondaire au bornier d’essai avant de débrancher le compteur.',
 svg:()=>{let s=T(20,34,'TC de comptage sur une phase BT en charge',{s:18,w:700});s+=L(80,200,680,200,K.bt,14)+PA('M120 170 L220 170',K.bad,3,'none',{marker_end:'url(#pcarR)'})+T(120,160,'courant de charge',{s:13,f:K.bad});
  s+=R(330,170,70,60,'none','#b35c00',8,{rx:24})+T(300,252,'P1',{s:15,w:700,f:'#b35c00'})+T(420,252,'P2',{s:15,w:700,f:'#b35c00'});
  s+=PA('M365 170 L365 110 L440 110','#b35c00',3)+PA('M378 170 L378 126 L440 126','#b35c00',3)+C(452,110,5,'#b35c00')+C(452,126,5,'#b35c00')+T(470,124,'S1 S2 débranchés',{s:14,f:K.ink});
  s+=R(600,70,110,60,'#2b2f34')+T(655,106,'compteur',{s:14,a:'middle',f:'#fff'});
  s+=zone(280,160,160,110,'a','A')+zone(355,90,260,60,'b','B')+zone(590,60,130,80,'c','C');s+=T(20,390,'A : sens du TC · B : secondaire · C : compteur retiré',{s:14,f:K.mute});return SVG(W,H,s,'TC')}},
{t:'Les fusibles d’une cellule QM',bad:'b',why:'Le fusible du milieu est monté à l’envers : son percuteur est du mauvais côté et ne peut pas actionner la tringlerie. S’il fond, l’interrupteur ne s’ouvre pas et le transformateur reste alimenté sur deux phases. On respecte le sens indiqué sur la cellule.',
 svg:()=>{let s=T(20,34,'Les trois fusibles en place (vue de face)',{s:18,w:700});[0,1,2].forEach(k=>{const x=220+k*150,inv=k===1;s+=L(x,60,x,100,K.ink,4)+R(x-18,100,36,190,K.fuse,'#6b5a3a',2)+R(x-18,100,36,14,'#9aa2aa')+R(x-18,276,36,14,'#9aa2aa');
  s+=inv?PG([[x-8,100],[x+8,100],[x,86]],K.bad):PG([[x-8,290],[x+8,290],[x,304]],K.bad);s+=L(x,304,x,350,K.ink,4)});s+=L(150,312,600,312,'#6b5a3a',2,{stroke_dasharray:'6 4'})+T(610,316,'tringlerie',{s:13,f:'#6b5a3a'});
  s+=zone(190,70,60,250,'a','A')+zone(340,70,60,250,'b','B')+zone(490,70,60,250,'c','C');return SVG(W,H,s,'fusibles')}},
{t:'Les liaisons de terre du poste',bad:'c',why:'Le grillage de la zone transformateur n’est pas relié à la barre de terre : en cas de défaut, il pourrait être porté à un potentiel dangereux. Toute partie métallique accessible (grillage, portes, huisseries) est reliée par un conducteur dédié.',
 svg:()=>{let s=T(20,34,'Barre de terre et masses du poste',{s:18,w:700});s+=R(230,300,300,24,'url(#pcgy)','#1e6b2e',2);
  s+=R(60,90,150,60,'#e9ecef',K.cellS,2)+T(135,126,'cellules',{s:15,a:'middle'})+L(135,150,280,300,K.pe,3);
  s+=R(305,80,150,80,K.tank,'#2b2f35',2)+T(380,126,'cuve',{s:15,a:'middle',f:'#fff'})+L(380,160,380,300,K.pe,3);
  s+=R(560,80,150,110,'none','#555',2);for(let i=0;i<8;i++)s+=L(565+i*18,85,565+i*18,185,'#888',1.5);for(let i=0;i<6;i++)s+=L(565,90+i*18,705,90+i*18,'#888',1.5);s+=T(635,212,'grillage',{s:15,a:'middle'});
  s+=zone(45,80,240,240,'a','A')+zone(290,70,180,250,'b','B')+zone(545,70,180,160,'c','C');return SVG(W,H,s,'terres')}}];
/* ---------- 4. questions ---------- */
const QCM=[
['À quoi sert l’écran métallique d’un câble HTA ?',['À écouler le courant capacitif et le courant de défaut, relié à la terre','À transporter le neutre','À protéger le câble des chocs'],'Relié à la terre, l’écran fixe le potentiel autour de l’isolant et écoule les courants capacitifs et de défaut.'],
['Pourquoi une extrémité contient-elle un contrôle de champ ?',['Parce que le champ se concentre là où le semi-conducteur externe s’arrête','Pour étancher le câble','Pour améliorer le contact de la cosse'],'Sans lui, les contraintes au bord du semi-conducteur finissent par perforer l’isolant.'],
['Quel appareil coupe un court-circuit dans une cellule QM ?',['Les fusibles','L’interrupteur','Le sectionneur de terre'],'L’interrupteur coupe le courant de charge ; ce sont les fusibles qui coupent le court-circuit.'],
['Un fusible fond dans une cellule QM. Que se passe-t-il ?',['Son percuteur fait ouvrir l’interrupteur sur les trois phases','Le transformateur continue sur deux phases','Le distributeur est prévenu et coupe la boucle'],'C’est le rôle du percuteur : éviter la marche sur deux phases.'],
['Quand peut-on ouvrir le compartiment câbles d’une cellule ?',['Quand son sectionneur de terre est fermé','Quand ses voyants sont éteints','Quand l’interrupteur est ouvert'],'Le verrouillage n’autorise l’accès qu’avec le câble à la terre. Des voyants éteints ne suffisent pas.'],
['Qui raccorde les câbles d’arrivée sur les cellules IM ?',['Le distributeur','L’installateur du poste','Le bureau d’études'],'Les câbles d’arrivée et leurs extrémités appartiennent au réseau public.'],
['Dans un transformateur Dyn11, où est le neutre ?',['Côté BT seulement (2N)','Côté HTA seulement','Des deux côtés'],'Le primaire est en triangle (pas de neutre) ; le secondaire est en étoile avec neutre sorti.'],
['Que fait-on avant de débrancher un compteur alimenté par des TC en charge ?',['On court-circuite le secondaire des TC au bornier d’essai','On ouvre le secondaire des TC','Rien de particulier'],'Un TC ouvert en charge produit une surtension dangereuse.'],
['Pourquoi ne fait-on jamais passer une phase seule dans un trou d’une tôle d’acier ?',['Les courants induits font chauffer l’acier','Le câble risque de se couper','Le champ électrique s’échappe'],'Les trois phases ensemble, ou une plaque amagnétique.'],
['Quand manœuvre-t-on le commutateur de prises du transformateur ?',['Hors tension uniquement','En charge, pour corriger la tension','À vide, sous tension'],'C’est un commutateur hors tension : on consigne le transformateur avant.'],
['Avant de fermer Q0 pour la première fois, on…',['mesure la BT à vide et vérifie l’ordre des phases','ferme tous les départs du TGBT','ouvre la cellule de protection'],'Une inversion de phases ferait tourner les moteurs à l’envers.'],
['Le rapport de transformation d’un 20 kV / 410 V vaut environ…',['48,8','20','86,6'],'20 000 / 410 ≈ 48,8 : un courant BT se ramène en HTA en le divisant par 48,8.']];

/* ---------- interface ---------- */
function mount(el,M,o){o=o||{};const st={mode:null,score:{rep:[0,0],ord:[0,0],err:[0,0],qcm:[0,0],cel:[0,0]}};const tg=targets(M);let cur=null;
function report(){if(o.onScore)o.onScore(st,best)}
function home(){st.mode=null;el.innerHTML='<div class="pq"><h3>S’entraîner sur le poste HTA</h3><p class="note">Cinq exercices. Les réponses s’appuient sur le cours « Câblage HTA » et sur ton poste.</p><div class="pq-menu">'+
 [['rep','Repère sur le poste','Touche sur la coupe l’élément demandé.'],['ord','Remets dans l’ordre','Le chemin de l’énergie, une extrémité, une mise sous tension…'],['err','Trouve l’erreur','Six situations de chantier : une erreur dans chacune.'],['qcm','Questions','Douze questions de compréhension.'],['cel','Reconnais la cellule','Une vue intérieure ou un usage : quelle cellule est-ce ?']].map(a=>'<button data-pq="'+a[0]+'"><b>'+a[1]+'</b><span>'+a[2]+'</span>'+(best[a[0]]!=null?'<em>meilleur : '+best[a[0]]+' %</em>':'')+'</button>').join('')+'</div></div>';report()}
function end(k,good,tot){const p=Math.round(100*good/Math.max(1,tot));if(best[k]==null||p>best[k]){best[k]=p;saveBest()}
 return '<div class="pq-end"><b>'+good+' / '+tot+'</b> — '+(p>=90?'excellent, tu maîtrises.':p>=70?'bien, relis les points manqués dans le cours.':'à retravailler : repasse les étapes du cours « Câblage HTA ».')+'<div class="pq-row"><button class="gob2" data-pq="'+k+'">Recommencer</button><button class="gob" data-pq="home">Autres exercices</button></div></div>'}
/* repérage */
function repStart(){cur={k:'rep',list:shuf(tg).slice(0,Math.min(8,tg.length)),i:0,good:0,ans:null};repDraw()}
function repDraw(){const q=cur.list[cur.i];let svg=PCAB.over(M,0,{});const hits=tg.map(t=>t.rects.map(r=>'<rect class="pq-hit'+(cur.ans&&t.id===q.id?' pq-ok':'')+'" data-t="'+t.id+'" x="'+r[0]+'" y="'+r[1]+'" width="'+r[2]+'" height="'+r[3]+'" rx="8"/>').join('')).join('');
 svg=svg.replace('</svg>',hits+'</svg>');const fb=cur.ans?'<div class="pq-fb '+(cur.ans==='ok'?'ok':'no')+'"><b>'+(cur.ans==='ok'?'Bien vu.':'Pas tout à fait : c’est l’élément entouré en vert.')+'</b> '+esc(q.why)+'</div><div class="pq-row"><button class="gob2" data-pq="next">'+(cur.i+1<cur.list.length?'Question suivante':'Voir le résultat')+'</button></div>':'';
 el.innerHTML='<div class="pq"><div class="pq-top"><span>Repère '+(cur.i+1)+' / '+cur.list.length+'</span><button class="ghost" data-pq="home">Quitter</button></div><p class="pq-q">Touche <b>'+esc(q.q)+'</b>.</p>'+fb+'<div class="pq-svg">'+svg+'</div></div>'}
/* ordre */
function ordStart(n){const s=ORD[n];cur={k:'ord',n,items:s.it,sh:shuf(s.it.map((t,i)=>i)),done:[],errs:0};ordDraw()}
function ordDraw(){const s=ORD[cur.n],fin=cur.done.length===cur.items.length;
 let h='<div class="pq"><div class="pq-top"><span>Remets dans l’ordre</span><button class="ghost" data-pq="home">Quitter</button></div><div class="pq-tabs">'+ORD.map((o2,i)=>'<button data-pq="ordn" data-n="'+i+'" aria-pressed="'+(i===cur.n)+'">'+(i+1)+'</button>').join('')+'</div><p class="pq-q"><b>'+esc(s.t)+'</b> — touche les étapes dans l’ordre.</p>';
 h+='<ol class="pq-done">'+cur.done.map(i=>'<li>'+esc(cur.items[i])+'</li>').join('')+'</ol>';
 if(!fin)h+='<div class="pq-opts">'+cur.sh.filter(i=>cur.done.indexOf(i)<0).map(i=>'<button data-pq="oi" data-i="'+i+'">'+esc(cur.items[i])+'</button>').join('')+'</div>'+(cur.msg?'<div class="pq-fb no">'+esc(cur.msg)+'</div>':'');
 else h+=end('ord',Math.max(0,cur.items.length-cur.errs),cur.items.length);el.innerHTML=h+'</div>'}
/* erreur */
function errStart(){cur={k:'err',list:shuf(ERR.map((e,i)=>i)),i:0,good:0,ans:null};errDraw()}
function errDraw(){const e=ERR[cur.list[cur.i]];let svg=e.svg();if(cur.ans)svg=svg.replace('class="pq-z" data-z="'+e.bad+'"','class="pq-z pq-bad" data-z="'+e.bad+'"');
 el.innerHTML='<div class="pq"><div class="pq-top"><span>Trouve l’erreur '+(cur.i+1)+' / '+cur.list.length+'</span><button class="ghost" data-pq="home">Quitter</button></div><p class="pq-q"><b>'+esc(e.t)+'</b> — une seule zone contient une erreur : touche-la.</p>'+
 (cur.ans?'<div class="pq-fb '+(cur.ans==='ok'?'ok':'no')+'"><b>'+(cur.ans==='ok'?'Exact.':'Non : l’erreur est dans la zone '+e.bad.toUpperCase()+'.')+'</b> '+esc(e.why)+'</div><div class="pq-row"><button class="gob2" data-pq="next">'+(cur.i+1<cur.list.length?'Situation suivante':'Voir le résultat')+'</button></div>':'')+'<div class="pq-svg pq-err">'+svg+'</div></div>'}
/* reconnaître une cellule */
function celStart(){const C=window.PCAT;if(!C){el.innerHTML='<div class="pq"><p>Catalogue indisponible.</p></div>';return}const tys=shuf(C.ORDER).slice(0,10);cur={k:'cel',list:tys.map((ty,i)=>({ty,pic:i%2===0,opt:shuf([ty].concat(shuf(C.ORDER.filter(t=>t!==ty)).slice(0,3)))})),i:0,good:0,ans:null};celDraw()}
function celDraw(){const C=window.PCAT,q=cur.list[cur.i],c=C.CAT[q.ty];const ask=q.pic?'<p class="pq-q"><b>Quelle est cette cellule ?</b> Vue intérieure, face avant ouverte.</p>':'<p class="pq-q"><b>Quelle cellule choisis-tu ?</b></p><p class="pq-use">'+esc(c.quand)+'</p>';
 el.innerHTML='<div class="pq"><div class="pq-top"><span>Cellule '+(cur.i+1)+' / '+cur.list.length+'</span><button class="ghost" data-pq="home">Quitter</button></div>'+ask+'<div class="'+(q.pic?'pq-celw':'')+'">'+(q.pic?'<div class="pq-cel">'+C.inner(q.ty)+'</div>':'')+'<div class="pq-opts col">'+q.opt.map(t=>'<button data-pq="ca" data-t="'+t+'"'+(cur.ans!=null?' disabled class="'+(t===q.ty?'ok':t===cur.ans?'no':'')+'"':'')+'><b>'+t+'</b> — '+esc(C.CAT[t].nom)+'</button>').join('')+'</div></div>'+
 (cur.ans!=null?'<div class="pq-fb '+(cur.ans===q.ty?'ok':'no')+'"><b>'+(cur.ans===q.ty?'Juste.':'Non, c’est la '+q.ty+'.')+'</b> '+esc(c.fn)+' '+esc(q.pic?c.quand:'')+'</div><div class="pq-row"><button class="gob2" data-pq="next">'+(cur.i+1<cur.list.length?'Cellule suivante':'Voir le résultat')+'</button><button class="ghost" data-catgo="'+q.ty+'">Voir la fiche</button></div>':'')+'</div>'}
/* questions */
function qcmStart(){cur={k:'qcm',list:shuf(QCM.map((q,i)=>i)),i:0,good:0,ans:null,opt:null};qcmDraw()}
function qcmDraw(){const q=QCM[cur.list[cur.i]];if(!cur.opt)cur.opt=shuf([0,1,2]);
 el.innerHTML='<div class="pq"><div class="pq-top"><span>Question '+(cur.i+1)+' / '+cur.list.length+'</span><button class="ghost" data-pq="home">Quitter</button></div><p class="pq-q"><b>'+esc(q[0])+'</b></p><div class="pq-opts col">'+
 cur.opt.map(i=>'<button data-pq="qa" data-i="'+i+'"'+(cur.ans!=null?' disabled class="'+(i===0?'ok':i===cur.ans?'no':'')+'"':'')+'>'+esc(q[1][i])+'</button>').join('')+'</div>'+
 (cur.ans!=null?'<div class="pq-fb '+(cur.ans===0?'ok':'no')+'"><b>'+(cur.ans===0?'Juste.':'Non.')+'</b> '+esc(q[2])+'</div><div class="pq-row"><button class="gob2" data-pq="next">'+(cur.i+1<cur.list.length?'Question suivante':'Voir le résultat')+'</button></div>':'')+'</div>'}
function next(){cur.i++;cur.ans=null;cur.opt=null;if(cur.i>=cur.list.length){el.innerHTML='<div class="pq">'+end(cur.k,cur.good,cur.list.length)+'</div>';return}({rep:repDraw,err:errDraw,qcm:qcmDraw,cel:celDraw})[cur.k]()}
function onClick(e){const b=e.target.closest('[data-pq]');if(b&&el.contains(b)){const a=b.dataset.pq;
  if(a==='home')return home();if(a==='rep')return repStart();if(a==='ord')return ordStart(0);if(a==='ordn')return ordStart(+b.dataset.n);if(a==='err')return errStart();if(a==='qcm')return qcmStart();if(a==='cel')return celStart();if(a==='ca'&&cur.ans==null){cur.ans=b.dataset.t;if(cur.ans===cur.list[cur.i].ty){cur.good++;st.score.cel[0]++}st.score.cel[1]++;celDraw();report();return}if(a==='next')return next();
  if(a==='oi'){const i=+b.dataset.i,exp=cur.done.length;if(i===exp){cur.done.push(i);cur.msg='';st.score.ord[0]++}else{cur.errs++;cur.msg='Pas encore : « '+cur.items[i]+' » vient plus tard. Qu’est-ce qui doit être fait juste avant ?'}st.score.ord[1]++;ordDraw();report();return}
  if(a==='qa'&&cur.ans==null){cur.ans=+b.dataset.i;if(cur.ans===0){cur.good++;st.score.qcm[0]++}st.score.qcm[1]++;qcmDraw();report();return}return}
 if(!cur)return;
 if(cur.k==='rep'&&!cur.ans){const h=e.target.closest('.pq-hit');if(!h)return;const q=cur.list[cur.i],okk=h.dataset.t===q.id;cur.ans=okk?'ok':'no';if(okk){cur.good++;st.score.rep[0]++}st.score.rep[1]++;repDraw();report();return}
 if(cur.k==='err'&&!cur.ans){const z=e.target.closest('.pq-z');if(!z)return;const e2=ERR[cur.list[cur.i]],okk=z.dataset.z===e2.bad;cur.ans=okk?'ok':'no';if(okk){cur.good++;st.score.err[0]++}st.score.err[1]++;errDraw();report()}}
el.addEventListener('click',onClick);home();
return{dispose(){el.removeEventListener('click',onClick)},state:st}}
return{mount,ORD,ERR,QCM,targets}})();
