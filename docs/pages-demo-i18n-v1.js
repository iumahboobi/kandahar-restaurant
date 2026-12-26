/* Portfolio demonstration only: no messages or orders are transmitted. */
(() => {
  const tr = (key, fallback) => window.kandaharTranslate?.(key) || fallback;
  const isWhatsApp = url => /^(https?:\/\/(?:wa\.me|(?:api|web)\.whatsapp\.com)(?:\/|$)|whatsapp:)/i.test(url || '');
  function neutralize(a) {
    const href = a.getAttribute('href');
    if (!isWhatsApp(href)) return;
    let preview = '';
    try { preview = new URL(href, location.href).searchParams.get('text') || ''; } catch {}
    a.dataset.demoMessage = preview;
    a.dataset.demoOrder = 'true';
    a.setAttribute('href', '#demo-order-preview');
    a.removeAttribute('target');
  }
  function scan(root) {
    if (root instanceof Element && root.matches('a[href]')) neutralize(root);
    if (root?.querySelectorAll) root.querySelectorAll('a[href]').forEach(neutralize);
  }
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, ...args) => {
    const url = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
    if (/\/api\/(?:catalog|orders)(?:[?#/]|$)/.test(url)) {
      return Promise.resolve(new Response(JSON.stringify({error:'Portfolio demo — offline sample catalog'}), {status: 503, headers:{'Content-Type':'application/json'}}));
    }
    return originalFetch(input, ...args);
  };
  const originalOpen = window.open.bind(window);
  window.open = (url, ...args) => {
    if (isWhatsApp(String(url))) { showPreview(new URL(String(url)).searchParams.get('text') || ''); return null; }
    return originalOpen(url, ...args);
  };
  function showPreview(message) {
    const existing = document.getElementById('demo-order-preview');
    if (existing) existing.remove();
    const dialog = document.createElement('dialog');
    dialog.id = 'demo-order-preview';
    dialog.setAttribute('aria-label',tr('previewTitle','WhatsApp order preview'));
    dialog.dir = document.documentElement.dir || 'ltr';
    dialog.style.cssText = 'width:min(92vw,560px);max-height:85vh;padding:24px;border:1px solid #d3d8dd;border-radius:16px;background:white;color:#152236;font:16px/1.5 system-ui;box-shadow:0 18px 70px #0004;';
    const title = document.createElement('h2');
    title.textContent = tr('previewTitle','WhatsApp order preview');
    title.style.cssText = 'font:700 22px/1.3 system-ui;margin:0 0 12px';
    const info = document.createElement('p');
    info.textContent = tr('previewInfo','This is a portfolio demonstration. No message or real order has been sent.');
    const pre = document.createElement('pre');
    pre.textContent = message || tr('previewDefault','Hello! I would like to learn more about this store.');
    pre.style.cssText='white-space:pre-wrap;background:#f4f6f8;padding:14px;border-radius:8px;overflow-wrap:anywhere;text-align:start;font:14px/1.5 system-ui';
    const close = document.createElement('button');
    close.textContent = tr('closePreview','Close preview');
    close.style.cssText='border:0;border-radius:8px;padding:11px 18px;color:white;background:#163a58;font:600 16px system-ui;cursor:pointer';
    close.addEventListener('click', () => dialog.close());
    dialog.append(title,info,pre,close);
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  }
  document.addEventListener('click', event => {
    const anchor = event.target.closest?.('a[href]');
    if (!anchor) return;
    neutralize(anchor);
    if (anchor.dataset.demoOrder !== 'true') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showPreview(anchor.dataset.demoMessage || '');
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    scan(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') scan(record.target);
        else record.addedNodes.forEach(scan);
      }
    }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
  });
})();
