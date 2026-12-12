// Original synthesized drum, plucked pentatonic motif and contact sounds.
const Music=(()=>{let ctx,bus,noise,on=true,beat=0,next=0;
function wake(){if(!on)return;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.32;bus.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*.22,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}ctx.resume().catch(()=>{});}catch{}}
function tone(f,end,d,v,type='sine',delay=0){if(!on||!ctx||ctx.state!=='running')return;let t=ctx.currentTime+delay,g=ctx.createGain(),o;
if(type==='noise'){o=ctx.createBufferSource();o.buffer=noise;}else{o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);}
o.connect(g);g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.01);o.onended=()=>{o.disconnect();g.disconnect()};}
function event(k){if(k==='win'){
 if(lastScene?.kind==='ending'){
  // Ring independently of the ending mix, which cuts on the result screen.
  silenceVoice();
  strike('drum',.92,.52);strike('bronze',1,.61,.23);
  strike('bow',1,.40,-.4);strike('bow',1.5,.34,.4);
  return;
 }
 const melody=[[0,294],[.18,370],[.36,440],[.66,587],[1.13,494],[1.38,587]];
 for(const [at,f] of melody){tone(f*1.003,f,.48,.23,'triangle',at);tone(f*.5,f*.5,.55,.13,'sine',at);}
 for(const at of [0,.36,.66,1.38])tone(118,42,.46,.5,'sine',at);
 tone(885,572,1.2,.13,'sine',1.38);
 }else if(k==='thunder'){tone(85,27,.62,.57);tone(1,1,.22,.32,'noise');}
 else if(k==='challenge'){tone(108,52,.42,.52);tone(108,48,.55,.52,'sine',.32);}
 else if(k==='fallen')tone(245,78,.42,.36,'triangle');
 else if(k==='return'){tone(370,440,.18,.3,'triangle');tone(495,588,.3,.29,'triangle',.14);}
 else if(k==='hit'||k==='hurt'){tone(158,39,.18,.85);tone(1,1,.07,.38,'noise');tone(822,523,.07,.12,'triangle');}else if(k==='swing')tone(1,1,.14,.16,'noise');else tone(310,k==='win'?820:470,.18,.21);}
