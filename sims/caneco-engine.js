/* Écran Caneco BT 2018 simplifié et animé, piloté par des scripts d'actions (voir lecons.js). */
window.CANECO = (function () {
  'use strict';
  const Y = { MENU: 18, TB1: 34, TB2: 52, ENV: 70, ET: 84, SUB: 100, BODY: 116, REP: 566, ST: 600, END: 620 };
  const X = { L: 118, C: 120, R: 842 };
  const RED = '#ff5640';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = p => p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
  const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
  const tw = (t, px) => String(t).length * px * 0.56;

  const MENUS = [['Fichier', 6], ['Edition', 50], ['Affichage', 96], ['Insertion', 156], ['Sources', 214], ['Distributions', 266], ['Circuits', 344], ['Outils', 400], ['Fenêtre', 444], ['?', 496]];
  const COLS = {
    g: [['rep', 'Repère', 74], ['style', 'Style', 62], ['cont', 'Contenu', 58], ['nb', 'Nb', 22], ['conso', 'Consommation', 76], ['L', 'Longueur', 50], ['prot', 'Protection', 88], ['des', 'Désignation', 176], ['du', 'DU Max', 44], ['kp', 'K Prox.', 44]],
    d: [['rep', 'Repère', 70], ['des', 'Désignation', 160], ['cab', 'Type Câble', 92], ['du', 'DU Max', 44], ['kt', 'K Temp.', 46], ['kp', 'K Prox.', 46], ['ku', 'K Utilisation', 72], ['kf', 'K Foison.', 56], ['ks', 'K Simult.', 54], ['cos', 'Cos Phi', 46]],
  };
  const NUMCOL = { nb: 1, L: 1, du: 1, kt: 1, kp: 1, ku: 1, kf: 1, ks: 1, cos: 1 };

  function Screen(svg, hooks) {
    this.svg = svg; this.h = hooks || {}; this.tok = null; this.S = null; this.T = {};
    svg.setAttribute('viewBox', '0 0 1000 620'); this.cam = [0, 0, 1000, 620]; this.camT = this.cam.slice(); this.zoomW = 0;
    this.reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => { const t = this.camT, k = this.reduce ? 1 : 0.13; let mv = false; for (let i = 0; i < 4; i++) { const d = t[i] - this.cam[i]; if (Math.abs(d) > 0.4) { this.cam[i] += d * k; mv = true; } else if (d) { this.cam[i] = t[i]; mv = true; } } if (mv) this.svg.setAttribute('viewBox', this.cam.map(v => v.toFixed(1)).join(' ')); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  const P = Screen.prototype;

  P.reset = function (sc) {
    this.S = {
      view: sc.view || 'vide', file: sc.file === undefined ? 'Usine Mon projet - Atelier BT.afr' : sc.file, dist: sc.dist || 'TGBT', distD: sc.distD || '', et: Object.assign({ cons: '', disp: '' }, sc.et || {}),
      sub: Object.assign({ v: '', l: '', d: '' }, sc.sub || {}), tree: clone(sc.tree) || [], rows: clone(sc.rows) || [], cols: sc.cols || 'g', unif: clone(sc.unif) || null, ug: clone(sc.ug) || null,
      res: clone(sc.res) || null, rtab: sc.rtab || 'Résultats', rep: clone(sc.rep) || [], dlg: clone(sc.dlg) || null, dlg2: clone(sc.dlg2) || null, menu: null, tip: null, edit: null, sel: sc.sel == null ? -1 : sc.sel, selCol: sc.selCol || null,
      hl: null, note: null, ripples: [], cur: { x: sc.cx || 600, y: sc.cy || 330 }, busy: sc.busy || '', env: sc.env !== false, doc: sc.doc !== false, curves: clone(sc.curves) || null,
    };
    this.dlgRect = null; this.menuRect = null;
    if (this.h.note) this.h.note(null); if (this.h.key) this.h.key(null);
    this.render();
  };

  /* ---------------- rendu ---------------- */
  const txt = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 11}" fill="${o.c || '#1b1f24'}" font-weight="${o.b ? 700 : 400}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.f ? ` font-family="${o.f}"` : ''}>${esc(t)}</text>`; };
  const box = (x, y, w, h, f, s, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || '#fff'}" stroke="${s || '#a9b2ba'}" stroke-width="1"${r ? ` rx="${r}"` : ''}/>`;
  const icon = (x, y, k) => {
    // petites icônes génériques de barre d'outils
    let o = box(x, y, 15, 15, '#f2f4f6', '#c3cad1', 2);
    const g = { doc: `<path d="M${x + 4} ${y + 3}h5l3 3v7h-8z" fill="#fff" stroke="#6b757d"/>`, open: `<path d="M${x + 3} ${y + 5}h4l1 1h5v6h-10z" fill="#ffd36b" stroke="#a5822a"/>`, save: `<rect x="${x + 3.5}" y="${y + 3.5}" width="8" height="8" fill="#4d7fbf"/><rect x="${x + 5}" y="${y + 4}" width="5" height="3" fill="#fff"/>`,
      grid: `<path d="M${x + 3} ${y + 4}h9M${x + 3} ${y + 7.5}h9M${x + 3} ${y + 11}h9M${x + 6} ${y + 3}v9" stroke="#2f6fd0"/>`, uni: `<path d="M${x + 3} ${y + 4}h9M${x + 5} ${y + 4}v8M${x + 10} ${y + 4}v8" stroke="#1b1f24"/>`, ug: `<path d="M${x + 7.5} ${y + 3}v4M${x + 3} ${y + 7}h9M${x + 4} ${y + 7}v5M${x + 11} ${y + 7}v5" stroke="#2e8b57"/>`,
      calc: `<text x="${x + 7.5}" y="${y + 11.5}" font-size="9" fill="#2f6fd0" text-anchor="middle" font-weight="700">√x</text>`, bolt: `<path d="M${x + 9} ${y + 2}l-5 7h3l-2 5 6-8h-3z" fill="#f5b400" stroke="#8a6500" stroke-width=".6"/>`,
      cut: `<path d="M${x + 4} ${y + 4}l7 8M${x + 11} ${y + 4}l-7 8" stroke="#6b757d"/>`, undo: `<path d="M${x + 4} ${y + 8}a4 4 0 1 1 3 4" fill="none" stroke="#6b757d"/>`, print: `<rect x="${x + 3}" y="${y + 6}" width="9" height="5" fill="#9aa4ad"/><rect x="${x + 5}" y="${y + 3}" width="5" height="3" fill="#fff" stroke="#6b757d" stroke-width=".6"/>` }[k] || '';
    return o + g;
  };

  P.render = function () {
    const S = this.S, T = this.T = {}; if (!S) return;
    let o = `<defs><clipPath id="cnC"><rect x="${X.C}" y="${Y.BODY}" width="${X.R - X.C - 2}" height="${Y.REP - Y.BODY}"/></clipPath></defs>`;
    o += `<rect width="1000" height="620" fill="#f0f0f0"/>`;
    // barre de titre
    o += `<rect width="1000" height="${Y.MENU}" fill="#fff"/><rect x="5" y="4" width="10" height="10" rx="2" fill="#d33a2c"/>` + txt(20, 13, 'Caneco-BT 2018' + (S.file ? '  -  [' + S.file + ']' : ''), { s: 10.5 });
    o += txt(930, 13, '—      ▢      ✕', { s: 10.5, c: '#444' });
    // menus
    o += `<rect y="${Y.MENU}" width="1000" height="16" fill="#fafafa"/>`;
    MENUS.forEach(([m, x]) => { const w = tw(m, 11) + 10, on = S.menu && S.menu.at === 'm:' + m; o += (on ? `<rect x="${x - 3}" y="${Y.MENU + 1}" width="${w}" height="14" fill="#cce4f7" stroke="#99c9ef"/>` : '') + txt(x + 2, Y.MENU + 12, m, { s: 11 }); T['m:' + m] = { x: x - 3, y: Y.MENU + 1, w, h: 14, l: 'le menu ' + m }; });
    // barre d'outils 1
    o += `<rect y="${Y.TB1}" width="1000" height="18" fill="#f3f3f3"/>`;
    [['doc', 'new'], ['open', 'open'], ['save', 'save'], ['cut', ''], ['doc', ''], ['print', ''], ['undo', ''], ['grid', 'tableur'], ['uni', 'uni'], ['ug', 'ug'], ['bolt', 'selec']].forEach(([k, id], i) => { const x = 6 + i * 20 + (i > 6 ? 30 : 0) + (i > 9 ? 60 : 0); o += icon(x, Y.TB1 + 1.5, k); if (id) T['tb:' + id] = { x, y: Y.TB1 + 1, w: 16, h: 16, l: { new: 'le bouton Nouveau', open: 'le bouton Ouvrir', save: 'le bouton Enregistrer', tableur: 'le bouton Tableur', uni: 'le bouton Unifilaire tableau', ug: 'le bouton Unifilaire général', selec: 'le bouton Sélectivité (F12)' }[id] }; });
    // barre d'outils 2 : source et distribution
    o += `<rect y="${Y.TB2}" width="1000" height="18" fill="#f3f3f3"/>`;
    o += box(30, Y.TB2 + 2, 92, 14, '#f7f7f7', '#c7cdd2') + txt(34, Y.TB2 + 12.5, 'Source Normale', { s: 10, c: '#777' }) + txt(114, Y.TB2 + 12.5, '▾', { s: 9, c: '#777' });
    o += box(130, Y.TB2 + 2, 110, 14, '#fff', '#a9b2ba') + txt(134, Y.TB2 + 12.5, S.doc ? S.dist : '', { s: 10.5 }) + txt(232, Y.TB2 + 12.5, '▾', { s: 9 });
    T['dist'] = { x: 130, y: Y.TB2 + 2, w: 110, h: 14, l: 'la liste des distributions' };
    [['grid', 0], ['calc', 'calc'], ['bolt', 0]].forEach(([k, id], i) => { const x = 252 + i * 20; o += icon(x, Y.TB2 + 1.5, k); if (id) T['tb:' + id] = { x, y: Y.TB2 + 1, w: 16, h: 16, l: 'le bouton Calcul' }; });
    // environnement
    if (S.env) o += `<rect y="${Y.ENV}" width="1000" height="14" fill="#f7f7f7"/>` + txt(8, Y.ENV + 10.5, 'Environnement de travail : FRA     France', { s: 9.5, c: '#555' }) + txt(290, Y.ENV + 10.5, 'Thème d’affichage :  Etat des circuits', { s: 9.5, c: '#555' });
    if (!S.doc) { o += this.viewSVG(); }
    else {
      // barre Etude
      o += `<rect y="${Y.ET}" width="1000" height="16" fill="#2a63b3"/>` + txt(6, Y.ET + 12, 'Etude', { s: 11, c: '#fff', b: 1 }) + txt(122, Y.ET + 12, 'Distribution : ' + S.dist + (S.distD ? ' / ' + S.distD : ' /'), { s: 11, c: '#fff', b: 1 });
      if (S.et.cons) o += txt(560, Y.ET + 12, 'Consommation : ' + S.et.cons, { s: 9.5, c: '#fff' });
      if (S.et.disp) o += txt(994, Y.ET + 12, 'Disponibilité : ' + S.et.disp, { s: 9.5, c: '#fff', a: 'end' });
      // sous-barre
      o += `<rect y="${Y.SUB}" width="1000" height="16" fill="#f5f5f5"/>` + box(122, Y.SUB + 2, 26, 12, '#eee', '#bbb') + txt(125, Y.SUB + 11, 'A/A▾', { s: 8.5 });
      o += box(154, Y.SUB + 2, 74, 12, '#fff', '#bbb') + txt(191, Y.SUB + 11, 'Nouveau circuit', { s: 9, a: 'middle' }); T['b:newc'] = { x: 154, y: Y.SUB + 2, w: 74, h: 12, l: 'le bouton Nouveau circuit' };
      o += box(234, Y.SUB + 2, 80, 12) + txt(238, Y.SUB + 11, 'Tous les styles', { s: 9 }) + txt(306, Y.SUB + 11, '▾', { s: 8 });
      o += box(320, Y.SUB + 2, 76, 12) + txt(324, Y.SUB + 11, S.sub.v, { s: 9 }) + box(402, Y.SUB + 2, 36, 12) + txt(434, Y.SUB + 11, S.sub.l, { s: 9, a: 'end' }) + box(444, Y.SUB + 2, 396, 12) + txt(448, Y.SUB + 11, S.sub.d, { s: 9 });
      // arbre
      o += `<rect x="0" y="${Y.BODY}" width="${X.L}" height="${Y.REP - Y.BODY}" fill="#fff" stroke="#c9d0d6"/>` + `<rect x="0" y="${Y.BODY}" width="${X.L}" height="13" fill="#eef1f4"/>` + txt(4, Y.BODY + 10, 'Liste des dossiers', { s: 9 }) + txt(110, Y.BODY + 10, '×', { s: 9 });
      S.tree.forEach((it, i) => { const y = Y.BODY + 26 + i * 13, x = 6 + (it.l || 0) * 9; if (it.w) o += `<path d="M${x} ${y} l4 -8 l4 8z" fill="#f5c400" stroke="#8a6d00" stroke-width=".5"/>`; o += `<rect x="${x + (it.w ? 10 : 0)}" y="${y - 8}" width="8" height="7" fill="${it.f ? '#f2c94c' : '#7aa7d9'}"/>` + txt(x + (it.w ? 21 : 11), y - 1, it.t, { s: 9, b: it.on }); T['tree:' + (it.id || it.t)] = { x, y: y - 10, w: 104 - x, h: 12, l: '« ' + it.t + ' » dans l’arbre' }; });
      // zone centrale
      o += `<rect x="${X.C}" y="${Y.BODY}" width="${X.R - X.C - 2}" height="${Y.REP - Y.BODY}" fill="#fff" stroke="#c9d0d6"/>`;
      o += `<g clip-path="url(#cnC)">` + this.viewSVG() + `</g>`;
      T['zone:centre'] = { x: X.C, y: Y.BODY, w: X.R - X.C - 2, h: Y.REP - Y.BODY, l: 'la vue centrale' };
      // panneau de droite
      o += this.resSVG();
      // rapport
      o += `<rect x="0" y="${Y.REP}" width="1000" height="${Y.ST - Y.REP}" fill="#fff" stroke="#c9d0d6"/>`;
      T['zone:rep'] = { x: 2, y: Y.REP + 1, w: 996, h: Y.ST - Y.REP - 2, l: 'le rapport de calcul' };
      S.rep.slice(-3).forEach((r, i) => { const y = Y.REP + 11 + i * 10.5; o += txt(10, y, r[0], { s: 9, c: '#1f4fb4', b: 1 }) + txt(110, y, r[1], { s: 9, c: r[2] || '#1f4fb4' }); });
    }
    // barre d'état
    o += `<rect y="${Y.ST}" width="1000" height="20" fill="#f0f0f0" stroke="#d0d0d0"/>` + txt(8, Y.ST + 14, S.busy || 'Prêt', { s: 9.5, c: '#444' }) + txt(860, Y.ST + 14, 'NUM', { s: 9.5, c: '#444' }) + txt(940, Y.ST + 14, '100 %', { s: 9.5, c: '#444' });
    if (S.curves) o += this.curvesSVG();
    if (S.dlg) o += this.dlgSVG(S.dlg, 1);
    if (S.dlg2) o += this.dlgSVG(S.dlg2, 2);
    if (S.menu) o += this.menuSVG();
    if (S.tip) { const r = this.T[S.tip.at]; if (r) { const w = Math.min(300, tw(S.tip.t, 10) + 14), x = Math.min(990 - w, r.x + 6), y = r.y + r.h + 4; o += `<rect x="${x}" y="${y}" width="${w}" height="18" fill="#ffffe1" stroke="#767676"/>` + txt(x + 6, y + 12.5, S.tip.t, { s: 10 }); } }
    if (S.hl) { const r = this.tgtRect(S.hl); if (r) o += `<rect x="${r.x - 4}" y="${r.y - 4}" width="${r.w + 8}" height="${r.h + 8}" rx="5" fill="none" stroke="${RED}" stroke-width="3"/>`; }
    S.ripples.forEach(rp => { o += `<circle cx="${rp.x}" cy="${rp.y}" r="${5 + rp.p * 18}" fill="none" stroke="${RED}" stroke-width="2.6" opacity="${1 - rp.p}"/>`; });
    const c = S.cur; o += `<path d="M${c.x} ${c.y} l0 17 l4.5 -4.5 l3.6 8 l2.7 -1.3 l-3.6 -8 l6.3 0 Z" fill="#fff" stroke="#111" stroke-width="1.2"/>`;
    this.svg.innerHTML = inl(o); this.camTarget();
  };

  /* --- vues centrales --- */
  P.viewSVG = function () {
    const S = this.S, T = this.T, x0 = X.C, y0 = Y.BODY; let o = '';
    if (!S.doc) { // pas de document : fond + page d'accueil
      o += `<rect x="0" y="${Y.ET}" width="1000" height="${Y.ST - Y.ET}" fill="#fff"/>`;
      if (S.view === 'accueil') {
        o += `<rect x="300" y="170" width="400" height="260" rx="10" fill="#666a6e"/>`;
        const tiles = [['Panorama des fonctionnalités'], ['Comment débuter votre projet'], ['Principe et traitement de la', 'filiation'], ['Comment raccorder un inverseur', 'de source'], ['Principe et traitement des', 'onduleurs'], ['Présentation de la solution', 'BIMelec']];
        tiles.forEach((t, i) => { const x = 318 + (i % 3) * 124, y = 200 + Math.floor(i / 3) * 112; o += `<rect x="${x}" y="${y}" width="114" height="100" fill="#f4f4f4"/><circle cx="${x + 57}" cy="${y + 40}" r="13" fill="#d9d9d9"/><path d="M${x + 53} ${y + 33}l11 7-11 7z" fill="#fff"/><rect x="${x}" y="${y + 76}" width="114" height="24" fill="#fff"/>` + t.map((ln, k) => txt(x + 4, y + 86 + k * 9, ln, { s: 7.2, b: 1 })).join(''); T['tile:' + i] = { x, y, w: 114, h: 100, l: 'la vidéo « ' + t.join(' ') + ' »' }; });
      }
      return o;
    }
    if (S.view === 'vide') return `<rect x="${x0}" y="${y0}" width="${X.R - x0}" height="${Y.REP - y0}" fill="#eceff2"/>`;
    if (S.view === 'tableur') {
      const cols = COLS[S.cols], rh = 13; let x = x0 + 18;
      o += `<rect x="${x0}" y="${y0}" width="${X.R - x0}" height="${rh}" fill="#e8e8e8"/>`;
      const cx = {}; cols.forEach(([k, l, w]) => { cx[k] = [x, w]; const on = S.selCol === k; o += `<rect x="${x}" y="${y0}" width="${w}" height="${rh}" fill="${on ? '#f6c879' : '#e8e8e8'}" stroke="#c4c4c4"/>` + txt(x + w / 2, y0 + 10, l, { s: 9, a: 'middle' }); T['col:' + k] = { x, y: y0, w, h: rh, l: 'la colonne « ' + l + ' »' }; x += w; });
      for (let r = 0; r < 33; r++) {
        const y = y0 + rh + r * rh, row = S.rows[r], selR = S.sel === r;
        o += `<rect x="${x0}" y="${y}" width="18" height="${rh}" fill="${selR ? '#f6c879' : '#e8e8e8'}" stroke="#c4c4c4"/>` + txt(x0 + 9, y + 10, r + 1, { s: 8.5, a: 'middle' });
        T['rh:' + r] = { x: x0, y, w: 18, h: rh, l: 'la ligne ' + (r + 1) };
        o += `<rect x="${x0 + 18}" y="${y}" width="${x - x0 - 18}" height="${rh}" fill="${r % 2 ? '#fff' : '#fffde3'}"/>`;
        cols.forEach(([k, l, w]) => {
          const [cxx] = cx[k]; o += `<rect x="${cxx}" y="${y}" width="${w}" height="${rh}" fill="none" stroke="#e2e2e2"/>`;
          T['c:' + r + ':' + k] = { x: cxx, y, w, h: rh, l: 'la cellule ' + l + ' de la ligne ' + (r + 1) };
          if (row) { let v = row[k]; if (S.edit && S.edit.r === r && S.edit.k === k) v = S.edit.v; if (v != null && v !== '') { const num = NUMCOL[k] || (k === 'L'); o += txt(num ? cxx + w - 3 : cxx + 3, y + 10, v, { s: 9, c: row.red === false ? '#1b1f24' : (row.c || '#d61f1f'), a: num ? 'end' : null }); } }
          if (S.edit && S.edit.r === r && S.edit.k === k) o += `<rect x="${cxx + .5}" y="${y + .5}" width="${w - 1}" height="${rh - 1}" fill="none" stroke="#111" stroke-width="1.6"/>`;
        });
      }
      return o;
    }
    if (S.view === 'unif') {
      const U = S.unif || { cols: [] }, cw = 51, rows = 11; let o2 = '';
      o += `<rect x="${x0}" y="${y0}" width="${X.R - x0}" height="12" fill="#e8e8e8"/>`;
      for (let c = 0; c < 14; c++) { const x = x0 + 18 + c * cw; o += `<rect x="${x}" y="${y0}" width="${cw}" height="12" fill="${U.sel === c ? '#f6c879' : '#e8e8e8'}" stroke="#c4c4c4"/>` + txt(x + 3, y0 + 9.5, c + 1, { s: 8 }); }
      const rh = [14, 16, 16, 16, 16, 16, 16, 16, 16, 16, 52]; let yy = y0 + 12;
      rh.forEach((h, i) => { o += `<rect x="${x0}" y="${yy}" width="18" height="${h}" fill="${i === 10 && U.sel != null ? '#f6c879' : '#e8e8e8'}" stroke="#c4c4c4"/>` + txt(x0 + 9, yy + h / 2 + 3, i + 1, { s: 8, a: 'middle' }); yy += h; });
      const top = y0 + 12, barY = top + 6, n = U.cols.length;
      o += `<line x1="${x0 + 18 + 4}" y1="${barY}" x2="${x0 + 18 + n * cw}" y2="${barY}" stroke="#111" stroke-width="2.4"/>`;
      U.cols.forEach((cl, c) => {
        const xm = x0 + 18 + c * cw + cw / 2, col = cl.c || '#111';
        o2 += txt(xm - 20, top + 24, cl.p || '', { s: 7.5, c: col }) + txt(xm - 20, top + 32, cl.cal || '', { s: 7.5, c: col });
        o2 += `<line x1="${xm}" y1="${barY}" x2="${xm}" y2="${top + 150}" stroke="${col}" stroke-width="1.1"/><line x1="${xm - 5}" y1="${top + 20}" x2="${xm + 4}" y2="${top + 12}" stroke="${col}" stroke-width="1.4"/>`;
        o2 += `<path d="M${xm - 4} ${top + 132}l8 -3M${xm - 4} ${top + 136}l8 -3M${xm - 4} ${top + 140}l8 -3" stroke="${col}"/>`;
        const ry = top + 158; o2 += cl.k === 'M' ? `<circle cx="${xm}" cy="${ry}" r="6" fill="#fff" stroke="${col}"/><text x="${xm}" y="${ry + 3}" font-size="7" text-anchor="middle" fill="${col}">M</text>` : cl.k === 'E' ? `<circle cx="${xm}" cy="${ry}" r="6" fill="#fff" stroke="${col}"/><path d="M${xm - 4} ${ry - 4}l8 8M${xm + 4} ${ry - 4}l-8 8" stroke="${col}"/>` : cl.k === 'T' ? `<rect x="${xm - 6}" y="${ry - 6}" width="12" height="12" fill="#fff" stroke="${col}"/><path d="M${xm - 3} ${ry + 3}l6 -6" stroke="${col}"/>` : `<path d="M${xm - 5} ${ry - 4}h10l-5 9z" fill="#fff" stroke="${col}"/>`;
        o2 += `<text x="${xm + 3}" y="${top + 222}" font-size="8.5" fill="${col}" font-weight="700" transform="rotate(-90 ${xm + 3} ${top + 222})">${esc('=' + cl.rep)}</text>`;
        T['uc:' + c] = { x: xm - cw / 2 + 2, y: top + 168, w: cw - 4, h: 58, l: 'la colonne du circuit ' + cl.rep };
        if (U.sel === c) o2 += `<rect x="${xm - cw / 2 + 1}" y="${top + 168}" width="${cw - 2}" height="58" fill="none" stroke="#111" stroke-width="1.6"/>`;
      });
      return o + o2;
    }
    if (S.view === 'ug') {
      const G = S.ug || { boxes: [], lines: [] };
      o += `<rect x="${x0}" y="${y0}" width="${X.R - x0}" height="${Y.REP - y0}" fill="#fff"/>`;
      for (let x = x0; x < X.R; x += 37) o += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${Y.REP}" stroke="#eef0f2"/>`;
      for (let y = y0; y < Y.REP; y += 17) o += `<line x1="${x0}" y1="${y}" x2="${X.R}" y2="${y}" stroke="#eef0f2"/>`;
      (G.bars || []).forEach(b => { o += `<line x1="${b[0]}" y1="${b[1]}" x2="${b[2]}" y2="${b[1]}" stroke="#111" stroke-width="2.4"/>`; });
      (G.lines || []).forEach(l => { o += `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="${l[4] || '#111'}" stroke-width="1.1"/>`; });
      (G.boxes || []).forEach((b, i) => {
        const f = { g: '#c6e3c4', b: '#b8d4ef', k: '#bdbdbd', r: '#f4c7c3' }[b.c || 'g'], h = b.h || (b.lines.length * 8.5 + 6);
        o += `<rect x="${b.x}" y="${b.y}" width="${b.w || 56}" height="${h}" fill="${f}" stroke="#555" stroke-width=".7"/>`;
        b.lines.forEach((t, j) => { o += txt(b.x + 2, b.y + 9 + j * 8.5, t, { s: 7.2, c: j === 0 ? '#c0291d' : '#222', b: j === 0 }); });
        if (b.id) T['ug:' + b.id] = { x: b.x, y: b.y, w: b.w || 56, h, l: 'le cartouche ' + b.id };
      });
      return o;
    }
    return o;
  };

  /* --- panneau Résultats --- */
  P.resSVG = function () {
    const S = this.S, T = this.T, x = X.R, w = 1000 - X.R; let o = `<rect x="${x}" y="${Y.SUB}" width="${w}" height="${Y.REP - Y.SUB}" fill="#fff" stroke="#c9d0d6"/>`;
    ['Résultats', 'Bibliothèques'].forEach((t, i) => { const xx = x + 4 + i * 58, on = S.rtab === t; o += `<rect x="${xx}" y="${Y.SUB + 2}" width="56" height="13" fill="${on ? '#fff' : '#eef1f4'}" stroke="#c9d0d6"/>` + txt(xx + 28, Y.SUB + 11.5, t, { s: 8.6, a: 'middle', b: on }); T['rt:' + t] = { x: xx, y: Y.SUB + 2, w: 56, h: 13, l: 'l’onglet ' + t }; });
    T['zone:res'] = { x: x + 2, y: Y.SUB + 18, w: w - 4, h: Y.REP - Y.SUB - 20, l: 'le panneau Résultats' };
    const R = S.res; if (!R || S.rtab !== 'Résultats') return o;
    let y = Y.SUB + 30; o += txt(x + 6, y, R.t || '', { s: 9 }); y += 12;
    if (R.e) { o += txt(x + 6, y, R.e, { s: 9.5, b: 1, c: /conforme/.test(R.e) && !/non/.test(R.e) ? '#1f4fb4' : '#d61f1f' }); y += 6; }
    o += `<rect x="${x + 4}" y="${y}" width="${w - 8}" height="12" fill="#eef1f4" stroke="#c9d0d6"/>` + txt(x + 50, y + 9.5, 'Libellé', { s: 8.8, b: 1, a: 'middle' }) + txt(x + 124, y + 9.5, 'Valeur', { s: 8.8, b: 1, a: 'middle' }); y += 12;
    (R.r || []).forEach((r, i) => { const on = R.hi && R.hi.includes(r[0]); o += `<rect x="${x + 4}" y="${y}" width="${w - 8}" height="11" fill="${on ? '#fff1c2' : '#fff'}" stroke="#eceff2"/>` + txt(x + 92, y + 8.6, r[0], { s: 8.4, a: 'end', c: r[2] === 'g' ? '#999' : '#333' }) + txt(x + 96, y + 8.6, r[1], { s: 8.4, c: r[2] === 'o' ? '#e07b00' : r[2] === 'r' ? '#d61f1f' : '#1f4fb4' }); T['rr:' + r[0]] = { x: x + 4, y, w: w - 8, h: 11, l: 'la ligne « ' + r[0] + ' »' }; y += 11; });
    return o;
  };

  /* --- courbes de sélectivité --- */
  P.curvesSVG = function () {
    const C = this.S.curves, x = C.x || 300, y = C.y || 140, w = 300, h = 190; let o = `<rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" opacity=".2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e9e9e9" stroke="#888"/>` + txt(x + 6, y + 11, C.title, { s: 9 }) + txt(x + w - 8, y + 11, '×', { s: 10, a: 'end' });
    const gx = x + 26, gy = y + 26, gw = w - 40, gh = h - 50; o += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#fff" stroke="#999"/>` + txt(x + w / 2, y + 23, C.msg || '', { s: 9, c: '#d61f1f', a: 'middle' });
    for (let i = 1; i < 6; i++) { o += `<line x1="${gx + i * gw / 6}" y1="${gy}" x2="${gx + i * gw / 6}" y2="${gy + gh}" stroke="#ddd"/><line x1="${gx}" y1="${gy + i * gh / 6}" x2="${gx + gw}" y2="${gy + i * gh / 6}" stroke="#ddd"/>`; }
    o += txt(gx - 4, gy + 8, 't(s)', { s: 7.5, a: 'end' }) + txt(gx + gw, gy + gh + 10, 'Ik(kA)', { s: 7.5, a: 'end' });
    (C.c || []).forEach(cv => { const pts = cv.p.map(q => (gx + q[0] * gw).toFixed(1) + ',' + (gy + q[1] * gh).toFixed(1)).join(' '); o += `<polyline points="${pts}" fill="none" stroke="${cv.col || '#1d2fb8'}" stroke-width="1.6"/>` + txt(gx + cv.l[0] * gw, gy + cv.l[1] * gh, cv.t, { s: 7.5, c: cv.col || '#1d2fb8' }); });
    (C.v || []).forEach(v => { o += `<line x1="${gx + v[0] * gw}" y1="${gy}" x2="${gx + v[0] * gw}" y2="${gy + gh}" stroke="#333" stroke-dasharray="3 3"/>` + txt(gx + v[0] * gw + 2, gy + gh - 4 - (v[2] || 0), v[1], { s: 7 }); });
    this.T['curves'] = { x, y, w, h, l: 'les courbes de sélectivité' }; this.curRect = { x, y, w, h };
    return o;
  };

  /* --- menus et listes déroulantes --- */
  P.menuSVG = function () {
    const m = this.S.menu, a = this.T[m.at] || { x: 300, y: 40, w: 100, h: 14 }; const items = m.items;
    const w = Math.max(m.w || 0, a.w + 8, ...items.map(t => typeof t === 'string' ? tw(t, 11) + 60 : tw(t.t, 11) + (t.sc ? tw(t.sc, 11) + 50 : 60)));
    const ih = m.dd ? 13 : 17, h = items.reduce((s, t) => s + (t === '-' ? 7 : ih), 4);
    const x = Math.min(a.x, 996 - w), y = m.dd ? a.y + a.h : a.y + a.h + 1;
    this.menuRect = { x, y, w, h };
    let o = `<rect x="${x + 3}" y="${y + 3}" width="${w}" height="${h}" fill="#000" opacity=".18"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${m.dd ? '#fff' : '#f2f2f2'}" stroke="#a0a0a0"/>`;
    let yy = y + 2;
    items.forEach((it, i) => {
      if (it === '-') { o += `<line x1="${x + (m.dd ? 2 : 28)}" y1="${yy + 3.5}" x2="${x + w - 4}" y2="${yy + 3.5}" stroke="#d0d0d0"/>`; yy += 7; return; }
      const t = typeof it === 'string' ? it : it.t, dis = it.dis, on = i === m.i;
      o += `<rect x="${x + 2}" y="${yy}" width="${w - 4}" height="${ih}" fill="${on ? (m.dd ? '#0078d7' : '#cce4f7') : 'none'}"/>` + txt(x + (m.dd ? 5 : 30), yy + ih - 4, t, { s: m.dd ? 10 : 11, c: on && m.dd ? '#fff' : dis ? '#a0a0a0' : '#1b1f24' });
      if (it.sc) o += txt(x + w - 10, yy + ih - 4, it.sc, { s: 10.5, a: 'end', c: '#555' }); if (it.sub) o += txt(x + w - 10, yy + ih - 4, '›', { s: 12, a: 'end' });
      this.T['mi:' + i] = { x: x + 2, y: yy, w: w - 4, h: ih, l: '« ' + t + ' »' }; this.T['mi:' + t] = this.T['mi:' + i]; yy += ih;
    });
    return o;
  };

  /* --- boîtes de dialogue génériques ---
     d = { t:'titre', w, h, x?, y?, head:{t,s,ok}, tabs:[], tab, it:[ ... ], b:['OK','Annuler'], main:'OK' } ; coordonnées des éléments relatives à la boîte */
  P.dlgSVG = function (d, lvl) {
    const w = d.w || 520, h = d.h || 360, x = d.x != null ? d.x : Math.round(500 - w / 2), y = d.y != null ? d.y : Math.round(Y.BODY + (Y.REP - Y.BODY - h) / 2);
    if (lvl === 1 || !this.dlgRect || lvl === 2) this.dlgRect = { x, y, w, h };
    const T = this.T; let o = `<rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" fill="#000" opacity=".22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f0f0f0" stroke="#7a7a7a"/>`;
    o += `<rect x="${x}" y="${y}" width="${w}" height="18" fill="#fff"/>` + txt(x + 8, y + 13, d.t, { s: 10.5 }) + txt(x + w - 10, y + 13, '✕', { s: 10, a: 'end', c: '#444' });
    let cy = y + 18;
    if (d.head) { o += `<rect x="${x}" y="${cy}" width="${w}" height="26" fill="#fff"/><circle cx="${x + 14}" cy="${cy + 13}" r="7" fill="none" stroke="#2a63b3" stroke-width="1.3"/>` + txt(x + 30, cy + 12, d.head.t, { s: 12.5, b: 1, c: '#1d3fb3' }) + txt(x + 34, cy + 22, d.head.s || '', { s: 9.5, c: '#1d3fb3' }); const ok = d.head.ok; if (ok != null) o += ok ? `<circle cx="${x + w - 16}" cy="${cy + 13}" r="7" fill="#2e9d47"/><path d="M${x + w - 20} ${cy + 13}l3 3 5-6" stroke="#fff" stroke-width="1.8" fill="none"/>` : `<circle cx="${x + w - 16}" cy="${cy + 13}" r="7" fill="#e0342a"/><path d="M${x + w - 19} ${cy + 10}l6 6M${x + w - 13} ${cy + 10}l-6 6" stroke="#fff" stroke-width="1.8"/>`; T['d:etat'] = { x: x + w - 24, y: cy + 5, w: 16, h: 16, l: 'le voyant d’état' }; cy += 26; }
    if (d.tabs) { let tx = x + 6; d.tabs.forEach(t => { const tw2 = tw(t, 9.5) + 12, on = t === d.tab; o += `<rect x="${tx}" y="${cy + (on ? 1 : 3)}" width="${tw2}" height="${on ? 15 : 13}" fill="${on ? '#fff' : '#e6e6e6'}" stroke="#b5b5b5"/>` + txt(tx + tw2 / 2, cy + 12, t, { s: 9.5, a: 'middle', b: on }); T['dt:' + t] = { x: tx, y: cy + 1, w: tw2, h: 15, l: 'l’onglet « ' + t + ' »' }; tx += tw2 + 1; }); cy += 16; o += `<rect x="${x + 4}" y="${cy}" width="${w - 8}" height="${y + h - cy - 34}" fill="#fafafa" stroke="#c8c8c8"/>`; }
    const bx = x, by = y;
    (d.it || []).forEach(it => {
      const X0 = bx + (it.x || 0), Y0 = by + (it.y || 0), id = 'd:' + (it.id || it.l || it.t);
      switch (it.k) {
        case 'sec': o += `<rect x="${X0}" y="${Y0}" width="${tw(it.t, 10) + 16}" height="13" rx="2" fill="#9ea5ab"/>` + txt(X0 + 5, Y0 + 10, it.t, { s: 10, c: '#fff', b: 1 }) + `<line x1="${X0 + tw(it.t, 10) + 20}" y1="${Y0 + 7}" x2="${bx + (it.x2 || (d.w || 520) - 12)}" y2="${Y0 + 7}" stroke="#8d9399"/>`; break;
        case 'f': { const lw = it.lw == null ? 70 : it.lw, fw = it.w || 70; if (it.l) o += txt(X0, Y0 + 10, it.l, { s: 9.8 }); const on = it.on; o += `<rect x="${X0 + lw}" y="${Y0}" width="${fw}" height="14" fill="${it.dis ? '#e8e8e8' : '#fff'}" stroke="${on ? '#0078d7' : '#a7a7a7'}" stroke-width="${on ? 1.6 : 1}"/>` + txt(it.al === 'l' ? X0 + lw + 4 : X0 + lw + fw - (it.dd || it.sp ? 15 : 4), Y0 + 10.5, it.v, { s: 9.8, a: it.al === 'l' ? null : 'end', c: it.dis ? '#888' : '#1b1f24', b: it.sel }); if (it.sel) o += `<rect x="${X0 + lw + 2}" y="${Y0 + 2}" width="${fw - (it.dd ? 16 : 4)}" height="10" fill="#0078d7" opacity=".18"/>`; if (it.dd) o += `<rect x="${X0 + lw + fw - 12}" y="${Y0 + 1}" width="11" height="12" fill="#f2f2f2"/>` + txt(X0 + lw + fw - 6.5, Y0 + 10.5, '▾', { s: 9, a: 'middle' }); if (it.sp) o += `<rect x="${X0 + lw + fw - 11}" y="${Y0 + 1}" width="10" height="12" fill="#f2f2f2" stroke="#c4c4c4" stroke-width=".6"/><path d="M${X0 + lw + fw - 8.5} ${Y0 + 6}l2.5 -3 2.5 3z M${X0 + lw + fw - 8.5} ${Y0 + 8}l2.5 3 2.5 -3z" fill="#444"/>`; if (it.more) o += box(X0 + lw + fw + 2, Y0 + 1, 12, 12, '#f2f2f2', '#a7a7a7') + txt(X0 + lw + fw + 8, Y0 + 9, '…', { s: 9, a: 'middle' }); T[id] = { x: X0 + lw, y: Y0, w: fw, h: 14, l: 'le champ « ' + (it.l || it.id) + ' »' }; if (it.more) T[id + '…'] = { x: X0 + lw + fw + 2, y: Y0 + 1, w: 12, h: 12, l: 'le bouton « … »' }; break; }
        case 'chk': o += `<rect x="${X0}" y="${Y0 + 1}" width="11" height="11" fill="#fff" stroke="#555"/>` + (it.on ? `<path d="M${X0 + 2} ${Y0 + 6}l3 3 5-6" stroke="#1b1f24" stroke-width="1.6" fill="none"/>` : '') + (it.l ? txt(X0 + 15, Y0 + 10, it.l, { s: 9.8 }) : ''); T[id] = { x: X0 - 1, y: Y0, w: 13 + (it.l ? tw(it.l, 9.8) + 4 : 0), h: 13, l: 'la case « ' + (it.l || it.tipL || it.id) + ' »' }; break;
        case 'rad': o += `<circle cx="${X0 + 5}" cy="${Y0 + 6}" r="5" fill="#fff" stroke="#555"/>` + (it.on ? `<circle cx="${X0 + 5}" cy="${Y0 + 6}" r="2.6" fill="#1b1f24"/>` : '') + txt(X0 + 14, Y0 + 10, it.l, { s: 9.8 }); T[id] = { x: X0, y: Y0, w: tw(it.l, 9.8) + 16, h: 12, l: '« ' + it.l + ' »' }; break;
        case 'txt': o += txt(X0, Y0 + 10, it.t, { s: it.s || 9.8, b: it.b, c: it.c, a: it.a }); if (it.id) { const ww = tw(it.t, it.s || 9.8); T[id] = { x: it.a === 'middle' ? X0 - ww / 2 : X0, y: Y0, w: ww, h: 13, l: '« ' + it.t + ' »' }; } break;
        case 'grp': o += `<rect x="${X0}" y="${Y0}" width="${it.w}" height="${it.h}" fill="none" stroke="#c0c0c0"/>` + (it.t ? `<rect x="${X0 + 6}" y="${Y0 - 6}" width="${tw(it.t, 10) + 8}" height="12" fill="#f0f0f0"/>` + txt(X0 + 10, Y0 + 3, it.t, { s: 10, b: 1 }) : ''); break;
        case 'ico': o += it.v === 'i' ? `<circle cx="${X0 + 12}" cy="${Y0 + 12}" r="12" fill="#1e6fd0"/>` + txt(X0 + 12, Y0 + 17, 'i', { s: 15, c: '#fff', b: 1, a: 'middle' }) : it.v === '?' ? `<circle cx="${X0 + 12}" cy="${Y0 + 12}" r="12" fill="#1e6fd0"/>` + txt(X0 + 12, Y0 + 17, '?', { s: 15, c: '#fff', b: 1, a: 'middle' }) : it.v === '!' ? `<path d="M${X0 + 12} ${Y0}l12 22h-24z" fill="#f5c400"/>` + txt(X0 + 12, Y0 + 19, '!', { s: 14, b: 1, a: 'middle' }) : `<circle cx="${X0 + 12}" cy="${Y0 + 12}" r="12" fill="#e0342a"/><path d="M${X0 + 7} ${Y0 + 7}l10 10M${X0 + 17} ${Y0 + 7}l-10 10" stroke="#fff" stroke-width="2.4"/>`; break;
        case 'list': { const lh = it.lh || 12; o += box(X0, Y0, it.w, it.h, '#fff', '#a7a7a7'); (it.items || []).forEach((t, i) => { const yy = Y0 + 2 + i * lh; if (yy + lh > Y0 + it.h) return; const s = typeof t === 'string' ? { t } : t, on = it.sel === i; if (s.h) { o += txt(X0 + 6, yy + lh - 3, s.t, { s: 9.4, c: '#1d3fb3' }) + `<line x1="${X0 + tw(s.t, 9.4) + 12}" y1="${yy + lh / 2}" x2="${X0 + it.w - 14}" y2="${yy + lh / 2}" stroke="#9aa9d6"/>`; return; } o += `<rect x="${X0 + 2}" y="${yy}" width="${it.w - 4}" height="${lh}" fill="${on ? '#0078d7' : 'none'}"/>`; (s.c || [s.t]).forEach((cv, j) => { o += txt(X0 + 6 + (it.cx ? it.cx[j] : 0), yy + lh - 3, cv, { s: 9.2, c: on ? '#fff' : (s.col || '#1b1f24'), b: s.b }); }); T[id + ':' + i] = { x: X0 + 2, y: yy, w: it.w - 4, h: lh, l: '« ' + (s.c ? s.c[0] : s.t) + ' »' }; }); T[id] = { x: X0, y: Y0, w: it.w, h: it.h, l: 'la liste' }; break; }
        case 'grid': { const cols = it.cols, lh = it.lh || 12; let cx = X0; o += box(X0, Y0, it.w || cols.reduce((a, c) => a + c[1], 0), it.h || (it.rows.length + 1) * lh + 2, '#fff', '#a7a7a7'); cols.forEach(([n, cw2]) => { o += `<rect x="${cx}" y="${Y0}" width="${cw2}" height="${lh}" fill="#efefef" stroke="#cfcfcf"/>` + txt(cx + cw2 / 2, Y0 + lh - 3, n, { s: 8.6, a: 'middle' }); cx += cw2; });
          it.rows.forEach((r, i) => { const yy = Y0 + lh + i * lh, on = it.sel === i; let xx = X0; if (on) o += `<rect x="${X0}" y="${yy}" width="${cx - X0}" height="${lh}" fill="${it.selc || '#9cc7f0'}"/>`; cols.forEach(([n, cw2, al], j) => { const v = r[j]; if (v != null) o += txt(al === 'l' ? xx + 3 : xx + cw2 - 3, yy + lh - 3, v, { s: 8.6, a: al === 'l' ? null : 'end', c: (it.rc && it.rc[i]) || '#1b1f24' }); o += `<rect x="${xx}" y="${yy}" width="${cw2}" height="${lh}" fill="none" stroke="#ececec"/>`; xx += cw2; }); T[id + ':' + i] = { x: X0, y: yy, w: cx - X0, h: lh, l: 'la ligne ' + r[0] }; });
          T[id] = { x: X0, y: Y0, w: cx - X0, h: (it.rows.length + 1) * lh, l: 'le tableau' }; break; }
        case 'log': o += box(X0, Y0, it.w, it.h, '#fff', '#a7a7a7'); (it.lines || []).forEach((t, i) => { o += txt(X0 + 4, Y0 + 11 + i * 11, t, { s: 9, c: /n’ont pas|Erreur/.test(t) ? '#c0291d' : '#1b1f24' }); }); T[id] = { x: X0, y: Y0, w: it.w, h: it.h, l: 'le journal' }; break;
        case 'btn': { const bw = it.w || Math.max(52, tw(it.t, 10) + 18); o += `<rect x="${X0}" y="${Y0}" width="${bw}" height="15" rx="2" fill="#e1e1e1" stroke="#adadad"/>` + txt(X0 + bw / 2, Y0 + 11, it.t, { s: 10, a: 'middle' }); T['d:' + it.t] = { x: X0, y: Y0, w: bw, h: 15, l: 'le bouton « ' + it.t + ' »' }; break; }
        case 'bar': o += box(X0, Y0, it.w, 8, '#e6e6e6', '#bbb') + `<rect x="${X0 + 1}" y="${Y0 + 1}" width="${(it.w - 2) * (it.p || 0)}" height="6" fill="#06b025"/>`; break;
        case 'pick': o += `<rect x="${X0}" y="${Y0}" width="20" height="22" fill="#fff" stroke="#bbb"/><path d="M${X0 + 5} ${Y0 + 4}h7l3 3v11h-10z" fill="#fff" stroke="#c0291d"/>` + txt(X0 + 10, Y0 + 32, it.t, { s: 9, a: 'middle', c: it.on ? '#fff' : '#1b1f24' }); T[id] = { x: X0 - 26, y: Y0, w: 72, h: 36, l: '« ' + it.t + ' »' }; if (it.on) o += `<rect x="${X0 - 26}" y="${Y0 + 24}" width="72" height="12" fill="#0078d7" opacity=".85"/>` + txt(X0 + 10, Y0 + 33, it.t, { s: 9, a: 'middle', c: '#fff' }); break;
      }
    });
    if (d.b) { let bx2 = x + w - 10; const bh = 15; d.b.slice().reverse().forEach(b => { const bw = Math.max(52, tw(b, 10) + 18); bx2 -= bw; const main = b === d.main; o += `<rect x="${bx2}" y="${y + h - bh - 10}" width="${bw}" height="${bh}" rx="2" fill="${main ? '#e5f1fb' : '#e1e1e1'}" stroke="${main ? '#0078d7' : '#adadad'}" stroke-width="${main ? 1.4 : 1}"/>` + txt(bx2 + bw / 2, y + h - 10 - 4, b, { s: 10, a: 'middle', c: (d.dis || []).includes(b) ? '#a0a0a0' : '#1b1f24' }); T['d:' + b] = { x: bx2, y: y + h - bh - 10, w: bw, h: bh, l: 'le bouton « ' + b + ' »' }; bx2 -= 7; }); }
    return o;
  };

  P.camTarget = function () {
    const S = this.S; if (!this.zoomW || !S) { this.camT = [0, 0, 1000, 620]; return; }
    let fw = this.zoomW, fx = S.cur.x, fy = S.cur.y;
    const r = (S.dlg || S.dlg2) && this.dlgRect ? this.dlgRect : (S.curves ? this.curRect : null);
    if (r) { fw = Math.min(1000, Math.max(fw, r.w + 24, (r.h + 24) / 0.62)); fx = r.x + r.w / 2; fy = r.y + r.h / 2; }
    else if (!S.menu && (S.hl || S.focus) && this.tgtRect(S.hl || S.focus)) { const h = this.tgtRect(S.hl || S.focus); fw = Math.min(1000, Math.max(fw, h.w + 60, (h.h + 60) / 0.62)); fx = h.x + h.w / 2; fy = h.y + h.h / 2; }
    else if (S.menu && this.menuRect) { const m = this.menuRect; fx = Math.max(m.x + m.w / 2, fx - 60); fy = m.y + m.h / 2; fw = Math.max(fw, (m.h + 50) / 0.62); }
    const fh = fw * 0.62, x = Math.max(0, Math.min(1000 - fw, fx - fw / 2)), y = Math.max(0, Math.min(620 - fh, fy - fh / 2));
    this.camT = [x, y, fw, fh];
  };
  P.setZoom = function (w) { this.zoomW = w; this.camTarget(); };
  function inl(o) { return o.replace(/<text([^>]*)>/g, (m, at) => { const g = n => { const r = new RegExp(' ' + n + '="([^"]*)"').exec(at); return r ? r[1] : null; }; return '<text' + at + ' style="font-family:' + (g('font-family') || 'Segoe UI,Arial,sans-serif') + ';font-size:' + (g('font-size') || 11) + 'px;font-weight:' + (g('font-weight') || 400) + ';fill:' + (g('fill') || '#1b1f24') + ';stroke:none">'; }); }

  /* ---------------- cibles ---------------- */
  P.tgtRect = function (t) { if (Array.isArray(t)) return { x: t[0] - 8, y: t[1] - 8, w: 16, h: 16 }; return this.T[t] || null; };
  P.tgtPt = function (t) { if (Array.isArray(t)) return t; const r = this.T[t]; if (!r) return [this.S.cur.x, this.S.cur.y]; return [r.x + Math.min(r.w / 2, 40), r.y + r.h / 2 + 2]; };

  /* ---------------- moteur ---------------- */
  P.sleep = function (ms, tok) { if (tok.instant) return Promise.resolve(); return new Promise(res => { const t0 = performance.now(); let acc = 0, last = t0; const f = now => { if (tok.stop) return res(); const dt = now - last; last = now; if (!tok.pause) acc += dt * (tok.speed || 1); if (acc >= ms) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
  P.tween = function (ms, fn, tok) { if (tok.instant) { fn(1); return Promise.resolve(); } return new Promise(res => { let el = 0, last = performance.now(); const f = now => { if (tok.stop) return res(); const dt = now - last; last = now; if (!tok.pause) el += dt * (tok.speed || 1); const p = Math.min(1, el / ms); fn(ease(p)); this.render(); if (p >= 1) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
  P.say = function (h) { if (this.h.say) this.h.say(h); };
  const findIt = (d, id) => d && (d.it || []).find(z => z.id === id || z.l === id);

  P.act = async function (a, tok) {
    const S = this.S, k = a[0];
    if (k === 'cur') S.focus = null; else if (k === 'hl' && !Array.isArray(a[1])) S.focus = a[1];
    switch (k) {
      case 'cur': { const tp = this.tgtPt(a[1]), x0 = S.cur.x, y0 = S.cur.y; await this.tween(a[2] || 650, p => { S.cur.x = lerp(x0, tp[0], p); S.cur.y = lerp(y0, tp[1], p); }, tok); break; }
      case 'click': case 'dbl': { for (let n = 0; n < (k === 'dbl' ? 2 : 1); n++) { const rp = { x: S.cur.x, y: S.cur.y, p: 0 }; S.ripples.push(rp); await this.tween(230, p => { rp.p = p; }, tok); S.ripples.splice(S.ripples.indexOf(rp), 1); } this.render(); if (a[1]) this.say(a[1]); break; }
      case 'hl': S.hl = a[1]; this.render(); if (a[2]) this.say(a[2]); break;
      case 'unhl': S.hl = null; this.render(); break;
      case 'say': this.say(a[1]); break;
      case 'step': if (this.h.step) this.h.step(a[1]); break;
      case 'w': await this.sleep(a[1], tok); break;
      case 'note': S.note = a[1]; if (this.h.note) this.h.note(a[1]); break;
      case 'noteoff': S.note = null; if (this.h.note) this.h.note(null); break;
      case 'key': { this.say(a[2] || ('Appuie sur <kbd>' + esc(a[1]) + '</kbd>')); if (this.h.key) this.h.key(a[1]); await this.sleep(1000, tok); if (this.h.key) this.h.key(null); break; }
      case 'menu': S.menu = Object.assign({ at: a[1], items: a[2], i: -1 }, a[3] || {}); this.render(); break;
      case 'dd': S.menu = { at: a[1], items: a[2], i: a[3] == null ? -1 : a[3], dd: true, w: a[4] }; this.render(); break;
      case 'mpick': S.menu.i = a[1]; this.render(); break;
      case 'menuoff': S.menu = null; this.menuRect = null; this.render(); break;
      case 'dlg': S.dlg = clone(a[1]); this.render(); break;
      case 'dlg2': S.dlg2 = clone(a[1]); this.render(); break;
      case 'dlgoff': S.dlg = null; this.dlgRect = null; this.render(); break;
      case 'dlg2off': S.dlg2 = null; this.dlgRect = null; this.render(); break;
      case 'dset': { const d = a[3] ? S.dlg2 : S.dlg, z = findIt(d, a[1]); if (z) Object.assign(z, a[2]); this.render(); break; }
      case 'dmod': { const d = a[2] ? S.dlg2 : S.dlg; Object.assign(d, a[1]); this.render(); break; }
      case 'dtab': S.dlg.tab = a[1]; if (a[2]) S.dlg.it = clone(a[2]); this.render(); break;
      case 'dtype': { const d = a[3] ? S.dlg2 : S.dlg, z = findIt(d, a[1]); this.say(a[4] || ('Tape <kbd>' + esc(a[2]) + '</kbd>')); z.v = ''; z.on = true; z.sel = false; for (const ch of a[2]) { z.v += ch; this.render(); await this.sleep(105, tok); } await this.sleep(220, tok); z.on = false; this.render(); break; }
      case 'view': S.view = a[1]; if (a[2]) Object.assign(S, clone(a[2])); this.render(); break;
      case 'set': Object.assign(S, clone(a[1])); this.render(); break;
      case 'rset': { const r = S.rows[a[1]] || (S.rows[a[1]] = {}); Object.assign(r, a[2]); this.render(); break; }
      case 'rows': S.rows = clone(a[1]); this.render(); break;
      case 'sel': S.sel = a[1]; S.selCol = a[2] || null; this.render(); break;
      case 'edit': S.edit = { r: a[1], k: a[2], v: a[3] == null ? '' : a[3] }; this.render(); break;
      case 'etype': { this.say(a[2] || ('Tape <kbd>' + esc(a[1]) + '</kbd>')); for (const ch of a[1]) { S.edit.v += ch; this.render(); await this.sleep(105, tok); } await this.sleep(200, tok); break; }
      case 'ecommit': { const e = S.edit; if (e) { const r = S.rows[e.r] || (S.rows[e.r] = {}); r[e.k] = a[1] != null ? a[1] : e.v; } S.edit = null; this.render(); break; }
      case 'paste': { // a[1] = ligne, a[2] = objet de valeurs ; remplissage colonne par colonne
        this.say(a[3] || 'Colle avec <kbd>Ctrl</kbd> + <kbd>V</kbd>'); if (this.h.key) this.h.key('Ctrl + V'); const r = S.rows[a[1]] || (S.rows[a[1]] = {}); for (const [kk, v] of Object.entries(a[2])) { r[kk] = v; this.render(); await this.sleep(70, tok); } await this.sleep(500, tok); if (this.h.key) this.h.key(null); break; }
      case 'res': S.res = clone(a[1]); this.render(); break;
      case 'rhi': if (S.res) S.res.hi = a[1]; this.render(); break;
      case 'rep': S.rep = clone(a[1]); this.render(); break;
      case 'tree': S.tree = clone(a[1]); this.render(); break;
      case 'tip': S.tip = { at: a[1], t: a[2] }; this.render(); break;
      case 'tipoff': S.tip = null; this.render(); break;
      case 'unif': S.unif = Object.assign(S.unif || {}, clone(a[1])); this.render(); break;
      case 'curves': S.curves = clone(a[1]); this.render(); break;
      case 'busy': S.busy = a[1]; this.render(); break;
      default: console.warn('action inconnue', k);
    }
  };

  P.play = async function (sc) {
    this.stop(); const tok = this.tok = { stop: false, pause: false, speed: this.speed || 1 };
    while (!tok.stop) {
      this.reset(sc); if (this.h.step) this.h.step(0); this.say(sc.intro || '');
      for (const a of sc.a) { if (tok.stop) return; await this.act(a, tok); }
      await this.sleep(2600, tok);
    }
  };
  P.stop = function () { if (this.tok) this.tok.stop = true; };
  P.pause = function (b) { if (this.tok) this.tok.pause = b; };
  P.finalState = async function (sc) { this.stop(); const tok = this.tok = { stop: false, instant: true }; this.reset(sc); for (const a of sc.a) { if (tok.stop) return; await this.act(a, tok); } if (this.h.key) this.h.key(null); if (this.h.note) this.h.note(null); this.S.hl = null; this.S.ripples = []; this.S.tip = null; this.render(); };
  return { Screen, esc, COLS };
})();
