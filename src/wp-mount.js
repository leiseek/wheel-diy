// WordPress reuses the existing checked radios. The preview has no named fields.
window.RefitialPreview = {
  readImage: readWheelImage,
  inspect: inspectWheelImage,
  names: Object.fromEntries(MODELS.map(m=>[m.sku,m.name])),
  async mount({ root, sku, baseUrl, photoUrl }) {
    let fit;
    if (sku==='PHOTO' || sku==='AUTO') {
      if (!photoUrl) throw new Error('No featured image');
      const source=await readWheelImage(photoUrl);
      if (sku==='AUTO') {
        sku=matchWheelPhoto(source);
        if (!sku) return false;
      } else {
        fit=fitWheelPhoto(source);
        if (fit.error) return false;
      }
    }
    const m = fit?.model || MODELS.find(model => model.sku === sku);
    const box = root.closest('#refitial-customizer');
    if (!m || !box) throw new Error('No matching Refitial model or customizer');

    const locale = document.documentElement.lang.toLowerCase().split(/[-_]/)[0];
    const copy = ({
      de: ['Ansicht', 'Lenkrad', 'Griff', 'Oben', 'Kappe', 'Beheizt', 'Beispiel · Tasten je nach Ausstattung', 'Tasten antippen zum Vergrößern'],
      fr: ['Vue', 'Volant', 'Prise', 'Haut', 'Cache', 'Chauffant', 'Aperçu · Commandes selon la finition', 'Touchez les commandes pour agrandir']
    })[locale] || ['View', 'Wheel', 'Grip', 'Top', 'Cover', 'Heated', 'Installed view · Controls vary by trim', 'Tap controls to zoom'];

    const events = new AbortController();
    const options = { signal: events.signal };
    const photoCaption=({
      de:'Produktfoto · Nur Griffmaterial und -farbe in der Vorschau',
      fr:'Photo produit · Aperçu de la matière et de la couleur des poignées'
    })[locale] || 'Product photo · Preview shows grip material and color only';
    const hints = ({
      de: ['Quadratische Form in der Vorschau', 'LED-Anzeige ohne Markierung', 'Leder ohne Carbon-Finish'],
      fr: ['Aperçu du volant carré', 'Écran LED sans repère', 'Cuir sans finition carbone']
    })[locale] || ['Square wheel shown', 'LED display shown without stripe', 'Leather wheel shown without carbon'];
    let render;

    function readState() {
      const fields = {};
      for (const radio of box.querySelectorAll('input[type=radio][data-step-key]:checked:enabled')) {
        fields[radio.dataset.stepKey] = radio.dataset;
      }
      const cover = fields['airbag-cover']?.preview;
      const logo = fields['airbag-logo']?.preview ?? cover;
      const stripe = fields.stripe;
      const material = fields['grip-material']?.preview;
      return {
        shape: m.shape === 'square' ? m.shape : fields.shape?.preview || m.shape,
        material: material || (m.smooth ? 'smooth-leather' : 'alcantara'),
        grip: fields['grip-color']?.color || '#111111',
        finish: m.carbon && fields['carbon-finish']?.preview === 'matte' ? 'matte' : 'gloss',
        stitch: fields['stitching-color']?.color || '#111111',
        stripe: m.display || stripe?.preview === 'stripe-none' ? null : stripe?.color || null,
        cover: cover === 'cover-alcantara' ? cover : 'cover-leather',
        logo: logo === 'logo',
        heat: fields.heating?.preview === 'heating-on',
        stripeHidden: m.display && stripe?.color && stripe.preview !== 'stripe-none',
        finishHidden: !m.carbon && fields['carbon-finish']?.preview === 'matte'
      };
    }

    function update(event) {
      const input = event.target;
      if (input.type !== 'radio' || !input.checked) return;
      const key = input.dataset.stepKey;
      try {
        render?.(key);
      } catch (error) {
        events.abort();
        root.parentElement?.classList.remove('rfp-mounted');
        root.remove();
        console.warn('Refitial renderer stopped. Restored original preview.', error);
      }
    }
    box.addEventListener('change', update, options);

    try {
      const load = async file => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = baseUrl + file + '.webp';
        await img.decode();
        return img;
      };
      const [photo, leather, suede, samples] = fit
        ? [fit.photo, null, null, await load('materials')]
        : await Promise.all([m.id, 'nappa', 'suede', 'materials'].map(load));

      function add(parent, tag, className, text) {
        const el = document.createElement(tag);
        el.className = className;
        if (text) el.textContent = text;
        parent.append(el);
        return el;
      }
      const panel = add(root, 'div', 'rfp-panel');
      panel.dataset.shape = m.shape;
      const scene = add(panel, 'div', 'rfp-scene');
      const wheel = add(scene, 'canvas', 'rfp-wheel');
      const pad = add(scene, 'canvas', 'rfp-cover');
      for (const c of [wheel, pad]) {
        c.width = c.height = 1254;
        c.setAttribute('role', 'img');
      }
      const heated = add(scene, 'span', 'rfp-heated', copy[5]);
      const controls = add(panel, 'div', 'rfp-views');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', copy[0]);
      const views = fit ? ['full','grip'] : ['full', 'grip', 'top', 'cover'];
      const buttons = views.map((name, i) => {
        const button = add(controls, 'button', 'rfp-view', copy[i+1]);
        button.type = 'button';
        button.dataset.view = name;
        button.addEventListener('click', () => view(name), options);
        return button;
      });
      const note = add(panel, 'small', 'rfp-note', copy[6]);
      note.setAttribute('aria-live', 'polite');
      let hint;
      if (!fit) addSwitchZoom(scene,m,(x,y)=>{
        wheel.style.setProperty('--rfp-x', (50-100*x)+'%');
        wheel.style.setProperty('--rfp-y', (50-100*y)+'%');
        view('controls');
        buttons[0].focus({preventScroll:true});
      },locale);
      wheel.addEventListener('click',()=>{
        if(panel.dataset.view==='controls') view('full');
      },options);
      function caption() {
        if (fit) { note.textContent=photoCaption;return; }
        const prefix=hint || (panel.dataset.view==='full' ? copy[7] : '');
        note.textContent=prefix ? prefix+' · '+copy[6] : copy[6];
      }
      function view(name) {
        panel.dataset.view = name;
        for (const button of buttons) {
          button.setAttribute('aria-pressed', String(button.dataset.view === name));
        }
        sharpen();
        wheel.setAttribute('aria-label', m.name + ' · ' + (name==='controls'?copy[6]:copy[views.indexOf(name)+1]));
        caption();
      }
      const drawPad = fit ? null : createCover(pad, leather, suede);
      const draw = createWheel(wheel, photo, samples, m);
      render = key => {
        const state = readState();
        if (fit) {
          if (!key || key==='grip-color' || key==='grip-material') {
            draw({material:state.material,grip:state.grip});
          }
          heated.hidden=true;
          return;
        }
        hint = state.stripeHidden ? hints[1] : state.finishHidden ? hints[2] :
          m.shape === 'square' ? hints[0] : null;
        caption();
        drawPad(state, m);
        draw(state, pad);
        heated.hidden = !state.heat;
        panel.classList.toggle('rfp-heat', state.heat);
        pad.setAttribute('aria-label', m.name + ' · ' + copy[4]);
        if (key === 'airbag-cover' || key === 'airbag-logo') view('cover');
        else if (key === 'shape' || key === 'heating') view('full');
        else if (panel.dataset.view === 'cover' && key !== 'stitching-color') view('full');
        else if (panel.dataset.view === 'grip' && (key === 'carbon-finish' || key === 'stripe')) view('top');
        else if (panel.dataset.view === 'top' && (key === 'grip-color' || key === 'grip-material' || key === 'stitching-color')) view('grip');
      };
      // Keep zoomed views and dense screens crisp. The scales match bind.css.
      const zoom = { grip: 3, top: 3.2, controls: 3.5 };
      function sharpen() {
        if (wheel.clientWidth) draw.sharpen(wheel.clientWidth * (zoom[panel.dataset.view] || 1) * (window.devicePixelRatio || 1));
      }
      if (window.ResizeObserver) {
        const watcher = new ResizeObserver(sharpen);
        watcher.observe(wheel);
        events.signal.addEventListener('abort', () => watcher.disconnect());
      }
      view('full');
      render();
      return true;
    } catch (error) {
      events.abort();
      throw error;
    }
  }
};
