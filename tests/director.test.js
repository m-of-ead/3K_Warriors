const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../src/director'),K=require('../src/engine');
test('four narrated panels lead into five live cues; all three parties hand off once',()=>{
 for(const [hero,secondHero] of [[0,null],[2,null],[0,2]]){
  const g=K.create(hero,12,0,{opening:true,secondHero}),seen=new Map();
  let ticks=0;
  for(;g.opening&&ticks<2000;ticks++){
   const c=D.cue(g.opening,K.party(g));
   if(!seen.has(c.id))seen.set(c.id,c.line);
   K.tick(g,{x:1,a:true},{a:true});
  }
  assert.equal(ticks,1830);assert.equal(g.t,0);assert.equal(g.enemies.length,2);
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
