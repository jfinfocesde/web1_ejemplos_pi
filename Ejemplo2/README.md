# Ejemplo2 - Tienda de Mascotas

Este proyecto es una demo completa de una "Tienda de Mascotas" construida con HTML, TailwindCSS (CDN) y JavaScript puro. El frontend carga los productos desde un endpoint en MockAPI (mockapi.io) y permite crear, editar y borrar productos vía la API. Además tiene un carrito de compras simple.

Contenido del repositorio
- `index.html` — Interfaz, formulario para crear/editar productos, listado, plantilla y carrito.
- `app.js` — Lógica completa: carga (GET), crear (POST), actualizar (PUT), borrar (DELETE) en MockAPI; manejo del carrito.
- `images/` — SVGs de ejemplo (no necesarios si usas URLs de imágenes desde MockAPI).

Requisitos
- Un navegador moderno.
- (Opcional) Cuenta en https://mockapi.io/ para crear el endpoint `products`.

Pasos para ejecutar
1. Clona o copia esta carpeta `Ejemplo2` en tu máquina.
2. Abre `Ejemplo2/app.js` y asigna la URL de tu recurso `products` en mockapi.io a la constante `MOCKAPI_PRODUCTS_URL` (ej: `https://<tu-subdominio>.mockapi.io/api/v1/products`).
3. Abre `Ejemplo2/index.html` en el navegador (doble clic o arrastra al navegador).

Crear el endpoint en MockAPI
1. Ve a https://mockapi.io/ y crea un proyecto gratuito.
2. Añade un recurso llamado `products`.
3. Inserta algunos objetos con la forma:

```json
{
	"id": 1,
	"name": "Perro - Collar y Juguete",
	"price": 29.99,
	"img": "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=200&q=60",
	"desc": "Set para perros: collar y juguete resistente."
}
```

4. Copia la URL del endpoint (por ejemplo: `https://63f1b8cbdxxxx.mockapi.io/api/v1/products`) y pégala en `MOCKAPI_PRODUCTS_URL`.

Cómo funciona la app
- GET: la app hace fetch al endpoint configurado (`MOCKAPI_PRODUCTS_URL`) para obtener la lista de productos.
- POST: el formulario crea un producto y lo envía con POST al mismo endpoint.
- PUT (update): al editar un producto la app hace PUT a `${MOCKAPI_PRODUCTS_URL}/{id}`.
- DELETE: al borrar un producto la app hace DELETE a `${MOCKAPI_PRODUCTS_URL}/{id}`.

Detalles y código fuente
------------------------
Abajo tienes el contenido completo de los archivos clave. Puedes copiar/pegar directamente si necesitas recrear el proyecto.

index.html
----------

