// In-game pose review. Uses the combat compositor and the exact packaged atlas.
(()=>{
const rows=StageArt.cast,open=document.createElement('button');open.className='secondary review-open';open.textContent='逐帧校阅 →';$('#roster .heading').append(open);
const pane=document.createElement('section');pane.id='studio';pane.hidden=true;$('#roster').append(pane);
pane.innerHTML='<div class="studio-top"><small>POSE STUDY　/　动作校阅</small><button class="secondary" id="studio-close">返回图鉴</button></div><div class="studio-layout"><div class="roster-list" aria-label="角色名单"></div><div class="bench"><small id="class-name"></small><h2 id="model-name"></h2><div class="twins"><figure><figcaption id="reference-label">基准姿势</figcaption><canvas id="neutral" width="500" height="315" aria-label="基准姿势"></canvas></figure><figure><figcaption id="action-name"></figcaption><canvas id="pose" width="500" height="315" aria-label="当前动作"></canvas></figure></div><div id="pose-buttons"></div><div class="transport"><label>身高对照 <select id="ref"><option value="">本角色</option><option value="guan">关羽</option><option value="zhao">赵云</option><option value="zhang">张飞</option><option value="guan-foot">关羽步战</option><option value="zhao-foot">赵云步战</option><option value="zhang-foot">张飞步战</option><option value="huang">黄忠</option><option value="wei">魏延</option><option value="ma">马超</option></select></label><button class="secondary" id="cycle">连播</button><label><input type="checkbox" id="lines" checked> 标定线</label><output id="metrics"></output></div><p>朱红线为落脚基准，金色标记为面部与腰带。战马标示马背与鞍点。左右共用相同画幅与比例。</p><p>按姿势逐张查看，连播用于检查尺寸变化。实战节奏以战场为准。</p></div></div>';
const requestedModel=new URLSearchParams(location.search).get('model');
let selected=rows.some(([key])=>key===requestedModel)?requestedModel:'guan',i=0,frames=[],gen=0,images={},timer=null;
for(let [id,n,cat] of rows){let b=document.createElement('button');b.dataset.model=id;b.innerHTML='<span>'+n+'</span><small>'+cat+'</small>';b.onclick=()=>choose(id);$('.roster-list').append(b)}
let grid=$('#roster .grid');
const gallery=document.createElement('section');gallery.className='gallery';grid.before(gallery);
gallery.innerHTML='<div class="studio-top"><small>WARRIORS　/　六将同尺</small><button class="secondary" id="ink" aria-pressed="false">查看剪影</button></div><div class="lineup">'+K.heroes.map(h=>'<button data-who="'+h.id+'"><img alt="'+h.name+'步战" src="assets/'+h.id+'-stand.webp"><b>'+h.name+'</b><small>'+h.signature+' ↗</small></button>').join('')+'</div><p>六将共用落脚线。点选武将，查看名技的六个动作姿势。</p>';
$('#ink').onclick=e=>{let on=gallery.classList.toggle('ink');e.target.setAttribute('aria-pressed',on);e.target.textContent=on?'查看原画':'查看剪影'};
$$('[data-who]').forEach(b=>b.onclick=()=>{selected=b.dataset.who+'-sig';$('#ref').value=b.dataset.who;open.click()});

gallery.insertAdjacentHTML('beforeend','<details id="census"><summary>全员同尺　/　武将、主将与兵卒</summary><p>脚线到脸中心为面高，单位为游戏像素。长柄超出画幅时，可点开全图。</p><div class="all-people"></div></details>');
let started=false;
$('#census').ontoggle=async()=>{if(!$('#census').open||started)return;started=true;
 for(let [key,n,role] of rows.filter(r=>['武将','主将','敌兵','前锋'].includes(r[2]))){
  let id=StageArt.foot(key,true),b=document.createElement('button'),v=Poses.frames[id][0];
  b.innerHTML='<canvas width="260" height="205"></canvas><b>'+n+'</b><small>'+role+' · '+Math.round(-v.face[1])+' px</small>';
  b.onclick=()=>{selected=id;$('#ref').value='guan-foot';open.click()};$('.all-people').append(b);
  let im=new Image();im.src='assets/'+id+'.webp';await im.decode();
  StageArt.paint(b.firstChild.getContext('2d'),{[id]:im},[StageArt.part(id,0)],111,202);
 }
 $('#census').dataset.ready='yes';
};
function stop(){clearInterval(timer);timer=null;$('#cycle').textContent='连播';$('#cycle').setAttribute('aria-pressed','false')}
function leave(){stop();gen++;gallery.hidden=true;pane.hidden=true;grid.hidden=false;gallery.hidden=false;open.hidden=false;images={}}
open.onclick=()=>{gallery.hidden=true;pane.hidden=false;grid.hidden=true;open.hidden=true;choose(selected);$('#studio-close').focus()};
$('#studio-close').onclick=()=>{leave();open.focus()};$$('[data-page]').forEach(b=>b.addEventListener('click',leave));document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden&&page==='roster'&&!modal.open){e.preventDefault();e.stopPropagation();leave();open.focus()}},true);
function line(c,x,y,X,Y,col){c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function dot(c,x,y){c.strokeStyle='#ffcd63';c.lineWidth=1.5;c.beginPath();c.arc(x,y,3,0,2*Math.PI);c.stroke()}
function paint(canvas,id,n){
 let c=canvas.getContext('2d'),x=190,y=273;
 c.clearRect(0,0,canvas.width,canvas.height);
 let parts=StageArt.seated(id)?StageArt.mounted(n===5?7:n===1?1:0,n,0,0,id):[StageArt.part(id,n)];
 StageArt.paint(c,images,parts,x,y,1);
 if(!$('#lines').checked)return;
 c.lineWidth=1;c.setLineDash([6,5]);line(c,0,y,500,y,'#ff795b');line(c,x,17,x,294,'#eed7ab70');c.setLineDash([]);
 for(let part of parts){
  let m=Poses.frames[part.id][part.i],X=x+part.x+m.origin[0],Y=y+part.y+m.origin[1];
  let a=m.face||m.croup,b=m.belt||m.withers;
  line(c,X+a[0],Y+a[1],X+b[0],Y+b[1],'#ffcf70');for(let v of [a,b,m.seat].filter(Boolean))dot(c,X+v[0],Y+v[1]);
 }
}
function draw(v){
 if(!frames.length)return;i=v;let [id,n]=frames[i],m=Poses.frames[id][n];
 $('#action-name').textContent=String(i+1).padStart(2,'0')+'　/　'+StageArt.name(id,n);
 $('#metrics').textContent=(n===0&&!StageArt.seated(id)&&!id.endsWith('-sig')&&!['horse','rider','guan-detail'].includes(id)?'面部离地 '+Math.round(-m.face[1])+' px　':'')+(m.barrel?'马背基准 '+m.barrel:'面腰距约 '+Math.round(m.trunk))+' px'+(m.spearMetres||['zhao','zhao-seat'].includes(id)?'　枪全长 '+(m.propLength/86.5).toFixed(2)+' 米':'');
 let base=$('#ref').value||selected;$('#reference-label').textContent=rows.find(r=>r[0]===base)[1]+' / 基准姿势';paint($('#neutral'),base,0);paint($('#pose'),id,n);
 $$('#pose-buttons button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
}
async function choose(key){
 stop();let token=++gen;selected=key;frames=[];$('#pose-buttons').replaceChildren();
 $('#studio').setAttribute('aria-busy','true');$('#metrics').textContent='载入中…';
 let ids=[selected];if(selected==='guan')ids.push('guan-detail');
 try{let next={};await Promise.all([...ids,...($('#ref').value&&$('#ref').value!==selected?[$('#ref').value]:[]),...(StageArt.seated(selected)?['horse']:[])].map(id=>new Promise((ok,no)=>{let im=new Image;im.onload=()=>{next[id]=im;ok()};im.onerror=no;im.src='assets/'+id+'.webp'})));if(token!==gen)return;images=next;
 let [,name,group,gear]=rows.find(a=>a[0]===key);$('#model-name').textContent=name+' · '+gear;$('#class-name').textContent=group+'　/　'+key.toUpperCase();$$('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===key));
 for(let id of ids)for(let j=0;j<Poses.frames[id].length;j++){let index=frames.length;frames.push([id,j]);let b=document.createElement('button');b.textContent=StageArt.name(id,j);b.onclick=()=>{stop();draw(index)};$('#pose-buttons').append(b)}
 draw(0);
 }catch{if(token===gen)$('#metrics').textContent='图集载入失败，可重新选择角色。'}finally{if(token===gen)$('#studio').setAttribute('aria-busy','false')}
}
$('#cycle').onclick=()=>{if(timer){stop();return}if(!frames.length)return;$('#cycle').textContent='暂停';$('#cycle').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(page!=='roster'||pane.hidden||!frames.length)return stop();draw((i+1)%frames.length)},300)};
$('#lines').onchange=()=>draw(i);$('#ref').onchange=()=>choose(selected);let query=new URLSearchParams(location.search).get('compare');if(K.heroes.some(h=>h.id===query))$('#ref').value=query;
})();
if(new URLSearchParams(location.search).get('review')==='1'){show('roster');$('.review-open').click()}

