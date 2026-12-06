'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paths={lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',flag:'M5 21V3m0 2c5-4 8 3 15-1l-1 10c-6 2-9-4-14 0',book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-4-1-8-1-10 1v14',pad:'M7 7h10q3 0 4 5l1 5q0 4-4 1l-3-2H9l-3 2q-4 3-4-1l1-5q1-5 4-5m0 3v5m-2-2.5h4m7-1h.6m2 2h.6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',sound:'M3 10h4l5-5v14l-5-5H3zm13-2q4 4 0 8m2-11q7 7 0 14',mute:'M3 10h4l5-5v14l-5-5H3zm13 0 5 5m0-5-5 5',play:'M5 3 20 12 5 21Z',arrow:'M3 12h17m-6-6 6 6-6 6',cab:'M6 2h13l-2 11 1 8H4v-8l3-3zm2 3h8l-1 5H9zm-4 10h12'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));for(let i=0;i<4;i++)$('.hero').insertAdjacentHTML('beforeend','<b class="corner" style="'+(i>1?'bottom':'top')+':4px;'+(i===1||i===2?'right':'left')+':4px;transform:rotate('+i*90+'deg)"></b>');
const read=(key)=>{try{return JSON.parse(localStorage.getItem('3kw1.'+key))}catch{return null}},write=(key,v)=>{try{localStorage.setItem('3kw1.'+key,JSON.stringify(v));return true}catch{return false}};
let prefs=read('prefs'),cp=read('journey'),side=read('save'),chosen=0,chapter=0,game=null,paused=false,loading=false,token=0,kind='',page='lobby',origin=null;
const validIndex=x=>Number.isInteger(x)&&x>=0&&x<K.stages.length;
function safe(v,road){return v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<5&&validIndex(v.stage)&&v.stage<Chronicle.first&&(v.stage>=3)===road&&Number.isSafeInteger(v.score)&&v.score>=0?v:null}
cp=safe(cp,true);side=safe(side,false);
let journal=Chronicle.profile(read('chronicle.v1')),checkpoint=read('chronicle-entry.v1'),free=false;
const current=()=>Math.min(journal.cleared,Chronicle.chapters.length-1);
const camp=(i,mode=free)=>Chronicle.available(journal,i-Chronicle.first,mode);
const storeEntry=value=>{checkpoint=value;if(!write('chronicle-entry.v1',value))toast('本次进度仅保留在内存');};
function validEntry(v){return !!v&&typeof v.free==='boolean'&&camp(v.stage,v.free).includes(K.heroes[v.hero]?.id)&&Number.isSafeInteger(v.score)&&v.score>=0;}
if(!validEntry(checkpoint))checkpoint=null;
chosen=Math.max(0,K.heroes.findIndex(h=>h.id===journal.hero));
prefs={sound:prefs?.sound!==false,size:[.85,1,1.15].includes(prefs?.size)?prefs.size:1,offset:Number.isFinite(prefs?.offset)?Math.max(4,Math.min(55,prefs.offset)):12,left:prefs?.left===true,buzz:prefs?.buzz===true};
let toastId;function toast(s){$('#toast').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').textContent='',2200)}
function settings(){Music.set(prefs.sound);$('#sound').innerHTML=icon(prefs.sound?'sound':'mute');$('#sound').setAttribute('aria-pressed',prefs.sound);$('#touch').classList.toggle('left',prefs.left);document.body.style.setProperty('--ctrl',prefs.size);document.body.style.setProperty('--offset',prefs.offset+'px');write('prefs',prefs);}
settings();$('#sound').onclick=()=>{prefs.sound=!prefs.sound;settings();if(prefs.sound){Music.wake();Music.event('loot')}toast(prefs.sound?'声音已开启':'声音已关闭')};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('此浏览器不支持全屏，可横屏游玩')}};
function show(id){page=id;for(let s of ['lobby','roster','guide'])$('#'+s).hidden=s!==id;$$('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false')});refreshCamp();$('#resume').hidden=!validEntry(checkpoint);$('#legacy-road').hidden=!cp;$('#legacy-save').hidden=!side;window.scrollTo(0,0)}
$$('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));show('lobby');
const heading=(t,en)=>'<div class="heading"><h2>'+t+'</h2><small>'+en+'</small><hr></div>';
function refreshCamp(){
 const max=Chronicle.chapters.length;
 $('#progress').textContent=(free?'自由挑战':'故事模式')+'　'+journal.cleared+' / '+max;
 $('#freeplay').hidden=journal.cleared<max;$('#freeplay').textContent=free?'返回故事模式':'自由挑战 · 已开放';
 $('#road').replaceChildren(...Chronicle.chapters.map((s,j)=>{
  const el=document.createElement('button'),i=j+Chronicle.first;el.className='chapter';el.dataset.stage=i;
  el.disabled=!camp(i).length;el.style.setProperty('--art','url("../assets/'+s.scene+'.webp")');
  const state=el.disabled?'locked':free?'free':j<journal.cleared?'cleared':'current';
  const caption={locked:'未解锁',current:'当前战役',cleared:'已通关',free:'自由出战'}[state];
  const condition=el.disabled?'通关「'+Chronicle.chapters[j-1].name+'」开放':s.place;
  el.dataset.state=state;el.setAttribute('aria-label',[s.name,caption,condition].join('，'));
  el.innerHTML='<small>'+String(s.number).padStart(2,'0')+'　/　'+s.date+'</small><span class="chapter-state">'+(el.disabled?icon('lock'):'')+caption+'</span><b>'+s.name+'</b><small>'+condition+'</small>'+(el.disabled?'':icon('arrow'));
  el.onclick=()=>select(i);return el;
 }));
 $$('.record button').forEach((b,i)=>{const id=K.heroes[i].id;b.disabled=!camp(Chronicle.first+current()).includes(id);
  const station=!free&&Chronicle.stationed(id,current());b.innerHTML=b.disabled?icon(station?'flag':'lock')+' '+(station||'未解锁 · '+Chronicle.hints[id]):'选择出征 →';});
}
$('#roster').innerHTML=heading('武将图鉴','WARRIOR CODEX')+'<div class="grid">'+K.heroes.map(h=>'<article class="record"><small>'+(h.id==='wei'?'特殊武将':'五虎武将')+'　/　'+h.en+'</small><img src="assets/'+h.id+'-stand.webp" alt="'+h.name+'"><h2>'+h.name+' · '+h.alias+'</h2><small>'+h.role+'　·　'+K.gear[K.heroes.indexOf(h)].name+'</small><p>'+h.note+'</p><p>名技 '+h.signature+'　绝技 '+h.skill+'</p><button class="secondary">选择出征 →</button></article>').join('')+'</div>';
$$('.record button').forEach((b,i)=>b.onclick=()=>{chosen=i;select(Chronicle.first+current())});refreshCamp();
$('#guide').innerHTML=heading('操作指南','FIELD MANUAL')+'<div class="grid"><article class="panel"><small>01 / CONTROLS</small><h3>基础操作</h3><p>方向键或 WASD 八向移动。J / Z 攻击，K / X 跳跃。↓↑攻击、I、触屏「技」或手柄右肩键发动名技。L / C 或攻击加跳跃可突围，主线绝技耗 50 气，命中、受击及休整可回气。黄忠按住攻击再松开蓄力射击。骑行中先前进，随即按后方向加攻击，可回身打向马后。</p><p>触屏用摇杆移动，A 攻击，B 跳跃。标准手柄用方向键或摇杆，西键攻击，南键跳跃，北键绝技。</p><p>Esc / Start 暂停。每章开战与过关时保存章节起点，主线通关奖励与武将加入分别记入战纪。</p></article><article class="panel"><small>02 / TACTICS</small><h3>临阵要诀</h3><p>命中后连按攻击衔接三段。双击左右冲刺，冲刺或腾空时按攻击可变招。贴身移动并攻击可投掷普通兵。</p><p>红圈亮起时移出敌人所在纵深。破箱拾包子回血，击鼓取虎符增伤。近马按攻击上马，骑乘时 B 扬蹄，↓+B 下马。</p><p>清阵后向右行军。骑乘按后、前、攻击或「技」发真空斩。步战按↓加跳跃突进。满血骑马持专兵出阵。受击降至七成血落马，降至四分之一血失械。徒手走近自己的兵器可拾回，地上保留 30 秒。马超的骑突随马势增强。</p></article><article class="panel"><small>03 / TOUCH</small><h3>触控设置</h3><label>按键尺寸　<select id="size"><option value=".85">小</option><option value="1">标准</option><option value="1.15">大</option></select></label><label>按键离底距离 <input id="offset" type="range" min="4" max="55"></label><label><input type="checkbox" id="left"> 交换左右布局</label><label><input type="checkbox" id="buzz"> 命中振动（设备支持时）</label><p>横屏可扩大视野，切换应用自动暂停。</p></article></div>';
for(let k of ['size','offset','left','buzz']){let e=$('#'+k),check=e.type==='checkbox';if(check)e.checked=prefs[k];else e.value=k==='size'&&prefs[k]===.85?'.85':prefs[k];e.oninput=()=>{prefs[k]=check?e.checked:Number(e.value);settings()}}
const modal=$('#modal');
function dialog(type,html){if(!modal.open)origin=document.activeElement;kind=type;modal.innerHTML=html;if(!modal.open)modal.showModal();modal.querySelector('[autofocus]')?.focus()}
function close(){kind='';if(modal.open)modal.close();origin?.focus()}
function select(i){
 const allowed=camp(i);if(!allowed.length)return;chapter=i;let s=K.stages[i];
 if(!allowed.includes(K.heroes[chosen]?.id))chosen=K.heroes.findIndex(h=>h.id===allowed[0]);
 const order=[0,2,1,3,5,4];
 const slots=order.map(j=>{const h=K.heroes[j],can=allowed.includes(h.id),station=!free&&Chronicle.stationed(h.id,i-Chronicle.first);
  const status=can?'可出征':station?'驻守':'未解锁',reason=can?h.role:station||Chronicle.hints[h.id];
  return '<button class="pick" data-fighter="'+j+'" style="--x:'+j*20+'%" aria-label="'+[h.name,status,reason].join('，')+'" '+(can?'':'disabled')+'><span class="pick-top"><i>1P</i><span class="pick-state">'+(can?'':icon(station?'flag':'lock'))+status+'</span></span><span class="face"><span class="headshot" aria-hidden="true"></span></span><b>'+h.name+'</b><small>'+reason+'</small></button>';
 }).join('');
 dialog('pick','<div class="versus"><button class="icon close" aria-label="关闭">×</button><div class="arc-top"><i>1P</i><strong>武将选择</strong><small>PLAYER SELECT</small></div><div class="briefing" style="--plate:url(../assets/'+s.scene+'.webp)"><small>'+s.date+'　/　'+s.place+'</small><h2>'+s.name+'</h2><p>'+s.intro+'</p></div><div class="fighters">'+slots+'</div>'+(s.event==='convoy'?'<label class="convoy"><input id="convoy" type="checkbox"> 应魏延之请，增援粮关（可选）</label>':'')+'<div class="versus-bottom"><div id="bio"></div><button id="go" class="primary" autofocus>出战 ▶</button></div></div>');
 function update(){let h=K.heroes[chosen];$$('.pick').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.fighter)===chosen));$('#bio').innerHTML='<small>'+h.en+'　/　'+h.alias+'　·　'+K.gear[chosen].name+'</small><strong>'+h.signature+'</strong><em>↓ ↑ 攻</em>'}
 $$('.pick:enabled').forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.fighter);update();Music.event('loot')});update();$('.close').onclick=close;
 $('#go').onclick=()=>begin(chosen,i,!free&&i-Chronicle.first===journal.cleared?journal.score:0,i,{free,convoy:!!$('#convoy')?.checked});
}
$('#start').onclick=()=>select(Chronicle.first+current());$('#freeplay').onclick=()=>{if(journal.cleared!==Chronicle.chapters.length)return;free=!free;refreshCamp();$('#road button:enabled').focus();};
$('#resume').onclick=()=>{if(validEntry(checkpoint)){const v=checkpoint;free=v.free;begin(v.hero,v.stage,v.score,v.stage,v);}};
$('#legacy-road').onclick=()=>cp&&begin(cp.hero,cp.stage,cp.score,validIndex(cp.from)&&cp.from<=cp.stage?cp.from:cp.stage);
$('#legacy-save').onclick=()=>side&&begin(side.hero,side.stage,side.score,validIndex(side.from)&&side.from<=side.stage?side.from:side.stage);
function save(v){let road=game.stage>=3;if(road)cp=v;else side=v;if(!write(road?'journey':'save',v))toast('存储不可用，本次进度仅保留在内存')}
async function begin(hero,stage,score=0,from=stage,options={}){if(loading)return;
 const timeline=stage>=Chronicle.first;if(timeline&&!camp(stage,options.free===true).includes(K.heroes[hero]?.id))return;let t=++token;loading=true;Music.wake();dialog('loading','<small>DEPLOYING</small><h2>整军待发</h2><p>正在载入'+K.stages[stage].name+'…</p>');
 try{await Paint.load(hero,stage,true);if(token!==t)return;close();game=K.create(hero,stage,score,{...options,equipment:true});game.from=from;game.free=options.free===true;if(timeline)storeEntry({hero,stage,score,free:game.free,convoy:game.convoy});else save({hero,stage,score,from});document.body.classList.add('playing');$('#battle').hidden=false;paused=false;clear();last=performance.now();acc=1000/120;Paint.draw(game);$('#pause').focus();if(document.hidden)pause();}
 catch(e){dialog('error','<h2>战场载入失败</h2><p>请检查游戏资源是否齐全。</p><button class="primary">重试</button><button class="secondary">返回大厅</button>');$('#modal .primary').onclick=()=>begin(hero,stage,score,from,options);$('#modal .secondary').onclick=home}
 finally{loading=false}}
