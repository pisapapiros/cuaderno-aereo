/* ---------- Rutinas: calentamiento y estiramiento guiados ----------
 *
 * Los ejercicios están en ejercicios.js. Aquí se monta la rutina (distinta
 * cada vez, según el aparato o la zona y los minutos), la pestaña «Rutinas» y
 * el reproductor: un temporizador a pantalla completa con el monigote, voz y
 * pitidos, para hacerla sin mirar el móvil. Se carga después de app.js y usa
 * sus piezas (icono, chip, estadoDibujo, svgDibujo, Dibujo3D…).
 */

const RUTINAS_KEY = 'cuaderno-aereo:rutinas';     // ajustes
const HISTORIAL_KEY = 'cuaderno-aereo:historial'; // rutinas terminadas: { t: 'c' | 'e', d: ms, s: segundos }
const SONIDO_KEY = 'cuaderno-aereo:sonido';

const MODOS = {
  calentar: { nombre: 'Calentamiento', prepara: 5, cambio: 4, hecho: '¡Calentamiento hecho!', letra: 'c' },
  estirar: { nombre: 'Estiramiento', prepara: 7, cambio: 5, hecho: '¡Estiramiento hecho!', letra: 'e' }
};
// Grupos del calentamiento, en orden, y la parte del tiempo de cada uno.
const GRUPOS = [['activar', .14], ['articular', .3], ['dinamico', .22], ['fuerza', .16], ['aparato', .18]];
const NOMBRE_GRUPO = { activar: 'Subir pulsaciones', articular: 'Movilidad', dinamico: 'Estiramientos dinámicos',
  fuerza: 'Activación', aparato: 'En el aparato' };
const ZONAS = { completo: 'Completo', piernas: 'Piernas', espalda: 'Espalda', hombros: 'Hombros' };
const REPARTO_ZONAS = [['piernas', .42], ['espalda', .28], ['hombros', .3]];
const MINUTOS = [5, 10, 15];
const SIN_APARATO = 'suelo';
// Si el calentamiento lleva el grupo «En el aparato» (colgarse). Acroyoga,
// portes, banquina, acrobacias y verticales (`deSuelo` en tricks.js) no tienen de dónde
// colgarse: calientan como sin aparato.
const calientaColgada = ap => ap !== SIN_APARATO && !APARATOS[ap].deSuelo;
// En los estiramientos, cuanto más larga la rutina, más tiempo en cada postura.
const ALARGA = { 5: 1, 10: 1.25, 15: 1.5 };

const CONSEJOS = {
  calentar: [
    'Sin profe delante, calentar es tu seguro: hombros y muñecas son lo que más sufre en aéreos.',
    'Si un ejercicio te duele (no que cueste: que duela), cámbialo con ⇄ y coméntalo en clase.',
    'Después de calentar, empieza en el aparato con figuras fáciles y a poca altura.',
    'Calentar no es cansarse: termina con calor en el cuerpo y el agarre fresco.'
  ],
  estirar: [
    'Estira en caliente, sin rebotes y sin dolor: tensión sí, dolor no.',
    'Respira despacio y suelta un poco más en cada exhalación.',
    'En los spagat importa más la cadera cuadrada que llegar al suelo.',
    'Si no llegas, pon cojines o bloques debajo: mejor que forzar.'
  ]
};
const FRASES_FIN = {
  calentar: ['Hombros despiertos y muñecas listas. ¡A volar!', 'Cuerpo a punto: ahora sí, al aparato.',
    'Calentar también es entrenar. Bien hecho.', 'Con calor en el cuerpo todo sale mejor.'],
  estirar: ['Buen trabajo. Bebe agua y descansa.', 'La flexibilidad se gana así: poco a poco y a menudo.',
    'Cuerpo suelto. ¡Hasta el próximo entreno!', 'Lo que estiras hoy, lo notas en la próxima figura.']
};
const FRASES_MITAD = {
  calentar: ['¡Vamos!', 'Mitad.', 'Así, sigue.', 'Muy bien.'],
  estirar: ['Respira hondo.', 'Suelta en cada exhalación.', 'Relaja la cara y los hombros.', 'Sin dolor, solo tensión.']
};

const azarDe = arr => arr[Math.floor(Math.random() * arr.length)];
const barajar = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const redondear5 = s => Math.max(5, Math.round(s / 5) * 5);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- Ajustes e historial (en el navegador) ---------- */

const rut = { modo: 'calentar', aparato: combo.aparato, minCalentar: 10, zona: 'completo', minEstirar: 10, modoElegido: false };
try {
  const g = JSON.parse(localStorage.getItem(RUTINAS_KEY) || '{}');
  if (g && typeof g === 'object') {
    if (g.aparato === 'acroportes') g.aparato = 'acroyoga';   // antes de separarse en acroyoga y portes
    if (g.aparato === SIN_APARATO || tiene(APARATOS, g.aparato)) rut.aparato = g.aparato;
    if (MINUTOS.includes(g.minCalentar)) rut.minCalentar = g.minCalentar;
    if (tiene(ZONAS, g.zona)) rut.zona = g.zona;
    if (MINUTOS.includes(g.minEstirar)) rut.minEstirar = g.minEstirar;
  }
} catch (e) {}
// El aparato de la app manda. «Sin aparato» se respeta si lo habías elegido,
// salvo en los de suelo, que ya calientan así y no dejan elegirlo.
if (state.aparato && (rut.aparato !== SIN_APARATO || APARATOS[state.aparato].deSuelo)) rut.aparato = state.aparato;
const guardarAjustesRutina = () => {
  try {
    localStorage.setItem(RUTINAS_KEY, JSON.stringify({ aparato: rut.aparato, minCalentar: rut.minCalentar, zona: rut.zona, minEstirar: rut.minEstirar }));
  } catch (e) {}
};

let historial = [];
try {
  const h = JSON.parse(localStorage.getItem(HISTORIAL_KEY) || '[]');
  if (Array.isArray(h)) historial = h.filter(x => x && (x.t === 'c' || x.t === 'e') && typeof x.d === 'number' && typeof x.s === 'number');
} catch (e) {}
const guardarHistorial = () => { try { localStorage.setItem(HISTORIAL_KEY, JSON.stringify(historial.slice(-500))); } catch (e) {} };

const minutosDe = modo => modo === 'calentar' ? rut.minCalentar : rut.minEstirar;
const colorRutina = modo => modo === 'estirar' ? 'var(--estirar)'
  : rut.aparato === SIN_APARATO ? 'var(--calentar)' : `var(--${rut.aparato})`;

/* ---------- Dibujos de los ejercicios ---------- */

// El dibujo de un ejercicio, ya listo: con su bucle y su portada. Los de
// colgarse dependen del aparato. Con `espejo`, el del segundo lado.
const dibujosHechos = new Map();
function dibujoDe(ex, aparato, espejo = false) {
  const clave = `${ex.id}|${typeof ex.dibujo === 'function' ? aparato : ''}|${espejo ? 'e' : ''}`;
  if (!dibujosHechos.has(clave)) {
    let d = typeof ex.dibujo === 'function' ? ex.dibujo(aparato === SIN_APARATO ? 'telas' : aparato) : ex.dibujo;
    if (espejo) d = espejar(d);
    const bucle = d.bucle || d.fotogramas.map((_, i) => i);
    dibujosHechos.set(clave, { ...d, bucle, portada: d.portada ?? (bucle.length > 1 ? bucle[1] : bucle[0]) });
  }
  return dibujosHechos.get(clave);
}

