/**
 * PulseBoard Service Worker — Offline-First App Shell Caching
 * Uses strictly relative paths so it works on localhost and GitHub Pages subpaths.
 */
const CACHE_NAME = 'pulseboard-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg',
  './css/tokens.css',
  './css/base.css',
  './css/components.css',
  './css/layout.css',
  './js/app.js',
  './js/store.js',
  './js/services/todoistApi.js',
  './js/services/workoutData.js',
  './js/components/header.js',
  './js/components/kpiStrip.js',
  './js/components/weeklyChart.js',
  './js/components/categoriesCard.js',
  './js/components/taskList.js',
  './js/components/workoutCards.js',
  './js/components/quickAddModal.js',
  './js/components/settingsModal.js',
  './js/utils/dateUtils.js',
  './js/utils/domUtils.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Skip cross-origin API calls (e.g. Todoist REST API)
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Stale-while-revalidate for app shell assets
        fetch(request)
          .then((response) => {
            if (response && response.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, response));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