function home(){close();Music.sleep();game=null;clear();$('#battle').hidden=true;document.body.classList.remove('playing');show('lobby');$('#start').focus()}
function unpause(){close();clear();last=performance.now();acc=1000/120;paused=false;Music.wake()}
function pause(){if(!game||paused||game.state!=='fight')return;paused=true;Music.sleep();clear();dialog('pause','<small>CAMPAIGN / PAUSED</small><h2>暂歇整军</h2><p>'+K.stages[game.stage].name+' · '+K.heroes[game.hero].name+'　当前得分 '+game.score+'</p><p>退出后可从本章起点继续。</p><button class="primary" autofocus>继续战斗</button> <button class="secondary">返回大厅</button>');$('#modal .primary').onclick=unpause;$('#modal .secondary').onclick=home}
function finish(){clear();let {stage,hero,score,entry,from}=game,won=game.state==='won',road=stage>=3,end=(stage===2||stage===11)&&won,all=end&&from===(road?3:0);
 if(stage>=Chronicle.first){finishStory(won);return;}
 if(won)save(end?null:{hero,stage:stage+1,score,from});
 dialog('result','<small>CHAPTER 0'+K.stages[stage].number+' / '+(won?'VICTORY':'DEFEAT')+'</small><h2>'+(all?(road?'九关凯旋':'三章凯旋'):end?'终阵告捷':won?'破阵告捷':'出师未捷')+'</h2><p>'+K.stages[stage].name+' · '+K.heroes[hero].name+'</p><p>得分 '+score+'　击破 '+game.kills+'　最高连击 '+game.best+'</p><button class="primary" autofocus>'+(end?'重新征战':won?'进军'+K.stages[stage+1].name:'再战本章')+'</button> <button class="secondary">返回大厅</button>');
 $('#modal .primary').onclick=()=>end?begin(hero,road?3:0):won?begin(hero,stage+1,score,from):begin(hero,stage,entry,from);$('#modal .secondary').onclick=home;
 if(!won){let b=document.createElement('button');b.className='secondary';b.textContent='原地续战';b.onclick=()=>{K.resume(game);unpause()};modal.append(b);}}
