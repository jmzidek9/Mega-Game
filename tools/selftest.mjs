import {lab} from './lab.mjs';
globalThis.EQ=0;
for(const realm of (process.argv[2]||'highlands').split(',')){const L=await lab({realm});if(realm!=='highlands')await L.battle(0,11,realm);
const r=await L.ev('JSON.stringify(game.selfTest())');const o=JSON.parse(r);console.log(realm,JSON.stringify(o.ninjaArts,null,1),Object.entries(o).filter(([k,v])=>v===false||Array.isArray(v)&&v.length&&k!=='ninjaArts').map(([k,v])=>k+JSON.stringify(v).slice(0,200)));console.log(L.log.join('\n').slice(0,1500));
if(realm===(process.argv[2]||'highlands').split(',').at(-1))await L.close();}
