/* Standalone option builder. Keep field names and data attributes aligned with WooCommerce. */
(function setupOptions(){
  const box=document.querySelector('.refitial-customizer');
  const steps=box.querySelector('.rc-steps');
  const product=CONFIG.product;
  box.dataset.basePrice=product.basePrice;
  box.querySelector('.rc-title').textContent=product.title;
  const fit=box.querySelector('.rc-fit');
  if(CONFIG.demoProfilePicker) {
    const label=element('label','rc-profile-label',fit,'Model');
    const picker=element('select','rc-profile',label);
    for(const profile of MODELS) {
      const value=profile.sku;
      const option=element('option',null,picker,profile.name);
      option.value=value;
      option.defaultSelected=value===product.profile;
    }
  } else fit.textContent=product.fitment||'';
  document.title=[product.title,product.fitment,'Refitial'].filter(Boolean).join(' — ');
  function element(tag,cls,parent,text) {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text) el.textContent=text;
    if(parent) parent.appendChild(el);
    return el;
  }
  function icon(name) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    svg.classList.add('rc-ico');
    svg.setAttribute('aria-hidden','true');
    use.setAttribute('href','#i-'+name);
    svg.appendChild(use);
    return svg;
  }
  function section(key,title,n) {
    const step=element('section','rc-step',steps);
    step.dataset.step=key;
    const header=element('h2',null,step);
    header.id='rc-title-'+n;
    element('span','rc-num',header,String(n+1).padStart(2,'0'));
    element('span',null,header,title);
    return step;
  }
  CONFIG.steps.forEach((step,i)=>{
    const sectionNode=section(step.key,step.title,i);
    const opts=element('div','rc-opts',sectionNode);
    opts.setAttribute('aria-labelledby','rc-title-'+i);
    opts.setAttribute('role','radiogroup');
    if(step.required) opts.setAttribute('aria-required','true');
    const chips=step.options.some(o=>o.color);
    const textures=['grip-material','carbon-finish','airbag-cover'].includes(step.key);
    if(chips) {
      opts.classList.add('rc-colors');
      element('span','rc-selection',sectionNode.firstChild);
    }
    if(textures) opts.classList.add('rc-textures');
    const initial=step.options.find(o=>o.key===CONFIG.defaults?.[step.key]) || (step.required && step.options[0]);
    step.options.forEach(o=>{
      const label=element('label','rc-opt',opts);
      const radio=element('input',null,label);
      radio.type='radio';
      radio.name='refitial_custom['+step.key+']';
      radio.value=o.key;
      radio.defaultChecked=(o===initial);
      Object.assign(radio.dataset,{price:o.price||0,label:o.name, stepLabel:step.title,
        stepKey:step.key, preview:o.preview||'', color:o.color||''});
      if(chips) {
        const dot=element('span','rc-swatch',label);
        if(o.color) dot.style.backgroundColor=o.color;
        else dot.classList.add('rc-empty');
        label.title=o.name;
        if(o.color && !['white','yellow'].includes(o.key)) dot.classList.add('rc-dark');
        dot.appendChild(icon('check'));
      } else if(step.key==='shape') {
        label.appendChild(icon(o.preview==='flat'?'flat':'round'));
      } else if(textures) {
        const texture=element('span','rc-sample',label);
        texture.dataset.sample=({'cover-alcantara':'alcantara','cover-leather':'smooth-leather'})[o.preview]||o.preview;
      }
      const text=element('span',chips?'rc-visually-hidden':'rc-opt-name',label,o.name);
      if(o.price>0) element('span','rc-cost',text,' +'+(product.currency||'$')+o.price);
      if(!chips) element('span','rc-tick',label).appendChild(icon('check'));
    });
  });
  if(CONFIG.noteEnabled){
    const count=CONFIG.steps.length;
    const sec=section('note','Note / custom logo',count);
    element('span','rc-selection',sec.firstChild,'Optional');
    const area=element('textarea',null,sec);
    area.name='refitial_custom_note';
    area.rows=3;
    area.setAttribute('aria-labelledby','rc-title-'+count);
    area.placeholder='Anything else we should know?';
  }
  const trust=document.querySelector('#refitial-trust');
  CONFIG.trust.forEach(item=>{
    const node=element('details',null,trust);
    element('summary',null,node,item.title);
    element('p',null,node,item.body);
  });
})();
