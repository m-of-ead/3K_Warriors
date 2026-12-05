const {test}=require('node:test'),assert=require('node:assert/strict'),K=require('../src/engine'),pilot=require('./pilot');
const run=(g,n,u={})=>{for(let i=0;i<n;i++)K.tick(g,u)};
function fixture(x=75,y=0){let g=K.create(),e=g.enemies[0];g.enemies=[e];g.p.mount=0;Object.assign(e,{x:g.p.x+x,y:g.p.y+y,stun:1000,hp:500,max:500});return [g,e]}
test('startup 7, first damage on tick 8, one hit per target',()=>{let [g,e]=fixture();run(g,7,{a:true});assert.equal(e.hp,500);K.tick(g);assert.equal(e.hp,484);run(g,22);assert.equal(e.hp,484)});
test('hitstop holds poses and buffers input',()=>{let [g]=fixture();run(g,8,{a:true});let t=g.p.attack.t;run(g,4,{aPress:true});assert.equal(g.p.attack.t,t);run(g,10);assert.equal(g.p.attack.chain,1)});
test('lane, facing and range exclusion',()=>{for(let [x,y] of [[60,28],[-30,0],[K.move(0,"normal").reach+20,0]]){let [g,e]=fixture(x,y);run(g,14,{a:true});assert.equal(e.hp,500)}});
test('contacts on depth boundary',()=>{let [g,e]=fixture(60,27);run(g,8,{a:true});assert.equal(e.hp,484)});
test('combo chords and resource cost',()=>{let [g]=fixture();K.tick(g,{a:true,b:true});assert.equal(g.p.attack.type,'special');assert.equal(g.p.qi,15);run(g,60);K.tick(g,{s:true});assert.equal(g.p.attack,null)});
test('jump → air strike → landing',()=>{let [g]=fixture();K.tick(g,{b:true});K.tick(g,{a:true});assert.equal(g.p.attack.type,'air');run(g,60);assert.equal(g.p.z,0)});
test('double tap rush',()=>{let [g]=fixture();K.tick(g,{x:1});K.tick(g);K.tick(g,{x:1,a:true});assert.equal(g.p.attack.type,'rush')});
test('throw transfers enemy behind player',()=>{let [g,e]=fixture(19);run(g,10,{x:1,a:true});assert.equal(g.p.attack.type,'throw');assert.ok(e.x<g.p.x)});
test('mount and dismount',()=>{let [g]=fixture();g.p.x=895;g.items.push({id:"horse",x:895,y:375});K.tick(g,{a:true});assert.ok(g.p.mount);K.tick(g,{b:true,y:1});assert.equal(g.p.mount,0)});
test('break crate and recover',()=>{let [g]=fixture();g.items=[{id:'crate',x:g.p.x+25,y:g.p.y}];g.p.hp=10;run(g,9,{a:true});assert.equal(g.p.hp,42)});
test('two arrows cannot deal double damage during invulnerability',()=>{let [g]=fixture();g.shots=Array.from({length:2},()=>({x:210,y:375,ttl:10,dir:1}));K.tick(g);assert.equal(g.p.hp,122)});
test('encounter gate and walk bounds',()=>{let [g]=fixture();run(g,400,{x:1,y:1});assert.equal(g.zone,0);assert.equal(g.p.y,440);assert.equal(g.p.x,900)});
test('idle player loses, terminal frozen',()=>{let g=K.create();run(g,5000);assert.equal(g.state,'lost');let t=g.t;K.tick(g);assert.equal(g.t,t)});
for(let h=0;h<K.heroes.length;h++)for(let s=0;s<K.stages.length;s++)test('input-only victory and exact replay '+h+'/'+s,()=>{let g=K.create(h,s),inputs=[];while(g.state!=='won'&&g.t<16000){if(g.state==='lost'){assert.ok((g.continues||0)<4);inputs.push('continue');K.resume(g);continue}let u=pilot(g);inputs.push(u);K.tick(g,u)}assert.equal(g.state,'won');let r=K.create(h,s);for(let u of inputs)if(u==='continue')K.resume(r);else K.tick(r,u);assert.deepEqual(g,r)});
test('mounted B rears for 36 simulation ticks on whiff',()=>{let g=K.create();run(g,35,{b:true});assert.equal(g.p.attack.type,'rear');K.tick(g);assert.equal(g.p.attack,null);assert.ok(g.p.mount)});
test('mounted normalized displacement within 1 percentage point of single rendered sample',()=>{let g=K.create();run(g,31,{x:1});assert.ok(Math.abs((g.p.x-220)/960-76/480)<.01);g=K.create();run(g,33,{y:1});assert.ok(Math.abs((g.p.y-375)/480-42/360)<.01)});
