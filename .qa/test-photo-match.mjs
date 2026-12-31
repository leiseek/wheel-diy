// From the project root: node .qa/test-photo-match.mjs [--refresh]
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const models=runInNewContext(readFileSync('src/models.js','utf8')+';MODELS');
const keys=Object.fromEntries(models.map(m=>[m.id,m.sku]));
keys[76]=keys[75];
const sourceFile='src/photo-match.js';
let source=readFileSync(sourceFile,'utf8');
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
const page=await browser.newPage();
const images=Object.fromEntries(readdirSync('.qa/shop/photos').filter(s=>s.endsWith('.webp')).map(file=>[parseInt(file),'data:image/webp;base64,'+readFileSync('.qa/shop/photos/'+file).toString('base64')]));
await page.evaluate(async data=>{
window.photos={};
await Promise.all(Object.entries(data).map(async([k,src])=>{
 const img=new Image(); img.src=src;await img.decode();photos[k]=img;
}));
},images);
await page.addScriptTag({content:source});
if(process.argv.includes('--debug'))await page.addScriptTag({content:source.replace('if(total>550','window.info.push([sku,total,Math.max(...regions)]);if(total>550')});
if(process.argv.includes('--refresh')){
 const signatures=await page.evaluate(known=>Object.entries(known).map(([id,key])=>{
  const {aspect,values}=wheelPhotoSignature(photos[id]);
  let packed='';
  for(let i=0;i<values.length;i+=2)packed+=String.fromCharCode(values[i]*16+values[i+1]);
  return '    '+JSON.stringify([key,Number(aspect.toFixed(4)),btoa(packed)])+', // '+id;
 }),keys);
 source=source.replace(/(    \/\/ BEGIN catalog signatures\n)[\s\S]*?(    \/\/ END catalog signatures)/,'$1'+signatures.join('\n')+'\n$2');
 writeFileSync(sourceFile,source);await page.addScriptTag({content:source});
}
const result=await page.evaluate(known=>{
 const report=[];
 const check=(id,kind,img,expected=known[id]||null)=>{
   window.info=[];const value=matchWheelPhoto(img);
   report.push({id,kind,expected,value,closest:window.info.sort((a,b)=>a[1]-b[1])[0],ok:value===expected});
 };
 for(const [id,img] of Object.entries(photos)){
   check(id,'original',img);
   if(known[id]){
     const c=document.createElement('canvas');c.width=c.height=384;
     const ctx=c.getContext('2d');ctx.drawImage(img,0,0,384,384);
     ctx.fillStyle='white';ctx.fillRect(111,132,166,127);
     check(id,'missing centre',c,null);
   }
   for(const [kind,sz,w,h,dx,dy,filter] of [
     ['thumbnail',160,160,160,0,0,'none'],
     ['small',300,300,300,0,0,'none'],
     ['pad',394,512,487,48,82,'none'],
     ['contrast',414,414,414,0,0,'contrast(0.82) brightness(0.9)'],
     ['light',440,440,440,0,0,'brightness(1.12) contrast(1.15)'],
     ['combo',280,394,505,104,110,'contrast(1.1) brightness(0.87)'],
     ['cropped',494,478,478,-8,-8,'none']
   ]){
     const c=document.createElement('canvas');c.width=w;c.height=h;
     const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.filter=filter;
     ctx.drawImage(img,dx,dy,sz,sz);check(id,kind,c);
   }
 }
 for(const color of ['#fff','gray','black']){
   const c=document.createElement('canvas');c.width=c.height=300;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,300,300);check('solid',color,c);
   ctx.fillStyle='black';ctx.beginPath();ctx.arc(150,150,140,0,Math.PI*2);ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.arc(150,150,110,0,Math.PI*2);ctx.fill();check('ring',color,c);
 }
 check('invalid','empty',null);
 check('invalid','unavailable',new Image());
 return report;
},keys);
if(process.argv.includes('--debug')){for(const id of new Set(result.map(t=>t.id)))console.log(id,result.filter(t=>t.id===id).map(t=>t.closest?.slice(1).join('/')||'skip').join(' '))}else console.table(result.filter(t=>!t.ok));console.log('Passed',result.filter(t=>t.ok).length,'of',result.length);
assert.equal(result.filter(t=>!t.ok).length,0);
}finally{await browser.close()}
