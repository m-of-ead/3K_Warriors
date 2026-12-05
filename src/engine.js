// Independent tuning. Simulation units are 1/60 s and virtual pixels.
const K = (() => {
const visual=typeof module!=='undefined'?require('./staging'):StageArt;
const heroes=[
 {id:'guan',name:'关羽',alias:'云长',en:'GUAN YU',role:'横扫 · 骑战',note:'长刀横扫可同时击退数名敌兵。靠近战马按攻击上马。',skill:'青龙偃月',hp:130,speed:3.5,reach:visual.reach('guan'),power:16,start:7},
 {id:'zhao',name:'赵云',alias:'子龙',en:'ZHAO YUN',role:'突刺 · 游击',note:'快枪起手迅速，连段向前突进。用速度换取侧翼空间。',skill:'白龙贯阵',hp:105,speed:4.4,reach:visual.reach('zhao'),power:12,start:4},
 {id:'zhang',name:'张飞',alias:'翼德',en:'ZHANG FEI',role:'重击 · 擒投',note:'近身擒投范围更大，重击可打断蓄势。留意收招空当。',skill:'燕人怒吼',hp:155,speed:3,reach:visual.reach('zhang'),power:22,start:9}
];
const stages=[
 {name:'虎牢关',en:'HULAO PASS',boss:'boss',chief:'吕布',story:'暮色压关，旌旗蔽日。破前营，夺关门，迎战飞将。',zones:['关外前营','西麓驿道','虎牢关门'],waves:[['guard','guard'],['guard','archer','guard'],['boss']]},
 {name:'长坂坡',en:'CHANGBAN SLOPE',boss:'warden',chief:'许褚',story:'月下渡河，追兵将至。穿过河滩，在桥头截住虎卫。',zones:['月下河滩','渡口营地','长坂桥头'],waves:[['archer','guard','guard'],['elite','guard','archer'],['warden','guard']]},
 {name:'赤壁',en:'RED CLIFFS',boss:'admiral',chief:'曹操',story:'东风卷火，连舟横江。沿江岸破阵，直取水军中营。',zones:['乌林江岸','连舟火线','水军中营'],waves:[['elite','guard','archer'],['archer','elite','guard','guard'],['admiral','archer']]}
];
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)), sign=Math.sign;
const base=(id,x,y,hp)=>({id,x,y,hp,max:hp,face:1,z:0,vz:0,inv:0,stun:0,down:false,push:0,walk:0,attack:null,dead:0,cd:0});
function create(hero=0,stage=0,score=0){
 let h=heroes[hero],p=Object.assign(base(h.id,220,375,h.hp),{qi:65,chain:0,link:0,queue:0,dash:0,tap:0,dir:0,mount:hero===0&&stage===0?650:0,boost:0});
 let g={hero,stage,p,score,entry:score,t:0,cam:0,zone:0,locked:true,state:'fight',freeze:0,shake:0,combo:0,best:0,clock:0,kills:0,enemies:[],fx:[],shots:[],items:[{id:'crate',x:770,y:407},{id:'crate',x:1380,y:348},{id:'drum',x:1110,y:425}],events:[],prev:{},pending:{}};
 if(hero===0&&stage!==0)g.items.push({id:'horse',x:895,y:364});spawn(g);return g;
}
const relief=[
 [['guard','guard'],['elite','archer']],
 [['guard','elite'],['guard','archer','guard']],
 [['archer','elite','guard'],['elite','elite']]
];
function spawn(g,reinforcement=false){g.relief=reinforcement;g.locked=true;g.notice=95;let s=stages[g.stage],left=g.zone*610;
 g.enemies=(reinforcement?relief[g.stage][g.zone]:s.waves[g.zone]).map((id,i)=>{let big=id===s.boss;
 return Object.assign(base(id,left+(reinforcement?[82,873,820]:[590,785,865,80])[i],[367,325,410,385][i],big?155+g.stage*35:(id==='elite'?68:id==='archer'?32:39)+g.stage*3),{i,big,face:i===3?1:-1,cd:32+i*18,turn:0,phase:1});});
}
function move(hero,type,chain=0,mounted=false){
 let h=heroes[hero],startup=h.start+(chain===2?2:0),active=6,recovery=h.start+5,damage=h.power+chain*4,reach=h.reach,lane=27,all=false,heavy=chain===2,step=hero===1?4:1.5;
 if(type==='special'){startup=4;active=14;recovery=18;damage=hero===2?54:44;reach=hero===2?145:165;lane=65;all=true;heavy=true;step=hero===1?7:0;}
 if(type==='air'){startup=3;active=13;recovery=8;damage+=7;lane=33;step=1;}
 if(type==='rush'){startup=3;reach+=8;damage+=8;heavy=true;step=6;}
 if(type==='rear'){startup=6;active=13;recovery=17;damage=18;reach=67;lane=29;heavy=true;step=-1;}
 if(type==='throw'){startup=9;active=2;recovery=14;damage=hero===2?52:32;heavy=true;step=0;}
 if(!['rear','throw'].includes(type))reach=visual.reach(mounted?'rider':h.id,chain===1);
 if(type==='throw')reach=hero===2?45:29;
 if(mounted){if(type==='rear')reach=110;damage+=5;step+=1;}
 return {type,chain,startup,active,recovery,damage,reach,lane,all,heavy,step};
}
function attack(g,type,target){let p=g.p;let a=move(g.hero,type,type==='normal'&&p.link?p.chain:0,!!p.mount);
 if(p.boost)a.damage+=7;p.attack={...a,t:0,hit:[],target};p.dash=0;p.queue=0;
 if(type==='special'){p.qi-=50;p.inv=40;fx(g,p.x,p.y-125,heroes[g.hero].skill,'word');}
 if(type==='throw'){target.stun=13;target.attack=null;p.inv=25;}
 g.events.push('swing');
}
function fx(g,x,y,label,kind){g.fx.push({x,y,label,kind,t:0});}
function strike(g,e,a){
 let p=g.p;e.hp=Math.max(0,e.hp-a.damage);let armor=e.big&&e.attack&&!a.heavy&&g.hero!==2;
 if(!armor){e.attack=null;e.down=a.heavy&&!e.big;e.stun=e.down?34:e.big?9:18;e.push=(a.type==='throw'?-p.face:sign(e.x-p.x)||p.face)*(a.heavy?14:4);if(a.type==='throw'){e.x=p.x-22*p.face;e.vz=7;}}
 g.combo++;g.best=Math.max(g.combo,g.best);g.clock=115;g.score+=10*g.combo;p.qi=clamp(p.qi+(a.type==='special'?0:7),0,100);
 g.freeze=a.heavy?7:4;g.shake=a.heavy?6:3;g.events.push('hit');fx(g,e.x,e.y-64,'−'+a.damage,'hit');
 if(e.hp===0){e.dead=32;g.kills++;g.score+=e.big?800:100;g.items.push({id:'coin',x:e.x,y:e.y});}
}
function unseat(g){let p=g.p;p.mount=0;g.items.push({id:'horse',x:p.x,y:p.y,face:p.face});p.z=39;}
function hurt(g,d,dir,heavy){let p=g.p;if(p.inv||p.hp<=0||p.z>29)return;
 p.hp=Math.max(0,p.hp-d);p.attack=null;p.queue=p.link=0;p.down=heavy;p.stun=heavy?32:13;p.inv=heavy?65:46;p.push=dir*(heavy?10:5);g.freeze=4;g.shake=4;g.combo=0;p.qi=clamp(p.qi+8,0,100);if(p.mount){p.mount-=150;if(p.mount<=0||p.hp===0){unseat(g);if(p.hp===0)p.z=0;}}
 g.events.push('hurt');fx(g,p.x,p.y-80,'−'+d,'hurt');if(!p.hp){g.state='lost';p.down=true;}}