// El mismo dibujo dado la vuelta (x → 200 − x), para el otro lado. Los de
// perfil pasan a mirar al otro lado (para el pelo del 3D).
function espejar(d) {
  const x = p => Array.isArray(p) ? [200 - p[0], p[1]] : p;
  const pieza = ([tipo, ...pts]) => [tipo, ...pts.map(x)];
  return {
    ...d,
    aparato: d.aparato && d.aparato.map(pieza),
    fotogramas: d.fotogramas.map(f => {
      const g = { ...f };
      for (const j of [...ARTICULACIONES, 'espalda']) if (f[j]) g[j] = x(f[j]);
      if (f.aparato) g.aparato = f.aparato.map(pieza);
      const perfil = distancia(f.hombroI || f.cuello, f.hombroD || f.cuello) < 9;
      if (perfil) g.miraAlOtroLado = !(f.miraAlOtroLado ?? d.miraAlOtroLado);
      return g;
    })
  };
}

// Qué pintar en el instante t (ms desde que empezó): [fotograma, siguiente, k].
function fotogramaEn(d, t) {
  const intro = [];
  for (let f = 0; f < d.bucle[0]; f++) intro.push([f, f + 1]);
  const vuelta = d.bucle.map((f, n) => [f, d.bucle[(n + 1) % d.bucle.length]]);
  if (!intro.length && vuelta.length === 1) return [d.bucle[0], d.bucle[0], 1];
  const ritmo = d.ritmo || 800, paso = ritmo + (d.pausa ?? 200);
  const n = Math.floor(t / paso);
  const par = n < intro.length ? intro[n] : vuelta[(n - intro.length) % vuelta.length];
  let k = Math.min(1, (t - n * paso) / ritmo);
  if (!d.lineal) k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  return [par[0], par[1], k];
}

// Un dibujo que se mueve solo, en bucle, con botón para verlo en 3D. Lo usan
// el reproductor y la ficha de cada ejercicio.
//   visible()   → si devuelve false, se para (y `seguir()` lo vuelve a poner en marcha).
//   cadaFrame() → se llama en cada fotograma pintado.
function animacionEjercicio({ visible, etiqueta = () => '', cadaFrame = () => {} }) {
  const wrap = document.createElement('figure');
  wrap.className = 'dibujo';
  const lienzo = document.createElement('div');
  lienzo.className = 'dib-lienzo';
  wrap.append(lienzo);
  let dib = null, t = 0, ultimo = null, raf = null, parado = false, en3D = false, lienzo3D = null;
  const pintar = () => {
    if (!dib) return;
    const [i, j, k] = movimientoReducido() ? [dib.portada, dib.portada, 1] : fotogramaEn(dib, t);
    const estado = estadoDibujo(dib, i, j, k), suelo = dib.fotogramas[k < .5 ? i : j].suelo ?? !!dib.suelo;
    if (en3D) lienzo3D.pintar(estado, suelo, etiqueta());
    else lienzo.innerHTML = svgDibujo(suelo, estado, etiqueta());
  };
  const bucle = ahora => {
    if (!visible()) { raf = null; return; }
    if (ultimo !== null && !parado) t += Math.min(ahora - ultimo, 100);
    ultimo = ahora;
    pintar();
    cadaFrame();
    raf = requestAnimationFrame(bucle);
  };
  const seguir = () => { if (!raf) { ultimo = null; raf = requestAnimationFrame(bucle); } };
  if (typeof Dibujo3D !== 'undefined') {
    const modo = document.createElement('button');
    modo.type = 'button';
    modo.className = 'dib-btn dib-modo';
    const poner = (activo, animar) => {
      en3D = activo;
      modo.textContent = activo ? '2D' : '3D';
      modo.setAttribute('aria-label', activo ? 'Ver el dibujo plano' : 'Ver en 3D');
      wrap.classList.toggle('en-3d', activo);
      if (activo) { lienzo3D ||= Dibujo3D.crear(); lienzo.replaceChildren(lienzo3D.el); }
      pintar();
      if (activo && animar) lienzo3D.entrar();
    };
    modo.addEventListener('click', () => { poner(!en3D, true); Dibujo3D.recordar(en3D); });
    wrap.append(modo);
    poner(Dibujo3D.activo(), false);
  }
  return {
    wrap,
    poner(d) { dib = d; t = 0; pintar(); seguir(); },
    pausar(p) { parado = p; },
    seguir
  };
}

// Miniatura para la lista: la pose de portada (miniDibujo está en app.js).
function miniatura(ex, aparato) {
  const d = dibujoDe(ex, aparato);
  return miniDibujo(d, d.portada);
}

/* ---------- Montar la rutina ---------- */

const costeDe = (modo, it) => MODOS[modo].prepara + it.seg * (it.ex.lados ? 2 : 1) + (it.ex.lados ? MODOS[modo].cambio : 0);
// El primer «prepárate» dura 3 segundos más que los demás.
const duracionDe = r => r.items.reduce((s, it) => s + costeDe(r.modo, it), 0) + 3;

function candidatos(modo, ajustes, grupo) {
  return EJERCICIOS.filter(ex => ex.tipo === modo && !ex.final && (modo === 'calentar'
    ? ex.grupo === grupo && (grupo !== 'aparato' || calientaColgada(ajustes.aparato))
    : grupo === 'completo' || ex.zonas.includes(grupo)));
}

const posicionEn = (modo, ex) => modo === 'calentar' ? GRUPOS.findIndex(([g]) => g === ex.grupo) * 1000 + ex.orden : ex.orden;
const ordenar = (modo, items) => items.sort((a, b) => posicionEn(modo, a.ex) - posicionEn(modo, b.ex));

