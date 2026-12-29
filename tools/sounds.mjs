import {lab} from './lab.mjs';const L=await lab({w:400,h:300});await L.TT('unlockSound();0');
const names='fang fangcross crosswave unsheathe sheathe starstorm sever severburst smokebomb foxfire dragoncall dragonroar dragoncrash';let r;
for(let i=0;i<80;i++){await L.sleep(500);r=JSON.parse(await L.TT(`JSON.stringify('${names}'.split(' ').map(n=>{const s=SOUNDS[n],keys=s.tiers?[1,2,3,4].map(t=>n+t):[n];return [n,keys.map(k=>bank[k]?Math.max(...bank[k].map(b=>{const d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i+=7)m=Math.max(m,Math.abs(d[i]));return +m.toFixed(2);})):null)]}))`));if(r.every(x=>x[1].every(v=>v!=null)))break;}
console.log(r.map(x=>x[0]+':'+x[1]).join('  '),L.log.join('\n').slice(0,500));await L.close();
