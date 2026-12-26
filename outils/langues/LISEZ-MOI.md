# Traductions

Une langue = un fichier `jeu/js/langues/xx.js`, ligne à ligne avec `cles.js` (les phrases françaises).

1. `node outils/langues/langues.js sortir` : écrit un fichier texte par langue dans `textes/`.
2. Nouvelle phrase : l'ajouter à la fin de `cles.txt` (dans une section `@…`), et à la même place dans chaque langue. Nouvelle langue : `xx.txt`, une ligne `[code, nom, drapeau]` dans `langs.json`, et au besoin alphabet, pluriels et ponctuation dans `langue.js`.
3. Serbe : traduire en latin (`srl.txt`), puis `python3 outils/langues/sr2cyr.py` fabrique le cyrillique (`sr.txt`). Croate : `python3 outils/langues/bs2hr.py` le fabrique depuis le bosniaque (`bs.txt` → `hr.txt`), à relire ensuite.
4. `node outils/langues/langues.js poser xx yy` : vérifie, écrit le jeu et la liste des langues.
5. `node tests/langues.js`, puis dans `tests/` : `python3 langues.py xx 1`, `2`, `3` et `python3 consignes_langues.py xx`.

Repères dans les phrases : voir « Langues » dans `CLAUDE.md`.
