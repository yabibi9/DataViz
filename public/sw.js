// Service Worker for AfroRisk Solutions PWA
const CACHE_NAME = 'afrorisk-v1.0.0';
const API_CACHE_NAME = 'afrorisk-api-v1.0.0';

// Assets to cache for offline usage
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  // Add other critical assets as needed
];

// API endpoints to cache
const API_ENDPOINTS = [
  '/api/projects',
  '/api/metrics/risk',
  '/api/finance/fx',
  '/api/market-data',
  '/health'
];

// Cache duration for different resource types (in milliseconds)
const CACHE_DURATION = {
  static: 7 * 24 * 60 * 60 * 1000, // 1 week
  api: 5 * 60 * 1000, // 5 minutes
  images: 24 * 60 * 60 * 1000 // 1 day
};

self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker installed successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker installation failed:', error);
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            // Delete old caches
            if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker activated');
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip cross-origin requests
  if (url.origin !== self.location.origin) {
    return;
  }
  
  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }
  
  // Handle WebSocket connections (don't cache)
  if (url.pathname === '/ws') {
    return;
  }
  
  // Handle static assets
  event.respondWith(handleStaticRequest(request));
});

async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  try {
    // Try network first for API requests
    const networkResponse = await fetch(request);
    
    // Cache successful GET requests
    if (request.method === 'GET' && networkResponse.ok) {
      const cache = await caches.open(API_CACHE_NAME);
      
      // Add timestamp to track cache age
      const responseToCache = networkResponse.clone();
      const cachedResponse = new Response(responseToCache.body, {
        status: responseToCache.status,
        statusText: responseToCache.statusText,
        headers: {
          ...responseToCache.headers,
          'sw-cached': Date.now().toString()
        }
      });
      
      cache.put(request, cachedResponse);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Network failed for API request, trying cache:', url.pathname);
    
    // Fallback to cache for GET requests
    if (request.method === 'GET') {
      const cache = await caches.open(API_CACHE_NAME);
      const cachedResponse = await cache.match(request);
      
      if (cachedResponse) {
        // Check cache age
        const cacheTime = parseInt(cachedResponse.headers.get('sw-cached') || '0');
        const age = Date.now() - cacheTime;
        
        if (age < CACHE_DURATION.api) {
          console.log('Serving from API cache:', url.pathname);
          return cachedResponse;
        } else {
          console.log('Cached API response expired:', url.pathname);
        }
      }
    }
    
    // Return offline response for critical endpoints
    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({
        status: 'offline',
        timestamp: new Date().toISOString(),
        message: 'Service Worker active - limited functionality available'
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Return generic offline response
    return new Response(JSON.stringify({
      error: 'Network unavailable',
      message: 'This feature requires an internet connection',
      offline: true
    }), {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function handleStaticRequest(request) {
  try {
    // Try cache first for static assets
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      console.log('Serving from cache:', request.url);
      return cachedResponse;
    }
    
    // Fetch from network and cache
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      console.log('Caching new asset:', request.url);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Network failed for static asset:', request.url);
    
    // Try cache as fallback
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for navigation requests
    if (request.destination === 'document') {
      return new Response(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>AfroRisk Solutions - Offline</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              text-align: center; 
              padding: 2rem; 
              background: #f3f4f6; 
            }
            .container { 
              max-width: 400px; 
              margin: 0 auto; 
              background: white; 
              padding: 2rem; 
              border-radius: 8px; 
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .icon { font-size: 4rem; margin-bottom: 1rem; }
            .title { color: #1f2937; margin-bottom: 1rem; }
            .message { color: #6b7280; margin-bottom: 2rem; }
            .button { 
              background: #3b82f6; 
              color: white; 
              padding: 0.75rem 1.5rem; 
              border: none; 
              border-radius: 6px; 
              cursor: pointer;
              text-decoration: none;
              display: inline-block;
            }
            .button:hover { background: #2563eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">📶</div>
            <h1 class="title">You're Offline</h1>
            <p class="message">
              AfroRisk Solutions is not available right now. 
              Please check your internet connection and try again.
            </p>
            <button class="button" onclick="location.reload()">
              Try Again
            </button>
          </div>
        </body>
        </html>
      `, {
        headers: { 'Content-Type': 'text/html' }
      });
    }
    
    return new Response('Network Error', { status: 408 });
  }
}

// Handle background sync for data updates
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'sync-market-data') {
    event.waitUntil(syncMarketData());
  }
});

async function syncMarketData() {
  try {
    console.log('Syncing market data in background...');
    
    const endpoints = [
      '/api/projects',
      '/api/metrics/risk',
      '/api/finance/fx',
      '/api/market-data'
    ];
    
    const cache = await caches.open(API_CACHE_NAME);
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint);
        if (response.ok) {
          const cachedResponse = new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: {
              ...response.headers,
              'sw-cached': Date.now().toString()
            }
          });
          
          await cache.put(endpoint, cachedResponse);
          console.log('Synced:', endpoint);
        }
      } catch (error) {
        console.error('Failed to sync:', endpoint, error);
      }
    }
    
    console.log('Background sync completed');
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Handle push notifications (future feature)
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);
  
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body || 'New update available',
      icon: '/icon-192x192.png',
      badge: '/icon-192x192.png',
      data: data,
      actions: [
        {
          action: 'view',
          title: 'View Details'
        },
        {
          action: 'close',
          title: 'Dismiss'
        }
      ]
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'AfroRisk Solutions', options)
    );
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();
  
  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow(event.notification.data?.url || '/')
    );
  }
});