/*
 * Ajustes de la app: la pantalla que se abre con el engranaje de arriba.
 *
 * Todo se guarda junto en el navegador, en AJUSTES_KEY, con un apartado por
 * tema ({ pelo: {…} }). Para añadir otro: su valor de siempre en AJUSTES, cómo se
 * lee en `leerAjustes`, un <section> en #ajustes-app (index.html) y su `build…`.
 *
 * Se carga después de app.js y de dibujo3d.js, y usa sus piezas (icono, chip,
 * pintarChips, tiene, estadoDibujo, Dibujo3D…).
 */

const AJUSTES_KEY = 'cuaderno-aereo:ajustes';

/* ---------- Pelo del muñeco 3D ---------- */

// Lo que se puede elegir. Las claves son las de `peinado`, en dibujo3d.js.
const OPCIONES_PELO = {
  forma: { suelto: 'Suelto', coleta: 'Coleta', trenza: 'Trenza', mono: 'Moño', rapado: 'Rapado' },
  largo: { corto: 'Corto', media: 'Media melena', largo: 'Largo' },
  textura: { liso: 'Liso', ondulado: 'Ondulado', rizado: 'Rizado' },
  volumen: { poco: 'Poco', normal: 'Normal', mucho: 'Mucho' },
  flequillo: { no: 'Sin flequillo', si: 'Con flequillo' }
};
// En qué peinados se nota cada opción; en los demás no sale.
const PELO_SOLO_EN = {
  largo: ['suelto', 'coleta', 'trenza'],
  textura: ['suelto', 'coleta'],
  volumen: ['suelto', 'coleta', 'trenza', 'mono'],
  flequillo: ['suelto', 'coleta', 'trenza', 'mono']
};
// Los colores están en styles.css ([data-pelo]). También vale uno a medida: '#rrggbb'.
const COLORES_PELO = { castano: 'Castaño', negro: 'Negro', rubio: 'Rubio', pelirrojo: 'Pelirrojo', canoso: 'Canoso', rosa: 'Rosa' };
const esColorPropio = c => /^#[0-9a-f]{6}$/i.test(c);

const PELO_DE_SIEMPRE = { ...Dibujo3D.peinado(), color: 'castano' };
const AJUSTES = { pelo: { ...PELO_DE_SIEMPRE } };

function leerAjustes() {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(AJUSTES_KEY) || '{}'); } catch (e) {}
  const pelo = g?.pelo || {};
  for (const k in OPCIONES_PELO) if (tiene(OPCIONES_PELO[k], pelo[k])) AJUSTES.pelo[k] = pelo[k];
  if (tiene(COLORES_PELO, pelo.color) || esColorPropio(pelo.color)) AJUSTES.pelo.color = pelo.color;
}
const guardarAjustes = () => { try { localStorage.setItem(AJUSTES_KEY, JSON.stringify(AJUSTES)); } catch (e) {} };

// El color va en `--pelo`, en la raíz de la página, y de ahí lo lee el 3D al pintar.
function aplicarPelo() {
  const { color, ...peinado } = AJUSTES.pelo, raiz = document.documentElement;
  if (esColorPropio(color)) {
    delete raiz.dataset.pelo;
    raiz.style.setProperty('--pelo', color);
  } else {
    raiz.style.removeProperty('--pelo');
    raiz.dataset.pelo = color;
  }
  Dibujo3D.peinar(peinado);
}

// Las dos posturas de la muestra: el pelo cuelga siempre hacia el suelo, así que hay
// que verlo del derecho y cabeza abajo.
const MUESTRAS_PELO = {
  pie: ['De pie', { suelo: true, fotogramas: [postura({ en: [100, 166], brazoI: [10, 16], brazoD: [-8, -2], piernaI: [3, 0], piernaD: [-3, -3] })] }],
  abajo: ['Cabeza abajo', { aparato: [['linea', [96, 0], [96, 32]], ['barra', [96, 32]]],
    fotogramas: [postura({ fijo: ['rodillaI', [96, 36]], tronco: 0, brazoI: [160, 176], brazoD: [166, 180], piernaI: [176, 290], piernaD: [174, 288] })] }]
};

