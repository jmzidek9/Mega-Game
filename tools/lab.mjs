// Opens the real game in a hidden Chrome with a throwaway profile, so real saves are never touched. See Test tools in CLAUDE.md.
import {spawn} from 'node:child_process';import fs from 'node:fs';import http from 'node:http';import os from 'node:os';import path from 'node:path';
const GAME=process.env.GAME||new URL('../index.html',import.meta.url);
export async function lab({w=1280,h=720,hash='',realm='highlands',seed=11}={}){
  const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');if(!/^\/(index\.html)?($|\?)/.test(q.url)){r.statusCode=404;return r.end();}
    let s=fs.readFileSync(GAME,'utf8');s=s.replace('window.game = {','window.W$=c=>eval(c); window.game = {');const i=s.lastIndexOf('</script>');s=s.slice(0,i)+'\nwindow.T$=c=>eval(c);\n'+s.slice(i);r.end(s);}).listen(0);
  await new Promise(r=>srv.once('listening',r));const port=srv.address().port,dir=fs.mkdtempSync(path.join(os.tmpdir(),'lab-'));
  const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,`--window-size=${w},${h}`,'--mute-audio','--no-first-run','--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','pipe']});
  const url=await new Promise((ok,no)=>{let b='';ch.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0]);});setTimeout(()=>no(b),15000);});
  const list=await (await fetch(`http://127.0.0.1:${new URL(url).port}/json`)).json(),ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);let id=0;const wait=new Map(),log=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){wait.get(d.id)?.(d);wait.delete(d.id);}else if(d.method==='Runtime.consoleAPICalled'&&['error','warning','assert'].includes(d.params.type))log.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description??JSON.stringify(a.preview?.properties?.map(p=>p.value))).join(' ').slice(0,1500));else if(d.method==='Runtime.exceptionThrown')log.push('THROW '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text));};
  const cdp=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
  const ev=async c=>{const r=await cdp('Runtime.evaluate',{expression:c,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description||'?');return r.result?.result?.value;};
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:`http://127.0.0.1:${port}/index.html${hash}`});
  for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,250));if(await ev('!!(window.game&&window.T$)||frames.length>1').catch(()=>0))break;}
  const W=c=>ev('W$('+JSON.stringify(c)+')'),TT=c=>ev('T$('+JSON.stringify(c)+')');
  const L={cdp,ev,W,TT,log,sleep:t=>new Promise(r=>setTimeout(r,t)),
    async shot(f,q=80){f=path.resolve(os.tmpdir(),'tollgrave-shots',f);fs.mkdirSync(path.dirname(f),{recursive:true});const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:q});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'));},
    // A battle that never saves: active stays -1.
    async battle(who=6,sd=seed,rl=realm){
      await TT(`document.pointerLockElement;world?.destroy?.();0`).catch(()=>0);
      await TT(`equipped=${globalThis.EQ??who};active=-1;screen='battle';world=buildWorld(${sd},'${rl}');document.body.classList.remove('home');for(const d of document.querySelectorAll('dialog[open]'))d.close();0`);
      await W(`$('menu').classList.remove('intro');$('menu').hidden=true;$('hall').hidden=true;$('hall').style.display='none';equip(${who});showControls(${who});playing=true;cheat.used=true;S.t=5;Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});window.__loop||=0;0`);
    },
    // Takes over the clock: run() plays seconds, then draws.
    async stage(rank=4,n=26,kind='slab'){await W(`gl.setAnimationLoop(null);S.lull=1e9;S.lvl=9;S.safe=1e9;cheat.still=true;cheat.deathless=true;for(const u of arts())S.taken[u.name]=${rank};pitch=.36;window.F=(t,dt=1/60)=>{for(let k=t;k>1e-6;k-=dt){S.safe=1e9;S.hp=100;S.owed=0;S.notice=0;last=performance.now();game.frame(dt);}return S.t;};
      window.foes=(n,kind,r0=4,r1=15,arc=1.1)=>{for(let i=0;i<n;i++){const a=yaw+PI+(i/(n-1)-.5)*2*arc,d=r0+(r1-r0)*((i*.618)%1),x=P.x+sin(a)*d,z=P.z+cos(a)*d;addEnemy(kind,{x,z,y:landY(x,z)});}for(const e of E)e.rise=1;};foes(${n},'${kind}');F(.5);$('herald').hidden=true;0`);},
    async close(){ws.close();ch.kill();srv.close();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true})}catch{};process.exit(0)},600);}};
  return L;
}