// Reparte los minutos entre los grupos (o las zonas) y en cada uno coge
// ejercicios al azar, primero los imprescindibles. Si sobra tiempo, añade más
// y, si se acaban, alarga un poco cada uno.
function generarRutina(modo) {
  const minutos = minutosDe(modo);
  const ajustes = { aparato: rut.aparato, zona: rut.zona, minutos };
  const objetivo = minutos * 60;
  const base = ex => modo === 'estirar' ? redondear5(ex.seg * ALARGA[minutos]) : ex.seg;
  const nuevo = (ex, grupo) => ({ ex, base: base(ex), seg: base(ex), grupo });
  const reparto = modo === 'calentar'
    ? GRUPOS.filter(([g]) => g !== 'aparato' || calientaColgada(ajustes.aparato))
    : ajustes.zona === 'completo' ? REPARTO_ZONAS : [[ajustes.zona, 1]];
  const suma = reparto.reduce((s, [, p]) => s + p, 0);
  const items = [], usados = new Set();
  let presupuesto = objetivo - 3;
  // Lo que cierra siempre (la postura del niño) se aparta antes de repartir.
  for (const ex of EJERCICIOS.filter(e => e.tipo === modo && e.final)) {
    const it = nuevo(ex, reparto[reparto.length - 1][0]);
    items.push(it);
    usados.add(ex.id);
    presupuesto -= costeDe(modo, it);
  }
  const meter = (lista, grupo, tope) => {
    let gasto = 0;
    for (const ex of lista) {
      if (usados.has(ex.id)) continue;
      const it = nuevo(ex, grupo), c = costeDe(modo, it);
      // El primero de cada grupo entra siempre; los demás, si caben (con un poco de margen).
      if ((gasto || tope <= 0) && gasto + c > tope + c * .35) continue;
      items.push(it);
      usados.add(ex.id);
      gasto += c;
      if (gasto >= tope - 10) break;
    }
    return gasto;
  };
  let sobra = 0;
  for (const [grupo, parte] of reparto) {
    const lista = candidatos(modo, ajustes, grupo);
    const tope = presupuesto * parte / suma + sobra;
    sobra = tope - meter([...barajar(lista.filter(e => e.prioridad)), ...barajar(lista.filter(e => !e.prioridad))], grupo, tope);
  }
  // Si aún sobra, más ejercicios de cualquier grupo.
  if (sobra > 20) {
    const resto = barajar(reparto.flatMap(([g]) => candidatos(modo, ajustes, g).map(ex => [ex, g])));
    for (const [ex, g] of resto) {
      if (sobra <= 20) break;
      if (usados.has(ex.id)) continue;
      const it = nuevo(ex, g), c = costeDe(modo, it);
      if (c > sobra + c * .35) continue;
      items.push(it);
      usados.add(ex.id);
      sobra -= c;
    }
  }
  const r = { modo, ajustes, items: ordenar(modo, items), relleno: 1 };
  // Y si no hay más ejercicios, se alarga cada uno (hasta la mitad más).
  const fijo = r.items.reduce((s, it) => s + costeDe(modo, it) - it.seg * (it.ex.lados ? 2 : 1), 3);
  const variable = r.items.reduce((s, it) => s + it.seg * (it.ex.lados ? 2 : 1), 0);
  if (objetivo - duracionDe(r) > 30 && variable) {
    r.relleno = Math.min(1.5, (objetivo - fijo) / variable);
    for (const it of r.items) it.seg = redondear5(it.base * r.relleno);
  }
  return r;
}

// Cambia un ejercicio por otro del mismo grupo (o zona) que no esté ya.
function cambiarEjercicio(modo, i) {
  const r = rutinas[modo], it = r.items[i];
  const enUso = new Set(r.items.map(x => x.ex.id));
  let lista = candidatos(modo, r.ajustes, modo === 'calentar' ? it.ex.grupo : r.ajustes.zona).filter(ex => !enUso.has(ex.id));
  if (modo === 'estirar' && r.ajustes.zona === 'completo') {
    const misma = lista.filter(ex => ex.zonas.includes(it.grupo));
    if (misma.length) lista = misma;
  }
  // Mejor uno que dure parecido: con lados por uno con lados.
  const parecidos = lista.filter(ex => !!ex.lados === !!it.ex.lados);
  if (parecidos.length) lista = parecidos;
  if (!lista.length) {
    avisar(modo === 'calentar' ? `No hay otro ejercicio de «${NOMBRE_GRUPO[it.ex.grupo].toLowerCase()}» que no esté ya.` : 'No hay otro estiramiento de esta zona que no esté ya.');
    return null;
  }
  const ex = azarDe(lista);
  const baseSeg = modo === 'estirar' ? redondear5(ex.seg * ALARGA[r.ajustes.minutos]) : ex.seg;
  const nuevoIt = { ex, base: baseSeg, seg: redondear5(baseSeg * r.relleno), grupo: it.grupo };
  r.items.splice(i, 1, nuevoIt);
  ordenar(modo, r.items);
  return nuevoIt;
}

/* ---------- La pestaña ---------- */

const rutinas = { calentar: null, estirar: null };
const rEls = {
  modos: document.getElementById('r-modos'),
  semana: document.getElementById('r-semana'),
  pista: document.getElementById('r-pista'),
  ctlAparato: document.getElementById('r-ctl-aparato'),
  aparato: document.getElementById('r-aparato'),
  ctlZona: document.getElementById('r-ctl-zona'),
  zona: document.getElementById('r-zona'),
  minutos: document.getElementById('r-minutos'),
  titulo: document.getElementById('r-titulo'),
  resumen: document.getElementById('r-resumen'),
  lista: document.getElementById('r-lista'),
  consejo: document.getElementById('r-consejo'),
  otra: document.getElementById('r-otra'),
  empezar: document.getElementById('r-empezar'),
  vista: document.getElementById('view-rutinas')
};

const rutinaActual = () => rutinas[rut.modo] ||= generarRutina(rut.modo);
const nuevaRutina = () => { rutinas[rut.modo] = generarRutina(rut.modo); rutinas[rut.modo].consejo = azarDe(CONSEJOS[rut.modo]); };

function buildRutinas() {
  const cambia = fn => () => { fn(); guardarAjustesRutina(); nuevaRutina(); pintarChips(); pintarRutina(); };
  rEls.modos.append(
    chip('Calentar', () => rut.modo === 'calentar', () => setModoRutina('calentar', true), { cls: 'segmento' }),
    chip('Estirar', () => rut.modo === 'estirar', () => setModoRutina('estirar', true), { cls: 'segmento' })
  );
  const conAparato = (b, k) => { b.dataset.ap = k; return b; };
  rEls.aparato.append(
    ...Object.entries(APARATOS).map(([k, ap]) => conAparato(chip(ap.breve || ap.nombre, () => rut.aparato === k, cambia(() => { rut.aparato = k; }),
      { nombre: ap.breve ? ap.nombre : null }), k)),
    conAparato(chip('Sin aparato', () => rut.aparato === SIN_APARATO, cambia(() => { rut.aparato = SIN_APARATO; })), SIN_APARATO)
  );
  rEls.zona.append(...Object.entries(ZONAS).map(([k, nombre]) =>
    chip(nombre, () => rut.zona === k, cambia(() => { rut.zona = k; }))));
  rEls.minutos.append(...MINUTOS.map(n => chip(`${n} min`, () => minutosDe(rut.modo) === n, cambia(() => {
    if (rut.modo === 'calentar') rut.minCalentar = n; else rut.minEstirar = n;
  }))));
  rEls.otra.prepend(icono('barajar'));
  rEls.otra.addEventListener('click', () => { nuevaRutina(); pintarRutina(); });
  rEls.empezar.addEventListener('click', () => empezarRutina(rut.modo));
  pintarSemana();
}

// Al elegir aparato arriba, en el título (app.js). Con TODOS se queda el que
// había, pero se vuelven a ver todos para elegir.
function alCambiarAparato(ap) {
  if (ap) {
    rut.aparato = ap;
    guardarAjustesRutina();
    rutinas.calentar = null;
  }
  if (!rEls.vista.hidden) { pintarChips(); pintarRutina(); }
}

function setModoRutina(modo, elegido) {
  rut.modo = modo;
  if (elegido) rut.modoElegido = true;
  pintarChips();
  pintarRutina();
}

// Al abrir la pestaña: si hace poco que has calentado y aún no has estirado,
// lo más probable es que estés acabando el entreno.
function alAbrirRutinas() {
  const ultimo = historial[historial.length - 1];
  const hace = ultimo ? Date.now() - ultimo.d : Infinity;
  if (!rut.modoElegido && ultimo && ultimo.t === 'c' && hace > 20 * 60e3 && hace < 4 * 3600e3) rut.modo = 'estirar';
  pintarChips();
  pintarSemana();
  pintarRutina();
}

