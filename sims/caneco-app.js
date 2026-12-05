{
const CFG = Object.assign({ atelier: false, zip: 'saisie-zip.txt' }, window.TUTO_CFG || {});
const L = window.LECONS, NV = window.NIVEAUX, CMP = window.COMPARE, $ = s => document.querySelector(s);
const main = $('#main'), player = $('#player');
const KEY = 'atelierbt-tuto-caneco';
try { if (localStorage.getItem(KEY) === null && localStorage.getItem('tuto-caneco-bt-1') !== null) { localStorage.setItem(KEY, localStorage.getItem('tuto-caneco-bt-1')); localStorage.removeItem('tuto-caneco-bt-1'); } } catch (e) {}
let st = { done: {}, step: {}, last: 0 };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.done) st = Object.assign(st, r); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const esc = CANECO.esc;

/* ---------- l'écran animé ---------- */
const scr = new CANECO.Screen($('#stage'), {
  say: h => { $('#mSay').innerHTML = h || '&nbsp;'; },
  step: n => { document.querySelectorAll('ol.how li').forEach((li, i) => li.classList.toggle('on', i === n - 1)); },
  note: t => { const e = $('#nt'); e.textContent = t || ''; e.classList.toggle('on', !!t); },
  key: k => { const e = $('#kc'); if (k) { e.textContent = k; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } else e.classList.remove('on'); },
});
let zoomPref = null, slow = false, paused = false, curSc = null;
function zoomW() { const W = $('.stagebox').clientWidth || 1000; const auto = W < 860 ? Math.max(540, W / 0.9) : 0; return zoomPref === 'full' ? 0 : zoomPref === 'zoom' ? Math.min(auto || 600, 600) : auto; }
function applyZoom() { const z = zoomW(); scr.setZoom(z); $('#bZoom').textContent = z ? 'Voir l’écran entier' : 'Zoomer'; }
new ResizeObserver(applyZoom).observe($('.stagebox'));
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>Lecture', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>Pause';
function setPaused(p) { paused = p; scr.pause(p); $('#bPlay').innerHTML = p ? PLAY : PAUSE; }
function playSc(sc) { curSc = sc; $('#bPlay').disabled = false; $('#bReplay').disabled = false; scr.speed = slow ? 0.55 : 1; setPaused(false); scr.play(sc); }
function staticSc(sc, msg) { curSc = null; setPaused(false); $('#bPlay').disabled = true; $('#bReplay').disabled = true; scr.finalState(sc).then(() => { scr.say(msg); }); }
$('#bPlay').onclick = () => { if (curSc) setPaused(!paused); };
$('#bReplay').onclick = () => { if (curSc) playSc(curSc); };
$('#bSlow').onclick = () => { slow = !slow; $('#bSlow').setAttribute('aria-pressed', slow); $('#bSlow').textContent = slow ? 'Vitesse normale' : 'Ralenti'; scr.speed = slow ? 0.55 : 1; if (scr.tok) scr.tok.speed = scr.speed; };
$('#bZoom').onclick = () => { zoomPref = zoomW() ? 'full' : 'zoom'; applyZoom(); };
function mountPlayer(slot) { slot.appendChild(player); player.hidden = false; $('#bPlay').disabled = false; $('#bReplay').disabled = false; applyZoom(); }
function parkPlayer() { scr.stop(); player.hidden = true; document.body.appendChild(player); }

