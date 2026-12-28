// KickLine Soccer — l'appli : le jeu posé sur l'accueil du téléphone (icône, plein écran, jeu sans réseau).
// Ne sert qu'à la version hébergée à sa propre adresse (GitHub Pages). Dans la page claude.ai, tout reste éteint.
(root => {
const T = root.TG = root.TG || {}, d = root.document, n = root.navigator, ACC = 'kickline-accueil';
let seul = false; try { seul = root.top === root; } catch (e) { /* dans un cadre d'un autre site */ }
const web = seul && root.isSecureContext && !/claude|anthropic/.test(root.location.hostname);
const mq = m => root.matchMedia(`(display-mode: ${m})`).matches, dedans = web && (n.standalone === true || mq('standalone') || mq('fullscreen')); // dedans : ouvert depuis l'icône
const ios = /iPhone|iPad|iPod/.test(n.userAgent) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1), droid = /Android/.test(n.userAgent);
const lit = k => { try { return root.localStorage.getItem(k); } catch (e) { return '1'; } };
const P = T.Appli = {
  web, dedans, ios, droid, invite: null, suivi: null, // invite : la vraie proposition d'installation d'Android, quand le navigateur la donne
  peut: () => web && !dedans && (ios || droid || !!P.invite), // on peut encore le poser sur l'accueil
  propose: () => P.peut() && (ios || droid) && !lit(ACC), // à montrer tout seul en ouvrant l'adresse, jusqu'à la première réponse
  vu: () => { try { root.localStorage.setItem(ACC, '1'); } catch (e) { /* tant pis, on le remontrera */ } },
  installe: async () => { const v = P.invite; if (!v) return false; P.invite = null; v.prompt(); const r = await v.userChoice; if (r && r.outcome === 'accepted') P.vu(); return !!r && r.outcome === 'accepted'; }
};
if (!web) return;
// Plein écran : l'image va jusque sous l'encoche, les menus s'en écartent (html.appli dans index.html).
if (dedans) { d.documentElement.classList.add('appli'); const m = d.querySelector('meta[name=viewport]'); m.content += ', viewport-fit=cover'; if (n.storage && n.storage.persist) n.storage.persist().catch(() => {}); }
root.addEventListener('beforeinstallprompt', e => { e.preventDefault(); P.invite = e; if (P.suivi) P.suivi(); });
root.addEventListener('appinstalled', () => { P.vu(); P.invite = null; });
if (!n.serviceWorker) return;
// Le jeu est gardé sur le téléphone par sw.js. Une version plus récente se prépare en silence et prend la place à l'accueil du jeu, jamais pendant un match.
let reg = null, veut = 0;
const libre = () => T.api && T.api.G.bg && T.api.G.scr === 'home' && !T.api.save.deb;
const releve = () => { if (reg && reg.waiting && n.serviceWorker.controller && libre()) { veut = 1; reg.waiting.postMessage({ k: 'maj' }); } };
n.serviceWorker.addEventListener('controllerchange', () => { if (veut) root.location.reload(); });
root.addEventListener('load', async () => {
  try {
    reg = await n.serviceWorker.register('sw.js', { updateViaCache: 'none' }); releve();
    const w = await n.serviceWorker.ready; w.active.postMessage({ k: 'garde', u: root.performance.getEntriesByType('resource').map(e => e.name) }); // langue et polices déjà chargées avant lui
  } catch (e) { /* le jeu marche sans, il lui faut juste du réseau */ }
});
d.addEventListener('visibilitychange', () => { if (d.hidden || !reg) return; releve(); reg.update().catch(() => {}); });
})(window);
