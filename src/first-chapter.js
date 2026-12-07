// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
  function drawComic(c,art,scene,shot) {
    const index=scene.index,u=scene.local/shot.length;
    const atlas=art['overture'],w=atlas.width/2,h=atlas.height/2;
    function plate(i,t) {
      const ox=(i%2)*w,oy=Math.floor(i/2)*h;
      // Every row stays registered vertically. Near ground travels farther
      // than the skyline, with continuous interpolation at the horizon.
      const zoom=1.055+(.026*(i%2?1-t:t));
      const height=480*zoom,cy=(480-height)*.45;
      for(let y=0;y<h;y+=8) {
        const band=Math.min(8,h-y),depth=y/h;
        const cx=(960-960*zoom)*.5+(i%2?-1:1)*(t-.5)*(7+22*depth*depth);
        c.drawImage(atlas,ox,oy+y,w,band,cx,cy+y/h*height,960*zoom,band/h*height+.65);
      }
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
  function camp(c,art,t) {
    const s=1.005+.025*Director.ease(t/180);
    c.save();c.translate(480,268);c.scale(s,s);c.translate(-480,-268);
    c.drawImage(art['camp-ground'],0,0,960,480);
    cast(c,art,'votary-low',211,335,.90);
    cast(c,art,'votary-high',767,334,.92,-1);
    cast(c,art,t<92?'master-rest':'master-awake',480,357,1.10);
    c.lineWidth=2;
    for(let i=0;i<3;i++){
      c.strokeStyle='rgba(226,213,176,'+(.18-i*.039)+')';c.beginPath();
      for(let k=0;k<=32;k++){const y=352-k*3,x=357+i*4+Math.sin(k*.11+t*.014+i)*k*.25;c.lineTo(x,y);}
      c.stroke();
    }
    c.restore();
  }
  return {drawComic,caption,stamp,cast,camp};
})();