function pintarRutina() {
  const modo = rut.modo, r = rutinaActual();
  r.consejo ||= azarDe(CONSEJOS[modo]);
  rEls.vista.style.setProperty('--ap', colorRutina(modo));
  // Con un aparato elegido en la app solo queda elegir entre él y «Sin aparato».
  // Los de suelo ya calientan sin colgarse: no hay nada que elegir.
  const ap = state.aparato;
  rEls.ctlAparato.hidden = modo !== 'calentar' || (!!ap && !!APARATOS[ap].deSuelo);
  for (const b of rEls.aparato.children) b.hidden = !!ap && b.dataset.ap !== ap && b.dataset.ap !== SIN_APARATO;
  rEls.ctlZona.hidden = modo !== 'estirar';
  const minutos = Math.max(1, Math.round(duracionDe(r) / 60));
  rEls.titulo.textContent = modo === 'calentar'
    ? (rut.aparato === SIN_APARATO ? 'Calentamiento sin aparato' : `Calentamiento para ${APARATOS[rut.aparato].nombre.toLowerCase()}`)
    : rut.zona === 'completo' ? 'Estiramiento completo' : `Estiramiento de ${ZONAS[rut.zona].toLowerCase()}`;
  const n = r.items.length;
  rEls.resumen.textContent = `${n} ejercicios · ${minutos} min · cambia cada vez`;
  rEls.empezar.replaceChildren(icono('reproducir'), `Empezar · ${minutos} min`);

  // La pista de «toca estirar».
  const ultimo = historial[historial.length - 1];
  const hace = ultimo ? Date.now() - ultimo.d : Infinity;
  const pista = modo === 'estirar' && ultimo && ultimo.t === 'c' && hace < 4 * 3600e3;
  rEls.pista.hidden = !pista;
  if (pista) {
    const min = Math.max(1, Math.round(hace / 60e3));
    const cuando = min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;
    rEls.pista.textContent = `Calentaste hace ${cuando}: buen momento para estirar.`;
  }

  const filas = [];
  let grupo = null;
  r.items.forEach((it, i) => {
    if (modo === 'calentar' && it.ex.grupo !== grupo) {
      grupo = it.ex.grupo;
      const h = document.createElement('li');
      h.className = 'rut-grupo';
      h.textContent = grupo === 'aparato' && rut.aparato !== SIN_APARATO ? `En ${APARATOS[rut.aparato].nombre.toLowerCase()}` : NOMBRE_GRUPO[grupo];
      filas.push(h);
    }
    filas.push(filaEjercicio(modo, it, i));
  });
  rEls.lista.replaceChildren(...filas);

  const fuerte = document.createElement('strong');
  fuerte.textContent = 'Antes de empezar';
  rEls.consejo.replaceChildren(fuerte, document.createTextNode(r.consejo));
}

const tiempoDe = it => it.ex.lados ? `${it.seg} s por lado` : `${it.seg} s`;

function filaEjercicio(modo, it, i) {
  const li = document.createElement('li');
  li.dataset.id = it.ex.id;
  const fila = document.createElement('div');
  fila.className = 'fila con-mini';
  const btn = document.createElement('button');
  btn.className = 'card';
  btn.type = 'button';
  btn.addEventListener('click', () => abrirEjercicio(modo, it));
  const main = document.createElement('div');
  main.className = 'card-main';
  const nombre = document.createElement('div');
  nombre.className = 'card-name';
  nombre.textContent = it.ex.nombre;
  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = [tiempoDe(it), it.ex.material ? `con ${it.ex.material.split(',')[0]}` : it.ex.alias].join(' · ');
  main.append(nombre, meta);
  btn.append(miniatura(it.ex, rut.aparato), main);
  fila.append(btn);
  if (!it.ex.final) {
    const cambiar = document.createElement('button');
    cambiar.className = 'star cambiar';
    cambiar.type = 'button';
    cambiar.append(icono('cambiar'));
    cambiar.setAttribute('aria-label', `Cambiar ${it.ex.nombre} por otro ejercicio`);
    cambiar.addEventListener('click', () => {
      const nuevo = cambiarEjercicio(modo, rutinas[modo].items.indexOf(it));
      if (!nuevo) return;
      pintarRutina();
      const fila = rEls.lista.querySelector(`li[data-id="${nuevo.ex.id}"]`);
      if (fila) {
        fila.classList.add('nuevo');
        fila.querySelector('.cambiar').focus({ preventScroll: true });
      }
    });
    fila.append(cambiar);
  }
  li.append(fila);
  return li;
}

// Ficha de un ejercicio: el dibujo en bucle, cómo se hace y para cambiarlo.
function abrirEjercicio(modo, it) {
  const ex = it.ex, b = els.sheetBody, clave = 'ej:' + ex.id;
  els.sheet.dataset.id = clave;
  b.replaceChildren();
  b.style.setProperty('--ap', colorRutina(modo));
  const top = document.createElement('div');
  top.className = 'sheet-top';
  const grab = document.createElement('div');
  grab.className = 'grabber';
  const h2 = document.createElement('h2');
  h2.textContent = ex.nombre;
  h2.tabIndex = -1;
  const alias = document.createElement('div');
  alias.className = 'alias';
  alias.append(enIdioma('EN', 'Inglés', 'en', ex.alias));
  if (ex.italiano) alias.append(' · ', enIdioma('IT', 'Italiano', 'it', ex.italiano));
  top.append(grab, h2, alias);
  if (ex.otros && ex.otros.length) {
    const otros = document.createElement('div');
    otros.className = 'otros';
    otros.textContent = `También: ${ex.otros.join(' · ')}`;
    top.append(otros);
  }
  const tags = document.createElement('div');
  tags.className = 'tags';
  const tag = (texto, ap) => { const s = document.createElement('span'); s.className = ap ? 'tag ap' : 'tag'; s.textContent = texto; tags.append(s); };
  tag(modo === 'calentar' ? NOMBRE_GRUPO[ex.grupo] : ex.zonas.map(z => ZONAS[z]).join(' · '), true);
  tag(tiempoDe(it));
  if (ex.material) tag(`Con ${ex.material}`);

  const anim = animacionEjercicio({ visible: () => els.sheet.open && els.sheet.dataset.id === clave, etiqueta: () => ex.nombre });
  const pasos = document.createElement('p');
  pasos.className = 'ficha-indicacion';
  pasos.textContent = ex.indicacion;
  b.append(top, tags, anim.wrap);
  const h3 = document.createElement('h3');
  h3.textContent = 'Cómo se hace';
  b.append(h3, pasos);
  if (ex.lados) {
    const lados = document.createElement('p');
    lados.className = 'ficha-nota';
    lados.textContent = 'Primero con un lado y luego con el otro: el reproductor te avisa del cambio.';
    b.append(lados);
  }
  if (ex.aviso) {
    const s = document.createElement('div');
    s.className = 'safety';
    const strong = document.createElement('strong');
    strong.textContent = 'Ojo';
    s.append(strong, document.createTextNode(ex.aviso));
    b.append(s);
  }
  const actions = document.createElement('div');
  actions.className = 'sheet-actions';
  if (!ex.final) {
    const cambiar = document.createElement('button');
    cambiar.className = 'btn';
    cambiar.type = 'button';
    cambiar.append(icono('cambiar'), 'Cambiar');
    cambiar.addEventListener('click', () => {
      const i = rutinas[modo].items.indexOf(it);
      if (i < 0) return els.sheet.close();
      const nuevo = cambiarEjercicio(modo, i);
      if (!nuevo) return;
      pintarRutina();
      abrirEjercicio(modo, nuevo);
    });
    actions.append(cambiar);
  }
  const cerrar = document.createElement('button');
  cerrar.className = 'btn';
  cerrar.type = 'button';
  cerrar.textContent = 'Cerrar';
  cerrar.addEventListener('click', () => els.sheet.close());
  actions.append(cerrar);
  b.append(actions);
  if (!els.sheet.open) els.sheet.showModal();
  els.sheet.scrollTop = 0;
  anim.poner(dibujoDe(ex, rut.aparato));
  h2.focus({ preventScroll: true });
}

