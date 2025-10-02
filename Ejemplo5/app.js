// Habit Tracker - Ejemplo5
// Configura tus endpoints MockAPI:
// - Habits resource: e.g. https://<tu>.mockapi.io/api/v1/habits
// - Completions resource (opcional): e.g. https://<tu>.mockapi.io/api/v1/completions
const MOCKAPI_HABITS_URL = '';
const MOCKAPI_COMPLETIONS_URL = ''; // cada completion: { id, habitId, date }

let habits = [];
let currentWeekStart = getWeekStart(new Date());

const $habits = document.getElementById('habits');
const tpl = document.getElementById('habitTpl');

function getWeekStart(d) {
  const dt = new Date(d);
  const day = dt.getDay();
  const diff = dt.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  return new Date(dt.setDate(diff));
}

function formatWeekLabel(start) {
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
}

async function loadHabits() {
  if (!MOCKAPI_HABITS_URL || MOCKAPI_HABITS_URL.trim() === '') {
    $habits.innerHTML = '<div class="p-4 bg-yellow-50 rounded">Configura MOCKAPI_HABITS_URL en app.js</div>';
    return;
  }
  try {
    const res = await fetch(MOCKAPI_HABITS_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    habits = Array.isArray(data) ? data.map(h => ({ id: Number(h.id), name: h.name, desc: h.desc })) : [];
    renderHabits();
  } catch (err) {
    $habits.innerHTML = `<div class="p-4 bg-red-50 text-red-800 rounded">Error cargando hábitos: ${err.message}</div>`;
  }
}

async function loadCompletionsForWeek(habitId, weekStart) {
  if (!MOCKAPI_COMPLETIONS_URL) return [];
  const start = new Date(weekStart);
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  // MockAPI filtering might vary; fetch all and filter client-side
  const res = await fetch(MOCKAPI_COMPLETIONS_URL);
  if (!res.ok) throw new Error('Error cargando completions');
  const data = await res.json();
  return data.filter(c => Number(c.habitId) === Number(habitId) && new Date(c.date) >= start && new Date(c.date) <= end).map(c => c.date);
}

async function renderHabits() {
  document.getElementById('weekLabel').textContent = formatWeekLabel(currentWeekStart);
  $habits.innerHTML = '';
  if (habits.length === 0) {
    $habits.innerHTML = '<div class="p-4 bg-yellow-50 rounded">No hay hábitos. Crea uno en el panel derecho.</div>';
    return;
  }

  for (const h of habits) {
    const node = tpl.content.cloneNode(true);
    node.querySelector('.habit-name').textContent = h.name;
    node.querySelector('.habit-desc').textContent = h.desc || '';
    const daysContainer = node.querySelector('.habit-days');
    // crear 7 casillas para la semana
    for (let i = 0; i < 7; i++) {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      const btn = document.createElement('button');
      btn.className = 'w-8 h-8 border rounded text-sm';
      btn.textContent = d.getDate();
      btn.dataset.date = d.toISOString().slice(0, 10);
      btn.addEventListener('click', () => toggleCompletion(h.id, btn));
      daysContainer.appendChild(btn);
    }
    // cargar completions para este habito en la semana
    (async () => {
      try {
        const completedDates = await loadCompletionsForWeek(h.id, currentWeekStart);
        for (const child of daysContainer.children) {
          if (completedDates.includes(child.dataset.date)) {
            child.classList.add('bg-green-400', 'text-white');
          }
        }
      } catch (err) {
        console.error(err);
      }
    })();

    node.querySelector('.editBtn').addEventListener('click', () => startEdit(h));
    node.querySelector('.deleteBtn').addEventListener('click', async () => {
      if (!confirm('¿Borrar este hábito?')) return;
      try {
        await deleteHabit(h.id);
        await loadHabits();
      } catch (err) { alert('Error: ' + err.message); }
    });

    $habits.appendChild(node);
  }
}

async function createHabit(payload) {
  const res = await fetch(MOCKAPI_HABITS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Error creando hábito');
  return await res.json();
}

async function updateHabit(id, payload) {
  const res = await fetch(`${MOCKAPI_HABITS_URL}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Error actualizando hábito');
  return await res.json();
}

async function deleteHabit(id) {
  const res = await fetch(`${MOCKAPI_HABITS_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Error borrando hábito');
  return true;
}

async function toggleCompletion(habitId, btn) {
  if (!MOCKAPI_COMPLETIONS_URL || MOCKAPI_COMPLETIONS_URL.trim() === '') { alert('MOCKAPI_COMPLETIONS_URL no configurada'); return; }
  const date = btn.dataset.date;
  // verificar si existe completion para habitId+date
  const res = await fetch(MOCKAPI_COMPLETIONS_URL);
  if (!res.ok) { alert('Error comprobando completions'); return; }
  const data = await res.json();
  const found = data.find(c => Number(c.habitId) === Number(habitId) && c.date === date);
  if (found) {
    // borrar
    await fetch(`${MOCKAPI_COMPLETIONS_URL}/${found.id}`, { method: 'DELETE' });
    btn.classList.remove('bg-green-400', 'text-white');
  } else {
    // crear
    await fetch(MOCKAPI_COMPLETIONS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ habitId, date }) });
    btn.classList.add('bg-green-400', 'text-white');
  }
}

function startEdit(h) {
  document.getElementById('hId').value = h.id;
  document.getElementById('hName').value = h.name;
  document.getElementById('hDesc').value = h.desc || '';
  document.getElementById('formMsg').textContent = '';
  document.getElementById('cancelBtn').classList.remove('hidden');
}

document.getElementById('habitForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('hId').value;
  const payload = { name: document.getElementById('hName').value.trim(), desc: document.getElementById('hDesc').value.trim() };
  try {
    if (!MOCKAPI_HABITS_URL || MOCKAPI_HABITS_URL.trim() === '') throw new Error('MOCKAPI_HABITS_URL no configurada');
    if (id && id.trim() !== '') {
      await updateHabit(id, payload);
      document.getElementById('formMsg').textContent = 'Hábito actualizado.';
    } else {
      await createHabit(payload);
      document.getElementById('formMsg').textContent = 'Hábito creado.';
    }
    document.getElementById('habitForm').reset();
    document.getElementById('hId').value = '';
    document.getElementById('cancelBtn').classList.add('hidden');
    await loadHabits();
  } catch (err) { document.getElementById('formMsg').textContent = 'Error: ' + err.message; }
});

document.getElementById('cancelBtn').addEventListener('click', () => { document.getElementById('habitForm').reset(); document.getElementById('hId').value = ''; document.getElementById('cancelBtn').classList.add('hidden'); document.getElementById('formMsg').textContent = ''; });

document.getElementById('prevWeek').addEventListener('click', async () => { currentWeekStart.setDate(currentWeekStart.getDate() - 7); await loadHabits(); });
document.getElementById('nextWeek').addEventListener('click', async () => { currentWeekStart.setDate(currentWeekStart.getDate() + 7); await loadHabits(); });

// Inicializar
loadHabits();
