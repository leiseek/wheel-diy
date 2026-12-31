import {loadNodeRuntime} from '@php-wasm/node';
import {PHP} from '@php-wasm/universal';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const php=new PHP(await loadNodeRuntime('8.4',{emscriptenOptions:{processId:121}}));
const dir=new URL('../wp/refitial-preview/',import.meta.url);
php.mkdir('/plugin');php.mkdir('/plugin/assets');
for(const file of ['bind.js','bind.css','assets/runtime.js','refitial-preview.php'])php.writeFile('/plugin/'+file,readFileSync(new URL(file,dir)));
const catalog=JSON.parse(readFileSync(new URL('shop/catalog1.json',import.meta.url),'utf8'));
const products=catalog.filter(p=>p.permalink.startsWith('https://refitial.com/product/'));
assert.equal(new Set(products.map(p=>p.sku)).size,8);
assert.equal(products.length,8);
const [first,second,third]=products;
const primary=first.images[0];
const cases=[];
function check(name,sku,override,image,expected,noLarge=false) {
  cases.push({name,sku,override,image,expected,noLarge});
}
for(const product of catalog)check('catalog '+product.id,product.sku,'',product.images[0],product.sku);
for(const product of products){
  const image=product.images[0];
  check('legacy image name requires pixel match '+product.id,'new-sku','',image,'AUTO');
  check('new no SKU '+product.id,'','',{...image,src:'https://example.org/product/'+product.id+'.jpg'},'AUTO');
  check('approved photo '+product.id,'NEW','PHOTO:'+image.id,image,'PHOTO');
}
check('no large fallback','NEW','PHOTO:'+primary.id,primary,'PHOTO',true);
check('unfamiliar CDN photo','NEW','',{id:12,src:'https://example.org/any.jpg?d=2&w=400'},'AUTO');
check('SKU beats mismatched image',' '+second.sku.toLowerCase()+' ','',primary,second.sku);
check('override beats SKU and image',second.sku,' '+third.sku.toLowerCase()+' ',primary,third.sku);
check('override with new SKU','other',second.sku,null,second.sku);
check('unknown override blocks valid SKU',second.sku,'UNKNOWN',primary,null);
check('unknown override blocks valid photo','other','UNKNOWN',primary,null);
check('OFF blocks known SKU',second.sku,'OFF',primary,null);
check('OFF with new product','new','OFF',primary,null);
check('explicit photo on known SKU',first.sku,'PHOTO:'+primary.id,primary,'PHOTO');
check('stale approval resets to AUTO','other','PHOTO:123',primary,'AUTO');
check('stale approval resets to known SKU',second.sku,'PHOTO:123',primary,second.sku);
check('malformed approval resets to AUTO','other','PHOTO',primary,'AUTO');
check('no image','other','',null,null);
check('no image URL available','other','',{id:8,src:false},null);
check('missing approved URL','other','PHOTO:8',{id:8,src:false},null);
check('empty product','','',null,null);
check('product SKU cannot request photo by itself','PHOTO','',primary,'AUTO');
check('unknown override cannot trigger auto',second.sku,'AUTO',primary,null);
php.writeFile('/cases.json',JSON.stringify(cases));
const result=await php.run({code:`<?php
define('ABSPATH','/');
function add_action($k,$cb){if($k==='wp_enqueue_scripts')$GLOBALS['callback']=$cb;}
function is_product(){return true;}
function wc_get_product($id){
  return new class {
    function get_sku(){return $GLOBALS['case']['sku'];}
    function get_meta($key,$single){
      if($key!=='refitial_preview_model'||$single!==true)throw new Exception('Unexpected metadata lookup');
      return $GLOBALS['case']['override'];
    }
    function get_image_id(){return $GLOBALS['case']['image']['id']??0;}
  };
}
function wp_get_attachment_image_url($id,$size){
  global $case,$lookup;
  if($id!==$case['image']['id']) throw new Exception('Wrong attachment ID');
  $lookup[]=$size;
  if($size==='large')return $case['noLarge']?false:$case['image']['src'];
  if($size==='full')return $case['image']['src'];
  throw new Exception('Unexpected image size');
}
function get_queried_object_id(){return 96;}
function plugin_dir_url($f){return '/plugin/';}
function wp_enqueue_style(...$a){$GLOBALS['calls'][]=$a[0];}
function wp_enqueue_script(...$a){$GLOBALS['calls'][]=$a[0];}
function wp_json_encode($x,$flags){return json_encode($x,$flags);}
function wp_add_inline_script($k,$js,$pos){$GLOBALS['calls'][]=$js;}
require '/plugin/refitial-preview.php';
$test=[];
foreach(json_decode(file_get_contents('/cases.json'),true) as $case){
  $calls=[];$lookup=[];$callback();$test[]=[$calls,$lookup];
}
echo json_encode([PHP_VERSION,$test]);`});
const [version,values]=JSON.parse(result.text);
assert.equal(values.length,cases.length);
cases.forEach(({name,sku,expected,image,noLarge},i)=>{
  const [calls,lookup]=values[i];
  if(expected===null) return assert.deepEqual(calls,[],name);
  assert.equal(calls.length,4,name);
  assert.deepEqual(calls.slice(0,3),['refitial-preview-host','refitial-preview-runtime','refitial-preview-host'],name);
  const match=calls[3].match(/^window\.RefitialPreviewSettings = (.*);$/);
  assert(match,name);
  const settings={sku:expected,productSku:sku.trim().toUpperCase(),baseUrl:'/plugin/assets/'};
  if(expected==='AUTO'||expected==='PHOTO'){
    settings.photoUrl=image.src;
    assert.deepEqual(lookup,noLarge?['large','full']:['large'],name);
  }else assert.deepEqual(lookup,[],name);
  assert.deepEqual(JSON.parse(match[1]),settings,name);
});
console.log('PHP',version,'PASS',cases.length,'cases with stubbed WP/WC hooks including 24 catalog entries, content-based Auto, URL fallback, manual selections and image-bound approval');
process.exit(0);