function finishStory(won){
 const {stage,hero,score,entry}=game,i=stage-Chronicle.first,s=K.stages[stage],h=K.heroes[hero],frontier=i===journal.cleared;
 let result='出师未捷',after='援军正在整队。原地再战可保留本阵的战果。',recruit='';
 if(won){
  const latest=Chronicle.profile(read('chronicle.v1'));if(latest.cleared>journal.cleared)journal=latest;else if(latest.wei)journal.wei=true;
  const before=Chronicle.recruited(journal);
  journal=Chronicle.settle(journal,i,score,h.id,game.convoyWon);if(!write('chronicle.v1',journal))toast('本次进度仅保留在内存');
  const next=Chronicle.recruited(journal);
  recruit=next.filter(id=>!before.includes(id)).map(id=>K.heroes.find(v=>v.id===id).name).join('、');
  result=i===Chronicle.chapters.length-1?'定军凯旋':'破阵告捷';after=s.after;storeEntry(null);
 }
 const next=Math.min(i+1,Chronicle.chapters.length-1),last=i===Chronicle.chapters.length-1;
 dialog('result','<div class="outcome-art" aria-hidden="true" style="background-image:url(assets/'+(last&&won?'chronicle-12':s.scene)+'.webp)"></div><small>'+s.place+'　/　'+(won?'VICTORY':'DEFEAT')+'</small><h2>'+result+'</h2><p>'+after+'</p><p>'+h.name+'　得分 '+score+'　击破 '+game.kills+'　最高连击 '+game.best+'</p>'+(won&&frontier?'<p>首通奖励 +'+s.reward+'　·　征途累计 '+journal.score+'</p>':'')+(won&&recruit?'<p class="joined">加入阵营　'+recruit+'</p>':'')+(won?'<p>'+(last?'自由挑战已开放':('下一章　'+Chronicle.chapters[next].name))+'</p>':'')+'<button class="primary" autofocus>'+(won?(last?'自由点将':'重新点将，进入下一章'):'重试本章')+'</button> <button class="secondary">返回大厅</button>');
 $('#modal .secondary').onclick=home;
 $('#modal .primary').onclick=()=>{if(!won){begin(hero,stage,entry,stage,{free:game.free,convoy:game.convoy});return;}
  let replay=game.free;home();free=last||replay;refreshCamp();select(Chronicle.first+(last?0:next));};
 if(!won){let b=document.createElement('button');b.className='secondary';b.textContent=game.reserves?'余命再起 ×'+game.reserves:'原地续战';b.onclick=()=>{K.resume(game);unpause();};modal.append(b);}
}
function back(){if(loading)return;if(kind==='pause')unpause();else if(kind==='result'||kind==='error')home();else if(kind)close();else if(game)pause();else show('lobby')}
modal.oncancel=e=>{e.preventDefault();back()};$('#pause').onclick=pause;
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyI:'sig',KeyJ:'a',KeyZ:'a',KeyK:'b',KeyX:'b',KeyL:'s',KeyC:'s'};
let held=new Map(),press={},stick=$('#stick'),pid=null,dx=0,dy=0,last=performance.now(),acc=0;
function clear(){held.clear();press={};pid=null;dx=dy=0;stick.firstElementChild.style.transform='';$$('.held').forEach(b=>b.classList.remove('held'));if(game){game.pending={};game.prev={};game.p.queue=0;game.p.sigQueue=0;game.downAt=game.upAt=game.waveAt=game.backAt=null}}
function hold(id,k){held.set(id,k);press[k+'Press']=true}
function focusStep(d){if(kind==="pick"){ const slots=$$(".pick:enabled"),pos=slots.findIndex(b=>Number(b.dataset.fighter)===chosen);slots[(pos+d+slots.length)%slots.length].click();$("#go").focus();return }let nodes=[...(modal.open?modal:document).querySelectorAll('button,select,input')].filter(b=>b.offsetWidth&&!b.disabled);let i=nodes.indexOf(document.activeElement);nodes[(i+d+nodes.length)%nodes.length]?.focus()}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(kind==='pick'&&['Enter','KeyJ','KeyZ'].includes(e.code)&&!e.target.matches('.close,input')){e.preventDefault();if(!e.repeat)$('#go').click();return;}
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return}
 if(game&&!kind){if(map[e.code]){e.preventDefault();if(!e.repeat)hold(e.code,map[e.code])}return;}
 if(e.target.matches('input,select'))return;
 if(e.code.startsWith('Arrow')){e.preventDefault();focusStep(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)}
 if(e.key==='Enter'&&e.target===document.body&&!kind&&page==='lobby'){e.preventDefault();select(Chronicle.first+current())}});
