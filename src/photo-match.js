// Conservative near-duplicate recognition. The signatures represent a particular
// camera view, not interchangeable vehicles with a similar rim silhouette.
function wheelPhotoSignature(source) {
  const width=source?.naturalWidth ?? source?.width, height=source?.naturalHeight ?? source?.height;
  if(!(Math.min(width,height)>=96)) return null;
  const size=240, canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx) return null;
  function raster(x,y,w,h,n){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,x,y,w,h,0,0,n,n);
    const bytes=ctx.getImageData(0,0,n,n).data;
    const gray=new Uint8Array(n*n);
    for(let i=0;i<gray.length;i++) gray[i]=(bytes[4*i]+2*bytes[4*i+1]+bytes[4*i+2])>>2;
    return gray;
  }
  // Use a robust dark-object bounding box so white padding and small
  // off-centre crops do not change the comparison.
  const a=raster(0,0,width,height,size), hist=a.slice().sort();
  const dark=hist[Math.floor(a.length*.025)], light=hist[Math.floor(a.length*.75)];
  if(light-dark<85 || light<145) return null;
  const threshold=.6*dark+.4*light;
  const rows=new Uint16Array(size), cols=new Uint16Array(size);
  for(let i=0;i<a.length;i++) if(a[i]<threshold){
    rows[Math.floor(i/size)]++;cols[i%size]++;
  }
  const bounds=counts=>{
    let low=0,high=size-1;
    while(low<size && counts[low]<6) low++;
    while(high>low && counts[high]<6) high--;
    return [low,high-low+1];
  };
  const [x,w]=bounds(cols),[y,h]=bounds(rows);
  if(Math.min(w,h)<size*.24) return null;
  const aspect=(w*width)/(h*height);
  // Average equal-area cells explicitly. Large drawImage reductions do not
  // apply the same filter on all graphics backends.
  const b=new Uint8Array(400);
  for(let row=0;row<20;row++)for(let col=0;col<20;col++){
    const left=x+col*w/20, right=x+(col+1)*w/20;
    const upper=y+row*h/20, lower=y+(row+1)*h/20;
    let sum=0;
    for(let j=Math.floor(upper);j<Math.ceil(lower);j++){
      const dy=Math.min(lower,j+1)-Math.max(upper,j);
      for(let i=Math.floor(left);i<Math.ceil(right);i++){
        const dx=Math.min(right,i+1)-Math.max(left,i);
        sum+=a[j*size+i]*dx*dy;
      }
    }
    b[row*20+col]=Math.round(sum*400/(w*h));
  }
  const sorted=b.slice().sort(), lo=sorted[20], hi=sorted[350];
  if(hi-lo<85) return null;
  const values=b.map(v=>Math.max(0,Math.min(15,Math.round(15*(v-lo)/(hi-lo)))));
  return {aspect,values};
}

