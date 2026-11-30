# Cuaderno Aéreo

Referencia de figuras de acrobacia aérea (telas, cuerda lisa y trapecio) pensada para
consultar desde el móvil durante el entrenamiento.

- 33 figuras con pasos, prerrequisitos, errores comunes y notas de seguridad.
- Búsqueda que ignora tildes, filtros por aparato y nivel.
- Marca las figuras que estás trabajando (se guardan en el navegador).
- Instalable en la pantalla de inicio y utilizable sin cobertura.

Sitio estático sin dependencias ni build: se despliega tal cual.

## En local

    python3 -m http.server 8777

## Contenido

Las figuras están en `tricks.js`. Añadir una es meter un objeto más en `TRUCOS`
con `id`, `nombre`, `alias`, `aparato`, `nivel` (1-3), `pasos`, `requisitos`,
y opcionalmente `errores` y `seguridad`.

## Aviso

Es una guía de repaso, no un sustituto de tu profe. Las caídas, siempre con
colchoneta y supervisión.