document.addEventListener('keyup',e=>held.delete(e.code));
function joy(e){if(pid!==e.pointerId)return;let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),ang=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4;
 dx=d<7?0:Math.round(Math.cos(ang));dy=d<7?0:Math.round(Math.sin(ang));let m=Math.min(1,r.width*.27/(d||1));stick.firstElementChild.style.transform='translate('+x*m+'px,'+y*m+'px)'}
stick.onpointerdown=e=>{if(pid!=null)return;e.preventDefault();pid=e.pointerId;stick.setPointerCapture(pid);joy(e)};stick.onpointermove=joy;stick.onpointercancel=stick.onpointerup=stick.onlostpointercapture=e=>{if(e.pointerId===pid){pid=null;dx=dy=0;stick.firstElementChild.style.transform=''}};
$$('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(e.pointerId,b.dataset.key);b.classList.add('held')};b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{held.delete(e.pointerId);b.classList.remove('held')}});
window.addEventListener('blur',()=>{clear();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();clear();Music.sleep()}});
let padPrev={},pad={};
function poll(){let gp;try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g&&g.mapping==='standard')}catch{}let btn=n=>!!gp?.buttons[n]?.pressed,axis=n=>Math.abs(gp?.axes[n])>.45?Math.sign(gp.axes[n]):0;
 pad={x:btn(15)-btn(14)||axis(0),y:btn(13)-btn(12)||axis(1),a:btn(2),b:btn(0),s:btn(3),menu:btn(9),back:btn(1)};
 if(pad.menu&&!padPrev.menu&&game)back();else if(kind||!game){let d=pad.x||pad.y;if(d&&d!==(padPrev.x||padPrev.y))focusStep(d);if(pad.b&&!padPrev.b)(document.activeElement?.matches('button')?document.activeElement:$('#start')).click();if(pad.back&&!padPrev.back)back();}
 if(btn(5)&&!padPrev.sig&&game&&!kind)press.sigPress=true;pad.sig=btn(5);padPrev=pad;}
function input(){let set=new Set(held.values()),u={x:dx||set.has('right')-set.has('left')||pad.x,y:dy||set.has('down')-set.has('up')||pad.y,...press};press={};for(let k of ['a','b','s'])u[k]=set.has(k)||pad[k];return u;}
function loop(t){poll();let elapsed=Math.max(0,Math.min(100,t-last));last=t;
 if(game&&!kind&&!paused&&game.state==='fight'){acc+=elapsed;let n=0;while(acc>=1000/60&&game.state==='fight'){K.tick(game,input());for(let e of new Set(game.events)){Music.event(e);if(e==='hit'&&prefs.buzz)navigator.vibrate?.(12);}acc-=1000/60;n++}
 if(n){Paint.draw(game);Music.play(K.stages[game.stage].biome)}if(game.state!=='fight')finish();}
 requestAnimationFrame(loop)}requestAnimationFrame(loop);
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
if(navigator.maxTouchPoints>0)document.body.classList.add("touchable");

if(new URLSearchParams(location.search).has('select'))select(Chronicle.first+current());
