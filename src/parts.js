/* The cover is a separate material study, including for products without
   a photo of the OEM hub. There is no universal button or spoke layer. */
function createCover(canvas, leather, suede) {
  const ctx=canvas.getContext('2d');
  const mark=new Path2D("M28 2H98C116 2 121 11 114 27L107 42Q102 54 84 55L103 86H70L42 39H77Q81 39 83 34L86 27Q88 22 81 22H19Z M15 32H37L50 54H32L18 86H-9Z");
  function emblem(){
    ctx.save();
    ctx.translate(493,535);ctx.scale(2.47,2.47);
    ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=8;ctx.shadowOffsetY=9;
    ctx.fillStyle='#16171a';ctx.fill(mark);
    ctx.shadowColor='transparent';
    ctx.translate(0,-1.3);
    const metal=ctx.createLinearGradient(14,0,28,90);
    [[0,'#a3a4a6'],[.13,'#fcfcfc'],[.42,'#c9cdd2'],[.49,'#9ea1a4'],[.5,'#f3f4f6'],[.9,'#9ea2a6'],[1,'#777a82']].forEach(([s,c])=>metal.addColorStop(s,c));
    ctx.fillStyle=metal;ctx.fill(mark);
    ctx.strokeStyle='rgba(255,255,255,.74)';ctx.lineWidth=1.1;ctx.stroke(mark);
    ctx.restore();
  }
  let saved='';
  return function(st,m) {
    const key=m.id+st.cover+st.logo+st.stitch;
    if(key===saved) return;
    const hide=st.cover==='cover-alcantara'?suede:leather;
    ctx.clearRect(0,0,1254,1254);
    if(m.form) {
      // Cover shape and inset seam follow the trapezoidal pad on this model.
      const [x,y,w,h]=m.pad, k=586/Math.max(w,h);
      const path=new Path2D(m.form);
      ctx.save();
      ctx.translate(627,627);ctx.scale(k,k);ctx.translate(-x,-y);
      ctx.clip(path);
      ctx.drawImage(hide,210,312,834,618,x-w,y-h,w*2,h*2);
      ctx.lineWidth=19;ctx.strokeStyle='rgba(0,0,0,.38)';ctx.stroke(path);
      ctx.translate(x,y);ctx.scale(.93,.93);ctx.translate(-x,-y);
      ctx.strokeStyle='#0008';ctx.lineWidth=3.2;ctx.stroke(path);
      ctx.strokeStyle=st.stitch;ctx.lineWidth=2.1;ctx.setLineDash([7,5]);ctx.stroke(path);
      ctx.restore();
    } else {
    ctx.drawImage(hide,0,0,1254,1254);
    // The perimeter thread sits down inside the dark seam on the material.
    const count=110, step=Math.PI*2/count;
    ctx.save();
    ctx.lineCap='round';
    for(let n=0;n<count;n++){
      const t=n*step;
      ctx.save();ctx.translate(625+549*Math.cos(t),640+557*Math.sin(t));ctx.rotate(t);
      ctx.beginPath();ctx.moveTo(1,-10);ctx.quadraticCurveTo(-2,0,-1,10);
      ctx.lineWidth=8;ctx.strokeStyle='rgba(2,2,3,.78)';ctx.stroke();
      ctx.lineWidth=5.6;ctx.strokeStyle=st.stitch;ctx.globalAlpha=.79-.17*Math.sin(t+.75);ctx.stroke();
      ctx.translate(-1,0);ctx.lineWidth=1.6;ctx.strokeStyle='rgba(250,241,221,.31)';ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    }
    if(st.logo) emblem();
    canvas.setAttribute('aria-label',(hide===leather?'Nappa leather':'Alcantara')+' cover, '+(st.logo?'with':'without')+' emblem');
    saved=key;
  };
}

