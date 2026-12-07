// Original synthesized drum, plucked pentatonic motif and contact sounds.
const Music=(()=>{let ctx,bus,noise,on=true,beat=0,next=0;
function wake(){if(!on)return;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.32;bus.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*.22,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}ctx.resume().catch(()=>{});}catch{}}
function tone(f,end,d,v,type='sine',delay=0){if(!on||!ctx||ctx.state!=='running')return;let t=ctx.currentTime+delay,g=ctx.createGain(),o;
if(type==='noise'){o=ctx.createBufferSource();o.buffer=noise;}else{o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);}
o.connect(g);g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.01);o.onended=()=>{o.disconnect();g.disconnect()};}
function event(k){if(k==='win'){
 const melody=[[0,294],[.18,370],[.36,440],[.66,587],[1.13,494],[1.38,587]];
 for(const [at,f] of melody){tone(f*1.003,f,.48,.23,'triangle',at);tone(f*.5,f*.5,.55,.13,'sine',at);}
 for(const at of [0,.36,.66,1.38])tone(118,42,.46,.5,'sine',at);
 tone(885,572,1.2,.13,'sine',1.38);
 }else if(k==='thunder'){tone(85,27,.62,.57);tone(1,1,.22,.32,'noise');}
 else if(k==='challenge'){tone(108,52,.42,.52);tone(108,48,.55,.52,'sine',.32);}
 else if(k==='fallen')tone(245,78,.42,.36,'triangle');
 else if(k==='return'){tone(370,440,.18,.3,'triangle');tone(495,588,.3,.29,'triangle',.14);}
 else if(k==='hit'||k==='hurt'){tone(158,39,.18,.85);tone(1,1,.07,.38,'noise');tone(822,523,.07,.12,'triangle');}else if(k==='swing')tone(1,1,.14,.16,'noise');else tone(310,k==='win'?820:470,.18,.21);}
function play(stage){if(!ctx||!on||ctx.currentTime<next)return;next=ctx.currentTime+.235-stage*.012;
let n=[0,0,7,0,10,7,5,0,3,5,0,0,7,12,10,7][beat%16];if(beat%4===0||beat%8===7)tone(113,44,.28,.36);
if(beat%2||n){let f=[147,165,131][stage]*2**(n/12);tone(f*1.02,f,.36,.13,'triangle');tone(f*2,f*2,.1,.065);}beat++;}
let voiceBuffer,voiceTask,voice,voiceEnd=0,element,lastScene,lastCue,lastPulse=-1;
async function prepare(){
 if(location.protocol==='file:'){
  if(!element){element=new Audio('assets/ch01-voice.m4a');element.preload='auto';element.load();}
  return;
 }
 if(!ctx||voiceBuffer)return;
 if(!voiceTask)voiceTask=fetch('assets/ch01-voice.m4a').then(r=>{if(!r.ok)throw Error('旁白载入失败');return r.arrayBuffer()})
  .then(bytes=>ctx.decodeAudioData(bytes)).then(decoded=>{voiceBuffer=decoded;}).finally(()=>voiceTask=null);
 await voiceTask;
}
function silenceVoice(){
 if(voice){try{voice.stop()}catch{}voice.disconnect();voice=null;}
 if(element&&!element.paused)element.pause();
 lastScene=null;lastCue=null;lastPulse=-1;
}
function sceneAudio(g){
 const scene=g?.opening;
 if(!scene||!on||!ctx){if(lastScene)silenceVoice();return;}
 if(lastScene!==scene){silenceVoice();lastScene=scene;}
 const cue=Director.cue(scene,K.party(g));
 if(scene.kind==='opening'||scene.kind==='ending'){
  const openingLength=Director.sequences.opening.reduce((sum,row)=>sum+row[1],0);
  const time=(scene.kind==='ending'?openingLength:0)+scene.t/60;
  const end=scene.kind==='ending'?openingLength+Director.sequences.ending.reduce((sum,row)=>sum+row[1],0):openingLength;
  const remain=end-time;
  // The four panels, the live shots, and the epilogue use one authored mix.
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
 if(lastCue!==cue.id){
  lastCue=cue.id;lastPulse=-1;
  const notes={wind:146,drum:98,muster:164,hooves:196,ritual:110,clash:147,flight:165,charge:220,challenge:110,homeward:247};
  const f=notes[cue.sound];tone(f,f*.997,.96,.18,'triangle');tone(f*.5,f*.5,1.2,.18);
 }
 const pulse=Math.floor(scene.local/(cue.sound==='charge'?14:cue.sound==='clash'?20:37));
 if(pulse!==lastPulse){
  lastPulse=pulse;
  if(['hooves','charge','clash','drum','muster','challenge'].includes(cue.sound)){tone(106,45,.13,.32);tone(88,43,.1,.15,'sine',.14);}
  if(cue.sound==='clash'){tone(790,490,.13,.15,'triangle');tone(1,1,.06,.19,'noise');}
  if(['wind','flight','ritual'].includes(cue.sound))tone(1,1,.20,.045,'noise');
  if(cue.sound==='homeward'&&pulse%2===0)tone([247,294,370,330][(pulse/2)%4],247,.65,.16,'triangle');
 }
}
return {wake,play,event,prepare,sceneAudio,silenceVoice,set(v){on=v;if(bus)bus.gain.value=v?.32:0;if(!on)silenceVoice()},sleep(){silenceVoice();if(ctx)ctx.suspend().catch(()=>{})}}})();
