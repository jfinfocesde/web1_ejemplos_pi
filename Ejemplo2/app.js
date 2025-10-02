// Configuración: endpoint de MockAPI (cambia por tu endpoint en mockapi.io)
// Ejemplo: https://63f1b8cbdxxxx.mockapi.io/api/v1/products
const MOCKAPI_PRODUCTS_URL = 'https://68dedd3a898434f413563995.mockapi.io/ReseasApp';

// Nota: ya no usamos productos por defecto. Todos los productos deben venir desde MockAPI.
let products = [];

const state = {
  cart: {}, // productId -> quantity
};

const $products = document.getElementById('products');
const $productTpl = document.getElementById('productTpl');
const $cartItems = document.getElementById('cartItems');
const $cartTotal = document.getElementById('cartTotal');
const $cartCount = document.getElementById('cartCount');
const $checkoutBtn = document.getElementById('checkoutBtn');

function formatCurrency(v) {
  return `$${v.toFixed(2)}`;
}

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
