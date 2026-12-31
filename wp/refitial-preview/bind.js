(() => {
  'use strict';

  async function attach() {
    const settings = window.RefitialPreviewSettings;
    const runtime = window.RefitialPreview;
    const preview = document.querySelector('#refitial-customizer .rc-preview');
    const svg = preview?.querySelector(':scope > svg.rcp');
    if (!settings || !svg || typeof runtime?.mount !== 'function' ||
        preview.querySelector(':scope > .rfp-host')) return;

    const { sku, baseUrl } = settings;
    const pageSku = document.querySelector('.summary.entry-summary .product_meta .sku')?.textContent.trim();
    const expectedSku = settings.productSku ?? sku;
    if (!sku || !baseUrl || (pageSku && expectedSku && pageSku.toUpperCase() !== expectedSku)) return;

    // The theme still owns the cart, radio controls, sticky panel and original SVG.
    // Lay out the new preview invisibly until the first frame is ready.
    const root = document.createElement('div');
    root.className = 'rfp-host';
    root.setAttribute('aria-hidden', 'true');
    preview.append(root);
    try {
      if (!root.offsetHeight) throw new Error('Preview layout unavailable');
      const mounted = await runtime.mount({ root, sku, baseUrl, photoUrl: settings.photoUrl });
      if (!mounted) {
        root.remove();
        return;
      }
      root.removeAttribute('aria-hidden');
      preview.classList.add('rfp-mounted');
    } catch (error) {
      root.remove();
      console.warn('Refitial preview unavailable. Using the original preview.', error);
    }
  }

  // Run after the theme has moved the customizer and associated its cart fields.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attach, { once: true });
  } else {
    attach();
  }
})();
