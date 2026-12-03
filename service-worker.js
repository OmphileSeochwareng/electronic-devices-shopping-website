const CACHE_NAME = "shopping-cart-cache-v1";

const STATIC_FILES = [
	"./",
	"./index.html",
	"./style.css",
	"./script.js",
	"./images/phone.jpg",
	"./images/headphones.jpg",
	"./images/watch.jpg"
];

// Install the service worker and cache static resources
self.addEventListener("install", function(event) {
	event.waitUntil(
		caches.open(CACHE_NAME)
			.then(function(cache) {
				return cache.addAll(STATIC_FILES);
			})
			.then(function() {
				return self.skipWaiting();
			})
	);
});

// Activate the service worker
self.addEventListener("activate", function(event) {
	event.waitUntil(
		caches.keys().then(function(cacheNames) {
			return Promise.all(
				cacheNames.map(function(cacheName) {
					if (cacheName !== CACHE_NAME) {
						return caches.delete(cacheName);
					}
				})
			);
		}).then(function() {
			return self.clients.claim();
		})
	);
});

// Serve cached resources when available
self.addEventListener("fetch", function(event) {
	const request = event.request;
	const url = new URL(request.url);

	// Only cache GET requests from this website
	if (
	request.method !== "GET" ||
	url.origin !== self.location.origin
	) {
	return;
	}

	event.respondWith(
		caches.match(request).then(function(cachedResponse) {

			// Return the cached file if it exists
			if (cachedResponse) {
	
				// Notify the page that a cached resource was used
				if (event.clientId) {
					self.clients.get(event.clientId).then(function(client) {
						if (client) {
							client.postMessage({
								type: "CACHE_HIT",
								resource: url.pathname
							});
						}
					});
				}

				return cachedResponse;
			}

			// Otherwise, request the resource from the network
			return fetch(request).then(function(response) {

				// Cache successful same-origin responses
				if (response.ok && response.type === "basic") {
					const responseCopy = response.clone();

					caches.open(CACHE_NAME).then(function(cache) {
					cache.put(request, responseCopy);
					});
				}

				return response;
			});
		})
	);
});

