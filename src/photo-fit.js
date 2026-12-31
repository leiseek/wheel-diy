/*
 * An uncalibrated photo can supply an actual, assembled hub but not a new
 * airbag, LED or switch map. Only the two side grips may change. The merchant
 * reviews this fit before using it. All operations stay in the browser.
 */
function fitWheelPhoto(source) {
  const w=source.naturalWidth||source.width, h=source.naturalHeight||source.height;
  if (Math.min(w,h)<440 || Math.max(w/h,h/w)>2) return {error:'size'};
  const N=1254, S=320;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=S;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S);
  ctx.drawImage(source,0,0,S,S);
  const reduced=ctx.getImageData(0,0,S,S).data;
  const luma=(data,p)=>(data[p]*3+data[p+1]*6+data[p+2])/10;
  const columns=new Uint16Array(S),rows=new Uint16Array(S);
  const subject=new Uint8Array(S*S);
  let border=0;
  for(let y=0;y<S;y++) for(let x=0;x<S;x++) {
    const lum=luma(reduced,(y*S+x)*4);
    if(lum<155)subject[y*S+x]=1;
    if((x===0||x===S-1||y===0||y===S-1) && lum<183) border++;
  }
  // Isolate the largest dark component. Detached captions and small marks
  // on the background must not displace the estimated center of the rim.
  let largest=[];
  for(let seed=0;seed<subject.length;seed++) {
    if(!subject[seed])continue;
    const group=[seed];
    subject[seed]=0;
    for(let j=0;j<group.length;j++){
      const n=group[j],x=n%S;
      for(const next of [n-1,n+1,n-S,n+S]){
        if(subject[next] && Math.abs(next%S-x)<2){
          subject[next]=0;group.push(next);
        }
      }
    }
    if(group.length>largest.length)largest=group;
  }
  for(const i of largest){columns[i%S]++;rows[Math.floor(i/S)]++;}
  const bounds=arr=>{
    let a=0,b=S-1;
    while(a<b && arr[a]<5) a++;
    while(b>a && arr[b]<5) b--;
    return [a,b];
  };
  const [left,right]=bounds(columns),[top,bottom]=bounds(rows);
  const width=(right-left+1)*w/S, height=(bottom-top+1)*h/S;
  if(border>10 || left<1 || right>S-2 || top<1 || bottom>S-2 ||
     Math.min(width,height)<375 || width<w*.48 || height<h*.48) return {error:'crop'};
  const ratio=height/width;
  const square=ratio>=.60 && ratio<=.79;
  if(!square && (ratio<.875 || ratio>1.055)) return {error:'angle'};

  // Normalize to a common width, without stretching the original silhouette.
  canvas.width=canvas.height=N;
  const factor=1200/width;
  const tx=N/2-(left+right+1)/2*w/S*factor;
  const ty=N/2-(top+bottom+1)/2*h/S*factor;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,N,N);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,tx,ty,w*factor,h*factor);
  const pixels=ctx.getImageData(0,0,N,N).data;
  const lum=(x,y)=>luma(pixels,(Math.round(y)*N+Math.round(x))*4);
  const fraction=(x1,y1,x2,y2,pred)=>{
    let total=0,n=0;
    for(let y=y1;y<y2;y+=5)for(let x=x1;x<x2;x+=5){total++;if(pred(lum(x,y)))n++;}
    return n/total;
  };
  // Require a light, open upper gap and a mostly dark finished center. The
  // test intentionally declines pale hubs, large center emblems and raw metal.
  if(square) {
    // Verify straight top and bottom rails and the opening above the switches.
    const crown=627-600*ratio,lower=627+600*ratio;
    if(fraction(386,crown+12,868,crown+63,l=>l<146)<.89 ||
       fraction(396,lower-58,858,lower-12,l=>l<146)<.9 ||
       fraction(390,crown+133,864,crown+197,l=>l>179)<.85)return {error:'angle'};
  } else if(fraction(424,250,830,391,l=>l>179)<.81)return {error:'angle'};
  if(fraction(458,498,796,791,l=>l>136)>.20 ||
     fraction(484,547,770,757,l=>l<137)<.83)return {error:'hub'};
  // A facing rim should have dark rubber/leather around nearly all angles.
  let arc=0,diff=0;
  for(let i=0;!square && i<96;i++) {
    const angle=i*Math.PI/48,co=Math.cos(angle),si=Math.sin(angle);
    let hits=0;
    for(let r=475;r<=610;r+=7) {
      if(lum(627+co*r,627+si*r*height/width)<151)hits++;
    }
    if(hits>=7)arc++;
  }
  for(let y=160;y<1100;y+=10) for(let x=81;x<542;x+=10){
    if((lum(x,y)<145)!==(lum(N-1-x,y)<145))diff++;
  }
  if((!square&&arc<90) || diff>505)return {error:'angle'};

  // Locate each lateral outer edge independently. Infer the width of the
  // grip from unoccluded rows above/below each spoke. Never paint the hub.
  const mask=new Uint8ClampedArray(N*N*4);
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ease=v=>(v=clamp(v),v*v*(3-2*v));
  const a=square?404:352,b=square?855:920;
  for(const flip of [false,true]) {
    const pos=d=>flip?N-1-d:d;
    const widths=[],lines=[];
    for(let y=a;y<b;y++){
      let start=0;
      while(start<171&&lum(pos(start),y)>154)start++;
      if(start>=171)continue;
      let end=start+45;
      while(end<311 && (lum(pos(end),y)<169 || lum(pos(end+4),y)<169))end++;
      if((y<520||y>(square?700:803))&&end-start>75&&end-start<183)widths.push(end-start);
      lines.push({y,start,end});
    }
    if(lines.length<b-a-16 || widths.length<44)return {error:'angle'};
    widths.sort((x,y)=>x-y);
    const thickness=Math.min(140,Math.max(86,widths[Math.floor(widths.length*.37)]));
    let coverage=0;
    for(const {y,start,end} of lines) {
      const limit=Math.min(end,start+thickness,184+Math.max(0,Math.abs(y-640)-142)*.44);
      for(let d=start;d<limit;d++){
        const x=pos(d), k=4*(y*N+x), brightness=luma(pixels,k);
        // Cut each end along a radial join instead of a horizontal band.
        const across=(d-start)/Math.max(1,limit-start);
        const join=(square?30:56)*across+5;
        const fade=ease((y-a-join)/3)*ease((b-y-join)/3);
        const strength=fade*ease((d-start)/4)*ease((limit-d)/10)*ease((165-brightness)/60);
        mask[k+3]=Math.round(255*strength);
        coverage+=strength;
      }
    }
    if(coverage<(square?25500:31800))return {error:'angle'};
  }
  return {photo:canvas, model:{photoMask:mask,squarePhoto:square,name:'Grip preview',shape:'photo',seams:[]}};
}