function play(stage){if(field||!ctx||!on||ctx.currentTime<next)return;next=ctx.currentTime+.235-stage*.012;
let n=[0,0,7,0,10,7,5,0,3,5,0,0,7,12,10,7][beat%16];if(beat%4===0||beat%8===7)tone(113,44,.28,.36);
if(beat%2||n){let f=[147,165,131][stage]*2**(n/12);tone(f*1.02,f,.36,.13,'triangle');tone(f*2,f*2,.1,.065);}beat++;}
// Zhuo uses the overture's D/A call. Cache the resonances once, then vary
// pitch, distance and accents independently of the frame rate.
let palette,space,field,section=0;
function instruments(){
 const bank={};
 function sample(name,length,wave){
  const buffer=ctx.createBuffer(1,Math.ceil(24000*length),24000),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=wave(i/24000)*Math.min(1,(data.length-i)/500);
  bank[name]=buffer;
 }
 const sin=Math.sin,exp=Math.exp;
 let air=0;
 sample('drum',1.2,t=>{
  const a=461*t+9*(1-exp(-31*t));
  return Math.min(1,t*250)*(.56*sin(a)*exp(-4*t)+.26*sin(1.53*a)*exp(-8*t)+
   .17*sin(2.71*a)*exp(-16*t)+.19*(Math.random()-.5)*exp(-48*t));
 });
 sample('bronze',3,t=>{
  const a=920*t+.16*sin(26*t);
  return Math.min(1,t*34)*(.38*sin(a)*exp(-1.5*t)+.26*sin(1.503*a)*exp(-2*t)+
   .16*sin(2.39*a)*exp(-2.3*t)+.09*sin(4.14*a)*exp(-3.5*t)+.07*sin(6.6*a)*exp(-4*t));
 });
 sample('bow',1.55,t=>{
  const a=922.6*t+.14*sin(29*t);
  const grain=(Math.random()-.5)*.034+.08*sin(4.994*a)+.045*sin(7.012*a)+.03*sin(9.02*a);
  return Math.min(1,t*7)*exp(-1.57*t)*(.38*sin(a)+.29*sin(1.998*a)+.2*sin(3.004*a)+grain*exp(-t));
 });
 sample('wind',1.7,t=>{
  air=.92*air+.08*(Math.random()*2-1);
  return air*sin(1.848*t)**2;
 });
 return bank;
}
function strike(name,rate,level,pan=0){
 if(!ctx||ctx.state!=='running'||!on)return;
 if(!palette)palette=instruments();
 if(!space){space=ctx.createGain();space.connect(bus);}
 const src=ctx.createBufferSource(),amp=ctx.createGain();
 src.buffer=palette[name];src.playbackRate.value=rate;amp.gain.value=level;
 src.connect(amp);
 if(pan&&ctx.createStereoPanner){
  const pos=ctx.createStereoPanner();pos.pan.value=pan;amp.connect(pos);pos.connect(space);
 }else amp.connect(space);
 src.start();
}
const marks=[[.06,'wind',.63,.14,-.6],[4.18,'wind',1.8,.16,.45],
   [6.37,'drum',.8,.30],[8.8,'wind',1.3,.20,-.4],[13.45,'drum',1.2,.28],
   [17.58,'wind',.88,.42,-.42],[17.96,'bow',.5,.38,.25],
   [18.75,'drum',.85,.78],[18.75,'bronze',1,.56,.14],[18.81,'bronze',1.5,.26,-.48],
   [19.57,'wind',.66,.20,.46],[22.58,'wind',1.1,.38,-.5],[23.25,'drum',.9,.44],
   [23.63,'bronze',2.3,.16,-.47],[24.43,'bronze',2.9,.16,.62],[25.18,'drum',1.05,.31],
   [26.14,'wind',.61,.36,.6],[27.5,'bow',.5,.42,-.32],[29.24,'bow',.75,.45,.34],
   [30.75,'bow',1,.5,-.35],[32.25,'bow',1.5,.51,.16],[33.45,'drum',.86,.61]];
