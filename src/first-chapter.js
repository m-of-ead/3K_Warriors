// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
  function drawComic(c,art,scene,shot) {
    const atlas=art.overture;
    const t=scene.local/60;
    const index=scene.index===0?0:scene.index===1?(t<2.13?1:2):scene.index+1;
    function cel(x,y,w,h,dx,dy) {
      c.drawImage(atlas,1920+x,480+y,w,h,dx,dy,w,h);
    }
    c.drawImage(atlas,index%3*960,Math.floor(index/3)*480,960,480,0,0,960,480);
    if(index===0) {
      const stops=[[483,373,.14],[519,353,.31],[551,372,.57]];
      stops.forEach(([x,y,contact],i)=>{
        const elapsed=t-contact;
        if(elapsed<-.13)return;
        const lift=elapsed<0?65*(1-((elapsed+.13)/.13)**2):
          elapsed<.11?4*Math.sin(Math.PI*elapsed/.11):0;
        cel(350+i*30,185,28,18,x-14,y-9-lift);
      });
      if(t<.11){c.fillStyle='rgba(22,14,10,'+(1-t/.11)+')';c.fillRect(0,0,960,480);}
    } else if(index===1) {
      c.save();c.translate(232,126);c.rotate(.013*Math.sin(2.5*t));
      cel(0,180,246,128,-232,-108);c.restore();
    } else if(index===4) {
      const progress=Director.ease(scene.local/shot.length);
      cel(0,0,730,178,-7*progress,-2*progress);
    }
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
  return {drawComic,caption,stamp,cast,camp,backdrop,uniform};
})();
