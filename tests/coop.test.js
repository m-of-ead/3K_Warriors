const test=require('node:test'),assert=require('node:assert/strict'),K=require('../src/engine'),pilot=require('./pilot');
const duo=(a=0,b=2)=>K.create(a,12,0,{secondHero:b});
test('independent motion, attacks and hitstop input buffers',()=>{
 const g=duo();g.enemies.forEach(e=>e.stun=500);const {p,p2}=g;
 const a=p.x,b=p2.x;K.tick(g,{x:-1},{x:1});assert.ok(p.x<a&&p2.x>b);
 g.freeze=2;K.tick(g,{sigPress:true},{aPress:true});K.tick(g);K.tick(g);
 assert.equal(p.attack.type,'wave');assert.equal(p2.attack.type,'normal');
 assert.equal(p.attack.aim.dir,-1);assert.equal(p2.attack.aim.dir,1);
});
test('partner can defeat an enemy and does not damage the first player',()=>{
 const g=duo(),e=g.enemies[0];g.enemies=[e];g.p.x=600;g.p2.x=310;
 Object.assign(e,{x:388,y:g.p2.y,stun:100,hp:1});K.tick(g,{}, {a:true});
 for(let i=0;i<30;i++)K.tick(g);assert.equal(e.hp,0);assert.equal(g.kills,1);assert.equal(g.p.hp,g.p.max);
});
test('two slots cannot occupy the same hero on entry or drop-in',()=>{
 const g=duo(0,0);assert.ok(!g.p2);assert.equal(K.join(g,0),false);assert.equal(K.join(g,2),true);
});
test('only the owning player can recover a dropped weapon',()=>{
 const g=duo();g.p.armed=g.p2.armed=false;g.p.mount=g.p2.mount=0;
 g.p.x=g.p2.x=300;g.p.y=g.p2.y=365;g.items=[{id:'weapon',owner:'zhang',slot:2,x:303,y:365,expires:200}];
 K.tick(g,{x:1},{x:1});assert.equal(g.p.armed,false);assert.equal(g.p2.armed,true);
});
test('a surviving partner can advance and both return on a shared continue',()=>{
 const g=duo();g.p.hp=0;g.enemies=[];g.relief=true;g.locked=false;g.p2.x=K.stages[g.stage].origins[1]+282;K.tick(g);
 assert.equal(g.zone,1);assert.equal(g.state,'fight');
 g.p2.inv=0;g.p2.hp=1;g.shots.push({x:g.p2.x-8,y:g.p2.y,dir:1,ttl:3,damage:35});K.tick(g);
 assert.equal(g.state,'lost');K.resume(g);assert.equal(g.state,'fight');assert.equal(g.reserves,1);
 for(const p of K.party(g)){assert.equal(p.hp,p.max);assert.ok(p.mount&&p.armed);}
});
test('two living players progress together through every story chapter',()=>{
 for(let stage=12;stage<K.stages.length;stage++){
  const g=K.create(0,stage,0,{secondHero:2});
  for(let i=0;i<60000&&g.state==='fight';i++){
   K.tick(g,pilot(g),pilot({...g,p:g.p2,hero:2}));
   for(const p of K.party(g))if(p.hp)assert.ok(p.x>=g.cam-1&&p.x<=g.cam+961,'both players visible '+stage);
  }
  assert.equal(g.state,'won',K.stages[stage].name);
 }
});
test('mid-battle join keeps the encounter and the shared supply intact',()=>{
 const g=K.create(0,12);for(let j=0;j<15;j++)K.tick(g);
 const before=[g.zone,g.t,g.score,g.p.hp,g.enemies[0].hp];
 assert.equal(K.join(g,1),true);assert.equal(K.join(g,3),false);
 assert.deepEqual([g.zone,g.t,g.score,g.p.hp,g.enemies[0].hp],before);
});