/* ---------- parcours ---------- */
const CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function parcours(cur) {
  return NV.map(nv => `<section class="lv"><h3>Niveau ${nv.n} · ${nv.t}</h3><ol>${L.filter(l => l.niv === nv.n).map(l =>
    `<li><a href="#lecon-${l.n}" class="${st.done[l.n] ? 'done' : ''} ${l.n === cur ? 'cur' : ''}"><span class="num">${st.done[l.n] ? CHECK : l.n}</span><span>${l.titre}</span><span class="du">${l.duree}</span></a></li>`).join('')}</ol></section>`).join('') +
    `<section class="lv"><h3>Pour aller plus loin</h3><ol><li><a href="#comparaison" class="${cur === 'cmp' ? 'cur' : ''}"><span class="num">⇄</span><span>Caneco face à l’Atelier : les 45 départs</span><span class="du">tableau</span></a></li></ol></section>`;
}
function updProg() { const d = Object.keys(st.done).length; $('#prog').innerHTML = `<i><b style="width:${d / L.length * 100}%"></b></i>${d}/${L.length} leçons`; }
function openSide(o) { $('#side').classList.toggle('open', o); $('#veil').classList.toggle('on', o); $('#bSide').setAttribute('aria-expanded', o); if (o) { $('#sideList').innerHTML = parcours(cur.n || (location.hash === '#comparaison' ? 'cmp' : 0)); $('#bClose').focus(); } }
$('#bSide').onclick = () => openSide(true); $('#bClose').onclick = () => openSide(false); $('#veil').onclick = () => openSide(false);
$('#sideList').addEventListener('click', e => { if (e.target.closest('a')) openSide(false); });

