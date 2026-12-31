/* Live configuration, pricing, detail views and standalone demo actions. */
document.addEventListener('DOMContentLoaded',function(){
  'use strict';
  const box=document.querySelector('.refitial-customizer');
  const $=selector=>document.querySelector(selector);
  const pv=box.querySelector('.rc-preview'), stage=pv.querySelector('.rc-stage');
  const art=pv.querySelector('.rc-art');
  const positionSwitches=addSwitchZoom(art,null,(x,y)=>{
    view('controls',x,y);
    pv.querySelector('[data-view="full"]').focus({preventScroll:true});
  });
  const canvas=pv.querySelector('.rcp'), note=box.querySelector('textarea');
  const samples=$('#rc-samples');
  const pad=pv.querySelector('.rc-pad'), leather=$('#rc-pad-leather'), suede=$('#rc-pad-alcantara');
  const picker=box.querySelector('.rc-profile');
  const gallery=box.querySelector('.rc-gallery'), expand=pv.querySelector('.rc-expand');
  const summary=box.querySelector('.rc-summary'), cart=box.querySelector('.rc-cart');
  let base=Number(box.dataset.basePrice)||0;
  const money=n=>(CONFIG.product.currency||'$')+n.toFixed(2).replace(/\.00$/,'');
  const selected=()=>Array.from(box.querySelectorAll('input[data-step-key]:checked:enabled'));
  box.style.setProperty('--rc-atlas','url("'+samples.src+'")');
  let draw,state,drawPad,profile,activePlate;
  const lookup=()=>MODELS.find(m=>m.sku===(picker?.value||CONFIG.product.profile))||MODELS[0];
  // Keep each demonstrator's selections independent when comparing models.
  const builds=new Map();
  function chooseProduct(reset=false) {
    if(profile && !reset) builds.set(profile.sku,Object.fromEntries(
      [...box.querySelectorAll('input[data-step-key]:checked')].map(r=>[r.dataset.stepKey,r.value])
    ));
    profile=lookup();
    positionSwitches(profile);
    box.querySelector('.rc-caption').textContent=profile.switches==='tesla'
      ? 'Installed view · Reuse your factory scroll wheels. Tap to zoom.'
      : 'Tap the controls to zoom. Button layout varies by vehicle and trim.';
    if(reset) builds.delete(profile.sku);
    const saved=builds.get(profile.sku);
    const defaults={...CONFIG.defaults,shape:profile.shape==='flat'?'flat-bottom':'round',
      'grip-material':profile.suede?'alcantara':profile.smooth?'smooth-leather':'perforated-leather',
      stripe:profile.smooth?'none':'red','stitching-color':profile.smooth?'grey':'red'};
    for(const radio of box.querySelectorAll('input[data-step-key]')){
      const key=radio.dataset.stepKey;
      radio.checked=radio.value===(saved?.[key]||defaults[key]) || (!defaults[key] && !saved && radio.defaultChecked);
    }
    let n=0;
    for(const step of box.querySelectorAll('.rc-step')){
      const key=step.dataset.step;
      const off=(key==='stripe'&&!!profile.display)||(key==='shape'&&profile.shape==='square')||
        (key==='carbon-finish'&&!profile.carbon)||(key==='heating'&&!!profile.heated);
      step.hidden=off;
      step.querySelectorAll('input').forEach(input=>input.disabled=off);
      if(!off) step.querySelector('.rc-num').textContent=String(++n).padStart(2,'0');
    }
    base=profile.price;box.dataset.basePrice=base;
    box.querySelector('.rc-title').textContent=profile.title;
    document.title=profile.name+' — '+profile.title+' · Refitial';
    pv.classList.toggle('rc-square',profile.shape==='square');
    render();
  }
  function readState(radios){
    const st={shape:profile.shape,material:'alcantara',grip:'#111111',finish:'gloss',stitch:'#111111',stripe:null,
      cover:'cover-leather',logo:false,heat:!!profile.heated,profile:profile.sku};
    radios.forEach(({dataset:d})=>{
      const p=d.preview,c=d.color;
      switch(d.stepKey){
        case 'shape': st.shape=p||'round';break;
        case 'grip-material': st.material=p||'smooth-leather';break;
        case 'grip-color': if(c) st.grip=c;break;
        case 'carbon-finish': st.finish=p||'gloss';break;
        case 'stitching-color': if(c) st.stitch=c;break;
        case 'stripe': st.stripe=p==='stripe-none'?null:(c||'#FF5C00');break;
        case 'airbag-cover': st.cover=p||'cover-leather';break;
        case 'airbag-logo': st.logo=p==='logo';break;
        case 'heating': st.heat=p==='heating-on';break;
      }
    });
    return st;
  }
  function preview(radios) {
    state=readState(radios);
    pv.classList.toggle('rc-flat',state.shape==='flat');
    pv.classList.toggle('rc-heat',state.heat);
    pv.querySelector('.rc-heated').hidden=!state.heat;
    canvas.setAttribute('aria-label',profile.name+', '+radios.map(r=>r.dataset.stepLabel+' '+r.dataset.label).join(', '));
    if(!drawPad) return;
    if(activePlate!==profile.id){
      const photo=$('#rc-photo-'+profile.id);
      draw=createWheel(canvas,photo,samples,profile);
      activePlate=profile.id;
    }
    drawPad(state,profile);
    sharpen();
    draw(state,pad);
  }
  // Give the canvas the pixels that this zoom and screen can show.
  const zoom={grip:2.9,carbon:3.35,controls:3.55};
  function sharpen(){
    if(canvas.clientWidth) draw?.sharpen(canvas.clientWidth*(zoom[pv.dataset.view]||1)*(window.devicePixelRatio||1));
  }
  function updateList(radios){
    const rows=document.createDocumentFragment();
    function row(key,value){
      const term=document.createElement('dt'),desc=document.createElement('dd');
      term.textContent=key;desc.textContent=value;
      rows.append(term,desc);
    }
    row('Model',profile.name);
    if(profile.shape==='square') row('Shape','Square');
    if(profile.display) row('12 o’clock','LED display');
    if(profile.heated) row('Heating Function','Included');
    for(const {dataset:d} of radios){
      row(d.stepLabel,d.label+(Number(d.price)>0?' +'+money(Number(d.price)):''));
    }
    if(note?.value.trim()) row('Note',note.value.trim());
    box.querySelectorAll('.rc-summary-list').forEach(list=>list.replaceChildren(rows.cloneNode(true)));
  }
  function render(){
    const radios=selected();
    let total=base;
    for(const r of radios){
      total+=Number(r.dataset.price)||0;
      const text=r.closest('.rc-step').querySelector('.rc-selection');
      if(text) text.textContent=r.dataset.label;
    }
    document.querySelectorAll('.rc-total-price').forEach(el=>el.textContent=money(total));
    updateList(radios);
    preview(radios);
  }
  picker?.addEventListener('change',()=>{chooseProduct();view('full');});
  box.addEventListener('change',e=>{
    if(e.target.type!=='radio') return;
    render();
    const key=e.target.dataset.stepKey;
    if(key==='airbag-cover'||key==='airbag-logo') {view('cover');return;}
    if(pv.dataset.view==='cover' && key!=='stitching-color') {view('full');return;}
    if(pv.dataset.view!=='full' && pv.dataset.view!=='cover'){
      if(key==='shape') view('full');
      if(key==='stripe') view('carbon');
      if(key==='carbon-finish' && pv.dataset.view!=='carbon') view('carbon');
      if(['grip-material','grip-color','stitching-color'].includes(key) && pv.dataset.view!=='grip') view('grip');
    }
  });
  note?.addEventListener('input',()=>updateList(selected()));
  chooseProduct();
  Promise.all([...document.querySelectorAll('#rc-assets img')].map(img=>img.decode())).then(()=>{
    drawPad=createCover(pad,leather,suede);
    render();
    pv.classList.add('rc-ready');
  }).catch(err=>{
    console.error('Wheel preview',err);
    const message=document.createElement('p');
    message.className='rc-error';
    message.textContent='Preview unavailable. Please reopen this page in a current browser.';
    pv.appendChild(message);
  });

  // Detail camera coordinates are fractions of the unscaled plate. That keeps
  // the user's inspection point when expanding or resizing the preview.
  let fx,fy,drag,moved=false;
  function focusPoint(x,y){
    fx=Math.min(.935,Math.max(.065,x));
    fy=Math.min(state.shape==='flat'?.87:.935,Math.max(.065,y));
    art.style.setProperty('--fx',(50-fx*100)+'%');
    art.style.setProperty('--fy',(50-fy*100)+'%');
  }
  function view(name,x,y){
    pv.dataset.view=name;
    sharpen();
    if(name==='grip') focusPoint(x??.17,y??.39);
    if(name==='controls') focusPoint(x,y);
    if(name==='carbon') focusPoint(x??.5,y??(profile.shape==='square'?.213:.08));
    stage.title=name==='full'?'Click to inspect':name==='cover'?'Return to full wheel':'Drag to inspect · Click for full wheel';
    const label=name==='cover'?'Download cover image':'Download wheel image';
    const save=pv.querySelector('.rc-save');
    save.title=label;save.setAttribute('aria-label',label);
    pv.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===name)));
  }
  pv.querySelector('.rc-views').addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button) view(button.dataset.view);
  });
  view('full');
  stage.addEventListener('pointerdown',e=>{
    moved=false;
    if(!e.isPrimary || e.button!==0 || !['grip','carbon','controls'].includes(pv.dataset.view)) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,fx,fy,width:canvas.getBoundingClientRect().width};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved && Math.hypot(dx,dy)<5) return;
    moved=true;
    stage.classList.add('rc-drag');
    focusPoint(drag.fx-dx/drag.width,drag.fy-dy/drag.width);
  });
  stage.addEventListener('lostpointercapture',()=>{
    drag=null;stage.classList.remove('rc-drag');
  });
  stage.addEventListener('click',e=>{
    if(moved) return;
    if(pv.dataset.view!=='full') {view('full');return;}
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    if(Math.hypot(x-.5,y-profile.pad[1]/1254)<.202) view('cover');
    else if(y<.24 || y>.79) view('carbon',x,y);
    else if(x<.26 || x>.74) view('grip',x,y);
    else expand.click();
  });
  const dock=pv.parentNode;
  function expanded(on){
    expand.setAttribute('aria-expanded',String(on));
    const title=on?'Close preview':'Expand preview';
    expand.title=title;expand.setAttribute('aria-label',title);
    expand.querySelector('use').setAttribute('href',on?'#i-close':'#i-expand');
  }
  expand.addEventListener('click',()=>{
    if(gallery.open) {gallery.close();return;}
    gallery.appendChild(pv);expanded(true);
    gallery.showModal();
    expand.focus({preventScroll:true});
  });
  gallery.addEventListener('close',()=>{
    dock.appendChild(pv);expanded(false);
    expand.focus({preventScroll:true});
  });
  pv.querySelector('.rc-save').addEventListener('click',()=>{
    if(!draw) return;
    const a=document.createElement('a');
    const cover=pv.dataset.view==='cover';
    a.download='Refitial-'+(cover?state.cover:[state.profile,state.shape,state.material,state.finish].join('-'))+'.png';
    a.href=(cover?pad:draw.image()).toDataURL('image/png');
    a.click();
  });

  const narrow=matchMedia('(max-width: 860px)');
  function scrollState(){
    pv.classList.toggle('rc-stuck',narrow.matches && window.scrollY>65);
    if(narrow.matches) dock.style.setProperty('--travel',Math.min(240,window.scrollY)+'px');
  }
  window.addEventListener('scroll',scrollState,{passive:true});
  window.addEventListener('resize',scrollState);
  if(window.ResizeObserver) new ResizeObserver(sharpen).observe(canvas);
  window.addEventListener('pageshow',()=>{render();scrollState();});
  scrollState();
  // Reverse tabbing can place the focused option under the sticky preview.
  let keyboard=false;
  document.addEventListener('keydown',e=>{keyboard=e.key==='Tab'||e.key.startsWith('Arrow');});
  document.addEventListener('pointerdown',()=>{keyboard=false;});
  box.querySelector('.rc-options-col').addEventListener('focusin',e=>{
    if(!keyboard || e.target===summary) return;
    const el=e.target.closest('label') || e.target;
    requestAnimationFrame(()=>{
      if(document.activeElement!==e.target) return;
      const top=(narrow.matches?pv:$('.demo-head')).getBoundingClientRect().bottom+10;
      const rect=el.getBoundingClientRect();
      if(rect.top<top) window.scrollBy(0,rect.top-top);
      else if(rect.bottom>innerHeight-8) window.scrollBy(0,rect.bottom-innerHeight+8);
    });
  });
  const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
  function toTop(){window.scrollTo({top:0,behavior});}
  $('.rc-reset').addEventListener('click',()=>{
    chooseProduct(true);view('full');toTop();
  });
  $('.rc-review').addEventListener('click',()=>{
    view('full');
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:'start',behavior});
  });
  $('.rc-edit').addEventListener('click',()=>{
    toTop();box.querySelector('input:checked')?.focus({preventScroll:true});
  });
  $('.demo-atc').addEventListener('click',()=>cart.showModal());
  $('.rc-dismiss').addEventListener('click',()=>cart.close());
  cart.addEventListener('click',e=>{if(e.target===cart && !cart.matches(':hover')) cart.close();});
});
