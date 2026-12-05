// Record comparisons across each active hero's foot, signature and riding atlas.
const fs=require('fs'),P=require('../src/poses').frames,S=require('../src/staging'),K=require('../src/engine');
const r={zip:require('../dist/inventory.json').sha256,units:'virtual game px, manual landmarks',heroes:{}};
for(let h of K.heroes){
 let paths=[S.foot(h.id,true),h.id+'-sig',S.seat(h.id)],v=P[paths[0]][0];
 let m=paths.flatMap(k=>P[k].map((p,i)=>[k+' '+(i+1),p]));
 function delta(t){let [id,x]=m.sort((a,b)=>Math.abs(b[1][t]-v[t])-Math.abs(a[1][t]-v[t]))[0];return {pose:id,pixels:+(x[t]-v[t]).toFixed(2),percent:+(100*(x[t]/v[t]-1)).toFixed(1)};}
 r.heroes[h.id]={n:m.length,faceHeight:-v.face[1],head:v.head,trunk:v.trunk,maxHeadDelta:delta('head'),maxTrunkDelta:delta('trunk')};
}
fs.writeFileSync('docs/qa/body-audit.json',JSON.stringify(r,null,2)+'\n');