function buildAjustesPelo() {
  const lienzo = Dibujo3D.crear(), hueco = document.getElementById('pelo-lienzo');
  const quitar = document.getElementById('pelo-quitar'), nombreColor = document.getElementById('pelo-color-nombre');
  const propio = document.getElementById('pelo-propio');
  let muestra = 'pie';
  hueco.append(lienzo.el);

  // La cámara se acerca a la cabeza, un poco por encima del centro: el pelo cuelga.
  const encuadrar = () => {
    const fig = MUESTRAS_PELO[muestra][1], { cabeza } = fig.fotogramas[0], zoom = 3;
    // De pie mira a la derecha y colgado, a la izquierda: se gira para verle la cara.
    lienzo.vista({ giro: muestra === 'pie' ? -34 : 34, alto: 14, zoom, x: -(cabeza[0] - 100) * .83 * zoom / 232, y: (120 - cabeza[1]) * .97 * zoom / 232 - .24 });
  };
  const pintarMuestra = () => {
    const [nombre, fig] = MUESTRAS_PELO[muestra];
    lienzo.pintar(estadoDibujo(fig, 0, 0, 1), !!fig.suelo, `El muñeco, ${nombre.toLowerCase()}`);
  };

  const pintar = () => {
    const { pelo } = AJUSTES;
    pintarChips();
    for (const k in PELO_SOLO_EN) document.getElementById(`pelo-ctl-${k}`).hidden = !PELO_SOLO_EN[k].includes(pelo.forma);
    const suyo = esColorPropio(pelo.color);
    nombreColor.textContent = suyo ? 'A tu gusto' : COLORES_PELO[pelo.color];
    propio.parentElement.classList.toggle('elegido', suyo);
    if (suyo) propio.value = pelo.color;
    quitar.hidden = Object.keys(PELO_DE_SIEMPRE).every(k => pelo[k] === PELO_DE_SIEMPRE[k]);
  };
  const cambiar = cambios => {
    Object.assign(AJUSTES.pelo, cambios);
    guardarAjustes();
    aplicarPelo();
    pintar();
  };

  document.getElementById('pelo-muestra').append(...Object.entries(MUESTRAS_PELO).map(([k, [nombre]]) =>
    chip(nombre, () => muestra === k, () => { muestra = k; pintarChips(); pintarMuestra(); encuadrar(); }, { cls: 'segmento' })));
  for (const k in OPCIONES_PELO) {
    document.getElementById(`pelo-${k}`).append(...Object.entries(OPCIONES_PELO[k]).map(([v, nombre]) =>
      chip(nombre, () => AJUSTES.pelo[k] === v, () => cambiar({ [k]: v }))));
  }
  document.getElementById('pelo-color').prepend(...Object.entries(COLORES_PELO).map(([c, nombre]) => {
    const b = chip('', () => AJUSTES.pelo.color === c, () => cambiar({ color: c }), { cls: 'color-pelo', nombre });
    b.dataset.pelo = c;
    return b;
  }));
  propio.addEventListener('input', () => cambiar({ color: propio.value }));
  // Tocarlo ya lo elige, aunque se deje el color que trae.
  propio.addEventListener('click', () => { if (!esColorPropio(AJUSTES.pelo.color)) cambiar({ color: propio.value }); });
  quitar.addEventListener('click', () => { cambiar(PELO_DE_SIEMPRE); document.getElementById('pelo-forma').firstChild.focus(); });

  return () => { pintar(); pintarMuestra(); encuadrar(); };
}

/* ---------- La pantalla ---------- */

function buildAjustes() {
  const dlg = document.getElementById('ajustes-app'), abrir = document.getElementById('abrir-ajustes');
  const cerrar = document.getElementById('ajustes-app-cerrar');
  const alAbrir = [buildAjustesPelo()];
  abrir.append(icono('engranaje'));
  cerrar.append(icono('cerrar'));
  abrir.addEventListener('click', () => {
    pararPalmadas();
    dlg.showModal();
    dlg.scrollTop = 0;
    for (const f of alAbrir) f();
    document.getElementById('ajustes-app-titulo').focus();
  });
  cerrar.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => abrir.focus({ preventScroll: true }));
}

leerAjustes();
aplicarPelo();
buildAjustes();
