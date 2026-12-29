import {lab} from './lab.mjs';const L=await lab({w:667,h:331});process.on('uncaughtException',async e=>{console.log('ERR',e.message);await L.close();});
await L.cdp('Emulation.setDeviceMetricsOverride',{width:667,height:331,deviceScaleFactor:2,mobile:true});await L.cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await L.cdp('Emulation.setEmulatedMedia',{features:[{name:'pointer',value:'coarse'},{name:'hover',value:'none'}]});
await L.cdp('Page.reload');await L.sleep(4500);await L.battle();await L.W(`S.lull=1e9;S.safe=1e9;for(const u of arts())S.taken[u.name]=3;0`);await L.sleep(1800);await L.shot('m0.jpg');
await L.cdp('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:2,mobile:true});await L.sleep(900);await L.shot('m1.jpg');
console.log(await L.W(`JSON.stringify([touchDevice,...['touchKnell','touchArtE','touchArtR','touchArtG'].map(i=>$(i).innerText+($(i).hidden?' hidden':''))])`),L.log.join('\n').slice(0,900));await L.close();