if(new URLSearchParams(location.search).has('lineup'))show('roster');
if(new URLSearchParams(location.search).has('cast')){show('roster');$('#census').open=true;}
// Same atlas, lengths and world scale as a weapon resting on the battlefield.
(()=>{
 const sheet=document.createElement('details');sheet.id='arsenal';sheet.className='weapon-study';
 sheet.innerHTML='<summary>专属兵器 · 同尺对照</summary><canvas width="940" height="504" aria-label="六件专属兵器与赵云站姿按同尺绘制"></canvas><p>从柄尾量到刃尖。赵云按游戏设定取身高 1.80 米，每格 0.5 米。</p>';
 $('#roster .gallery').after(sheet);
 let ready=false;
 sheet.ontoggle=async()=>{if(!sheet.open||ready)return;const load=async key=>{const im=new Image();im.src='assets/'+key+'.webp';await im.decode();return im;};
  const [weapons,figure]=await Promise.all([load('armaments'),load('zhao-bare')]);const c=sheet.querySelector('canvas').getContext('2d');
  const zoom=2.06,left=345,halfMetre=86.5*zoom/2;
  c.fillStyle='#262522';c.fillRect(0,0,940,504);
  c.font='14px system-ui';c.textAlign='center';c.fillStyle='#dfc596';
  for(let k=0;k<=6;k++){const x=left+k*halfMetre;c.fillText(k*.5+' m',x,30);c.fillStyle='#5e574a';c.fillRect(x,40,1,421);c.fillStyle='#dfc596';}
  c.save();c.translate(107,414);c.scale(zoom,zoom);StageArt.paint(c,{'zhao-bare':figure},[StageArt.part('zhao-bare',0)],0,0);c.restore();
  c.fillStyle='#ba9965';c.fillRect(13,414,185,1);c.fillRect(13,414-155.7*zoom,185,1);
  c.textAlign='center';c.font='bold 18px serif';c.fillStyle='#eddbba';c.fillText('赵云  ·  1.80 米',106,450);
  for(const [i,h] of K.heroes.entries()){
   const weapon=K.gear[i],r=Poses.frames.armaments[i].crop,y=71+i*70,w=weapon.length*zoom,ht=w*r[3]/r[2];
   c.textAlign='left';c.font='bold 18px serif';c.fillStyle='#f4e1c0';c.fillText(weapon.name,214,y-2);
   c.font='13px system-ui';c.fillStyle='#ceb88f';c.fillText(h.name+'  /  '+(weapon.length/86.5).toFixed(2)+' m',214,y+18);
   c.drawImage(weapons,...r,left,y-ht/2,w,ht);
  }
  ready=true;sheet.dataset.ready='yes';
 };
 if(new URLSearchParams(location.search).has('arsenal')){show('roster');sheet.open=true;sheet.scrollIntoView();}
})();
