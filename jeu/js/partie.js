// KickLine Soccer — deux emplacements de sauvegarde : la partie en cours et celle mise de côté.
// « Repartir de zéro » met la partie de côté, rien n'est effacé ; on peut la reprendre dans Réglages.
(root => {
const T = root.TG = root.TG || {}, KEY = 'trait-de-genie-1', DEUX = KEY + '-avant';
const lit = k => { try { return root.localStorage.getItem(k); } catch (e) { return null; } };
const pose = (k, v) => v === null ? root.localStorage.removeItem(k) : root.localStorage.setItem(k, v);
// Échange les deux emplacements. Une partie n'est retirée de sa place qu'une fois sa copie relue à l'identique.
function echange() {
  const a = lit(KEY), b = lit(DEUX);
  try { pose(DEUX, a); if (lit(DEUX) !== a) throw 0; pose(KEY, b); if (lit(KEY) !== b) throw 0; return true; } catch (e) { try { pose(KEY, a); pose(DEUX, b); } catch (f) { /* mémoire du téléphone refusée : rien n'a bougé */ } return false; }
}
T.Partie = { KEY, lit, echange, autre: () => !!lit(DEUX) };
// Lien du jeu suivi de #neuf : une seule fois, le jeu s'ouvre comme à la toute première visite.
if (root.location && root.location.hash === '#neuf' && lit(KEY) && !lit(DEUX)) echange();
})(typeof window !== 'undefined' ? window : globalThis);