/* ---------- Tu semana ---------- */

const DIA_MS = 864e5;
const inicioDia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const lunesDe = d => { const x = inicioDia(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const masDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

function semanasSeguidas() {
  const hay = lunes => { const a = +lunes, b = +masDias(lunes, 7); return historial.some(h => h.d >= a && h.d < b); };
  let lunes = lunesDe(new Date()), n = 0;
  // La semana en curso aún no ha terminado: si está vacía, la racha sigue viva desde la anterior.
  if (!hay(lunes)) lunes = masDias(lunes, -7);
  while (hay(lunes)) { n++; lunes = masDias(lunes, -7); }
  return n;
}

function pintarSemana() {
  const hoy = inicioDia(new Date()), lunes = lunesDe(hoy);
  const desde = +lunes, hasta = +masDias(lunes, 7);
  const deLaSemana = historial.filter(h => h.d >= desde && h.d < hasta);
  const cab = document.createElement('div');
  cab.className = 'semana-cab';
  const titulo = document.createElement('span');
  titulo.className = 'ctl-label';
  titulo.textContent = 'Tu semana';
  cab.append(titulo);
  const racha = semanasSeguidas();
  if (racha >= 2) {
    const r = document.createElement('span');
    r.className = 'semana-racha';
    r.append(icono('llama'), `${racha} semanas seguidas`);
    cab.append(r);
  }
  const dias = document.createElement('ol');
  dias.className = 'semana-dias';
  for (let n = 0; n < 7; n++) {
    const dia = masDias(lunes, n), a = +dia, b = +masDias(dia, 1);
    const hechas = historial.filter(h => h.d >= a && h.d < b);
    const c = hechas.some(h => h.t === 'c'), e = hechas.some(h => h.t === 'e');
    const li = document.createElement('li');
    li.className = 'dia' + (c ? ' c' : '') + (e ? ' e' : '') + (a === +hoy ? ' hoy' : '') + (a > +hoy ? ' futuro' : '');
    const letra = document.createElement('span');
    letra.textContent = 'LMXJVSD'[n];
    letra.setAttribute('aria-hidden', 'true');
    const punto = document.createElement('span');
    punto.className = 'dia-punto';
    li.append(letra, punto);
    const que = [c && 'calentamiento', e && 'estiramiento'].filter(Boolean).join(' y ');
    li.setAttribute('aria-label', `${DIAS[n]}${a === +hoy ? ' (hoy)' : ''}: ${que || 'nada'}`);
    dias.append(li);
  }
  const total = document.createElement('p');
  total.className = 'semana-total';
  const nc = deLaSemana.filter(h => h.t === 'c').length, ne = deLaSemana.filter(h => h.t === 'e').length;
  if (!historial.length) total.textContent = 'Cada rutina que termines se marca aquí.';
  else if (!deLaSemana.length) total.textContent = 'Esta semana aún nada. ¿Empezamos?';
  else total.textContent = 'Esta semana: ' + [nc && `${nc} ${nc === 1 ? 'calentamiento' : 'calentamientos'}`,
    ne && `${ne} ${ne === 1 ? 'estiramiento' : 'estiramientos'}`].filter(Boolean).join(' y ') + '.';
  const leyenda = document.createElement('span');
  leyenda.className = 'semana-leyenda';
  leyenda.setAttribute('aria-hidden', 'true');
  leyenda.innerHTML = '<i class="c"></i>Calentar <i class="e"></i>Estirar';
  total.append(leyenda);
  rEls.semana.replaceChildren(cab, dias, total);
}

/* ---------- Sonido: pitidos (Web Audio) y voz ---------- */

const MODOS_SONIDO = { voz: ['Voz', 'voz'], pitidos: ['Pitidos', 'pitidos'], nada: ['Silencio', 'silencio'] };
const sonido = { modo: 'voz', ctx: null, voz: null };
try { const s = localStorage.getItem(SONIDO_KEY); if (tiene(MODOS_SONIDO, s)) sonido.modo = s; } catch (e) {}
const hayVoz = 'speechSynthesis' in window;
const vozEspanola = () => {
  const vs = speechSynthesis.getVoices();
  return vs.find(v => v.lang === 'es-ES' && v.localService) || vs.find(v => v.lang === 'es-ES')
    || vs.find(v => /^es\b/i.test(v.lang)) || null;
};
if (hayVoz) speechSynthesis.addEventListener?.('voiceschanged', () => { sonido.voz = vozEspanola(); });

// Hay que llamarlo al pulsar algo: los navegadores solo dejan sonar después de un toque.
function prepararSonido() {
  try {
    sonido.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (sonido.ctx.state === 'suspended') sonido.ctx.resume();
  } catch (e) {}
  if (hayVoz && !sonido.voz) sonido.voz = vozEspanola();
}

// `siempre`: suena aunque el sonido esté en silencio (las palmadas de los retos
// creativos no sirven de nada sin sonido).
function tono(frec, dur, cuando = 0, vol = .22, siempre = false) {
  const c = sonido.ctx;
  if (!c || (sonido.modo === 'nada' && !siempre)) return;
  try {
    const t = c.currentTime + cuando, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.value = frec;
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + .03);
  } catch (e) {}
}
const PITIDOS = {
  cuenta: () => tono(660, .12),
  ya: () => tono(988, .38, 0, .26),
  fin: () => { tono(784, .14); tono(523, .26, .16); },
  lado: () => { tono(660, .12); tono(880, .22, .15); },
  hecho: () => [523, 659, 784, 1047].forEach((f, n) => tono(f, n === 3 ? .6 : .16, n * .14, .24))
};
const vibrar = patron => { try { navigator.vibrate?.(patron); } catch (e) {} };

function frase(texto, ritmo = 1.05) {
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = sonido.voz ? sonido.voz.lang : 'es-ES';
  if (sonido.voz) u.voice = sonido.voz;
  u.rate = ritmo;
  return u;
}
// `cortar`: calla lo que estuviera diciendo. Safari a veces se traga lo que se
// dice justo después de cancel().
function hablar(u, cortar) {
  const ya = () => { try { speechSynthesis.speak(u); } catch (e) {} };
  if (cortar && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); setTimeout(ya, 80); }
  else ya();
}
// `cortar`: al saltar de ejercicio a mano.
function decir(texto, cortar = false) {
  if (sonido.modo !== 'voz' || !hayVoz) return;
  hablar(frase(texto), cortar);
}
// Para leer los pasos de una figura (app.js): se dice aunque las rutinas estén
// en silencio, porque se ha pedido con su botón. La promesa se cumple al acabar
// la frase. Si el navegador no avisa, no puede hablar o dice que ha acabado sin
// que haya dado tiempo, se cumple pasado lo que se tarda en decirla.
let fraseActual = null;     // Chrome pierde el aviso del final si nadie guarda la frase.
function decirYSeguir(texto, { lento = false } = {}) {
  return new Promise(fin => {
    const u = fraseActual = frase(texto, lento ? .85 : 1);
    const t0 = performance.now(), dura = 800 + texto.length * (lento ? 85 : 70);
    let tope = setTimeout(fin, dura * 1.8);
    u.onend = u.onerror = () => {
      clearTimeout(tope);
      const van = performance.now() - t0;
      if (van > dura * .4) fin(); else tope = setTimeout(fin, dura - van);
    };
    hablar(u, true);
  });
}
const callar = () => { if (hayVoz) try { speechSynthesis.cancel(); } catch (e) {} };

