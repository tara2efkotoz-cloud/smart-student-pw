/* ========================================
   SERVICE WORKER - Offline Support & Caching
   ======================================== */

const CACHE_NAME = 'smartstudent-pwa-v1';
const urlsToCache = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

/**
 * Install event: Cache essential assets
 * Runs when service worker is first registered
 */
self.addEventListener('install', event => {
    console.log('Service Worker installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Caching app shell...');
                return cache.addAll(urlsToCache);
            })
            .then(() => self.skipWaiting())
    );
});

/**
 * Activate event: Clean up old caches
 * Runs after service worker is activated
 */
self.addEventListener('activate', event => {
    console.log('Service Worker activating...');

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

/**
 * Fetch event: Serve from cache, fallback to network
 * Implements Cache First strategy for assets
 * Network First for API calls
 */
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    // Handle API requests with Network First strategy
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Handle static assets with Cache First strategy
    event.respondWith(cacheFirst(request));
});

/**
 * Cache First strategy: Try cache, fallback to network
 * Best for static assets
 * @param {Request} request - The fetch request
 * @returns {Promise<Response>}
 */
async function cacheFirst(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    if (cached) {
        return cached;
    }

    try {
        const response = await fetch(request);

        // Cache successful responses
        if (response.status === 200) {
            const responseToCache = response.clone();
            cache.put(request, responseToCache);
        }

        return response;
    } catch (error) {
    console.error('Fetch failed:', error);

    return cache.match(request)
        .then(response => {
            return response || cache.match('./index.html');
        });
}
}

/**
 * Network First strategy: Try network, fallback to cache
 * Best for dynamic content
 * @param {Request} request - The fetch request
 * @returns {Promise<Response>}
 */
async function networkFirst(request) {
    const cache = await caches.open(CACHE_NAME);

    try {
        const response = await fetch(request);

        // Cache successful responses
        if (response.status === 200) {
            const responseToCache = response.clone();
            cache.put(request, responseToCache);
        }

        return response;
    } catch (error) {
        console.error('Network request failed:', error);

        // Try to return cached response
        const cached = await cache.match(request);
        return cached || new Response('Network error - content not cached', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

/**
 * Message event: Handle messages from clients
 * Allows communication between SW and app
 */
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    // Handle custom messages
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        caches.delete(CACHE_NAME);
    }
});

/**
 * Sync event: Handle background sync
 * Useful for offline-first data sync
 */
self.addEventListener('sync', event => {
    if (event.tag === 'sync-tasks') {
        event.waitUntil(syncTasks());
    }
});

/**
 * Sync tasks with server (if backend exists)
 * Currently placeholder for future implementation
 */
async function syncTasks() {
    console.log('Syncing tasks...');
    // TODO: Implement actual sync logic when backend is available
}