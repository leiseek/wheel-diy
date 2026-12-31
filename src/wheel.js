/*
 * Refitial 2D material renderer. All paths are in the 1254 px studio plate's space.
 * Only build a surface on first use. Color changes reuse its lighting and depth maps.
 */
function createWheel(canvas, photo, samples, m) {
  'use strict';
  const N = 1254;
  const context = canvas.getContext('2d');
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = N;
  const ctx = buffer.getContext('2d', {willReadFrequently:true});
  const {abs, sqrt, max, min, sin, cos, floor, round, atan2, asin, PI} = Math;
  const clamp = (v, low=0, high=1) => max(low, min(high, v));
  const exp2 = t => Math.exp(-t*t);
  const smooth = t => (t=clamp(t), t*t*(3-2*t));
  const mix = (a,b,f) => a + (b-a)*f;
  const rgb = color => {
    ctx.fillStyle = '#111111';
    ctx.fillStyle = color;
    const n = parseInt(ctx.fillStyle.slice(1,7),16);
    return [n>>16, (n>>8)&255, n&255];
  };
  function readPlate(image, w=N) {
    ctx.clearRect(0,0,N,N);
    ctx.drawImage(image,0,0,w,w);
    return ctx.getImageData(0,0,w,w).data;
  }
  const pixels = readPlate(photo);
  const atlas = readPlate(samples);
  ctx.imageSmoothingQuality='high';
  const light = readPlate(photo,209);
  const frame = ctx.createImageData(N,N);
  const out = frame.data;

  // Only the surface grain is used from the macro photos. Remove the broad
  // studio light and mirror the samples at the edges to avoid hard tile seams.
  function mirror(u,n) { return n - abs(abs(floor(u))%(2*n)-n); }
  function micro(s,t,leather) {
    const x=mirror(s,592)+16, y=mirror(t,380)+(leather?436:17);
    const i=(x+N*y)*4;
    const local = (atlas[i-20]+atlas[i+20]+atlas[i-N*20]+atlas[i+N*20])*.25;
    return (atlas[i]-local) / (18+local*.6);
  }
  function random(x,y) {
    let h = Math.imul(x,0x1f123bb5) ^ Math.imul(y,0x53a3d35f);
    h = Math.imul(h^(h>>>16),0x45d9f3b);
    return ((h^(h>>>16)) & 65535)/65535-.5;
  }
  function noise(x,y) {
    const i=floor(x), j=floor(y), a=smooth(x-i), b=smooth(y-j);
    return mix(mix(random(i,j),random(i+1,j),a),mix(random(i,j+1),random(i+1,j+1),a),b);
  }
  function studio(x,y) {
    // Bilinear sampling prevents the low-frequency illumination from bleeding
    // pixel-sized steps through pale dyes and specular peaks.
    const u=clamp((x-2.5)/6,0,207.99), v=(y-2.5)/6;
    const k=(floor(v)*209+floor(u))*4, t=u%1;
    return mix(mix(light[k],light[k+4],t),mix(light[k+836],light[k+840],t),v%1);
  }
  function calibratedMask() {
    ctx.clearRect(0,0,N,N);
    ctx.fillStyle = '#fff';
    ctx.fill(new Path2D(m.grip));
    ctx.save();ctx.translate(m.axis,0);ctx.scale(-1,1);
    ctx.fill(new Path2D(m.rightGrip||m.grip));ctx.restore();
    return ctx.getImageData(0,0,N,N).data;
  }
  const gripMask = m.photoMask || calibratedMask();
  const land = i => gripMask[i+3]>127 && pixels[i+3]>127;
  function canPunch(x,y) {
    const i=(round(y)*N+round(x))*4;
    return land(i-32) && land(i+32) && land(i-N*32) && land(i+N*32);
  }
  const grips = new Map();
  // Unwrap the side grips around the wheel and across the rounded cross-section.
  // The local profile widens at the thumb rests and narrows behind each switch.
  function makeGrip(material) {
    const suede = material === 'alcantara', perf = material === 'perf-leather';
    const size = 2*350*1050, offsets = new Uint32Array(size);
    const diffuse = new Float32Array(size), specular = new Float32Array(size);
    let count=0;
    for(let y=180;y<1190;y++) {
      const dy=y-625;
      const span=136+28*exp2((y-380)/80)+22*exp2((y-569)/77);
      for(let side=0;side<2;side++) for(let d=0;d<350;d++) {
        const x=side?1253-d:d;
        const i=(x+y*N)*4;
        if(!pixels[i+3] || !gripMask[i+3]) continue;
        const r=sqrt((624-d)**2+dy*dy);
        const angle=atan2(dy,624-d);
        const across=m.shape==='square'||m.squarePhoto ? (d-10-101*exp2((abs(dy)-345)/98))/85-1 : (617-r)*2/span-1;
        const q=clamp(across,-1,1);
        const u=angle*556, v=(asin(q*.982)+2*(across-q))*span*.5;
        const ambient=studio(x,y);
        const base=clamp(ambient/48,.28,1.32);
        const front=sqrt(1-q*q);
        const sideLight = exp2((q+.33+.15*sin(angle*4))/.4);
        const rough = clamp(pixels[i]-ambient,-20,22);
        let a, b;
        if(suede) {
          // Short fiber contrast, direction changes and soft grazing light.
          const nap=micro(u*1.65,v*1.8,false);
          const patches=noise(u/28,v/16)*.16+noise(u/7,v/5)*.12;
          a=.15+base*.46+front*.24+patches+nap*.17+rough*.004;
          b=base*(21+sideLight*7+nap*16+patches*46)+rough*.61+4;
        } else {
          const grain=micro(v*2+u*.28,u*2,true);
          const shine=exp2((q+.41+.10*sin(angle*5))/.275);
          const band=exp2((q+.50-.15*sin(angle*4))/.09);
          const luster=(36*shine+13*sideLight+10*band)*(1+grain*.6);
          a=.06+base*.33+front*.48+grain*.083;
          b=base*(9+luster+grain*11)+random(x,y)*3;
          if(perf && abs(q)<.94) {
            // Hexagonal punch layout in curved surface coordinates. The inner
            // wall catches the key light on the opposite side to the top bevel.
            const col=round(v/12.9), dv=v-col*12.9;
            const s=u+(col&1)*7.45, du=s-round(s/14.9)*14.9;
            const radius=sqrt(du*du+dv*dv);
            const holeX=x+(side?1:-1)*(du*dy+dv*front*(624-d))/r;
            const holeY=y-(du*(624-d)-dv*front*dy)/r;
            if(radius<5.6 && canPunch(holeX,holeY)) {
              const lit=clamp((du*.87+dv*(side?-.50:.50))/3.3,-1,1);
              const wall=smooth((radius-1.80)/1.28);
              const bevel=exp2((radius-3.16)/.81);
              const cavity=clamp(.034+.042*lit+.51*wall);
              a*=mix(cavity,1,smooth((radius-2.35)/1.85));
              b=b*wall+(1-wall)*(1.8+lit*1.6)+bevel*(6+38*lit)*base;
            }
          }
        }
        if(y<420 || y>940) {
          // Narrow contact shadow where the upholstery folds under the trim.
          const border=!land(i+12)||!land(i-12)||!land(i-12*N)||!land(i+12*N);
          if(border) {a*=.61;b*=.61;}
        }
        offsets[count]=i;
        diffuse[count]=a*(.75+.27*base);
        specular[count++]=b;
      }
    }
    return {offsets, diffuse, specular, count};
  }
  const rollOff = n => n<=210 ? n : 255-45/(1+(n-210)/45);
  function drawGrip(style,color) {
    if(!grips.has(style)) grips.set(style,makeGrip(style));
    const {offsets,diffuse,specular,count}=grips.get(style);
    const dye=rgb(color).map(c=>c*.88);
    for(let k=0;k<count;k++) {
      const i=offsets[k], spec=specular[k], a=diffuse[k], alpha=gripMask[i+3]/255;
      out[i]=mix(pixels[i],rollOff(dye[0]*a+spec*.975),alpha);
      out[i+1]=mix(pixels[i+1],rollOff(dye[1]*a+spec),alpha);
      out[i+2]=mix(pixels[i+2],rollOff(dye[2]*a+spec*1.06),alpha);
    }
  }

  // A satin coat scatters the strip lights. Model an interlaced 2-over-2
  // twill, with separate filament highlights, across the two curved arcs.
  let satin;
  function makeSatin() {
    satin = new Uint8ClampedArray(N*N);
    ctx.clearRect(0,0,N,N);
    ctx.fillStyle='#fff';
    ctx.fill(new Path2D(m.lower));
    ctx.fillRect(0,0,N,417);
    if(m.display) {
      // The lens and LEDs sit above the weave and must survive a finish change.
      ctx.globalCompositeOperation='destination-out';
      ctx.fill(new Path2D('M182 0 H1070 V234 Q1045 280 998 245 C786 62 458 62 250 245 Q192 281 182 234Z'));
      ctx.globalCompositeOperation='source-over';
    }
    const carbon=ctx.getImageData(0,0,N,N).data;
    for(let y=0;y<N;y++) {
      if(y>=417 && y<900) continue;
      const top=y<417, sign=top?-1:1;
      for(let x=0;x<N;x++){
        const n=y*N+x,i=n*4;
        if(!pixels[i+3] || gripMask[i+3] || !carbon[i+3]) continue;
        const ax=x-624, ay=(y-625)*sign;
        const theta=atan2(ax,ay);
        const d=sqrt(ax*ax+ay*ay);
        const q=clamp((d-552)/74,-1,1);
        const u=top?theta*(553+q*12):ax;
        const v=top?asin(q*.964)*68*sign:y-1210+.00029*ax*ax;
        const warp=(u*.995-v*.095)/8.7, weft=(v*.995+u*.095)/8.7;
        const w=floor(warp),f=floor(weft);
        const vertical=((w+f)&3)<2;
        const across=vertical?warp-w:weft-f;
        const along=vertical?weft:warp;
        const thread=sin(across*PI);
        const glint=sin(across*28+.24*sin(along*4))*.12+random(x,y)*.17;
        const lift=.72+.28*abs(sin((along+(vertical?w:f)+.5)*PI*.5));
        const weave=(vertical?39:11)*(.52+.48*thread+glint)*lift;
        const broad=exp2((q-(top?.40:-.39))/.54);
        const exposure=clamp(.5+sqrt(1-q*q)*.51+.1*cos(theta*3.7)+.09*sin(theta*6));
        const soft = 12+weave+broad*(top?23:14)+random(x,y)*3;
        const base = pixels[i], unlit = base>106?0:.27;
        satin[n]=mix(soft*(top?exposure:(.55+.45*exp2((y-1149)/126))),base,unlit);
      }
    }
  }
  function drawCarbon() {
    if(!satin) makeSatin();
    for(let n=0;n<satin.length;n++){
      const c=satin[n],i=n*4;
      if(c) {out[i]=c*.97;out[i+1]=c;out[i+2]=c*1.05;}
    }
  }
  function drawStripe(color,gloss) {
    const dye=rgb(color);
    const [cx,start,end]=m.stripe;
    for(let y=start-4;y<end+4;y++) for(let x=cx-41;x<cx+42;x++) {
      const i=(y*N+x)*4;
      if(!pixels[i+3]) continue;
      const q=clamp((y-start)*2/(end-start)-1,-1,1);
      const edge=23-q*2-abs(x-cx);
      if(edge<-3) continue;
      const light=(.53+sqrt(1-q*q)*.49-.10*q)*(1-.4*exp2((q-.95)*9));
      const refl=gloss?clamp((pixels[i]-109)/134)*.91:exp2((q+.36)*1.86)*.13;
      for(let c=0;c<3;c++) {
        const val=light*dye[c]+6+random(x,y)*4+9*exp2((q+.56)*4);
        const coat=mix(val,246,refl);
        out[i+c]=mix(out[i+c]*(1-.64*exp2(edge/1.93)),coat,smooth(edge+1));
      }
    }
  }

  // Thread is drawn at uniform distances along the actual inner lip. The two
  // alternating passes have an inset, a dyed core and a narrow filament glint.
  // Define the two inner seams on the left in model coordinates and mirror
  // around the measured centerline. This leaves switch groups untouched.
  function stitchPath(d,side) {
    const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
    guide.setAttribute('d',d);
    const len=guide.getTotalLength(), count=round(len/11);
    const path=new Path2D();
    for(let k=0;k<count;k++) {
      const pos=k*len/count;
      const a=guide.getPointAtLength(pos),b=guide.getPointAtLength(pos+len/count*.74);
      const lenAB=Math.hypot(b.x-a.x,b.y-a.y);
      const nx=(a.y-b.y)*side/lenAB,ny=(b.x-a.x)*side/lenAB;
      {
        path.moveTo(a.x+nx*1.7,a.y+ny*1.7);
        path.quadraticCurveTo((a.x+b.x)/2+nx*6,(a.y+b.y)/2+ny*6,b.x+nx*9,b.y+ny*9);
        path.moveTo(a.x+nx*9,a.y+ny*9);
        path.lineTo(b.x+nx*9,b.y+ny*9);
      }
    }
    return {path,guide:new Path2D(d)};
  }
  const threads=m.seams.map(d=>stitchPath(d,1));
  function sew({path,guide},color) {
    ctx.save();
    ctx.lineCap='round';
    ctx.strokeStyle='rgba(0,0,0,.56)';
    ctx.lineWidth=2.7;
    ctx.stroke(guide);
    ctx.lineWidth=5;
    ctx.stroke(path);
    const thread=ctx.createLinearGradient(0,295,0,985);
    const tint=rgb(color);
    for(const [stop,brightness] of [[0,.67],[.13,.97],[.33,.71],[.5,.56],[.8,.91],[1,.76]]){
      thread.addColorStop(stop,'rgb('+tint.map(c=>round(c*brightness)).join(',')+')');
    }
    ctx.strokeStyle=thread;
    ctx.lineWidth=3;
    ctx.stroke(path);
    ctx.strokeStyle='rgba(255,245,230,.32)';
    ctx.lineWidth=.76;
    ctx.translate(-.47,-.7);
    ctx.stroke(path);
    ctx.restore();
  }
  // Remap the lower arc with a smooth transition at the lower spoke. Only
  // alternate shapes are reprojected. The catalog silhouette stays unwarped.
  let map;
  function reshape() {
    if(!map) {
      map=[];
      for(let x=0;x<N;x++){
        let last=N-1;
        while(last>875 && pixels[(last*N+x)*4+3]<132) last--;
        if(last<=875) continue;
        const dx=x-625;
        const delta=last-1152;
        const flatten=(delta+sqrt(delta*delta+37*37))*.5;
        const target=m.shape==='flat' ? 628+sqrt(max(0,611**2-dx*dx)) : last-flatten;
        const move=clamp(last-target,-88,90)*smooth((last-875)/177);
        map.push({x,move,end:last-move});
      }
    }
    const start=804;
    const part=ctx.getImageData(0,start,N,N-start), source=part.data;
    const result=ctx.createImageData(N,N-start);
    result.data.set(source);
    for(const {x,move,end} of map) {
      for(let y=start;y<N;y++) {
        const sy=(y-start)+move*smooth((y-start)/(end-start));
        const u=floor(sy), n=(u*N+x)*4, dest=((y-start)*N+x)*4;
        for(let c=0;c<4;c++) result.data[dest+c]=mix(source[n+c]||0,source[n+N*4+c]||0,sy-u);
      }
    }
    ctx.putImageData(result,0,start);
  }
  const drawSwitches=createSwitches(m);
  let lastStyle='';
  return function draw(st,pad) {
    const key=JSON.stringify(st);
    if(key===lastStyle) return;
    out.set(pixels);
    drawGrip(st.material,st.grip);
    if (m.photoMask) {
      // Keep the customer's exact spokes, buttons, hub and display.
      context.putImageData(frame,0,0);
      lastStyle=key;
      return;
    }
    if(m.carbon && st.finish==='matte') drawCarbon();
    if(st.stripe && m.stripe) drawStripe(st.stripe,m.carbon && st.finish!=='matte');
    ctx.putImageData(frame,0,0);
    drawSwitches?.(ctx);
    const [cx,cy,w,h]=m.pad;
    if(m.form){
      const scale=Math.max(w,h)/586;
      ctx.drawImage(pad,cx-627*scale,cy-627*scale,N*scale,N*scale);
    } else {
      ctx.drawImage(pad,cx-w*1.05,cy-h*1.069,w*2.105,h*2.096);
    }
    threads.forEach(thread=>sew(thread,st.stitch));
    ctx.save();ctx.translate(m.axis,0);ctx.scale(-1,1);
    threads.forEach(thread=>sew(thread,st.stitch));
    ctx.restore();
    if(st.shape!==m.shape && m.shape!=='square') reshape();
    context.clearRect(0,0,N,N);
    context.drawImage(buffer,0,0);
    lastStyle=key;
  };
}
