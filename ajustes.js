/*
 * Ajustes de la app: la pantalla que se abre con el engranaje de arriba.
 *
 * Todo se guarda junto en el navegador, en AJUSTES_KEY, con un apartado por
 * tema ({ pelo: {…} }). Para añadir otro: su valor de siempre en AJUSTES, cómo se
 * lee en `leerAjustes`, un <section> en #ajustes-app (index.html) y su `build…`.
 *
 * Aquí está también la copia de seguridad, que guarda en un archivo todo lo que
 * la app tiene en el navegador, no solo estos ajustes.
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

/* ---------- Copia de seguridad ---------- */

// Todo lo que la app guarda en el navegador empieza así («cuaderno-aereo:combos»,
// «cuaderno-aereo-dibujo»…): lo que se añada con ese prefijo entra solo en la copia.
// { app: 'cuaderno-aereo', version: 1, fecha: ISO, datos: { clave: texto } }
const ES_MIO = /^cuaderno-aereo[:-]/;
const RECUPERADA_KEY = 'cuaderno-aereo:recuperada';   // en sessionStorage: avisar tras recargar

const misDatos = () => Object.fromEntries(Object.keys(localStorage).filter(k => ES_MIO.test(k)).map(k => [k, localStorage.getItem(k)]));

// El contenido de un archivo de copia, o null si no lo es.
function leerCopia(texto) {
  let c = null;
  try { c = JSON.parse(texto); } catch (e) {}
  if (!c || c.app !== 'cuaderno-aereo' || !c.datos || typeof c.datos !== 'object') return null;
  const datos = Object.fromEntries(Object.entries(c.datos).filter(([k, v]) => ES_MIO.test(k) && typeof v === 'string'));
  const fecha = new Date(c.fecha);
  return Object.keys(datos).length ? { datos, fecha: isNaN(fecha) ? null : fecha } : null;
}

// Cambia todo lo guardado por `datos`. Si no cabe, lo deja como estaba y lanza el error.
function ponerDatos(datos) {
  const antes = misDatos();
  const poner = d => {
    for (const k of Object.keys(misDatos())) localStorage.removeItem(k);
    for (const k in d) localStorage.setItem(k, d[k]);
  };
  try { poner(datos); } catch (e) { poner(antes); throw e; }
}

// «12 figuras marcadas, 5 con notas y 3 combos guardados»
function resumenDatos(datos) {
  const p = [...progresoDe(datos[PROGRESO_KEY] ?? null, datos[FAV_KEY] ?? null).values()];
  const marcadas = p.filter(x => x.estado).length, notas = p.filter(x => x.nota).length, combos = guardadosDe(datos[COMBOS_KEY]).length;
  return `${marcadas} ${marcadas === 1 ? 'figura marcada' : 'figuras marcadas'}, ${notas} con notas y ${combos} ${combos === 1 ? 'combo guardado' : 'combos guardados'}`;
}

function buildCopia() {
  const de = id => document.getElementById(`copia-${id}`);
  const archivo = de('archivo'), estado = de('estado'), confirmar = de('confirmar');
  let copia = null;
  const limpiar = () => { copia = null; archivo.value = ''; confirmar.hidden = true; estado.textContent = ''; };

  de('guardar').addEventListener('click', async () => {
    limpiar();
    const ahora = new Date(), dos = n => String(n).padStart(2, '0');
    const nombre = `cuaderno-aereo-${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}.json`;
    const texto = JSON.stringify({ app: 'cuaderno-aereo', version: 1, fecha: ahora.toISOString(), datos: misDatos() }, null, 1);
    const f = new File([texto], nombre, { type: 'application/json' });
    // En el móvil, el menú de compartir: «Guardar en Archivos», Drive, mandártelo… Si no, se descarga.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); estado.textContent = 'Copia hecha. Déjala donde la encuentres si cambias de móvil.'; return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = nombre;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    estado.textContent = `Copia descargada: ${nombre}`;
  });

  de('abrir').addEventListener('click', () => { limpiar(); archivo.click(); });
  archivo.addEventListener('change', async () => {
    const f = archivo.files[0];
    if (!f) return;
    let texto = '';
    try { if (f.size < 5e6) texto = await f.text(); } catch (e) {}
    limpiar();
    copia = leerCopia(texto);
    if (!copia) { estado.textContent = 'Ese archivo no es una copia de Cuaderno Aéreo.'; return; }
    const cuando = copia.fecha ? ` del ${copia.fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
    de('resumen').textContent = `Copia${cuando}: ${resumenDatos(copia.datos)}. Sustituye lo que hay ahora en este móvil: ${resumenDatos(misDatos())}.`;
    confirmar.hidden = false;
    de('resumen').focus();
  });
  de('no').addEventListener('click', () => { limpiar(); de('abrir').focus(); });
  de('si').addEventListener('click', () => {
    try { ponerDatos(copia.datos); } catch (e) { limpiar(); estado.textContent = 'No se ha podido recuperar: no cabe en este navegador. Lo que tenías sigue igual.'; return; }
    try { sessionStorage.setItem(RECUPERADA_KEY, '1'); } catch (e) {}
    location.reload();
  });

  try {
    if (sessionStorage.getItem(RECUPERADA_KEY)) { sessionStorage.removeItem(RECUPERADA_KEY); avisar('Copia recuperada'); }
  } catch (e) {}
  return limpiar;
}

/* ---------- La pantalla ---------- */

function buildAjustes() {
  const dlg = document.getElementById('ajustes-app'), abrir = document.getElementById('abrir-ajustes');
  const cerrar = document.getElementById('ajustes-app-cerrar');
  const alAbrir = [buildCopia(), buildAjustesPelo()];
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
