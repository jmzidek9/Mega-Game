import {lab} from './lab.mjs';const L=await lab({w:1600,h:700,hash:'?split'}).catch(e=>{console.log(e);process.exit()});process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
const f=(i,h,c)=>L.ev(`frames[${i}].${h}$(${JSON.stringify(c)})`);
for(let i=0;i<60;i++){await L.sleep(400);if(await L.ev('!!(frames[0]?.T$&&frames[1]?.T$)').catch(()=>0))break;}
await L.sleep(2500);
console.log(await f(0,'T','JSON.stringify([side,members.length])'),await f(1,'T','JSON.stringify([side,leader])'));
await f(0,'T','equipped=0;tabs[1].click();rotateTo(1);tabs[0].click();0');await f(1,'T','tabs[1].click();rotateTo(6);tabs[0].click();0');await L.sleep(1500);await L.shot('q0.jpg');
await f(0,'T',"startParty(11,'highlands');0");await L.sleep(3500);
for(const i of [0,1])await f(i,'W',`$('menu').hidden=true;playing=true;$('menu').classList.remove('intro');for(const u of arts())S.taken[u.name]=4;setInterval(()=>{S.lull=1e9;S.safe=1e9;S.hp=100;S.owed=0;},30);0`);
await f(0,'W',`for(let i=0;i<14;i++)addEnemy('slab',{x:P.x+Math.sin(yaw+PI+(i%7-3)*.25)*(8+i%3*3),z:P.z+Math.cos(yaw+PI+(i%7-3)*.25)*(8+i%3*3),y:P.y});for(const e of E){e.hp=9e3;}cheat.still=true;0`);
await L.sleep(900);await f(1,'W',`yaw=${'yaw'};P.x+=0;0`);
const say=async()=>console.log(await f(0,'W',`const k=mates[0]?.kit;JSON.stringify({pos:[...positions.values()].map(p=>[p.ninja]),n:k?.S.ninja,cut:!!k?.S.cut,umbra:k&&Object.fromEntries(['volley','sever','smoke','drake'].map(x=>[x,!!k.S.umbra[x]])),stars:k?.umbra.stars.length,scars:k?.umbra.scars.length,body:k?.umbra.spines[0].body.visible,kills:S.kills,hp:E.map(e=>Math.round(9e3-e.hp)).join()})`));
const go=async(c,t,n)=>{await f(1,'W',c+';0');await L.sleep(t);await L.shot(n);await say();};
await go('basicAttack()',130,'q1.jpg');await go('castVolley()',260,'q2.jpg');await go('castSmoke()',900,'q3.jpg');
console.log('hidden on leader',await f(0,'W',"JSON.stringify([prey.length,prey.filter(q=>q.decoy).length,smokes().length])"));
await go('P.x+=9',260,'q7.jpg');console.log('mate smoke',await f(0,'W',"JSON.stringify([mates[0].kit.S.umbra.smoke?.t,smokes().length])"),'own',await f(1,'W','S.umbra.smoke?.t'));
await go('castDrake()',1700,'q4.jpg');await go('castSever()',330,'q5.jpg');await go('0',500,'q6.jpg');
await L.sleep(6000);await say();
console.log(L.log.join('\n').slice(0,2500));await L.close();