/* ---------- vues ---------- */
let cur = { n: 0, i: 0 };
function home() {
  cur = { n: 0, i: 0 };
  const next = L.find(l => !st.done[l.n]) || L[0], resume = st.last && !st.done[st.last] && L[st.last - 1] ? L[st.last - 1] : next;
  main.innerHTML = `<section class="hero"><h1>Caneco BT 2018, sur l’usine de Mon projet</h1>
    <p class="lead">Pourquoi passer par Caneco, et comment y saisir, calculer et corriger une vraie installation : la même usine que dans l’Atelier, calculée dans Caneco BT 2018 et comparée départ par départ. Dix-huit leçons courtes, un geste par étape.</p></section>
    <div class="homegrid"><div class="pslot"></div>
    <div class="card"><h2>Comment ça marche</h2><ol class="steps3" style="margin-top:14px">
      <li><span><b>Regarde l’animation</b>Elle rejoue le geste dans un écran de Caneco simplifié, au ralenti si tu veux.</span></li>
      <li><span><b>Fais pareil dans Caneco</b>Garde cette page sur ton téléphone ou ton deuxième écran.</span></li>
      <li><span><b>Compare avec l’Atelier</b>Chaque leçon dit où Caneco et l’Atelier se rejoignent, et pourquoi ils diffèrent.</span></li></ol>
      <div class="cta" style="margin-top:18px"><a class="btn primary" href="#lecon-${resume.n}">${Object.keys(st.done).length ? 'Reprendre : leçon ' + resume.n : 'Commencer la leçon 1'}</a><a class="btn" href="#comparaison">Les 45 départs comparés</a><button class="btn" id="bDl2">Fichiers de saisie (.zip)</button></div>
      <p class="file" style="margin-top:12px">Les fichiers de saisie contiennent les départs de Mon projet, prêts à coller dans le tableur de Caneco.${CFG.atelier ? ' Pour ton propre projet, l’onglet <a href="#" data-go="etude">Étude de projet</a> fabrique les mêmes fichiers (étape Schéma unifilaire, bouton « Saisie Caneco BT »).' : ''}</p></div></div>
    ${summaryHTML()}
    <section class="parc"><h2>Le parcours</h2><p class="file">Cinq niveaux. Les niveaux 1 et 2 se lisent sans Caneco ; à partir du niveau 2, fais chaque geste dans ton logiciel.</p><div class="lvgrid">${parcours(0)}</div></section>
    <p class="foot">Les écrans sont des schémas simplifiés de Caneco BT 2018 (version 5.8) : textes et positions peuvent différer de ta version. Caneco BT est un logiciel d’ALPI, aujourd’hui ETAP ; ce tuto n’est pas lié à l’éditeur. Les résultats cités sont ceux du calcul réel de l’usine de Mon projet dans Caneco BT 2018, le 28 novembre 2026 ; quand une étape n’a pas été faite dans ce calcul (l’impression, la correction de la sélectivité), la leçon le dit. Ta progression est gardée dans ce navigateur seulement.</p>`;
  mountPlayer(main.querySelector('.pslot'));
  $('#bDl2').onclick = dlZip;
  playSc(window.DEMO); scr.say('L’usine de Mon projet, calculée dans Caneco BT 2018');
  if (!CFG.atelier) document.title = 'Tuto Caneco BT';
}
function summaryHTML() {
  const R = CMP.rows, sec = c => { const m = /(\d+(?:,\d+)?)\s*$/.exec(String(c).replace(/ \+ PE$/, '').replace(/\+PE$/, '')) || /[Gx×](\d+(?:,\d+)?)/.exec(c); return m ? parseFloat(m[1].replace(',', '.')) : 0; };
  const same = R.filter(r => sec(r.a.cable) === sec(r.c.cable)).length, up = R.filter(r => sec(r.c.cable) > sec(r.a.cable)).length, dn = R.length - same - up;
  const BC = CMP.boards.map(b => b.code), rec = R.filter(r => !BC.includes(r.rep)), ib = rec.filter(r => Math.abs(r.c.ib - r.a.ib) / r.a.ib < 0.05).length;
  return `<section class="parc"><h2>Ce que le calcul de Mon projet a montré</h2><div class="kpis">
    <div class="kpi"><b>${ib}/${rec.length}</b><span>récepteurs avec le même courant d’emploi (à 5 % près)</span></div>
    <div class="kpi"><b>5,45 / 5,39 kA</b><span>Icc au TGBT : Caneco / Atelier</span></div>
    <div class="kpi"><b>${same}</b><span>départs avec la même section</span></div>
    <div class="kpi"><b>${up} / ${dn}</b><span>départs plus gros / plus petits dans Caneco</span></div></div>
    <p class="file" style="margin-top:10px">Les écarts viennent des hypothèses et des appareils, pas des méthodes : le détail est dans <a href="#comparaison">la page de comparaison</a> et dans la leçon 17.</p></section>`;
}
function compare() {
  cur = { n: 0, i: 0 }; parkPlayer();
  const R = CMP.rows, LG = CMP.legend, num = (v, n) => { if (v == null) return '–'; if (typeof v !== 'number') return v; const t = v.toFixed(n == null ? 1 : n).replace('.', ','); return n === 2 ? t : t.replace(/,0+$/, ''); };
  const grp = {}; R.forEach(r => (grp[r.b] = grp[r.b] || []).push(r));
  const secOf = c => { const m = /(\d+(?:,\d+)?)\s*$/.exec(String(c).replace(/ \+ PE$/, '').replace(/\+PE$/, '')) || /[Gx×](\d+(?:,\d+)?)/.exec(c); return m ? parseFloat(m[1].replace(',', '.')) : 0; };
  const tag = (a, c) => { const d = secOf(c) - secOf(a); return d > 0 ? '<span class="tg up">plus gros</span>' : d < 0 ? '<span class="tg dn">plus petit</span>' : '<span class="tg eq">identique</span>'; };
  main.innerHTML = `<div class="lhead"><p class="crumb">Pour aller plus loin</p><h1>Caneco face à l’Atelier : les 45 départs de Mon projet</h1>
    <p class="goal">Mêmes hypothèses dans les deux outils : HTA 500 MVA, 160 kVA, TN-S, U1000 R2V en pose E à 30 °C, mêmes puissances, cos φ, rendements, ku, ks et longueurs (Caneco recalcule le coefficient de proximité : 0,72 au lieu de 0,73). Caneco a choisi ses appareils dans son catalogue ; deux corrections ont été faites à la main (leçon 15).</p></div>
    <section class="parc" style="margin-top:18px"><h2>Les tableaux</h2><div class="tscroll"><table class="cmp"><thead><tr><th>Tableau</th><th>Atelier : courant</th><th>Caneco : S Ib × ks = courant</th><th>Icc max Atelier</th><th>Icc max Caneco</th></tr></thead><tbody>
    ${CMP.boards.map(b => `<tr><td><b>${b.code}</b>${b.name !== b.code ? ' ' + esc(b.name) : ''}</td><td>${num(b.aI)} A (ks ${num(b.aKs, 2)})</td><td>${num(b.cS, 2)} × ${num(b.cKs, 2)} = <b>${num(b.cI, 2)} A</b></td><td>${(b.aIk / 1000).toFixed(2).replace('.', ',')} kA</td><td>${(b.cIk / 1000).toFixed(2).replace('.', ',')} kA</td></tr>`).join('')}</tbody></table></div>
    <p class="file" style="margin-top:8px">Les feuilles (TTA, AMCU, TTH, AMLC, TDU, TDB) ont le même courant dans les deux outils. Plus haut, Caneco ne refoisonne pas les sous-tableaux : TDA 76 A au lieu de 64 A, TGBT 200 A au lieu de 136 A. Les Icc diffèrent quand les sections amont diffèrent ; à câble égal, ils concordent à 1 % (TGBT 5,45 / 5,39 kA, TDB 1,47 / 1,47 kA).</p></section>
    <section class="parc"><h2>Départ par départ</h2>${mobileList(grp, num, tag)}<div class="tscroll big"><table class="cmp"><thead><tr><th rowspan="2">Départ</th><th colspan="4">Atelier</th><th colspan="5">Caneco BT 2018</th><th rowspan="2">Pourquoi</th></tr>
    <tr><th>Câble</th><th>In</th><th>ΔU cumulée</th><th>If</th><th>Câble</th><th>Critère</th><th>In</th><th>ΔU totale</th><th>If</th></tr></thead><tbody>
    ${Object.entries(grp).map(([b, rs]) => `<tr class="gh"><td colspan="11">${b}</td></tr>` + rs.map(r => `<tr><td><b>${r.tag}</b> ${esc(r.rep)}<small>${esc(r.name || '')}</small></td><td>${esc(r.a.cable)}</td><td>${num(r.a.inn)} A</td><td>${num(r.a.tot, 2)} %</td><td>${num(r.a.If, 0)} A</td><td>${esc(r.c.cable)} ${tag(r.a.cable, r.c.cable)}</td><td>${esc(r.c.crit)}</td><td>${num(r.c.inn)} A</td><td>${num(r.c.tot, 2)} %</td><td>${r.c.If == null ? '–' : r.c.If + ' A'}</td><td>${r.note ? `<span class="code">${r.note}</span>` : ''}</td></tr>`).join('')).join('')}</tbody></table></div>
    <h3 class="lgh">Les explications</h3><dl class="lgd">${Object.entries(LG).map(([k, v]) => `<dt><span class="code">${k}</span></dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <p class="file" style="margin-top:8px">If : courant de défaut minimal phase-PE en bout de ligne (Atelier) et If de Caneco. ΔU : chute de tension cumulée depuis le transformateur ; Caneco part de 0,47 % au TGBT (liaison calculée sur In = 231 A), l’Atelier de 0,26 % (courant du bilan).</p></section>
    <section class="parc"><h2>Ce qu’il faut en retenir</h2><ul class="keep">
      <li>À données égales, les deux outils trouvent le même courant d’emploi, la même chute de tension et le même Icc.</li>
      <li>Caneco choisit des appareils réels : leur calibre et leur seuil magnétique pèsent sur la section (critère CI), souvent vers le haut.</li>
      <li>Ses options par défaut (section mini 2,5 mm², déclassement en température, liaison sur In du transformateur, ks non cascadé) le rendent plus prudent en tête d’installation et parfois moins sur un calibre.</li>
      <li>Un résultat qui étonne se lit avec son critère, puis se corrige en amont ou par le type d’appareil : jamais en acceptant 2×3×300 mm² sur un départ de 33 A.</li></ul></section>
    <div class="nav2"><a class="btn" href="#lecon-17">Leçon 17 : Caneco face à l’Atelier</a><button class="btn primary" id="bDl3">Fichiers de saisie (.zip)</button></div>`;
  $('#bDl3').onclick = dlZip;
  if (!CFG.atelier) document.title = 'Caneco face à l’Atelier';
}
function mobileList(grp, num, tag) {
  return `<div class="mlist">${Object.entries(grp).map(([b, rs]) => `<h3 class="mgh">${b}</h3>` + rs.map(r => `<article class="mrow"><p class="mt"><b>${r.tag} ${esc(r.rep)}</b> <span>${esc(r.name || '')}${r.L ? ' · ' + Math.round(r.L) + ' m' : ''}</span>${tag(r.a.cable, r.c.cable)}</p>
    <dl><dt></dt><dd class="mhd">Atelier</dd><dd class="mhd">Caneco</dd>
    <dt>Câble</dt><dd>${esc(r.a.cable)}</dd><dd>${esc(r.c.cable)} <small>${esc(r.c.crit)}</small></dd>
    <dt>In</dt><dd>${num(r.a.inn)} A</dd><dd>${num(r.c.inn)} A</dd>
    <dt>ΔU</dt><dd>${num(r.a.tot, 2)} %</dd><dd>${num(r.c.tot, 2)} %</dd>
    <dt>If</dt><dd>${num(r.a.If, 0)} A</dd><dd>${r.c.If == null ? '–' : r.c.If + ' A'}</dd></dl>
    ${r.note ? `<p class="mw"><span class="code">${r.note}</span> ${esc(CMP.legend[r.note])}</p>` : ''}</article>`).join('')).join('')}</div>`;
}
function lesson(n) {
  const l = L[n - 1]; if (!l) return home();
  if (cur.n !== n) cur = { n, i: Math.min(st.step[n] || 0, l.etapes.length + 1) };
  st.last = n; save();
  main.innerHTML = `<div class="lhead"><p class="crumb">Niveau ${l.niv} · ${NV[l.niv - 1].t} — leçon ${n} sur ${L.length} · ${l.duree}</p><h1>${l.titre}</h1><p class="goal">${l.but}</p><p class="file">Affaire : <b>${l.fichier}</b></p></div>
    <div class="dots" id="dots"></div><div class="lgrid"><div class="pslot"></div><div><div id="cslot"></div><div class="nav" id="nav"></div></div></div>`;
  mountPlayer(main.querySelector('.pslot'));
  if (!CFG.atelier) document.title = 'Leçon ' + n + ' · ' + l.titre;
  show();
}
function show() {
  const l = L[cur.n - 1], N = l.etapes.length, i = cur.i;
  st.step[cur.n] = i; save();
  $('#dots').innerHTML = l.etapes.map((e, k) => `<button class="stp ${k === i ? 'cur' : k < i ? 'done' : ''}" data-i="${k}" aria-label="Étape ${k + 1} : ${esc(e.t)}">${k + 1}</button>`).join('') +
    `<button class="stp ${i === N ? 'cur' : i > N ? 'done' : ''}" data-i="${N}">Défi</button><button class="stp ${i === N + 1 ? 'cur' : ''}" data-i="${N + 1}">Bilan</button>`;
  const nav = $('#nav'), cs = $('#cslot');
  if (i < N) {
    const e = l.etapes[i];
    cs.innerHTML = `<article class="card"><p class="sn">Étape ${i + 1} sur ${N}</p><h2>${e.t}</h2>
      <h3>Pourquoi</h3><p>${e.why}</p><h3>Comment faire</h3><ol class="how">${e.how.map(h => `<li><span>${h}</span></li>`).join('')}</ol>
      <div class="see"><h3>Tu dois voir</h3><p>${e.see}</p></div>${e.trap ? `<details><summary>Si ça coince</summary><p>${e.trap}</p></details>` : ''}</article>`;
    nav.innerHTML = `<button class="btn" id="bPrev" ${i === 0 ? 'disabled' : ''}>Étape précédente</button><button class="btn primary" id="bNext">${i === N - 1 ? 'J’ai compris, au défi' : 'J’ai compris, étape suivante'}</button>`;
    playSc(e.sc);
  } else if (i === N) {
    cs.innerHTML = defiHTML(l.defi);
    nav.innerHTML = `<button class="btn" id="bPrev">Revoir l’étape ${N}</button><button class="btn primary" id="bNext">Voir le bilan</button>`;
    staticSc(l.etapes[N - 1].sc, 'À toi de jouer');
    bindDefi(l.defi);
  } else {
    st.done[cur.n] = true; save(); updProg();
    const nx = L[cur.n];
    cs.innerHTML = `<article class="card fin"><div class="tick">${CHECK.replace('16', '28').replace('16', '28')}</div><h2>${nx ? 'Leçon terminée' : 'Parcours terminé, bravo'}</h2><h3>À retenir</h3><ul>${l.retenir.map(r => `<li>${r}</li>`).join('')}</ul>
      ${l.atelier ? (CFG.atelier ? `<h3>Dans l’Atelier</h3><p class="golinks">${l.atelier.map(a => `<a class="btn" href="#" data-go="${a[0]}">${a[1]} →</a>`).join('')}</p>` : `<h3>Pour aller plus loin</h3><p>Dans l’Atelier conception BT : onglet${l.atelier.length > 1 ? 's' : ''} ${l.atelier.map(a => '« ' + a[1] + ' »').join(', ')}.</p>`) : ''}
      ${nx ? `<p style="margin-top:14px">Prochaine leçon : <b>${nx.titre}</b> (${nx.duree}).</p>` : '<p style="margin-top:14px">Tu sais créer une affaire, saisir une usine, la calculer, lire et corriger les résultats, et les comparer à ton propre calcul. Garde les fichiers de saisie comme modèle pour tes prochaines études.</p>'}</article>`;
    nav.innerHTML = `<button class="btn" id="bPrev">Revoir la leçon</button>${nx ? `<a class="btn primary" href="#lecon-${nx.n}">Leçon suivante</a>` : '<a class="btn primary" href="#comparaison">Voir les 45 départs</a>'}`;
    staticSc(l.etapes[N - 1].sc, 'Leçon terminée');
  }
  const p = $('#bPrev'), nx = $('#bNext');
  if (p) p.onclick = () => go(i === N + 1 ? 0 : i - 1);
  if (nx) nx.onclick = () => go(i + 1);
}
function go(i) { cur.i = i; show(); const t = document.querySelector('.lhead'); if (t && window.scrollY > t.offsetTop + 40) t.scrollIntoView({ block: 'start' }); }
$('#main').addEventListener('click', e => { const d = e.target.closest('.stp'); if (d) go(+d.dataset.i); const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); if (window.BT && BT.go) BT.go(g.dataset.go); } });

/* ---------- défis ---------- */
function defiHTML(d) {
  let body = '';
  if (d.k === 'num' || d.k === 'txt') body = `<div class="ans"><label for="dIn" style="position:absolute;left:-9999px">Ta réponse</label><input id="dIn" ${d.k === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off" placeholder="Ta réponse">${d.unit ? `<span class="unit">${d.unit}</span>` : ''}<button class="btn primary" id="dGo">Vérifier</button></div>`;
  if (d.k === 'qcm') body = `<div class="opts">${d.opts.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div>`;
  if (d.k === 'self') body = `<div style="margin-top:10px">${d.items.map((t, k) => `<label class="chk"><input type="checkbox" data-k="${k}"><span>${t}</span></label>`).join('')}</div>`;
  return `<article class="card defi"><p class="sn">Défi</p><h2>À toi de jouer</h2><p class="q">${d.q}</p>${body}<p class="fb" id="dFb" aria-live="polite"></p></article>`;
}
function bindDefi(d) {
  const fb = $('#dFb'); let tries = 0;
  const good = m => { fb.className = 'fb good'; fb.innerHTML = 'Bravo. ' + m; }, bad = m => { fb.className = 'fb bad'; fb.innerHTML = m; };
  if (d.k === 'num' || d.k === 'txt') {
    const inp = $('#dIn'), check = () => {
      const v = inp.value.trim(); if (!v) return;
      let ok; if (d.k === 'num') { const x = parseFloat(v.replace(/\s/g, '').replace(',', '.')); ok = isFinite(x) && Math.abs(x - d.ans) <= (d.tol || 0); } else ok = d.ans.includes(v.toLowerCase().replace(/\s+/g, ' '));
      tries++; if (ok) good(d.ok); else bad('Pas tout à fait. ' + (d.aide || '') + (tries >= 2 ? ` La réponse : <b>${d.k === 'num' ? String(d.ans).replace('.', ',') + (d.unit ? ' ' + d.unit : '') : d.ans[0].toUpperCase()}</b>. ${d.ok}` : ''));
    };
    $('#dGo').onclick = check; inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  }
  if (d.k === 'qcm') document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const k = +b.dataset.k; document.querySelectorAll('.opt').forEach(o => o.classList.remove('good', 'bad'));
    if (k === d.ok) { b.classList.add('good'); good(d.sol); } else { b.classList.add('bad'); bad('Non, essaie encore.' + (++tries >= 2 ? ' ' + d.sol : '')); }
  });
  if (d.k === 'self') document.querySelectorAll('.chk input').forEach(c => c.onchange = () => {
    const all = [...document.querySelectorAll('.chk input')].every(x => x.checked); if (all) good(d.ok); else { fb.className = 'fb'; fb.textContent = ''; }
  });
}

