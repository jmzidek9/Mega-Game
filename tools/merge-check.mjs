// node tools/merge-check.mjs [merge commit]   Run after merging. Lists whatever either side added that is missing from the result.
// A line both sides rewrote is listed too, since only one version of it can remain: check by hand that its purpose survived.
import {execFileSync} from 'node:child_process';
const git=(...a)=>execFileSync('git',['-c','core.quotepath=off',...a],{encoding:'utf8',maxBuffer:1<<30}),at=process.argv[2]||'HEAD';
const [,ours,theirs]=git('rev-list','--parents','-n','1',at).trim().split(' ');
if(!theirs){console.log('Not a merge commit, so there is nothing to compare.');process.exit(0);}
const base=git('merge-base',ours,theirs).trim(),files=new Set(git('ls-tree','-r','-z','--name-only',at).split('\0'));let bad=0;
const say=m=>{bad++;console.log(m);},cache=new Map();
const count=(rev,file)=>{const k=rev+':'+file;if(!cache.has(k)){const m=new Map();for(const l of git('show',k).split(/\r?\n/)){const t=l.trim();m.set(t,(m.get(t)||0)+1);}cache.set(k,m);}return cache.get(k);};
for(const [side,name] of [[ours,'LOCAL'],[theirs,'GITHUB']]){
  const list=git('diff','--no-renames','--name-status','-z',base,side).split('\0');
  for(let i=0;i+1<list.length;i+=2){
    const [kind,file]=[list[i],list[i+1]];if(kind==='D')continue;
    if(!files.has(file)){say(`${name} file missing: ${file}`);continue;}
    if(git('diff','--no-renames','--numstat',base,side,'--',file).startsWith('-')){ // a picture or another binary
      const id=r=>git('rev-parse',r+':'+file).trim();if(id(at)!==id(side))say(`${name} version of a binary file not kept: ${file}`);continue;
    }
    const was=kind==='A'?new Map():count(base,file),mine=count(side,file),now=count(at,file);
    for(const [line,n] of mine)if(line.length>2&&n>(was.get(line)||0)&&(now.get(line)||0)<n)say(`${name} line missing from ${file}: ${line.slice(0,160)}`);
  }
}
try{const marks=git('grep','-nE','^(<<<<<<< |>>>>>>> )',at);say('Conflict markers left:\n'+marks.slice(0,900));}catch{} // git grep fails when it finds none
console.log(bad?`${bad} to look at.`:'Nothing from either side is missing.');process.exit(bad?1:0);
