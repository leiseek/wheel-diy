/*
 * Refitial 2D material renderer.
 * All paths and lengths are in the 1254 px studio plate's space. Materials are
 * shaded in linear light at twice that size, so zoomed views stay sharp.
 * The plate supplies the silhouette, trim and the broad light on the grips.
 * Every surface is built on first use. A color change only re-tints it.
 */
function createWheel(canvas, photo, samples, m) {
  'use strict';
  const N = 1254, S = 2, W = N*S;
  const {abs, sqrt, max, min, sin, cos, floor, round, atan2, asin, acos, exp, PI} = Math;
  const clamp = (v, low=0, high=1) => v<low ? low : v>high ? high : v;
  const mix = (a,b,f) => a + (b-a)*f;
  const step = (a,b,v) => { v=clamp((v-a)/(b-a)); return v*v*(3-2*v); };
  const bell = t => exp(-t*t);
  function sheet(w,h=w,read=false) {
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:read});
    g.imageSmoothingQuality='high';
    return g;
  }
  const show = canvas.getContext('2d');
  const work = sheet(N,N,true);
  function rgb(color) {
    work.fillStyle='#111111';work.fillStyle=color;
    const n=parseInt(work.fillStyle.slice(1,7),16);
    return [n>>16,(n>>8)&255,n&255];
  }
  function read(image,w=N) {
    work.clearRect(0,0,N,N);
    work.drawImage(image,0,0,w,w);
    return work.getImageData(0,0,w,w).data;
  }

  // Linear light in, display values out. Highlights bend over instead of clipping.
  const LEVELS=4095, RANGE=1.6;
  const tone=new Uint8ClampedArray(LEVELS+1);
  for(let i=0;i<=LEVELS;i++) {
    let v=i/LEVELS*RANGE;
    if(v>.62) v=.62+.38*(1-exp(-(v-.62)/.38));
    tone[i]=255*(v<=.0031308 ? v*12.92 : 1.055*v**(1/2.4)-.055);
  }
  const TONE=LEVELS/RANGE;
  const expose = v => tone[v<=0 ? 0 : v>=RANGE ? LEVELS : v*TONE|0];
  const linear = v => (v/=255)<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4;

  // Fixed dice in -.5 to .5, so every visit draws the same wheel.
  const dice=new Float32Array(65536);
  for(let i=0,h=0x2f6e2b1;i<65536;i++) {
    h^=h<<13;h^=h>>>17;h^=h<<5;
    dice[i]=(h>>>16)/65535-.5;
  }
  const random=(x,y)=>dice[x*197+y*7919&65535];
  // Repeating soft noise. Brushed patches, wrinkles and lacquer all read it.
  let cloud;
  function makeCloud() {
    cloud=new Float32Array(65536);
    [[8,.5],[16,.3],[32,.16],[64,.1]].forEach(([cells,gain],k)=>{
      for(let y=0;y<256;y++) for(let x=0;x<256;x++) {
        const a=x*cells/256,b=y*cells/256,i=a|0,j=b|0,n=(i+1)%cells,q=(j+1)%cells,f=step(0,1,a-i),g=step(0,1,b-j);
        cloud[y<<8|x]+=2*gain*mix(mix(random(i+k*97,j),random(n+k*97,j),f),mix(random(i+k*97,q),random(n+k*97,q),f),g);
      }
    });
  }
  function drift(x,y) {
    x+=65536;y+=65536;                                     // whole tiles, so |0 rounds down
    const i=x|0,j=y|0,a=x-i,b=y-j,r=(j&255)<<8,s=(j+1&255)<<8,l=i&255,n=i+1&255;
    const p=cloud[r|l],q=cloud[s|l],t=p+(cloud[r|n]-p)*a;
    return t+(q+(cloud[s|n]-q)*a-t)*b;
  }
  // Fine grain from the macro photos, without their studio light. The edges of
  // each crop are blended over each other, so the tile repeats without a seam.
  const grains=new Map();
  function grain(name) {
    if(grains.has(name)) return grains.get(name);
    const [left,top]=name==='suede'?[22,26]:[22,446];
    const w=576,h=320,atlas=read(samples), sum=new Float64Array((w+1)*(h+1)), sq=new Float64Array(sum.length);
    const px=(x,y)=>atlas[(left+x+(top+y)*N)*4+1];
    for(let y=0;y<h;y++) for(let x=0,a=0,b=0;x<w;x++) {
      const v=px(x,y);a+=v;b+=v*v;
      const i=(y+1)*(w+1)+x+1;
      sum[i]=sum[i-w-1]+a;sq[i]=sq[i-w-1]+b;
    }
    const flat=new Float32Array(w*h), R=9;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const a=max(0,x-R),b=min(w,x+R+1),c=max(0,y-R)*(w+1),d=min(h,y+R+1)*(w+1),n=(b-a)*(d-c)/(w+1);
      const mean=(sum[d+b]-sum[d+a]-sum[c+b]+sum[c+a])/n;
      const dev=sqrt(max(0,(sq[d+b]-sq[d+a]-sq[c+b]+sq[c+a])/n-mean*mean));
      flat[y*w+x]=clamp((px(x,y)-mean)/(dev+1.5),-2.4,2.6);
    }
    const tile=new Float32Array(512*256);
    for(let y=0;y<256;y++) for(let x=0;x<512;x++) {
      const f=x<64?x/64:1,g=y<64?y/64:1,p=sqrt(1-f),q=sqrt(1-g);
      let v=flat[y*w+x]*sqrt(f*g);
      if(f<1) v+=flat[y*w+x+512]*p*sqrt(g);
      if(g<1) v+=flat[(y+256)*w+x]*q*sqrt(f);
      if(f<1&&g<1) v+=flat[(y+256)*w+x+512]*p*q;
      tile[y<<9|x]=v;
    }
    grains.set(name,tile);
    return tile;
  }
  function pick(tile,x,y) {
    x+=65536;y+=65536;
    const i=x|0,j=y|0,a=x-i,b=y-j,r=(j&255)<<9,s=(j+1&255)<<9,l=i&511,n=i+1&511;
    const p=tile[r|l],q=tile[s|l],t=p+(tile[r|n]-p)*a;
    return t+(q+(tile[s|n]-q)*a-t)*b;
  }

  /* ---- Shape ---------------------------------------------------------- */
  const pixels=read(photo);
  const axis=m.axis||N;
  const solid=(x,y)=>x>=0&&y>=0&&x<N&&y<N?pixels[(floor(y)*N+floor(x))*4+3]:0;
  function mirrored(g,draw) {
    draw(g);
    g.save();g.translate(axis,0);g.scale(-1,1);draw(g,true);g.restore();
  }
  const gripPath=m.grip&&new Path2D(m.grip), rightPath=m.rightGrip?new Path2D(m.rightGrip):gripPath;
  const seamPaths=m.seams.map(d=>new Path2D(d));
  const fillGrips=g=>mirrored(g,(c,right)=>c.fill(right?rightPath:gripPath));
  // Alpha of a drawing in plate coordinates, for one box at a given scale.
  function stencil(x,y,w,h,scale,draw) {
    const g=sheet(w*scale,h*scale,true);
    g.scale(scale,scale);g.translate(-x,-y);
    draw(g);
    const data=g.getImageData(0,0,w*scale,h*scale).data, mask=new Uint8Array(w*h*scale*scale);
    for(let i=0;i<mask.length;i++) mask[i]=data[i*4+3];
    return mask;
  }
  const HALF=N/2;
  // How far a point is from the edge of the upholstery. 0 outside, 255 inside.
  let folds;
  function makeFolds() {
    folds=stencil(0,0,N,N,.5,g=>fillGrips(g));
    const soft=new Uint8Array(folds.length);
    for(let pass=0;pass<4;pass++) {
      const [from,to,by]=pass%2?[soft,folds,HALF]:[folds,soft,1];
      for(let i=3*by;i<from.length-3*by;i++) {
        to[i]=(from[i]*2+(from[i-by]+from[i+by])*2+from[i-2*by]+from[i+2*by])/8;
      }
    }
  }
  function fold(x,y) {
    x=clamp(x/2-.5,0,HALF-2);y=clamp(y/2-.5,0,HALF-2);
    const i=x|0,j=y|0,k=j*HALF+i,a=x-i,b=y-j;
    return mix(mix(folds[k],folds[k+1],a),mix(folds[k+HALF],folds[k+HALF+1],a),b)/255;
  }

  // Inflate the silhouette into a rounded relief. A screened Poisson solve gives
  // tubes a smooth oval section, and spokes and thumb rests blend in by themselves.
  const G=3, GN=N/G+1;
  let tiltX,tiltY,tiltZ;
  function inflate() {
    const level=(g,start,passes)=>{
      const n=floor(N/g)+1, cover=new Float32Array(n*n), q=g/3;
      for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
        let sum=0;
        for(let b=-1;b<2;b++) for(let a=-1;a<2;a++) sum+=solid(i*g+a*q,j*g+b*q);
        cover[j*n+i]=sum/2295;
      }
      const h=new Float32Array(n*n),cells=[];
      for(let j=1;j<n-1;j++) for(let i=1;i<n-1;i++) {
        const c=j*n+i;
        if(cover[c]<.06) continue;
        cells.push(c);
        if(!start) continue;
        const o=start.n,p=min(j>>1,o-2)*o+min(i>>1,o-2),a=i&1,b=j&1;
        h[c]=(start.h[p]+start.h[p+a]+start.h[p+b*o]+start.h[p+b*o+a])/4;
      }
      const force=g*g, screen=g*g/(95*95);
      for(let k=0;k<passes;k++) for(let odd=0;odd<2;odd++) for(let p=0;p<cells.length;p++) {
        const c=cells[p];
        if(((c/n|0)+c&1)!==odd) continue;
        const goal=(h[c-1]+h[c+1]+h[c-n]+h[c+n]+force)/(4+screen+(1-cover[c])*3);
        h[c]+=1.72*(goal-h[c]);
      }
      return {h,n};
    };
    const {h,n}=level(G,level(G*2,level(G*4,level(G*8,null,50),30),24),16);
    tiltX=new Float32Array(n*n);tiltY=new Float32Array(n*n);tiltZ=new Float32Array(n*n);
    const blank=[];
    for(let j=1;j<n-1;j++) for(let i=1;i<n-1;i++) {
      const c=j*n+i;
      if(h[c]<=0) {blank.push(c);continue;}
      const x=(h[c-1]-h[c+1])*2+h[c-n-1]-h[c-n+1]+h[c+n-1]-h[c+n+1];
      const y=(h[c-n]-h[c+n])*2+h[c-n-1]-h[c+n-1]+h[c-n+1]-h[c+n+1];
      const nx=x/(8*G),ny=y/(8*G),nz=sqrt(2*h[c]),l=1/sqrt(nx*nx+ny*ny+nz*nz);
      tiltX[c]=nx*l;tiltY[c]=ny*l;tiltZ[c]=nz*l;
    }
    // Carry the outline's tilt a little past it, so edge pixels interpolate well.
    for(let pass=0;pass<2;pass++) {
      const add=[];
      for(const c of blank) {
        if(tiltX[c]||tiltY[c]) continue;
        let x=0,y=0;
        for(const d of [c-1,c+1,c-n,c+n,c-n-1,c-n+1,c+n-1,c+n+1]) {x+=tiltX[d]||0;y+=tiltY[d]||0;}
        const l=sqrt(x*x+y*y);
        if(l) add.push([c,x/l,y/l]);
      }
      for(const [c,x,y] of add) {tiltX[c]=x;tiltY[c]=y;}
    }
  }

  // Lay cloth along the rim. Trace the outer edge, then give every point its
  // distance along that edge (u) and in from it (d). Weave, grain and punch
  // rows follow these, so they turn with flat bottoms and square corners.
  const K=360, D=6, DN=N/D+1;
  let alongMap,insetMap,depth,headX,headY,lap;
  function trace() {
    const cx=axis/2;
    let top=0,bottom=N-1;
    while(top<HALF&&solid(cx,top)<128) top++;
    while(bottom>HALF&&solid(cx,bottom)<128) bottom--;
    const cy=(top+bottom)/2, count=2*K;
    const wrap=k=>(k%count+count)%count;
    const smooth=(list,width)=>{
      const out=new Float64Array(count);
      for(let k=0;k<count;k++) {
        let sum=0,all=0;
        for(let j=-width*2;j<=width*2;j++) {const g=bell(j/width);sum+=list[wrap(k+j)]*g;all+=g;}
        out[k]=sum/all;
      }
      return out;
    };
    let radius=new Float64Array(count);
    for(let k=0;k<count;k++) {
      const t=(k-K)*PI/K,x=sin(t),y=-cos(t);
      let r=880;
      while(r>200&&solid(cx+x*r,cy+y*r)<128) r--;
      radius[k]=r;
    }
    radius=smooth(radius,4);
    const X=new Float64Array(count),Y=new Float64Array(count),along=new Float64Array(count+1);
    for(let k=0;k<count;k++) {const t=(k-K)*PI/K;X[k]=cx+sin(t)*radius[k];Y[k]=cy-cos(t)*radius[k];}
    for(let k=0;k<count;k++) along[k+1]=along[k]+Math.hypot(X[wrap(k+1)]-X[k],Y[wrap(k+1)]-Y[k]);
    const zero=along[K];lap=along[count];
    let dx=new Float64Array(count),dy=new Float64Array(count);
    for(let k=0;k<count;k++) {
      const x=X[wrap(k+1)]-X[wrap(k-1)],y=Y[wrap(k+1)]-Y[wrap(k-1)],l=Math.hypot(x,y);
      dx[k]=x/l;dy[k]=y/l;
    }
    dx=smooth(dx,17);dy=smooth(dy,17);
    depth=new Float32Array(count+1);headX=new Float32Array(count+1);headY=new Float32Array(count+1);
    for(let k=0;k<=count;k++) {
      const i=wrap(k),l=Math.hypot(dx[i],dy[i]);
      headX[k]=dx[i]/=l;headY[k]=dy[i]/=l;
      let d=45;
      while(d<260&&solid(X[i]-headY[k]*d,Y[i]+headX[k]*d)>127) d++;
      depth[k]=d<260?d:900;
    }
    // The rows look these up by length along the edge, not by angle.
    const spaced=list=>{
      const out=new Float32Array(count+1);
      for(let j=0,k=0;j<=count;j++) {
        const goal=j/count*lap;
        while(k<count-1&&along[k+1]<goal) k++;
        const t=(goal-along[k])/(along[k+1]-along[k]);
        out[j]=max(list[k],list[k+1])>800?900:mix(list[k],list[k+1],t);
      }
      return out;
    };
    depth=spaced(depth);
    const turnX=spaced(headX),turnY=spaced(headY);
    headX=turnX;headY=turnY;
    alongMap=new Float32Array(DN*DN);insetMap=new Float32Array(DN*DN);
    const at=(list,k)=>{const i=floor(k);return mix(list[wrap(i)],list[wrap(i+1)],k-i);};
    for(let j=0;j<DN;j++) for(let i=0;i<DN;i++) {
      const x=i*D,y=j*D,guess=atan2(x-cx,cy-y)*K/PI+K;
      let a=guess-90,b=guess+90;
      for(let n=0;n<13;n++) {
        const k=(a+b)/2;
        if((x-at(X,k))*at(dx,k)+(y-at(Y,k))*at(dy,k)>0) a=k; else b=k;
      }
      const k=(a+b)/2,f=floor(k),laps=floor(f/count);
      // Unwrapped: 0 at twelve o'clock, plus and minus half a lap at six.
      alongMap[j*DN+i]=mix(along[wrap(f)],along[wrap(f)+1],k-f)+laps*lap-zero;
      insetMap[j*DN+i]=-(x-at(X,k))*at(dy,k)+(y-at(Y,k))*at(dx,k);
    }
  }
  // Read one row of the surface into these buffers. The lap ends at six o'clock,
  // so the lower rim counts on past it.
  const row={u:new Float32Array(W),v:new Float32Array(W),x:new Float32Array(W),y:new Float32Array(W),z:new Float32Array(W),
    ex:new Float32Array(W),ey:new Float32Array(W)};
  const TUBE=66, LIP=34, ARC=4096;
  const arc=new Float32Array(ARC+1).map((_,i)=>acos(1-i/ARC));
  function survey(x0,y,count,lower,mask,start) {
    const j=min(y/G|0,GN-2),f=y/G-j,p=min(y/D|0,DN-2),g=y/D-p;
    for(let c=0;c<count;c++) {
      // Nothing to paint here: outside the wheel or under another part.
      row.z[c]=-1;
      if(mask&&!mask[start+c]) continue;
      const x=x0+(c+.5)/S;
      const i=x/G|0,a=x/G-i,n=j*GN+i,o=n+GN;
      if(!(tiltX[n]||tiltY[n]||tiltX[o+1]||tiltY[o+1])) continue;
      const w0=(1-a)*(1-f),w1=a*(1-f),w2=(1-a)*f,w3=a*f;
      let nx=tiltX[n]*w0+tiltX[n+1]*w1+tiltX[o]*w2+tiltX[o+1]*w3;
      let ny=tiltY[n]*w0+tiltY[n+1]*w1+tiltY[o]*w2+tiltY[o+1]*w3;
      let nz=tiltZ[n]*w0+tiltZ[n+1]*w1+tiltZ[o]*w2+tiltZ[o+1]*w3;
      const l=1/sqrt(nx*nx+ny*ny+nz*nz+1e-9);
      row.x[c]=nx*l;row.y[c]=ny*l;row.z[c]=nz*l;
      const q=x/D|0,b=x/D-q,k=p*DN+q;
      let u0=alongMap[k],u1=alongMap[k+1],u2=alongMap[k+DN],u3=alongMap[k+DN+1];
      if(lower) {u0-=u0>0?lap:0;u1-=u1>0?lap:0;u2-=u2>0?lap:0;u3-=u3>0?lap:0;}
      const u=mix(mix(u0,u1,b),mix(u2,u3,b),g);
      const d=mix(mix(insetMap[k],insetMap[k+1],b),mix(insetMap[k+DN],insetMap[k+DN+1],b),g);
      // Cloth on the rounded sides is seen at an angle. Undo that foreshortening.
      const s=(u/lap+1.5)*2*K%(2*K),t=clamp(s,0,2*K-1.001)|0;
      const inner=max(0,min(depth[t],depth[t+1])<800?mix(depth[t],depth[t+1],s-t)-d:900);
      let v=d<TUBE ? TUBE*arc[d>0?d/TUBE*ARC|0:0] : TUBE*PI/2+d-TUBE;
      if(inner<LIP) v+=LIP*(PI/2-arc[inner/LIP*ARC|0])-(LIP-inner);
      row.u[c]=u;row.v[c]=v;row.ex[c]=headX[t];row.ey[c]=headY[t];
    }
  }

  /* ---- Carbon --------------------------------------------------------- */
  // Studio seen in the lacquer. a and b are the slopes of the surface, which put
  // each lamp at a fixed place on the rim and let it taper as the rim turns.
  const edge=(v,at,soft)=>step(at-soft*2.6,at+soft*2.6,v);
  function studio(a,b) {
    // One long overhead softbox. It hangs a little askew, so the band it leaves
    // is widest on the shoulders and slims toward twelve and six o'clock.
    const turn=a*a, slip=.10*a, low=-.80-.28*min(1,turn*2.2), high=-.10+.06*min(1,turn*3);
    const c=b+slip, wide=step(-1.75,-1.05,a)*(1-step(.72,1.35,a));
    const band=step(low,low+.17,c)*(1-step(high-.10,high,c))*(.45+.55*step(high,low+.15,c));
    const core=bell((c+.52)/.15);
    // A weak, broad glow comes back from the pale floor in front.
    const glow=step(.16,.55,b)*(1-step(.75,1.7,b))*step(-1.3,-.5,a)*(1-step(.5,1.3,a));
    return wide*(band*(8+5*min(1,turn*2.5))+core*(5+5*min(1,turn*2.5)))+glow*1.0;
  }
  const TOW=6.3;
  const power=v=>{v*=v;v*=v;v*=v;v*=v*v*v;return v;};
  function carbonColor(finish) {
    const gloss=finish!=='matte';
    const [kx,ky,kz]=[-.17,-.50,.85],[fx,fy,fz]=[.30,.36,.88];
    let shade=1;
    return (c,x,y)=>{
      const nx=row.x[c],ny=row.y[c],nz=max(.02,row.z[c]);
      const p=row.u[c]/TOW+4096,q=row.v[c]/TOW,i=p|0,j=q|0,k=(i-j)&3;
      // 2 x 2 twill. Each tow passes over two and under two, one step along.
      const cross=k<2, a=p-i-.5, b=q-j-.5;
      const side=cross?a:b, run=(cross?1-k+b:k-2+a)-.5;      // run is -1..1 along the float
      const id=cross?i*131+(j-i+4096>>2)*7:j*173+(i-j>>2)*11+50000;
      // Direction along and around the rim, following the surface.
      const ex=row.ex[c],ey=row.ey[c];
      let tx,ty,tz;
      if(cross) {tx=-ey*nz;ty=ex*nz;tz=ey*nx-ex*ny;} else {tx=ex*nz;ty=ey*nz;tz=-(ex*nx+ey*ny);}
      const l=1/sqrt(tx*tx+ty*ty+tz*tz+1e-6), bow=-run*.46*l, twist=random(id,7)*.10;
      tx=tx*l*1+nx*(bow/l+twist);ty=ty*l+ny*(bow/l+twist);tz=tz*l+nz*(bow/l+twist);
      const o=1/sqrt(tx*tx+ty*ty+tz*tz);
      const key=(tx*kx+ty*ky+tz*kz)*o, fill=(tx*fx+ty*fy+tz*fz)*o;
      // Light glances off filaments in a cone, so the two directions of the
      // cloth trade places between light and dark as the rim turns away.
      const lit=max(0,(nx*kx+ny*ky+nz*kz)*.75+.25);
      const shine=power(1-key*key)*lit+power(1-fill*fill)*.28;
      const fiber=1+(random(id+((side+.5)*8.5|0)*37,3)+.45*random(id+((side+.5)*17|0)*53,run*1.4+2|0))*(gloss?.42:.26);
      const body=1-.7*side*side;                            // round section of the tow
      const leaf=abs(side)+.085*run*run*run*run+.05*run*run;
      const gap=1-step(.42,.53,leaf);
      const tone=1+random(id,11)*.34;
      const curve=nz*nz*(.40+.60*lit);
      const slope=1/nz;
      if(!(c&1)||row.z[c-1]<0) shade=1-.80*step(.02,.46,fold(x,y));
      let weave=(.0012+.0020*lit+shine*(cross?.19:.14)*fiber*body*tone)*(.20+.80*gap)*curve;
      if(!gloss) {
        // The satin coat scatters everything: no mirror, softer cloth, a grey veil.
        const A=nx*slope,B=ny*slope;
        const veil=.0052+.030*bell((B+.62)/.55)*bell(A/1.5)+.006*bell((B-.9)/.5)+.04*(1-nz)**4;
        return (weave*.74*(.8+.2*gap)+veil*(1+.10*random(x*S|0,y*S|0)))*shade*(.55+.45*sqrt(nz));
      }
      const f=1-nz, fresnel=.042+.958*f*f*f*f*f, B=ny*slope;
      weave*=1-fresnel;
      // The middle of the rim mirrors the dark side of the room.
      if(B>-.02&&B<.14) return weave*shade;
      const wave=drift(x*.42,y*.42)*.010, wave2=drift(x*.42+90,y*.42+40)*.010;
      // Lacquer sinks a little over the cloth, so the weave prints through the glare.
      const print=.86+.09*gap+min(.16,weave*1.5);
      return (weave+studio((nx+wave)*slope,B+wave2*slope)*min(fresnel,.12)*print)*shade;
    };
  }
  const plyBoxes=[[0,0,N,480],[60,900,1140,354]];
  const lensPath=m.lens&&new Path2D(m.lens);
  const carbons=new Map();
  function clipCarbon(g,part) {
    g.fillStyle='#fff';
    if(part) g.fill(new Path2D(m.lower)); else g.fillRect(0,0,N,470);
    g.globalCompositeOperation='destination-out';
    fillGrips(g);
    if(!part) {
      // Below the upholstery's upper edge there are only grips and spokes.
      g.fillRect(0,417,N,60);
      if(lensPath) mirrored(g,c=>c.fill(lensPath));
    }
  }
  function carbon(finish) {
    if(carbons.has(finish)) return carbons.get(finish);
    const shade=carbonColor(finish);
    const plies=plyBoxes.map(([x0,y0,w,h],part)=>{
      const mask=stencil(x0,y0,w,h,S,g=>clipCarbon(g,part));
      const layer=sheet(w*S,h*S), image=layer.createImageData(w*S,h*S), out=image.data;
      for(let r=0;r<h*S;r++) {
        const y=y0+(r+.5)/S;
        survey(x0,y,w*S,part===1,mask,r*w*S);
        for(let c=0;c<w*S;c++) {
          if(row.z[c]<0) continue;
          const n=r*w*S+c,i=n*4,v=shade(c,x0+(c+.5)/S,y);
          out[i]=expose(v*.985);out[i+1]=expose(v);out[i+2]=expose(v*1.03);out[i+3]=mask[n];
        }
      }
      layer.putImageData(image,0,0);
      return {canvas:layer.canvas,x:x0,y:y0,w,h};
    });
    carbons.set(finish,plies);
    return plies;
  }

  /* ---- Upholstery ----------------------------------------------------- */
  // The plate's own soft light on black leather, measured on the grips only so
  // bright trim and lacquer do not leak across a seam.
  const gripBoxes=m.photoMask?[[0,180,350,1010],[904,180,350,1010]]:[[0,190,340,1000],[914,190,340,1000]];
  const CELL=6, CN=209;
  let ambient;
  function measureLight(mask) {
    const sum=new Float32Array(CN*CN),all=new Float32Array(CN*CN);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
      const i=(y*N+x)*4;
      if(pixels[i+3]<250||mask(x,y)<250) continue;
      const c=(y/CELL|0)*CN+(x/CELL|0);
      sum[c]+=pixels[i]*.3+pixels[i+1]*.6+pixels[i+2]*.1;all[c]++;
    }
    let values=sum.map((v,i)=>all[i]>8?v/all[i]:-1);
    for(let pass=0;pass<3;pass++) {
      const next=values.slice();
      for(let i=CN+1;i<values.length-CN-1;i++) {
        if(values[i]>=0) continue;
        let v=0,n=0;
        for(const d of [-1,1,-CN,CN]) if(values[i+d]>=0) {v+=values[i+d];n++;}
        if(n) next[i]=v/n;
      }
      values=next;
    }
    ambient=values.map(v=>v<0?40:v);
  }
  function lightAt(x,y) {
    const u=clamp((x-2.5)/CELL,0,CN-1.01),v=clamp((y-2.5)/CELL,0,CN-1.01),k=(v|0)*CN+(u|0),t=u%1;
    return mix(mix(ambient[k],ambient[k+1],t),mix(ambient[k+CN],ambient[k+CN+1],t),v%1);
  }
  let gripMasks,punchMask;
  function prepareGrips() {
    if(m.photoMask) {
      measureLight((x,y)=>m.photoMask[(y*N+x)*4+3]);
      gripMasks=gripBoxes.map(([x0,y0,w,h])=>{
        const mask=new Uint8Array(w*h*S*S);
        for(let y=0;y<h*S;y++) for(let x=0;x<w*S;x++) mask[y*w*S+x]=m.photoMask[(((y/S|0)+y0)*N+(x/S|0)+x0)*4+3];
        return mask;
      });
      punchMask=(x,y)=>[[-6,0],[6,0],[0,-6],[0,6]].every(([a,b])=>(m.photoMask[((round(y)+b)*N+round(x)+a)*4+3]||0)>200);
      return;
    }
    const full=stencil(0,0,N,N,1,fillGrips);
    measureLight((x,y)=>full[y*N+x]);
    gripMasks=gripBoxes.map(([x,y,w,h])=>stencil(x,y,w,h,S,fillGrips));
    // Leave a plain margin beside the thread and the folded edges.
    const margin=stencil(0,0,N,N,.5,g=>{
      fillGrips(g);
      g.globalCompositeOperation='destination-out';
      mirrored(g,(c,right)=>{
        c.lineWidth=13;c.stroke(right?rightPath:gripPath);
        c.lineWidth=33;c.lineCap='round';seamPaths.forEach(p=>c.stroke(p));
      });
    });
    punchMask=(x,y)=>margin[(y/2|0)*HALF+(x/2|0)]>200;
  }
  // Without a calibrated outline, wrap the photo's grips around a plain circle.
  function photoRow(x0,y,count) {
    for(let c=0;c<count;c++) {
      const x=x0+(c+.5)/S,left=x<HALF,d=left?x:N-x,dy=y-625,r=sqrt((HALF-d)**2+dy*dy),angle=atan2(dy,HALF-d);
      const inset=m.squarePhoto?d-10-101*bell((abs(dy)-345)/98):624-r;
      const q=clamp(inset/68-1,-.97,1),nz=sqrt(1-q*q),out=q<0?-q:-q*.8;
      const ox=(left?-1:1)*(HALF-d)/r,oy=dy/r;
      row.u[c]=angle*556;row.v[c]=(asin(q)+PI/2)*68+max(0,inset-136);
      row.x[c]=ox*out;row.y[c]=oy*out;row.z[c]=max(.05,nz);
    }
  }
  const PITCH=9.3, RISE=PITCH*.866, HOLE=1.72;
  // For every pixel: how much dyed light (a) and how much white light (b). Kept
  // as whole numbers, so three materials stay small in a phone's memory.
  const DYED=2e4, WHITE=5e4;
  const covers=new Map();
  const bolts=gripBoxes.map(([,,w,h])=>{
    let layer,image;
    return ()=>{
      if(!layer) {layer=sheet(w*S,h*S);image=layer.createImageData(w*S,h*S);}
      return {layer,image};
    };
  });
  function upholster(material) {
    if(covers.has(material)) return covers.get(material);
    const suede=material==='alcantara', punched=material==='perf-leather';
    const tile=grain(suede?'suede':'leather');
    const done=gripBoxes.map(([x0,y0,w,h],part)=>{
      const mask=gripMasks[part], cw=w*S, ch=h*S;
      const dyed=new Uint16Array(cw*ch), white=new Uint16Array(cw*ch);
      const holes=new Map(), near=punched?new Float32Array(cw*ch):null, lit=punched?new Float32Array(cw*ch):null;
      const which=punched?new Int32Array(cw*ch):null;
      let soft=1,roll=1,lean=0;
      for(let r=0;r<ch;r++) {
        const y=y0+(r+.5)/S;
        if(m.photoMask) photoRow(x0,y,cw); else survey(x0,y,cw,false,mask,r*cw);
        for(let c=0;c<cw;c++) {
          const n=r*cw+c;
          if(!mask[n]||row.z[c]<0) continue;
          const x=x0+(c+.5)/S;
          const nx=row.x[c],ny=row.y[c],nz=row.z[c];
          const u=row.u[c],v=row.v[c];
          // Broad light and brushing change slowly. Every other pixel is enough.
          const fresh=!(c&1)||row.z[c-1]<0||!mask[n-1];
          if(fresh) {soft=clamp(lightAt(x,y)/42,.32,1.5);if(!m.photoMask) roll=fold(x,y);}
          const key=max(0,(nx*-.34+ny*-.58+nz*.74+.10)/1.10), sky=.5-.32*ny+.18*nz;
          // The cut edge of the hide rolls over where it meets carbon or trim.
          const lip=roll<.97?bell((roll-.66)/.13):0, under=roll<.70?.30+.70*step(.44,.70,roll):1;
          const slope=1/max(.12,nz),A=nx*slope,B=ny*slope,f=1-nz;
          let a,b;
          if(suede) {
            // Short nap: fibers scatter light forward, so it glows at the edge and
            // never shines. Brushing leaves patches that lean toward the light or away.
            const nap=pick(tile,u*1.9,v*1.9), fuzz=pick(tile,v*2.7+190,u*2.7+77);
            if(fresh) {
              // Wide strokes along the rim, crossed by softer thumb marks.
              const bend=drift(u*.30+40,v*.34)*16;
              const brush=drift(u*.15+bend*.4,v*.62+bend), patch=drift(u*.13+7,v*.19+130+bend*.3);
              lean=step(-.36,.36,brush*.62+patch*.85)-.5;
            }
            const velvet=f*f*(.55+.45*soft);
            a=(.03+.92*key*key+.07*sky)*(.25+.75*nz)*soft*sqrt(soft)*(1+.44*lean)*max(.4,1+(.13+.07*lean)*nap+.06*fuzz)+velvet*.80*(1+.12*nap);
            b=(.0052+.0085*lean+.0056*nap+.0028*fuzz)*soft*(.30+key)+velvet*.045*(1+.22*nap);
            b=max(.0006,b);
          } else {
            const g=pick(tile,v*2.75+u*.35,u*2.75), crease=drift(u*.33,v*.5)*.5+drift(u*1.3+60,v*1.3)*.35;
            // Satin finish: a lamp above and one on each side, spread wide by the pores.
            const lamp=bell((B+.72)/.40)*bell((A+.25)/1.0), front=bell((B-1.0)/.55)*bell(A/1.5);
            const sides=bell((A+.62)/.30)*.105+bell((A-.72)/.27)*.050;
            const gloss=lamp*.115+sides+front*.008+.0036*soft*soft+.04*f*f*f*f;
            a=(.03+1.01*key+.10*sky)*(.15+.85*soft)*(1+.085*g+.06*crease);
            b=gloss*(.35+.65*soft)*max(.12,1+.46*g+.25*crease);
          }
          b+=lip*(suede?.004:.026)*max(0,.35-ny*.65)*(suede?1:1+.3*random(c,r));
          a*=under;b*=under;
          dyed[n]=min(65535,a*DYED);white[n]=min(65535,b*WHITE);
          if(!punched) continue;
          // Rows of punched holes in the hide's own coordinates.
          const line=round(v/RISE),shift=line&1?PITCH/2:0,col=round((u-shift)/PITCH);
          const dv=v-line*RISE,du=u-shift-col*PITCH,dist=sqrt(du*du+dv*dv);
          if(dist>HOLE*2.1) continue;
          const id=(line+64)*4096+col+2048;
          const old=holes.get(id);
          if(!old||dist<old[0]) holes.set(id,[dist,x,y,nz]);
          which[n]=id;near[n]=dist;
          // Where this pixel sits in the hole, seen along the light's direction.
          const ex=row.ex[c],ey=row.ey[c],px=m.photoMask?0:du*ex-dv*ey,py=m.photoMask?-du:du*ey+dv*ex;
          lit[n]=(px*.36+py*.93)/HOLE;
        }
      }
      if(punched) {
        const open=new Set();
        // Leave out holes that would sit on the turned-away edge.
        for(const [id,[,x,y,z]] of holes) if(z>.36&&punchMask(x,y)) open.add(id);
        const blur=.5/S+.12;
        for(let n=0;n<which.length;n++) {
          if(!which[n]||!open.has(which[n])) continue;
          const dist=near[n],side=clamp(lit[n],-1.6,1.6);
          // The surface dips toward the hole, then a wall falls into shadow. The
          // wall facing the lamp keeps some light. The far lip catches it.
          const dip=bell((dist-HOLE*1.22)/(HOLE*.36)), inside=1-step(HOLE-blur,HOLE+blur,dist);
          const wall=step(HOLE*.45,HOLE,dist)*max(0,side)*.34;
          const a=dyed[n],b=white[n];
          dyed[n]=max(0,mix(a*(1+dip*side*.24-dip*.10),a*(.035+wall),inside));
          white[n]=max(0,mix(b*(1+dip*side*.85)+dip*max(0,side)*.012*WHITE,.0011*WHITE+b*wall*.5,inside));
        }
      }
      const {layer,image}=bolts[part]();
      return {canvas:layer.canvas,layer,image,mask,dyed,white,x:x0,y:y0,w,h};
    });
    covers.set(material,done);
    return done;
  }
  // Real dyes are never a pure black or a full white.
  const pigment=(color,suede)=>rgb(color).map(c=>linear(c)*(suede?.80:.86)+(suede?.0075:.0045));
  let dressed='';
  function dye(material,color) {
    const parts=upholster(material),key=material+color;
    if(key!==dressed) {
      const [r,g,b]=pigment(color,material==='alcantara').map(v=>v*TONE/DYED);
      for(const {layer,image,mask,dyed,white} of parts) {
        const out=new Uint32Array(image.data.buffer);
        for(let n=0;n<out.length;n++) {
          if(!mask[n]) continue;
          const a=dyed[n],s=white[n]*TONE/WHITE,x=a*r+s,y=a*g+s,z=a*b+s*1.02;
          out[n]=mask[n]<<24|tone[z<LEVELS?z|0:LEVELS]<<16|tone[y<LEVELS?y|0:LEVELS]<<8|tone[x<LEVELS?x|0:LEVELS];
        }
        layer.putImageData(image,0,0);
      }
      dressed=key;
    }
    return parts;
  }

  // Leather that keeps its original color still needs pores in the close views.
  let hide;
  function plainHide() {
    if(hide) return hide;
    const tile=grain('leather');
    hide=[[0,0,N,480],[60,860,1140,394]].map(([x0,y0,w,h])=>{
      const layer=sheet(w*S,h*S,true);
      layer.scale(S,S);layer.drawImage(photo,-x0,-y0,N,N);
      const image=layer.getImageData(0,0,w*S,h*S),out=image.data,skip=stencil(x0,y0,w,h,S,fillGrips);
      for(let r=0;r<h*S;r++) {
        const y=y0+(r+.5)/S;
        survey(x0,y,w*S,y0>0);
        for(let c=0;c<w*S;c++) {
          const n=r*w*S+c,i=n*4,v=out[i+1];
          if(row.z[c]<0) {out[i+3]=0;continue;}
          if(skip[n]===255||v>104||row.v[c]>172) {out[i+3]=0;continue;}
          const g=pick(tile,row.v[c]*2.75+row.u[c]*.35,row.u[c]*2.75);
          const gain=1+.17*clamp(g,-1.8,2)*(1-step(74,104,v));
          out[i]*=gain;out[i+1]*=gain;out[i+2]*=gain;out[i+3]=255-skip[n];
        }
      }
      layer.putImageData(image,0,0);
      return {canvas:layer.canvas,x:x0,y:y0,w,h};
    });
    return hide;
  }

  // The twelve o'clock mark: under the lacquer on carbon, a leather band otherwise.
  let band,bandKey;
  function stripe(color,finish) {
    const key=color+finish;
    if(key===bandKey) return band;
    const [cx,start,end]=m.stripe, x0=cx-34,y0=start-16,w=68,h=end-start+32;
    const dyes=pigment(color,false), gloss=finish==='gloss', tile=m.carbon?null:grain('leather');
    const layer=sheet(w*S,h*S),image=layer.createImageData(w*S,h*S),out=image.data;
    for(let r=0;r<h*S;r++) {
      const y=y0+(r+.5)/S;
      survey(x0,y,w*S,false);
      for(let c=0;c<w*S;c++) {
        const x=x0+(c+.5)/S,i=(r*w*S+c)*4;
        const side=23-2*clamp((y-start)*2/(end-start)-1,-1,1)-abs(x-cx);
        if(side<-5||row.z[c]<0) continue;
        const nx=row.x[c],ny=row.y[c],nz=max(.05,row.z[c]),A=nx/nz,B=ny/nz,f=1-nz;
        let a=(.22+.72*max(0,(ny*-.56+nz*.77+.2)/1.2)+.10*nz)*(.42+.58*sqrt(nz)),b;
        if(m.carbon) {
          b=gloss?studio(A+drift(x*.42,y*.42)*.010,B+drift(x*.42+90,y*.42+40)*.010)*min(.30,.042+.958*f**5)
            :.0085+.034*bell((B+.62)/.72)+.05*f**4;
          a*=1+.03*random(c,r);
        } else {
          const g=pick(tile,row.v[c]*2.75,row.u[c]*2.75);
          a*=1+.07*g;b=(.0075+.05*bell((B+.78)/.62)+.05*f**4)*max(.2,1+.4*g);
        }
        // A fine joint on both sides. Leather also turns down into it.
        const joint=m.carbon?1.5:3.4, dark=step(0,joint,side);
        a*=mix(m.carbon?.35:.22,1,dark);b*=mix(m.carbon?.8:.2,1,dark);
        for(let k=0;k<3;k++) out[i+k]=expose(dyes[k]*a+b);
        out[i+3]=255*(side>=0?1:(m.carbon?0:.55)*(1+side/5))+.5;
        if(side>=0&&side<.5) out[i+3]=255*max(.5,side*2);
        if(side<0) out[i]=out[i+1]=out[i+2]=6;
      }
    }
    layer.putImageData(image,0,0);
    bandKey=key;
    return band={canvas:layer.canvas,x:x0,y:y0,w,h};
  }

  /* ---- Thread --------------------------------------------------------- */
  // Laid at even distances along the real inner lip and mirrored around the
  // measured centerline. Each stitch crosses the joint and pulls the hide in.
  function stitchPath(d) {
    const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
    guide.setAttribute('d',d);
    const length=guide.getTotalLength(), count=round(length/8.6), points=[];
    for(let k=0;k<=count;k++) points.push(guide.getPointAtLength(k*length/count));
    const over=new Path2D(),under=new Path2D(),pins=new Path2D();
    for(let k=0;k<count;k++) {
      const a=points[k],b=points[k+1],l=Math.hypot(b.x-a.x,b.y-a.y);
      const nx=(a.y-b.y)/l,ny=(b.x-a.x)/l,at=(t,n)=>[mix(a.x,b.x,t)+nx*n,mix(a.y,b.y,t)+ny*n];
      const p=at(.06,.6),q=at(.80,9.2),c=at(.30,6.4);
      over.moveTo(...p);over.quadraticCurveTo(...c,...q);
      const s=at(.80,9.2),e=at(1.62,9.7);
      under.moveTo(...s);under.lineTo(...e);
      pins.moveTo(q[0]+1.5,q[1]);pins.arc(q[0],q[1],1.5,0,7);
    }
    return {over,under,pins,joint:new Path2D(d)};
  }
  let threads;
  function sew(g,{over,under,pins,joint},color,flip) {
    const tint=rgb(color);
    const shade=(gain,lift=0)=>{
      // Follow the wheel's own light from top to bottom.
      const paint=g.createLinearGradient(0,295,0,985);
      for(const [stop,light] of [[0,.78],[.13,1],[.33,.80],[.5,.66],[.8,.95],[1,.82]]) {
        paint.addColorStop(stop,'rgb('+tint.map(c=>round(min(255,(c*.94+9)*light*gain*1.12+lift))).join(',')+')');
      }
      return paint;
    };
    const line=(path,width,paint)=>{g.lineWidth=width;g.strokeStyle=paint;g.stroke(path);};
    g.save();
    g.lineCap='round';g.lineJoin='round';
    // The two edges of the hide meet in a dark joint with a soft puckered lip.
    g.globalCompositeOperation='source-atop';
    line(joint,15,'rgba(0,0,0,.08)');line(joint,7,'rgba(0,0,0,.22)');line(joint,2.2,'rgba(0,0,0,.72)');
    g.save();g.translate(flip?-.5:.5,1.1);line(over,4.4,'rgba(0,0,0,.42)');line(under,4.0,'rgba(0,0,0,.38)');g.restore();
    g.fillStyle='rgba(0,0,0,.62)';g.fill(pins);
    g.globalCompositeOperation='source-over';
    for(const [path,size] of [[under,.86],[over,1]]) {
      line(path,3.5*size,shade(.40));line(path,2.8*size,shade(.84));
      // Plies twist around each other. They catch the light one after another.
      g.save();g.lineCap='butt';g.setLineDash([.75,1.15]);line(path,2.5*size,shade(.60));g.restore();
      g.save();g.translate(flip?.36:-.36,-.5);line(path,.95*size,shade(1.12,46));g.restore();
    }
    g.restore();
  }

  // Remap the lower arc with a smooth transition at the lower spoke. Only
  // alternate shapes are reprojected. The catalog silhouette stays unwarped.
  let map;
  function reshape(g) {
    if(!map) {
      map=[];
      for(let c=0;c<W;c++) {
        const x=(c+.5)/S-.5, at=k=>{
          k=clamp(k,0,N-1);
          let last=N-1;
          while(last>875&&pixels[(last*N+k)*4+3]<132) last--;
          return last;
        };
        const i=floor(x),a=at(i),b=at(i+1);
        if(min(a,b)<=875) continue;
        const last=mix(a,b,x-i),dx=x-625,delta=last-1152;
        const flatten=(delta+sqrt(delta*delta+37*37))*.5;
        const target=m.shape==='flat'?628+sqrt(max(0,611**2-dx*dx)):last-flatten;
        const move=clamp(last-target,-88,90)*step(0,1,(last-875)/177);
        map.push({c,move,end:last-move});
      }
    }
    const start=804,h=(N-start)*S;
    const image=g.getImageData(0,start*S,W,h),source=new Uint8ClampedArray(image.data),out=image.data;
    for(const {c,move,end} of map) for(let r=0;r<h;r++) {
      const y=start+r/S,sy=r+S*move*step(0,1,(y-start)/(end-start)),u=floor(sy),t=sy-u;
      const n=(u*W+c)*4,o=n+W*4,i=(r*W+c)*4;
      const p=source[n+3]||0,q=source[o+3]||0,alpha=mix(p,q,t);
      out[i+3]=alpha;
      if(alpha) for(let k=0;k<3;k++) out[i+k]=((source[n+k]||0)*p*(1-t)+(source[o+k]||0)*q*t)/alpha;
    }
    g.putImageData(image,0,start*S);
  }

  /* ---- Picture -------------------------------------------------------- */
  const drawSwitches=createSwitches(m);
  const place=(g,l)=>{
    if(!m.photoMask) g.imageSmoothingEnabled=false;         // layers match the picture pixel for pixel
    g.drawImage(l.canvas,l.x,l.y,l.w,l.h);
    g.imageSmoothingEnabled=true;
  };
  let master,ready=false,last='';
  function prepare() {
    if(ready) return;
    makeCloud();
    if(!m.photoMask) {inflate();trace();makeFolds();}
    prepareGrips();
    ready=true;
  }
  function present() {
    show.setTransform(1,0,0,1,0,0);
    // Halving with plain filtering averages each 2 x 2 block exactly.
    show.imageSmoothingEnabled=true;show.imageSmoothingQuality='low';
    show.clearRect(0,0,canvas.width,canvas.height);
    show.drawImage(master.canvas,0,0,canvas.width,canvas.height);
  }
  function draw(st,pad) {
    const key=JSON.stringify(st);
    if(key===last) return;
    prepare();
    const grips=dye(st.material,st.grip);
    if(m.photoMask) {
      // Keep the customer's exact spokes, buttons, hub and display.
      show.imageSmoothingQuality='high';
      show.clearRect(0,0,N,N);show.drawImage(photo,0,0,N,N);
      grips.forEach(l=>place(show,l));
      last=key;
      return;
    }
    if(!master) {master=sheet(W);master.scale(S,S);}
    const g=master;
    g.clearRect(0,0,N,N);
    g.drawImage(photo,0,0,N,N);
    // New materials stay inside the plate's own antialiased silhouette.
    g.globalCompositeOperation='source-atop';
    (m.carbon?carbon(st.finish==='matte'?'matte':'gloss'):plainHide()).forEach(l=>place(g,l));
    if(st.stripe&&m.stripe) place(g,stripe(st.stripe,m.carbon&&st.finish!=='matte'?'gloss':'matte'));
    grips.forEach(l=>place(g,l));
    // The hub sits proud of the spokes. Its shadow stays on the wheel, while
    // switch pods and the cover may reach past the plate's outline.
    const [cx,cy,w,h]=m.pad, scale=max(w,h)/586;
    const cover=m.form ? [cx-627*scale,cy-627*scale,N*scale,N*scale] : [cx-w*1.05,cy-h*1.069,w*2.105,h*2.096];
    g.save();
    g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=9*S;g.shadowOffsetY=3*S;
    g.drawImage(pad,...cover);
    g.restore();
    g.globalCompositeOperation='source-over';
    g.imageSmoothingEnabled=false;
    drawSwitches?.(g);
    g.imageSmoothingEnabled=true;
    g.drawImage(pad,...cover);
    threads=threads||m.seams.map(stitchPath);
    mirrored(g,(c,right)=>threads.forEach(t=>sew(c,t,st.stitch,right)));
    if(st.shape!==m.shape&&m.shape!=='square') reshape(g);
    present();
    last=key;
  }
  // Show as many pixels as the current view can use. The full wheel is scaled
  // down here, because browsers thin out fine patterns when they do it in CSS.
  draw.sharpen=size=>{
    if(m.photoMask) return;
    const w=size>N*1.05?W:N;
    if(canvas.width===w) return;
    canvas.width=canvas.height=w;
    if(last) present();
  };
  draw.image=()=>(master?master.canvas:canvas);
  return draw;
}
