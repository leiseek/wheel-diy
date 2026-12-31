import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:560,height:630}});
page.setDefaultTimeout(6200);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',route=>{
 const filename=new URL(route.request().url()).pathname.slice(1);
 if (!filename)return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="zh"><head><meta charset="utf-8"></head><body>
 <div id="postimagediv"><input id="_thumbnail_id" value="10"></div><input id="_sku" value="NEW">
 <select id="refitial_preview_model"><option value="">Auto</option><option value="PHOTO">Photo</option><option value="OFF">OFF</option><option value="REF-OHC-03001">BMW E46</option></select>
 <div id="rfp-photo-fit" data-current-id="10" data-current-url="/p10.webp" data-base-url="/assets/" data-approved-id=""></div>
 <script>window.wp={media:{attachment:(id)=>({get:(k)=>k==='url'?'/p'+id+'.webp':undefined})}}</script>
 <script src="/assets/runtime.js"></script><script src="/photo-admin.js"></script></body></html>`});
 const photos={'p10.webp':'shop/photos/155.webp','p11.webp':'samples/89-base.webp','p12.webp':'shop/photos/197.webp','p13.webp':'shop/photos/188.webp'};
 if(photos[filename])return route.fulfill({path:resolve('.qa/'+photos[filename])});
 return route.fulfill({path:resolve('wp/refitial-preview/'+filename)});
});
await page.goto('https://qa.invalid/');
const label=page.locator('[role=status]'),stamp=page.locator('[name=refitial_photo_id]'),mode=page.locator('select');
const wait=text=>page.getByText(text,{exact:false}).waitFor();
const change=n=>page.evaluate(n=>{document.getElementById('postimagediv').innerHTML='<input id="_thumbnail_id" value="'+n+'">';},n);
await wait('主图匹配 · Mercedes');
assert.equal(await stamp.inputValue(),'');
await change(11);await wait('新款试配');assert(await page.locator('button').isVisible());
await page.screenshot({path:'.qa/photo-editor.png'});
await page.locator('button').click();
assert.equal(await mode.inputValue(),'PHOTO');assert.equal(await stamp.inputValue(),'11');
await change(12);await wait('完整方向盘');
assert.equal(await stamp.inputValue(),'');assert.equal(await mode.inputValue(),'');
assert.equal(await page.locator('canvas').count(),0);
await change(11);await change(13);await wait('Ford Focus');await page.waitForTimeout(180);
assert.equal(await stamp.inputValue(),'');assert.equal(await mode.inputValue(),'');
assert.equal(await page.locator('canvas').count(),1);
await mode.selectOption('OFF');await wait('已选择原预览');assert.equal(await page.locator('canvas').count(),0);
await mode.selectOption('REF-OHC-03001');await wait('指定模板');
await change(0);await mode.selectOption('');await wait('先设置商品主图');
assert.deepEqual(errors,[]);
console.log('PASS classic product editor JS, exact image / new grip fit / opt-in / replace / race / disabled / override / blank.');
}finally{await browser.close()}
