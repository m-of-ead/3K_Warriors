// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
  function drawComic(c,art,scene,shot) {
    const index=scene.index,u=scene.local/shot.length;
    const atlas=art['overture'],w=atlas.width/2,h=atlas.height/2;
    function plate(i,t) {
      const ox=(i%2)*w,oy=Math.floor(i/2)*h;
      // Dolly the entire painted frame as a rigid plane. Faces and straight
      // architecture share the same scale, even during a transition.
      const shots=[
        [1.035,1.095,.67,.42], [1.075,1.025,.34,.45],
        [1.085,1.085,.31+.40*t,.46], [1.075,1.025,.48,.42]
      ];
      const [from,to,fx,fy]=shots[i],zoom=from+(to-from)*Director.ease(t);
      const scale=960/w*zoom,width=w*scale,height=h*scale;
      c.drawImage(atlas,ox,oy,w,h,(960-width)*fx,(480-height)*fy,width,height);
    }
    plate(index,u);
    if(index&&scene.local<17) {
      const edge=960*Director.ease(scene.local/17);
      c.save();c.beginPath();c.moveTo(edge+45,0);c.lineTo(960,0);c.lineTo(960,480);
      c.lineTo(edge-45,480);c.closePath();c.clip();plate(index-1,1);c.restore();
      c.strokeStyle='#281914';c.lineWidth=5;c.beginPath();c.moveTo(edge+45,0);c.lineTo(edge-45,480);c.stroke();
    }
    // Low dust over the road. Screen-space particles sit in front of the ink.
    c.fillStyle=index===2?'#29221b':'#ebc996';
    for(let j=0;j<17;j++){
      const x=(j*137+scene.t*(.16+j%3*.13))%1030-30;
      c.globalAlpha=.14+(j%3)*.03;c.beginPath();c.ellipse(x,340+(j*51)%105+4*Math.sin((scene.t+j)/26),3+j%3,1,0,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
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
