const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'), C=require('../src/chronicle'), S=require('../src/staging');
function showdown(i,opts={}){
 const g=K.create(0,C.first+i,0,opts);
 g.zone=g.last-1;g.enemies=[];g.locked=false;
 for(const p of K.party(g))p.x=g.endX+290;
 K.tick(g);g.cam=g.endX;g.p.inv=999;
 g.enemies=g.enemies.filter(e=>e.big);
 return g;
}
function shoot(g,target,damage,friendly=true){
 g.freeze=0;g.shots.push({x:target.x-(friendly?12:8),dir:1,y:target.y,ttl:2,damage,friendly});K.tick(g);
}
const advance=(g,n)=>{for(let i=0;i<n;i++)K.tick(g);};
test('only a clean first chapter unlocks one thunder duel',()=>{
 for(const deaths of [0,1]){
  const g=showdown(0,{deaths});const leader=g.enemies[0];leader.stun=100;
  shoot(g,leader,999);advance(g,55);
  if(deaths){assert.equal(g.state,'won');assert.ok(!g.secretSeen);continue;}
  assert.equal(g.state,'fight');const boss=g.enemies.find(e=>e.thunder);
  assert.equal(boss.title,'张角');assert.ok(boss.max>leader.max&&boss.mount);
  Object.assign(boss,{x:g.p.x+160,y:g.p.y,cd:0,stun:0,attack:null,turn:0});
  K.tick(g);assert.equal(g.bolts.length,1);const bolt=g.bolts[0];assert.ok(bolt.t>=40);
  g.p.inv=0;advance(g,bolt.t);assert.equal(g.p.hp,g.p.max-26);
  shoot(g,boss,2000);advance(g,50);assert.equal(g.state,'won');assert.equal(g.secretWon,true);
 }
});
test('a player can leave the marked thunder lane',()=>{
 const g=showdown(0);g.enemies[0].stun=500;g.p.inv=0;
 g.bolts.push({x:g.p.x,y:g.p.y,t:43,damage:26});for(let i=0;i<46;i++)K.tick(g,{x:-1});
 assert.equal(g.p.hp,g.p.max);
});
test('overkill still lets Cao Cao ride out alive and Wen Pin hold the crossing',()=>{
 const g=showdown(5),cao=g.enemies[0],score=g.score,kills=g.kills;
 assert.equal(cao.title,'曹操');shoot(g,cao,2000);assert.equal(cao.hp,Math.ceil(cao.max/2));
 assert.equal(g.score,score);assert.equal(g.kills,kills);assert.ok(cao.mount&&cao.retreat);
 shoot(g,cao,3000);advance(g,65);const guards=g.enemies.filter(e=>e.big);
 assert.equal(guards.length,1);assert.equal(guards[0].title,'文聘');assert.ok(guards[0].mount);
 shoot(g,guards[0],2000);advance(g,50);assert.equal(g.state,'won');assert.equal(g.kills,1);
});
for(const slot of [1,2])test('revive slot '+slot+' while partner fights, retain chapter death and equipment ownership',()=>{
 const g=K.create(0,C.first,317,{secondHero:2});
 const p=slot===1?g.p:g.p2,ally=slot===1?g.p2:g.p;
 p.x=400;ally.x=560;p.inv=0;g.enemies.forEach(e=>e.stun=200);
 shoot(g,p,999,false);assert.equal(p.hp,0);assert.equal(ally.hp,ally.max);assert.equal(g.state,'fight');
 assert.equal(g.deaths,1);assert.ok(g.events.includes('fallen'));const time=g.t;
 const allyHp=ally.hp,enemy=g.enemies[0],allyGear={id:'weapon',slot:ally.slot,owner:ally.id,x:88,y:360,expires:500};g.items.push(allyGear);
 assert.equal(K.revive(g,ally.slot),false);assert.equal(K.revive(g,slot),true);
 const returning=slot===1?g.p:g.p2;
 assert.equal(returning.id,p.id);assert.equal(returning.hp,returning.max);
 assert.ok(returning.inv&&returning.armed&&returning.mount);assert.ok(Math.abs(returning.x-ally.x)<=45);
 assert.equal(g.reserves,1);assert.ok(!K.revive(g,slot));assert.equal(g.reserves,1);assert.ok(g.items.includes(allyGear));
 assert.equal(g.t,time);assert.equal(g.score,317);assert.equal(g.deaths,1);assert.equal(ally.hp,allyHp);assert.equal(g.enemies[0],enemy);
});
test('equipped foot techniques retain the polearm throughout all phases',()=>{
 for(const i of [0,1,2]){
  const p=K.create(i,C.first).p;p.mount=0;const a=K.move(i,'signature');p.attack=a;
  for(a.t=0;a.t<a.startup+a.active+a.recovery;a.t++)assert.equal(S.plan(p)[0].id,p.id);
 }
});
