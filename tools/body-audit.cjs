// Compare every combat pose with the same character at rest in armed foot combat.
const fs=require('node:fs'), F=require('../src/poses').frames, S=require('../src/staging');
const report={zip:require('../dist/inventory.json').sha256,units:'game px, hand-marked projected body landmarks',actors:{},horse:{}};
const source=id=>id==='rider'?'guan':id.split('-')[0];
const officers=Object.keys(F).filter(id=>S.seated(id)&&S.sheet(id)==='command-seats').map(id=>[id,S.cast.find(r=>r[0]===source(id))[1]+'骑战']);
// Lean changes the projected chin-to-belt diagonal on full saddle paintings.
function checkSaddle(base,frame,id){
 const height=m=>m.belt[1]-m.face[1];
 if(frame.head!==base.head||height(frame)>height(base)*1.12||height(frame)<height(base)*.65)
  throw Error('Saddle landmark outside the calibrated posture: '+id);
 if(base.studyScale&&frame.studyScale!==base.studyScale)throw Error('Saddle camera scale: '+id);
}
for(const [id,name] of [...S.cast,...officers,['guan-detail','关羽补充动作']]){
 if(!F[id][0].trunk)continue;
 const base=source(id),ref=F[base][0];
 const actor=report.actors[base]??={name:S.cast.find(row=>row[0]===base)[1],poses:0,atlases:[],faceHeight:-ref.face[1],head:ref.head,trunk:ref.trunk,maxHeadDelta:{percent:0},maxTrunkDelta:{percent:0}};
 actor.poses+=F[id].length;actor.atlases.push(id);
 for(const [i,v] of F[id].entries())for(const [k,label] of [['head','maxHeadDelta'],['trunk','maxTrunkDelta']]){
  const pct=100*(v[k]/ref[k]-1);
  if(Math.abs(pct)>Math.abs(actor[label].percent))actor[label]={pose:id+' / '+(i+1),percent:+pct.toFixed(3)};
  if(S.seated(id)&&v.owner){checkSaddle(F[id][0],v,id);continue;}
  if(Math.abs(pct)>10.001)throw Error([name,id,i,k,pct].join(' '));
 }
}
const strikes=['dao','li','chun','jie','xun'].map((id,row)=>[id,'officer-forms',row*4,4]);
strikes.push(['yan','command-cuts',0,6],['yuan','command-cuts',6,6],['pin','command-cuts',12,4]);
for(const [key,atlas,start,count] of strikes){
 const actor=report.actors[key],neutral=F[key][0],frames=F[atlas].slice(start,start+count);
 actor.poses+=frames.length;actor.atlases.push(atlas+' / '+(start+1)+'–'+(start+count));
 for(const [index,frame] of frames.entries())for(const landmark of ['head','trunk']){
  const seated=atlas==='officer-forms'?index>=2:key==='pin'?index>=2:true;
  if(seated){checkSaddle(frames[atlas==='officer-forms'||key==='pin'?2:0],frame,key);continue;}
  if(key==='pin'){checkSaddle(frames[0],frame,key);continue;}
  if(Math.abs(frame[landmark]/neutral[landmark]-1)>.026)throw Error(key+' changes size in its chapter strike');
 }
}
for(const [id,actor] of Object.entries(report.actors)){
 const rest=F[id][0],engaged=F[id].slice(4,8);
 actor.attackGrowth={};
 for(const key of ['head','trunk']){
  const pct=100*(Math.max(...engaged.map(f=>f[key]))/rest[key]-1);
  actor.attackGrowth[key]=+pct.toFixed(2);
  if(pct>2.6)throw Error(id+' grows during its strike: '+key+' '+pct.toFixed(2)+'%');
 }
}
for(const [i,frame] of F['hero-cuts'].entries()){
 const actor=report.actors[frame.owner],first=F['hero-cuts'].find(m=>m.study===frame.study);
 if(frame.studyScale!==first.studyScale||frame.bootY!==first.bootY)
  throw Error(frame.owner+' changes scale or stirrup height in frame '+i);
 actor.poses++;
 if(!actor.atlases.includes('hero-cuts'))actor.atlases.push('hero-cuts');
}
const horse=F.horse;
report.horse={poses:horse.length,barrel:horse[0].barrel,standingWithers:-horse[0].withers[1],standingSaddle:-horse[0].seat[1]};
report.poses=Object.values(report.actors).reduce((n,a)=>n+a.poses,horse.length);
fs.writeFileSync('docs/qa/body-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(Object.keys(report.actors).length,'characters;',report.poses,'poses including horse');
