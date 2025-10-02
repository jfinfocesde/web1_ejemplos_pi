// app.js - Lógica principal del sistema de reseñas
// Cambia este endpoint por el tuyo de MockAPI
const API_URL = 'https://68dedd3a898434f413563995.mockapi.io/ReseasApp';

const reviewsContainer = document.getElementById('reviews');
const sortSelect = document.getElementById('sort');
const reviewForm = document.getElementById('reviewForm');
const formError = document.getElementById('formError');

let reviews = [];

// Función para obtener reseñas de la API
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

// Función para renderizar las reseñas
function renderReviews() {
    // Ordenar según el filtro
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
}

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
