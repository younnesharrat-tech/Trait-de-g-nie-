# Gestes et état partagés par les tests
DRAG="""([from,pts,goal,high,rel])=>{const A=TG.api,s=TG.G.sim,cv=document.getElementById('cv');const o=typeof from==='number'?s.P[from]:s.b;
 const w=[[o.x,typeof from==='number'?1:0.2,o.z]];let px=o.x,pz=o.z;const all=pts.map(p=>[p[0],.2,p[1]]);if(goal)all.push([goal[0],goal[1],0]);
 for(const q of all){for(let i=1;i<=8;i++)w.push([px+(q[0]-px)*i/8,q[1]===.2?.2:(.2+(q[1]-.2)*i/8),pz+(q[2]-pz)*i/8]);px=q[0];pz=q[2]}
 const S=w.map(p=>A.toScreen(p[0],p[1],p[2]));const ev=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:p.x,clientY:p.y,bubbles:true}));
 ev('pointerdown',S[0]);if(TG.G.draw)TG.G.draw.fs=high===false?.65:.5;for(const p of S.slice(1))ev('pointermove',p);window.__rel=()=>ev('pointerup',S[S.length-1]);if(rel)window.__rel();return [TG.G.draw&&TG.G.draw.k,TG.G.draw&&TG.G.draw.path&&TG.G.draw.path.len,TG.G.draw&&TG.G.draw.path&&TG.G.draw.path.shot]}"""
ST="()=>({ph:TG.G.sim&&TG.G.sim.phase,why:TG.G.sim&&TG.G.sim.why,scr:TG.G.scr,ink:TG.G.ink,used:TG.G.used,ts:TG.G.ts,n:TG.G.n})"
AUTO="""(lv)=>{const A=TG.api,G=TG.G;if(lv>=0)A.startLevel(lv);const D=1/30;const run=n=>{for(let i=0;i<n;i++)A.tick(D)};run(45);let log=[];
 for(let k=0;k<5;k++){const s=G.sim;if(s.phase!=='aim')break;const left=Math.min(3,5-k),think=(s.L.slow??G.L.slow)?.1:0;
  // retrouve le premier geste gagnant
  const os=TG.options(s);let ok=null;for(const o of os){const c=s.clone();c.kick(o.path);const ph=TG.runOut(c);if(ph==='goal'){ok=o;break}if(ph==='aim'&&o.k==='passe'){if(left<2)continue;const q=TG.solve(c,{depth:left-1,first:true,max:left>2?600:300,think});if(q.wins){ok=o;break}}}
  if(!ok){log.push('no');break}
  s.kick(ok.path);G.acted=true;if(!ok.path.shot)G.cam={p:G.cp.clone(),l:G.cl.clone()};log.push(ok.k);let g=0;while((s.phase==='fly'||s.phase==='loose')&&g++<400)A.tick(D);run(12)}
 return [G.sim.phase,G.sim.why,log.join('>'),G.used|0,G.n]}"""
DRV="""()=>{const A=TG.api,G=TG.G,s=G.sim;const tick=n=>{for(let i=0;i<n;i++)A.tick(1/30)};window.__n=(window.__n||0)+1;
 if(G.scr==='hud'&&s&&!G.fly&&s.phase==='aim'&&!G.rew&&G.playT>1.6&&G.settle<=0){if(G.L.kind==='pdef'){s.defend(Math.random()<.5?-2.9:2.9,Math.random()<.5?.5:2);G.acted=true;tick(2);return 'défend '+s.phase}const os=TG.options(s);let ok=null;for(const o of os){const c=s.clone();c.kick(o.path);const ph=TG.runOut(c);if(ph==='goal'){ok=o;break}if(ph==='aim'&&o.k==='passe'&&!ok){const q=TG.solve(c,{depth:2,first:true,max:120});if(q.wins)ok=o}}
  if(window.__bad){ok=os[0];window.__bad=0}if(!ok)ok=os[Math.floor(os.length/2)];s.kick(ok.path);G.acted=true;if(!ok.path.shot)G.cam={p:G.cp.clone(),l:G.cl.clone()};tick(2);return 'kick '+ok.k}
 tick(4);A.render();return G.scr+' '+(s?s.phase:'-')+' '+(G.match?G.match.us+'-'+G.match.them+' '+G.match.min:'')+(G.fly?' fly':'')}"""
