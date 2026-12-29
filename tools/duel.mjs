// A live duel in split screen: how evenly the rival and their summons move on the other screen, and how many frames a second both sides get.
// node tools/duel.mjs [hero on the left] [hero on the right] [map] [online]. The last one delays every message by 40 to 80 ms at random, like a connection between two homes.
import {lab} from './lab.mjs';const [a=0,b=5,map='highlands',net]=process.argv.slice(2);const L=await lab({w:1920,h:1080,hash:'?split'});
process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
const f=(i,h,c)=>L.ev(`frames[${i}].${h}$(${JSON.stringify(c)})`),until=async(i,c,s=20)=>{for(let k=0;k<s*5;k++){if(await f(i,'W',c).catch(()=>0))return true;await L.sleep(200);}throw Error('never: '+c);};
for(let i=0;i<60;i++){await L.sleep(400);if(await L.ev('!!(frames[0]?.T$&&frames[1]?.T$)').catch(()=>0))break;}
for(let i=0;i<60&&!await f(0,'T','members.length');i++)await L.sleep(200);
await f(0,'T',`equipped=${a};0`);await f(1,'T',`equipped=${b};0`);await f(0,'T',`startParty(11,'${map}',true);0`).catch(e=>console.log(e.message));
await until(0,"duel?.phase==='fight'");await until(1,"duel?.phase==='fight'");
// The left one stands and watches. The right one runs in circles with everything out, and nobody can fall.
for(const i of [0,1])await f(i,'W',`setInterval(()=>{if(!S.down)S.hp=100;duel.t=min(duel.t,5);const e=E.find(e=>e.id===1);if(e)yaw=Math.atan2(P.x-e.x,P.z-e.z);${i?"keys.add('KeyA');if(S.builder)for(const k of ['warden','armor'])forgeCast(k);if(S.robot)castHunt();if(S.wizard){S.star.sun=1e3;if(!S.star.giant)raiseGiant();}if(S.archer)soulStep();if(S.ninja)castDrake();":''}},20);0`);
if(net)await L.ev(`[frames[0],frames[1]].forEach((f,i,all)=>{let due=0;f.postMessage=data=>{due=Math.max(due,performance.now()+40+Math.random()*40);setTimeout(()=>f.dispatchEvent(new f.MessageEvent('message',{data,source:all[1-i]})),due-performance.now());};});1`);
for(const i of [0,1])await f(i,'W',`{const u=update,g=drawScene,w=window.cost={n:0,logic:0,draw:0};update=dt=>{const t=performance.now();u(dt);w.logic+=performance.now()-t;w.n++;};const r=gl.render.bind(gl);gl.render=(...a)=>{const t=performance.now();r(...a);w.draw+=performance.now()-t;w.calls=gl.info.render.calls;w.tris=gl.info.render.triangles;};}0`);
await L.sleep(net?6000:3500);
const watch=async i=>f(i,'W',`new Promise(done=>{const rows=[],own=${i}===1,t0=performance.now();(function go(){const t=frameAt,k=own?null:mates[0].kit,s=own?S:k.S,at=own?hero.position:k.hero.position,g=s.works.warden?(own?workshop:k.workshop).guard:null,h=s.steel.hunt,d=s.bow.double,G=s.star.giant,D=s.umbra.drake?.heads?.[0];
  rows.push([t,{hero:[at.x,at.z],golem:g&&[g.position.x,g.position.z,g.rotation.y],halo:h&&[h.x,h.z],double:d&&[d.x,d.z],giant:G&&[G.x,G.z],dragon:D&&[D.x,D.z]}]);if(t-t0<4000)requestAnimationFrame(go);else{
  const out={fps:round(rows.length/4)};const dts=rows.slice(1).map((r,j)=>r[0]-rows[j][0]).sort((a,b)=>a-b);out.slowest=dts.slice(-3).map(round);
  for(const k of Object.keys(rows[0][1])){const v=[],turn=[];for(let j=1;j<rows.length;j++){const p=rows[j-1][1][k],q=rows[j][1][k];if(!p||!q)continue;v.push(hypot(q[0]-p[0],q[1]-p[1])/(rows[j][0]-rows[j-1][0])*1e3);if(q.length>2)turn.push(abs(Math.atan2(sin(q[2]-p[2]),cos(q[2]-p[2]))));}
    if(v.length<20)continue;const steps=v.slice(1).map((x,j)=>abs(x-v[j])),mean=v.reduce((a,b)=>a+b)/v.length;out[k]={speed:+mean.toFixed(1),uneven:+(steps.reduce((a,b)=>a+b)/steps.length/(mean||1)).toFixed(2),still:+(v.filter(x=>x<.05).length/v.length).toFixed(2),...turn.length?{biggestTurn:+max(...turn).toFixed(2)}:{}};}
  const s2=own?S:mates[0].kit.S;out.armor=(own?workshop:mates[0].kit.workshop).armor.filter(q=>q.piece.visible).length+' plates, '+JSON.stringify(s2.works.armor)+' at '+S.t.toFixed(1);out.cost='logic '+(cost.logic/cost.n).toFixed(1)+' ms, drawing '+(cost.draw/cost.n).toFixed(1)+' ms, '+cost.calls+' calls, '+cost.tris+' triangles';done(JSON.stringify(out));}})();})`);
const r=await Promise.all([watch(0),watch(1)]);console.log('as seen by the other',r[0]);console.log('on its own screen   ',r[1]);
await L.shot(`duel-${a}-${b}.jpg`);
console.log(L.log.join('\n').slice(0,1500));await L.close();
