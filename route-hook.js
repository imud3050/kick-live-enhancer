(() => {
  'use strict';
  if (window.__KLE_PAGE_ROUTE_HOOK__) return;
  Object.defineProperty(window, '__KLE_PAGE_ROUTE_HOOK__', { value: true, configurable: false });
  const notify = () => {
    try { window.dispatchEvent(new Event('kle:page-route-change')); } catch {}
  };
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method];
    if (typeof original !== 'function') continue;
    const wrapped = function (...args) {
      const result = Reflect.apply(original, this, args);
      notify();
      return result;
    };
    try { history[method] = wrapped; } catch {}
  }
  window.addEventListener('popstate', notify, { passive: true });
  window.addEventListener('hashchange', notify, { passive: true });
})();
