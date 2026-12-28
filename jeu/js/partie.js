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
// Emporter sa partie d'une adresse (ou d'un téléphone) à l'autre : elle tient dans un code à copier puis à coller. « 1 » = compressé, « 0 » = tel quel (vieux navigateurs).
const passe = async (o, F) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new F('deflate'))).arrayBuffer());
async function code() {
  const j = lit(KEY); if (!j) return ''; let o = new TextEncoder().encode(j), v = 0; try { o = await passe(o, root.CompressionStream); v = 1; } catch (e) { /* pas de compression ici */ }
  let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode.apply(null, o.subarray(i, i + 8192)); return `KICKLINE${v}.${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.`;
}
async function lire(t) { // rend la partie contenue dans un texte collé, ou null si le code est faux ou coupé
  const m = String(t).replace(/\s+/g, '').match(/KICKLINE([01])\.([\w-]+)\./); if (!m) return null;
  try { let o = Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (m[1] === '1') o = await passe(o, root.DecompressionStream); const j = new TextDecoder().decode(o).replace(/</g, '‹').replace(/>/g, '›'), s = JSON.parse(j); return s && typeof s === 'object' && s.st && s.seen && s.av ? j : null; } catch (e) { return null; }
}
// La partie collée prend la place de celle d'aujourd'hui, qui est mise de côté si cette place est libre (perd = 1 : rien à garder).
function prendre(j, perd) { const a = lit(KEY); try { if (a && !perd && !lit(DEUX)) { pose(DEUX, a); if (lit(DEUX) !== a) throw 0; } pose(KEY, j); if (lit(KEY) !== j) throw 0; return true; } catch (e) { try { pose(KEY, a); } catch (f) { /* rien n'a bougé */ } return false; } }
T.Partie = { KEY, lit, echange, code, lire, prendre, autre: () => !!lit(DEUX) };
// Lien du jeu suivi de #neuf : une seule fois, le jeu s'ouvre comme à la toute première visite.
if (root.location && root.location.hash === '#neuf' && lit(KEY) && !lit(DEUX)) echange();
})(typeof window !== 'undefined' ? window : globalThis);
