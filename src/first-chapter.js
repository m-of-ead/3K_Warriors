// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
  // The woodcut advances from the riders' trailing cloaks in three dry passes.
  // The lettering is on the plate, so the brush never depends on a device font.
  function imprint(c,atlas,t){
    const step=Director.ease((t-4.42)/.83);
    if(!step)return;
    c.save();
    if(step<1){
      c.beginPath();c.moveTo(-10,-10);
      for(let y=-8;y<=490;y+=2){
        const band=Math.floor((y+35)/175);
        const bristle=31*Math.sin(81*y)+13*Math.sin(7*y)+16*Math.sin(y/6);
        c.lineTo(1570*step-270+(y%175)*.72-102*band+bristle,y);
      }
      c.lineTo(-10,490);c.clip();
    }
    c.drawImage(atlas,0,1440,960,480,0,0,960,480);
    // Light catches the gold on the downbeat, then dies away before the chant.
    const x=(t-5.03)*1120;
    c.globalCompositeOperation='overlay';
    const sweep=c.createLinearGradient(x-128,0,x+92,76);
    sweep.addColorStop(0,'#ffd57500');sweep.addColorStop(.53,'#fff1acbb');sweep.addColorStop(1,'#ffd57500');
    c.fillStyle=sweep;c.fillRect(0,0,960,480);
    c.globalCompositeOperation='source-over';
    c.globalAlpha=.82*Director.ease((t-6.38)/.4);
    c.fillStyle='#080e1d';c.fillRect(0,0,960,480);c.restore();
  }
  function glow(c,x,y,r,color,alpha){
    c.save();c.globalAlpha=alpha;
    const lamp=c.createRadialGradient(x,y,1,x,y,r);
    lamp.addColorStop(0,color);lamp.addColorStop(1,color+'00');
    c.fillStyle=lamp;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // A flock lifts off the fields to the west of the advance. At this
  // distance a bird occupies only two tapered brush marks against the sky.
  function birds(c,x,y,t){
    c.save();c.fillStyle='#30211bc7';
    for(const [i,dx] of [0,22,37,51,64].entries()){
      const beat=Math.sin(t*12-i*3.8),lift=beat*4;
      c.save();c.translate(x+dx,y+[0,-8,7,-5,2][i]+3*Math.sin(i+t*3));
      c.scale(1-i*.08,1-i*.08);c.beginPath();
      c.moveTo(-7,lift);c.quadraticCurveTo(-3,-2,0,0);c.quadraticCurveTo(3,-1,6,lift);
      c.quadraticCurveTo(3,.5,0,2);c.quadraticCurveTo(-3,0,-7,lift);c.fill();c.restore();
    }
    c.restore();
  }
  function drawComic(c,art,scene,shot) {
    const atlas=art.overture;
    const t=scene.local/60;
    const index=scene.index===0?0:scene.index===1?(t<2.13?1:2):scene.index+1;
    const progress=Director.ease(scene.local/shot.length);
    const wind=scene.t/60;
    function cel(x,y,w,h,dx,dy) {
      c.drawImage(atlas,1920+x,480+y,w,h,dx,dy,w,h);
    }
    function layer(x,y,w,h,dx,dy) {
      c.drawImage(atlas,x,960+y,w,h,dx,dy,w,h);
    }
    // Push into the kernels; follow the knot up to its owner; widen to the gate.
    // All camera axes share ONE optical scale. Each moving object has its own plane.
    const views=[
      [1.025,1.32,508,333], [1.32,1.085,545,148], [1.45,1.035,135,200],
      [1.155,1.04,330,378], [1.51,1.055,76,121]
    ];
    const [from,to,cx,cy]=views[index];
    const u=index===1?Director.ease(t/2.13):index===2?Director.ease((t-2.13)/(shot.length/60-2.13)):progress;
    const zoom=from+(to-from)*(index===4?Director.ease(t/3.92):u);
    c.save();
    // Start the last shot on refugees at the verge. Pan along the three mounts
    // before revealing the rider looking back at them. Keep the horizon level.
    const focusX=index===4?cx+645*Director.ease(t/3.42):
      index===2?cx+665*Director.ease((t-2.38)/1.89):index===3?cx+345*u:cx;
    c.translate(focusX,cy);c.scale(zoom,zoom);c.translate(-focusX,-cy);
    c.drawImage(atlas,index%3*960,Math.floor(index/3)*480,960,480,0,0,960,480);
    if(index===0) {
      const stops=[[483,373,.14],[519,353,.38],[551,372,.78]];
      stops.forEach(([x,y,contact],i)=>{
        const elapsed=t-contact;
        if(elapsed<-.14)return;
        const lift=elapsed<0?72*(1-((elapsed+.14)/.14)**2):
          elapsed<.14?6*Math.sin(Math.PI*elapsed/.14):0;
        cel(350+i*30,185,28,18,x-14,y-9-lift);
      });
      // Only chaff in the shaft of light above the bottom of the measure.
      glow(c,533,355,115,'#ffdc82',.10+.13*u);
      for(let i=0;i<19;i++){
        const h=(43*i+t*(16+i%7))%238;
        c.fillStyle='rgba(255,223,165,'+.64*Math.sin(h*Math.PI/238)+')';
        c.fillRect(704-.77*h+34*Math.sin(97*i+t),109+h,1.8,1.1);
      }
      if(t<.48){c.fillStyle='rgba(14,10,9,'+(1-Director.ease(t/.48))+')';c.fillRect(0,0,960,480);}
    } else if(index===1) {
      c.save();c.translate(232,126);
      c.rotate(.035*Math.sin(3.4*t)-.027*Math.sin(1.8*t));
      cel(0,180,246,128,-232,-108);c.restore();
    } else if(index===2) {
      // Vertical ribbons keep the flag fixed to its staff as a wave runs to the tip.
      for(let x=0;x<266;x+=4){
        const span=Math.min(4,266-x);
        const dy=(x/266)*(6*Math.sin(wind*3.8-x*.025)+2*Math.sin(wind*5-x*.012));
        layer(1920+x,0,span,110,178+x,dy);
      }
      const phase=(wind-6.75)/.75;
      const strike=Math.max(0,Math.cos(2*Math.PI*phase))**5;
      c.save();c.translate(104,322);c.rotate(-.10+.28*strike);
      layer(2190,0,58,71,-46,-62);c.restore();
      glow(c,375+95*u,202,158,'#ffd790',.17);
      birds(c,521-47*(t-2.13),80-28*u,wind);
    } else if(index===3) {
      // Foreground timber, poster and the reader stay registered with each other.
      layer(960,0,960,480,-8*u,1.5*(1-u));
    } else if(index===4) {
      const stride=wind*2*Math.PI/.75;
      // Whole horse and rider move together in the foreground. The bough passes
      // in the opposite direction while the refugees remain on the road behind.
      const pass=Director.ease(t/4.47);
      const dx=-12+24*pass,dy=-2.1*(1-Math.cos(stride));
      layer(0,0,700,433,260+dx,47+dy);
      for(let x=0;x<192;x+=4){
        const sag=3.8*Math.sin(Math.PI*x/192)*Math.sin(stride-.45);
        layer(2250+x,0,4,34,762+x+dx,303+dy+sag);
      }
      cel(0,0,730,178,-47*pass,-7*pass);
    }
    c.restore();
    if(index===4)imprint(c,atlas,t);
  }
  function comicCaption(c,drawText,scene) {
    const t=scene.t/60;
    const lines=Director.titleCaptions;
    let line='';
    for(const [at,text] of lines)if(t>=at)line=text;
    if(!line)return;
    // A single location inscription opens the sequence; the subsequent shots
    // share a subtitle track, including the voice that anticipates the gate.
    c.save();
    // Keep the farewell at the gate and the bowl visible above the lettering.
    const gate=scene.index===2;
    const shade=c.createLinearGradient(0,384,0,480);
    shade.addColorStop(0,'#140e0a00');shade.addColorStop(.72,'#110b07b8');shade.addColorStop(1,'#100a07ed');
    c.fillStyle=shade;c.fillRect(0,384,960,96);
    c.globalAlpha=Math.min(Director.ease((t-.2)/.17),1-Director.ease((t-20)/.25));
    c.shadowOffsetY=2;
    drawText(line,gate?40:480,451,25,'#fff1cf',gate?'left':'center');
    if(t<3.8){
      c.globalAlpha*=1-Director.ease((t-3.21)/.59);
      c.fillStyle='#b13f23';c.fillRect(39,31,4,25);
      drawText('汉 末　光 和 七 年',54,51,19,'#ffe0a0');
    }
    c.restore();
  }
  function caption(c,drawText,shot) {
    const shade=c.createLinearGradient(0,370,0,480);
    shade.addColorStop(0,'#170f0900');shade.addColorStop(.48,'#170e0bbe');shade.addColorStop(1,'#120c0af5');
    c.fillStyle=shade;c.fillRect(0,370,960,110);
    c.fillStyle='#bf482f';c.fillRect(37,404,4,18);
    drawText(shot.speaker,51,419,17,'#efbd70');
    drawText(shot.line,36,455,25,'#fff2d5');
  }
  function cast(c,art,key,x,y,scale=1,face=1) {
    const m=ChapterCast[key];
    if(!m)return;
    c.save();c.translate(x,y);c.scale(face*scale,scale);
    c.drawImage(art['chapter-cast'],...m.crop,-m.anchor[0],-m.anchor[1],m.width,m.height);c.restore();
  }
  function uniform(c,art,part,x,y,face) {
    const coat='coat-'+part.id+'-'+part.i;
    if(!ChapterCast[coat])return;
    const m=Poses.frames[part.id][part.i],ox=x+face*(part.x+m.origin[0]),oy=y+part.y+m.origin[1];
    cast(c,art,coat,ox,oy,1,face);
    c.save();c.translate(ox,oy);c.scale(face,1);c.translate(...m.face);
    c.rotate(Math.atan2(m.belt[1]-m.face[1],m.belt[0]-m.face[0])-Math.PI/2);
    cast(c,art,'yellow-wrap',0,0,Math.max(.77,Math.min(1.14,(m.skull||21)/22)));
    c.restore();
  }
  function backdrop(c,art,row) {
    const image=art['camp-ground'],h=image.height/2;
    c.drawImage(image,0,row*h,image.width,h,0,0,960,480);
  }
  function camp(c,art,t) {
    const s=1.005+.025*Director.ease(t/180);
    c.save();c.translate(480,268);c.scale(s,s);c.translate(-480,-268);
    backdrop(c,art,0);
    glow(c,642,74,94,'#fce6bc',.18);
    for(const x of [343,384,561,611,674]){
      const flame=.5+.26*Math.sin(t*.27+x)+.17*Math.cos(t*.69+x);
      glow(c,x,169,17+14*flame,'#ff9030',.48*flame);
      glow(c,x,168-flame*3,7,'#fff49e',flame);
    }
    cast(c,art,t<92?'master-rest':'master-awake',480,348,1.06);
    glow(c,325,339,62,'#ffa449',.21+.06*Math.sin(t*.19));
    c.lineWidth=2;
    for(let i=0;i<3;i++){
      c.strokeStyle='rgba(226,213,176,'+(.18-i*.039)+')';c.beginPath();
      for(let k=0;k<=32;k++){const y=344-k*3,x=339+i*4+Math.sin(k*.11+t*.014+i)*k*.25;c.lineTo(x,y);}
      c.stroke();
    }
    c.restore();
    if(t<23){c.fillStyle='rgba(8,14,29,'+(.82*(1-Director.ease(t/23)))+')';c.fillRect(0,0,960,480);}
  }
  return {drawComic,comicCaption,caption,cast,camp,backdrop,uniform,glow,birds};
})();
