const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../src/director'),K=require('../src/engine');
test('five paintings across four narration cues lead into five live cues; all three parties hand off once',()=>{
 for(const [hero,secondHero] of [[0,null],[2,null],[0,2]]){
  const g=K.create(hero,12,0,{opening:true,secondHero}),seen=new Map();
  let ticks=0;
  for(;g.opening&&ticks<2200;ticks++){
   const c=D.cue(g.opening,K.party(g));
   if(!seen.has(c.id))seen.set(c.id,c.line);
   K.tick(g,{x:1,a:true},{a:true});
  }
  assert.equal(ticks,2055);assert.equal(g.t,0);assert.equal(g.enemies.length,2);
  assert.deepEqual([...seen.keys()],['P01','P02','P03','P04','C01','C02','C03','C04','C05']);
  assert.match(seen.get('C04'),secondHero===2?/云长、翼德/:hero===2?/翼德开路/:/云长破阵/);
  assert.equal(g.cam,0);assert.equal(g.p.hp,g.p.max);
 }
});
test('skipping challenge and epilogue preserves encounter and settles just once',()=>{
 const g=K.create(0,12,0,{opening:true});K.skipOpening(g);const wave=g.enemies;
 g.opening=D.start('challenge');K.skipOpening(g);assert.equal(g.enemies,wave);
 g.opening=D.start('ending');K.skipOpening(g);K.skipOpening(g);assert.equal(g.state,'won');
 assert.equal(g.events.filter(e=>e==='win').length,1);
});

test('the rising cuts from the headcloth to the gate on the drum and holds the command pose',()=>{
 const source=require('node:fs').readFileSync(require.resolve('../src/first-chapter'),'utf8');
 const painter=require('node:vm').runInNewContext(source+';FirstChapter',{Director:D});
 const atlas={width:2880,height:960};
 for(const [index,local,tile] of [[0,15,0],[1,127,1],[1,128,2],[1,300,2],[2,0,3],[3,222,4]]){
   const draws=[];
   const c=new Proxy({drawImage:(...args)=>draws.push(args)},{get:(o,k)=>o[k]||(()=>{})});
   painter.drawComic(c,{overture:atlas},{index,local},{length:D.sequences.opening[index][1]*60});
   assert.deepEqual(draws[0].slice(1),[tile%3*960,Math.floor(tile/3)*480,960,480,0,0,960,480]);
   for(const [,x,y,w,h,dx,dy,dw,dh] of draws){assert.equal(w,dw);assert.equal(h,dh);}
 }
});

test('the muster shot keeps the two civilians’ shoe soles inside the frame throughout the camera move',()=>{
 const source=require('node:fs').readFileSync(require.resolve('../src/first-chapter'),'utf8');
 const painter=require('node:vm').runInNewContext(source+';FirstChapter',{Director:D});
 for(let local=0;local<240;local+=6){
  let y=0,scale=1,sole;
  const c=new Proxy({translate:(_,dy)=>{y+=scale*dy},scale:(_,sy)=>{scale*=sy},
    drawImage:()=>{if(sole===undefined)sole=y+scale*455}},{get:(o,k)=>o[k]||(()=>{})});
  painter.drawComic(c,{overture:{}},{index:2,t:570+local,local},{length:240});
  assert.ok(sole<=472,'leave ground below the lowest shoe');
 }
});
