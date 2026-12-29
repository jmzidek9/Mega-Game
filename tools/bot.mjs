import {lab} from './lab.mjs';
const [,,mode,whos,N='4',opt='{}']=process.argv,L=await lab({w:320,h:200});
process.on('uncaughtException',async e=>{console.log(e.message);await L.close();});
for(const who of whos.split(',').map(Number)){
 await L.battle(who,7);
 const r=await L.W(`(()=>{gl.setAnimationLoop(null);const o=${opt};
 const cast=()=>{const near=E.filter(e=>hypot(e.x-P.x,e.z-P.z)<14).length;if(near<3)return;
  [()=>{knell();if(!S.spin&&!S.oath){if(S.t>(S.nextSpin||0))toggleSpin();else if(near>5&&S.t>(S.nextOath||0))castOath();}},()=>{castRain();soulStep();castRequiem();},()=>{castMoon();castHour();castSky();},()=>{castGale();castThorns();if(!S.blood.swarm&&S.hp<45)castSwarm();},()=>{castWhorl();castBrood();castHunt();if(!S.steel.marks.length||S.steel.doom?.t>1)castDoom();},()=>{for(const k of ['warden','rocket','armor'])forgeCast(k);},()=>{castVolley();if(!S.umbra.drake)castDrake();if(near>4||S.hp<50)castSmoke();castSever();}][${who}]();};
 const out=[];
 for(let run=0;run<${N};run++){
  equipped=${who};resetRun();equip(${who});cheat.used=true;S.t=5;let turn=(run+(o.from||0))*.9,ph=S.phase;const dt=1/30;
  if(${mode==='dps'}){for(const u of arts())S.taken[u.name]=o.rank?.[u.name]??(o.all??4);S.lvl=30;gotoPhase(o.phase||8);S.lull=0;}
  let taken=0,k0=S.kills,t0=S.t,lim=${mode==='dps'?40:900};
  for(let i=0;i<lim/dt&&!S.over;i++){
   if(S.scene)S.scene.t=99;
   let best=null,d=1e9;for(const e of E){const l=hypot(e.x-P.x,e.z-P.z);if(l<d&&e.rise>.5&&e.hp>0){d=l;best=e;}}
   if(best)yaw=Math.atan2(best.x-P.x,best.z-P.z)-PI;
   // circle round the middle of the map's start, away from the nearest foe
   const c=spawnAt,a=Math.atan2(P.x-c.x,P.z-c.z),R=hypot(P.x-c.x,P.z-c.z),want=a+PI/2+(R>22?.7:R<14?-.7:0);let wx=sin(want),wz=cos(want);if(best&&d<3.2){wx+=(P.x-best.x)/d*.8;wz+=(P.z-best.z)/d*.8;const l=hypot(wx,wz)||1;wx/=l;wz/=l;}
   const still=S.oath||kneeling()||S.umbra?.sever;
   for(let k=0;k<4;k++)step(P,still?{wx:0,wz:0}:{wx,wz,swift:S.ninja?SWIFT:0,fast:S.blood.swarm?FLOCK[S.blood.swarm.rank].fast:0},dt/4);
   if(!still){cast();basicAttack();}
   const h=S.hp;if(${mode==='dps'}){S.xp=0;}
   stepRun(dt);if(S.hp<h)taken+=h-S.hp;
   if(${mode==='dps'}){S.hp=100;S.over=null;S.owed=0;S.phase=o.phase||8;S.mark=S.kills;S.called=0;S.scene=null;}
   else while(S.owed>0){const c=eligibleArts();const u=c.length&&c[floor(Math.random()*c.length)];if(u)S.taken[u.name]=(S.taken[u.name]||0)+1;S.owed--;delete S.choices;}
  }
  out.push([S.kills-k0,round(taken),S.phase,round(S.t-t0),S.over||'alive']);
 }return JSON.stringify(out);})()`.replace('const out=[];','const spawnAt=spawn();const out=[];'));
 const o=JSON.parse(r),av=i=>(o.reduce((a,b)=>a+b[i],0)/o.length).toFixed(1);
 console.log(mode,'hero',who,'kills',av(0),'taken',av(1),'phase',av(2),'secs',av(3),mode==='run'?o.map(x=>x[0]).join():'' );
}
console.log(L.log.slice(0,3).join('\n'));await L.close();
