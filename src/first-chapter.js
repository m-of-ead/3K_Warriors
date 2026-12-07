// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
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
      [1.035,1.19,500,354], [1.23,1.10,525,147], [1.29,1.026,765,155],
      [1.23,1.032,330,392], [1.47,1.07,75,218]
    ];
    const [from,to,cx,cy]=views[index];
    const u=index===1?Director.ease(t/2.13):index===2?Director.ease((t-2.13)/(shot.length/60-2.13)):progress;
    const zoom=from+(to-from)*u;
    c.save();
    // Start the last shot on refugees at the verge. Pan along the three mounts
    // before revealing the rider looking back at them. Keep the horizon level.
    const focusX=index===4?cx+625*Director.ease(t/4.35):cx;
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
      if(t<.13){c.fillStyle='rgba(22,14,10,'+(1-t/.13)+')';c.fillRect(0,0,960,480);}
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
    } else if(index===3) {
      // Foreground timber, poster and the reader stay registered with each other.
      layer(960,0,960,480,-5.5*(1-u),1.5*(1-u));
    } else if(index===4) {
      const stride=wind*2*Math.PI/.75;
      // Whole horse and rider move together in the foreground. The bough passes
      // in the opposite direction while the refugees remain on the road behind.
      const dx=-5+15*u,dy=-2.1*(1-Math.cos(stride));
      layer(0,0,700,433,260+dx,47+dy);
      for(let x=0;x<192;x+=4){
        const sag=3.8*Math.sin(Math.PI*x/192)*Math.sin(stride-.45);
        layer(2250+x,0,4,34,762+x+dx,303+dy+sag);
      }
      cel(0,0,730,178,-18*u,-3*u);
    }
    c.restore();
  }
  function comicCaption(c,drawText,scene) {
    const t=scene.t/60;
    const lines=Director.titleCaptions;
    let line='';
    for(const [at,text] of lines)if(t>=at)line=text;
    if(!line)return;
    // A single location inscription opens the sequence; the subsequent shots
    // share a subtitle track, including the voice that anticipates the gate.
    const width=Math.min(554,line.length*25+76);
    const shade=c.createLinearGradient(0,0,width,0);
    shade.addColorStop(0,'#21170deb');shade.addColorStop(.84,'#21170de6');shade.addColorStop(1,'#21170d00');
    c.fillStyle=shade;c.fillRect(0,409,width,53);
    drawText(line,24,444,24,'#fff2d5');
    if(t<3.8){c.fillStyle='#22180ed9';c.fillRect(26,24,182,34);drawText('光和七年　·　汉末',39,47,16,'#eed19d');}
  }
  function caption(c,drawText,shot) {
    const shade=c.createLinearGradient(0,370,0,480);
    shade.addColorStop(0,'#170f0900');shade.addColorStop(.48,'#170e0bbe');shade.addColorStop(1,'#120c0af5');
    c.fillStyle=shade;c.fillRect(0,370,960,110);
    drawText(shot.speaker,39,421,15,'#efbd70');
    drawText(shot.line,38,456,25,'#fff2d5');
  }
  function stamp(c,drawText,id,title){
    c.fillStyle='#211712d9';c.fillRect(26,23,200,35);
    c.fillStyle='#9d3c26';c.fillRect(26,23,4,35);
    drawText(title,40,47,17,'#f1dcab');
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
    cast(c,art,t<92?'master-rest':'master-awake',480,348,1.06);
    c.lineWidth=2;
    for(let i=0;i<3;i++){
      c.strokeStyle='rgba(226,213,176,'+(.18-i*.039)+')';c.beginPath();
      for(let k=0;k<=32;k++){const y=344-k*3,x=339+i*4+Math.sin(k*.11+t*.014+i)*k*.25;c.lineTo(x,y);}
      c.stroke();
    }
    c.restore();
  }
  return {drawComic,comicCaption,caption,stamp,cast,camp,backdrop,uniform};
})();
