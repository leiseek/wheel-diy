import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
for(const width of [1270,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?910:800}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
  p.setDefaultTimeout(4000);
  await p.goto(pathToFileURL(resolve('refitial-customizer-standalone/photo-check.html')).href);
  const status=()=>p.locator('figure').getAttribute('data-kind');
  const ready=t=>p.locator('figure[data-kind="'+t+'"]').waitFor();
  await p.waitForTimeout(500);
  console.log(width,await status(),await p.locator('h1').textContent(),errors);
  await p.screenshot({path:'.qa/photo-lab-'+width+'.png',fullPage:true});
  await ready('photo');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const stamp=()=>p.locator('canvas').evaluate(c=>c.toDataURL('image/webp',.6).length);
  const orig=await stamp();
  await p.getByText('蓝色绒面').click();assert.notEqual(await stamp(),orig);
  await p.getByText('原始主图').click();assert(await p.locator('canvas').isHidden());
  await p.getByText('试配效果').click();assert(await p.locator('canvas').isVisible());
  await p.getByText('已登记主图',{exact:true}).click();await ready('model');
  assert.match(await p.locator('h1').textContent(),/W205/);
  await p.getByText('裸骨架图').click();await ready('review');
  await p.locator('input').setInputFiles('.qa/shop/photos/196.webp');await ready('model');
  assert.match(await p.locator('h1').textContent(),/E90/);
  await p.locator('input').setInputFiles('.qa/samples/89-base.webp');await ready('photo');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('PASS',width,'offline drag/upload file inspector, template and unknown preview, rejection, material and comparison');
}
}finally{await browser.close()}
