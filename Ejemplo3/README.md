# Ejemplo3 - Sistema de Asignación de Citas

Este ejemplo implementa un pequeño sistema de asignación de citas (CRUD) usando TailwindCSS para estilos y MockAPI (mockapi.io) como backend de prueba.

Características
- Listar citas (GET)
- Crear nuevas citas (POST)
- Editar citas existentes (PUT)
- Borrar citas (DELETE)
- Interfaz responsiva con Tailwind (CDN)

Archivos
- `index.html` — Interfaz y formulario para crear/editar citas.
- `app.js` — Lógica para consumir MockAPI y manejar la UI.

Cómo usar
1. Copia la carpeta `Ejemplo3` a tu máquina.
2. Crea un recurso `appointments` en https://mockapi.io/ y copia la URL del endpoint.
3. Abre `Ejemplo3/app.js` y asigna la URL a la constante `MOCKAPI_APPTS_URL`.
4. Abre `Ejemplo3/index.html` en el navegador.

Ejemplo de objeto `appointment` (JSON) para MockAPI:

```json
{
  "id": 1,
  "client": "María Pérez",
  "date": "2025-10-10",
  "time": "10:30",
  "service": "Consulta",
  "notes": "Primera visita"
}
```

