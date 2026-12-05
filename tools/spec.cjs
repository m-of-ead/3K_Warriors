const K=require('../src/engine'),fs=require('fs');
let moves=[];
for(const [index,h] of K.heroes.entries())for(const mounted of (index===0?[false,true]:[false]))for(const type of (mounted?['normal','rush','special','rear']:['normal','air','rush','special','throw']))for(let n=0;n<(type==='normal'?3:1);n++){
 const a=K.move(index,type,n,mounted);moves.push({hero:h.id,mounted,...a,duration:a.startup+a.active+a.recovery,hitstop:a.heavy?7:4,invulnerability:type==='throw'?25:type==='special'?40:0,originalFrames:null});
}
fs.writeFileSync('docs/frame-data.json',JSON.stringify({basis:'independent tuning; ticks at 60 Hz excluding contact freeze',heroes:K.heroes,stages:K.stages,moves},null,2)+'\n');
