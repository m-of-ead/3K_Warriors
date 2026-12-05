// Same old input policy on both engines. Per-player positions affect subsequent choices.
const fs=require('fs'),cp=require('child_process'),path=require('path'),os=require('os');
const ref='07788f32399176cde3196f2688d1b2ef87bd2dab',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pacing-'));
try {
cp.execFileSync('tar',['-x','-C',tmp],{input:cp.execFileSync('git',['archive',ref,'src','tests/pilot.js'],{maxBuffer:1024*1024})});
const pilot=require(tmp+'/tests/pilot.js');
function bench(K,stage){
 const g=K.create(0,stage),bosses={},seen=new Set();let waves=0,wave,damage=0,bt=0;
 while(g.t<36000&&g.state!=='won'){
  if(g.state==='lost')K.resume(g);
  if(g.enemies!==wave){wave=g.enemies;waves++}
  if(g.enemies.some(o=>o.big&&o.hp))bt++;
  const hp=g.p.hp;K.tick(g,pilot(g));if(g.events.includes('hurt'))damage+=hp-g.p.hp;
  for(let o of g.enemies.filter(o=>o.big)){
    const b=bosses[o.id]??={hp:o.max,attempts:0,active:0};b.attempts=Math.max(b.attempts,o.turn);
    if(o.attack&&o.attack.t>o.attack.startup&&!seen.has(o.attack)){seen.add(o.attack);b.active++;}
  }
 }
 if(g.state!=='won')throw Error('stuck '+stage+' '+g.zone+' '+JSON.stringify(g.enemies));
 return {stage:K.stages[stage].name,arenas:g.last+1,scroll:g.endX??g.last*610,waves,defeated:g.kills,seconds:+(g.t/60).toFixed(1),bossSeconds:+(bt/60).toFixed(1),incomingDamage:damage,continues:g.continues||0,bosses};
}
const out={ref,hero:'guan',policy:'tests/pilot.js at ref, automatic continue on defeat, fixed 60 Hz including hitstop',zip:require('../dist/inventory.json').sha256};
for(let [k,K] of [['before',require(tmp+'/src/engine')],['after',require('../src/engine')]])out[k]=K.stages.map((s,i)=>bench(K,i));
fs.writeFileSync('docs/qa/pacing.json',JSON.stringify(out,null,2)+'\n');
for(let k of ['before','after'])console.log(k,out[k].map(x=>[x.seconds,x.bossSeconds,Object.values(x.bosses).reduce((n,o)=>n+o.active,0),x.continues].join('/')).join(' '));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