/* ---------- fichiers de saisie ---------- */
let dlP = null, saveId = 0;
const pend = {};
addEventListener('message', e => { const d = e.data; if (d && d.saveResult && pend[d.saveResult.id]) { pend[d.saveResult.id](d.saveResult); delete pend[d.saveResult.id]; } });
const viaParent = (filename, data) => new Promise(res => { const id = 'cnc' + (++saveId); pend[id] = res; window.parent.postMessage({ save: { id, filename, data } }, '*'); setTimeout(() => { if (pend[id]) { delete pend[id]; res({ saved: false, error: 'timeout' }); } }, 120000); });
async function zipBlob() { const r = await fetch(CFG.zip); if (!r.ok) throw { code: 'fetch' }; const b64 = (await r.text()).trim(), bin = atob(b64), bytes = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k); return new Blob([bytes], { type: 'application/zip' }); }
const getDL = () => dlP || (dlP = (window.claude && typeof window.claude.use === 'function') ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null));
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 6500); }
const FN = 'Saisie-Caneco-Mon-projet.zip', OKMSG = 'Fichiers enregistrés. Dézippe-les et ouvre LISEZMOI.txt.';
async function dlZip() {
  if (CFG.atelier) {
    try { const r = await viaParent(FN, await zipBlob()); if (r.saved) toast(OKMSG); else if (r.error !== 'declined') toast('Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.'); }
    catch (e) { toast('Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.'); }
    return;
  }
  const d = await getDL();
  if (!d) { toast('Le téléchargement n’est pas possible dans cette vue. Ouvre le tuto dans un navigateur, sur ton PC.'); return; }
  try { await d.save({ filename: FN, data: await zipBlob() }); toast(OKMSG); }
  catch (e) { const c = e && e.code; if (c === 'declined') return; toast(c === 'host_unavailable' ? 'Cette appli ne peut pas enregistrer de fichiers : ouvre le tuto dans un navigateur ou sur ton PC.' : c === 'rate_limited' ? 'Une demande est déjà ouverte : réessaie dans un instant.' : 'Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.'); }
}
$('#bDl').onclick = dlZip;
if (!CFG.atelier) setTimeout(getDL, 0);

/* ---------- routage et clavier ---------- */
function route() { openSide(false); const h = location.hash, m = /^#lecon-(\d+)$/.exec(h); if (m && L[+m[1] - 1]) lesson(+m[1]); else if (h === '#comparaison') compare(); else home(); window.scrollTo(0, 0); }
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (e.key === 'Escape') openSide(false);
  if (!cur.n || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const N = L[cur.n - 1].etapes.length;
  if (e.key === 'ArrowRight' && cur.i < N + 1) go(cur.i + 1);
  if (e.key === 'ArrowLeft' && cur.i > 0) go(cur.i - 1);
});
updProg(); route();
}
