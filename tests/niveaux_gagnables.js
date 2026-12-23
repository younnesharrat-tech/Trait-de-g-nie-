require('../jeu/js/sim.js');require('../jeu/js/levels.js');
const T=globalThis.TG;const only=process.argv[2];
const pc=(a,b)=>b?(100*a/b).toFixed(0).padStart(3)+'%':'  -';
T.LEVELS.forEach((L,i)=>{ if(only&&+only!==i+1)return;
 const s=new T.Sim(L);if(L.slow)s.step(.25);
 const by={0:[0,0],1:[0,0],2:[0,0]};let ben=[0,0],pass=[0,0],louche=[0,0],objOK=0,objN=0;const G=T.GOALS[L.o][1];
 function shots(st,d){for(const o of T.options(st)){if(o.k==='passe')continue;const c=st.clone();c.kick(o.path);const w=T.runOut(c)==='goal';by[d][1]++;if(w){by[d][0]++;objN++;if(G(c.S))objOK++}
   if(o.k==='louche'){louche[1]++;if(w)louche[0]++}
   if(d<2)for(const b of[-1.5,1.5]){const e=st.clone();e.kick(o.path);const g=T.runOut(e,b)==='goal';ben[1]++;if(g)ben[0]++}}}
 function rec(st,d,m){shots(st,d);if(d>=m)return;const nx=[];for(const o of T.options(st)){if(o.k!=='passe')continue;const c=st.clone();c.kick(o.path);const ok=T.runOut(c)==='aim';if(!d){pass[1]++;if(ok)pass[0]++}if(ok){if(L.slow)c.step(.25);if(c.phase==='aim')nx.push(c)}}
  const st2=d?4:1;for(let k=0;k<nx.length;k+=st2)rec(nx[k],d+1,m)}
 rec(s,0,Math.min(2,L.a.length));
 console.log(String(i+1).padStart(2),L.n.padEnd(18),'direct',pc(...by[0]),'| passes ok',pc(...pass),'| tir après 1p',pc(...by[1]),'2p',pc(...by[2]),'| effet',pc(...ben),'| louche',pc(...louche),'| obj',L.o,pc(objOK,objN));
});
