(() => {
  'use strict';
  const root=document.getElementById('rfp-photo-fit');
  const choice=document.getElementById('refitial_preview_model');
  const runtime=window.RefitialPreview;
  if (!root||!choice||!runtime) return;
  const zh=document.documentElement.lang.toLowerCase().startsWith('zh');
  const t=(en,cn)=>zh?cn:en;
  const warnings={
    size:t('Use a complete image at least 440 pixels on each side.','请用宽高都至少 440 像素的完整照片。'),
    angle:t('A matching template or straight-on wheel photo is needed.','请用方向盘摆正的正面照，或指定合适的模板。'),
    crop:t('Show the whole wheel with space around it on a light background.','请用浅色背景，保留完整方向盘和四周留白。'),
    hub:t('Check the center. Use an assembled front photo with the original controls fitted.','请检查中间区域。请使用装好按键和中盖的正面照。'),
    load:t('Cannot read this image. Check the media library and CDN permissions.','无法读取主图，请检查媒体库及 CDN 图片读取权限。')
  };
  function add(tag,text){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    root.appendChild(el);
    return el;
  }
  root.style.cssText='margin:4px 16px 18px;max-width:470px;line-height:1.6;clear:both';
  const status=add('div');
  status.setAttribute('role','status');
  const scene=add('div');
  const accept=add('button',t('Use this grip preview','使用这张主图预览握把'));
  accept.className='button';accept.type='button';accept.style.display='none';
  const approval=add('input');
  approval.type='hidden';approval.name='refitial_photo_id';approval.value='';
  const opt=choice.querySelector('option[value="PHOTO"]');
  const currentId=()=>Number(document.querySelector('#_thumbnail_id')?.value??root.dataset.currentId)||0;
  const skuBox=document.getElementById('_sku');
  const asset=file=>runtime.readImage(root.dataset.baseUrl+file+'.webp');
  let lastId=Number(root.dataset.currentId),job=0,candidate=0;

  // When WordPress replaces the featured image metabox, use the new attachment's
  // large rendition, not the editor's small and sometimes cropped thumbnail.
  async function imageUrl(id){
    if(id===Number(root.dataset.currentId)&&root.dataset.currentUrl)return root.dataset.currentUrl;
    const attachment=window.wp?.media?.attachment?.(id);
    if(!attachment)return null;
    if(!attachment.get('url'))await attachment.fetch();
    return attachment.get('sizes')?.large?.url || attachment.get('url');
  }
  const confirm=id=>{
    choice.value='PHOTO';approval.value=String(id);
    status.textContent=t('Grip preview selected. Verify both sides, then save the product.','已选主图握把预览，请检查左右两侧并保存商品。');
    accept.style.display='none';
  };
  accept.addEventListener('click',()=>{
    if(candidate>0 && candidate===currentId())confirm(candidate);
  });
  async function refresh(){
    const id=currentId(), serial=++job;
    if (lastId!==id && choice.value==='PHOTO')choice.value='';
    const fresh=()=>serial===job && currentId()===id;
    lastId=id;
    approval.value='';candidate=0;accept.style.display='none';
    if(opt)opt.disabled=true;
    scene.replaceChildren();
    const mode=choice.value,sku=(skuBox?.value||'').trim().toUpperCase();
    const selected=mode||(runtime.names[sku]?sku:'');
    if(selected==='OFF'){
      status.textContent=t('The original preview is active.','已选择原预览。');return;
    }
    if(runtime.names[selected]){
      status.textContent=(mode?t('Selected template · ','指定模板 · '):t('SKU match · ','SKU 匹配 · '))+runtime.names[selected];
      return;
    }
    if(!(id>0)){
      status.textContent=t('Set a featured image to check the fit.','请先设置商品主图。');return;
    }
    status.textContent=t('Checking the featured image…','正在分析商品主图…');
    try {
      const url=await imageUrl(id);
      if(!url)throw new Error('No image URL');
      const image=await runtime.readImage(url);
      if(!fresh())return;
      const canvas=document.createElement('canvas');
      const result=await runtime.inspect(image,canvas,asset,mode==='PHOTO');
      if(!fresh())return;
      if(result.error) {
        status.textContent=warnings[result.error]+' '+t('The original preview will be kept.','保留原预览。');
        if(mode==='PHOTO')choice.value='';
        return;
      }
      canvas.style.cssText='display:block;width:100%;max-width:300px;height:auto;margin:10px 0;background:#f6f7f7;border-radius:8px';
      canvas.setAttribute('aria-label',t('Test fit with red grips','红色握把试配示意'));
      scene.appendChild(canvas);
      if(result.kind==='model'){
        status.textContent=t('Image match · ','主图匹配 · ')+result.name+t(' · Red test color only.',' · 红色仅用于试色。');
      }else{
        candidate=id;
        if(opt)opt.disabled=false;
        if(mode==='PHOTO')confirm(id);
        else {
          status.textContent=t('New design. Check the red grip areas and installed controls. Only grip color and material will change. The original preview stays active until you approve.','新款试配。请检查红色区域及按键。仅预览握把颜色和材质，确认前保留原预览。');
          accept.style.display='inline-block';
        }
      }
    }catch{
      if(!fresh())return;
      status.textContent=warnings.load;
    }
  }
  choice.addEventListener('change',refresh);
  skuBox?.addEventListener('change',refresh);
  const mediaBox=document.getElementById('postimagediv');
  function changed(){if(currentId()!==lastId)refresh();}
  if(mediaBox) new MutationObserver(changed).observe(mediaBox,{childList:true,subtree:true,attributes:true,attributeFilter:['value']});
  document.addEventListener('change',e=>{if(e.target.id==='_thumbnail_id')changed();});
  refresh();
})();
