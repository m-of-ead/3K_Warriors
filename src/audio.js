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
return {wake,play,event,set(v){on=v;if(bus)bus.gain.value=v?.32:0},sleep(){if(ctx)ctx.suspend().catch(()=>{})}}})();