```html
<!doctype html>
<html lang="es">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Tienda de Mascotas - Ejemplo2</title>
		<!-- Tailwind via CDN for simplicity -->
		<script src="https://cdn.tailwindcss.com"></script>
	</head>
	<body class="bg-gray-50 text-gray-800">
		<header class="bg-white shadow">
			<div class="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
				<h1 class="text-2xl font-semibold">Tienda de Mascotas</h1>
				<div class="flex items-center gap-4">
					<button id="cartBtn" class="relative bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700">
						Carrito
						<span id="cartCount" class="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">0</span>
					</button>
				</div>
			</div>
		</header>

		<main class="max-w-6xl mx-auto px-4 py-8">
			<section class="grid grid-cols-1 md:grid-cols-3 gap-6">
				<div class="md:col-span-2">
					<h2 class="text-xl font-semibold mb-4">Productos</h2>
					<!-- Formulario para crear productos (envía a MockAPI) -->
					<form id="productForm" class="mb-6 bg-white p-4 rounded shadow">
						<h3 id="formTitle" class="font-semibold mb-2">Agregar producto</h3>
						<input type="hidden" id="pId" />
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
							<input id="pName" class="border rounded px-2 py-1" placeholder="Nombre" required />
							<input id="pPrice" type="number" step="0.01" class="border rounded px-2 py-1" placeholder="Precio" required />
							<input id="pImg" class="border rounded px-2 py-1" placeholder="URL imagen" required />
						</div>
						<textarea id="pDesc" class="w-full mt-2 border rounded px-2 py-1" placeholder="Descripción"></textarea>
						<div class="mt-2">
							<button id="submitBtn" type="submit" class="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700">Crear producto</button>
							<button id="cancelEdit" type="button" class="ml-2 bg-gray-200 px-3 py-1 rounded hidden">Cancelar</button>
							<span id="formMsg" class="ml-3 text-sm text-gray-600"></span>
						</div>
					</form>
					<div id="products" class="grid grid-cols-1 sm:grid-cols-2 gap-4"></div>
				</div>

				<aside class="bg-white p-4 rounded-lg shadow">
					<h3 class="font-semibold text-lg">Carrito</h3>
					<div id="cartItems" class="mt-4 space-y-3">
						<p class="text-sm text-gray-500">El carrito está vacío</p>
					</div>
					<div class="mt-4 border-t pt-4 flex items-center justify-between">
						<div>
							<p class="text-sm text-gray-600">Total</p>
							<p id="cartTotal" class="text-xl font-bold">$0.00</p>
						</div>
						<button id="checkoutBtn" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Pagar</button>
					</div>
				</aside>
			</section>
		</main>

		<template id="productTpl">
			<div class="bg-white rounded-lg shadow p-4 flex flex-col">
				<div class="h-40 flex items-center justify-center">
					<img class="w-28 h-28" src="" alt="" />
				</div>
				<h4 class="mt-3 font-semibold">Producto</h4>
				<p class="text-sm text-gray-600">Descripción</p>
				<div class="mt-auto pt-3 flex items-center justify-between">
					<span class="font-bold">$0.00</span>
					<div class="flex items-center gap-2">
						<button class="addBtn bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Añadir</button>
						<button class="editBtn bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Editar</button>
						<button class="deleteBtn bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Borrar</button>
					</div>
				</div>
			</div>
		</template>

		<script src="app.js"></script>
	</body>
</html>

```

app.js
------

