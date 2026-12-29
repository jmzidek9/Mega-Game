// node tools/view.mjs <hero 0-6> <rank> <realm> "<code to run>" [seconds,seconds,...]   Saves one picture for each time.
import {lab} from './lab.mjs';
const [,,hero='6',rank='4',realm='highlands',code='castVolley()',times='.2,.4,.7']=process.argv,L=await lab({w:1280,h:720});
process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
await L.battle(+hero,11,realm);await L.stage(+rank,24);await L.W(code+';0');let at=0;
for(const t of times.split(',').map(Number)){await L.W(`F(${t-at});0`);at=t;await L.sleep(80);await L.shot(`view-${hero}-${rank}-${realm}-${t}.jpg`,85);}
console.log('pictures in %TEMP%/tollgrave-shots',L.log.join('\n').slice(0,2500));await L.close();
