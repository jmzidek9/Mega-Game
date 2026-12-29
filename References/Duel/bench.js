window.bench=(()=>{
 const F=[frames[0],frames[1]],wait=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});
 const errs=[];F.forEach((f,i)=>f.addEventListener('error',e=>errs.push(i+': '+e.message+' @'+e.lineno)));
 const cast=(g,s)=>{const S=g.S,R=Math.random;
  if(S.archer){if(R()<.3)g.castRain();if(R()<.2)g.castRequiem();if(R()<.3)g.soulStep();}
  else if(S.wizard){if(R()<.3)g.castMoon();if(R()<.3)g.castSky();if(R()<.2)g.castHour();}
  else if(S.vampire){if(R()<.3)g.castGale();if(R()<.3)g.castThorns();if(R()<.1)g.castSwarm();}
  else if(S.robot){if(R()<.2)g.castWhorl();if(R()<.3)g.castHunt();if(R()<.2)g.castBrood();if(R()<.3)g.castDoom();}
  else if(S.builder){for(const k of ['warden','rocket','armor'])if(R()<.3)g.forgeCast(k);}
  else if(S.ninja){if(R()<.3)g.castVolley();if(R()<.2&&s<16)g.castSever();if(R()<.2)g.castSmoke();if(R()<.2)g.castDrake();}
  else{if(s<6&&R()<.4&&!S.spin)g.toggleSpin();if(s<13&&R()<.25&&!S.oath)g.castOath();if(s<8)g.knell();}};
 const near=[3.6,14,11,7,8,5,4.4],bots=[{},{}];
 const hero=S=>S.archer?1:S.wizard?2:S.vampire?3:S.robot?4:S.builder?5:S.ninja?6:0;
 function drive(i,dt){const g=F[i].game,b=bots[i],P=g.P,e=g.E.find(e=>e.id===1);g.keys.clear();if(!e||g.duel.phase!=='fight')return;
  const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz),h=hero(g.S);b.t=(b.t||0)-dt;if(b.t<0){b.t=.5+Math.random()*1.4;b.s=Math.random()<.5?1:-1;b.j=Math.random()<.35;b.err=(Math.random()-.5)*.22;}
  g.look(Math.atan2(-dx,-dz)+b.err,.3);
  const w=near[h],sp=g.duel.spot,out=Math.hypot(P.x-sp.x,P.z-sp.z);
  if(d>w+1)g.keys.add('KeyW');else if(d<w-2)g.keys.add('KeyS');
  g.keys.add(b.s>0?'KeyD':'KeyA');
  const T=g.duel.t,rim=35-25*Math.min(1,Math.max(0,(T-60)/30));
  if(out>rim-5){g.keys.clear();const x=sp.x-P.x,z=sp.z-P.z,s=Math.sin(g.yaw),c=Math.cos(g.yaw),f=-x*s-z*c,r=x*c-z*s;if(Math.abs(f)>out*.35)g.keys.add(f>0?'KeyW':'KeyS');if(Math.abs(r)>out*.35)g.keys.add(r>0?'KeyD':'KeyA');} // back inside the ring, still facing the rival
  if(b.j){g.P.buffer=.13;b.j=false;}
  // summons close by draw some blows, as they would from a person
  g.basicAttack();b.c=(b.c||0)-dt;if(b.c<0){b.c=.35;cast(g,d);}
 }
 let clock=1e6;
 function take(){for(const f of F){f.game.gl.setAnimationLoop(null);f.performance.now=()=>clock;}
  // Messages are handed over at the end of each step instead of through the browser, which takes far longer than the game does.
  F.forEach((f,i)=>f.postMessage=data=>mail.push([i,data]));}
 const mail=[];let beats=0;
 const deliver=()=>{for(const [i,data] of mail.splice(0))F[i].dispatchEvent(new F[i].MessageEvent('message',{data,source:F[1-i]}));};
 async function tick(dt){clock+=dt*1000;for(let i=0;i<2;i++){if(!api.still)drive(i,dt);else F[i].game.keys.clear();F[i].game.update(dt);}deliver();if(++beats%60===0)await wait();}
 async function begin(a,b){ // hero a on the left against b on the right, up to the end of the countdown
  const [L,R]=F.map(f=>f.game),dt=1/30;
  L.hero=a;R.hero=b;
  L.duel.score=[0,0];
  L.duel.last=-1;
  for(let k=0;k<200;k++){
    if(L.duel.phase==='rest'&&R.duel.phase==='rest'&&k<2)L.duel.t=99;
    else if(k===0){L.S.hp=0;R.S.hp=0;L.duel.phase='rest';L.duel.t=99;}
    await tick(dt);
    if(k>3&&L.duel.phase==='count'&&R.duel.phase==='count'&&R.duel.n===L.duel.n&&hero(L.S)===a&&hero(R.S)===b)break;
  }
  if(hero(L.S)!==a||hero(R.S)!==b)throw Error('wrong heroes '+hero(L.S)+' '+hero(R.S));
  L.duel.t=9;while(L.duel.phase!=='fight'||R.duel.phase!=='fight')await tick(dt);
 }
 async function round(a,b,watch){
  await begin(a,b);const [L,R]=F.map(f=>f.game),dt=1/30,n=L.duel.n;let t=0,k=0;
  while(L.duel.phase!=='rest'&&k++<3200){await tick(dt);if(L.duel.phase==='fight'){t+=dt;watch?.(t,L,R);}}
  return {n,last:L.duel.last,t:+t.toFixed(1),hp:[L.S.hp,R.S.hp].map(v=>+v.toFixed(0))};
 }
 // Every art against a rival who stands still, then every summon struck from the other screen.
 const CASTS=[
  [['slash',4,g=>g.basicAttack()],['Whirlwind',4,g=>g.S.spin||g.toggleSpin()],['Oathfall',9,g=>g.S.oath||g.castOath()],['Death knell',6,g=>g.knell()],['Phantom Blades',2.4,()=>{}],['Twin Sentinels',14,()=>{}]],
  [['arrows',12,g=>g.basicAttack()],['Bone Rain',12,g=>g.castRain()],['Requiem',12,g=>g.castRequiem()],['Soul Step',12,g=>g.soulStep()],['Phantom Archers',14,()=>{}]],
  [['orb',9,g=>g.basicAttack()],['Hollow Moon',10,g=>g.castMoon()],['Still Hour',10,g=>g.castHour()],['Skyfall',10,g=>g.castSky()],['Star Colossus',10,g=>{if(!g.S.star.giant&&!g.S.gave){g.S.gave=1;g.S.star.sun=1e3;}g.S.star.sun>=240&&g.raiseGiant();}]],
  [['lash',7,g=>g.basicAttack()],['Blood Rain',5,g=>g.castGale()],['Bloodstone',8,g=>{if(!g.S.gave){g.S.gave=1;const e=g.E[0];g.S.blood.pools.push({x:e.x+3,y:e.y,z:e.z,age:1});}g.castThorns();}],['Bat Swarm',3,g=>g.S.blood.swarm||g.S.blood.nextSwarm>g.S.t||g.castSwarm()]],
  [['ring',8,g=>g.basicAttack()],['Iron Orbit',4,g=>g.castWhorl()],['Spider Brood',9,g=>g.castBrood()],['Hunting Halo',12,g=>g.castHunt()],['Red Judgment',12,g=>g.castDoom()]],
  [['hammer',6,g=>g.basicAttack()],['Mason Guard',10,g=>g.forgeCast('warden')],['Skyforge',12,g=>g.forgeCast('rocket')],['Forge Drones',12,()=>{}]],
  [['fangs',4.5,g=>g.basicAttack()],['Shuriken Storm',10,g=>g.castVolley()],['Severing Wind',9,g=>g.castSever()],['Smoke Bomb',4,g=>{g.castSmoke();if(g.S.umbra.smoke?.t>1)g.S.umbra.smoke.t=Math.max(g.S.umbra.smoke.t,7);}],['Jade Dragon',12,g=>g.castDrake()]]];
 const place=(d)=>{const [L,R]=F.map(f=>f.game),s=L.duel.spot;[[L,-d/2],[R,d/2]].forEach(([g,o])=>{const x=s.x+Math.sin(s.a)*o,z=s.z+Math.cos(s.a)*o;Object.assign(g.P,{x,z,y:g.surface(x,z).h,vx:0,vy:0,vz:0});g.look(Math.atan2(o,0)>0?s.a:s.a+Math.PI,.3);});};
 async function arts(h){
  const out={},dt=1/30,[L,R]=F.map(f=>f.game);api.still=true;
  for(const [name,d,go] of CASTS[h]){
   await begin(h,h===2?0:2);place(d);for(let i=0;i<15;i++)await tick(dt);
   const keep=/Blades|Sentinels|Archers|Drones/.test(name);let worst=0,run=0;
   for(const k of Object.keys(L.S.taken))if(k!==name&&/Phantom|Sentinels|Drones/.test(k))L.S.taken[k]=0;
   L.duel.score=[0,0];
   for(let i=0;i<(name==='Bat Swarm'?360:180)&&L.duel.phase==='fight';i++){go(L);R.S.hp=100;L.S.hp=100;await tick(dt);run=R.duel.caught?run+dt:0;worst=Math.max(worst,run);}
   out[name]=[+R.duel.lost.toFixed(1),+worst.toFixed(2)];
  }
  api.still=false;return out;
 }
 async function summons(){
  const out={},dt=1/30,[L,R]=F.map(f=>f.game);api.still=true;
  const cases=[['golem',5,2,g=>g.forgeCast('warden')],['rocket',5,8,g=>g.forgeCast('rocket')],['drone',5,10,()=>{}],['giant',2,3,g=>{if(!g.S.gave){g.S.gave=1;g.S.star.sun=1e3;g.raiseGiant();}}],['double',1,4,g=>g.soulStep()],['archer',1,14,()=>{}],['sentinel',0,16,()=>{}],['blade',0,20,()=>{}],['halo',4,5,g=>g.castHunt()],['spider',4,0,g=>g.castBrood()],['dragon',6,6,g=>g.castDrake()]];
  for(const [name,h,id0,go] of cases){
   await begin(0,h);place(12);let id=id0,seen=null,k=0;
   for(;k<150&&!seen;k++){go(R);await tick(dt);if(name==='spider')id=(L.E.find(e=>e.id>=100)||{}).id||0;seen=L.E.find(e=>e.id===id);}
   if(!seen){out[name]='never appeared';continue;}
   const mine=R.duel.mine.get(id),gap=mine?Math.hypot(mine.x-seen.x,mine.z-seen.z):-1;let hits=0;
   while(hits<60&&L.duel.theirs.get(id)===seen){L.strike(seen,200,1,0,0,0);hits++;R.S.hp=L.S.hp=100;for(let i=0;i<3;i++)await tick(dt);}
   for(let i=0;i<6;i++)await tick(dt);
   out[name]=[hits,'drawn apart '+gap.toFixed(1),L.duel.theirs.has(id)?'STILL HERE':'gone here',R.duel.mine.has(id)?'STILL THERE':'gone there'];
  }
  api.still=false;return out;
 }
 // Hits. The rival strafes past while every hero uses only the basic attack: what was struck on one screen against what arrived on the other,
 // how many swings connected, and whether each hero reaches a drone from right below it.
 async function hits(){
  const out={},dt=1/60,[L,R]=F.map(f=>f.game);api.still=true;
  for(let h=0;h<7;h++){
   await begin(h,5);R.forgeCast('armor');for(const k of Object.keys(L.S.taken))if(/Phantom|Sentinels/.test(k))L.S.taken[k]=0;
   let sent=0,blows=0,steep=0,off=0;const was=L.strikes=[],near=[3.4,9,7,5.5,6,4.6,3.6][h],send=F[1].dispatchEvent;
   F[1].dispatchEvent=function(e){const m=JSON.parse(e.data.m||'{}');if(m.type==='strikes')for(const o of m.list)if(o[0]===1){sent+=o[1];blows++;}return send.call(F[1],e);};
   for(let i=0;i<300&&L.duel.phase==='fight';i++){
    const s=L.duel.spot,a=i*dt*6/near*1.3;Object.assign(L.P,{x:s.x,z:s.z,y:L.surface(s.x,s.z).h,vx:0,vz:0});
    const x=s.x+Math.sin(a)*near,z=s.z+Math.cos(a)*near;Object.assign(R.P,{x,z,y:R.surface(x,z).h,vx:Math.cos(a)*7.8,vz:-Math.sin(a)*7.8});
    R.S.works.drones.forEach(d=>d.wait=9);const e=L.E.find(e=>e.id===1);if(e)L.look(Math.atan2(L.P.x-e.x,L.P.z-e.z),.3);
    if(e){steep=Math.max(steep,Math.abs(e.y-L.P.y));off=Math.max(off,Math.hypot(e.x-x,e.z-z));}
    L.basicAttack();R.S.hp=L.S.hp=100;R.S.works.warden=null;await tick(dt);
   }
   for(let i=0;i<6;i++)await tick(dt);delete F[1].dispatchEvent;
   // Now from below a drone.
   let under=0,seen=0;R.duel.hull.clear();for(let i=0;i<6;i++)await tick(dt);const from=L.S.t;
   for(let i=0;i<240&&L.duel.phase==='fight'&&!under;i++){
    const d=L.duel.theirs.get(10);if(d){seen++;Object.assign(L.P,{x:d.x,z:d.z,y:L.surface(d.x,d.z).h,vx:0,vz:0});if(d.hp<10||R.duel.hull.has(10))under=+(L.S.t-from).toFixed(2);}
    R.S.works.drones.forEach(d=>d.wait=9);L.basicAttack();R.S.hp=L.S.hp=100;await tick(dt);
   }
   out[h]={ground:+steep.toFixed(1),behind:+off.toFixed(1),blows,sent:+sent.toFixed(2),arrived:+R.duel.took.toFixed(2),droneFromBelow:under?under+' s':seen?'MISSED':'no drone'};
  }
  api.still=false;return out;
 }
 // The bots play while the damage of each hero drifts until everyone wins about as often. part of parts splits the pairs over several tabs.
 async function table(part,parts,each,out,ms=1e9){
  const until=Date.now()+ms,pairs=[];for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)pairs.push([i,j]);
  for(let k=0;k<each&&Date.now()<until;k++)for(let q=part;q<pairs.length;q+=parts){if(Date.now()>until)break;const [a,b]=k%2?pairs[q]:[...pairs[q]].reverse(),r=await round(a,b);out.push([a,b,r.last,r.t,...r.hp]);}
 }
 const setPower=p=>p&&F.forEach(f=>f.game.DUEL.power.splice(0,7,...p));
 // Pausing, draws, time running out, winning, a rematch and a player who leaves.
 async function flow(){
  const out={},dt=1/30,[L,R]=F.map(f=>f.game),q=(i,id)=>F[i].document.getElementById(id),run=async(t,stop)=>{for(let k=0;k<t/dt&&!stop?.();k++)await tick(dt);};
  api.still=true;await begin(0,1);await run(.5);
  const t0=L.duel.t,hp=L.S.hp;F[1].document.body.dispatchEvent(new F[1].KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));await run(3);
  out.pause={menu:!q(1,'menu').hidden,stopped:+(L.duel.t-t0).toFixed(2)<.3,left:+L.duel.spare.toFixed(1),says:q(1,'msg').textContent};
  await run(40,()=>q(1,'menu').hidden);out.pauseEnds={goesOn:q(1,'menu').hidden,spare:+L.duel.spare.toFixed(1)};
  await begin(0,1);L.suffer([1,500,0,1,0,0]);out.cap=+(100-L.S.hp).toFixed(1);
  L.duel.pool=28;L.S.hp=R.S.hp=.1;L.suffer([1,50,0,1,0,0]);R.suffer([1,50,0,1,0,0]);await run(.6);out.draw=[L.duel.phase,L.duel.last,L.duel.score.join(),R.duel.score.join()];
  await begin(0,1);R.S.hp=40;await run(.4);L.duel.t=89.9;await run(.6);out.time=[L.duel.phase,L.duel.last,L.duel.score.join(),!!R.S.down];
  await run(8,()=>L.duel.phase==='fight'&&R.duel.phase==='fight');L.duel.score=[2,0];R.S.hp=.1;R.suffer([1,50,0,1,0,0]);await run(6,()=>L.duel.phase==='over'&&R.duel.phase==='over');
  out.over=[0,1].map(i=>[q(i,'title').textContent,q(i,'msg').textContent,q(i,'go').textContent,!q(i,'menu').hidden]);const n=L.duel.n;
  q(0,'go').click();await run(1);out.oneAsks=[L.duel.phase,q(0,'go').textContent];q(1,'go').click();await run(6,()=>R.duel.phase==='fight');
  out.rematch=[L.duel.n>n,L.duel.score.join(),R.duel.score.join(),L.duel.phase,R.duel.phase,q(0,'menu').hidden&&q(1,'menu').hidden,R.S.hp];
  // Hits with odd numbers, from a round that is over, or for something that is not there must do nothing.
  const h=R.S.hp;R.suffer([999,50,0,1,0,0]);F[1].dispatchEvent(new F[1].MessageEvent('message',{data:{from:'XXXXX',m:JSON.stringify({type:'strikes',n:R.duel.n,list:[[1,50,0,1,0,0]]})},source:null}));out.ignored=R.S.hp===h;
  R.gl.setAnimationLoop(null);q(1,'back').click();await wait();deliver();await new Promise(r=>setTimeout(r,2500));
  out.left=[F[0].document.body.classList.contains('dueling'),q(0,'hall').hidden,q(0,'teamBar').hidden?'':q(0,'teamBar').textContent,q(0,'duelBar').hidden];
  api.still=false;return out;
 }
 const api={hold:v=>api.still=v,hits,flow,table,setPower,F,wait,arts,summons,begin,place,errs,drive,bots,hero,cast,take,tick,round};
 return api;
})();