```javascript
// Configuración: endpoint de MockAPI (cambia por tu endpoint en mockapi.io)
// Ejemplo: https://63f1b8cbdxxxx.mockapi.io/api/v1/products
const MOCKAPI_PRODUCTS_URL = '';

// Nota: ya no usamos productos por defecto. Todos los productos deben venir desde MockAPI.
let products = [];

const state = { cart: {} };

const $products = document.getElementById('products');
const $productTpl = document.getElementById('productTpl');
const $cartItems = document.getElementById('cartItems');
const $cartTotal = document.getElementById('cartTotal');
const $cartCount = document.getElementById('cartCount');
const $checkoutBtn = document.getElementById('checkoutBtn');

function formatCurrency(v) { return `$${v.toFixed(2)}`; }

function renderProducts() {
	$products.innerHTML = '';
	if (!Array.isArray(products) || products.length === 0) {
		$products.innerHTML = '<p class="text-sm text-gray-500">No hay productos para mostrar. Asegúrate de configurar `MOCKAPI_PRODUCTS_URL` en `app.js` y que el endpoint devuelva datos.</p>';
		return;
	}

	for (const p of products) {
		const node = $productTpl.content.cloneNode(true);
		const img = node.querySelector('img');
		const title = node.querySelector('h4');
		const desc = node.querySelector('p');
		const price = node.querySelector('span');
		const btn = node.querySelector('.addBtn');
		const editBtn = node.querySelector('.editBtn');
		const deleteBtn = node.querySelector('.deleteBtn');

		img.src = p.img || '';
		img.alt = p.name || 'Producto';
		title.textContent = p.name || 'Producto';
		desc.textContent = p.desc || '';
		price.textContent = formatCurrency(Number(p.price || 0));
		btn.addEventListener('click', () => addToCart(p.id));
		editBtn.addEventListener('click', () => startEditProduct(p));
		deleteBtn.addEventListener('click', () => handleDeleteProduct(p.id));

		$products.appendChild(node);
	}
}

// Cargar productos exclusivamente desde MockAPI; no hay fallback local
async function loadProducts() {
	if (!MOCKAPI_PRODUCTS_URL || MOCKAPI_PRODUCTS_URL.trim() === '') {
		$products.innerHTML = '<div class="p-4 bg-yellow-50 text-yellow-800 rounded">Configura <code>MOCKAPI_PRODUCTS_URL</code> en <code>app.js</code> para cargar productos desde mockapi.io.</div>';
		return;
	}

	try {
		const res = await fetch(MOCKAPI_PRODUCTS_URL);
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		products = Array.isArray(data) ? data.map(d => ({ id: Number(d.id), name: d.name, price: Number(d.price), img: d.img, desc: d.desc })) : [];
		if (products.length === 0) {
			$products.innerHTML = '<div class="p-4 bg-yellow-50 text-yellow-800 rounded">El endpoint de MockAPI devolvió 0 productos.</div>';
			return;
		}
		renderProducts();
	} catch (err) {
		console.error('Error cargando productos desde MockAPI:', err);
		$products.innerHTML = `<div class="p-4 bg-red-50 text-red-800 rounded">Error cargando productos desde MockAPI: ${err.message}</div>`;
	}
}

// Crear producto en MockAPI (POST) y recargar lista
async function createProduct(payload) {
	if (!MOCKAPI_PRODUCTS_URL || MOCKAPI_PRODUCTS_URL.trim() === '') {
		throw new Error('MOCKAPI_PRODUCTS_URL no está configurada');
	}

	const res = await fetch(MOCKAPI_PRODUCTS_URL, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});

	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Error al crear producto: ${res.status} ${text}`);
	}

	const created = await res.json();
	return created;
}

// Actualizar producto en MockAPI (PUT) y recargar lista
async function updateProduct(productId, payload) {
	if (!MOCKAPI_PRODUCTS_URL || MOCKAPI_PRODUCTS_URL.trim() === '') {
		throw new Error('MOCKAPI_PRODUCTS_URL no está configurada');
	}

	const res = await fetch(`${MOCKAPI_PRODUCTS_URL}/${productId}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});

	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Error al actualizar producto: ${res.status} ${text}`);
	}

	return await res.json();
}

// Borrar producto en MockAPI (DELETE) y recargar lista
async function deleteProduct(productId) {
	if (!MOCKAPI_PRODUCTS_URL || MOCKAPI_PRODUCTS_URL.trim() === '') {
		throw new Error('MOCKAPI_PRODUCTS_URL no está configurada');
	}
	const res = await fetch(`${MOCKAPI_PRODUCTS_URL}/${productId}`, { method: 'DELETE' });
	if (!res.ok) throw new Error(`Error al borrar producto: ${res.status}`);
	return true;
}

async function handleDeleteProduct(productId) {
	if (!confirm('¿Borrar este producto?')) return;
	try {
		await deleteProduct(productId);
		await loadProducts();
	} catch (err) {
		alert('Error borrando producto: ' + err.message);
		console.error(err);
	}
}

// Rellena el formulario para editar
function startEditProduct(product) {
	document.getElementById('pId').value = product.id;
	document.getElementById('pName').value = product.name || '';
	document.getElementById('pPrice').value = product.price || '';
	document.getElementById('pImg').value = product.img || '';
	document.getElementById('pDesc').value = product.desc || '';
	document.getElementById('formTitle').textContent = 'Editar producto';
	document.getElementById('submitBtn').textContent = 'Guardar cambios';
	document.getElementById('cancelEdit').classList.remove('hidden');
	window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
	document.getElementById('pId').value = '';
	document.getElementById('productForm').reset();
	document.getElementById('formTitle').textContent = 'Agregar producto';
	document.getElementById('submitBtn').textContent = 'Crear producto';
	document.getElementById('cancelEdit').classList.add('hidden');
}

