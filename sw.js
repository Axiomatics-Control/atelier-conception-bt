// Service worker : l'Atelier fonctionne hors ligne ; une nouvelle version s'installe en arrière-plan
// et s'active quand l'utilisateur clique sur « Mettre à jour » ou au prochain lancement.
const VERSION = 'atelier-d3520ae896';
const FILES = ["./", "exemple/machines-exemple.csv", "exemple/plan-exemple.dxf.txt", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-semi-condensed-latin-600-normal.woff2", "fonts/barlow-semi-condensed-latin-700-normal.woff2", "fonts/dejavu-condensed-Bold.ttf", "fonts/dejavu-condensed.ttf", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "index.html", "libs/OrbitControls.js", "libs/dxf-parser.js", "libs/jspdf.umd.min.js", "libs/pdf.min.js", "libs/pdf.worker.min.js", "libs/three.module.min.js", "libs/xlsx.full.min.js", "manifest.webmanifest", "modele/modele-machines.b64.txt", "modele/modele-machines.xlsx", "shared.css", "shared.js", "sims/armoire.js", "sims/armoire3d.js", "sims/armoires.html", "sims/autocad-app.js", "sims/autocad-engine.js", "sims/autocad-exercices.txt", "sims/autocad-lecons.js", "sims/autocad.html", "sims/bilan.html", "sims/cables.html", "sims/calc.js", "sims/caneco-app.js", "sims/caneco-compare.js", "sims/caneco-engine.js", "sims/caneco-lecons.js", "sims/caneco-saisie.txt", "sims/caneco.html", "sims/cep.html", "sims/chute.html", "sims/disjoncteur.html", "sims/essais.html", "sims/etude.html", "sims/etude.js", "sims/fiche.html", "sims/harmoniques.html", "sims/icc.html", "sims/methodes.html", "sims/metre.html", "sims/parcours.html", "sims/poste.html", "sims/poste.js", "sims/poste3d.js", "sims/postecab.js", "sims/postecat.js", "sims/postequiz.js", "sims/reactif.html", "sims/regimes.html", "sims/securite.html", "sims/selectivite.html", "sims/site3d.js", "sims/uni.js", "sims/validation.html", "sims/validation.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('atelier-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r))));
});
