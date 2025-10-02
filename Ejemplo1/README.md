
# Sistema de Reseñas con Vanilla JavaScript

Este proyecto es una aplicación web sencilla que permite visualizar, filtrar, agregar, editar y eliminar reseñas consumiendo datos desde una API simulada en [MockAPI](https://mockapi.io/).

---

## Estructura de Archivos

## Estructura de Archivos

- `index.html`: Estructura principal de la página y modal de edición.
- `app.js`: Lógica de obtención, visualización, filtrado, edición y eliminación de reseñas.

---

## Código Completo

### index.html
```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistema de Reseñas</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100 min-h-screen">
    <div class="max-w-xl mx-auto mt-10 bg-white shadow-lg rounded-xl p-8">
        <h1 class="text-3xl font-bold text-center text-blue-700 mb-8">Sistema de Reseñas</h1>
        <section class="mb-8">
            <h2 class="text-xl font-semibold mb-4 text-gray-700">Agregar Reseña</h2>
            <form id="reviewForm" class="space-y-4">
                <input type="text" id="author" name="author" placeholder="Tu nombre" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                <select id="rating" name="rating" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <option value="">Puntuación</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                </select>
                <textarea id="comment" name="comment" placeholder="Comentario" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"></textarea>
                <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition">Enviar</button>
            </form>
            <div id="formError" class="text-red-600 mt-2 text-sm"></div>
        </section>
        <section class="mb-6 flex items-center gap-2">
            <label for="sort" class="text-gray-600 font-medium">Ordenar por puntuación:</label>
            <select id="sort" class="px-3 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="desc">Mayor a menor</option>
                <option value="asc">Menor a mayor</option>
            </select>
        </section>
        <section id="reviews" class="space-y-6">
            <!-- Las reseñas se mostrarán aquí -->
        </section>
        <!-- Modal para editar reseña -->
        <div id="editModal" class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 hidden">
            <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
                <h2 class="text-xl font-semibold mb-4 text-gray-700">Editar Reseña</h2>
                <form id="editForm" class="space-y-4">
                    <input type="text" id="editAuthor" name="author" placeholder="Tu nombre" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <select id="editRating" name="rating" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <option value="">Puntuación</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                    </select>
                    <textarea id="editComment" name="comment" placeholder="Comentario" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"></textarea>
                    <div class="flex gap-2">
                        <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition">Guardar</button>
                        <button type="button" id="cancelEdit" class="bg-gray-400 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-500 transition">Cancelar</button>
                    </div>
                </form>
                <div id="editError" class="text-red-600 mt-2 text-sm"></div>
            </div>
        </div>
    </div>
    <script src="app.js"></script>
</body>
</html>
```

---

### styles.css
```css
body {
    font-family: Arial, sans-serif;
    background: #f4f4f4;
    margin: 0;
    padding: 0;
}
.container {
    max-width: 600px;
    margin: 40px auto;
    background: #fff;
    padding: 24px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
h1 {
    text-align: center;
    color: #333;
}
.add-review {
    margin-bottom: 32px;
}
.add-review form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.add-review input,
.add-review select,
.add-review textarea {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1em;
}
.add-review button {
    background: #007bff;
    color: #fff;
    border: none;
    padding: 10px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1em;
    transition: background 0.2s;
}
.add-review button:hover {
    background: #0056b3;
}
.error {
    color: #d8000c;
    font-size: 0.95em;
    margin-top: 4px;
}
.filter {
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 8px;
}
.reviews {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.review {
    background: #f9f9f9;
    border-radius: 6px;
    padding: 16px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.review-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}
.review-author {
    font-weight: bold;
    color: #007bff;
}
.review-rating {
    color: #f5b301;
    font-size: 1.2em;
}
.review-comment {
    color: #333;
    margin-top: 6px;
}
```

---

### app.js
```js
// Cambia este endpoint por el tuyo de MockAPI
const API_URL = 'https://<tu-endpoint>.mockapi.io/api/reviews';

const reviewsContainer = document.getElementById('reviews');
const sortSelect = document.getElementById('sort');
const reviewForm = document.getElementById('reviewForm');
const formError = document.getElementById('formError');

let reviews = [];

// Obtener reseñas de la API
async function fetchReviews() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Error al obtener reseñas');
        reviews = await res.json();
        renderReviews();
    } catch (err) {
        reviewsContainer.innerHTML = `<div class="error">${err.message}</div>`;
    }
}

// Renderizar reseñas
function renderReviews() {
    const sorted = [...reviews].sort((a, b) => {
        return sortSelect.value === 'asc' ? a.rating - b.rating : b.rating - a.rating;
    });
    reviewsContainer.innerHTML = sorted.map(review => `
        <div class="rounded-lg bg-gray-50 shadow p-5">
            <div class="flex items-center justify-between mb-2">
                <span class="font-bold text-blue-700">${escapeHtml(review.author)}</span>
                <span class="text-yellow-400 text-lg">${renderStars(review.rating)}</span>
            </div>
            <div class="text-gray-700 mt-1 mb-2">${escapeHtml(review.comment)}</div>
            <div class="flex gap-2">
                <button class="edit-btn bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded transition" data-id="${review.id}">Editar</button>
                <button class="delete-btn bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition" data-id="${review.id}">Eliminar</button>
            </div>
        </div>
    `).join('');
    // Asignar eventos a los botones
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = btn.getAttribute('data-id');
            if (confirm('¿Seguro que deseas eliminar esta reseña?')) {
                await deleteReview(id);
            }
        });
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            openEditModal(id);
        });
    });
}

// Eliminar reseña
async function deleteReview(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Error al eliminar reseña');
        reviews = reviews.filter(r => r.id !== id);
        renderReviews();
    } catch (err) {
        alert(err.message);
    }
}

// Modal de edición
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editAuthor = document.getElementById('editAuthor');
const editRating = document.getElementById('editRating');
const editComment = document.getElementById('editComment');
const editError = document.getElementById('editError');
const cancelEdit = document.getElementById('cancelEdit');
let editingId = null;

function openEditModal(id) {
    const review = reviews.find(r => r.id === id);
    if (!review) return;
    editingId = id;
    editAuthor.value = review.author;
    editRating.value = review.rating;
    editComment.value = review.comment;
    editError.textContent = '';
    editModal.classList.remove('hidden');
}

function closeEditModal() {
    editingId = null;
    editModal.classList.add('hidden');
}

cancelEdit.addEventListener('click', closeEditModal);

editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    editError.textContent = '';
    const author = editAuthor.value.trim();
    const rating = parseInt(editRating.value);
    const comment = editComment.value.trim();
    if (!author || !comment || isNaN(rating) || rating < 1 || rating > 5) {
        editError.textContent = 'Por favor, completa todos los campos correctamente.';
        return;
    }
    try {
        const res = await fetch(`${API_URL}/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author, rating, comment })
        });
        if (!res.ok) throw new Error('Error al editar reseña');
        const updated = await res.json();
        reviews = reviews.map(r => r.id === editingId ? updated : r);
        renderReviews();
        closeEditModal();
    } catch (err) {
        editError.textContent = err.message;
    }
});

