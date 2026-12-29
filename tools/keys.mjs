import {lab} from './lab.mjs';const L=await lab({w:1280,h:720});process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
await L.battle();await L.W(`S.lull=1e9;setInterval(()=>{S.safe=1e9;S.hp=100;S.owed=0},30);for(const u of arts())S.taken[u.name]=2;0`);await L.sleep(800);
const key=async(code,k,vk)=>{for(const type of ['rawKeyDown','keyUp'])await L.cdp('Input.dispatchKeyEvent',{type,code,key:k,windowsVirtualKeyCode:vk});};
const st=()=>L.W(`JSON.stringify(Object.fromEntries(['volley','sever','smoke','drake'].map(k=>[k,!!S.umbra[k]])))+' cut '+!!S.cut`);
for(const [c,k,v] of [['KeyG','g',71],['KeyE','e',69],['KeyQ','q',81],['KeyF','f',70],['KeyR','r',82]]){await key(c,k,v);await L.sleep(70);console.log(c,await st());await L.sleep(900);}
await L.W(`S.umbra=freshUmbra();0`);
for(const type of ['mousePressed','mouseReleased'])await L.cdp('Input.dispatchMouseEvent',{type,x:600,y:300,button:'right',clickCount:1});await L.sleep(60);console.log('right click',await st());
await L.sleep(500);await L.cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:600,y:300,button:'left',clickCount:1});await L.sleep(1200);console.log('held left',await st(),await L.W('S.umbra.step+" "+S.lastCut+" "+S.t'));await L.cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:600,y:300,button:'left',clickCount:1});
// frozen while paused, dead cleans up, swap cleans up
await L.W(`castSmoke();0`);await L.sleep(200);await L.W('pause();0');const a=await L.W('S.umbra.smoke?.t');await L.sleep(500);console.log('paused',a===await L.W('S.umbra.smoke?.t'));await L.W(`castDrake();$('menu').hidden=true;playing=true;0`);await L.sleep(900);
await L.W(`swapHero(3);0`);await L.sleep(300);console.log('swap',await L.W(`JSON.stringify([vampire.visible,ninja.visible,umbra.all.filter(m=>m.visible).length])`));
await L.W(`swapHero(6);for(const u of arts())S.taken[u.name]=4;castDrake();castSmoke();0`);await L.sleep(1200);
await L.W(`for(let i=0;i<120;i++)addEnemy('slab',{x:P.x+Math.sin(i)*(5+i%20),z:P.z+Math.cos(i)*(5+i%20),y:P.y});cheat.deathless=true;S.umbra.nextVolley=0;castVolley();0`);
console.log('ms per frame, busy',await L.W(`gl.setAnimationLoop(null);const T0=performance.now();for(let i=0;i<120;i++){S.umbra.nextVolley=0;castVolley();update(1/60);}((performance.now()-T0)/120).toFixed(2)`),'without art drawing',await L.W(`S.umbra=freshUmbra();clearUmbra();const T1=performance.now();for(let i=0;i<120;i++)update(1/60);((performance.now()-T1)/120).toFixed(2)`));
await L.W(`S.over='dead';finish();for(let i=0;i<40;i++)game.frame(1/60);0`);await L.sleep(1500);await L.shot('dead.jpg');
console.log(L.log.join('\n').slice(0,2000));await L.close();
