// node .qa/models.mjs [path/to/index.html]
// Compare the offline build to the captured English WooCommerce catalog.
import assert from 'node:assert/strict';
import {mkdir, readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const url=process.argv[2] ? pathToFileURL(resolve(process.argv[2])).href
  : new URL('../refitial-customizer-standalone/index.html',import.meta.url).href;
const catalog=JSON.parse(await readFile(new URL('./shop/catalog1.json',import.meta.url),'utf8'));
const products=catalog.filter(p=>p.permalink.startsWith('https://refitial.com/product/'))
  .sort((a,b)=>(a.id===96?-1:b.id===96?1:a.id-b.id));
const skus=products.map(p=>p.sku);
assert.equal(products.length,8);
assert.equal(new Set(skus).size,8);
const renders=fileURLToPath(new URL('./renders/',import.meta.url));
await mkdir(renders,{recursive:true});
const failures=[];
const browser=await chromium.launch({channel:'chrome',headless:true});

// Compare the rendered pixels, not UI labels, hover styles or view-camera motion.
// Flood-fill on the alpha channel catches a detached center floating in a rim.
function readFrame(canvas,{baseline=false,store=false}){
  const n=240;
  const sample=document.createElement('canvas');
  sample.width=sample.height=n;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(canvas,0,0,n,n);
  const rgba=ctx.getImageData(0,0,n,n).data;
  if(store){window.__qaBefore=rgba;return;}
  if(!baseline) {
    let changed=0;
    const old=window.__qaBefore;
    for(let i=0;i<rgba.length;i+=4) {
      if(Math.max(rgba[i+3],old[i+3])<32) continue;
      const delta=Math.abs(rgba[i]-old[i])+Math.abs(rgba[i+1]-old[i+1])+Math.abs(rgba[i+2]-old[i+2]);
      if(delta>=8) changed++;
    }
    return changed;
  }
  const opaque=i=>rgba[i*4+3]>90;
  const mid=n/2*n+n/2;
  let min=n,max=0;
  const seen=new Uint8Array(n*n),todo=[];
  if(opaque(mid)){todo.push(mid);seen[mid]=1;}
  while(todo.length){
    const p=todo.pop(),x=p%n;
    min=Math.min(min,x);max=Math.max(max,x);
    for(const q of [p-1,p+1,p-n,p+n]){
      if(q<0||q>=n*n||seen[q]||Math.abs(q%n-x)>1||!opaque(q)) continue;
      seen[q]=1;todo.push(q);
    }
  }
  const full=sample.toDataURL();
  // Include lateral connections and the hub, but not the outermost grip.
  ctx.clearRect(0,0,n,n);
  ctx.drawImage(canvas,canvas.width*.21,canvas.height*.31,canvas.width*.58,canvas.height*.4,0,0,n,n);
  return {full,center:sample.toDataURL(),centerAlpha:rgba[mid*4+3],left:min/n,right:max/n};
}

async function verify(width,height){
  const mobile=width<600;
  const context=await browser.newContext({
    viewport:{width,height},hasTouch:mobile,isMobile:mobile,
    deviceScaleFactor:mobile?2:1,reducedMotion:'reduce'
  });
  try{
    const page=await context.newPage();
    page.setDefaultTimeout(8000);
    const report=error=>failures.push(width+'px '+String(error).slice(0,650));
    page.on('pageerror',report);
    page.on('console',msg=>{if(msg.type()==='error') report(msg.text());});
    page.on('requestfailed',r=>report('failed request '+r.url().slice(0,160)));
    await context.route(/^https?:/i,r=>r.abort());
    await page.goto(url);
    const preview=page.locator('.rc-preview').first();
    const picker=page.locator('select.rc-profile');
    const canvas=preview.locator('canvas.rcp');
    const pad=preview.locator('canvas.rc-pad');
    const radios=key=>page.locator('input[type=radio][data-step-key="'+key+'"]');
    const click=loc=>mobile?loc.tap():loc.click();
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    const first=page.locator('.rc-ready');
    await first.waitFor();
    assert.equal(await picker.inputValue(),'REF-OHC-03001','default BMW E46 profile');
    assert.deepEqual(await picker.locator('option').evaluateAll(os=>os.map(o=>o.value).sort()),[...skus].sort());
    const checkPrice=async product=>{
      const base=Number(product.prices.price)/(10**product.prices.currency_minor_unit);
      const {totals,extra}=await page.evaluate(()=>({
        totals:[...document.querySelectorAll('.rc-total-price')].map(el=>Number(el.textContent.replace(/[^.\d]/g,''))),
        extra:[...document.querySelectorAll('.refitial-customizer input[data-step-key]:enabled:checked')].reduce((n,r)=>n+Number(r.dataset.price||0),0)
      }));
      assert(totals.length&&totals.every(n=>n===base+extra),'expected USD '+(base+extra)+', got '+totals);
    };
    const checkStep=async(key,hidden,checkDisabled=true)=>{
      const step=page.locator('.rc-step[data-step="'+key+'"]');
      assert.equal(await step.count(),1,key+' section');
      assert.equal(await step.isVisible(),!hidden,key+' visibility');
      if(checkDisabled) {
        const disabled=await radios(key).evaluateAll(els=>els.map(el=>el.matches(':disabled')));
        assert(disabled.length&&disabled.every(flag=>flag===hidden),key+' disabled state');
      }
    };
    async function choose(product){
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await picker.selectOption(product.sku);
      assert.equal(await picker.inputValue(),product.sku);
      await first.waitFor();
      await settle();
      if(await preview.getAttribute('data-view')!=='full') {
        await click(preview.locator('button[data-view=full]'));
      }
      await checkPrice(product);
      await checkStep('stripe',[173,180,193].includes(product.id));
      await checkStep('carbon-finish',[205,252,73].includes(product.id));
      if(product.id===73) await checkStep('shape',true,false);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
    }
    const frames=new Map();
    for(const product of products){
      try{
        await choose(product);
        const frame=await canvas.evaluate(readFrame,{baseline:true});
        await page.screenshot({path:resolve(renders,product.sku+'-'+width+'.png'),animations:'disabled'});
        const groups=preview.locator('button.rfp-zoom');
        assert.equal(await groups.count(),2,'expected two control banks');
        for(const side of [0,1]){
          const button=groups.nth(side);
          const texture=await button.evaluate(b=>{
            const ctx=document.querySelector('canvas.rcp').getContext('2d');
            const p=ctx.getImageData(b.dataset.x*1254-65,b.dataset.y*1254-50,130,100).data;
            let n=0;for(let i=0;i<p.length;i+=4)if(p[i]>152&&p[i+3]>230)n++;
            return n;
          });
          assert(texture>16,'missing control legends '+side+' '+texture);
          await click(button);
          assert.equal(await preview.getAttribute('data-view'),'controls','switch zoom');
          await click(preview.locator('button[data-view=full]'));
        }
        assert(frame.centerAlpha>90,'empty center');
        assert(frame.left<.2 && frame.right>.8,'center disconnected from grips, connected bounds '+frame.left+'..'+frame.right);
        for(const [sku,other] of frames){
          assert(frame.full!==other.full,'same wheel pixels as '+sku);
          assert(frame.center!==other.center,'same hub and spokes as '+sku);
        }
        frames.set(product.sku,frame);
      } catch(e){report(product.sku+' initial '+e.message);}
    }
    async function change(key,values,cover=false){
      const checked=radios(key).and(page.locator(':checked'));
      const old=await checked.inputValue();
      const next=values.find(value=>value!==old);
      const label=page.locator('label.rc-opt').filter({has:radios(key).and(page.locator('[value="'+next+'"]'))});
      const layer=cover?pad:canvas;
      await layer.evaluate(readFrame,{store:true});
      await label.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await settle();
      await click(label);
      await settle();
      assert.equal(await checked.inputValue(),next,key+' selected');
      if(cover) {
        assert.equal(await preview.getAttribute('data-view'),'cover',key+' view');
        assert.equal(await preview.locator('button[data-view=cover]').getAttribute('aria-pressed'),'true',key+' cover tab');
        assert(await pad.isVisible(),key+' cover not visible');
      }
      const changed=await layer.evaluate(readFrame,{});
      assert(changed>12,key+' changed only '+changed+' sampled pixels');
    }
    for(const product of products){
      try{
        await choose(product);
        await change('grip-color',['red','blue']);
        await change('grip-material',['perforated-leather','alcantara']);
        await change('stitching-color',['white','red']);
        await change('airbag-cover',['alcantara','leather'],true);
        await change('airbag-logo',['without-logo','with-logo'],true);
        await click(page.locator('.rc-review'));
        await settle();
        assert.equal(await preview.getAttribute('data-view'),'full','review view');
        const visible=await page.evaluate(()=>{
          const edit=document.querySelector('.rc-edit');
          const r=edit.getBoundingClientRect();
          return edit.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        });
        assert(visible,'review is obscured');
        await checkPrice(product);
        console.log('PASS',width,product.sku,'options, pixel changes, cover and review');
      } catch(e){report(product.sku+' interaction '+e.message);}
    }
    console.log(width,'distinct connected wheels',frames.size,'of',products.length);
  }finally{await context.close();}
}
try{
  await Promise.all([verify(1440,940),verify(390,844)]);
}finally{await browser.close();}
if(failures.length){
  console.error(failures.join('\n'));
  process.exitCode=1;
} else console.log('PASS catalog checks. Screenshots in',renders);
