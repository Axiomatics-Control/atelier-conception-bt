/* Atelier BT — catalogue des cellules HTA : fonction, contenu, usage, points de câblage, symbole unifilaire, intérieur.
   Désignations usuelles de la gamme modulaire Schneider Electric (SM6, aujourd'hui SM AirSeT) ; les autres constructeurs ont des équivalents. */
window.PCAT=(function(){
'use strict';
const U=PCAB.U,{R,L,PL,PG,C,PA,T,K,earth}=U,esc=PCAB.esc;
const CAT={
IM:{nom:'Interrupteur (arrivée ou départ de boucle)',fam:'Arrivée',fn:'Raccorder un câble HTA au jeu de barres, le manœuvrer en charge, l’isoler et le mettre à la terre.',
 contenu:['Interrupteur-sectionneur, souvent à trois positions (fermé, ouvert, à la terre).','Sectionneur de terre côté câble.','Voyants de présence de tension (VPIS).','Compartiment câbles accessible seulement câble à la terre.'],
 quand:'Arrivées du réseau : deux cellules en coupure d’artère, une en simple dérivation. Aussi départ vers un poste privé en aval.',
 points:['Câbles d’arrivée et extrémités posés par le distributeur, qui manœuvre seul ces cellules.','Câble bridé, tresse d’écran à la barre de terre de la cellule.']},
IMC:{nom:'Interrupteur avec transformateurs de courant',fam:'Arrivée',fn:'Comme une IM, avec des TC pour mesurer le courant du câble.',
 contenu:['Interrupteur-sectionneur et sectionneur de terre.','Trois TC (mesure, indicateur de défaut, protection d’un départ).','VPIS.'],
 quand:'Départ surveillé d’une boucle HTA privée, ou besoin d’une mesure de courant sur un câble.',
 points:['Secondaires des TC court-circuités tant que l’appareil de mesure n’est pas raccordé.']},
QM:{nom:'Combiné interrupteur-fusibles',fam:'Protection',fn:'Protéger un transformateur : les fusibles coupent le court-circuit, leur percuteur fait ouvrir l’interrupteur sur les trois phases.',
 contenu:['Interrupteur-sectionneur.','Trois fusibles HTA à percuteur.','Sectionneurs de terre de part et d’autre des fusibles.','Bobine de déclenchement (ordre du DGPT2 ou des sondes du transformateur sec).','VPIS.'],
 quand:'Départ transformateur jusqu’à 1 250 kVA environ en 20 kV (fusibles jusqu’à 63 A environ). Protection générale si IB ≤ 45 A et un seul transformateur.',
 points:['Fusibles changés par trois, au calibre du tableau du constructeur, percuteur dans le sens indiqué.','Clé du portillon du transformateur libérée par le sectionneur de terre fermé.']},
PM:{nom:'Interrupteur-fusibles associés',fam:'Protection',fn:'Interrupteur et fusibles sans déclenchement par percuteur : la fusion d’un fusible n’ouvre pas les autres phases.',
 contenu:['Interrupteur-sectionneur.','Trois fusibles HTA.','Sectionneur de terre.'],
 quand:'Usages particuliers (petit transformateur auxiliaire, départ où la marche sur deux phases n’a pas de conséquence). Pour un transformateur de puissance, on choisit la QM.',
 points:['Mêmes règles de remplacement des fusibles que la QM.']},
DM1:{nom:'Disjoncteur',fam:'Protection',fn:'Couper un courant de court-circuit sur ordre d’un relais : protection générale du poste, ou protection d’un transformateur.',
 contenu:['Disjoncteur (coupure dans le vide), sectionneur, sectionneur de terre.','TC et relais : 51/51N en neutre impédant, protection wattmétrique homopolaire (PWH) en neutre compensé.','VPIS ; sortie par câbles (départ transformateur) ou par barres (protection générale).'],
 quand:'Protection générale dès que IB > 45 A, qu’il y a plusieurs transformateurs ou un comptage HTA. Départ d’un transformateur trop gros pour des fusibles.',
 points:['Réglages de la fiche du distributeur, essais par injection, scellés.','Une tresse d’écran mise à la terre au-dessus d’un tore doit repasser dans le tore.']},
DM2:{nom:'Disjoncteur à double sectionnement',fam:'Protection',fn:'Disjoncteur isolable des deux côtés.',
 contenu:['Disjoncteur.','Deux sectionneurs (amont et aval) et sectionneurs de terre.','TC et relais.'],
 quand:'Appareil qui peut être alimenté des deux côtés : couplage de deux jeux de barres, liaison vers un autre tableau HTA, arrivée d’une source (groupe, production).',
 points:['Verrouillages entre les deux sectionneurs et le disjoncteur.']},
CM:{nom:'Mesure de tension',fam:'Mesure',fn:'Donner l’image de la tension (100 V ou 100/√3 V) aux relais et aux appareils de mesure.',
 contenu:['Interrupteur-sectionneur ou sectionneur.','Fusibles HTA de petit calibre qui protègent les TT.','Trois TT phase-terre (tension résiduelle pour la protection wattmétrique ou de découplage).'],
 quand:'Neutre compensé avec protection générale par disjoncteur (protection wattmétrique homopolaire), installation de production (découplage), mesures de tension.',
 points:['Le secondaire d’un TT ne doit jamais être court-circuité (c’est l’inverse d’un TC).']},
CM2:{nom:'Mesure de tension, deux jeux',fam:'Mesure',fn:'Comme une CM, avec deux jeux de mesures séparés.',
 contenu:['Fusibles HTA, TT à deux secondaires ou deux jeux de TT.'],
 quand:'Quand protection et mesure, ou deux relais, doivent avoir des circuits de tension séparés.',
 points:['Repérer et protéger chaque circuit secondaire séparément.']},
GBC:{nom:'Comptage HTA',fam:'Comptage',fn:'Mesurer l’énergie au niveau HTA.',
 contenu:['TC et TT de comptage, de la classe de précision demandée par le distributeur.','Compteur du distributeur dans un coffret plombé.','Pas d’appareil de coupure : le jeu de barres la traverse.'],
 quand:'Comptage HTA : plusieurs transformateurs, ou courant BT supérieur à 2 000 A (au-delà de 1 250 kVA en 20 kV).',
 points:['Liaisons secondaires plombées, conformes aux règles du distributeur.']},
GAM:{nom:'Arrivée de câbles avec sectionneur de terre',fam:'Raccordement',fn:'Raccorder un câble directement au jeu de barres, sans appareil de coupure, avec possibilité de le mettre à la terre.',
 contenu:['Bornes de raccordement des câbles.','Sectionneur de terre.','VPIS.'],
 quand:'Arrivée d’un câble déjà manœuvré et protégé en amont (venant d’un autre tableau), qu’on veut pouvoir mettre à la terre depuis ce tableau.',
 points:['Le câble est sous tension dès que l’amont l’est : consignation par l’amont.']},
GAM2:{nom:'Remontée de câbles',fam:'Raccordement',fn:'Raccorder des câbles au jeu de barres, sans appareil de coupure ni sectionneur de terre.',
 contenu:['Bornes de raccordement et passage des câbles.'],
 quand:'Liaison par câbles entre deux parties d’un même tableau (remontée vers le jeu de barres), la mise à la terre se faisant par les cellules voisines.',
 points:['Mise à la terre par les cellules voisines.']},
SM:{nom:'Sectionnement',fam:'Raccordement',fn:'Isoler une partie du tableau à vide, avec une coupure visible ou garantie.',
 contenu:['Sectionneur trois pôles.','Sectionneur de terre.'],
 quand:'Séparer deux tronçons de jeu de barres, isoler l’amont d’un disjoncteur.',
 points:['Ne se manœuvre jamais en charge : il est verrouillé avec l’appareil de coupure.']},
NSM:{nom:'Permutation normal / secours',fam:'Arrivée',fn:'Alimenter le poste par deux câbles venant de deux artères et basculer automatiquement sur le secours si la tension normale disparaît.',
 contenu:['Deux interrupteurs-sectionneurs motorisés.','Détecteurs de tension et automatisme de permutation (ATS).','Sectionneurs de terre, VPIS.','Verrouillage qui empêche de fermer les deux arrivées ensemble.'],
 quand:'Double dérivation : zones denses ou sites sensibles (santé, données, procédés continus).',
 points:['Alimentation auxiliaire secourue pour les motorisations.','Câbles et extrémités raccordés par le distributeur.']},
TM:{nom:'Alimentation des auxiliaires',fam:'Mesure',fn:'Fournir une tension BT auxiliaire (motorisations, automatisme, relais) à partir de la HTA.',
 contenu:['Transformateur de tension de puissance (quelques kVA).','Fusibles HTA et interrupteur ou sectionneur.'],
 quand:'Double dérivation, télécommande, relais à alimentation auxiliaire, quand il n’y a pas de source BT secourue.',
 points:['Départ BT protégé et repéré.']}};
const ORDER=['IM','IMC','NSM','QM','PM','DM1','DM2','CM','CM2','GBC','GAM','GAM2','SM','TM'];
/* symbole unifilaire d'une cellule (barres en haut) */
function uni(ty){const W=240,H=380,x=120,yb=56;let s='';s+=L(20,yb,W-20,yb,K.cu,7)+T(24,yb-14,'barres HTA',{s:14,f:K.cu,w:700});
const sw=(xx,y,mot)=>L(xx,y,xx,y+12,K.ink,3)+L(xx-9,y+12,xx+9,y+12,K.ink,3)+L(xx,y+44,xx-15,y+16,K.ink,3)+L(xx,y+44,xx,y+56,K.ink,3)+(mot?R(xx+12,y+20,22,18,'#fff',K.ink,2)+T(xx+23,y+33,'M',{s:12,a:'middle',w:700}):'');
const dis=(xx,y)=>L(xx,y,xx,y+12,K.ink,3)+C(xx,y+14,3,K.ink)+L(xx,y+44,xx-15,y+16,K.ink,3)+L(xx-6,y+44,xx+6,y+44,K.ink,3)+L(xx,y+44,xx,y+56,K.ink,3);
const fu=(xx,y)=>R(xx-8,y,16,36,'#fff',K.ink,2.5)+L(xx,y-6,xx,y+42,K.ink,2);
const brk=(xx,y)=>L(xx,y,xx,y+10,K.ink,3)+R(xx-14,y+10,28,28,'#fff',K.ink,2.5)+L(xx-8,y+16,xx+8,y+32,K.ink,2.5)+L(xx+8,y+16,xx-8,y+32,K.ink,2.5)+L(xx,y+38,xx,y+50,K.ink,3);
const ct=(xx,y)=>C(xx,y,10,'none',K.ink,2.5);const vt=(xx,y)=>C(xx,y,10,'#fff',K.ink,2.5)+C(xx,y+14,10,'none',K.ink,2.5);
const es=(xx,y)=>L(xx,y,xx+34,y,K.pe,2.5)+L(xx+34,y,xx+46,y+18,K.pe,2.5)+earth(xx+46,y+20,0.55);
const cab=(xx,y,lab)=>L(xx,y,xx,y+40,K.hta,5)+PG([[xx-9,y+40],[xx+9,y+40],[xx,y+54]],K.hta)+(lab?T(xx+14,y+40,lab,{s:13,f:K.hta}):'');
const vp=(xx,y)=>[0,1,2].map(i=>C(xx+i*12,y,4.5,'#f5d061','#4a5058',1.2)).join('')+T(xx+12,y+18,'VPIS',{s:10,a:'middle',f:K.mute});
const ln=(y1,y2,xx)=>L(xx==null?x:xx,y1,xx==null?x:xx,y2,K.ink,3);
switch(ty){
case 'IM':s+=ln(yb,90)+sw(x,90)+ln(146,300)+es(x,200)+vp(x+16,250)+cab(x,300,'câble');break;
case 'IMC':s+=ln(yb,90)+sw(x,90)+ln(146,300)+ct(x,180)+T(x+16,186,'TC',{s:13})+es(x,220)+vp(x+16,262)+cab(x,300,'câble');break;
case 'NSM':[[-50,'normal',0],[50,'secours',1]].forEach(([d,lab,k])=>{const xx=x+d;s+=ln(yb,90,xx)+sw(xx,90,true)+ln(146,300,xx)+es(xx,210)+cab(xx,300,lab)});s+=R(x-24,170,48,26,'#2b2f34')+T(x,188,'ATS',{s:13,a:'middle',w:700,f:'#7CFFB0'})+L(x-50,183,x-24,183,'#5f6b73',1.5,{stroke_dasharray:'4 3'})+L(x+24,183,x+50,183,'#5f6b73',1.5,{stroke_dasharray:'4 3'});break;
case 'QM':s+=ln(yb,90)+sw(x,90)+ln(146,170)+fu(x,176)+T(x+14,198,'fusibles',{s:12})+ln(212,300)+es(x,240)+PA('M'+(x-20)+' 212 L'+(x-40)+' 212 L'+(x-40)+' 120 L'+(x-14)+' 120','#6b5a3a',2,'none',{stroke_dasharray:'5 4'})+T(x-44,166,'percuteur',{s:11,a:'end',f:'#6b5a3a'})+cab(x,300,'vers transfo');break;
case 'PM':s+=ln(yb,90)+sw(x,90)+ln(146,170)+fu(x,176)+T(x+14,198,'fusibles',{s:12})+ln(212,300)+es(x,240)+cab(x,300,'départ');break;
case 'DM1':s+=ln(yb,84)+dis(x,84)+ln(140,160)+brk(x,160)+ln(210,300)+ct(x,236)+R(x+18,224,48,24,'#2b2f34')+T(x+42,240,'relais',{s:11,a:'middle',f:'#fff'})+es(x,264)+cab(x,300,'départ');break;
case 'DM2':s+=ln(yb,80)+dis(x,80)+ln(136,150)+brk(x,150)+ln(200,212)+dis(x,212)+ln(268,300)+ct(x,226)+es(x,282)+cab(x,300,'départ');break;
case 'CM':s+=ln(yb,90)+sw(x,90)+ln(146,170)+fu(x,176)+ln(212,240)+vt(x,250)+L(x,274,x,292,K.ink,2)+earth(x,292,0.6)+T(x+18,262,'TT',{s:13,w:700});break;
case 'CM2':s+=ln(yb,90)+sw(x,90)+ln(146,170)+fu(x,176)+ln(212,240)+vt(x-22,250)+vt(x+22,250)+L(x-22,240,x+22,240,K.ink,2)+T(x+38,262,'2 jeux de TT',{s:12,w:700});break;
case 'GBC':s+=ln(yb,330)+ct(x,130)+ct(x,156)+T(x+16,146,'TC',{s:13,w:700})+L(x,210,x+30,210,K.ink,2)+vt(x+40,204)+T(x+56,214,'TT',{s:13,w:700})+R(x-34,250,68,34,'#2b2f34')+T(x,272,'kWh',{s:14,a:'middle',w:700,f:'#7CFFB0'})+L(x-60,330,x+60,330,K.cu,7)+T(x+64,334,'barres',{s:12,f:K.cu});break;
case 'GAM':s+=ln(yb,300)+es(x,200)+vp(x+16,250)+cab(x,300,'câble');break;
case 'GAM2':s+=ln(yb,300)+cab(x,300,'câble');break;
case 'SM':s+=ln(yb,90)+dis(x,90)+ln(146,300)+es(x,220)+L(x-60,300,x+60,300,K.cu,7)+T(x+64,304,'barres',{s:12,f:K.cu});break;
case 'TM':s+=ln(yb,90)+sw(x,90)+ln(146,170)+fu(x,176)+ln(212,240)+C(x,256,16,'#fff',K.ink,2.5)+C(x,280,16,'none',K.ink,2.5)+L(x,296,x,330,'#777',3)+T(x+22,262,'TT de',{s:12,w:700})+T(x+22,278,'puissance',{s:12,w:700})+T(x+8,344,'BT auxiliaire',{s:12,f:K.mute});break}
return U.SVG(W,H,s,'Symbole unifilaire '+ty)}
/* intérieur (face avant ouverte), mis à l'échelle */
function inner(ty,o){const w=(PST.CELL[ty]||{w:375}).w,ww=w>=750?204:w>=500?152:124;const body=PCAB.cellDraw(ty,0,ww,Object.assign({cable:['IM','IMC','QM','PM','NSM','GAM','GAM2','DM1','DM2'].indexOf(ty)>=0,relay:ty==='DM1'||ty==='DM2'?'51/51N':ty==='CM'?'PWH':null},o||{}));
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 228 '+(ww+16)+' 350" class="pc" role="img" aria-label="Intérieur de la cellule '+ty+'">'+'<rect x="-8" y="228" width="'+(ww+16)+'" height="350" fill="#fff"/><defs><pattern id="pcgy" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#2e9e44"/><rect width="7" height="14" fill="#f2c500"/></pattern></defs>'+body+L(0,296,ww,296,K.cu,4.5)+L(0,304,ww,304,K.cu,4.5)+L(0,312,ww,312,K.cu,4.5)+'</svg>'}
const FAM=['Arrivée','Protection','Mesure','Comptage','Raccordement'];
/* où la cellule apparaît dans le poste calculé, et quand l'atelier la propose */
function inPoste(M,ty){return M?M.cells.filter(c=>c.ty===ty).map(c=>c.id):[]}
function rule(ty){return({IM:'deux en coupure d’artère, une en simple dérivation.',NSM:'choisis « Double dérivation » dans le raccordement au réseau.',QM:'protection du transformateur tant que les fusibles conviennent (environ 63 A au plus) ; protection générale aussi si IB ≤ 45 A avec un seul transformateur.',DM1:'protection générale dès que IB > 45 A, avec deux transformateurs ou un comptage HTA ; protection d’un transformateur trop gros pour des fusibles.',GBC:'comptage HTA : deux transformateurs, ou courant BT supérieur à 2 000 A.',CM:'neutre compensé avec une protection générale par disjoncteur (protection wattmétrique homopolaire).'})[ty]||'non proposée par l’atelier : cas particuliers (boucle privée, production, couplage, auxiliaires).'}
function card(ty,M){const c=CAT[ty],ids=inPoste(M,ty);return '<button class="pcat-card'+(ids.length?' in':'')+'" data-catgo="'+ty+'"><span class="pcat-sym">'+uni(ty)+'</span><b>'+ty+'</b><span>'+esc(c.nom)+'</span>'+(ids.length?'<em>dans ton poste : '+ids.join(', ')+'</em>':'<i>'+esc(c.fam)+'</i>')+'</button>'}
function detail(ty,M,o){o=o||{};const c=CAT[ty],ids=inPoste(M,ty),w=(PST.CELL[ty]||{w:375}).w,i=ORDER.indexOf(ty),pv=ORDER[(i+ORDER.length-1)%ORDER.length],nx=ORDER[(i+1)%ORDER.length],ul=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
return '<article class="pcat-det" id="pcatdet"><div class="pcat-dh"><b class="pcat-ty">'+ty+'</b><div><h3>'+esc(c.nom)+'</h3><span class="pcat-tag">'+esc(c.fam)+' · largeur '+w+' mm · profondeur 940 mm · hauteur 1 600 mm (ordre de grandeur)</span><span class="pcat-in'+(ids.length?' yes':'')+'">'+(ids.length?'Dans ton poste : '+ids.join(', '):'Pas dans ton poste')+'</span></div><button class="ghost" data-catx="1" aria-label="Fermer la fiche">Fermer</button></div>'+
'<div class="pcat-views"><figure><figcaption>Symbole unifilaire</figcaption>'+uni(ty)+'</figure><figure><figcaption>Intérieur, face avant ouverte</figcaption>'+inner(ty)+'</figure><figure class="pcat-3d"><figcaption>En 3D <button class="ghost" data-cat3="1" aria-pressed="'+(o.open!==false)+'">'+(o.open!==false?'Fermer la face':'Ouvrir la face')+'</button></figcaption><div id="cat3"><div class="ld">Chargement de la 3D…</div></div></figure></div>'+
'<div class="pcat-txt"><p><b>Rôle.</b> '+esc(c.fn)+'</p><h4>Ce qu’elle contient</h4>'+ul(c.contenu)+'<h4>Quand l’utiliser</h4><p>'+esc(c.quand)+'</p><h4>Câblage et exploitation</h4>'+ul(c.points)+'<p class="note"><b>Dans l’atelier :</b> '+esc(rule(ty))+'</p></div>'+
'<div class="pq-row"><button class="gob" data-catgo="'+pv+'">Précédente : '+pv+'</button><button class="gob2" data-catgo="'+nx+'">Suivante : '+nx+'</button></div></article>'}
function view(M,ty,f,o){const list=ORDER.filter(t=>!f||f==='all'||(f==='in'?inPoste(M,t).length:CAT[t].fam===f));
return '<div class="pcat"><div class="pcat-head"><h3>Catalogue des cellules HTA</h3><p class="note">Les cellules modulaires usuelles (désignations de la gamme SM6 de Schneider Electric ; les autres constructeurs ont des équivalents). Touche une carte : symbole, intérieur, 3D et règles de choix.</p><div class="pcat-fam" role="group" aria-label="Filtrer">'+[['all','Toutes'],['in','Dans ton poste']].concat(FAM.map(x=>[x,x])).map(a=>'<button data-catf="'+a[0]+'" aria-pressed="'+((f||'all')===a[0])+'">'+esc(a[1])+'</button>').join('')+'</div></div>'+
(ty&&CAT[ty]?detail(ty,M,o):'')+'<div class="pcat-grid">'+list.map(t=>card(t,M)).join('')+'</div></div>'}
function sideBox(M){const rows=[['Coupure d’artère','2 × IM'],['Simple dérivation','1 × IM'],['Double dérivation','NSM (2 interrupteurs motorisés + ATS)'],['1 transformateur, IB ≤ 45 A, comptage BT','QM : protection générale et transformateur'],['1 transformateur, IB > 45 A, comptage BT','DM1 : protection générale et transformateur'],['Comptage HTA (2 transformateurs, ou BT > 2 000 A)','DM1 (général) + GBC + une QM ou DM1 par transformateur'],['Neutre compensé et disjoncteur général','CM : TT pour la protection wattmétrique'],['Production, couplage, boucle privée','DM2, CM2, IMC, GAM, SM, TM (hors atelier)']];
return '<div class="box"><h3>Ton poste, cellule par cellule</h3><ol class="pcat-mine">'+M.cells.map(c=>'<li><button class="ghost" data-catgo="'+c.ty+'"><b>'+esc(c.id)+'</b> '+c.ty+' — '+esc(CAT[c.ty]?CAT[c.ty].nom:'')+'</button></li>').join('')+'</ol></div>'+
'<div class="box"><h3>Règles de choix</h3><div class="tw2"><table><thead><tr><th>Situation</th><th>Cellules</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</tbody></table></div><p class="note">L’ordre du tableau suit le chemin de l’énergie : arrivées, mesure, protection générale et comptage, puis un départ par transformateur.</p></div>'}
return{CAT,ORDER,FAM,uni,inner,inPoste,rule,card,detail,view,sideBox}})();
