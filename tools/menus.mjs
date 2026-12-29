import {lab} from './lab.mjs';const L=await lab({w:1920,h:1080});process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
await L.sleep(1500);
await L.TT(`tabs[1].click();rotateTo(6);0`);await L.sleep(1800);await L.shot('u0.jpg');
await L.TT(`tabs[0].click();0`);await L.sleep(1500);await L.shot('u1.jpg');
console.log(await L.TT(`JSON.stringify([equipped,$('ratings').innerText])`));
await L.TT(`tabs[2].click();showArts(6);0`);await L.sleep(900);await L.shot('u2.jpg');
await L.TT(`$('library').children[2].click();0`);await L.sleep(700);await L.shot('u3.jpg');
// save, reload and go on
await L.TT(`tabs[0].click();prepare(0,null,'highlands');launch(0,null);0`);await L.sleep(1500);
await L.W(`$('go').click?.();playing=true;$('menu').hidden=true;$('menu').classList.remove('intro');$('hall').style.display='none';S.lull=1e9;S.safe=1e9;for(const u of arts())S.taken[u.name]=3;0`);
console.log(await L.W(`cheat.still=true;for(let i=0;i<9;i++)addEnemy('slab',{x:P.x+4+i,z:P.z+i%3*3-3,y:P.y});for(const e of E)e.rise=1;castDrake();for(let i=0;i<70;i++)stepRun(1/60);castSmoke();castVolley();stepRun(.05);castSever();stepRun(.05);checkpoint();const r=JSON.parse(JSON.stringify(saves[0].stats.umbra));JSON.stringify({ninja:saves[0].stats.ninja,sever:r.sever,volley:r.volley,smoke:!!r.smoke,heads:r.drake?.heads?.length,cd:r.nextDrake>S.t})`));
await L.TT(`const rec=JSON.parse(JSON.stringify(saves[0]));prepare(0,rec);launch(0,rec);0`);await L.sleep(1200);
console.log(await L.W(`playing=true;$('menu').hidden=true;S.lull=S.safe=1e9;const w0=[S.ninja,ninja.visible,!!S.umbra.smoke,S.umbra.drake?.heads?.length,S.taken['Jade Dragon']];for(let i=0;i<60;i++){game.frame(1/60);}JSON.stringify([w0,umbra.spines[0].body.visible,S.umbra.drake?.t])`));
await L.shot('u4.jpg');
console.log(await L.W(`for(let i=0;i<800;i++)stepRun(1/60);JSON.stringify([S.umbra.drake,S.umbra.smoke])`));
await L.W(`pause();0`);await L.sleep(600);await L.shot('u5.jpg');
await L.W(`resume();playing=true;S.taken={};S.owed=1;0`);await L.sleep(900);await L.shot('u6.jpg');
console.log(L.log.join('\n').slice(0,2500));await L.close();
