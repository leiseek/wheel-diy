import {loadNodeRuntime} from '@php-wasm/node';
import {PHP} from '@php-wasm/universal';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const php=new PHP(await loadNodeRuntime('8.4',{emscriptenOptions:{processId:123}}));
php.writeFile('/preview.php',readFileSync(new URL('../wp/refitial-preview/refitial-preview.php',import.meta.url)));
php.mkdir('/assets');
php.writeFile('/assets/runtime.js','');
php.writeFile('/photo-admin.js','');
const result=await php.run({code:`<?php
define('ABSPATH','/');
function add_action($k,$cb){$GLOBALS['hooks'][$k]=$cb;}
function current_user_can($action,$id){return $action==='edit_post' && $id===96 && $GLOBALS['authorized'];}
function wp_verify_nonce($n,$action){return $action==='refitial_preview_edit' && $n==='ok';}
function wp_nonce_field($action,$name,$referer){$GLOBALS['nonce']=[$action,$name];}
function woocommerce_wp_select($field){$GLOBALS['select']=$field;}
function sanitize_text_field($value){return $value;}
function wp_unslash($s){return $s;}
function esc_url($s){return htmlspecialchars($s);}
function plugin_dir_url($file){return '/plugin/';}
function wp_enqueue_script($handle,$src,$deps,$ver,$footer){$GLOBALS['scripts'][]=[$handle,$src,$deps,$footer];}
function wp_get_attachment_image_url($id,$size){
  if(!in_array($id,[42,43],true))return false;
  return "/media/$id-$size.jpg?x=1&y=2";
}
$product_object = new class {
  public $meta=['refitial_preview_model'=>'REF-OHC-03001'];
  public $image=42;
  function get_id(){return 96;}
  function get_image_id(){return $this->image;}
  function get_meta($k,$single){return $this->meta[$k] ?? '';}
  function delete_meta_data($k){unset($this->meta[$k]);}
  function update_meta_data($k,$value){$this->meta[$k]=$value;}
};
require '/preview.php';
function render_editor(){
  global $scripts,$select,$hooks;
  $scripts=[];
  ob_start();
  $hooks['woocommerce_product_options_general_product_data']();
  return [$select,ob_get_clean(),$scripts];
}
function save_choice($value,$extra=[],$token='ok',$allowed=true){
  global $hooks,$authorized,$product_object;
  $authorized=$allowed;
  $_POST=['refitial_preview_model'=>$value,'_refitial_preview_nonce'=>$token]+$extra;
  $hooks['woocommerce_admin_process_product_object']($product_object);
  return $product_object->get_meta('refitial_preview_model',true);
}
$before=render_editor();
$states=[];
foreach([['REF-T9-03001','bad',true],['REF-T9-03001','ok',false],['ref-t9-03001','ok',true],['unknown','ok',true],['OFF','ok',true],['','ok',true]] as [$value,$token,$allowed]){
  $states[]=save_choice($value,[],$token,$allowed);
}
$reject=[];
foreach(['','0','-42','abc','42.0','42x','042','+42','42 ','999',[],['42'],'184467440737095516160'] as $id) {
  $reject[]=save_choice('PHOTO',['refitial_photo_id'=>$id,'_thumbnail_id'=>$id]);
}
$reject[]=save_choice('PHOTO');
$reject[]=save_choice('PHOTO:42');
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'42','_thumbnail_id'=>'43']);
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'43']);
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'42','_thumbnail_id'=>'-1']);
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'42','_thumbnail_id'=>['42']]);
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'42'],'bad');
$reject[]=save_choice('PHOTO',['refitial_photo_id'=>'42'],'ok',false);
$approve=save_choice('PHOTO',['refitial_photo_id'=>'42']);
$active=render_editor();
$notApproved=save_choice('PHOTO',['refitial_photo_id'=>'','_thumbnail_id'=>'43']);
$product_object->image=43;
$changed=render_editor();
$product_object->image=42;
$newApproval=save_choice('PHOTO',['refitial_photo_id'=>'43','_thumbnail_id'=>'43']);
$product_object->image=43;
$updated=render_editor();
$clear=save_choice('');
$product_object->image=0;
$empty=render_editor();
echo json_encode(compact('before','nonce','states','reject','approve','active','notApproved','changed','newApproval','updated','clear','empty'));`});
const data=JSON.parse(result.text);
const [field,dom,scripts]=data.before;
assert.equal(field.id,'refitial_preview_model');
assert.equal(field.value,'REF-OHC-03001');
assert.equal(Object.keys(field.options).length,11);
assert(field.options.PHOTO.includes('grips only'));
assert.deepEqual(data.nonce,['refitial_preview_edit','_refitial_preview_nonce']);
assert.deepEqual(data.states,['REF-OHC-03001','REF-OHC-03001','REF-T9-03001','REF-T9-03001','OFF','']);
assert.deepEqual(scripts,[
  ['refitial-preview-runtime','/plugin/assets/runtime.js',[],true],
  ['refitial-preview-admin','/plugin/photo-admin.js',['refitial-preview-runtime'],true]
]);
assert(dom.includes('id="rfp-photo-fit"'));
assert(dom.includes('data-current-id="42"'));
assert(dom.includes('data-approved-id=""'));
assert(dom.includes('data-current-url="/media/42-large.jpg?x=1&amp;y=2"'));
assert(dom.includes('data-base-url="/plugin/assets/"'));
assert.deepEqual(data.reject,Array(data.reject.length).fill(''));
assert.equal(data.approve,'PHOTO:42');
assert.equal(data.active[0].value,'PHOTO');
assert(data.active[1].includes('data-approved-id="42"'));
assert.equal(data.notApproved,'PHOTO:42');
assert.equal(data.changed[0].value,'');
assert(data.changed[1].includes('data-approved-id=""'));
assert.equal(data.newApproval,'PHOTO:43');
assert.equal(data.updated[0].value,'PHOTO');
assert(data.updated[1].includes('data-approved-id="43"'));
assert.equal(data.clear,'');
assert(data.empty[1].includes('data-current-id="0"'));
assert(data.empty[1].includes('data-current-url=""'));
console.log('PASS WooCommerce editor markup, script dependencies, 8 choices, image change and removal, Auto, OFF, image-bound PHOTO and',data.reject.length,'invalid approvals blocked');
process.exit(0);