function movement(scene){
 const now=scene.t/60;
 if(scene.kind==='opening'){
  // Short pickup, full title downbeat and decay into the interior.
  while(lastPulse+1<marks.length&&marks[lastPulse+1][0]<=now){
   const [at,...sound]=marks[++lastPulse];if(now-at<.15)strike(...sound);
  }
  if(now>=29.25){
   const step=Math.floor((now-29.25)/.18);
   if(step!==lastCue&&step%4!==3)strike('drum',[2.3,3.2,2.7][step%4],step%4?.17:.29,Math.min(.42,(now-32)*.26));
   lastCue=step;
  }
 }else if(scene.kind==='ending'){
  const pulse=Math.floor(now/1.5);
  if(pulse!==lastPulse){
   strike('bow',[1,.75,.67,.75,.5][pulse],.34,-.3);
   if(!pulse)strike('wind',.53,.22,.48);
   lastPulse=pulse;
  }
 }else{
  const pulse=Math.floor(now/.5);
  if(pulse!==lastPulse){
   if(!pulse)strike('bronze',.75,.58);
   if(pulse%3===0)strike('bow',pulse===3?.47:.5,.53,.21);
   strike('drum',pulse%2?1.35:.84,pulse%2?.22:.55);lastPulse=pulse;
  }
 }
}
function skirmish(g){
 // Six places in order along the road, then the optional Zhang Jiao encounter.
 const z=g.secretSeen?6:g.zone;
 if(field!==g||section!==z){
  field=g;section=z;beat=0;next=ctx.currentTime;
 }
 if(ctx.currentTime<next)return;
 const n=beat++%16,pace=[.25,.25,.22,.27,.23,.20,.19][z];
 next=Math.max(next+pace,ctx.currentTime+.06);
 const root=[1,.89,.75,.67,.89,.5,.75][z];
 if(n%4===0){
  const note=root*[1,1.5,1.333,beat%32<16?1.125:1][n/4];
  strike('bow',note,g.locked?.42:.21,n===4?.24:-.23);
  if(!n)strike('bow',root*.5,.34,.16);
 }
 if(!g.locked)return;
 if(n%4===0||n===7||z>=4&&n===14)strike('drum',n%4?1.34:.92,n%4?.26:.55);
 if(n===0&&z>=2)strike('bronze',root,.22,.36);
 if(beat%32===12||beat%32===15)strike('bronze',root*(n===11?2:1.5),.19,-.38);
 if(n===0&&z===3)strike('wind',.78,.26,-.55);
 if(z===5&&n%4===1)strike('drum',1.64,.24,.48);
 if(z===6&&n%4===1)strike('bronze',n%8===1?.5:1.33,.39,n<8?-.55:.55);
 if((z===2||z===5)&&n%4===2)strike('bow',root*2,.21,.35);
}
let voiceBuffer,voiceTask,voice,voiceEnd=0,element,lastScene,lastCue,lastPulse=-1;
async function prepare(){
 if(location.protocol==='file:'){
  if(!element){element=new Audio('assets/ch01-voice.m4a');element.preload='auto';element.load();}
  return;
 }
 if(!ctx||voiceBuffer)return;
 if(!palette)palette=instruments();
 if(!voiceTask)voiceTask=fetch('assets/ch01-voice.m4a').then(r=>{if(!r.ok)throw Error('旁白载入失败');return r.arrayBuffer()})
  .then(bytes=>ctx.decodeAudioData(bytes)).then(decoded=>{voiceBuffer=decoded;}).finally(()=>voiceTask=null);
 await voiceTask;
}
function silenceVoice(){
 if(space){space.disconnect();space=null;}
 field=null;
 if(voice){try{voice.stop()}catch{}voice.disconnect();voice=null;}
 if(element&&!element.paused)element.pause();
 lastScene=null;lastCue=null;lastPulse=-1;
}
function sceneAudio(g){
 const scene=g?.opening;
 if(!scene||!on||!ctx){
  if(lastScene||(field&&field!==g))silenceVoice();
  if(g?.directed&&on&&ctx&&g.state==='fight')skirmish(g);
  return;
 }
 if(lastScene!==scene){silenceVoice();lastScene=scene;}
 movement(scene);
 if(scene.kind==='opening'||scene.kind==='ending'){
  const openingLength=Director.sequences.opening.reduce((sum,row)=>sum+row[1],0);
  const time=(scene.kind==='ending'?openingLength:0)+scene.t/60;
  const end=scene.kind==='ending'?openingLength+Director.sequences.ending.reduce((sum,row)=>sum+row[1],0):openingLength;
  const remain=end-time;
  // The illustrated sequence, live shots and epilogue share one mix.
  // Seek after a pause or a skipped scene without letting the epilogue leak into play.
  if(voiceBuffer&&remain>.045&&(!voice||Math.abs(voiceEnd-ctx.currentTime-remain)>.28)){
   if(voice){voice.stop();voice.disconnect();}
   const gain=ctx.createGain();gain.gain.value=2.78;
   voice=ctx.createBufferSource();voice.buffer=voiceBuffer;voice.connect(gain);gain.connect(bus);
   voice.onended=()=>gain.disconnect();voice.start(0,time,remain);voiceEnd=ctx.currentTime+remain;
  }else if(element&&remain>.045&&(element.paused||Math.abs(element.currentTime-time)>.28)){
   element.currentTime=time;element.volume=.89;element.play().catch(()=>{});
  }
  return;
 }
}
return {wake,play,event,prepare,sceneAudio,silenceVoice,set(v){on=v;if(bus)bus.gain.value=v?.32:0;if(!on)silenceVoice()},sleep(){silenceVoice();if(ctx)ctx.suspend().catch(()=>{})}}})();