/* ---------- Pantalla encendida ---------- */

let candado = null;
async function mantenerPantalla() {
  if (!('wakeLock' in navigator) || candado) return !!candado;
  try {
    candado = await navigator.wakeLock.request('screen');
    candado.addEventListener('release', () => { candado = null; });
    return true;
  } catch (e) { return false; }
}
const soltarPantalla = () => { try { candado?.release(); } catch (e) {} candado = null; };

/* ---------- El reproductor ---------- */

const repDlg = document.getElementById('reproductor');
const rp = {};      // los elementos del reproductor
let R = null;       // la rutina en marcha

// Los tramos: «prepárate», el ejercicio (o un lado, «cambia de lado» y el otro), y así.
function tramosDe(r) {
  const m = MODOS[r.modo], out = [];
  r.items.forEach((it, n) => {
    out.push({ tipo: 'prepara', n, it, dur: n === 0 ? m.prepara + 3 : m.prepara });
    if (it.ex.lados) {
      out.push({ tipo: 'ejercicio', n, it, lado: 1, dur: it.seg });
      out.push({ tipo: 'cambio', n, it, dur: m.cambio });
      out.push({ tipo: 'ejercicio', n, it, lado: 2, dur: it.seg });
    } else out.push({ tipo: 'ejercicio', n, it, lado: 0, dur: it.seg });
  });
  return out;
}

function montarReproductor() {
  const raiz = document.getElementById('rep');
  const crear = (tag, cls, padre, texto) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto) e.textContent = texto;
    if (padre) padre.append(e);
    return e;
  };
  const top = crear('div', 'rep-top', raiz);
  rp.cerrar = crear('button', 'rep-icono', top);
  rp.cerrar.type = 'button';
  rp.cerrar.append(icono('cerrar'));
  rp.cerrar.setAttribute('aria-label', 'Terminar la rutina');
  const fase = crear('div', 'rep-fase', top);
  rp.fase = crear('b', null, fase);
  rp.quedan = crear('span', null, fase);
  rp.sonido = crear('button', 'rep-sonido', top);
  rp.sonido.type = 'button';
  rp.barra = crear('div', 'rep-barra', raiz);
  rp.barra.setAttribute('aria-hidden', 'true');

  rp.salir = crear('div', 'rep-salir', raiz);
  rp.salir.hidden = true;
  crear('span', null, rp.salir, '¿Terminar la rutina?');
  rp.seguirBtn = crear('button', 'btn', rp.salir, 'Seguir');
  rp.seguirBtn.type = 'button';
  rp.salirBtn = crear('button', 'btn principal', rp.salir, 'Terminar');
  rp.salirBtn.type = 'button';

  rp.juego = crear('div', 'rep-juego', raiz);
  rp.anim = animacionEjercicio({
    visible: () => repDlg.open && !!R && !R.terminado,
    etiqueta: () => R ? R.tramos[R.i].it.ex.nombre : '',
    cadaFrame: () => pintarReloj()
  });
  rp.anim.wrap.classList.add('rep-dibujo');
  rp.juego.append(rp.anim.wrap);
  const info = crear('div', 'rep-info', rp.juego);
  rp.estado = crear('p', 'rep-estado', info);
  rp.nombre = crear('h2', null, info);
  rp.nombre.id = 'rep-nombre';
  rp.nombre.tabIndex = -1;
  rp.alias = crear('div', 'alias', info);
  rp.indicacion = crear('p', 'rep-indicacion', info);
  rp.aviso = crear('p', 'rep-aviso', info);

  const ctrl = crear('div', 'rep-ctrl', rp.juego);
  rp.anterior = crear('button', 'dib-btn', ctrl);
  rp.anterior.type = 'button';
  rp.anterior.append(icono('anterior'));
  rp.anterior.setAttribute('aria-label', 'Ejercicio anterior');
  rp.anillo = crear('button', 'rep-anillo', ctrl);
  rp.anillo.type = 'button';
  rp.anillo.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="fondo" cx="60" cy="60" r="52"/><circle class="progreso" cx="60" cy="60" r="52"/></svg>';
  rp.progreso = rp.anillo.querySelector('.progreso');
  rp.tiempo = crear('span', 'rep-tiempo', rp.anillo);
  rp.pausaIco = crear('span', 'rep-pausa-ico', rp.anillo);
  rp.siguiente = crear('button', 'dib-btn', ctrl);
  rp.siguiente.type = 'button';
  rp.siguiente.append(icono('siguiente'));
  rp.siguiente.setAttribute('aria-label', 'Siguiente ejercicio');
  const extra = crear('div', 'rep-extra', rp.juego);
  rp.mas = crear('button', 'chip', extra);
  rp.mas.type = 'button';
  rp.despues = crear('p', 'rep-despues', rp.juego);

  rp.fin = crear('div', 'rep-fin', raiz);
  rp.fin.hidden = true;

  rp.anillo.addEventListener('click', () => pausar(!R.pausado));
  rp.anterior.addEventListener('click', anteriorEjercicio);
  rp.siguiente.addEventListener('click', siguienteEjercicio);
  rp.mas.addEventListener('click', masTiempo);
  rp.sonido.addEventListener('click', () => {
    const orden = Object.keys(MODOS_SONIDO);
    sonido.modo = orden[(orden.indexOf(sonido.modo) + 1) % orden.length];
    try { localStorage.setItem(SONIDO_KEY, sonido.modo); } catch (e) {}
    if (sonido.modo !== 'voz') callar();
    prepararSonido();
    pintarSonido();
    if (sonido.modo === 'pitidos') PITIDOS.cuenta();
    if (sonido.modo === 'voz') decir('Voz activada.', true);
  });
  rp.cerrar.addEventListener('click', pedirSalir);
  rp.seguirBtn.addEventListener('click', () => { rp.salir.hidden = true; pausar(false); rp.anillo.focus(); });
  rp.salirBtn.addEventListener('click', () => repDlg.close());
  // Escape: pregunta antes de cerrar, salvo en la pantalla final.
  repDlg.addEventListener('cancel', e => { if (R && !R.terminado) { e.preventDefault(); pedirSalir(); } });
  repDlg.addEventListener('close', limpiarRutina);
  repDlg.addEventListener('keydown', e => {
    if (!R || R.terminado || !rp.salir.hidden) return;
    if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); pausar(!R.pausado); }
    else if (e.key === 'ArrowRight') siguienteEjercicio();
    else if (e.key === 'ArrowLeft') anteriorEjercicio();
  });
  document.addEventListener('visibilitychange', () => {
    if (!R || R.terminado || !repDlg.open) return;
    // Con la pantalla bloqueada a la fuerza (sin wake lock) se sigue contando;
    // si has salido tú de la app (con la pantalla encendida), se pausa.
    if (document.visibilityState === 'hidden') { if (R.conCandado) pausar(true); }
    else { mantenerPantalla(); rp.anim.seguir(); }
  });
}