function physics(o){o.walk=0;for(let k of ['inv','cd','stun','dead'])if(o[k]>0)o[k]--;if(!o.stun)o.down=false;if(o.land)o.land--;if(o.vz||o.z){o.z=Math.max(0,o.z+o.vz);if(!o.z)o.land=5;o.vz=o.z?o.vz-.62:0;}
 o.x+=o.push;o.push=Math.abs(o.push)<.1?0:o.push*.8;}
function walk(o,x,y,v){let m=Math.hypot(x,y);if(m){o.x+=v*x/m;o.y=clamp(o.y+v*(o.mount?.35:.69)*y/m,297,440);o.walk=v;o.stride=(o.stride||0)+v;}}
function touches(p,o,a){let d=(o.x-p.x)*p.face;return Math.abs(o.y-p.y)<=a.lane && d>= (a.all?-a.reach:-14)&&d<=a.reach;}
function player(g,u,b){
 let p=g.p;physics(p);for(let k of ['link','queue','dash','tap','board','boost'])if(p[k]>0)p[k]--;
 if(b.a)p.queue=13;
 if(!p.stun){
 if(u.x&&u.x!==g.lastX){if(p.tap&&p.dir===u.x)p.dash=15;p.tap=14;p.dir=u.x;}
 if(!p.attack||p.z){walk(p,u.x,u.y,heroes[g.hero].speed*(p.dash?1.85:p.mount?1.4:1));if(!p.attack&&u.x)p.face=sign(u.x);}
 let special=b.s||(b.a&&u.b)||(b.b&&u.a)||(b.a&&b.b);
 if(special&&p.qi>=50&&p.attack?.type!=='special'&&p.attack?.type!=='throw'){attack(g,'special');}
 else if(b.b&&p.mount&&u.y<=0&&!p.attack){attack(g,'rear');}
 else if(b.b&&!p.z&&!p.attack){if(p.mount){unseat(g);p.vz=4;fx(g,p.x,p.y-120,'下马','word');}else {p.vz=10.4;p.z=1;}g.events.push('jump');}
 let a=p.attack;
 if(a&&a.type==='normal'&&a.hit.length&&a.t>=a.startup+a.active+2&&p.queue&&a.chain<2){p.link=12;p.chain=a.chain+1;p.attack=null;}
 if(!p.attack&&p.queue){
 let horse=g.items.find(i=>i.id==='horse'&&Math.abs(i.x-p.x)<57&&Math.abs(i.y-p.y)<36);
 let target=g.enemies.find(e=>e.hp&&!e.big&&!e.down&&Math.abs(e.x-p.x)<(g.hero===2?45:29)&&Math.abs(e.y-p.y)<18);
 if(horse&&!p.z&&!p.mount){horse.used=true;p.board=10;p.boardX=p.x-horse.x;p.x=horse.x;p.y=horse.y;p.face=horse.face||1;p.mount=650;p.queue=0;fx(g,p.x,p.y-110,'骑战','word');}
 else attack(g,p.z?'air':p.dash?'rush':target&&u.x&&!p.mount?'throw':'normal',target);
 }
 }
 g.lastX=u.x;
 let a=p.attack;if(a){if(a.t>=a.startup&&a.t<a.startup+a.active){
 p.x+=a.step*p.face;
 for(let e of g.enemies)if(e.hp&&!a.hit.includes(e.i)&&(a.type==='throw'?e===a.target:touches(p,e,a))){a.hit.push(e.i);strike(g,e,a);}
 for(let i of g.items)if(['crate','drum'].includes(i.id)&&touches(p,i,a)){i.id=i.id==='drum'?'tally':'bun';fx(g,i.x,i.y-22,'破','hit');g.events.push('hit');}
 }if(++a.t>=a.startup+a.active+a.recovery){p.link=a.type==='normal'&&a.hit.length?15:0;p.chain=(a.chain+1)%3;p.attack=null;}}
 for(let i of g.items)if(Math.abs(i.x-p.x)<37&&Math.abs(i.y-p.y)<24&&!p.z&&['coin','bun','tally'].includes(i.id)){if(i.id==='bun')p.hp=Math.min(p.max,p.hp+32);if(i.id==='tally')p.boost=420;if(i.id==='coin')g.score+=50;fx(g,i.x,i.y-45,{bun:'补给',coin:'+50',tally:'虎符'}[i.id],'word');g.events.push('loot');i.used=true;}
 g.items=g.items.filter(i=>!i.used);
}
function enemy(g,e){physics(e);if(!e.hp||e.stun)return;let p=g.p,dx=p.x-e.x,dy=p.y-e.y,dist=Math.abs(dx),bow=e.id==='archer';
 if(e.big&&e.phase===1&&e.hp<=e.max/2){e.phase=2;fx(g,e.x,e.y-155,'破阵 · 二式','word');}
 if(e.attack){let a=e.attack;
 if(a.t>=a.startup&&a.t<a.startup+a.active){if(a.charge)e.x+=e.face*8;
 if(bow&&!a.done){g.shots.push({x:e.x,y:e.y,dir:e.face,ttl:85});a.done=true;}
 if(!a.done&&touches(e,p,a)&&p.z<=29){hurt(g,e.big?18:e.id==='elite'?12:9,e.face,e.big);a.done=true;}}
 if(++a.t>=a.startup+a.active+a.recovery){e.attack=null;e.cd=e.phase===2?16:34;}return;}
 e.face=sign(dx)||e.face;
 let charge=e.big&&e.id!=='warden'&&e.turn%2===0,reach=visual.reach(e.id,charge),range=bow?380:charge?reach+48:reach;
 let busy=g.enemies.some(o=>o!==e&&o.hp&&o.attack&&!o.attack.done);
 if(!busy&&!e.cd&&dist<range&&Math.abs(dy)<19){
 e.turn++;e.attack={t:0,startup:(e.big?30:22)-(e.phase===2?9:0),active:charge?13:7,recovery:19,charge,reach,lane:e.id==='warden'?44:23,all:e.id==='warden'||(e.id==='admiral'&&e.phase===2)};return;}
 let flank=!bow&&!e.big&&e.i%2===1&&e.x>p.x&&p.x>g.cam+125&&g.t%310<135;
 let tx=flank?p.x-62:p.x-e.face*(bow?232:busy?100:reach*.72);
 let ty=flank&&dist>30?clamp(p.y+(p.y>370?-49:49),300,435):p.y;
 walk(e,Math.abs(tx-e.x)>4?sign(tx-e.x):0,Math.abs(ty-e.y)>4?sign(ty-e.y):0,(e.big?1.75:1.55)+e.phase*.27+g.stage*.12);
}
function tick(g,input={}){if(g.state!=='fight')return;g.t++;g.events=[];let u={x:0,y:0,...input},b=g.pending;
 for(let k of ['a','b','s'])if((u[k]&&!g.prev[k])||u[k+'Press'])b[k]=true;g.prev=u;
 if(g.freeze){g.freeze--;return;}g.pending={};g.shake*=.72;
 if(g.notice)g.notice--;if(g.clock&&!--g.clock)g.combo=0;
 g.fx=g.fx.filter(f=>++f.t<30);player(g,u,b);
 let left=g.zone*610;
 g.p.x=clamp(g.p.x,left+42,left+(g.locked?900:1020));
 for(let e of g.enemies){enemy(g,e);e.x=clamp(e.x,left+38,left+908);}
 for(let q of g.shots){q.x+=q.dir*7;q.ttl--;if(Math.abs(q.x-g.p.x)<20&&Math.abs(q.y-g.p.y)<18&&g.p.z<30){hurt(g,8,q.dir,false);q.ttl=0;}}
 g.shots=g.shots.filter(q=>q.ttl>0);
 if(g.state==='lost')return;
 if(g.locked&&g.enemies.every(e=>!e.hp&&!e.dead)){if(g.zone<2&&!g.relief){spawn(g,true);return;}g.locked=false;g.shots=[];if(g.zone===2){g.score+=g.p.hp*5;g.state='won';g.events.push('win');}}
 if(!g.locked&&g.zone<2&&g.p.x>=left+930){g.zone++;spawn(g);}
 let origin=g.zone*610;
 // A small tracking range within each sealed arena keeps the planes moving during combat.
 let bias=g.zone===2?700:220;
 let local=clamp((g.p.x-origin-bias)*.22,-92,108);
 let target=clamp(g.locked?origin+local:Math.max(origin+local,clamp(g.p.x-350,left,left+610)),0,1220);
 let delta=target-g.cam;g.cam+=Math.abs(delta)<.1?delta:clamp(delta*.24,-7,7);
}
return {heroes,stages,create,tick,move,touches};
})();
if(typeof module!=='undefined')module.exports=K;