// Form handling: enviar nuevo producto a MockAPI
const productForm = document.getElementById('productForm');
if (productForm) {
	productForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		const name = document.getElementById('pName').value.trim();
		const price = Number(document.getElementById('pPrice').value);
		const img = document.getElementById('pImg').value.trim();
		const desc = document.getElementById('pDesc').value.trim();
		const formMsg = document.getElementById('formMsg');
		const id = document.getElementById('pId').value;

		formMsg.textContent = 'Enviando...';
		try {
			if (id && id.trim() !== '') {
				await updateProduct(id, { name, price, img, desc });
				formMsg.textContent = 'Producto actualizado.';
			} else {
				await createProduct({ name, price, img, desc });
				formMsg.textContent = 'Producto creado.';
			}
			// limpiar form y estado de edición
			cancelEdit();
			// recargar lista
			await loadProducts();
		} catch (err) {
			formMsg.textContent = `Error: ${err.message}`;
			console.error(err);
		}
		setTimeout(() => { if (formMsg) formMsg.textContent = ''; }, 3000);
	});
}

const cancelBtn = document.getElementById('cancelEdit');
if (cancelBtn) cancelBtn.addEventListener('click', cancelEdit);

function addToCart(productId) {
	state.cart[productId] = (state.cart[productId] || 0) + 1;
	renderCart();
}

function removeFromCart(productId) {
	if (!state.cart[productId]) return;
	state.cart[productId] -= 1;
	if (state.cart[productId] <= 0) delete state.cart[productId];
	renderCart();
}

function renderCart() {
	$cartItems.innerHTML = '';
	const ids = Object.keys(state.cart).map(id => Number(id));
	if (ids.length === 0) {
		$cartItems.innerHTML = '<p class="text-sm text-gray-500">El carrito está vacío</p>';
		$cartTotal.textContent = formatCurrency(0);
		$cartCount.textContent = '0';
		return;
	}

	let total = 0;
	let count = 0;
	for (const id of ids) {
		const qty = state.cart[id];
		const product = products.find(p => p.id === id);
		const item = document.createElement('div');
		item.className = 'flex items-center gap-3';
		item.innerHTML = `
			<img src="${product.img}" class="w-12 h-12" alt="${product.name}" />
			<div class="flex-1">
				<div class="font-medium">${product.name}</div>
				<div class="text-sm text-gray-600">${formatCurrency(product.price)} x ${qty}</div>
			</div>
			<div class="flex items-center gap-2">
				<button class="bg-gray-200 px-2 py-1 rounded decrease">-</button>
				<span class="w-6 text-center">${qty}</span>
				<button class="bg-gray-200 px-2 py-1 rounded increase">+</button>
			</div>
		`;

		item.querySelector('.increase').addEventListener('click', () => { addToCart(id); });
		item.querySelector('.decrease').addEventListener('click', () => { removeFromCart(id); });

		$cartItems.appendChild(item);

		total += product.price * qty;
		count += qty;
	}

	$cartTotal.textContent = formatCurrency(total);
	$cartCount.textContent = String(count);
}

document.getElementById('cartBtn').addEventListener('click', () => {
	// Simple scroll to cart (aside)
	const cartTop = $cartItems.getBoundingClientRect().top + window.scrollY - 80;
	window.scrollTo({ top: cartTop, behavior: 'smooth' });
});

$checkoutBtn.addEventListener('click', () => {
	const ids = Object.keys(state.cart);
	if (ids.length === 0) {
		alert('El carrito está vacío. Añade algún producto.');
		return;
	}
	// Simula pago y vacía carrito
	alert('Gracias por su compra! (simulado)');
	state.cart = {};
	renderCart();
});

// Inicializar
loadProducts();
renderCart();

```