// Función para mostrar estrellas según la puntuación
function renderStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? '★' : '☆';
    }
    return stars;
}

// Escapar HTML para evitar XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Evento para cambiar el filtro de orden
sortSelect.addEventListener('change', renderReviews);

// Evento para agregar una nueva reseña
reviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';
    const author = reviewForm.author.value.trim();
    const rating = parseInt(reviewForm.rating.value);
    const comment = reviewForm.comment.value.trim();

    // Validación básica
    if (!author || !comment || isNaN(rating) || rating < 1 || rating > 5) {
        formError.textContent = 'Por favor, completa todos los campos correctamente.';
        return;
    }

    // Enviar la reseña a la API
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author, rating, comment })
        });
        if (!res.ok) throw new Error('Error al agregar reseña');
        const newReview = await res.json();
        reviews.push(newReview);
        renderReviews();
        reviewForm.reset();
    } catch (err) {
        formError.textContent = err.message;
    }
});

// Inicializar la app
fetchReviews();
```

---

## Cómo crear tu API en MockAPI

Sigue estos pasos para crear el endpoint de reseñas en MockAPI:

1. **Accede a [MockAPI](https://mockapi.io/)**
    - Ve a https://mockapi.io/ y haz clic en "Sign Up" para crear una cuenta gratuita (o inicia sesión si ya tienes una).

2. **Crea un nuevo proyecto**
    - Haz clic en "Create new project" y ponle un nombre, por ejemplo: `ReseñasApp`.

3. **Agrega un recurso (endpoint)**
    - Dentro del proyecto, haz clic en "Create new resource" y nómbralo, por ejemplo: `reviews`.

4. **Define la estructura de los datos**
    - Agrega los siguientes campos al recurso:
      - `author` (string)
      - `rating` (number)
      - `comment` (string)
    - El campo `id` se genera automáticamente.

5. **Obtén la URL del endpoint**
    - Una vez creado el recurso, verás la URL en la parte superior, por ejemplo:
      `https://<tu-subdominio>.mockapi.io/api/reviews`
    - Copia esta URL y reemplázala en la variable `API_URL` de tu archivo `app.js`.

6. **Prueba tu API**
    - Puedes agregar datos de prueba manualmente desde la interfaz de MockAPI.
    - Tu aplicación ya puede consumir y agregar reseñas usando este endpoint.

---

