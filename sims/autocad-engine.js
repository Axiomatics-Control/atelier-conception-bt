/* Écran AutoCAD simplifié et animé, piloté par des scripts d'actions (voir lecons.js). */
window.ACAD = (function () {
  'use strict';
  const Y = { TAB: 30, RB: 52, FT: 112, DA: 134, DB: 506, CMD: 506, LT: 562, ST: 584, END: 620 };
  const DAH = Y.DB - Y.DA;
  const COL = { cross: '#e9edf1', sel: '#5aa0ff', snap: '#ffd23f', hl: '#ff5640', rubber: '#e9edf1' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = p => p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;

  /* ---------------- fonds : plan d'atelier du client (mm) ---------------- */
  const WALLS = [[-200, -200, 15000, 0], [19000, -200, 26000, 0], [27000, -200, 36200, 0], [-200, 18000, 3000, 18200], [4000, 18000, 36200, 18200], [-200, 0, 0, 18000], [36000, 0, 36200, 18000],
    [0, 4300, 4400, 4500], [5400, 4300, 6000, 4500], [5800, 0, 6000, 4300]];
  const PARTS = [[29900, 9000, 30000, 18000], [30000, 9000, 31000, 9100], [32000, 9000, 36000, 9100], [30000, 13450, 33500, 13550], [34400, 13450, 36000, 13550]];
  const MACH = [[8000, 1800, 4000, 2500, 'Presse P1'], [8000, 5400, 4000, 2500, 'Presse P2'], [20000, 1800, 3500, 2500, 'Centre d’usinage CU1'], [24500, 1800, 3500, 2500, 'Centre d’usinage CU2'],
    [20500, 5600, 3000, 1500, 'Tour T1'], [1000, 5600, 1500, 1000, 'Compresseur'], [24000, 11800, 2000, 1000, 'Contrôle qualité'], [2000, 16000, 12000, 800, 'Convoyeur C1']];
  function plan(o) {
    o = o || {}; const g = o.grey, out = [], dx = o.robotDx || 0;
    const wc = g ? '#6f7a84' : '#dfe4e8', mc = g ? '#5f6a74' : '#4fc3f7', tc = g ? '#6f7a84' : '#b9c3cc', ac = g ? '#3c4650' : '#4e5964';
    [0, 6000, 12000, 18000, 24000, 30000, 36000].forEach((x, i) => { out.push({ t: 'line', p: [[x, -1200], [x, 19300]], c: ac, dash: [12, 4, 2, 4], g: 'bg' }); if (!o.noBub) out.push({ t: 'text', p: [x, 19700], txt: 'ABCDEFG'[i], h: 520, c: ac, a: 'middle', g: 'bg' }); });
    [0, 9000, 18000].forEach((y, i) => { out.push({ t: 'line', p: [[-1200, y], [37300, y]], c: ac, dash: [12, 4, 2, 4], g: 'bg' }); if (!o.noBub) out.push({ t: 'text', p: [-1700, y - 180], txt: '123'[i], h: 520, c: ac, a: 'middle', g: 'bg' }); });
    WALLS.forEach(r => out.push({ t: 'rect', r, c: wc, f: g ? '#3a434c' : '#5b6670', g: 'bg' }));
    PARTS.forEach(r => out.push({ t: 'rect', r, c: wc, g: 'bg' }));
    for (const x of [0, 6000, 12000, 18000, 24000, 30000, 36000]) for (const y of [0, 9000, 18000]) out.push({ t: 'rect', r: [x - 200, y - 200, x + 200, y + 200], c: wc, f: g ? '#56616b' : '#9aa5ae', g: 'bg' });
    MACH.forEach(m => { out.push({ t: 'rect', r: [m[0], m[1], m[0] + m[2], m[1] + m[3]], c: mc, g: 'bg' }); out.push({ t: 'text', p: [m[0] + m[2] / 2, m[1] + m[3] / 2 - 120], txt: m[4], h: 260, c: mc, a: 'middle', g: 'bg' }); });
    out.push({ t: 'rect', r: [13500 + dx, 11000, 18500 + dx, 15000], c: mc, g: 'bg' }, { t: 'circle', c0: [16000 + dx, 13000], rr: 450, c: mc, g: 'bg' }, { t: 'text', p: [16000 + dx, 14400], txt: 'Cellule robot R1', h: 260, c: mc, a: 'middle', g: 'bg' });
    if (o.ebav) out.push({ t: 'rect', r: [2000, 11000, 4500, 12500], c: mc, g: 'bg' }, { t: 'text', p: [3250, 11650], txt: 'Ébavureuse E1', h: 260, c: mc, a: 'middle', g: 'bg' });
    out.push({ t: 'arc', c0: [5400, 4500], rr: 1000, a0: 90, a1: 180, c: g ? '#5d7a62' : '#66d17a', g: 'bg' }, { t: 'line', p: [[5400, 4500], [5400, 5500]], c: g ? '#5d7a62' : '#66d17a', g: 'bg' });
    out.push({ t: 'arc', c0: [27000, -200], rr: 1000, a0: 180, a1: 270, c: g ? '#5d7a62' : '#66d17a', g: 'bg' }, { t: 'line', p: [[27000, -200], [27000, -1200]], c: g ? '#5d7a62' : '#66d17a', g: 'bg' });
    out.push({ t: 'line', p: [[15000, -100], [19000, -100]], c: g ? '#5d7a62' : '#66d17a', g: 'bg' });
    out.push({ t: 'text', p: [2900, 2400], txt: 'LOCAL ÉLECTRIQUE', h: 300, c: tc, a: 'middle', g: 'bg' }, { t: 'text', p: [21000, 10200], txt: 'ATELIER DE PRODUCTION', h: 450, c: tc, a: 'middle', g: 'bg' });
    if (o.cart) { out.push({ t: 'rect', r: [24200, -6400, 36200, -3200], c: wc, g: 'bg' }, { t: 'text', p: [24500, -4200], txt: 'Plan du rez-de-chaussée — Indice ' + (o.cart), h: 380, c: tc, g: 'bg' }); }
    return out;
  }
  function local() {
    const c = '#dfe4e8';
    return [[-200, -200, 6000, 0], [-200, 0, 0, 4500], [5800, 0, 6000, 2400], [5800, 3400, 6000, 4500], [-200, 4500, 6000, 4700]].map(r => ({ t: 'rect', r, c, f: '#5b6670', g: 'bg' }))
      .concat([{ t: 'arc', c0: [6000, 3400], rr: 1000, a0: 270, a1: 360, c: '#66d17a', g: 'bg' }, { t: 'line', p: [[6000, 3400], [7000, 3400]], c: '#66d17a', g: 'bg' }]);
  }
  const scaled = (f, col) => plan().map(z => { const o = JSON.parse(JSON.stringify(z)); if (o.r) o.r = o.r.map(v => v * f); if (o.p) o.p = Array.isArray(o.p[0]) ? o.p.map(q => [q[0] * f, q[1] * f]) : [o.p[0] * f, o.p[1] * f]; if (o.c0) o.c0 = [o.c0[0] * f, o.c0[1] * f]; if (o.rr) o.rr *= f; if (o.h) o.h *= f; if (col) { o.c = col; if (o.f) o.f = '#3a4048'; } return o; });
  const BG = { planCm: () => scaled(0.1), planPdf: () => scaled(0.01, '#d5dbe0'), none: () => [], plan: () => plan(), planCart: () => plan({ cart: 'B' }), planGrey: () => plan({ grey: true }), planC: () => plan({ grey: true, robotDx: 3000, ebav: true }), local };

  /* ---------------- ruban ---------------- */
  const RIB = {
    'Début': [['Dessiner', ['Ligne', 'Polyligne', 'Cercle', 'Rectangle']], ['Modification', ['Déplacer', 'Copier', 'Rotation', 'Ajuster', 'Décaler', 'Raccord', 'Échelle', 'Effacer']], ['Annotation', ['Texte', 'Cote']], ['Calques', ['@layer', 'Propriétés du calque']], ['Bloc', ['Insérer', 'Créer']], ['Utilitaires', ['Mesurer']]],
    'Insérer': [['Bloc', ['Insérer']], ['Définition de bloc', ['Créer un bloc', 'Définir les attributs']], ['Référence', ['Attacher', 'Délimiter']], ['Liaison et extraction', ['Extraire les données']]],
    'Annoter': [['Texte', ['Texte multiligne']], ['Cotes', ['Linéaire', 'Continue']], ['Lignes de repère', ['Ligne de repère']]],
    'Vue': [['Palettes', ['Propriétés', 'Réf. externes']], ['Comparer', ['Comparer']], ['Quantité', ['Quantité']]],
    'Gérer': [['Nettoyage', ['Purger']]],
    'Sortie': [['Tracer', ['Tracer']], ['Exporter', ['PDF']]],
  };
  const TABS = ['Début', 'Insérer', 'Annoter', 'Vue', 'Gérer', 'Sortie'];

  function Screen(svg, hooks) {
    this.svg = svg; this.h = hooks || {}; this.tok = null; this.S = null; this.T = {};
    this.svg.setAttribute('viewBox', '0 0 1000 620'); this.cam = [0, 0, 1000, 620]; this.camT = this.cam.slice(); this.zoomW = 0;
    this.reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => { const t = this.camT, k = this.reduce ? 1 : 0.13; let mv = false; for (let i = 0; i < 4; i++) { const d = t[i] - this.cam[i]; if (Math.abs(d) > 0.4) { this.cam[i] += d * k; mv = true; } else if (d) { this.cam[i] = t[i]; mv = true; } } if (mv) this.svg.setAttribute('viewBox', this.cam.map(v => v.toFixed(1)).join(' ')); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  const P = Screen.prototype;

  P.reset = function (sc) {
    const S = this.S = {
      v: Object.assign({ x0: -1500, y0: -1300, w: 39500 }, sc.v || {}), bg: sc.bg || 'none', tab: sc.tab || 'Début', file: sc.file || 'Dessin1.dwg', layer: sc.layer || '0',
      st: Object.assign({ osnap: true, ortho: false, polar: false, scale: '1:100', lock: false }, sc.st || {}), shapes: (BG[sc.bg] ? BG[sc.bg]() : []).concat((sc.shapes || []).map(s => JSON.parse(JSON.stringify(s)))),
      cur: { x: 760, y: 300 }, curMode: 'cross', hist: [sc.hist || ''], prompt: sc.prompt || 'Commande :', input: '', ac: null, hl: null, dlg: sc.dlg ? JSON.parse(JSON.stringify(sc.dlg)) : null, note: null, rb: sc.rb || null, cart: sc.cart ? Object.assign({}, sc.cart) : null, off: {}, mono: false, vpSel: !!sc.vpSel, dyn: null, snapM: null, win: null,
      key: null, mouse: null, menu: null, lay: sc.lay || 'Objet', vp: Object.assign({}, sc.vp || { x0: -2500, y0: -3500, w: 41000 }), bgOp: 1, ripples: [], cmdHl: false,
    };
    this.dlgRect = null; this.menuRect = null; if (this.h.note) this.h.note(null); if (this.h.key) this.h.key(null); if (this.h.mouse) this.h.mouse(null);
    this.render(); this.cmdHook();
  };

  /* ---------- coordonnées ---------- */
  P.sc = function () { return 1000 / this.S.v.w; };
  P.w2s = function (p) { const v = this.S.v, s = this.sc(); return [(p[0] - v.x0) * s, Y.DB - (p[1] - v.y0) * s]; };
  P.s2w = function (q) { const v = this.S.v, s = this.sc(); return [q[0] / s + v.x0, (Y.DB - q[1]) / s + v.y0]; };

  /* ---------- rendu d'une forme ---------- */
  function shapeSVG(sh, map, s, clipTop) {
    if (sh.hide) return '';
    const sel = sh.sel, c = sel ? COL.sel : (sh.c || '#e9edf1'), lw = (sh.lw || 1.4), dash = sel ? '7 5' : (sh.dash ? sh.dash.join(' ') : ''), op = sh.op == null ? 1 : sh.op;
    const st = `stroke="${c}" stroke-width="${lw}" fill="${sh.f || 'none'}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${op}" stroke-linejoin="round" stroke-linecap="round"`;
    let pts, out = '';
    const off = sh.off || [0, 0], m = p => map([p[0] + off[0], p[1] + off[1]]);
    const rotP = p => { if (!sh.rot) return p; const [cx, cy, a] = sh.rot, r = a * Math.PI / 180, dx = p[0] - cx, dy = p[1] - cy; return [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)]; };
    const M = p => m(rotP(p));
    if (sh.t === 'rect') { const [a, b, c2, d] = sh.r; pts = [[a, b], [c2, b], [c2, d], [a, d], [a, b]]; }
    if (sh.t === 'line' || sh.t === 'pl') pts = sh.p.slice(); if (sh.closed && pts) pts.push(pts[0]);
    if (pts) {
      if (sh.prog != null && sh.prog < 1) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } let rem = tot * sh.prog; const np = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (rem >= L[i - 1]) { np.push(pts[i]); rem -= L[i - 1]; } else { const f = rem / L[i - 1]; np.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); break; } } pts = np; }
      const q = pts.map(M);
      out += `<polyline points="${q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" ${st}/>`;
      if (sel) q.slice(0, sh.t === 'rect' ? 4 : q.length).forEach(p => { out += `<rect x="${p[0] - 4}" y="${p[1] - 4}" width="8" height="8" fill="#2f7bff" stroke="#fff" stroke-width="1"/>`; });
    }
    if (sh.t === 'circle') { const p = M(sh.c0); out += `<circle cx="${p[0]}" cy="${p[1]}" r="${sh.rr * s}" ${st}/>`; }
    if (sh.t === 'arc') { const p = M(sh.c0), r = sh.rr * s, a0 = sh.a0 * Math.PI / 180, a1 = sh.a1 * Math.PI / 180; const x0 = p[0] + r * Math.cos(a0), y0 = p[1] - r * Math.sin(a0), x1 = p[0] + r * Math.cos(a1), y1 = p[1] - r * Math.sin(a1); out += `<path d="M${x0} ${y0} A${r} ${r} 0 0 0 ${x1} ${y1}" ${st}/>`; }
    if (sh.t === 'text') { const p = M(sh.p), px = Math.max(8, Math.min(34, sh.px || sh.h * s)); if (px >= 8.5 || sh.px) out += `<text x="${p[0]}" y="${p[1]}" font-size="${px}" fill="${sel ? COL.sel : c}" text-anchor="${sh.a === 'middle' ? 'middle' : 'start'}" opacity="${op}" font-family="Inter,Arial,sans-serif">${esc(sh.txt)}</text>`; }
    return out;
  }

  /* ---------- rendu complet ---------- */
  P.render = function () {
    const S = this.S, T = this.T = {}; if (!S) return;
    let o = '';
    o += `<defs><clipPath id="clipDA"><rect x="0" y="${Y.DA}" width="1000" height="${DAH}"/></clipPath><clipPath id="clipVP"><rect id="cvp" x="0" y="0" width="0" height="0"/></clipPath></defs>`;
    o += `<rect width="1000" height="620" fill="#e6eaee"/>`;
    o += `<rect width="1000" height="${Y.TAB}" fill="#2b3340"/><rect x="8" y="5" width="30" height="20" rx="3" fill="#c62828"/><text x="23" y="20" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">A</text><text x="500" y="20" font-size="13" fill="#cfd6dd" text-anchor="middle">AutoCAD 2022  —  ${esc(S.file)}</text>`;
    T['menuA'] = { x: 8, y: 5, w: 30, h: 20, l: 'le menu « A »' };
    let x = 10;
    TABS.forEach(t => { const w = 14 + t.length * 8; const on = t === S.tab; o += `<rect x="${x}" y="${Y.TAB + 2}" width="${w}" height="20" rx="3" fill="${on ? '#fff' : '#d5dce2'}"/><text x="${x + w / 2}" y="${Y.TAB + 16}" font-size="13" text-anchor="middle" fill="#1b1f24" font-weight="${on ? 700 : 400}">${t}</text>`; T['tab:' + t] = { x, y: Y.TAB + 2, w, h: 20, l: 'l’onglet ' + t }; x += w + 4; });
    o += `<rect x="0" y="${Y.RB}" width="1000" height="${Y.FT - Y.RB}" fill="#f7f8fa"/>`;
    x = 8;
    for (const [gname, btns] of RIB[S.tab]) {
      const cols = Math.ceil(btns.length / 2), cw = btns.map(b => b === '@layer' ? 150 : 14 + b.length * 7.1);
      const colW = []; for (let c = 0; c < cols; c++) colW.push(Math.max(cw[c * 2] || 0, cw[c * 2 + 1] || 0));
      const gw = colW.reduce((a, b) => a + b + 4, 4);
      o += `<rect x="${x}" y="${Y.RB + 3}" width="${gw}" height="54" fill="#fff" stroke="#d3d9df"/><text x="${x + gw / 2}" y="${Y.FT - 3}" font-size="10.5" fill="#6b757d" text-anchor="middle">${esc(gname)}</text>`;
      let cx = x + 4;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < 2; r++) {
          const b = btns[c * 2 + r]; if (!b) continue;
          const by = Y.RB + 6 + r * 23, bw = colW[c];
          if (b === '@layer') { o += `<rect x="${cx}" y="${by}" width="${bw}" height="20" rx="2" fill="#fff" stroke="#9aa4ad"/><rect x="${cx + 5}" y="${by + 5}" width="10" height="10" fill="${layerCol(S.layer)}"/><text x="${cx + 20}" y="${by + 14}" font-size="12" fill="#1b1f24">${esc(S.layer)}</text><text x="${cx + bw - 10}" y="${by + 14}" font-size="11" fill="#5f6b73">▾</text>`; T['layer'] = { x: cx, y: by, w: bw, h: 20, l: 'la liste des calques' }; }
          else { o += `<rect x="${cx}" y="${by}" width="${bw}" height="20" rx="3" fill="#eef1f4" stroke="#cfd6dd"/><text x="${cx + bw / 2}" y="${by + 14}" font-size="12" fill="#1b1f24" text-anchor="middle">${esc(b)}</text>`; T['btn:' + b] = { x: cx, y: by, w: bw, h: 20, l: '« ' + b + ' » dans le ruban' }; }
        }
        cx += colW[c] + 4;
      }
      x += gw + 6;
    }
    o += `<rect x="0" y="${Y.FT}" width="1000" height="${Y.DA - Y.FT}" fill="#d9dfe4"/><rect x="8" y="${Y.FT + 3}" width="60" height="17" rx="3" fill="#cdd5dc"/><text x="38" y="${Y.FT + 15}" font-size="11" text-anchor="middle">Début</text><rect x="72" y="${Y.FT + 3}" width="${Math.max(140, S.file.length * 7 + 30)}" height="17" rx="3" fill="#fff"/><text x="80" y="${Y.FT + 15}" font-size="11" font-weight="700">${esc(S.file)} ×</text>`;
    // zone de dessin
    o += `<rect x="0" y="${Y.DA}" width="1000" height="${DAH}" fill="#212830"/>`;
    T['zone:draw'] = { x: 2, y: Y.DA + 2, w: 996, h: DAH - 4, l: 'la zone de dessin' };
    o += `<g clip-path="url(#clipDA)">`;
    if (S.lay === 'paper') o += this.paperSVG();
    else { const s = this.sc(), map = p => this.w2s(p); o += `<g opacity="${S.bgOp}">` + S.shapes.filter(z => z.g === 'bg').map(z => shapeSVG(z, map, s)).join('') + '</g>'; o += S.shapes.filter(z => z.g !== 'bg').map(z => shapeSVG(z, map, s)).join(''); }
    // superpositions monde
    if (S.win) { const a = this.w2s(S.win.a), b = [S.cur.x, S.cur.y], blue = S.win.blue; const xx = Math.min(a[0], b[0]), yy = Math.min(a[1], b[1]); o += `<rect x="${xx}" y="${yy}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" fill="${blue ? 'rgba(47,123,255,.22)' : 'rgba(46,190,90,.22)'}" stroke="${blue ? '#5aa0ff' : '#4fd17a'}" stroke-width="1.5" ${blue ? '' : 'stroke-dasharray="6 4"'}/>`; }
    if (S.rr) { const a = this.w2s(S.rr), b = [S.cur.x, S.cur.y]; o += `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" fill="none" stroke="${COL.rubber}" stroke-width="1.4" stroke-dasharray="8 5"/>`; }
    if (S.rb) { const a = this.w2s(S.rb); let ex = S.cur.x, ey = S.cur.y; if (S.st.ortho) { if (Math.abs(ex - a[0]) >= Math.abs(ey - a[1])) ey = a[1]; else ex = a[0]; } o += `<line x1="${a[0]}" y1="${a[1]}" x2="${ex}" y2="${ey}" stroke="${COL.rubber}" stroke-width="1.4" stroke-dasharray="${S.rbSolid ? '' : '8 5'}"/>`; }
    if (S.snapM) { const [k, p] = S.snapM, q = this.w2s(p); const m = k === 'mid' ? `<path d="M${q[0]} ${q[1] - 9} L${q[0] + 9} ${q[1] + 7} L${q[0] - 9} ${q[1] + 7}Z"` : k === 'int' ? `<path d="M${q[0] - 8} ${q[1] - 8} L${q[0] + 8} ${q[1] + 8} M${q[0] + 8} ${q[1] - 8} L${q[0] - 8} ${q[1] + 8}"` : `<rect x="${q[0] - 8}" y="${q[1] - 8}" width="16" height="16"`; o += m + ` fill="none" stroke="${COL.snap}" stroke-width="2.5"/>`; const lab = { end: 'Extrémité', mid: 'Milieu', int: 'Intersection', per: 'Perpendiculaire', nea: 'Proche', ins: 'Insertion' }[k] || k; o += `<rect x="${q[0] + 14}" y="${q[1] + 10}" width="${lab.length * 7.4 + 12}" height="20" fill="#fff8d6" stroke="#b89b2a"/><text x="${q[0] + 20}" y="${q[1] + 24}" font-size="12" fill="#3d3300">${lab}</text>`; }
    if (S.note && !this.h.note) o += `<rect x="12" y="${Y.DA + 10}" width="${S.note.length * 7.6 + 24}" height="28" rx="5" fill="#ffffff" opacity=".95"/><text x="24" y="${Y.DA + 29}" font-size="14" font-weight="600" fill="#1b1f24">${esc(S.note)}</text>`;
    o += `</g>`;
    // ligne de commande
    o += `<rect x="0" y="${Y.CMD}" width="1000" height="${Y.LT - Y.CMD}" fill="#f4f6f8" stroke="#c9d1d8"/>`;
    const hs = S.hist.slice(-1);
    o += `<text x="12" y="${Y.CMD + 19}" font-size="13" fill="#6b757d">${esc(hs[0] || '')}</text>`;
    o += `<rect x="6" y="${Y.CMD + 26}" width="988" height="24" fill="${S.cmdHl ? '#fff3d6' : '#fff'}" stroke="#c9d1d8"/><text x="14" y="${Y.CMD + 43}" font-size="14.5" fill="#1b1f24"><tspan font-weight="600">${esc(S.prompt)}</tspan> <tspan fill="#0b5fd6" font-weight="700">${esc(S.input)}</tspan><tspan fill="#1b1f24">${S.inputCaret === false ? '' : '|'}</tspan></text>`;
    T['cmd'] = { x: 6, y: Y.CMD + 26, w: 988, h: 24, l: 'la ligne de commande' }; T['zone:cmd'] = { x: 2, y: Y.CMD + 2, w: 996, h: Y.LT - Y.CMD - 4 };
    if (S.ac) { const it = S.ac.items; const bx = 14, by = Y.CMD - 6 - it.length * 24; o += `<rect x="${bx}" y="${by}" width="220" height="${it.length * 24 + 4}" fill="#fff" stroke="#9aa4ad"/>`; it.forEach((t, i) => { o += `<rect x="${bx + 2}" y="${by + 2 + i * 24}" width="216" height="22" fill="${i === S.ac.i ? '#d6e6ff' : '#fff'}"/><text x="${bx + 10}" y="${by + 18 + i * 24}" font-size="13" font-weight="${i === S.ac.i ? 700 : 400}">${esc(t)}</text>`; }); }
    // onglets de présentation
    o += `<rect x="0" y="${Y.LT}" width="1000" height="${Y.ST - Y.LT}" fill="#e3e8ec"/>`;
    [['Objet', 'Objet'], ['paper', 'A2 Implantation 1-100']].forEach(([k, l], i) => { const xx = i ? 74 : 8, w = i ? 170 : 60; o += `<rect x="${xx}" y="${Y.LT + 3}" width="${w}" height="17" rx="3" fill="${S.lay === k ? '#fff' : '#d0d7dd'}"/><text x="${xx + w / 2}" y="${Y.LT + 15}" font-size="11.5" text-anchor="middle" font-weight="${S.lay === k ? 700 : 400}">${l}</text>`; T['lay:' + k] = { x: xx, y: Y.LT + 3, w, h: 17, l: 'l’onglet « ' + l + ' »' }; });
    // barre d'état
    o += `<rect x="0" y="${Y.ST}" width="1000" height="${Y.END - Y.ST}" fill="#d7dde2"/>`;
    T['zone:status'] = { x: 560, y: Y.ST + 2, w: 436, h: Y.END - Y.ST - 4 };
    const sb = [['model', S.lay === 'paper' ? 'PAPIER' : 'OBJET', 64], ['ortho', 'Ortho F8', 70], ['polar', 'Polaire F10', 84], ['osnap', 'Accroch. F3', 88], ['scale', S.st.scale, 62], ['lock', 'Verrou', 58]];
    x = 1000 - sb.reduce((a, b) => a + b[2] + 4, 0) - 6;
    sb.forEach(([k, l, w]) => { const on = k === 'model' ? false : (k === 'lock' ? S.st.lock : S.st[k]) === true; o += `<rect x="${x}" y="${Y.ST + 7}" width="${w}" height="24" rx="4" fill="${on ? '#2f6fd0' : '#c6ced5'}"/><text x="${x + w / 2}" y="${Y.ST + 23}" font-size="12" font-weight="600" fill="${on ? '#fff' : '#1b1f24'}" text-anchor="middle">${esc(l)}</text>`; T['st:' + k] = { x, y: Y.ST + 7, w, h: 24, l: 'le bouton « ' + l + ' » de la barre d’état' }; x += w + 4; });
    T['zone:ribbon'] = { x: 2, y: Y.TAB + 1, w: 996, h: Y.FT - Y.TAB - 2 };
    // boîte de dialogue / palette
    if (S.menu) o += this.menuSVG();
    if (S.dlg) o += this.dlgSVG();
    if (S.dyn) { const t = S.dyn; o += `<rect x="${S.cur.x + 16}" y="${S.cur.y + 14}" width="${t.length * 8.6 + 16}" height="24" fill="#fff" stroke="#2f7bff" stroke-width="1.5"/><text x="${S.cur.x + 24}" y="${S.cur.y + 31}" font-size="14" font-weight="700" fill="#0b5fd6">${esc(t)}</text>`; }
    // surbrillance
    if (S.hl) { const r = this.tgtRect(S.hl); if (r) o += `<rect class="hlr" x="${r.x - 5}" y="${r.y - 5}" width="${r.w + 10}" height="${r.h + 10}" rx="7" fill="none" stroke="${COL.hl}" stroke-width="3.5"/>`; }
    S.ripples.forEach(rp => { o += `<circle cx="${rp.x}" cy="${rp.y}" r="${6 + rp.p * 22}" fill="none" stroke="${COL.hl}" stroke-width="3" opacity="${1 - rp.p}"/>`; });
    // curseur
    const c = S.cur, inDA = c.y > Y.DA && c.y < Y.DB && !S.dlg && S.curMode !== 'arrow';
    if (inDA && S.lay !== 'paper' || (inDA && S.lay === 'paper' && S.inVp)) o += `<g stroke="${COL.cross}" stroke-width="1.3"><line x1="${c.x - 48}" y1="${c.y}" x2="${c.x + 48}" y2="${c.y}"/><line x1="${c.x}" y1="${c.y - 48}" x2="${c.x}" y2="${c.y + 48}"/><rect x="${c.x - 5}" y="${c.y - 5}" width="10" height="10" fill="none"/></g>`;
    else o += `<path d="M${c.x} ${c.y} l0 19 l5 -5 l4 9 l3 -1.5 l-4 -9 l7 0 Z" fill="#fff" stroke="#111" stroke-width="1.3"/>`;
    this.svg.innerHTML = inl(o); this.camTarget();
  };
  P.camTarget = function () {
    const S = this.S; if (!this.zoomW || !S) { this.camT = [0, 0, 1000, 620]; return; }
    let fw = this.zoomW, fx = S.cur.x, fy = S.cur.y;
    if (S.dlg && this.dlgRect) { const r = this.dlgRect; fw = Math.min(1000, Math.max(fw, r.w + 30, (r.h + 30) / 0.62)); fx = r.x + r.w / 2; fy = r.y + r.h / 2; }
    else if (S.cmdHl) { fx = fw / 2; fy = 620 - fw * 0.31; }
    else if (S.menu && this.menuRect) { const r = this.menuRect; fx = r.x + r.w / 2; fy = r.y + r.h / 2; fw = Math.max(fw, (r.h + 40) / 0.62); }
    const fh = fw * 0.62, x = Math.max(0, Math.min(1000 - fw, fx - fw / 2)), y = Math.max(0, Math.min(620 - fh, fy - fh / 2));
    this.camT = [x, y, fw, fh];
  };
  P.setZoom = function (w) { this.zoomW = w; this.camTarget(); };

  // styles des textes en ligne : la page hôte peut avoir une règle « svg text » qui écraserait les attributs
  function inl(o) { return o.replace(/<text([^>]*)>/g, (m, at) => { const g = n => { const r = new RegExp(' ' + n + '="([^"]*)"').exec(at); return r ? r[1] : null; }; return '<text' + at + ' style="font-family:' + (g('font-family') || 'Inter,Arial,sans-serif') + ';font-size:' + (g('font-size') || 16) + 'px;font-weight:' + (g('font-weight') || 400) + ';fill:' + (g('fill') || '#1b1f24') + ';stroke:none">'; }); }
  function layerCol(n) { return { 'E-CDC-CFO': '#ff4d4d', 'E-CDC-CFA': '#4d7dff', 'E-CDC-AXE': '#8a96a1', 'E-ARMOIRE': '#ff9933', 'E-APPAREIL': '#33d6e6', 'E-REPERE': '#ffe14d', 'E-COTE': '#4dd97a', 'E-TEXTE': '#ffffff', 'X-FOND': '#8a96a1', 'E-REVISION': '#ff4d4d', 'E-ECLAIRAGE': '#e07bff' }[n] || '#ffffff'; }

  P.menuSVG = function () {
    const m = this.S.menu, a = this.T[m.at] || { x: 400, y: 80, w: 150, h: 20 }; let o = ''; const w = Math.max(a.w, 190), x = Math.min(a.x, 1000 - w - 4), mh = m.items.length * 24 + 4, y = a.y + a.h + 2 + mh > 618 ? a.y - mh - 2 : a.y + a.h + 2;
    this.menuRect = { x, y, w, h: mh };
    o += `<rect x="${x}" y="${y}" width="${w}" height="${mh}" fill="#fff" stroke="#8c969f"/>`;
    const off = this.S.off || {};
    m.items.forEach((t, i) => { const yy = y + 2 + i * 24, sw = !m.noSw; o += `<rect x="${x + 2}" y="${yy}" width="${w - 4}" height="22" fill="${i === m.i ? '#d6e6ff' : '#fff'}"/>${sw ? `<circle cx="${x + 14}" cy="${yy + 11}" r="5.5" fill="${off[t] ? '#c3c9ce' : '#ffd23f'}" stroke="#7d6a1c" stroke-width=".8"/><rect x="${x + 26}" y="${yy + 6}" width="10" height="10" fill="${layerCol(t)}" stroke="#666" stroke-width=".5"/>` : ''}<text x="${x + (sw ? 42 : 10)}" y="${yy + 16}" font-size="12.5" font-weight="${i === m.i ? 700 : 400}">${esc(t)}</text>`; this.T['menu:' + i] = { x: x + 2, y: yy, w: w - 4, h: 22, l: '« ' + t + ' »' }; this.T['bulb:' + i] = { x: x + 7, y: yy + 4, w: 14, h: 14, l: 'l’ampoule' }; });
    return o;
  };

  P.dlgSVG = function () {
    const d = this.S.dlg, rows = d.rows || [], w = d.w || 460, rh = 30;
    const h = 40 + rows.reduce((a, r) => a + (r.t === 'btns' ? 40 : r.t === 'sep' ? 12 : rh), 0) + 8;
    const x = d.x != null ? d.x : 500 - w / 2, y = d.y != null ? d.y : Math.max(Y.DA + 8, Y.DA + (DAH - h) / 2);
    this.dlgRect = { x, y, w, h };
    let o = `<rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" rx="6" fill="#000" opacity=".25"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f7f8fa" stroke="#8c969f"/><rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="#dde3e8"/><text x="${x + 12}" y="${y + 20}" font-size="13.5" font-weight="700">${esc(d.title)}</text>`;
    let yy = y + 38;
    rows.forEach(r => {
      const id = 'dlg:' + (r.id || r.l || r.v);
      if (r.t === 'sep') { yy += 12; return; }
      if (r.t === 'btns') { let bx = x + w - 12; r.b.slice().reverse().forEach(b => { const bw = Math.max(70, b.length * 7.4 + 20); bx -= bw; o += `<rect x="${bx}" y="${yy + 6}" width="${bw}" height="26" rx="4" fill="${b === r.main ? '#2f6fd0' : '#fff'}" stroke="#8c969f"/><text x="${bx + bw / 2}" y="${yy + 23}" font-size="12.5" text-anchor="middle" fill="${b === r.main ? '#fff' : '#1b1f24'}" font-weight="600">${esc(b)}</text>`; this.T['dlg:' + b] = { x: bx, y: yy + 6, w: bw, h: 26, l: '« ' + b + ' »' }; bx -= 8; }); yy += 40; return; }
      if (r.t === 'item') { o += `<rect x="${x + 10}" y="${yy}" width="${w - 20}" height="26" fill="${r.on ? '#d6e6ff' : '#fff'}" stroke="#e1e6ea"/>${r.sw ? `<rect x="${x + 18}" y="${yy + 8}" width="10" height="10" fill="${r.sw}"/>` : ''}<text x="${x + (r.sw ? 36 : 18)}" y="${yy + 17}" font-size="12.5" font-weight="${r.on ? 700 : 400}">${esc(r.v)}</text>${r.r ? `<text x="${x + w - 18}" y="${yy + 17}" font-size="12" text-anchor="end" fill="#5f6b73">${esc(r.r)}</text>` : ''}`; this.T[id] = { x: x + 10, y: yy, w: w - 20, h: 26, l: '« ' + r.v + ' »' }; yy += rh; return; }
      if (r.t === 'check') { o += `<rect x="${x + 16}" y="${yy + 6}" width="15" height="15" fill="#fff" stroke="#5f6b73"/>${r.on ? `<path d="M${x + 19} ${yy + 13} l4 4 l7 -8" stroke="#2f6fd0" stroke-width="2.5" fill="none"/>` : ''}<text x="${x + 40}" y="${yy + 18}" font-size="12.5">${esc(r.l)}</text>`; this.T[id] = { x: x + 14, y: yy + 4, w: Math.min(w - 28, r.l.length * 7 + 34), h: 20, l: '« ' + r.l + ' »' }; yy += rh; return; }
      if (r.t === 'text') { o += `<text x="${x + 16}" y="${yy + 18}" font-size="12.5" fill="#3d454d">${esc(r.l)}</text>`; yy += rh; return; }
      const lw = d.lw || 170; o += `<text x="${x + 16}" y="${yy + 18}" font-size="12.5" fill="#3d454d">${esc(r.l)}</text><rect x="${x + lw}" y="${yy + 2}" width="${w - lw - 14}" height="24" rx="3" fill="#fff" stroke="${r.on ? '#2f7bff' : '#a9b2ba'}" stroke-width="${r.on ? 2 : 1}"/><text x="${x + lw + 8}" y="${yy + 19}" font-size="12.5" font-weight="600">${esc(r.v || '')}</text>${r.dd ? `<text x="${x + w - 26}" y="${yy + 19}" font-size="11">▾</text>` : ''}`;
      this.T[id] = { x: x + lw, y: yy + 2, w: w - lw - 14, h: 24, l: 'le champ « ' + r.l + ' »' }; yy += rh;
    });
    return o;
  };

  P.paperSVG = function () {
    const S = this.S; let o = `<rect x="0" y="${Y.DA}" width="1000" height="${DAH}" fill="#4a535c"/>`;
    const sh = DAH - 24, sw = sh * 594 / 420, sx = 500 - sw / 2, sy = Y.DA + 12, k = sw / 594;
    const P2 = (px, py) => [sx + px * k, sy + (420 - py) * k];
    o += `<rect x="${sx + 5}" y="${sy + 5}" width="${sw}" height="${sh}" fill="#000" opacity=".3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#fff"/>`;
    const fr = (a, b, c, d, st) => { const p = P2(a, d), q = P2(c, b); return `<rect x="${p[0]}" y="${p[1]}" width="${q[0] - p[0]}" height="${q[1] - p[1]}" ${st}/>`; };
    o += fr(20, 10, 584, 410, 'fill="none" stroke="#1b1f24" stroke-width="1.5"');
    o += fr(404, 10, 584, 88, 'fill="none" stroke="#1b1f24" stroke-width="1.2"');
    [70, 64, 52, 40, 28].forEach(yv => { const a = P2(404, yv), b = P2(584, yv); o += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#1b1f24" stroke-width=".6"/>`; });
    const ct = (t, px, py, sz, b) => { const p = P2(px, py); return `<text x="${p[0]}" y="${p[1]}" font-size="${sz}" fill="#1b1f24" font-weight="${b ? 700 : 400}">${esc(t)}</text>`; };
    const cv = S.cart || {};
    o += ct(cv.soc || 'NOM DE TA SOCIÉTÉ', 408, 56, 10, 1) + ct(cv.titre || 'Plan d’implantation électrique', 408, 44, 8) + ct('Échelle ' + (cv.ech || '1/100') + '   Format A2', 408, 32, 7.5) + ct('Indice ' + (cv.ind || '–') + '   ' + (cv.date || ''), 408, 20, 8, 1);
    if (cv.rev) o += ct(cv.rev, 408, 74, 7);
    (S.pshapes || []).forEach(z => { o += shapeSVG(z, q => P2(q[0], q[1]), k); });
    // fenêtre
    const a = P2(24, 408), b = P2(424, 172), vx = a[0], vy = a[1], vw = b[0] - a[0], vh = b[1] - a[1];
    this.T['vp'] = { x: vx, y: vy, w: vw, h: vh, l: 'la fenêtre de présentation' };
    this.T['vpEdge'] = { x: vx - 5, y: vy + vh / 2 - 5, w: 10, h: 10, l: 'le bord de la fenêtre' };
    this.T['vpin'] = { x: vx + vw * .35, y: vy + vh * .4, w: 20, h: 20, l: 'l’intérieur de la fenêtre' };
    this.T['cart'] = { x: P2(404, 88)[0], y: P2(404, 88)[1], w: 180 * k, h: 78 * k, l: 'le cartouche' };
    const vp = S.vp, s = vw / vp.w, map = p => [vx + (p[0] - vp.x0) * s, vy + vh - (p[1] - vp.y0) * s];
    o += `<svg x="${vx}" y="${vy}" width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}" overflow="hidden"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff"/>`;
    const dark = c => S.mono || !c || /^#(e9edf1|ffe14d|ffffff|fff)$/i.test(c) || c === '#dfe4e8';
    const ink = z => Object.assign({}, z, { c: z.g === 'bg' ? (S.mono ? '#c3c8cc' : '#a9b1b8') : (dark(z.c) ? '#1b1f24' : z.c), f: z.f ? (z.g === 'bg' ? '#dde1e4' : z.f) : null, lw: z.g === 'bg' ? .7 : 1.3 });
    o += S.shapes.map(z => shapeSVG(ink(z), map, s)).join('') + '</svg>';
    o += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="none" stroke="${S.vpSel ? '#2f7bff' : (S.inVp ? '#1b1f24' : '#9aa3ab')}" stroke-width="${S.inVp ? 3 : S.vpSel ? 2 : 1}" ${S.vpSel ? 'stroke-dasharray="7 5"' : ''}/>`;
    return o;
  };

  /* ---------- cibles ---------- */
  P.tgtRect = function (t) {
    if (Array.isArray(t)) { const q = this.w2s(t); return { x: q[0] - 10, y: q[1] - 10, w: 20, h: 20 }; }
    return this.T[t] || null;
  };
  P.tgtPt = function (t) {
    if (Array.isArray(t)) return t.length === 3 && t[2] === 's' ? [t[0], t[1]] : this.w2s(t);
    const r = this.T[t]; if (!r) return [500, 300]; return [r.x + Math.min(r.w / 2, 60), r.y + r.h / 2];
  };

  /* ---------- moteur ---------- */
  P.sleep = function (ms, tok) { if (tok.instant) return Promise.resolve(); return new Promise(res => { const t0 = performance.now(); const f = () => { if (tok.stop) return res(); if (tok.pause) { requestAnimationFrame(f); return; } if (performance.now() - t0 >= ms / (tok.speed || 1)) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
  P.tween = function (ms, fn, tok) { if (tok.instant) { fn(1); return Promise.resolve(); } return new Promise(res => { let el = 0, last = performance.now(); const f = now => { if (tok.stop) return res(); const dt = now - last; last = now; if (!tok.pause) el += dt * (tok.speed || 1); const p = Math.min(1, el / ms); fn(ease(p)); this.render(); if (p >= 1) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
  P.say = function (html) { if (this.h.say) this.h.say(html); };
  P.cmdHook = function () { if (this.h.cmd) this.h.cmd(this.S.hist.slice(-1)[0] || '', this.S.prompt, this.S.input); };
  P.find = function (id) { return this.S.shapes.find(z => z.id === id); };

  P.act = async function (a, tok) {
    const S = this.S, [k] = a;
    switch (k) {
      case 'cur': case 'cw': {
        const tp = this.tgtPt(a[1]), x0 = S.cur.x, y0 = S.cur.y, ms = a[k === 'cw' ? 3 : 2] || 650;
        if (k === 'cw') S.snapM = null;
        await this.tween(ms, p => { S.cur.x = lerp(x0, tp[0], p); S.cur.y = lerp(y0, tp[1], p); if (S.ortho2 && S.rb) { } }, tok);
        if (k === 'cw' && a[2]) { S.snapM = [a[2], a[1]]; this.render(); await this.sleep(350, tok); }
        break;
      }
      case 'click': case 'dbl': {
        for (let n = 0; n < (k === 'dbl' ? 2 : 1); n++) { const rp = { x: S.cur.x, y: S.cur.y, p: 0 }; S.ripples.push(rp); await this.tween(240, p => { rp.p = p; }, tok); S.ripples.splice(S.ripples.indexOf(rp), 1); }
        S.snapM = null; this.render(); if (a[1]) this.say(a[1]); break;
      }
      case 'hl': S.hl = a[1]; this.render(); if (a[2]) this.say(a[2]); break;
      case 'unhl': S.hl = null; this.render(); break;
      case 'type': {
        const txt = a[1]; this.say(a[2] || ('Tape <kbd>' + esc(txt) + '</kbd>')); S.cmdHl = true;
        for (const ch of txt) { S.input += ch; if (a[3]) S.ac = { items: a[3], i: 0 }; this.render(); this.cmdHook(); await this.sleep(110, tok); }
        await this.sleep(250, tok); break;
      }
      case 'dtype': { const r = (S.dlg.rows || []).find(x => x.id === a[1]); this.say('Tape <kbd>' + esc(a[2]) + '</kbd>'); r.v = ''; r.on = true; for (const ch of a[2]) { r.v += ch; this.render(); await this.sleep(110, tok); } await this.sleep(200, tok); r.on = false; this.render(); break; }
      case 'key': {
        const kk = a[1]; this.say(a[2] || ('Appuie sur <kbd>' + esc(kk) + '</kbd>')); if (this.h.key) this.h.key(kk); this.render();
        if (kk === 'Entrée' || kk === 'Espace') { if (S.input || a[3]) { S.hist.push((S.prompt + ' ' + S.input).trim()); } S.input = ''; S.ac = null; }
        if (kk === 'Échap') { S.hist.push('*Annuler*'); S.prompt = 'Commande :'; S.input = ''; S.ac = null; S.rb = null; S.dyn = null; S.shapes.forEach(z => z.sel = false); }
        if (kk === 'F3') S.st.osnap = !S.st.osnap; if (kk === 'F8') { S.st.ortho = !S.st.ortho; if (S.st.ortho) S.st.polar = false; } if (kk === 'F10') { S.st.polar = !S.st.polar; if (S.st.polar) S.st.ortho = false; }
        this.cmdHook(); this.render(); await this.sleep(1100, tok); if (this.h.key) this.h.key(null); S.cmdHl = false; this.render(); break;
      }
      case 'p': S.prompt = a[1]; S.cmdHl = false; this.cmdHook(); this.render(); break;
      case 'h': S.hist.push(a[1]); this.cmdHook(); this.render(); break;
      case 'add': { const sh = Object.assign({}, a[1]); if (a[2]) sh.prog = 0; S.shapes.push(sh); if (a[2]) await this.tween(a[2], p => { sh.prog = p; }, tok); sh.prog = null; this.render(); break; }
      case 'rm': S.shapes = S.shapes.filter(z => (a[1] instanceof RegExp ? !a[1].test(z.id || '') : z.id !== a[1])); this.render(); break;
      case 'set': { const z = this.find(a[1]); if (z) Object.assign(z, a[2]); this.render(); break; }
      case 'mv': { const ids = [].concat(a[1]), zs = ids.map(i => this.find(i)).filter(Boolean), st = zs.map(z => (z.off || [0, 0]).slice()); await this.tween(a[4] || 700, p => zs.forEach((z, i) => { z.off = [st[i][0] + a[2] * p, st[i][1] + a[3] * p]; }), tok); break; }
      case 'rot': { const zs = [].concat(a[1]).map(i => this.find(i)).filter(Boolean); await this.tween(a[4] || 700, p => zs.forEach(z => { z.rot = [a[2][0], a[2][1], a[3] * p]; }), tok); break; }
      case 'drag': { const zs = [].concat(a[1]).map(i => this.find(i)).filter(Boolean), st = zs.map(z => (z.off || [0, 0]).slice()), w0 = this.s2w([S.cur.x, S.cur.y]), tp = this.w2s(a[2]), x0 = S.cur.x, y0 = S.cur.y; await this.tween(a[3] || 1100, p => { S.cur.x = lerp(x0, tp[0], p); S.cur.y = lerp(y0, tp[1], p); zs.forEach((z, i) => { z.off = [st[i][0] + (a[2][0] - w0[0]) * p, st[i][1] + (a[2][1] - w0[1]) * p]; }); }, tok); if (a[4]) { S.snapM = [a[4], a[2]]; this.render(); await this.sleep(350, tok); } break; }
      case 'morph': { const z = this.find(a[1]), p0 = z.p.map(q => q.slice()), p1 = a[2]; await this.tween(a[3] || 800, p => { z.p = p0.map((q, i) => [lerp(q[0], p1[i][0], p), lerp(q[1], p1[i][1], p)]); }, tok); z.p = p1.map(q => q.slice()); this.render(); break; }
      case 'ttype': { const z = this.find(a[1]); this.say(a[3] || ('Tape le texte : <b>' + esc(a[2]) + '</b>')); for (const ch of a[2]) { z.txt += ch; this.render(); await this.sleep(70, tok); } await this.sleep(200, tok); break; }
      case 'padd': (S.pshapes = S.pshapes || []).push(JSON.parse(JSON.stringify(a[1]))); this.render(); break;
      case 'selall': S.shapes.forEach(z => z.sel = true); this.render(); break;
      case 'drow': S.dlg.rows.splice(a[2] == null ? S.dlg.rows.length : a[2], 0, JSON.parse(JSON.stringify(a[1]))); this.render(); break;
      case 'scaleall': { const f = a[1], snap = S.shapes.map(z => JSON.parse(JSON.stringify(z))); const v0 = Object.assign({}, S.v); await this.tween(a[2] || 1200, p => { const ff = lerp(1, f, p); S.shapes.forEach((z, i) => { const o = snap[i]; if (o.r) z.r = o.r.map(v => v * ff); if (o.p) z.p = Array.isArray(o.p[0]) ? o.p.map(q => [q[0] * ff, q[1] * ff]) : [o.p[0] * ff, o.p[1] * ff]; if (o.c0) z.c0 = [o.c0[0] * ff, o.c0[1] * ff]; if (o.rr) z.rr = o.rr * ff; if (o.h) z.h = o.h * ff; }); if (a[3]) { S.v.x0 = lerp(v0.x0, a[3].x0, p); S.v.y0 = lerp(v0.y0, a[3].y0, p); S.v.w = v0.w * Math.pow(a[3].w / v0.w, p); } }, tok); break; }
      case 'sel': [].concat(a[1]).forEach(i => { S.shapes.filter(z => z.id === i || (z.grp && z.grp === i)).forEach(z => z.sel = true); }); this.render(); break;
      case 'unsel': S.shapes.forEach(z => z.sel = false); this.render(); break;
      case 'rb': S.rb = a[1]; S.rbSolid = !!a[2]; this.render(); break;
      case 'rboff': S.rb = null; this.render(); break;
      case 'rr': S.rr = a[1]; this.render(); break;
      case 'rroff': S.rr = null; this.render(); break;
      case 'pan': { const v0 = Object.assign({}, S.v), c0 = Object.assign({}, S.cur), s = this.sc(); await this.tween(a[3] || 1200, p => { S.cur.x = c0.x + a[1] * p; S.cur.y = c0.y + a[2] * p; S.v.x0 = v0.x0 - a[1] * p / s; S.v.y0 = v0.y0 + a[2] * p / s; }, tok); break; }
      case 'vpan': { const v0 = Object.assign({}, S.vp), c0 = Object.assign({}, S.cur), s = this.T.vp ? this.T.vp.w / S.vp.w : 0.02; await this.tween(a[3] || 1200, p => { S.cur.x = c0.x + a[1] * p; S.cur.y = c0.y + a[2] * p; S.vp.x0 = v0.x0 - a[1] * p / s; S.vp.y0 = v0.y0 + a[2] * p / s; }, tok); break; }
      case 'dyn': S.dyn = a[1]; this.render(); if (a[2] !== false) { this.say('Tape <kbd>' + esc(a[1]) + '</kbd>'); } break;
      case 'dynoff': S.dyn = null; this.render(); break;
      case 'win': S.win = { a: a[1], blue: a[2] === 'blue' }; this.render(); break;
      case 'winoff': S.win = null; this.render(); break;
      case 'dlg': S.dlg = JSON.parse(JSON.stringify(a[1])); this.render(); break;
      case 'dset': { const r = (S.dlg.rows || []).find(x => x.id === a[1]); Object.assign(r, a[2]); this.render(); break; }
      case 'dlgoff': S.dlg = null; this.dlgRect = null; this.render(); break;
      case 'menu': S.menu = Object.assign({ at: a[1], items: a[2], i: -1 }, a[3] || {}); this.render(); break;
      case 'mpick': S.menu.i = a[1]; this.render(); break;
      case 'menuoff': S.menu = null; this.menuRect = null; this.render(); break;
      case 'zoom': { const f = a[1], c = this.s2w([S.cur.x, S.cur.y]), v0 = Object.assign({}, S.v), v1 = { w: v0.w / f, x0: c[0] - (c[0] - v0.x0) / f, y0: c[1] - (c[1] - v0.y0) / f }; await this.tween(a[2] || 1000, p => { const ww = v0.w * Math.pow(v1.w / v0.w, p), k = (v0.w - ww) / (v0.w - v1.w || 1); S.v.w = ww; S.v.x0 = lerp(v0.x0, v1.x0, k); S.v.y0 = lerp(v0.y0, v1.y0, k); }, tok); break; }
      case 'view': { const v0 = Object.assign({}, S.v), v1 = a[1]; await this.tween(a[2] || 1000, p => { S.v.x0 = lerp(v0.x0, v1.x0, p); S.v.y0 = lerp(v0.y0, v1.y0, p); S.v.w = v0.w * Math.pow(v1.w / v0.w, p); }, tok); break; }
      case 'vp': { const v0 = Object.assign({}, S.vp), v1 = a[1]; await this.tween(a[2] || 900, p => { S.vp.x0 = lerp(v0.x0, v1.x0, p); S.vp.y0 = lerp(v0.y0, v1.y0, p); S.vp.w = v0.w * Math.pow(v1.w / v0.w, p); }, tok); break; }
      case 'tab': S.tab = a[1]; this.render(); break;
      case 'lay': S.lay = a[1]; this.render(); break;
      case 'note': S.note = a[1]; if (this.h.note) this.h.note(a[1]); this.render(); break;
      case 'noteoff': S.note = null; if (this.h.note) this.h.note(null); this.render(); break;
      case 'say': this.say(a[1]); break;
      case 'step': if (this.h.step) this.h.step(a[1]); break;
      case 'w': await this.sleep(a[1], tok); break;
      case 'bg': { S.shapes = S.shapes.filter(z => z.g !== 'bg'); const add = BG[a[1]](); S.bgOp = 0; S.shapes = add.concat(S.shapes); await this.tween(a[2] || 700, p => { S.bgOp = p; }, tok); break; }
      case 'file': S.file = a[1]; this.render(); break;
      case 'layer': S.layer = a[1]; this.render(); break;
      case 'mouse': if (this.h.mouse) this.h.mouse(a[1]); break;
      case 'mouseoff': if (this.h.mouse) this.h.mouse(null); break;
      case 'vis': S.shapes.filter(z => z.lyr === a[1]).forEach(z => z.hide = !a[2]); S.off = Object.assign({}, S.off, { [a[1]]: !a[2] }); this.render(); break;
      case 'st': S.st[a[1]] = a[2]; this.render(); break;
      case 'mode': S.curMode = a[1]; this.render(); break;
      case 'cart': S.cart = Object.assign(S.cart || {}, a[1]); this.render(); break;
      case 'misc': Object.assign(S, a[1]); this.render(); break;
      default: console.warn('action inconnue', k);
    }
  };

  P.play = async function (sc) {
    this.stop(); const tok = this.tok = { stop: false, pause: false, speed: this.speed || 1 };
    while (!tok.stop) {
      this.reset(sc); if (this.h.step) this.h.step(0); this.say(sc.intro || '');
      for (const a of sc.a) { if (tok.stop) return; await this.act(a, tok); }
      if (this.h.end) this.h.end();
      await this.sleep(2600, tok);
      if (sc.once) { return; }
    }
  };
  P.stop = function () { if (this.tok) this.tok.stop = true; };
  P.pause = function (b) { if (this.tok) this.tok.pause = b; };
  P.show = function (sc) { this.stop(); this.reset(sc); }; // état initial seul
  P.finalState = async function (sc) { this.stop(); const tok = this.tok = { stop: false, instant: true }; this.reset(sc); for (const a of sc.a) { if (tok.stop) return; await this.act(a, tok); } if (this.h.key) this.h.key(null); if (this.h.mouse) this.h.mouse(null); if (this.h.note) this.h.note(null); S_clear(this); this.render(); };
  function S_clear(t) { const S = t.S; S.hl = null; S.ripples = []; S.snapM = null; }
  return { Screen, plan, local, esc };
})();
