# Cuaderno Aéreo: cómo trabajar en este repo

PWA estática, sin build ni dependencias. El README explica la app, el
contenido y la publicación. Aquí va lo que hay que cumplir en cada cambio.

## Flujo

- Cada tarea va en su rama y su worktree (la app de Claude los crea en
  `.claude/worktrees/`), nunca en `main`. Así varias sesiones trabajan a la vez
  sin pisarse.
- Todo entra por PR contra `main`, que no admite push directo. Título y commits
  en español, en imperativo, como en el historial («Añade…», «Separa…»,
  «Precisa…»).
- Antes de subir, pasa la comprobación y arregla lo que diga:

      node publicar/comprobar.mjs

  Es la misma que corre en cada PR (`.github/workflows/comprobar.yml`) y antes
  de publicar. Con errores no se puede fusionar; los avisos no bloquean.
- Si `main` avanza mientras el PR está abierto (otra sesión fusionó lo suyo),
  GitHub pide traer `main` a la rama antes de fusionar, para que lo publicado
  sea justo lo comprobado. Los conflictos suelen estar en `tricks.js`,
  `dibujos.js`, el número de figuras del README y la lista de aparatos de
  `index.html` y `manifest.webmanifest`: conserva lo de las dos ramas y vuelve
  a pasar la comprobación.
- Fusiona el usuario. Al fusionar, la app se publica sola en menos de un
  minuto (`.github/workflows/publicar.yml`). Para deshacer algo ya publicado,
  se revierte su PR.

## Reglas

- No toques `CACHE` en `sw.js`: al publicar se pone sola con el commit. Lo que
  sí hay que hacer es añadir a `ASSETS` cualquier archivo nuevo que use la app.
- CSP: nada de `<script>` ni `<style>` en el HTML, ni atributos `style=` u
  `onclick=` (tampoco en HTML generado desde JS). Ver «Seguridad» en el README.
- Cada figura de `tricks.js` lleva `nombre` (español), `alias` (el nombre
  inglés habitual) e `italiano`: el que usan las escuelas y competiciones
  italianas, a menudo el inglés tal cual, nunca una traducción literal
  inventada. Si los hay, `otros` con nombres alternativos reales. Si no
  encuentras uno fiable, no lo inventes: déjalo sin poner y dilo en el PR.
- Si cambia el número de figuras o de dinámicas, actualízalo en el README.
- Los `id` de las figuras se guardan en el navegador de quien usa la app
  (marcadas, combos guardados): no los cambies sin migrar lo guardado (ver
  `migrarGuardado` en `app.js`).
