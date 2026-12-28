# Écrit dans jeu/sw.js la liste des fichiers du jeu et leur empreinte. À relancer avant chaque mise en ligne :
# sans cela, les téléphones qui ont l'appli gardent l'ancienne version. python3 outils/appli.py [verifie]
import hashlib, json, os, re, sys
J = os.environ.get('JEU', os.path.dirname(os.path.abspath(__file__)) + '/../jeu').rstrip('/') + '/'  # JEU=autre/dossier : pour les tests
F = {}
for d, _, N in os.walk(J):
    for n in N:
        p = os.path.relpath(os.path.join(d, n), J).replace(os.sep, '/')
        if p != 'sw.js' and not p.endswith('.txt') and not n.startswith('.'): F[p] = hashlib.sha1(open(J + p, 'rb').read()).hexdigest()[:10]
F = dict(sorted(F.items())); V = hashlib.sha1(json.dumps(F).encode()).hexdigest()[:10]
s = open(J + 'sw.js', encoding='utf8').read()
t = re.sub(r"const V = '[^']*', L = \{[^}]*\};", lambda m: f"const V = '{V}', L = {json.dumps(F, separators=(',', ':'))};", s, count=1)
if 'verifie' in sys.argv: print('à jour' if s == t else 'sw.js n’est pas à jour : python3 outils/appli.py'); sys.exit(s != t)
open(J + 'sw.js', 'w', encoding='utf8').write(t); print(V, len(F), 'fichiers')