async function readWheelImage(url) {
  const image=new Image();
  image.crossOrigin='anonymous';
  image.src=url;
  await image.decode();
  return image;
}

// Editor and offline tester use the same fitting rules and preview renderer
// as the product page. The input is an already decoded local image.
async function inspectWheelImage(source,canvas,asset,forcePhoto=false) {
  const sku=forcePhoto?null:matchWheelPhoto(source);
  const known=MODELS.find(item=>item.sku===sku);
  const fit=known?null:fitWheelPhoto(source);
  if(fit?.error)return fit;
  const m=known||fit.model;
  const [photo,samples,leather]=await Promise.all([
    known?asset(m.id):fit.photo, asset('materials'),known?asset('nappa'):null
  ]);
  canvas.width=canvas.height=1254;
  const draw=createWheel(canvas,photo,samples,m);
  const cover=document.createElement('canvas');
  cover.width=cover.height=1254;
  const state={shape:m.shape,material:'perf-leather',grip:'#c72d2c',stitch:'#d35a38',
    finish:'gloss',logo:false,cover:'cover-leather',stripe:null};
  if(known)createCover(cover,leather,leather)(state,m);
  const paint=(grip,material)=>draw({...state,grip,material},cover);
  paint(state.grip,state.material);
  return {kind:known?'model':'photo',sku,name:m.name,paint};
}
