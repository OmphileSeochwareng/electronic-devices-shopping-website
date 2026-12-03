let cart = JSON.parse(localStorage.getItem("cart")) || [];

//Add item to cart
function addToCart(name, price) {
	
	//Check if item already exists
	let existingItem = cart.find(item => item.name === name);
	
	if (existingItem) {
		existingItem.quantity++;
	} else {
		cart.push({
			name: name,
			price: price,
			quantity: 1
		});
	}
	
	saveCart();
	displayCart();
}


// Save cart to localStorage
function saveCart() {
	localStorage.setItem("cart", JSON.stringify(cart));
}

// Display cart
function displayCart() {
	
	const cartItems = document.getElementById("cartItems");
	const totalPrice = document.getElementById("totalPrice");
	
	cartItems.innerHTML = "";
	
	if (cart.length === 0){
		cartItems.innerHTML = "<p>Your cart is empty.</p>";
		totalPrice.textContent = "0";
		return;
	}
	
	let total = 0;
	
	cart.forEach((item, index) => {
		
		total += item.price * item.quantity;
		
		const cartItem = document.createElement("div");
		
		cartItem.className = "cart-item";
		
		cartItem.innerHTML = "cart-item";
		
		cartItem.innerHTML = `
			</span>
				${item.name} -
				R${item.price} × ${item.quantity}
			</span>
	
			<button onclick="removeFromCart(${index})">
				Remove
			</button>
		`;
		
		cartItems.appendChild(cartItem);
	});

	totalPrice.textContent= total;
}

// Remove item from cart
function removeFromCart(index) {
	
	cart.splice(index, 1);
	
	saveCart();
	displayCart();
}


//Clear cart
function clearCart() {
	
	cart = [];
	
	localStorage.removeItem("cart");
	
	displayCart();
}


// ==============================
// SESSION STORAGE - FONT
// ==============================

const fontSelect = document.getElementById("fontSelect");

// Apply saved font when page loads
function loadFontPreference() {
	
	const savedFont = sessionStorage.getItem("font");
	
	if (savedFont) {
		document.body.style.fontFamily = savedFont;
		fontSelect.value = savedFont;
	}
}


// Save font whenever user changes italics
fontSelect.addEventListener("change", function() {
	
	const selectedFont = fontSelect.value;
	
	document.body.style.fontFamily = selectedFont;
	
	sessionStorage.setItem("font", selectedFont);
});


// ==============================
// COOKIES - USER LOGIN
// ==============================

// Create username cookie
function loginUser() {
	
	const username = document.getElementById("username").value;
	
	if (username === "") {
		alert("Please enter your name.");
		return;
	}
	
	// Cookie lasts for 30 days
	document.cookie =
		"username=" + encodeURIComponent(username) +
		"; max-age=" + (60 * 60 *24 * 30) +
		"; path=/";
		
	displayWelcomeMessage();
}

// Get username from cookies
function getCookie(name) {
	
	const cookies = document.cookie.split(";");
	
	for (let cookie of cookies) {
		
		cookie = cookie.trim();
		
		if (cookie.startsWith(name + "=")) {
			
			return decodeURIComponent(
				cookie.substring(name.length + 1)
			);
		}
	}
	
	return null;
}


//Display welcome message 
function displayWelcomeMessage(){
	
	const username = getCookie("username");
	
	const welcomeMessage=
		document.getElementById("welcomeMessage");
		
	if (username) {
		welcomeMessage.textContent =
			"Welcome back, "+ username + "!";
	} else {
		welcomeMessage.textContent =
			"Welcome to our store!";
	}
}

// ==============================
// COOKIES - PREFERENCES
// ==============================

function savePreferences(){
	
	const currency=
		document.getElementById("currency").value;

	// Save currency preference for 30 days
	document.cookie =
		"currency=" + encodeURIComponent(currency) +
		"; max-age=" + (60 * 60 * 24 * 30) +
		"; path=/";
		
	alert("Preferences saved!");
}

// Load saved preferences
function loadPreferences() {
	
	const savedCurrency = getCookie("currency");
	
	if (savedCurrency) {
		document.getElementById("currency").value=
			savedCurrency;
	}
}


// Reset cookies/preferences
function resetPreferences() {
	
	// Delete username cookie
	document.cookie =
		"username=; max-age=0; path=/";
		
	// Delete currency cookie
	document.cookie =
		"currency=; max-age=0; path=/";
		
	// Clear session font preference
	sessionStorage.removeItem("font");
	
	// Reset font
	document.body.style.fontFamily = "Arial";
	
	fontSelect.value = "Arial";
	
	displayWelcomeMessage();
	
	alert("Preferences have been reset.");
}

// ==============================
// CACHE INDICATOR
// ==============================

function displayCacheMessage() {
	
	const cacheMessage = 
		document.getElementById("cacheMessage");
		
	if ("caches" in window) {
		
		cacheMessage.textContent =
			"Static resources are cached to help the page load faster.";
			
	} else {
		
		cacheMessage.textContent=
			"Browser caching is not available.";
	}
}

// ==============================
// PAGE LOAD
// ==============================

window.addEventListener("load", function() {
	
	// Load saved cart
	displayCart();
	
	// Load font from sessionStorage
	loadFontPreference();
	
	// Load cookies
	displayWelcomeMessage();
	loadPreferences();
	
	// Show caching information
	displayCacheMessage();
});

/* ==============================
	SERVICE WORKER AND CACHING
============================== */

if ("serviceWorker" in navigator) {

	// Register the service worker
	window.addEventListener("load", function() {

		navigator.serviceWorker.register("./service-worker.js")
			.then(function(registration) {

				console.log("Service Worker registered successfully.");

				const cacheMessage =
				document.getElementById("cacheMessage");

				if (cacheMessage) {
				cacheMessage.textContent =
				"Caching is enabled. Static resources will be saved for faster loading.";
				}

				// Check whether the service worker controls the page
				if (navigator.serviceWorker.controller) {
				console.log("Service Worker is controlling the page.");
				}

			})
			.catch(function(error) {

				console.error(
					"Service Worker registration failed:",
					error
				);

				const cacheMessage =
					document.getElementById("cacheMessage");

				if (cacheMessage) {
					cacheMessage.textContent =
						"Caching could not be enabled. Please check the server and file paths.";
				}
			});
	});

	// Show when a resource is actually served from the cache
	navigator.serviceWorker.addEventListener("message", function(event) {

		if (event.data && event.data.type === "CACHE_HIT") {

			const cacheMessage =
				document.getElementById("cacheMessage");

			if (cacheMessage) {
				cacheMessage.textContent =
				"✓ Cached resource loaded: " +
				event.data.resource;
			}

			console.log(
				"Resource loaded from cache:",
				event.data.resource
			);
		}
	});

} else {

	console.log("Service Workers are not supported by this browser.");

}


	
	