function pintarSonido() {
  const [texto, ico] = MODOS_SONIDO[sonido.modo];
  rp.sonido.replaceChildren(icono(ico), texto);
  rp.sonido.setAttribute('aria-label', `Sonido: ${texto.toLowerCase()}. Cambiar`);
}

async function empezarRutina(modo) {
  const r = rutinaActual();
  if (!r.items.length) return;
  if (!rp.montado) { montarReproductor(); rp.montado = true; }
  prepararSonido();
  R = { modo, rutina: r, tramos: tramosDe(r), i: 0, fin: 0, restante: 0, durActual: 0, pausado: false,
    terminado: false, hecho: 0, inicio: Date.now(), ultimoSeg: null, mitad: false, conCandado: false, intervalo: null, dibujo: null };
  repDlg.style.setProperty('--ap', colorRutina(modo));
  rp.juego.hidden = false;
  rp.fin.hidden = true;
  rp.salir.hidden = true;
  rp.barra.replaceChildren(...r.items.map(() => document.createElement('span')));
  pintarSonido();
  repDlg.showModal();
  // Lo primero que se dice tiene que ir dentro del toque (si no, Safari no habla).
  irATramo(0);
  rp.anillo.focus({ preventScroll: true });
  R.intervalo = setInterval(tick, 200);
  R.conCandado = await mantenerPantalla();
}

// El segundo lado va en espejo, y ya se ve así mientras cambias de lado.
const enEspejo = tr => tr.lado === 2 || tr.tipo === 'cambio';

// `reiniciar`: vuelve a empezar el dibujo aunque sea el mismo (al saltar a mano).
function irATramo(i, { silencio = false, exceso = 0, reiniciar = false } = {}) {
  R.i = i;
  const tr = R.tramos[i];
  R.durActual = tr.dur * 1000;
  R.fin = performance.now() + R.durActual - exceso;
  R.ultimoSeg = null;
  R.mitad = false;
  // Del «prepárate» al ejercicio, el dibujo sigue: solo cambia con otro ejercicio o de lado.
  const dibujo = `${tr.n}|${enEspejo(tr)}`;
  if (reiniciar || dibujo !== R.dibujo) {
    R.dibujo = dibujo;
    rp.anim.poner(dibujoDe(tr.it.ex, R.rutina.ajustes.aparato, enEspejo(tr)));
  }
  pintarTramo(tr);
  if (!silencio) anunciar(tr);
}

function anunciar(tr) {
  const ex = tr.it.ex, N = R.rutina.items.length;
  if (tr.tipo === 'prepara') {
    if (tr.n > 0) PITIDOS.fin();
    vibrar(80);
    decir(`${tr.n === 0 ? 'Empezamos' : tr.n === N - 1 ? 'Último' : 'Ahora'}: ${ex.nombre}.`);
  } else if (tr.tipo === 'ejercicio') {
    PITIDOS.ya();
    vibrar(200);
    if (tr.lado !== 2) decir(ex.indicacion);
  } else {
    PITIDOS.lado();
    vibrar([80, 60, 80]);
    decir('Cambia de lado.');
  }
}

function tick() {
  if (!R || R.pausado || R.terminado) return;
  let quedan = R.fin - performance.now();
  if (quedan <= 0) {
    // Con la pantalla bloqueada puede haber pasado más de un tramo: se salta
    // hasta el que toca, y solo se avisa si se ha llegado a tiempo.
    let exceso = -quedan, i = R.i;
    while (true) {
      if (R.tramos[i].tipo === 'ejercicio') R.hecho += R.tramos[i].dur;
      i++;
      if (i >= R.tramos.length) return terminarRutina();
      if (exceso < R.tramos[i].dur * 1000) break;
      exceso -= R.tramos[i].dur * 1000;
    }
    irATramo(i, { exceso, silencio: exceso > 1500 });
    return;
  }
  const s = Math.ceil(quedan / 1000), tr = R.tramos[R.i];
  if (s !== R.ultimoSeg) {
    R.ultimoSeg = s;
    if (s <= 3 && tr.dur > 3) PITIDOS.cuenta();
    // A mitad de un ejercicio largo, una frase de ánimo (si no está hablando ya).
    if (tr.tipo === 'ejercicio' && tr.dur >= 30 && !R.mitad && s <= Math.ceil(tr.dur / 2)) {
      R.mitad = true;
      if (hayVoz && !speechSynthesis.speaking) decir(azarDe(FRASES_MITAD[R.modo]));
    }
  }
  pintarReloj();
}

const textoEstado = tr => tr.tipo === 'prepara' ? (tr.n === R.rutina.items.length - 1 && tr.n ? 'Prepárate · el último' : 'Prepárate')
  : tr.tipo === 'cambio' ? 'Cambia de lado'
  : tr.lado ? `Lado ${tr.lado} de 2` : 'Ahora';

function pintarTramo(tr) {
  const ex = tr.it.ex, N = R.rutina.items.length;
  rp.fase.textContent = `${MODOS[R.modo].nombre} · ${tr.n + 1} de ${N}`;
  rp.nombre.textContent = ex.nombre;
  rp.alias.replaceChildren(enIdioma('EN', 'Inglés', 'en', ex.alias));
  if (ex.italiano) rp.alias.append(' · ', enIdioma('IT', 'Italiano', 'it', ex.italiano));
  rp.indicacion.textContent = ex.indicacion;
  const avisos = [ex.material && `Necesitas ${ex.material}.`, ex.aviso].filter(Boolean);
  rp.aviso.textContent = avisos.join(' ');
  rp.aviso.hidden = !avisos.length;
  repDlg.classList.toggle('preparando', tr.tipo !== 'ejercicio');
  rp.mas.replaceChildren(tr.tipo === 'ejercicio' ? '+15 s' : 'Ya estoy');
  rp.mas.setAttribute('aria-label', tr.tipo === 'ejercicio' ? 'Quince segundos más' : 'Empezar ya');
  rp.anterior.disabled = R.i === 0;
  const sig = R.rutina.items[tr.n + 1];
  rp.despues.textContent = sig ? `Después: ${sig.ex.nombre}` : 'Es el último. ¡Ya casi!';
  [...rp.barra.children].forEach((s, n) => s.style.setProperty('--p', n < tr.n ? '1' : '0'));
  pintarPausa();
  pintarReloj();
}

function quedanMs() {
  if (!R) return 0;
  return R.pausado ? R.restante : Math.max(0, R.fin - performance.now());
}

function pintarReloj() {
  if (!R || R.terminado) return;
  const tr = R.tramos[R.i], q = quedanMs();
  const s = Math.ceil(q / 1000);
  rp.tiempo.textContent = s >= 60 ? mmss(s) : String(s);
  const hecho = 1 - q / R.durActual;
  rp.progreso.style.strokeDashoffset = String(326.73 * (1 - Math.min(1, Math.max(0, hecho))));
  // La barra de arriba: cuánto llevas del ejercicio entero.
  const delEjercicio = R.tramos.filter(t => t.n === tr.n && t.tipo !== 'prepara');
  const total = delEjercicio.reduce((a, t) => a + t.dur, 0);
  let llevas = 0;
  for (const t of delEjercicio) {
    if (t === tr) { llevas += t.dur - q / 1000; break; }
    if (R.tramos.indexOf(t) < R.i) llevas += t.dur;
  }
  const seg = rp.barra.children[tr.n];
  if (seg) seg.style.setProperty('--p', tr.tipo === 'prepara' ? '0' : String(Math.min(1, llevas / total)));
  const resto = R.tramos.slice(R.i + 1).reduce((a, t) => a + t.dur, 0) + q / 1000;
  rp.quedan.textContent = `quedan ${mmss(Math.ceil(resto))}`;
}

