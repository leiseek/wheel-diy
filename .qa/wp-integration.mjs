// Run from the project root: node .qa/wp-integration.mjs
// Optional: WP_SCREENSHOTS=1 node .qa/wp-integration.mjs
// Requires local Chrome, .qa/node_modules/playwright-core and .qa/shop/pages/*.html.
// This replays cached markup, the original theme customizer JS/CSS, and the
// unmodified, built plugin files. All requests stay inside Playwright. It does
// not run PHP, start a server, load a live store page or submit any orders.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const plugin = resolve(here, '../wp/refitial-preview');
const screenshotDir = resolve(here, 'wp-shots');
const photos = process.env.WP_SCREENSHOTS === '1';
if (photos) mkdirSync(screenshotDir, {recursive:true});
const origin = 'https://refitial.invalid';
const base = '/wp-content/plugins/refitial-preview/';
const settingsUrl = origin + base + 'assets/';
const php = readFileSync(resolve(plugin, 'refitial-preview.php'),'utf8');
const cases = [
  // product ID, source image ID, starting shape, carbon, display, width, height, locale
  [96,89,'flat',true,false,390,844,'fr-FR'],
  [160,155,'flat',true,false,320,640,'de-DE'],
  [173,163,'flat',true,true,1440,940,'en-US'],
  [180,177,'flat',true,true,844,390,'en-US'],
  [193,188,'flat',true,true,1280,800,'fr-FR'],
  [205,196,'round',false,false,1024,768,'de-DE'],
  [252,262,'flat',false,false,414,896,'en-US'],
  [73,75,'square',false,false,390,844,'de-DE']
];
const locales = {en:'Wheel',de:'Lenkrad',fr:'Volant'};
const browser = await chromium.launch({channel:'chrome',headless:true});
console.log('Chrome',browser.version(),plugin);
// Use a re-encoded thumbnail at an arbitrary URL. The filename and SKU
// provide no information, so only the actual photo can match a template.
const resizer=await browser.newPage();
const renamedPhoto=Buffer.from(await resizer.evaluate(async input=>{
  const img=new Image();img.src='data:image/webp;base64,'+input;await img.decode();
  const cv=document.createElement('canvas');cv.width=cv.height=460;
  cv.getContext('2d').drawImage(img,0,0,460,460);
  return cv.toDataURL('image/jpeg',.88).split(',')[1];
},readFileSync(resolve(here,'shop/photos/155.webp'),'base64')),'base64');
await resizer.close();
const photoFixtures={
  autoKnown:['AUTO','model',renamedPhoto],
  autoUnknown:['AUTO','fallback','samples/89-base.webp'],
  photoApproved:['PHOTO','grips','samples/89-base.webp'],
  photoBare:['PHOTO','fallback','shop/photos/188.webp'],
  photoFailed:['PHOTO','fallback',null],
  autoFailed:['AUTO','fallback',null]
};
const failures = [];
const row = (html, pattern) => {
  const item = html.match(pattern);
  assert(item,'Cached product fixture no longer matches '+pattern);
  return item[0];
};
async function run([id,photo,shape,carbon,display,width,height,lang],mode='normal') {
  const tag = [id,lang,width+'×'+height,mode].join(' ');
  const mobile=width<=900;
  const ctx=await browser.newContext({
    viewport:{width,height},locale:lang,hasTouch:mobile,isMobile:mobile,
    reducedMotion:'reduce',serviceWorkers:'block'
  });
  const errors=[], requested=[], unexpected=[];
  try {
    const source = readFileSync(resolve(here,'shop/pages/'+id+'.html'),'utf8');
    const form = row(source, /<form class="cart"[\s\S]*?<\/form>/);
    const style = row(source, /<style id="refitial-customizer-css">[\s\S]*?<\/style>/);
    const script = row(source, /<script id="refitial-customizer-js">[\s\S]*?<\/script>/);
    const sku = source.match(/<span class="sku">([^<]+)<\/span>/)[1];
    assert(php.includes("'"+sku+"'"),'SKU missing from PHP allowlist '+sku);
    const settings = {sku:mode==='unknown'?'UNSUPPORTED':sku,baseUrl:settingsUrl};
    if (mode==='alias') settings.productSku='SAME-STRUCTURE-NEW-SKU';
    const fixture=photoFixtures[mode];
    if(fixture)Object.assign(settings,{sku:fixture[0],productSku:'NEW-SKU',photoUrl:origin+'/media/new-item-39.jpg'});
    let loaded=0;
    const markup = `<!doctype html><html lang="${lang}">
      <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <style>*,*::before,*::after{box-sizing:border-box}body{margin:0;font:16px/1.4 Arial,sans-serif}</style>
      <link rel="stylesheet" href="${base}bind.css">${style}</head>
      <body><div id="product-${id}" class="product">
      <div class="product-entry-wrapper"><div class="summary entry-summary">${form}
      <div class="product_meta"><span class="sku">${mode==='mismatch'?'OTHER':settings.productSku||settings.sku}</span></div></div></div>
      </div>${script}
      <script>
      window.checkoutEntries = () => Array.from(new FormData(document.querySelector('form.cart'),
        document.querySelector('button[name="add-to-cart"]')).entries());
      window.beforeEntries = checkoutEntries();
      window.beforeSvg = document.querySelector('svg.rcp');
      window.beforeRadios = Array.from(document.querySelectorAll('input[data-step-key]'));
      window.submissions = 0;
      document.addEventListener('submit', e => {e.preventDefault(); window.submissions++;});
      </script>
      ${mode==='absent'?'':'<script src="'+base+'assets/runtime.js"></script>'}
      <script>window.RefitialPreviewSettings = ${JSON.stringify(settings)};</script>
      <script src="${base}bind.js"></script></body></html>`;
    const page = await ctx.newPage();
    page.setDefaultTimeout(6500);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,180));});
    await ctx.route('**/*',async route=>{
      const req=route.request(), u=new URL(req.url());
      const file=u.pathname.slice(base.length);
      if(req.method()==='GET'&&u.origin===origin){
        if(fixture && u.href===settings.photoUrl){
          loaded++;
          if(!fixture[2])return route.fulfill({contentType:'image/jpeg',body:'broken'});
          if(Buffer.isBuffer(fixture[2]))return route.fulfill({contentType:'image/jpeg',body:fixture[2]});
          return route.fulfill({contentType:'image/webp',path:resolve(here,fixture[2])});
        }
        if(u.pathname==='/item')return route.fulfill({contentType:'text/html',body:markup});
        if(u.pathname==='/favicon.ico')return route.fulfill({status:204});
        if(u.pathname.startsWith(base)&&/^(bind\.(css|js)|assets\/(runtime\.js|(\d+|nappa|suede|materials)\.webp))$/.test(file)){
          requested.push(file);
          if(mode==='badImage'&&file==='assets/materials.webp') return route.fulfill({contentType:'image/webp',body:'broken'});
          if(mode==='emptyCss'&&file==='bind.css') return route.fulfill({contentType:'text/css',body:''});
          return route.fulfill({path:resolve(plugin,file)});
        }
      }
      unexpected.push(req.method()+' '+u.href);
      return route.abort();
    });
    await page.goto(origin+'/item');
    const el=s=>page.locator(s);
    const click=s=>mobile?el(s).tap():el(s).click();
    const fields=()=>page.evaluate(()=>Object.fromEntries(window.checkoutEntries()));
    const choice=async(key,value)=>{
      const selector='label:has(input[data-step-key="'+key+'"][value="'+value+'"])';
      await el(selector).evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
      if (mobile && key==='shape' && value==='round') {
        // Anchor feedback between the theme's sentinel and a collapsing host
        // can produce an endless scroll loop even without further user input.
        const samples=await page.evaluate(async()=>{
          const positions=[];
          for(let i=0;i<12;i++){
            await new Promise(r=>requestAnimationFrame(r));
            positions.push(scrollY);
          }
          return positions.slice(-6);
        });
        assert(Math.max(...samples)-Math.min(...samples)<2,'Unstable sticky preview '+samples.join(' / '));
      }
      await page.waitForTimeout(65);
      // The compact panel is shorter now. Bring the label back into the
      // unobstructed part of the viewport if its centre moved behind it.
      if(mobile) await el(selector).evaluate(node=>{
        const {x,y,width,height}=node.getBoundingClientRect();
        if(!node.contains(document.elementFromPoint(x+width/2,y+height/2))){
          node.scrollIntoView({block:'center',behavior:'instant'});
        }
      });
      await click(selector);
      assert.equal((await fields())['refitial_custom['+key+']'],value,key+' value');
    };
    const assertOriginal=async()=>{
      assert(await page.evaluate(()=>window.beforeSvg===document.querySelector('svg.rcp')&&
        window.beforeRadios.length===37&&window.beforeRadios.every(r=>r.isConnected&&r.form===document.querySelector('form.cart'))),
        'Original theme controls were replaced or disconnected');
      assert.equal(await page.evaluate(()=>window.submissions),0,'Unexpected submit');
      if(fixture)assert.equal(loaded,1,'featured image request count');
      assert.deepEqual(unexpected,[],'Unexpected requests');
      assert.deepEqual(errors,[],'JS / console errors');
    };
    if(fixture?fixture[1]==='fallback':(mode!=='normal' && mode!=='alias')){
      await page.waitForLoadState('load');
      await el('.rfp-host').waitFor({state:'detached'});
      assert.equal(await el('.rfp-host').count(),0);
      assert(await el('svg.rcp').isVisible(),'Original SVG missing after fallback');
      assert.deepEqual(await page.evaluate(()=>window.checkoutEntries()),await page.evaluate(()=>window.beforeEntries),'Fallback changed checkout fields');
      const price=Number(await el('#refitial-customizer').getAttribute('data-base-price'));
      assert.equal(await el('.rc-total-price').textContent(),'$'+price);
      await choice('heating','with-heating');
      assert.equal(await el('#rcp-heat-badge').getAttribute('opacity'),'1','Original JS stopped');
      assert.equal(await el('.rc-total-price').textContent(),'$'+(price+120));
      if(fixture)assert.deepEqual(requested.filter(s=>s.endsWith('.webp')),[],'Unexpected template loaded');
      await assertOriginal();
      console.log('PASS',tag,'original UI retained');return;
    }
    await el('.rfp-mounted .rfp-wheel').waitFor();
    const grips=fixture?.[1]==='grips';
    assert.deepEqual(requested.filter(s=>s.endsWith('.webp')).sort(),
      (grips?['materials']:[photo,'nappa','suede','materials']).map(n=>'assets/'+n+'.webp').sort(),'Unexpected assets');
    assert.equal(await el('.rfp-view').count(),grips?2:4);
    assert(await el('svg.rcp').isHidden());
    assert.equal(await el('.rfp-host').count(),1);
    assert.equal(await el('.rfp-host canvas').count(),2);
    assert(await el('.rfp-host canvas').evaluateAll(nodes=>nodes.every(c=>c.width===1254&&c.height===1254)));
    assert.equal(await el('.rfp-view[data-view=full]').textContent(),locales[lang.slice(0,2)]);
    const initial=await page.evaluate(()=>window.beforeEntries);
    assert.deepEqual(await page.evaluate(()=>window.checkoutEntries()),initial,'Mount changed checkout fields');
    assert.equal((await fields())['add-to-cart'],String(id));
    const price=Number(await el('#refitial-customizer').getAttribute('data-base-price'));
    assert.equal(await el('.rc-total-price').textContent(),'$'+price);

    const layout=async suffix=>{
      const result=await page.evaluate(()=>{
        const host=document.querySelector('.rfp-host').getBoundingClientRect();
        const note=document.querySelector('.rfp-note').getBoundingClientRect();
        const issues=[];
        for(const button of document.querySelectorAll('.rfp-view')){
          const b=button.getBoundingClientRect(),target=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
          if(b.top<host.top||b.left<host.left||b.right>host.right+.5||b.bottom>host.bottom+.5||
            !button.contains(target)||button.scrollWidth>button.clientWidth+1||b.height<18)issues.push(button.textContent);
        }
        if(note.bottom>host.bottom+.5)issues.push('disclaimer');
        if(host.left<-.5||host.right>innerWidth+.5||host.bottom>innerHeight+.5)issues.push('host');
        if(getComputedStyle(document.querySelector('.rc-preview')).position!=='sticky')issues.push('sticky');
        return {issues,size:[Math.round(host.width),Math.round(host.height)]};
      });
      assert.deepEqual(result.issues,[],suffix+' preview clipping, obstruction or overflow');
      if(photos) await el('.rfp-host').screenshot({path:resolve(screenshotDir,id+'-'+(fixture?mode+'-':'')+suffix+'.png')});
      return result.size.join('×');
    };
    const view=async name=>{
      await click('.rfp-view[data-view="'+name+'"]');
      assert.equal(await el('.rfp-view[aria-pressed=true]').getAttribute('data-view'),name);
      assert.equal(await el('.rfp-wheel').isVisible(),name!=='cover');
      assert.equal(await el('.rfp-cover').isVisible(),name==='cover');
    };
    // Compare the actual pixels in the unmodified runtime's wheel canvas.
    const snapshot=async()=>page.evaluate(()=>{
      const canvas=document.querySelector('.rfp-wheel');
      const bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      let changed=0,opaque=0,other=0,left=0,right=0;
      const next=new Uint32Array(bytes.buffer);
      for(let i=0;i<next.length;i++) {
        if(next[i]!==window.prevFrame?.[i]){
          changed++;
          if(window.prevFrame){
            const x=i%canvas.width,y=Math.floor(i/canvas.width);
            if((x>=250&&x<canvas.width-250)||y<350||y>921)other++;
            else if(x<250)left++;
            else right++;
          }
        }
        if(next[i]>>>24>127)opaque++;
      }
      window.prevFrame=next;
      return {changed,opaque,other,left,right};
    });
    const differs=async(key,value,expected=true)=>{
      await choice(key,value);
      const {changed,left,right,other}=await snapshot();
      assert.equal(changed>0,expected,key+' '+value+' changed '+changed+' pixels');
      if(grips && expected){
        assert.equal(other,0,'Unexpected change to top, center, or lower rim');
        const threshold=key==='grip-color'?28000:9000;assert(left>threshold && right>threshold,key+' '+value+' too few changed grip pixels '+left+'/'+right);
      }
    };
    // A live product page has a gallery above this section. Position the
    // customizer in view before checking whether its controls are covered.
    await el('.rc-sentinel').evaluate(s=>scrollBy(0,s.getBoundingClientRect().top-24));
    await page.waitForTimeout(120);
    const normal=await layout('full');
    const first=await snapshot();
    if(grips){
      assert.equal(await el('.rfp-panel').getAttribute('data-shape'),'photo');
      assert.equal(await el('.rfp-zoom').count(),0);
      assert(first.opaque>1500000,'Photo preview not rendered');
      await view('grip');await view('full');
      assert.deepEqual(await page.evaluate(()=>window.checkoutEntries()),initial,'Changing photo view changed order fields');
      await differs('grip-color','red');
      await differs('grip-material','perforated-leather');
      await differs('grip-material','smooth-leather');
      await differs('airbag-cover','alcantara',false);
      await differs('stripe','orange',false);
      await differs('stitching-color','blue',false);
      await differs('carbon-finish','matte',false);
      await differs('shape','flat-bottom',false);
      await differs('heating','with-heating',false);
      assert.equal(await el('.rc-total-price').textContent(),'$'+(price+120));
      assert.equal((await fields())['add-to-cart'],String(id));
      assert.equal(Object.keys(await fields()).length,initial.length);
      const compact=await layout('scrolled');
      await view('grip');await view('full');
      await assertOriginal();
      console.log('PASS',tag,'two grip-only views, center/controls/top unchanged',normal,'→',compact);
      return;
    }
    assert(first.opaque>200000&&first.opaque<1500000,'Canvas is blank or missing its transparent background');
    const zooms=el('.rfp-spokes .rfp-zoom');
    assert.equal(await zooms.count(),2);
    for(const i of [0,1]){
      const button=zooms.nth(i);
      const x=Number(await button.getAttribute('data-x'));
      assert(i===0 ? x<.35 : x>.65);
      if(mobile) await button.tap(); else await button.click();
      assert.equal(await el('.rfp-panel').getAttribute('data-view'),'controls');
      const pan=await el('.rfp-wheel').evaluate(e=>parseFloat(e.style.getPropertyValue('--rfp-x')));
      assert(i===0 ? pan>15 : pan< -15);
      // Close views may use a larger canvas. The full wheel comes back unchanged.
      const [pixels,wanted]=await el('.rfp-wheel').evaluate(c=>[c.width,c.clientWidth*3.5*devicePixelRatio]);
      assert.equal(pixels,wanted>1317?2508:1254,'zoomed canvas size');
      await view('full');
      assert.equal((await snapshot()).changed,0);
    }
    for(const name of ['grip','top','cover','full'])await view(name);
    assert.deepEqual(await page.evaluate(()=>window.checkoutEntries()),initial,'Changing view edited checkout data');
    await differs('shape','round',false);
    await differs('shape','flat-bottom',shape!=='square');
    await differs('grip-material','perforated-leather');
    await differs('grip-color','red');
    await differs('grip-material','smooth-leather');
    await differs('carbon-finish','matte',carbon);
    await differs('stitching-color','blue');
    await differs('stripe','orange',!display);
    await differs('airbag-cover','alcantara');
    assert(await el('.rfp-cover').isVisible(),'Automatic cover detail missing');
    await differs('airbag-cover','leather');
    await differs('airbag-cover','with-logo');
    await differs('airbag-cover','without-logo');
    await choice('heating','with-heating');
    assert(await el('.rfp-heated').isVisible(),'Missing heating indicator');
    assert.equal(await el('.rc-total-price').textContent(),'$'+(price+120));
    assert.equal(await el('#rcp-heat-badge').getAttribute('opacity'),'1');
    const compact=await layout('scrolled');
    for(const name of ['cover','top','grip','full'])await view(name);
    const note='Finish · 试样\n'+sku;
    await el('textarea[name="refitial_custom_note"]').fill(note);
    await el('input[name="quantity"]').fill('2');
    const result=await fields();
    assert.equal(result.quantity,'2');assert.equal(result.refitial_custom_note,note);
    assert.equal(result['add-to-cart'],String(id));
    assert.equal(Object.keys(result).length,initial.length);
    await choice('heating','without-heating');
    assert.equal(await el('.rc-total-price').textContent(),'$'+price);
    assert(await el('.rfp-heated').isHidden());
    await assertOriginal();
    console.log('PASS',tag,sku,photo+'.webp',normal,'→',compact,'$'+price,'→ $'+(price+120));
  } catch (e) {
    failures.push(tag);console.error('FAIL',tag,e.message,errors,unexpected);
  } finally {await ctx.close();}
}
try {
  await Promise.all([run(cases[1],'autoKnown'),run(cases[2],'photoApproved')]);
  await run(cases[0],'photoApproved');
  for(const mode of ['autoUnknown','photoBare','photoFailed','autoFailed'])await run(cases[2],mode);
  if(!process.env.WP_PHOTO_ONLY){
    for(let i=0;i<cases.length;i+=2)await Promise.all(cases.slice(i,i+2).map(c=>run(c)));
    await run(cases[3],'alias');
    for(const mode of ['absent','mismatch','unknown','emptyCss','badImage'])await run(cases[2],mode);
  }
} finally {await browser.close();}
assert.deepEqual(failures,[],'Failed cases');
console.log('PASS 7 featured-image cases'+(process.env.WP_PHOTO_ONLY?'':', 8 product pages, 1 aliased SKU and 5 fallback scenarios'));
