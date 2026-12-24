// Prépare les actions en arrière-plan pour que l'image ne se fige jamais.
importScripts('sim.js', 'levels.js');
onmessage = e => { const { id, h, seed, o, n } = e.data; let L = null; try { L = o && o.def ? TG.contre(h, seed, o) : n === undefined ? TG.action(h, seed, o) : TG.endless(n, seed); } catch (x) {} postMessage({ id, L }); };
