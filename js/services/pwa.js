/*
 * Service worker registration. Only runs over http or https (GitHub Pages, localhost).
 * Browsers refuse service workers for files opened straight from disk (file://), so the app still
 * works there, just without offline caching.
 */
(function (BI) {
  'use strict';
  BI.pwa = {
    register() {
      if (!('serviceWorker' in navigator)) return;
      if (!/^https?:$/.test(window.location.protocol)) return;
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service worker registration failed:', err));
      });
    },
  };
})((window.BI = window.BI || {}));
