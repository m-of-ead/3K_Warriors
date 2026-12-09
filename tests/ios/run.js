(async()=>{let report={userAgent:navigator.userAgent,stages:[]},send=()=>webkit.messageHandlers.result.postMessage(report),check=(ok,msg)=>{if(!ok)throw Error(msg)},delay=n=>new Promise(ok=>setTimeout(ok,n)),wait=async f=>{for(let n=0;n<200;n++){if(f())return;await delay(50)}throw Error('timed out '+kind)};
window.addEventListener('error',e=>{report.runtimeError=e.message+' '+(e.error?.stack||'');send()});
try{
 Music.set(false);await delay(700);report.viewport=[innerWidth,innerHeight];report.touchPoints=navigator.maxTouchPoints;
 $('#start').click();check(kind==='pick','selection');$('#go').click();await wait(()=>game&&!kind);
 check(game.opening&&game.enemies.length===0,'village departure');await wait(()=>game.opening.t>2);$('#skip-opening').click();await wait(()=>!game.opening);report.departure=true;
 report.controls=['#stick','[data-key=a]','[data-key=b]','[data-key=sig]','[data-key=s]'].map(s=>{let r=$(s).getBoundingClientRect();check(r.width>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,s);return [s,r.x,r.y,r.width]});
 input=()=>pilot(game);report.phase='playing';send();let now=performance.now(),start=game.t,count=0;let draw=Paint.draw;Paint.draw=g=>{count++;draw(g)};await delay(5000);report.drawHz=count*1000/(performance.now()-now);report.tickHz=(game.t-start)*1000/(performance.now()-now);check(game.t>start,'animation '+JSON.stringify({kind,paused,hidden:document.hidden,state:game.state,start,end:game.t,error:report.runtimeError}));$('#pause').click();check(kind==='pause','pause');$('#modal .primary').click();
 for(const {stage:j,index:n} of Annals.chapters){
 await wait(()=>game?.stage===j&&!kind);let cb=requestAnimationFrame;window.requestAnimationFrame=()=>0;try{for(let i=0;i<2800&&game.state!=='won';i++){if(game.state==='lost'){check((game.continues||0)<4,'continues');[...document.querySelectorAll('#modal button')].find(b=>/原地续战|余命再起/.test(b.textContent)).click()}loop(last+100)}}finally{window.requestAnimationFrame=cb;last=performance.now()}
 check(game.state==='won','chapter '+j);report.stages.push({stage:j,score:game.score,kills:game.kills,continues:game.continues||0});check(read('chronicle.v2').cleared===n+1,'chapter progress');if(n<16){$('#modal .primary').click();$('#go').click();}}
 check($('#modal').textContent.includes('定军凯旋'),'ending');report.phase='done';
}catch(e){report.phase='failed';report.error=String(e)}send()})();void 0;
