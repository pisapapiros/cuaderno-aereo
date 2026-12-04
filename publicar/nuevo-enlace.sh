#!/bin/sh
# Cambia la clave secreta de la ruta y vuelve a publicar la app.
# El enlace anterior deja de funcionar: quien lo tenga se queda con la versión
# que ya tenía en su navegador, pero no recibe las nuevas.
set -e

CLAVE=$(uuidgen | tr 'A-Z' 'a-z')
gh secret set CLAVE --body "$CLAVE"
gh workflow run publicar.yml --ref main

ENLACE="https://pisapapiros.github.io/cuaderno-aereo/$CLAVE/"
command -v pbcopy >/dev/null && printf '%s' "$ENLACE" | pbcopy && echo "(copiado al portapapeles)"
echo "Enlace nuevo (apúntalo: GitHub no deja volver a leer la clave):"
echo "  $ENLACE"
echo "Estará listo en un par de minutos. Progreso: gh run watch"
