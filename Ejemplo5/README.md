# Ejemplo5 - Habit Tracker

Esta aplicación es un "Habit Tracker" para registrar hábitos y marcar completados por fecha. Usa TailwindCSS (CDN) y MockAPI para almacenamiento de datos.

Características
- Crear/editar/borrar hábitos
- Ver una semana a la vez y marcar completados por día
- Persistencia de completados en MockAPI (recurso `completions`)

Archivos
- `index.html` — Interfaz con formulario y vista semanal.
- `app.js` — Lógica: CRUD de hábitos y toggling de completados (usa dos endpoints MockAPI).

Instalación y uso
1. Crea en https://mockapi.io/ dos recursos: `habits` y `completions`.
   - `habits` objetos: { id, name, desc }
   - `completions` objetos: { id, habitId, date }
2. Abre `Ejemplo5/app.js` y configura `MOCKAPI_HABITS_URL` y `MOCKAPI_COMPLETIONS_URL` con las URLs de tus recursos.
3. Abre `Ejemplo5/index.html` en el navegador.

Ejemplo de objeto `habit`:
```json
{ "id": 1, "name": "Beber agua", "desc": "Tomar 8 vasos" }
```

Ejemplo de objeto `completion`:
```json
{ "id": 1, "habitId": 1, "date": "2025-10-02" }
```