function matchWheelPhoto(source) {
  let sample;
  try { sample=wheelPhotoSignature(source); } catch { return null; }
  if(!sample) return null;
  const signatures=[
    // BEGIN catalog signatures
    ["REF-T9-03001",1.5766,"//+DIiIRESbe///TEAAAAAABKu79IBequ8u7gQGt9AP///////whPdEf///////+sRuRf////u7u78IXYRQxEAARAAABFUEQAAAAAAIWERMyEZYwWIZIrFESIQFlMrqqtmQxISFcUhKquZEnxxEwz9xhV3hDvewBQO/P80ipRd79AWDf3/Y7mBbv/AKBr9/7GJYo7+kEwl/+/hMxKO7lB/MP/f8xEUrdsAv3Fe3eUQBYdRA+/TEREREAAAABv/+0IRESI0Rorv8="], // 75
    ["REF-T9-03001",1.8333,"//+odVQzIiOf///1M0RDMzIiKP//VCIRERAREBGv+DGN10REb/5AL+Mc/2MiIiO/9QiBr/QRERERGP8TQf8xEDQ0IxFoASAiERCnigNlERAgETIAdXgBSDIgIRAQASRkIAIhEUEQAAAEUhEzERNxE4mQABAXqpEGoS//4AAACbvECeEv/dQAACndwQvzHO3pAAI6/6Et+BTe/iETXP9Bbf4Qj/8xEErGIa7/YRMiEBAREiXf//ISMyESIiIr///9MjNFVVVFv/8="], // 76
    ["REF-OHC-03001",0.9957,"///+pSEBWe//////ohWaqVEq////9xfv///+cG///4Cf//////kH//wU////////YK/1C////////8E/oj7//u3e///iGlPv2FVGU2e//CUkyHQijdUhEp9iIBdjE0VmQRMzERAUQyRWc1EjQQEgZ1IUNmRBIzECUf/kE1ZlMU39BZDP/BElYwHP/AniLv+QAAAa/+Mu9hPP+QABv/wwj/0xL/8gB//BEu//wxbNMAn9UTz///1RAAABEBXf////6EIhEROO//8="], // 89
    ["REF-OHC-20502",1.0622,"////uFM0ev//////xjAkQhNL////+mBt///oFI///7cc/////9Jp//2Rz//////8R7/3Uv///////zNPswr////////BGnCv/rh1VWrf/AUw6lAAeqkQNIwSIAARJd3dhTQgATACQQPczoVmQwEwAzIG/M/JdlEAQI/tIb/9Q97pAWCO7pI1ZEnu6QSxTu7oMzON3dQJ5Aru7cqs3d2RLvogvu7d3d3bMn7+N37curvMx4HO/8UxEUVlEiQ67v/9hUVERFRWve4="], // 155
    ["REF-OHC-07003",1.0476,"7u//uHl1e////+7vxkIjISE8///u6iAnveyDAJ//7qAZ/////6AZ/+wSv//////8Ad/kF////////zBfsBz////////SG2C///+4i////Qcy7/7GOJFJvN0DEUSHM53GEAEAEgATc0q6qXEAACMAFEJLyppxAAAUIHmHSJqWInrcBWCu7qSKkxr/+wegbu7oNVOO7+Ya0xju7Wqmzu6gPtgBbd192N7pEH7dMVvtUyTe0xPe7tQjRCMzMiJd7+3chEMiMzRp7v8="], // 163
    ["REF-OHC-12004",0.9128,"///+hCmrzv//////cjRWVXrf////5BOM3tpBWe///lJN////+hN+//hXv/////+yOv/jRf//////9RO/kyj///////0gX1N//+lTWv//0hxD79lDIAAjRHIYQoMQH+IAAkESJUIQARuWIQETURRDIQGbrLgB3/kUYztzrNphAe/6FKNLoyIgAAT/+RLjR+YyEAAK//UU9zPOhBAADv/SO/syPf9xAAb+U5//giS/9QAAZln///oyV3MjRni/////62RVWK3///8="], // 177
    ["REF-OHC-81006",1.0343,"////xjMzbP//////xiABEAFs////+hBr7/62Ab///5I9/////9Mr//wy3//////+Jt/3Gf///////5Kvsh3////////BLHHP//7d3u//+xg3/tlBFoIVrf90I1MxAFy2IiNHMzMyNjg2RAAzMzMyESUiERFBIhEjQUYAAEqCETViJHK/MAAGMAXv+Siyj7IBAAEb//Yd4T3/xAIQb//CX/gU7/o+xL/9MZ//cUnIRVS9kxj///oSIyIjIiK/////6EIAACSO//8="], // 188
    ["REF-OHC-90007",1,"////pSETWv//////ogABEAA6////5gBK3e7FAX///mAb7u7d78EH/+kC3////t7+Ia/RCf/////t76A+kAv///zP/t/AGkCN//wSMq/e6QYQ5/7Ei7Yb3p0DASRjNNy8ISVBAgInU3e8ijIlRRISAiBX3cxCARADQThlOMzMJHnFBpBduoRxEzrv9xnxHNunCrSf/+A++hLcqgix7/8hn+9hKrsXov/SFv/u5QFZNoPHAW//7txxEANBASn////u22IQATfv//8="], // 196
    ["REF-OHC-05008",1.0242,"///+lCIiWe//////ogAlUwE6////9hGN///oEX///2Et//7v/9In/+oBr////u/7A6/hEu////7u/xFOkC3/////7v/SKkCv//////7v+wYhne127/53vtoCEQQie92spyAAARAFE8vtvKwwABIQGWa+7c3sd4EDMK/u7u3d7e/7BXB////Lzf7/+AjQLv/ubub//+Et9hXv7l7k//5Qb/4hLP97x//SA+/usRPeYQbtMSv/7tcBAQAAABKP///utSERESNs//8="], // 262
    // END catalog signatures
  ];
  let result=null;
  for(const [sku,ratio,packed] of signatures){
    if(Math.abs(sample.aspect/ratio-1)>.055) continue;
    const bytes=atob(packed), regions=new Uint32Array(16);
    let total=0;
    for(let i=0;i<400;i++){
      const byte=bytes.charCodeAt(i>>1);
      const diff=sample.values[i]-(i%2 ? byte&15 : byte>>4);
      total+=diff*diff;
      regions[Math.floor(i/100)*4+Math.floor((i%20)/5)]+=diff*diff;
    }
    // Reject a local mismatch (e.g. a different hub or bottom spoke) even if
    // the whole-image average is close. Ambiguous models never auto-apply.
    if(total>550 || Math.max(...regions)>95) continue;
    if(result && result!==sku) return null;
    result=sku;
  }
  return result;
}
