{
const CFG = Object.assign({ atelier: false, zip: 'exercices-zip.txt' }, window.TUTO_CFG || {});
const L = window.LECONS, NV = window.NIVEAUX, $ = s => document.querySelector(s);
const main = $('#main'), player = $('#player');
const KEY = 'atelierbt-tuto-autocad';
try { if (localStorage.getItem(KEY) === null && localStorage.getItem('tuto-autocad-elec-1') !== null) { localStorage.setItem(KEY, localStorage.getItem('tuto-autocad-elec-1')); localStorage.removeItem('tuto-autocad-elec-1'); } } catch (e) {}
let st = { done: {}, step: {}, last: 0 };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.done) st = Object.assign(st, r); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

/* ---------- l'écran animé ---------- */
const scr = new ACAD.Screen($('#stage'), {
  say: h => { $('#mSay').innerHTML = h || '&nbsp;'; },
  cmd: (h, p, i) => { $('#mHist').textContent = h || ''; const ml = $('#mLine'); ml.textContent = (p || '') + ' '; const s = document.createElement('span'); s.textContent = i || ''; ml.appendChild(s); },
  step: n => { document.querySelectorAll('ol.how li').forEach((li, i) => li.classList.toggle('on', i === n - 1)); },
  note: t => { const e = $('#nt'); e.textContent = t || ''; e.classList.toggle('on', !!t); },
  key: k => { const e = $('#kc'); if (k) { e.textContent = k; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } else e.classList.remove('on'); },
  mouse: m => { const e = $('#ms'); if (!m) { e.classList.remove('on'); return; }
    const lab = { wheel: 'Molette', press: 'Molette enfoncée', dbl: 'Double-clic molette' }[m] || '';
    e.innerHTML = `<svg viewBox="0 0 34 50"><rect x="2" y="2" width="30" height="46" rx="15" fill="#f4f6f8" stroke="#6d7780" stroke-width="2"/><path d="M17 2v18" stroke="#6d7780" stroke-width="2"/><rect x="13.5" y="7" width="7" height="11" rx="3.5" fill="#ff5640"/></svg>${lab}`; e.classList.add('on'); }
});
let zoomPref = null, slow = false, paused = false, curSc = null;
function zoomW() { const W = $('.stagebox').clientWidth || 1000; const auto = W < 860 ? Math.max(560, W / 0.9) : 0; return zoomPref === 'full' ? 0 : zoomPref === 'zoom' ? Math.min(auto || 620, 620) : auto; }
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

/* ---------- parcours ---------- */
const CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function parcours(cur) {
  return NV.map(nv => `<section class="lv"><h3>Niveau ${nv.n} · ${nv.t}</h3><ol>${L.filter(l => l.niv === nv.n).map(l =>
    `<li><a href="#lecon-${l.n}" class="${st.done[l.n] ? 'done' : ''} ${l.n === cur ? 'cur' : ''}"><span class="num">${st.done[l.n] ? CHECK : l.n}</span><span>${l.titre}</span><span class="du">${l.duree}</span></a></li>`).join('')}</ol></section>`).join('');
}
function updProg() { const d = Object.keys(st.done).length; $('#prog').innerHTML = `<i><b style="width:${d / L.length * 100}%"></b></i>${d}/${L.length} leçons`; }
function openSide(o) { $('#side').classList.toggle('open', o); $('#veil').classList.toggle('on', o); $('#bSide').setAttribute('aria-expanded', o); if (o) { $('#sideList').innerHTML = parcours(cur.n); $('#bClose').focus(); } }
$('#bSide').onclick = () => openSide(true); $('#bClose').onclick = () => openSide(false); $('#veil').onclick = () => openSide(false);
$('#sideList').addEventListener('click', e => { if (e.target.closest('a')) openSide(false); });

