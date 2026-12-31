import {chromium} from 'playwright-core';
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
const p=await browser.newPage({viewport:{width:1200,height:600}});
await p.route('https://test.invalid/**',r=>r.request().url().endsWith('.html')?r.fulfill({body:'ok',contentType:'text/html'}):r.fulfill({path:resolve('.'+new URL(r.request().url()).pathname)}));await p.goto('https://test.invalid/.qa/inline.html');
await p.setContent('<style>body{display:grid;grid-template-columns:repeat(4,1fr);background:#fff;margin:0}canvas{width:300px;height:300px}</style>');
for(const name of ['models','parts','switches','wheel','photo-match','photo-fit'])await p.addScriptTag({path:'src/'+name+'.js'});
const files=['shop/photos','samples'].flatMap(dir=>readdirSync('.qa/'+dir).filter(s=>s.endsWith(dir==='samples'?'-base.webp':'.webp')).map(s=>dir+'/'+s));
const result=await p.evaluate(async (files)=>{
  const res=[];
  const samples=await readWheelImage('../wp/refitial-preview/assets/materials.webp');
  for(const f of files) {
    const source=await readWheelImage(f),sku=matchWheelPhoto(source);
    const fit=fitWheelPhoto(source);
    if(!fit.error) {
      const cv=document.createElement('canvas');cv.width=cv.height=1254;
      const draw=createWheel(cv,fit.photo,samples,fit.model);
      draw({material:'perf-leather',grip:'#d62532'});
      document.body.appendChild(cv);
      const before=fit.photo.getContext('2d').getImageData(0,0,1254,1254).data;
      const after=cv.getContext('2d').getImageData(0,0,1254,1254).data;
      const changes=[0,0];
      for(let n=0;n<before.length;n+=4){
        const x=(n/4)%1254, y=Math.floor(n/4/1254);
        if(before[n]!==after[n]) {
          if((x>=250&&x<=1004)||y<350||y>921)throw Error('Center or top changed '+f+' '+x+' '+y);
          if(Math.abs(after[n]-before[n])>20)changes[x<600?0:1]++;
        }
      }
      if(Math.min(...changes)<28000)throw Error('Grips did not change '+f+changes);
    }
    res.push([f,sku,fit.error||'fitted']);
  }
  return res;
},files);
console.table(result);
await p.screenshot({path:'.qa/photo-fit-results.png',fullPage:true});
assert(result.filter(x=>x[0].startsWith('samples')&&x[2]==='fitted').length===8);
assert(result.filter(x=>x[0].startsWith('shop/photos')&&x[2]==='fitted').length===0);
}finally{await browser.close()}