function pintarPausa() {
  rp.pausaIco.replaceChildren(icono(R.pausado ? 'reproducir' : 'pausa'));
  rp.anillo.setAttribute('aria-label', R.pausado ? 'Seguir' : 'Pausar');
  repDlg.classList.toggle('en-pausa', R.pausado);
  rp.estado.textContent = R.pausado ? 'En pausa' : textoEstado(R.tramos[R.i]);
}

function pausar(p) {
  if (!R || R.terminado || R.pausado === p) return;
  if (p) { R.restante = Math.max(0, R.fin - performance.now()); callar(); }
  else { R.fin = performance.now() + R.restante; prepararSonido(); }
  R.pausado = p;
  rp.anim.pausar(p);
  pintarPausa();
  pintarReloj();
}

// Saltar a mano. Lo que llevabas del ejercicio cuenta como hecho.
function saltarA(i) {
  const tr = R.tramos[R.i];
  if (tr.tipo === 'ejercicio') R.hecho += (R.durActual - quedanMs()) / 1000;
  callar();
  if (R.pausado) { R.pausado = false; rp.anim.pausar(false); }
  if (i >= R.tramos.length) return terminarRutina();
  irATramo(Math.max(0, i), { reiniciar: true });
}

function siguienteEjercicio() {
  if (!R || R.terminado) return;
  const n = R.tramos[R.i].n;
  const j = R.tramos.findIndex(t => t.n === n + 1);
  saltarA(j < 0 ? R.tramos.length : j);
}

// Ya dentro de un ejercicio, vuelve a empezarlo; en el «prepárate» o recién
// empezado, va al «prepárate» del anterior.
function anteriorEjercicio() {
  if (!R || R.terminado) return;
  const tr = R.tramos[R.i];
  const llevas = R.durActual - quedanMs();
  const primero = R.tramos.findIndex(t => t.n === tr.n && t.tipo === 'ejercicio');
  if (tr.tipo !== 'prepara' && (R.i > primero || llevas > 2500)) return saltarA(primero);
  saltarA(R.tramos.findIndex(t => t.n === Math.max(0, tr.n - 1)));
}

function masTiempo() {
  if (!R || R.terminado) return;
  const tr = R.tramos[R.i];
  if (tr.tipo !== 'ejercicio') return saltarA(R.i + 1);
  if (R.pausado) R.restante += 15000; else R.fin += 15000;
  R.durActual += 15000;
  tr.dur += 15;
  R.mitad = true;
  pintarReloj();
}

function pedirSalir() {
  if (!R || R.terminado) return repDlg.close();
  pausar(true);
  rp.salir.hidden = false;
  rp.seguirBtn.focus();
}

function terminarRutina() {
  R.terminado = true;
  clearInterval(R.intervalo);
  soltarPantalla();
  const previsto = R.tramos.filter(t => t.tipo === 'ejercicio').reduce((a, t) => a + t.dur, 0);
  const cuenta = R.hecho >= previsto * .5;
  const segundos = Math.round((Date.now() - R.inicio) / 1000);
  if (cuenta) {
    historial.push({ t: MODOS[R.modo].letra, d: Date.now(), s: segundos });
    guardarHistorial();
    pintarSemana();
  }
  callar();
  PITIDOS.hecho();
  vibrar([100, 80, 100, 80, 220]);
  decir(cuenta ? `¡Hecho! ${azarDe(FRASES_FIN[R.modo])}` : 'Rutina terminada.');
  pintarFin(cuenta, segundos);
}

function pintarFin(cuenta, segundos) {
  rp.juego.hidden = true;
  rp.salir.hidden = true;
  rp.fase.textContent = MODOS[R.modo].nombre;
  rp.quedan.textContent = '';
  [...rp.barra.children].forEach(s => s.style.setProperty('--p', '1'));
  const f = rp.fin;
  f.replaceChildren();
  if (cuenta && !movimientoReducido()) f.append(confeti());
  const check = document.createElement('div');
  check.className = 'fin-check';
  check.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg>';
  const h2 = document.createElement('h2');
  h2.tabIndex = -1;
  h2.textContent = cuenta ? MODOS[R.modo].hecho : 'Rutina terminada';
  const frase = document.createElement('p');
  frase.className = 'fin-frase';
  frase.textContent = cuenta ? azarDe(FRASES_FIN[R.modo]) : 'Te has saltado más de la mitad, así que esta no cuenta para tu semana.';
  const datos = document.createElement('div');
  datos.className = 'fin-datos';
  const dato = (valor, etiqueta) => {
    const d = document.createElement('div');
    const b = document.createElement('b');
    b.textContent = valor;
    const s = document.createElement('span');
    s.textContent = etiqueta;
    d.append(b, s);
    datos.append(d);
  };
  dato(mmss(segundos), 'minutos');
  dato(String(R.rutina.items.length), 'ejercicios');
  const lunes = +lunesDe(new Date());
  const semana = historial.filter(h => h.d >= lunes).length;
  if (cuenta) dato(String(semana), semana === 1 ? 'rutina esta semana' : 'rutinas esta semana');
  const acciones = document.createElement('div');
  acciones.className = 'sheet-actions';
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'btn';
  cerrar.textContent = 'Cerrar';
  cerrar.addEventListener('click', () => repDlg.close());
  if (R.modo === 'calentar') {
    const ap = R.rutina.ajustes.aparato;
    const ir = document.createElement('button');
    ir.type = 'button';
    ir.className = 'btn principal';
    ir.textContent = ap === SIN_APARATO ? 'Ver combos' : `Un combo de ${APARATOS[ap].nombre.toLowerCase()}`;
    ir.addEventListener('click', () => {
      if (ap !== SIN_APARATO && combo.aparato !== ap) { combo.aparato = ap; combo.ultimo = null; pintarResumen(); cEls.result.replaceChildren(); }
      repDlg.close();
      setVista('combos');
      setSubvista('generar');
    });
    acciones.append(cerrar, ir);
  } else {
    cerrar.className = 'btn principal';
    acciones.append(cerrar);
  }
  f.append(check, h2, frase, datos, acciones);
  f.hidden = false;
  h2.focus({ preventScroll: true });
}

function confeti() {
  const caja = document.createElement('div');
  caja.className = 'confeti';
  caja.setAttribute('aria-hidden', 'true');
  const colores = ['var(--ap)', 'var(--calentar)', 'var(--estirar)', 'var(--accent)', 'var(--telas)', 'var(--straps)'];
  for (let n = 0; n < 36; n++) {
    const p = document.createElement('i');
    p.style.setProperty('--x', `${Math.random() * 100}%`);
    p.style.setProperty('--c', colores[n % colores.length]);
    p.style.setProperty('--d', `${1.6 + Math.random() * 1.6}s`);
    p.style.setProperty('--r', `${Math.random() * .5}s`);
    p.style.setProperty('--g', `${Math.random() < .5 ? -1 : 1}`);
    caja.append(p);
  }
  return caja;
}

function limpiarRutina() {
  if (!R) return;
  clearInterval(R.intervalo);
  R.terminado = true;
  callar();
  soltarPantalla();
  R = null;
  if (!rEls.vista.hidden) rEls.empezar.focus({ preventScroll: true });
}

buildRutinas();
