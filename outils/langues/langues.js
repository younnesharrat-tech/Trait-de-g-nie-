// Traductions du jeu : du code vers des fichiers texte, et retour. Voir LISEZ-MOI.md.
// node langues.js sortir            jeu/js/langues/*.js  ->  outils/langues/textes/*.txt (non gardés dans le dépôt)
// node langues.js poser xx yy       vérifie xx.txt contre cles.txt, écrit jeu/js/langues/xx.js, puis la liste des langues de langue.js
const fs = require('fs'), path = require('path'), JS = path.join(__dirname, '../../jeu/js/'), D = JS + 'langues/', X = path.join(__dirname, 'textes/');
const lire = f => { const o = {}; let s = ''; for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l.trim()) continue; if (l[0] === '@') { s = l.trim(); o[s] = []; } else o[s].push(l.trim()); } return o; };
const ecrire = (n, t) => fs.writeFileSync(D + n + '.js', `// KickLine Soccer — ${n === 'cles' ? 'phrases françaises : la clé de toutes les traductions (voir js/langue.js)' : 'traduction « ' + n + ' », ligne à ligne avec cles.js'}\n(window.TG = window.TG || {}).LX = Object.assign(window.TG.LX || {}, { ${n}: String.raw\`\n${t.trim()}\n\` });\n`);
const [quoi, ...codes] = process.argv.slice(2);
if (quoi === 'sortir') { fs.mkdirSync(X, { recursive: true }); let n = 0; for (const f of fs.readdirSync(D)) { if (f === 'noms.js') continue; const t = fs.readFileSync(D + f, 'utf8'), i = t.indexOf('String.raw`') + 11; fs.writeFileSync(X + f.replace('.js', '.txt'), t.slice(i, t.lastIndexOf('`')).trim() + '\n'); n++; } console.log(n, 'fichiers dans', X); }
else if (quoi === 'poser') {
  const K = lire(X + 'cles.txt'); let bad = 0; const dire = (...a) => { bad++; console.log(...a); };
  ecrire('cles', fs.readFileSync(X + 'cles.txt', 'utf8'));
  for (const n of codes) {
    const V = lire(X + n + '.txt'); for (const s in V) if (!K[s]) dire(n, 'section inconnue', s);
    for (const s in K) { const a = K[s], b = V[s] || []; if (a.length !== b.length) dire(n, s, 'attendu', a.length, 'reçu', b.length); a.forEach((k, i) => { const v = b[i]; if (v === undefined || v === '=') return; const nb = (k.match(/\{[noxgl]\}/g) || []).length, u = new Set((v.match(/\{(\d)/g) || []).map(q => +q[1])); for (let j = 0; j < nb; j++) if (!u.has(j)) dire(n, s, i, 'il manque', j, ':', k, '→', v); for (const j of u) if (j >= nb) dire(n, s, i, 'en trop', j, ':', k, '→', v); if (/[`\\]|\$\{/.test(v)) dire(n, 'signe interdit', v); }); }
    ecrire(n, Object.keys(K).map(s => s + '\n' + (V[s] || []).join('\n')).join('\n'));
  }
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'langs.json'), 'utf8')).filter(q => q[0] === 'fr' || fs.existsSync(D + (q[3] || q[0]) + '.js')), t = '[' + L.map(q => '[' + q.map(x => `'${x}'`).join(', ') + ']').join(', ') + ']';
  const p = JS + 'langue.js'; fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/const LIST = .*;\n/, () => 'const LIST = ' + t + ';\n')); console.log(bad ? bad + ' défauts' : 'tout est aligné', '·', L.length, 'langues');
} else console.log('sortir | poser xx yy');