/* ---------- vues ---------- */
let cur = { n: 0, i: 0 };
function home() {
  cur = { n: 0, i: 0 };
  const next = L.find(l => !st.done[l.n]) || L[0], resume = st.last && !st.done[st.last] ? L[st.last - 1] : next;
  main.innerHTML = `<section class="hero"><h1>AutoCAD 2022, un geste à la fois</h1>
    <p class="lead">Pour ouvrir le plan d’un client, y poser tes chemins de câbles et tes armoires, et sortir un PDF propre. Vingt-huit leçons courtes. Chaque étape te montre l’écran, où cliquer et quoi taper.</p></section>
    <div class="homegrid"><div class="pslot"></div>
    <div class="card"><h2>Comment ça marche</h2><ol class="steps3" style="margin-top:14px">
      <li><span><b>Regarde l’animation</b>Elle rejoue le geste en boucle, au ralenti si tu veux.</span></li>
      <li><span><b>Fais pareil dans AutoCAD</b>Garde cette page sur ton téléphone ou ton deuxième écran.</span></li>
      <li><span><b>Passe à l’étape suivante</b>Une seule action par étape, un petit défi à la fin de chaque leçon.</span></li></ol>
      <div class="cta" style="margin-top:18px"><a class="btn primary" href="#lecon-${resume.n}">${Object.keys(st.done).length ? 'Reprendre : leçon ' + resume.n : 'Commencer la leçon 1'}</a><button class="btn" id="bDl2">Fichiers d’exercice (.zip)</button></div>
      <p class="file" style="margin-top:12px">Télécharge-les une fois et dézippe-les dans un dossier, par exemple <b>Documents\\Tuto AutoCAD</b>.</p></div></div>
    <section class="parc"><h2>Le parcours</h2><p class="file">Sept niveaux. Fais-les dans l’ordre : chaque leçon s’appuie sur la précédente.</p><div class="lvgrid">${parcours(0)}</div></section>
    <p class="foot">Les écrans sont des schémas simplifiés d’AutoCAD 2022 en français : les textes exacts peuvent légèrement différer. Plans, sociétés et puissances sont fictifs. Ta progression est gardée dans ce navigateur seulement.</p>`;
  mountPlayer(main.querySelector('.pslot'));
  $('#bDl2').onclick = dlZip;
  playSc(window.DEMO); scr.say('Exemple : les deux bords d’un chemin de câbles, posés avec DECALER');
  if (!CFG.atelier) document.title = 'Tuto AutoCAD électricien';
}
function lesson(n) {
  const l = L[n - 1]; if (!l) return home();
  if (cur.n !== n) cur = { n, i: Math.min(st.step[n] || 0, l.etapes.length + 1) };
  st.last = n; save();
  main.innerHTML = `<div class="lhead"><p class="crumb">Niveau ${l.niv} · ${NV[l.niv - 1].t} — leçon ${n} sur ${L.length} · ${l.duree}</p><h1>${l.titre}</h1><p class="goal">${l.but}</p><p class="file">Fichier : <b>${l.fichier}</b></p></div>
    <div class="dots" id="dots"></div><div class="lgrid"><div class="pslot"></div><div><div id="cslot"></div><div class="nav" id="nav"></div></div></div>`;
  mountPlayer(main.querySelector('.pslot'));
  if (!CFG.atelier) document.title = 'Leçon ' + n + ' · ' + l.titre;
  show();
}
function show() {
  const l = L[cur.n - 1], N = l.etapes.length, i = cur.i;
  st.step[cur.n] = i; save();
  $('#dots').innerHTML = l.etapes.map((e, k) => `<button class="stp ${k === i ? 'cur' : k < i ? 'done' : ''}" data-i="${k}" aria-label="Étape ${k + 1} : ${ACAD.esc(e.t)}">${k + 1}</button>`).join('') +
    `<button class="stp ${i === N ? 'cur' : i > N ? 'done' : ''}" data-i="${N}">Défi</button><button class="stp ${i === N + 1 ? 'cur' : ''}" data-i="${N + 1}">Bilan</button>`;
  const nav = $('#nav'), cs = $('#cslot');
  if (i < N) {
    const e = l.etapes[i];
    cs.innerHTML = `<article class="card"><p class="sn">Étape ${i + 1} sur ${N}</p><h2>${e.t}</h2>
      <h3>À quoi ça sert</h3><p>${e.why}</p><h3>${e.howLabel || 'Comment faire'}</h3><ol class="how">${e.how.map(h => `<li><span>${h}</span></li>`).join('')}</ol>
      <div class="see"><h3>Tu dois voir</h3><p>${e.see}</p></div>${e.trap ? `<details><summary>Si ça coince</summary><p>${e.trap}</p></details>` : ''}</article>`;
    nav.innerHTML = `<button class="btn" id="bPrev" ${i === 0 ? 'disabled' : ''}>Étape précédente</button><button class="btn primary" id="bNext">${i === N - 1 ? 'J’ai compris, au défi' : 'J’ai compris, étape suivante'}</button>`;
    playSc(e.sc);
  } else if (i === N) {
    cs.innerHTML = defiHTML(l.defi);
    nav.innerHTML = `<button class="btn" id="bPrev">Revoir l’étape ${N}</button><button class="btn primary" id="bNext">Voir le bilan</button>`;
    staticSc(l.etapes[N - 1].sc, 'À toi de jouer, dans AutoCAD');
    bindDefi(l.defi);
  } else {
    st.done[cur.n] = true; save(); updProg();
    const nx = L[cur.n];
    cs.innerHTML = `<article class="card fin"><div class="tick">${CHECK.replace('16', '28').replace('16', '28')}</div><h2>${nx ? 'Leçon terminée' : 'Parcours terminé, bravo'}</h2><h3>À retenir</h3><ul>${l.retenir.map(r => `<li>${r}</li>`).join('')}</ul>
      ${l.atelier ? (CFG.atelier ? `<h3>Dans l’Atelier</h3><p class="golinks">${l.atelier.map(a => `<a class="btn" href="#" data-go="${a[0]}">${a[1]} →</a>`).join('')}</p>` : `<h3>Pour aller plus loin</h3><p>Dans l’Atelier conception BT : onglet${l.atelier.length > 1 ? 's' : ''} ${l.atelier.map(a => '« ' + a[1] + ' »').join(', ')}.</p>`) : ''}
      ${nx ? `<p style="margin-top:14px">Prochaine leçon : <b>${nx.titre}</b> (${nx.duree}).</p>` : '<p style="margin-top:14px">Tu sais maintenant ouvrir le plan du client, y poser ton réseau, le mettre en page et le tenir à jour. Garde le corrigé 09 sous la main pour tes premiers vrais plans.</p>'}</article>`;
    nav.innerHTML = `<button class="btn" id="bPrev">Revoir la leçon</button>${nx ? `<a class="btn primary" href="#lecon-${nx.n}">Leçon suivante</a>` : '<a class="btn primary" href="#accueil">Retour à l’accueil</a>'}`;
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
  if (d.k === 'num' || d.k === 'txt') body = `<div class="ans"><label class="sr" for="dIn" style="position:absolute;left:-9999px">Ta réponse</label><input id="dIn" ${d.k === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off" placeholder="Ta réponse">${d.unit ? `<span class="unit">${d.unit}</span>` : ''}<button class="btn primary" id="dGo">Vérifier</button></div>`;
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

/* ---------- fichiers d'exercice ---------- */
let dlP = null, saveId = 0;
const pend = {};
addEventListener('message', e => { const d = e.data; if (d && d.saveResult && pend[d.saveResult.id]) { pend[d.saveResult.id](d.saveResult); delete pend[d.saveResult.id]; } });
const viaParent = (filename, data) => new Promise(res => { const id = 'acad' + (++saveId); pend[id] = res; window.parent.postMessage({ save: { id, filename, data } }, '*'); setTimeout(() => { if (pend[id]) { delete pend[id]; res({ saved: false, error: 'timeout' }); } }, 120000); });
async function zipBlob() { const r = await fetch(CFG.zip); if (!r.ok) throw { code: 'fetch' }; const b64 = (await r.text()).trim(), bin = atob(b64), bytes = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k); return new Blob([bytes], { type: 'application/zip' }); }
const getDL = () => dlP || (dlP = (window.claude && typeof window.claude.use === 'function') ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null));
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 6500); }
async function dlZip() {
  const OKMSG = 'Fichiers enregistrés. Dézippe-les dans un dossier, par exemple Documents\\Tuto AutoCAD.';
  if (CFG.atelier) {
    try { const r = await viaParent('Exercices-AutoCAD-electricien.zip', await zipBlob()); if (r.saved) toast(OKMSG); else if (r.error !== 'declined') toast('Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.'); }
    catch (e) { toast('Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.'); }
    return;
  }
  const d = await getDL();
  if (!d) { toast('Le téléchargement n’est pas possible dans cette vue. Ouvre le tuto dans un navigateur, sur ton PC.'); return; }
  try {
    await d.save({ filename: 'Exercices-AutoCAD-electricien.zip', data: await zipBlob() });
    toast(OKMSG);
  } catch (e) {
    const c = e && e.code; if (c === 'declined') return;
    toast(c === 'host_unavailable' ? 'Cette appli ne peut pas enregistrer de fichiers : ouvre le tuto dans un navigateur ou sur ton PC.' : c === 'rate_limited' ? 'Une demande est déjà ouverte : réessaie dans un instant.' : 'Le téléchargement n’a pas abouti. Réessaie depuis un navigateur, sur ton PC.');
  }
}
$('#bDl').onclick = dlZip;
if (!CFG.atelier) setTimeout(getDL, 0);

/* ---------- routage et clavier ---------- */
function route() { openSide(false); const m = /^#lecon-(\d+)$/.exec(location.hash); if (m && L[+m[1] - 1]) lesson(+m[1]); else home(); window.scrollTo(0, 0); }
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
