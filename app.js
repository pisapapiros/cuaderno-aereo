const NIVELES = {1:'Básico',2:'Intermedio',3:'Avanzado'};
const FAV_KEY = 'cuaderno-aereo:favs';

/* ---------- Tu progreso ---------- */

// Cómo llevas cada figura y tus notas, en el navegador: { id: { estado?, nota? } }.
// Antes solo se marcaban (FAV_KEY, una lista de `id`): la primera vez, las
// marcadas pasan a «La entreno». FAV_KEY no se toca, por si hay que volver atrás.
const PROGRESO_KEY = 'cuaderno-aereo:progreso';
const ESTADOS = {
  quiero: { nombre: 'Quiero aprenderla', ico: 'diana' },
  entreno: { nombre: 'La entreno', ico: 'estrella' },
  sale: { nombre: 'Me sale', ico: 'hecho' }
};
const NOTA_MAX = 2000;

// De lo guardado, lo que vale. Las figuras que no están en la app se conservan.
function progresoDe(guardado, favoritas) {
  const leer = texto => { try { return JSON.parse(texto); } catch (e) { return null; } };
  const g = leer(guardado), lista = leer(favoritas);
  if (!g || typeof g !== 'object' || Array.isArray(g)) {
    return new Map((Array.isArray(lista) ? lista : []).filter(id => typeof id === 'string').map(id => [id, { estado: 'entreno' }]));
  }
  return new Map(Object.entries(g).map(([id, p]) => [id, {
    ...(p && tiene(ESTADOS, p.estado) && { estado: p.estado }),
    ...(p && typeof p.nota === 'string' && p.nota.trim() && { nota: p.nota.slice(0, NOTA_MAX) })
  }]).filter(([, p]) => p.estado || p.nota));
}
const leerProgreso = () => { try { return progresoDe(localStorage.getItem(PROGRESO_KEY), localStorage.getItem(FAV_KEY)); } catch (e) { return new Map(); } };

const estadoDe = id => progreso.get(id)?.estado || null;
const notaDe = id => progreso.get(id)?.nota || '';

// Cambia el estado o la nota de una figura. Devuelve false si no se ha podido guardar.
function apuntar(id, cambios) {
  const p = { ...progreso.get(id), ...cambios };
  if (!p.estado) delete p.estado;
  if (!p.nota || !p.nota.trim()) delete p.nota;
  if (p.estado || p.nota) progreso.set(id, p); else progreso.delete(id);
  // Que el navegador no lo borre si se queda sin sitio o si pasas tiempo sin entrar.
  if (!pedidoPersistir) navigator.storage?.persist?.().catch(() => {});
  pedidoPersistir = true;
  try { localStorage.setItem(PROGRESO_KEY, JSON.stringify(Object.fromEntries(progreso))); return true; } catch (e) { return false; }
}
let pedidoPersistir = false;

const tiene = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);
let progreso = leerProgreso();

// El aparato que has elegido, que se guarda en el navegador. Figuras, Combos y
// Rutinas salen de él. TODOS es «Ver las figuras juntas»; si no hay nada
// guardado, la app empieza preguntando.
const APARATO_KEY = 'cuaderno-aereo:aparato';
const TODOS = 'todos';
let aparatoGuardado = null;
try {
  const a = localStorage.getItem(APARATO_KEY);
  if (a === TODOS || tiene(APARATOS, a)) aparatoGuardado = a;
} catch (e) {}

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// El nombre de un aparato en mitad de una frase: solo baja la primera letra (rueda Cyr).
const nombreEnFrase = ap => APARATOS[ap].nombre[0].toLowerCase() + APARATOS[ap].nombre.slice(1);
// `aparato`: null con TODOS.
const state = { q: '', aparato: aparatoGuardado === TODOS ? null : aparatoGuardado, nivel: null, estado: null, soloNotas: false, soloDinamicos: false, soloAnimadas: false };
const tieneAnimacion = t => typeof DIBUJOS !== 'undefined' && !!DIBUJOS[t.id];

const els = {
  q: document.getElementById('q'),
  favs: document.getElementById('f-favs'),
  mas: document.getElementById('f-mas'),
  badge: document.getElementById('f-badge'),
  panel: document.getElementById('f-panel'),
  nivel: document.getElementById('f-nivel'),
  estado: document.getElementById('f-estado'),
  solo: document.getElementById('f-solo'),
  limpiar: document.getElementById('f-limpiar'),
  list: document.getElementById('list'),
  count: document.getElementById('count'),
  sheet: document.getElementById('sheet'),
  sheetBody: document.getElementById('sheet-body'),
  llevas: document.getElementById('llevas'),
  llevasBody: document.getElementById('llevas-body'),
  titulo: document.getElementById('aparato-actual'),
  tituloNombre: document.getElementById('aparato-nombre'),
  elegir: document.getElementById('elegir'),
  elegirGrupos: document.getElementById('elegir-grupos'),
  elegirTodos: document.getElementById('elegir-todos'),
  elegirCerrar: document.getElementById('elegir-cerrar')
};

/* ---------- Iconos ---------- */

// Trazos sobre un lienzo de 24×24. Heredan el color del texto (currentColor),
// así que siguen al aparato y al modo claro/oscuro igual que los dibujos.
const ICONOS = {
  estrella: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  diana: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
  hecho: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8 5.2-5.8"/>',
  nota: '<path d="M6 4h12v11l-5 5H6z"/><path d="M13 20v-5h5M9 8.5h6M9 12h4"/>',
  reproducir: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pausa: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
  anterior: '<path d="M15 5l-7 7 7 7"/>',
  siguiente: '<path d="M9 5l7 7-7 7"/>',
  abajo: '<path d="M6 9l6 6 6-6"/>',
  vuelta: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  filtros: '<path d="M4 7h9M19 7h1M4 17h3M13 17h7"/><circle cx="16" cy="7" r="2.5"/><circle cx="10" cy="17" r="2.5"/>',
  engranaje: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-2.8 1.2v.1a2 2 0 1 1-4 0V21a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.9l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.9-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.9l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  marcador: '<path d="M6.5 3.5h11v17l-5.5-4.2-5.5 4.2z"/>',
  compartir: '<path d="M12 15V3.5"/><path d="M8 7.5l4-4 4 4"/><path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7a1.5 1.5 0 0 0-1.5-1.5H16"/>',
  lapiz: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  barajar: '<path d="M4 7h3c4.5 0 5.5 10 10 10h3"/><path d="M4 17h3c1.5 0 2.6-1.2 3.6-2.8M13.4 9.8C14.4 8.2 15.5 7 17 7h3"/><path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  cambiar: '<path d="M7 4L4 7l3 3"/><path d="M4 7h12.5"/><path d="M17 14l3 3-3 3"/><path d="M20 17H7.5"/>',
  bucle: '<path d="M17 3.5l3 3-3 3"/><path d="M20 6.5H8A4.5 4.5 0 0 0 3.5 11v1"/><path d="M7 20.5l-3-3 3-3"/><path d="M4 17.5h12a4.5 4.5 0 0 0 4.5-4.5v-1"/>',
  lento: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3.5"/>',
  voz: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11"/>',
  pitidos: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>',
  silencio: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
  llama: '<path d="M12 21c-3.8 0-6.5-2.6-6.5-6.3 0-3.3 2.3-5.2 3.5-7.6.5 1.9 1.4 3 2.5 3.6.1-3.4 1.5-5.9 3.9-7.7-.3 3.2 3.6 5.7 3.6 11.4 0 3.9-2.9 6.6-7 6.6z"/>'
};
const RELLENOS = new Set(['reproducir', 'pausa', 'llama']);

function icono(nombre) {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="ico ico-${nombre}${RELLENOS.has(nombre) ? ' ico-relleno' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONOS[nombre]}</svg>`;
  return t.content.firstChild;
}

/* ---------- Botones que se marcan (chips y segmentos) ---------- */

// Se crean una vez y pintarChips() solo cambia su aria-pressed: así no se
// pierde el foco al pulsarlos con el teclado.
const chips = [];
function chip(label, activo, alPulsar, { cls = 'chip', ico, nombre } = {}) {
  const b = document.createElement('button');
  b.className = cls;
  b.type = 'button';
  if (ico) b.append(icono(ico));
  b.append(label);
  if (nombre) b.setAttribute('aria-label', nombre);
  b.addEventListener('click', alPulsar);
  chips.push([b, activo]);
  return b;
}
const pintarChips = () => {
  for (const [b, activo] of chips) b.setAttribute('aria-pressed', String(activo()));
};

/* ---------- Filtros ---------- */

const filtrosExtra = () => (state.nivel ? 1 : 0) + (state.estado ? 1 : 0) + (state.soloNotas ? 1 : 0) + (state.soloDinamicos ? 1 : 0) + (state.soloAnimadas ? 1 : 0);

function pintarFiltros() {
  pintarChips();
  els.favs.setAttribute('aria-pressed', String(state.estado === 'entreno'));
  const n = filtrosExtra();
  els.badge.textContent = String(n);
  els.badge.hidden = !n;
  els.mas.setAttribute('aria-label', n ? `Más filtros (${n} ${n === 1 ? 'activo' : 'activos'})` : 'Más filtros');
  els.limpiar.hidden = !n;
}

function buildFilters() {
  const cambia = fn => () => { fn(); pintarFiltros(); render(); };
  els.nivel.append(...[1, 2, 3].map(n =>
    chip(NIVELES[n], () => state.nivel === n, cambia(() => { state.nivel = state.nivel === n ? null : n; }))));
  const alternarEstado = e => cambia(() => { state.estado = state.estado === e ? null : e; });
  els.estado.append(...Object.entries(ESTADOS).map(([e, { nombre, ico }]) => chip(nombre, () => state.estado === e, alternarEstado(e), { ico })));
  els.solo.append(
    chip('Con notas', () => state.soloNotas, cambia(() => { state.soloNotas = !state.soloNotas; }), { ico: 'nota' }),
    chip('Dinámicos', () => state.soloDinamicos, cambia(() => { state.soloDinamicos = !state.soloDinamicos; })),
    chip('Con animación', () => state.soloAnimadas, cambia(() => { state.soloAnimadas = !state.soloAnimadas; }), { ico: 'reproducir' })
  );
  els.favs.append(icono('estrella'));
  els.favs.addEventListener('click', alternarEstado('entreno'));
  els.mas.prepend(icono('filtros'));
  els.mas.addEventListener('click', () => {
    const abrir = els.panel.hidden;
    els.panel.hidden = !abrir;
    els.mas.setAttribute('aria-expanded', String(abrir));
  });
  els.limpiar.addEventListener('click', () => {
    cambia(() => { state.nivel = null; state.estado = null; state.soloNotas = false; state.soloDinamicos = false; state.soloAnimadas = false; })();
    els.mas.focus();
  });
}

/* ---------- Búsqueda ---------- */

// Lo que se compara de cada figura, ya sin acentos ni mayúsculas. De cada
// nombre se guardan también sus finales pegados («doble hip key» → doblehipkey,
// hipkey, key): así «hipkey», «foot lock» o «footlock» dan igual.
const indice = new Map();
const palabrasDe = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
function indiceDe(t) {
  if (!indice.has(t.id)) {
    const nombres = [t.nombre, t.alias, t.italiano || '', ...(t.otros || [])].filter(Boolean).map((n, i) => {
      const palabras = palabrasDe(n);
      return { palabras, pegadas: palabras.map((_, k) => palabras.slice(k).join('')), propio: i === 0 };
    });
    const ficha = norm([t.nombre, t.alias, t.italiano || '', ...(t.otros || []), APARATOS[t.aparato].nombre, t.dinamico ? 'dinámico' : ''].join(' '));
    indice.set(t.id, { nombres, ficha, todo: `${ficha} ${norm(t.pasos.join(' '))}` });
  }
  return indice.get(t.id);
}

// Cuánto se parece una figura a lo que buscas: 0 es que se llama justo así, y
// cuanto más alto, menos. SOLO_PASOS: no está en ningún nombre suyo, pero sus
// pasos lo mencionan. null: no tiene nada que ver.
const SOLO_PASOS = 6;
function parecido(t, q) {
  const buscadas = palabrasDe(q), junto = buscadas.join('');
  if (!junto) return 0;
  const { nombres, ficha, todo } = indiceDe(t);
  let mejor = Infinity;
  for (const { palabras, pegadas, propio } of nombres) {
    const p = pegadas[0] === junto ? 0
      : pegadas[0].startsWith(junto) ? 1
      : pegadas.some(x => x.startsWith(junto)) ? 2
      : buscadas.every(w => palabras.some(x => x.startsWith(w))) ? 3
      : Infinity;
    mejor = Math.min(mejor, p + (propio ? 0 : .5));     // a igualdad, antes el nombre en español
  }
  if (mejor < Infinity) return mejor;
  if (buscadas.every(w => ficha.includes(w))) return 4;
  return buscadas.every(w => todo.includes(w)) ? SOLO_PASOS : null;
}

// El aparato no filtra aquí: render() pone primero las del tuyo y, si buscas,
// también enseña las de los demás.
function matches(t) {
  if (state.nivel && t.nivel !== state.nivel) return false;
  if (state.estado && estadoDe(t.id) !== state.estado) return false;
  if (state.soloNotas && !notaDe(t.id)) return false;
  if (state.soloDinamicos && !t.dinamico) return false;
  if (state.soloAnimadas && !tieneAnimacion(t)) return false;
  return parecido(t, state.q) !== null;
}

// El circulito con el triángulo de las figuras (y los combos) con animación.
function iconoAnimacion(titulo) {
  const anim = document.createElement('span');
  anim.className = 'anim-ico';
  anim.setAttribute('role', 'img');
  anim.setAttribute('aria-label', 'Con animación');
  anim.title = titulo;
  anim.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M8 6.5 L14 10 L8 13.5 Z"/></svg>';
  return anim;
}

// Fila de una figura: su dibujo, el nombre y debajo lo que no diga ya el título
// del grupo en que sale (el nivel, el aparato), con su nombre en inglés. Con
// `seguir` la fila lleva de una ficha a otra: sin estrella y con una flecha.
function card(t, { conNivel = true, conAparato = false, seguir = false } = {}) {
  const li = document.createElement('li');
  const fila = document.createElement('div');
  fila.className = 'fila con-mini';
  fila.style.setProperty('--ap', `var(--${t.aparato})`);
  const btn = document.createElement('button');
  btn.className = 'card';
  btn.type = 'button';
  btn.addEventListener('click', () => (seguir ? seguirA(t, btn) : openSheet(t)));

  const main = document.createElement('div');
  main.className = 'card-main';
  const name = document.createElement('div');
  name.className = 'card-name';
  name.textContent = t.nombre;
  if (t.dinamico) {
    const dyn = document.createElement('span');
    dyn.className = 'dyn';
    dyn.textContent = 'Dinámico';
    name.append(' ', dyn);
  }
  if (notaDe(t.id)) name.append(' ', iconoCon('nota', 'Con notas', 'con-nota'));
  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = [conAparato && APARATOS[t.aparato].nombre, conNivel && NIVELES[t.nivel], t.alias].filter(Boolean).join(' · ');
  main.append(name, meta);
  btn.append(miniFigura(t), main);
  if (seguir) {
    const e = estadoDe(t.id);
    if (e) {
      const marca = iconoCon(ESTADOS[e].ico, ESTADOS[e].nombre, 'marca-estado');
      marca.dataset.estado = e;
      btn.append(marca);
    }
    btn.append(icono('siguiente'));
    fila.append(btn);
    li.append(fila);
    return li;
  }

  const star = document.createElement('button');
  star.className = 'star';
  star.type = 'button';
  star.dataset.id = t.id;
  star.setAttribute('aria-haspopup', 'dialog');
  pintarEstado(star);
  star.addEventListener('click', () => abrirLlevas(t));

  fila.append(btn, star);
  li.append(fila);
  return li;
}

// Un icono que dice algo por sí solo, con su texto para el lector de pantalla.
function iconoCon(nombre, texto, clase) {
  const s = document.createElement('span');
  s.className = clase;
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', texto);
  s.title = texto;
  s.append(icono(nombre));
  return s;
}

// El botón de la derecha de cada fila: la estrella vacía o el icono de cómo la llevas.
function pintarEstado(b) {
  const e = estadoDe(b.dataset.id);
  b.dataset.estado = e || '';
  b.replaceChildren(icono(e ? ESTADOS[e].ico : 'estrella'));
  b.setAttribute('aria-label', `${porId[b.dataset.id].nombre}: ${e ? ESTADOS[e].nombre.toLowerCase() : 'sin marcar'}. Cambiar cómo la llevas`);
}

// Los tres botones de cómo la llevas. Tocar el que está puesto lo quita.
function botonesEstado(t, alElegir = () => {}) {
  const grupo = document.createElement('div');
  grupo.className = 'estados';
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', 'Cómo la llevas');
  grupo.append(...Object.entries(ESTADOS).map(([e, { nombre, ico }]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'estado';
    b.dataset.estado = e;
    b.append(icono(ico), nombre);
    b.addEventListener('click', () => {
      const ok = apuntar(t.id, { estado: estadoDe(t.id) === e ? null : e });
      refrescarProgreso();
      alElegir();
      if (!ok) avisar(NO_GUARDA, null, document.querySelector('dialog[open]') || undefined);
    });
    return b;
  }));
  pintarBotonesEstado(grupo, t.id);
  return grupo;
}
const pintarBotonesEstado = (grupo, id) => {
  for (const b of grupo.children) b.setAttribute('aria-pressed', String(b.dataset.estado === estadoDe(id)));
};
const NO_GUARDA = 'No se ha podido guardar: el navegador no deja o no queda sitio.';

// Repinta lo que se ve después de un cambio: la lista, los combos y la ficha abierta.
function refrescarProgreso() {
  render();
  document.querySelectorAll('.combo .star[data-id]').forEach(pintarEstado);
  const id = els.sheet.dataset.id, estados = els.sheetBody.querySelector('.estados'), nota = els.sheetBody.querySelector('.nota');
  if (estados) pintarBotonesEstado(estados, id);
  if (nota && nota !== document.activeElement && nota.value !== notaDe(id)) { nota.value = notaDe(id); ajustarNota(nota); }
}

// Desde una fila: se elige cómo la llevas y se cierra.
function abrirLlevas(t) {
  const h2 = document.createElement('h2');
  h2.id = 'llevas-titulo';
  h2.tabIndex = -1;
  h2.textContent = t.nombre;
  const p = document.createElement('p');
  p.className = 'llevas-pista';
  p.textContent = estadoDe(t.id) ? '¿Cómo la llevas? Toca la que está puesta para quitarla.' : '¿Cómo la llevas?';
  els.llevas.dataset.id = t.id;
  els.llevasBody.style.setProperty('--ap', `var(--${t.aparato})`);
  els.llevasBody.replaceChildren(h2, p, botonesEstado(t, () => els.llevas.close()));
  els.llevas.showModal();
  h2.focus();
}

// En la ficha: cómo la llevas y tus notas, que se guardan solas mientras escribes.
function bloqueCuaderno(t) {
  const h = document.createElement('h3');
  h.textContent = 'Cómo la llevas';
  const nota = document.createElement('textarea');
  nota.className = 'search nota';
  nota.rows = 2;
  nota.maxLength = NOTA_MAX;
  nota.value = notaDe(t.id);
  nota.placeholder = 'Tus notas: lo que te dice tu profe, lo que te cuesta, qué lado te sale mejor…';
  nota.setAttribute('aria-label', `Tus notas de ${t.nombre}`);
  nota.setAttribute('aria-describedby', 'nota-pie');
  const pie = document.createElement('p');
  pie.className = 'nota-pie';
  pie.id = 'nota-pie';
  pie.textContent = 'Se guardan solas, solo en este móvil.';
  nota.addEventListener('input', () => {
    notasCambiadas = true;
    const ok = apuntar(t.id, { nota: nota.value });
    pie.textContent = ok ? 'Se guardan solas, solo en este móvil.' : NO_GUARDA;
    pie.classList.toggle('mal', !ok);
    ajustarNota(nota);
  });
  return [h, botonesEstado(t), nota, pie];
}

let notasCambiadas = false;

// El campo crece con lo escrito (los navegadores nuevos lo hacen solos).
function ajustarNota(nota) {
  if (CSS.supports('field-sizing', 'content')) return;
  nota.style.height = 'auto';
  nota.style.height = `${nota.scrollHeight + 2}px`;
}

const figurasTxt = n => `${n} ${n === 1 ? 'figura' : 'figuras'}`;

// Un grupo de la lista con su título: un nivel, un aparato u «En otros aparatos».
function grupoFiguras(titulo, figuras, opciones, punto) {
  const sec = document.createElement('section');
  sec.className = 'grupo';
  const h = document.createElement('h2');
  h.className = 'grupo-titulo';
  if (punto) {
    const p = document.createElement('span');
    p.className = 'punto';
    p.style.setProperty('--ap', `var(--${punto})`);
    h.append(p);
  }
  const n = document.createElement('span');
  n.className = 'grupo-n';
  n.textContent = String(figuras.length);
  h.append(titulo, n);
  const ul = document.createElement('ul');
  ul.append(...figuras.map(t => card(t, opciones)));
  sec.append(h, ul);
  return sec;
}

// Con un aparato, sus figuras por nivel, de fácil a difícil. Si buscas, las de
// tu aparato y después las de los demás, con las que más se parecen primero, y
// al final, juntas, las que solo lo mencionan en sus pasos. Con TODOS, por
// aparato.
function render() {
  const ap = state.aparato, buscando = !!palabrasDe(state.q).length;
  const nota = new Map(buscando ? TRUCOS.map(t => [t.id, parecido(t, state.q)]) : []);
  const todas = TRUCOS.filter(matches);
  // sort() respeta el orden de la lista entre las que se parecen igual.
  const found = buscando ? todas.filter(t => nota.get(t.id) < SOLO_PASOS).sort((a, b) => nota.get(a.id) - nota.get(b.id)) : todas;
  const enPasos = buscando ? todas.filter(t => nota.get(t.id) === SOLO_PASOS).sort((a, b) => (b.aparato === ap) - (a.aparato === ap)) : [];
  const aqui = ap ? found.filter(t => t.aparato === ap) : found;
  const fuera = ap && buscando ? found.filter(t => t.aparato !== ap) : [];
  const grupos = [];
  if (!ap) {
    // Al buscar, primero el aparato de la que más se parece.
    const orden = buscando ? [...new Set(aqui.map(t => t.aparato))] : Object.keys(APARATOS);
    for (const k of orden) {
      const f = aqui.filter(t => t.aparato === k);
      if (f.length) grupos.push(grupoFiguras(APARATOS[k].nombre, f, {}, k));
    }
  } else if (buscando) {
    if (aqui.length) grupos.push(grupoFiguras(`En ${nombreEnFrase(ap)}`, aqui, {}));
    if (fuera.length) grupos.push(grupoFiguras('En otros aparatos', fuera, { conAparato: true }));
  } else {
    for (const n of [1, 2, 3]) {
      const f = aqui.filter(t => t.nivel === n);
      if (f.length) grupos.push(grupoFiguras(NIVELES[n], f, { conNivel: false }));
    }
  }
  if (enPasos.length) grupos.push(grupoFiguras('Lo mencionan en sus pasos', enPasos, { conAparato: true }));
  els.list.replaceChildren(...grupos);

  const total = ap ? TRUCOS.filter(t => t.aparato === ap).length : TRUCOS.length;
  const mias = TRUCOS.filter(t => progreso.has(t.id) && (!ap || t.aparato === ap));
  const cuantas = e => mias.filter(t => estadoDe(t.id) === e).length;
  if (buscando) {
    els.count.textContent = [ap ? aqui.length && `${aqui.length} en ${nombreEnFrase(ap)}` : aqui.length && figurasTxt(aqui.length),
      fuera.length && `${fuera.length} en otros aparatos`,
      enPasos.length && `${enPasos.length} ${enPasos.length === 1 ? 'lo menciona' : 'lo mencionan'}`].filter(Boolean).join(' · ');
  } else {
    els.count.textContent = !aqui.length ? ''
      : (aqui.length < total ? `${aqui.length} de ${figurasTxt(total)}` : figurasTxt(total))
        + (state.estado ? '' : [[cuantas('entreno'), 'entrenas', 'entrenas'], [cuantas('sale'), 'te sale', 'te salen']]
          .map(([n, una, varias]) => n ? ` · ${n === 1 ? una : varias} ${n}` : '').join(''));
  }
  if (!grupos.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    const de = ap ? ` de ${nombreEnFrase(ap)}` : '';
    p.textContent = state.estado && !cuantas(state.estado)
      ? `Aún no has marcado ninguna figura${de} como «${ESTADOS[state.estado].nombre}». Toca la estrella de una figura para decir cómo la llevas.`
      : state.soloNotas && !mias.some(t => notaDe(t.id))
      ? `Aún no has escrito notas de ninguna figura${de}. Se escriben en su ficha.`
      : 'Nada por aquí. Prueba con otra búsqueda.';
    els.list.replaceChildren(p);
  }
}

function section(title, items, ordered) {
  const h = document.createElement('h3');
  h.textContent = title;
  const l = document.createElement(ordered ? 'ol' : 'ul');
  for (const it of items) {
    const li = document.createElement('li');
    li.textContent = it;
    l.append(li);
  }
  return [h, l];
}

/* ---------- De una ficha a otra ---------- */

// Por dónde has pasado tocando figuras dentro de las fichas, para poder volver:
// la figura, lo que tocaste, hasta dónde habías bajado y las listas que habías
// abierto enteras. Al cerrar la ficha se olvida.
const anteriores = [];

const tocables = () => [...els.sheetBody.querySelectorAll('.ir-a, .enlazadas .card')];

function seguirA(t, boton) {
  anteriores.push({
    t: porId[els.sheet.dataset.id],
    tocado: tocables().indexOf(boton),
    bajado: els.sheet.scrollTop,
    enteras: [...els.sheetBody.querySelectorAll('.enlazadas.entera')].map(l => l.dataset.lista)
  });
  openSheet(t);
}

function volverFicha() {
  const { t, tocado, bajado, enteras } = anteriores.pop();
  openSheet(t, enteras);
  els.sheet.scrollTop = bajado;
  tocables()[tocado]?.focus({ preventScroll: true });
}

// Los requisitos llevan marcadas las figuras que nombran, «[Nido](tra-nido)
// cómodo.»: ese trozo se toca y abre su ficha; el resto es texto.
function conEnlaces(texto) {
  return texto.split(/(\[[^\]]+\]\([^)]+\))/).map(trozo => {
    const [, nombre, id] = trozo.match(/^\[([^\]]+)\]\(([^)]+)\)$/) || [];
    if (!nombre) return trozo;
    if (!porId[id]) return nombre;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ir-a';
    b.textContent = nombre;
    b.addEventListener('click', () => seguirA(porId[id], b));
    return b;
  });
}

// Las figuras de las que vienes (`desde`) o que vienen después (`salidas`).
// Primero las que se piden una a otra en los requisitos, que son las del camino
// para aprenderla, y dentro de eso, de fácil a difícil. Si son muchas, las
// primeras y un botón para ver el resto.
const POCAS = 4;
const pide = (t, otra) => t.requisitos.some(r => r.includes(`](${otra.id})`));
function listaEnlazada(titulo, lista, t, figuras, entera) {
  if (!figuras.length) return [];
  const clave = f => (lista === 'desde' ? pide(t, f) : pide(f, t)) ? 0 : 1;
  const orden = [...figuras].sort((a, b) => clave(a) - clave(b) || a.nivel - b.nivel);
  const h = document.createElement('h3');
  h.textContent = titulo;
  const ul = document.createElement('ul');
  ul.className = 'enlazadas';
  ul.dataset.lista = lista;
  const filas = fs => fs.map(f => card(f, { seguir: true }));
  // Por una más no merece la pena el botón.
  if (entera || orden.length <= POCAS + 1) {
    ul.classList.toggle('entera', entera);
    ul.append(...filas(orden));
    return [h, ul];
  }
  ul.append(...filas(orden.slice(0, POCAS)));
  const mas = document.createElement('button');
  mas.type = 'button';
  mas.className = 'btn ver-todas';
  mas.textContent = `Ver las ${orden.length}`;
  mas.setAttribute('aria-label', `${titulo}: ver las ${orden.length} figuras`);
  mas.addEventListener('click', () => {
    const resto = filas(orden.slice(POCAS));
    ul.append(...resto);
    ul.classList.add('entera');
    mas.remove();
    resto[0].querySelector('button').focus({ preventScroll: true });
  });
  return [h, ul, mas];
}

/* ---------- Dibujos paso a paso (datos en dibujos.js) ---------- */

const ARTICULACIONES = ['cabeza', 'cuello', 'cadera', 'hombroI', 'hombroD', 'codoI', 'manoI',
  'codoD', 'manoD', 'rodillaI', 'pieI', 'rodillaD', 'pieD'];
const lerp = (a, b, k) => a + (b - a) * k;
const lerpPunto = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

const centroPose = p => lerpPunto(p.cuello, p.cadera, .5);
function rotarPunto(p, c, grados) {
  const a = grados * Math.PI / 180, s = Math.sin(a), co = Math.cos(a);
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * co - dy * s, c[1] + dx * s + dy * co];
}

// Huesos del monigote, de padre a hijo (cada padre sale antes que sus hijos).
const HUESOS = [['cuello', 'cabeza'], ['cadera', 'espalda'],
  ['cuello', 'hombroI'], ['hombroI', 'codoI'], ['codoI', 'manoI'],
  ['cuello', 'hombroD'], ['hombroD', 'codoD'], ['codoD', 'manoD'],
  ['cadera', 'rodillaI'], ['rodillaI', 'pieI'], ['cadera', 'rodillaD'], ['rodillaD', 'pieD']];
// Articulaciones que, si no se mueven entre dos fotogramas, hacen de eje: el
// cuerpo gira alrededor del agarre (manos en las correas, corvas en la barra…).
const AGARRES = ['manoI', 'manoD', 'rodillaI', 'rodillaD', 'pieI', 'pieD', 'cadera'];
// Brazos y piernas: de dónde salen, dónde se doblan y dónde acaban.
const EXTREMIDADES = [['hombroI', 'codoI', 'manoI'], ['hombroD', 'codoD', 'manoD'],
  ['cadera', 'rodillaI', 'pieI'], ['cadera', 'rodillaD', 'pieD']];
// `espalda` es el punto por el que pasa la mitad del tronco: con la espalda
// recta (lo normal), el centro; con `arco` (ver dibujos.js), a un lado.
const conHombros = f => ({ ...f, hombroI: f.hombroI || f.cuello, hombroD: f.hombroD || f.cuello,
  espalda: f.espalda || lerpPunto(f.cadera, f.cuello, .5) });
const anguloEntre = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
const distancia = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const alCorto = d => ((d + 180) % 360 + 360) % 360 - 180;
const polar = (p, grados, largo) => {
  const r = grados * Math.PI / 180;
  return [p[0] + Math.cos(r) * largo, p[1] + Math.sin(r) * largo];
};

// Lleva la punta de una extremidad (`fin`: una mano o un pie) a `objetivo`,
// doblando el codo o la rodilla (`medio`) hacia el lado al que ya estaba
// doblado y sin cambiar el largo de los huesos. Si no llega, se queda
// estirada hacia él. Con `escala`, los huesos se ven más cortos (la mano está
// más cerca o más lejos de quien mira que el hombro). Cambia `pose`.
function alcanzar(pose, raiz, medio, fin, objetivo, escala = 1) {
  const r = pose[raiz], m = pose[medio], f = pose[fin];
  if (!r || !m || !f) return;
  const l1 = distancia(r, m) * escala, l2 = distancia(m, f) * escala;
  if (l1 < 1 || l2 < 1 || (escala === 1 && distancia(f, objetivo) < .2)) return;
  const d = Math.min(Math.max(distancia(r, objetivo), Math.abs(l1 - l2) + .01), l1 + l2 - .01);
  const lado = Math.sign((f[0] - r[0]) * (m[1] - r[1]) - (f[1] - r[1]) * (m[0] - r[0])) || 1;
  const abre = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * 180 / Math.PI;
  const hacia = anguloEntre(r, objetivo);
  pose[medio] = polar(r, hacia + lado * abre, l1);
  pose[fin] = polar(r, hacia, d);
}

// La pose a una fracción k del camino entre los fotogramas a y b. No se mueve
// cada articulación en línea recta: se interpola el ángulo de cada hueso
// respecto al tronco (y su largo), así que brazos y piernas giran en vez de
// encogerse o atravesar el cuerpo. El tronco gira por el lado corto, o por el
// que diga `giro` (grados; positivo, en el sentido de las agujas del reloj).
// Luego todo el cuerpo se coloca para que el eje (`pivote`, un agarre que no
// se mueve o, si no hay, el centro del tronco) vaya en línea recta de a a b.
function poseIntermedia(a, b, k, giro = 0, pivote = null, espejoForzado = null) {
  a = conHombros(a);
  b = conHombros(b);
  // Con `espejo`, cada extremidad va hacia la del otro lado: en un dibujo de
  // frente que gira en el plano del dibujo, la pierna que estaba a la izquierda
  // acabaría a la derecha, pero el dibujo de llegada la tiene a la izquierda.
  const espejo = !!giro && !!espejoForzado;
  const pareja = j => !espejo ? j : j.endsWith('I') ? j.slice(0, -1) + 'D' : j.endsWith('D') ? j.slice(0, -1) + 'I' : j;
  const tA = anguloEntre(a.cadera, a.cuello), tB = anguloEntre(b.cadera, b.cuello);
  let dT = alCorto(tB - tA);
  if (giro) dT += 360 * Math.round((giro - dT) / 360);
  const t = tA + dT * k;
  const pose = { cadera: [0, 0] };
  pose.cuello = polar(pose.cadera, t, lerp(distancia(a.cadera, a.cuello), distancia(b.cadera, b.cuello), k));
  for (const [p, c] of HUESOS) {
    const bp = b[pareja(p)], bc = b[pareja(c)];
    if (!a[c] || !bc) continue;
    const rA = alCorto(anguloEntre(a[p], a[c]) - tA), rB = alCorto(anguloEntre(bp, bc) - tB);
    pose[c] = polar(pose[p], t + rA + alCorto(rB - rA) * k, lerp(distancia(a[p], a[c]), distancia(bp, bc), k));
  }
  const eje = pivote || AGARRES.find(j => a[j] && b[pareja(j)] && distancia(a[j], b[pareja(j)]) < 1.5);
  const destino = eje ? lerpPunto(a[eje], b[pareja(eje)], k) : lerpPunto(centroPose(a), centroPose(b), k);
  const origen = eje ? pose[eje] : centroPose(pose);
  for (const j in pose) pose[j] = [pose[j][0] + destino[0] - origen[0], pose[j][1] + destino[1] - origen[1]];
  // Los demás apoyos que no se mueven (las dos manos y los pies en el suelo
  // del puente, la otra mano en la correa…) también se quedan clavados a
  // mitad de camino: el brazo o la pierna se doblan lo justo para seguir ahí.
  for (const [raiz, medio, fin] of EXTREMIDADES) {
    const fa = a[fin], fb = b[pareja(fin)];
    if (fin !== eje && fa && fb && distancia(fa, fb) < 1.5) alcanzar(pose, raiz, medio, fin, lerpPunto(fa, fb, k));
  }
  // Con espejo, a mitad de camino cada extremidad toma el nombre (y el tono) de
  // la que va a ser al llegar, para que el último fotograma no dé un salto.
  if (espejo && k >= .5) return Object.fromEntries(Object.entries(pose).map(([j, p]) => [pareja(j), p]));
  return pose;
}

// Giro acumulado entre dos fotogramas (negativo si se va hacia atrás). Con
// campo 'giroPortor', el del portor en las figuras por parejas.
function giroEntre(fig, i, j, campo = 'giro') {
  let g = 0;
  for (let n = Math.min(i, j) + 1; n <= Math.max(i, j); n++) g += fig.fotogramas[n][campo] || 0;
  return j < i ? -g : g;
}

// Interpola `profundidad` (solo para el 3D). Con `espejo`, como en
// poseIntermedia, cada extremidad va hacia la del otro lado y a mitad de
// camino toma su nombre.
function profundidadEntre(pA = {}, pB = {}, k, espejo = false) {
  const otro = c => !espejo ? c : c.endsWith('I') ? c.slice(0, -1) + 'D' : c.endsWith('D') ? c.slice(0, -1) + 'I' : c;
  const p = {};
  for (const c of new Set([...Object.keys(pA), ...Object.keys(pB).map(otro)])) {
    p[k >= .5 ? otro(c) : c] = lerp(pA[c] || 0, pB[otro(c)] || 0, k);
  }
  return p;
}

// Convierte las piezas del aparato en coordenadas: los nombres de articulación
// se sustituyen por la posición de esa articulación en la pose dada.
// Una tela que rodea el cuerpo se queda con sus puntos (los resuelve dibujo3d.js):
// [tipo, los de salida, los de llegada, la fracción del camino].
const esTela = p => p[0] === 'tela' || p[0] === 'tela2';
const resolverAparato = (piezas, pose) =>
  piezas.map(([tipo, ...pts]) => esTela([tipo]) ? [tipo, pts[0], pts[0], 1]
    : [tipo, ...pts.map(p => typeof p === 'string' ? pose[p] : p)]);

// Los puntos de una tela con los lados del cuerpo cambiados: con `espejo`, a mitad
// de camino cada extremidad toma el nombre de la del otro lado (poseIntermedia), y
// la tela tiene que seguir en la misma pierna.
const telaEnEspejo = puntos => puntos.map(p => typeof p === 'string' ? otroLado(p)
  : p[0] === 'tronco' ? [p[0], p[1], -p[2], p[3]]
  : p[0] === 'entre' ? [p[0], ...telaEnEspejo([p[1], p[2]]), p[3]]
  : typeof p[0] === 'string' ? [otroLado(p[0]), ...p.slice(1)] : p);
const otroLado = j => j.endsWith('I') ? j.slice(0, -1) + 'D' : j.endsWith('D') ? j.slice(0, -1) + 'I' : j;

// Una figura como la ve el maniquí: lo que cada fotograma lleva en `maniqui` (ver dibujos.js),
// encima de lo demás. Si trae su propia postura, no hereda ni la espalda ni la profundidad.
const fotogramaManiqui = ({ maniqui: m, ...f }) => !m ? f : m.cadera
  ? { ...f, espalda: undefined, profundidad: undefined, ...m }
  : { ...f, ...m, profundidad: { ...f.profundidad, ...m.profundidad } };
const paraManiqui = fig => ({ ...fig, fotogramas: fig.fotogramas.map(fotogramaManiqui) });

function telaEntre([tipo, a], [, b], k, espejo) {
  if (espejo && k >= .5) a = telaEnEspejo(a); else if (espejo) b = telaEnEspejo(b);
  // En espejo, los ángulos del tronco cambian de signo: que resbale por el lado corto.
  if (espejo) a = a.map((p, i) => p[0] === 'tronco' && b[i]?.[0] === 'tronco' ? [p[0], p[1], b[i][2] + alCorto(p[2] - b[i][2]), p[3]] : p);
  return [tipo, a, b, k];
}

// El aro tal como se ve en el dibujo plano: una elipse, más estrecha cuanto más girado
// (`giro`: 0, de frente; 90, de canto). Lo que hay de `p` al punto más cercano.
const distanciaAro = (p, [cx, cy], r, giro) => {
  const rx = r * Math.cos(giro * Math.PI / 180);
  return Math.min(...Array.from({ length: 72 }, (_, n) => distancia(p, [cx + rx * Math.cos(n * Math.PI / 36), cy + r * Math.sin(n * Math.PI / 36)])));
};

// 1 si en ese fotograma la mano está en una cuerda, una barra, un aro, una rueda o una tela; si no, 0.
function agarraAlgo(f, piezas, mano) {
  if (f.agarran !== undefined) return f.agarran.includes(mano.slice(-1)) ? 1 : 0;
  const nombra = p => p === mano || (Array.isArray(p) && p.some(nombra)), m = f[mano];
  return piezas.some(([tipo, ...pts]) => {
    if (nombra(pts)) return true;
    if (esTela([tipo]) || ['anclaje', 'pared', 'dedos'].includes(tipo)) return false;
    if (tipo === 'aro') return distanciaAro(m, ...pts) < 6;
    if (tipo === 'rueda') return anguloEnRueda(['rueda', ...pts], m, mano.slice(-1)) !== null;
    const [a, b = a] = pts.map(p => typeof p === 'string' ? f[p] : p);
    const v = [b[0] - a[0], b[1] - a[1]], q = [m[0] - a[0], m[1] - a[1]];
    const t = Math.min(1, Math.max(0, (q[0] * v[0] + q[1] * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1)));
    return distancia(m, [a[0] + v[0] * t, a[1] + v[1] * t]) < 5;
  }) ? 1 : 0;
}

/* Rueda Cyr (pieza 'rueda', ver dibujos.js). Las poses están dibujadas en el
   plano de la figura, como las demás; la rueda puede estar girada o inclinada
   respecto a ese plano, y luego figura y rueda giran juntas alrededor del eje
   vertical (`gira`) y se inclinan (`inclina`). Lo usan el dibujo plano y el 3D. */

const aRad = g => g * Math.PI / 180;

// El punto de la rueda en el ángulo `a` (como en `postura`: 0 abajo, 90 a la
// derecha, 180 arriba), en el plano de la figura: [x, y, profundidad]. La rueda
// se inclina sobre el punto en el que toca el suelo.
function puntoRueda([, [cx, cy], [giro, vuelco]], a) {
  const g = aRad(giro), v = aRad(vuelco), r = aRad(a);
  const lado = RUEDA_R * Math.sin(r), alto = RUEDA_R * (1 - Math.cos(r)), fuera = alto * Math.sin(v);
  return [cx + lado * Math.cos(g) + fuera * Math.sin(g), cy + RUEDA_R - alto * Math.cos(v),
    fuera * Math.cos(g) - lado * Math.sin(g)];
}

// En qué ángulo de la rueda está el punto `p` (una mano o un pie), o null si no
// la toca. Con la rueda de canto hay dos puntos posibles, uno a cada lado: el
// lado I va hacia quien mira y el D hacia el fondo, como en todo el dibujo.
function anguloEnRueda(rueda, p, lado) {
  if (!rueda || !p) return null;
  const error = a => {
    const q = puntoRueda(rueda, a);
    return distancia(q, p) + (q[2] * (lado === 'I' ? 1 : -1) < -1 ? .5 : 0);
  };
  let mejor = 0;
  for (let a = 5; a < 360; a += 5) if (error(a) < error(mejor)) mejor = a;
  for (let a = mejor - 5, m = mejor; a <= m + 5; a += .5) if (error(a) < error(mejor)) mejor = a;
  return error(mejor) < 3.5 ? mejor : null;
}

// Cuánto de perfil va una pose: 1 si los dos hombros coinciden, 0 de frente.
const cuantoPerfil = p => 1 - Math.min(1, distancia(p.hombroI, p.hombroD) / 18);

// Las manos y los pies que están en la rueda en los dos fotogramas no la
// sueltan a mitad de camino: se deslizan por ella o ruedan con ella. Cambia `pose` y devuelve la
// profundidad de cada mano y cada pie en la rueda, con cuánto cuenta (1 si la
// tiene agarrada, menos mientras la suelta o la coge).
function cenirRueda(pose, A, B, k, giro, ruedaA, ruedaB, rueda) {
  const fondo = {}, perfil = cuantoPerfil(pose);
  if (giro) {
    // Al rodar, el cuerpo gira con la rueda, alrededor de su centro.
    const c = rueda[1], de = centroPose(A), a = rotarPunto(centroPose(B), ruedaB[1], -giro);
    const va = rotarPunto([c[0] + lerp(de[0] - ruedaA[1][0], a[0] - ruedaB[1][0], k), c[1] + lerp(de[1] - ruedaA[1][1], a[1] - ruedaB[1][1], k)], c, giro * k);
    const esta = centroPose(pose);
    for (const j in pose) pose[j] = [pose[j][0] + va[0] - esta[0], pose[j][1] + va[1] - esta[1]];
  }
  for (const [raiz, medio, fin] of EXTREMIDADES) {
    const l = fin.slice(-1), a = anguloEnRueda(ruedaA, A[fin], l), b = anguloEnRueda(ruedaB, B[fin], l);
    if (a === null && b === null) continue;
    const desliza = a !== null && b !== null ? alCorto(b - a + giro) : 0;
    if (a === null || b === null || Math.abs(desliza) > 75) {
      // La suelta, la coge o la suelta para cogerla en otro sitio.
      const cuenta = a === null ? k : b === null ? 1 - k : Math.abs(1 - 2 * k);
      fondo[fin] = [puntoRueda(a === null || (b !== null && k > .5) ? ruedaB : ruedaA, a === null || (b !== null && k > .5) ? b : a)[2], cuenta];
      continue;
    }
    const q = puntoRueda(rueda, a + (desliza - giro) * k);
    // Lo que el brazo o la pierna sale del plano, deja de verse en el dibujo.
    const mano = raiz !== 'cadera', largo = mano ? MEDIDAS.brazo + MEDIDAS.antebrazo : MEDIDAS.muslo + MEDIDAS.pierna;
    const sale = Math.abs(q[2] - (mano ? 9 : 6) * perfil * (l === 'I' ? 1 : -1)) / largo;
    alcanzar(pose, raiz, medio, fin, q, sale < .05 ? 1 : Math.sqrt(Math.max(.04, 1 - sale * sale)));
    fondo[fin] = [q[2], 1];
  }
  return fondo;
}

// Pasa un punto del plano de la figura (y su profundidad) a donde se ve, con
// la figura y la rueda giradas e inclinadas: [x, y, profundidad]. Giran
// alrededor del centro de la rueda: inclinada, el punto que toca el suelo
// dibuja un círculo, como una moneda. Con `orbita`, el centro también da
// vueltas alrededor de un punto que está a esa distancia, por delante.
function girarConRueda({ rueda: [, [cx, cy]], gira, inclina, orbita }) {
  const g = aRad(gira), t = aRad(inclina), suelo = cy + RUEDA_R;
  return (p, z = 0) => {
    const dx = p[0] - cx, h = suelo - p[1];
    const alto = h * Math.cos(t) - z * Math.sin(t), fondo = (h - RUEDA_R) * Math.sin(t) + z * Math.cos(t) - orbita;
    return [cx + dx * Math.cos(g) + fondo * Math.sin(g), suelo - alto, fondo * Math.cos(g) - dx * Math.sin(g)];
  };
}

// Los puntos de la rueda, de 5 en 5 grados, y las uniones de sus cinco tramos
// (que dejan ver cuánto rueda), en el plano de la figura.
function trazoRueda({ rueda, rodada }) {
  const arco = (de, a, paso) => {
    const pts = [];
    for (let g = de; g <= a + .01; g += paso) pts.push(puntoRueda(rueda, g));
    return pts;
  };
  return { aro: arco(0, 360, 5), uniones: [0, 1, 2, 3, 4].map(n => arco(n * 72 + 34.8 - rodada, n * 72 + 37.2 - rodada, 2.4)) };
}

// El dibujo plano de una figura con rueda: la pose y la rueda tal como se ven.
// El trozo de rueda que queda por delante del cuerpo se pinta encima.
function aplanarRueda(estado) {
  if (!estado.rueda) return estado;
  const ver = girarConRueda(estado), { pose, fondo } = estado;
  const perfil = cuantoPerfil(pose);
  const plana = {};
  for (const j in pose) {
    const l = j.slice(-1), ancho = /^(hombro|codo|mano)/.test(j) ? 9 : /^(rodilla|pie)/.test(j) ? 6 : 0;
    let z = ancho * perfil * (l === 'I' ? 1 : -1);
    const ext = EXTREMIDADES.find(e => e[1] === j || e[2] === j), f = ext && fondo[ext[2]];
    if (f) z = lerp(z, ext[2] === j ? f[0] : (z + f[0]) / 2, f[1]);
    plana[j] = ver(pose[j], z);
  }
  const { aro, uniones } = trazoRueda(estado);
  const cerca = [], lejos = [];
  const trazar = (pts, clase) => {
    const v = pts.map(p => ver(p, p[2]));
    for (let n = 1; n < v.length; n++) {
      const capa = (v[n - 1][2] + v[n][2]) / 2 > 9 ? cerca : lejos, ultimo = capa[capa.length - 1];
      if (ultimo && ultimo.clase === clase && ultimo.pts[ultimo.pts.length - 1] === v[n - 1]) ultimo.pts.push(v[n]);
      else capa.push({ clase, pts: [v[n - 1], v[n]] });
    }
  };
  trazar(aro, 'rueda');
  for (const u of uniones) trazar(u, 'union');
  return { ...estado, rueda: null, pose: plana, trazos: { cerca, lejos } };
}

// Lo que suma un campo desde el principio hasta un fotograma (y una fracción k
// del camino al siguiente): lo que `gira`, lo rodado y lo avanzado de la rueda.
function sumado(fig, i, j, k, campo) {
  let g = 0;
  for (let n = 0; n <= i; n++) g += fig.fotogramas[n][campo] || 0;
  return g + giroEntre(fig, i, j, campo) * k;
}

// Estado del dibujo a una fracción k del camino entre el fotograma i y el j.
function estadoDibujo(fig, i, j, k) {
  const A = fig.fotogramas[i], B = fig.fotogramas[j];
  let piezasA = A.aparato || fig.aparato || [], piezasB = B.aparato || fig.aparato || [];
  // En un combo: una tela sola son las dos juntas, así que al pasar a una figura que las
  // separa (o al volver), la segunda sale de la primera: `suelta`, cuánto se ha separado.
  let suelta = null;
  if (fig.maniqui && piezasA.length !== piezasB.length && [...piezasA, ...piezasB].every(esTela)) {
    suelta = piezasA.length < piezasB.length ? k : 1 - k;
    [piezasA, piezasB] = [piezasA, piezasB].map(p => p.length === 1 ? [p[0], ['tela2', p[0][1]]] : p);
  }
  const conGiro = j > i ? B : A;                       // el fotograma que tiene el giro
  const pose = poseIntermedia(A, B, k, giroEntre(fig, i, j), conGiro.centroGiro || null, conGiro.espejo ?? null);
  // Acroyoga y portes: el portor es otro monigote, que se anima igual. Con `apoyo`
  // (una articulación del ágil y una del portor), el ágil va pegado a esa
  // parte del portor mientras se mueve, en vez de ir cada uno por su lado.
  let portor = null, portor2 = null;
  if (A.portor && B.portor) {
    portor = poseIntermedia(A.portor, B.portor, k, giroEntre(fig, i, j, 'giroPortor'));
    const ap = conGiro.apoyo;
    if (ap && A[ap[0]] && B[ap[0]] && A.portor[ap[1]] && B.portor[ap[1]]) {
      const desfase = f => [f[ap[0]][0] - f.portor[ap[1]][0], f[ap[0]][1] - f.portor[ap[1]][1]];
      const d = lerpPunto(desfase(A), desfase(B), k), q = portor[ap[1]];
      const mover = [q[0] + d[0] - pose[ap[0]][0], q[1] + d[1] - pose[ap[0]][1]];
      for (const a in pose) pose[a] = [pose[a][0] + mover[0], pose[a][1] + mover[1]];
    }
  }
  // Banquina: el segundo portor, que no lleva ni giro ni apoyo.
  if (A.portor2 && B.portor2) portor2 = poseIntermedia(A.portor2, B.portor2, k);
  if (portor && !conGiro.espejo) {
    agarres(pose, A, B, k, portor, 'portor');
    if (portor2) agarres(pose, A, B, k, portor2, 'portor2');
  }
  const espejo = !!giroEntre(fig, i, j) && !!conGiro.espejo;
  const mismaForma = piezasA.length === piezasB.length
    && piezasA.every((p, n) => p[0] === piezasB[n][0] && p.length === piezasB[n].length
      && (!esTela(p) || fig.maniqui || p[1].length === piezasB[n][1].length));
  let aparato;
  if (mismaForma) {
    // Los puntos atados al cuerpo siguen a la pose; los fijos se interpolan.
    aparato = piezasB.map((pieza, n) => esTela(pieza) ? telaEntre(piezasA[n], pieza, k, espejo) : [pieza[0], ...pieza.slice(1).map((pb, m) => {
      const pa = piezasA[n][m + 1];
      if (typeof pb === 'number') return lerp(pa, pb, k);   // el radio y el giro del aro
      // Un punto que pasa de fijo a ir atado al cuerpo (un lazo que se agarra) viaja hasta él.
      if (typeof pb === 'string') return typeof pa === 'string' ? pose[pb] : lerpPunto(pa, pose[pb], k);
      return lerpPunto(typeof pa === 'string' ? A[pa] : pa, pb, k);
    })]);
    if (suelta !== null) aparato[1].push(suelta);
  } else {
    aparato = resolverAparato(piezasB, pose);
  }
  // Hacia dónde mira la cara (solo lo usa el dibujo 3D, para el pelo): 1 según
  // el convenio, −1 si la figura lleva `miraAlOtroLado`; entre medias, gira.
  const lado = f => (f.miraAlOtroLado ?? fig.miraAlOtroLado) ? -1 : 1;
  // Cuánto sale cada parte del plano del dibujo (también solo para el 3D).
  const profundidad = profundidadEntre(A.profundidad, B.profundidad, k, espejo);
  const estado = { pose, aparato, mira: lerp(lado(A), lado(B), k), profundidad, alto: fig.alto || 240 };
  // Las figuras con telas que rodean el cuerpo llevan pies (`flexion`, su ángulo); al
  // pasar en un combo a una que no, encogen. `foco` es adónde mira el primer plano.
  estado.pies = lerp(piezasA.some(esTela) ? 1 : 0, piezasB.some(esTela) ? 1 : 0, k);
  if (estado.pies || fig.maniqui) {
    const flexion = (f, l) => f.flexion?.[l] ?? 35;
    estado.flexion = { I: lerp(flexion(A, espejo && k >= .5 ? 'D' : 'I'), flexion(B, espejo && k < .5 ? 'D' : 'I'), k),
      D: lerp(flexion(A, espejo && k >= .5 ? 'I' : 'D'), flexion(B, espejo && k < .5 ? 'I' : 'D'), k) };
  }
  // El maniquí cierra las manos: solo si agarran algo en uno de los dos pasos, no
  // porque una pase al lado de una cuerda a mitad de camino.
  if (fig.maniqui) {
    const agarra = l => lerp(agarraAlgo(A, piezasA, 'mano' + (espejo && k >= .5 ? otroLado(l) : l)),
      agarraAlgo(B, piezasB, 'mano' + (espejo && k < .5 ? otroLado(l) : l)), k);
    estado.agarra = { I: agarra('I'), D: agarra('D') };
    estado.tramo = { fig, i, j, k };
    estado.espejo = espejo;
    const [a, b] = [A, B].map(f => f.mueve || [0, 0, 0]);
    estado.mueve = a.map((v, c) => lerp(v, b[c], k));
    estado.rota = profundidadEntre(A.rota, B.rota, k, espejo);
    estado.vuelta = i === j ? 0 : conGiro.vuelta || 0;
    // Cuánto suelo hay: en un combo, al pasar de una figura con suelo a una en el aire, se va poco a poco.
    estado.suelo = lerp(...[A, B].map(f => +(f.suelo ?? !!fig.suelo)), k);
  }
  if (A.foco && B.foco) {
    const [pa, za, ga, ha] = A.foco, [pb, zb, gb, hb] = B.foco;
    estado.foco = { puntos: espejo ? (k < .5 ? [pa, otroLado(pb)] : [otroLado(pa), pb]) : [pa, pb], k,
      zoom: lerp(za, zb, k), giro: lerp(ga, gb, k), alto: lerp(ha, hb, k) };
  }
  const esRueda = p => p[0] === 'rueda', rueda = aparato.find(esRueda);
  if (rueda) {
    estado.rueda = rueda;
    const giro = giroEntre(fig, i, j);
    estado.fondo = cenirRueda(pose, A, B, k, giro, piezasA.find(esRueda), piezasB.find(esRueda), rueda);
    estado.gira = sumado(fig, i, j, k, 'gira');
    estado.rodada = sumado(fig, i, j, k, 'rodar');
    estado.avance = sumado(fig, i, j, k, 'avance');
    estado.inclina = lerp(A.inclina || 0, B.inclina || 0, k);
    estado.orbita = lerp(A.orbita || 0, B.orbita || 0, k);
  }
  if (portor) {
    estado.portor = portor;
    estado.profundidadPortor = profundidadEntre(A.profundidadPortor, B.profundidadPortor, k);
    estado.zPortor = lerp(A.zPortor || 0, B.zPortor || 0, k);
    estado.portorDelante = !!(k < .5 ? A : B).portorDelante;
  }
  if (portor2) {
    estado.portor2 = portor2;
    estado.profundidadPortor2 = profundidadEntre(A.profundidadPortor2, B.profundidadPortor2, k);
    estado.zPortor2 = lerp(A.zPortor2 || 0, B.zPortor2 || 0, k);
  }
  return estado;
}

// Los agarres entre el ágil y un portor (`campo`: 'portor' o 'portor2') que
// están en los dos fotogramas (las manos cogidas, los pies del ágil en sus
// manos, las manos del portor en sus tobillos…) no se sueltan a mitad de
// camino. Si agarra una mano o un pie del portor, es su brazo o su pierna el
// que se estira hasta el ágil; si no, el del ágil hasta el portor (las manos
// del ágil en sus hombros). Cambia `pose` y `portor`.
function agarres(pose, A, B, k, portor, campo) {
  const cerca = 4;
  const ajuste = (P, Q, fP, fQ, extremos) => {
    for (const [raiz, medio, fin] of extremos) {
      if (!fP(A)[fin] || !fP(B)[fin]) continue;
      let mejor = null, dMejor = cerca;
      for (const j of ARTICULACIONES) {
        const qa = fQ(A)[j], qb = fQ(B)[j];
        if (!qa || !qb) continue;
        const da = distancia(fP(A)[fin], qa);
        if (da < dMejor && distancia(fP(B)[fin], qb) < cerca) { mejor = j; dMejor = da; }
      }
      if (!mejor) continue;
      // El hueco que había entre los dos en cada fotograma, interpolado.
      const hueco = f => [fP(f)[fin][0] - fQ(f)[mejor][0], fP(f)[fin][1] - fQ(f)[mejor][1]];
      const h = lerpPunto(hueco(A), hueco(B), k);
      alcanzar(P, raiz, medio, fin, [Q[mejor][0] + h[0], Q[mejor][1] + h[1]]);
    }
  };
  const delPortor = f => conHombros(f[campo]), delAgil = f => conHombros(f);
  ajuste(portor, pose, delPortor, delAgil, EXTREMIDADES);
  // Del ágil, solo lo que no agarra ya una mano o un pie del portor.
  const libres = EXTREMIDADES.filter(([, , fin]) => !['manoI', 'manoD', 'pieI', 'pieD'].some(j =>
    A[fin] && B[fin] && distancia(A[fin], delPortor(A)[j]) < cerca && distancia(B[fin], delPortor(B)[j]) < cerca));
  ajuste(pose, portor, delAgil, delPortor, libres);
}

// El brazo y la pierna derechos (D) se pintan detrás del tronco y en un tono
// más apagado: en los dibujos de perfil son los del lado lejano, y en los de
// frente sirven para saber qué pierna pasa por delante.
//
// En acroyoga y en portes hay dos monigotes: el ágil (como en el resto de figuras)
// y el portor, en el color del aparato, porque es lo que hace de aparato.
// Se pintan por capas: lo lejano del ágil, el portor y lo cercano del ágil,
// así que en una sentada en hombros una pierna del ágil pasa por delante de
// la cabeza del portor y la otra por detrás. Con `portorDelante`, el brazo y
// la pierna cercanos del portor van encima de todo (p. ej. sus brazos
// abrazando los muslos del ágil).
//
// Con una tela que rodea el cuerpo no basta con esas capas (pasa por delante de
// un muslo y por detrás del otro): se pinta todo en trozos, de atrás adelante
// (`Dibujo3D.plano`). Con `cerca`, solo se ve la zona de la envoltura (`foco`).
function svgTelas(suelo, estado, etiqueta, cerca) {
  const { foco, alto = 240 } = estado, { piezas, medio } = Dibujo3D.plano(estado, !!(cerca && foco));
  const P = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let svg = '', clase = null, d = '';
  const cerrar = () => { if (d) svg += `<path class="${clase}" d="${d}"/>`; d = ''; };
  for (const p of piezas) {
    if (p.cabeza) {
      cerrar();
      svg += `<circle class="cabeza" cx="${p.cabeza[0].toFixed(1)}" cy="${p.cabeza[1].toFixed(1)}" r="11"/>`;
      continue;
    }
    if (p.clase !== clase) { cerrar(); clase = p.clase; }
    d += `M${P(p.a)} L${P(p.b)}`;
  }
  cerrar();
  const ancho = alto / 1.2, x0 = 100 - ancho / 2;
  let caja = `${x0.toFixed(1)} ${240 - alto} ${ancho.toFixed(1)} ${alto}`;
  if (medio) {
    const w = 200 / foco.zoom;
    caja = `${(medio[0] - w / 2).toFixed(1)} ${(medio[1] - w * .6).toFixed(1)} ${w.toFixed(1)} ${(w * 1.2).toFixed(1)}`;
  }
  return `<svg${medio ? ' class="cerca"' : ''} viewBox="${caja}" role="img" aria-label="${etiqueta}">`
    + (suelo && !medio ? `<path class="suelo" d="M${(x0 + 30).toFixed(1)} 237 L${(x0 + ancho - 30).toFixed(1)} 237"/>` : '')
    + svg + '</svg>';
}

function svgDibujo(suelo, estado, etiqueta, cerca = false) {
  if (estado.aparato.some(esTela) && typeof Dibujo3D !== 'undefined') return svgTelas(suelo, estado, etiqueta, cerca);
  const { pose, aparato, portor, portor2, portorDelante, alto = 240, trazos, avance = 0 } = aplanarRueda(estado);
  const P = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const detras = [], delante = [];
  if (trazos) {
    const trazo = t => `<path class="ap ${t.clase}" d="M${t.pts.map(P).join(' L')}"/>`;
    detras.push(...trazos.lejos.map(trazo));
    delante.push(...trazos.cerca.map(trazo));
  }
  for (const pieza of aparato) {
    const [tipo, a, b] = pieza;
    if (tipo === 'linea') detras.push(`<path class="ap" d="M${P(a)} L${P(b)}"/>`);
    else if (tipo === 'cuerda') delante.push(`<path class="ap" d="M${P(a)} L${P(b)}"/>`);
    else if (tipo === 'barra' && b) detras.push(`<path class="barra" d="M${P(a)} L${P(b)}"/>`);
    else if (tipo === 'barra') detras.push(`<circle class="barra-perfil" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="5.5"/>`);
    else if (tipo === 'aro') {
      // De canto no llega a ser una línea, para que se vea que es un aro: la mitad que
      // queda hacia quien mira pasa por delante del cuerpo, y la otra, por detrás.
      const [cx, cy] = a, [, , r, giro] = pieza, rx = Math.max(r * Math.cos(giro * Math.PI / 180), 5);
      const mitad = s => `<path class="aro" d="M${P([cx, cy - r])} A${rx.toFixed(1)} ${r} 0 0 ${s} ${P([cx, cy + r])}"/>`;
      const cerca = giro > 0 ? 1 : 0;
      detras.push(mitad(1 - cerca));
      (Math.abs(giro) > 30 ? delante : detras).push(mitad(cerca));
    }
    else if (tipo === 'anclaje') detras.push(`<circle class="anclaje" cx="${a[0]}" cy="${a[1]}" r="4"/>`);
    else if (tipo === 'lazo') delante.push(`<ellipse class="ap" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" rx="6" ry="9"/>`);
    else if (tipo === 'envoltura') delante.push(`<path class="ap" d="M${(a[0] - 8).toFixed(1)} ${(a[1] + 1).toFixed(1)} q8 -8 16 0 q-8 8 -16 0"/>`);
    // Las yemas en el suelo: tres trazos desde la mano, del color del cuerpo.
    else if (tipo === 'dedos') for (const d of [-6, 1, 8]) delante.push(`<path class="cuerpo dedos" d="M${P(a)} L${P([a[0] + d, a[1] + 9])}"/>`);
  }
  // Un monigote en tres capas: lo lejano, el tronco con la cabeza y lo cercano.
  // El brazo de delante lleva un borde del color del fondo, para que se vea
  // cuando pasa por delante de la cabeza o del tronco (en una colgada de
  // perfil, por ejemplo). Empieza un poco después del hombro y acaba un poco
  // antes de la mano, para no morder el tronco ni el aparato que agarra.
  const monigote = (q, extra = '') => {
    const contorno = l => {
      const h = q['hombro' + l] || q.cuello, c = q['codo' + l], m = q['mano' + l];
      const recorta = (a, b, px) => { const d = distancia(a, b), t = d > px + 2 ? px / d : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      return `<path class="contorno" d="M${P(recorta(h, c, 8))} L${P(c)} L${P(recorta(m, c, 7))}"/>`;
    };
    // Los brazos, más finos que las piernas: así no se confunden.
    const lado = (l, clase) => `<path class="cuerpo ${clase}${extra}" d="M${P(q.cadera)} L${P(q['rodilla' + l])} L${P(q['pie' + l])}"/>`
      + (clase === 'cerca' ? contorno(l) : '')
      + `<path class="cuerpo brazo ${clase}${extra}" d="M${P(q['hombro' + l] || q.cuello)} L${P(q['codo' + l])} L${P(q['mano' + l])}"/>`;
    // Con la espalda arqueada o redonda, el tronco es una curva que pasa por `espalda`.
    const centro = centroPose(q), curva = q.espalda && distancia(q.espalda, centro) > .5;
    let tronco = curva
      ? `M${P(q.cuello)} Q${P([2 * q.espalda[0] - centro[0], 2 * q.espalda[1] - centro[1]])} ${P(q.cadera)}`
      : `M${P(q.cuello)} L${P(q.cadera)}`;
    if (q.hombroI && q.hombroD) tronco += ` M${P(q.hombroI)} L${P(q.hombroD)}`;
    return {
      lejos: lado('D', 'lejos'),
      tronco: `<path class="cuerpo${extra}" d="${tronco}"/><circle class="cabeza${extra}" cx="${q.cabeza[0].toFixed(1)}" cy="${q.cabeza[1].toFixed(1)}" r="11"/>`,
      cerca: lado('I', 'cerca')
    };
  };
  const agil = monigote(pose);
  let cuerpos = agil.lejos + agil.tronco + agil.cerca;
  if (portor) {
    const p = monigote(portor, ' portor');
    // Banquina: el segundo portor, entero, detrás del primero.
    const p2 = portor2 ? Object.values(monigote(portor2, ' portor')).join('') : '';
    cuerpos = portorDelante
      ? agil.lejos + p2 + p.lejos + p.tronco + agil.tronco + agil.cerca + p.cerca
      : agil.lejos + p2 + p.lejos + p.tronco + p.cerca + agil.tronco + agil.cerca;
  }
  // `alto` (en dibujos.js) amplía el lienzo para las figuras que no caben en
  // 240 de alto, con el suelo siempre abajo y de lado a lado.
  const ancho = alto / 1.2, x0 = 100 - ancho / 2;
  const caja = alto === 240 ? '0 0 200 240' : `${x0.toFixed(1)} ${240 - alto} ${ancho.toFixed(1)} ${alto}`;
  const margen = portor ? 14 : 30;
  return `<svg viewBox="${caja}" role="img" aria-label="${etiqueta}">`
    + (suelo ? `<path class="suelo" d="M${(x0 + margen).toFixed(1)} 237 L${(x0 + ancho - margen).toFixed(1)} 237"${avance ? ` stroke-dashoffset="${(avance % 13).toFixed(1)}"` : ''}/>` : '')
    + detras.join('')
    + cuerpos
    + delante.join('') + '</svg>';
}

// Miniatura para las listas: una pose del dibujo, recortada a su tamaño (con
// los portores, si los hay). La usan las figuras y los ejercicios de Rutinas.
function miniDibujo(fig, f) {
  const estado = estadoDibujo(fig, f, f, 1);
  const span = document.createElement('span');
  span.className = 'dibujo mini';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = svgDibujo(false, estado, '');
  const { pose, portor, portor2, trazos } = aplanarRueda(estado);
  const pts = [pose, portor, portor2].filter(Boolean)
    .flatMap(p => ARTICULACIONES.map(j => p[j])).filter(Boolean);
  if (trazos) pts.push(...[...trazos.cerca, ...trazos.lejos].flatMap(t => t.pts));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const lado = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 30;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  span.firstChild.setAttribute('viewBox', `${(cx - lado / 2).toFixed(1)} ${(cy - lado / 2).toFixed(1)} ${lado.toFixed(1)} ${lado.toFixed(1)}`);
  return span;
}

// La de una figura es la pose que mejor la enseña: la `portada` del dibujo, si la
// tiene; si no, la posición en la que se mantiene, o el último paso.
// Se hace una vez y se copia: la lista se vuelve a pintar con cada letra que buscas.
const minis = new Map();
function miniFigura(t) {
  if (!minis.has(t.id)) {
    const fig = typeof DIBUJOS !== 'undefined' && DIBUJOS[t.id];
    let mini;
    if (fig) mini = miniDibujo(fig, fig.portada ?? fig.posicion ?? fig.fotogramas.length - 1);
    else {
      mini = document.createElement('span');
      mini.className = 'dibujo mini';
      mini.setAttribute('aria-hidden', 'true');
    }
    minis.set(t.id, mini);
  }
  return minis.get(t.id).cloneNode(true);
}

const movimientoReducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cómo se reproducen los dibujos: en bucle y a cámara lenta. Se recuerda de una
// figura a otra y entre visitas.
const DIBUJO_KEY = 'cuaderno-aereo:dibujo';
const reproduccion = { bucle: false, lento: false };
try {
  const g = JSON.parse(localStorage.getItem(DIBUJO_KEY) || '{}');
  for (const k in reproduccion) reproduccion[k] = g?.[k] === true;
} catch (e) {}
const guardarReproduccion = () => { try { localStorage.setItem(DIBUJO_KEY, JSON.stringify(reproduccion)); } catch (e) {} };

// La figura que se está leyendo en voz alta, si hay alguna: { callar }.
let lectura = null;
const pararLectura = () => lectura?.callar();

// Dibujo con controles (anterior, siguiente, reproducir, en bucle, lento y, si
// hay `voz`, leer los pasos). Lo usan la ficha de una figura y el combo entero.
//   texto(i)    → { corto, aria }: lo que se lee entre los botones y en el SVG.
//   alMarcar(i) → para sincronizar listas al cambiar de fotograma.
//   visible()   → si devuelve false, la animación se para.
//   voz(i)      → lo que se dice en voz alta en ese fotograma.
//   arriba      → cómo se llama en la leyenda lo que baja del techo, si rodea el cuerpo.
// Un fotograma puede llevar `suelo`; si no, vale el de la figura.
function crearReproductor(fig, { texto, alMarcar = () => {}, visible, pausa = 900, voz, arriba = 'Tela de arriba' }) {
  const N = fig.fotogramas.length;
  const wrap = document.createElement('figure');
  wrap.className = 'dibujo';
  const lienzo = document.createElement('div');
  lienzo.className = 'dib-lienzo';
  const ctrl = document.createElement('div');
  ctrl.className = 'dib-ctrl';
  const boton = (ico, aria) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dib-btn';
    b.append(icono(ico));
    b.setAttribute('aria-label', aria);
    return b;
  };
  const prev = boton('anterior', 'Paso anterior');
  const next = boton('siguiente', 'Paso siguiente');
  const play = boton('reproducir', 'Reproducir el movimiento');
  const etiqueta = document.createElement('span');
  etiqueta.className = 'dib-paso';
  etiqueta.setAttribute('aria-live', 'polite');
  ctrl.append(prev, etiqueta, next, play);
  const opciones = document.createElement('div');
  opciones.className = 'dib-opciones';
  // Si todos los pasos dicen dónde está la envoltura (`foco`), al lado va un primer
  // plano que la sigue: la figura entera y el detalle se ven a la vez.
  const cerca = fig.fotogramas.every(f => f.foco) ? document.createElement('div') : null;
  if (cerca) {
    cerca.className = 'dib-lienzo';
    const doble = document.createElement('div');
    doble.className = 'dib-doble';
    doble.append(lienzo, cerca);
    wrap.append(doble, ctrl, opciones);
  } else wrap.append(lienzo, ctrl, opciones);
  // En las figuras por parejas, quién es quién: el portor va en el color del aparato.
  if (fig.fotogramas.some(f => f.portor)) {
    const leyenda = document.createElement('p');
    leyenda.className = 'dib-leyenda';
    const portores = fig.fotogramas.some(f => f.portor2) ? 'Portores' : 'Portor';
    leyenda.innerHTML = `<span class="punto"></span>Ágil <span class="punto portor"></span>${portores}`;
    wrap.append(leyenda);
  }
  // En las telas que rodean el cuerpo, cuál es la de arriba y cuál la cola. En las que solo lo
  // rodean en el maniquí, sale solo con él.
  const rodea = f => (f.aparato || fig.aparato || []).some(esTela);
  if (fig.fotogramas.every(f => rodea(f) || f.maniqui?.aparato?.some(esTela))) {
    const leyenda = document.createElement('p');
    leyenda.className = 'dib-leyenda' + (fig.fotogramas.every(rodea) ? '' : ' solo-maniqui');
    leyenda.innerHTML = `<span class="punto tela"></span>${arriba} <span class="punto cola"></span>Cola`;
    wrap.append(leyenda);
  }

  let actual = N - 1, frame = null, espera = null;
  const sueloDe = i => fig.fotogramas[i].suelo ?? !!fig.suelo;
  // Prueba 3D (dibujo3d.js): el mismo estado se pinta en un canvas.
  // Con `maniqui`, la figura se ve de tres maneras (plano, 3D y el maniquí de maniqui.js).
  const maniqui = fig.maniqui ? paraManiqui(fig) : null;
  let conManiqui = false;
  let en3D = false, lienzo3D = null, cerca3D = null, ultimo = [N - 1, N - 1, 1];
  const pintar = (i, j, k) => {
    ultimo = [i, j, k];
    const estado = estadoDibujo(conManiqui ? maniqui : fig, i, j, k), suelo = sueloDe(k < .5 ? i : j);
    if (en3D) lienzo3D.pintar(estado, suelo, texto(j).aria);
    else lienzo.innerHTML = svgDibujo(suelo, estado, texto(j).aria);
    if (!cerca) return;
    const aria = `${texto(j).aria}, la envoltura de cerca`;
    if (en3D) cerca3D.pintar(estado, suelo, aria);
    else cerca.innerHTML = svgDibujo(suelo, estado, aria, true);
  };
  if (typeof Dibujo3D !== 'undefined') {
    const lienzos = {};                       // los de cada muñeco, que se crean al usarlos
    const poner = (dibujo, animar) => {
      const venia3D = en3D;
      en3D = dibujo !== 'plano';
      conManiqui = dibujo === 'maniqui';
      wrap.classList.toggle('en-3d', en3D);
      wrap.classList.toggle('con-maniqui', conManiqui);
      if (en3D) {
        const opciones = { maniqui: conManiqui ? maniqui : null };
        const l = lienzos[dibujo] ||= { entero: Dibujo3D.crear(opciones), cerca: cerca && Dibujo3D.crear({ ...opciones, cerca: true }) };
        lienzo3D = l.entero;
        lienzo.replaceChildren(lienzo3D.el);
        if (cerca) {
          cerca3D = l.cerca;
          cerca.replaceChildren(cerca3D.el);
        }
      }
      pintar(...ultimo);
      if (en3D && animar && !venia3D) lienzo3D.entrar();
    };
    if (maniqui) {
      const modos = document.createElement('div');
      modos.className = 'dib-modos';
      modos.setAttribute('role', 'group');
      modos.setAttribute('aria-label', 'Tipo de dibujo');
      const elegir = (dibujo, animar) => {
        poner(dibujo, animar);
        for (const b of modos.children) b.setAttribute('aria-pressed', b.dataset.dibujo === dibujo);
      };
      for (const [dibujo, nombre] of [['plano', '2D'], ['clasico', '3D'], ['maniqui', 'Maniquí']]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.dibujo = dibujo;
        b.textContent = nombre;
        b.addEventListener('click', () => { elegir(dibujo, true); Dibujo3D.recordarDibujo(dibujo); });
        modos.append(b);
      }
      wrap.prepend(modos);
      elegir(Dibujo3D.dibujo(), false);
    } else {
      const modo = document.createElement('button');
      modo.type = 'button';
      modo.className = 'dib-btn dib-modo';
      const alternar = (activo, animar) => {
        poner(activo ? 'clasico' : 'plano', animar);
        modo.textContent = activo ? '2D' : '3D';
        modo.setAttribute('aria-label', activo ? 'Ver el dibujo plano' : 'Ver en 3D');
      };
      modo.addEventListener('click', () => { alternar(!en3D, true); Dibujo3D.recordar(en3D); });
      wrap.append(modo);
      alternar(Dibujo3D.activo(), false);
    }
  }
  const marcar = i => {
    etiqueta.textContent = texto(i).corto;
    prev.disabled = i === 0;
    next.disabled = i === N - 1;
    alMarcar(i);
  };
  const ir = (j, suave = true) => new Promise(fin => {
    cancelAnimationFrame(frame);
    const desde = actual;
    actual = j;
    marcar(j);
    if (!suave || movimientoReducido() || desde === j) { pintar(j, j, 1); fin(); return; }
    // Una vuelta entera de la rueda Cyr necesita más tiempo que un paso normal.
    const giroRueda = Math.min(900, 2.5 * Math.abs(giroEntre(fig, desde, j, 'gira')));
    const t0 = performance.now(), dur = ((reproduccion.lento ? 1900 : 650) + giroRueda * (reproduccion.lento ? 2 : 1)) * (conManiqui ? 1.7 : 1);
    const tick = ahora => {
      const k = Math.min(1, (ahora - t0) / dur);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      pintar(desde, j, e);
      if (k < 1 && visible()) frame = requestAnimationFrame(tick); else fin();
    };
    frame = requestAnimationFrame(tick);
  });
  const parar = () => {
    clearTimeout(espera);
    espera = null;
    play.replaceChildren(icono('reproducir'));
    play.setAttribute('aria-label', 'Reproducir el movimiento');
  };
  const esperar = (fn, ms) => { espera = setTimeout(fn, reproduccion.lento ? ms * 1.6 : ms); };
  const reproducir = () => {
    callarPasos();
    parar();
    play.replaceChildren(icono('pausa'));
    play.setAttribute('aria-label', 'Pausar');
    ir(0, false);
    let i = 0;
    const siguiente = () => {
      if (!visible()) return parar();
      if (i >= N - 1) {                       // solo en bucle: otra vez desde el principio
        i = 0;
        ir(0, false);
        return esperar(siguiente, pausa);
      }
      i++;
      ir(i).then(() => {
        if (espera === null) return;          // se paró a mitad
        if (i < N - 1) esperar(siguiente, pausa);
        else if (reproduccion.bucle && N > 1) esperar(siguiente, pausa * 1.6);
        else parar();
      });
    };
    esperar(siguiente, pausa);
  };

  // Los dos ajustes valen para todos los dibujos. Al poner uno con el dibujo
  // quieto, se reproduce, que es lo que quieres ver.
  const alternar = (clave, ico, nombre, aria) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.append(icono(ico), nombre);
    b.setAttribute('aria-label', aria);
    b.setAttribute('aria-pressed', String(reproduccion[clave]));
    b.addEventListener('click', () => {
      reproduccion[clave] = !reproduccion[clave];
      guardarReproduccion();
      b.setAttribute('aria-pressed', String(reproduccion[clave]));
      if (reproduccion[clave] && espera === null && !leyendo) reproducir();
    });
    return b;
  };
  opciones.append(alternar('bucle', 'bucle', 'En bucle', 'Repetir en bucle'), alternar('lento', 'lento', 'Lento', 'A cámara lenta'));

  // Leer los pasos: el dibujo va a cada paso, la voz lo dice y, al acabar, deja
  // un rato para hacerlo antes del siguiente (más, si está en lento). Mantiene
  // la pantalla encendida. Usa la voz de las rutinas (rutinas.js).
  let leyendo = false, turno = 0, descanso = null, leer = null;
  const pintarLeer = () => {
    leer.replaceChildren(icono(leyendo ? 'pausa' : 'voz'), leyendo ? 'Parar' : 'Leer');
    leer.setAttribute('aria-label', leyendo ? 'Dejar de leer' : 'Leer los pasos en voz alta');
    leer.classList.toggle('activo', leyendo);
  };
  const callarPasos = () => {
    if (!leyendo) return;
    leyendo = false;
    lectura = null;
    turno++;
    clearTimeout(descanso);
    callar();
    if (!palmadas.boton) soltarPantalla();
    pintarLeer();
  };
  // Lo primero que se dice tiene que ir dentro del toque (si no, Safari no habla).
  const leerDesde = i => {
    const mio = ++turno;
    clearTimeout(descanso);
    ir(i, i > 0 || actual < N - 1);           // del último al primero, de golpe
    decirYSeguir(voz(i), { lento: reproduccion.lento }).then(() => {
      if (mio !== turno) return;
      if (!visible()) return callarPasos();
      const ultimo = i >= N - 1;
      if (ultimo && !reproduccion.bucle) return callarPasos();
      descanso = setTimeout(() => {
        if (mio === turno) visible() ? leerDesde(ultimo ? 0 : i + 1) : callarPasos();
      }, (ultimo ? 2500 : 1200) * (reproduccion.lento ? 2.5 : 1));
    });
  };
  if (voz && typeof decirYSeguir === 'function' && hayVoz) {
    leer = document.createElement('button');
    leer.type = 'button';
    leer.className = 'chip dib-leer';
    leer.addEventListener('click', () => {
      if (leyendo) return callarPasos();
      pararLectura();
      pararPalmadas();
      parar();
      prepararSonido();
      mantenerPantalla();
      leyendo = true;
      lectura = { callar: callarPasos };
      pintarLeer();
      leerDesde(actual >= N - 1 ? 0 : actual);
    });
    pintarLeer();
    opciones.append(leer);
  }

  // A mano: si se está leyendo, sigue leyendo desde el paso al que vas.
  const saltar = (j, suave) => {
    parar();
    if (leyendo) leerDesde(j); else return ir(j, suave);
  };
  prev.addEventListener('click', () => saltar(Math.max(0, actual - 1)));
  next.addEventListener('click', () => saltar(Math.min(N - 1, actual + 1)));
  play.addEventListener('click', () => (espera !== null ? parar() : reproducir()));

  return { wrap, reproducir, ir: saltar };
}

// Monta el dibujo de la ficha y lo sincroniza con la lista de pasos.
function montarDibujo(t, fig, olPasos) {
  const N = fig.fotogramas.length;
  olPasos.classList.add('con-dibujo');
  const r = crearReproductor(fig, {
    texto: i => ({ corto: `Paso ${i + 1} de ${N}`, aria: `${t.nombre}: paso ${i + 1} de ${N}` }),
    alMarcar: i => [...olPasos.children].forEach((li, n) => li.classList.toggle('actual', n === i)),
    // isConnected: al ir a otra ficha y volver se monta otro dibujo, y este ya no cuenta.
    visible: () => r.wrap.isConnected && els.sheet.open && els.sheet.dataset.id === t.id,
    voz: i => `Paso ${i + 1}. ${t.pasos[i]}`,
    ...(t.aparato === 'cuerda' && { arriba: 'Cuerda de arriba' })
  });
  [...olPasos.children].forEach((li, n) => {
    if (n < N) li.addEventListener('click', () => r.ir(n));
  });
  r.ir(N - 1, false);
  if (!movimientoReducido()) requestAnimationFrame(r.reproducir);
  return r.wrap;
}

// `video` puede ser un archivo del propio sitio (p. ej. 'videos/tel-invertida.mp4'),
// que se reproduce dentro de la ficha, o un enlace externo (https://…), que se abre fuera.
// Cualquier otra cosa (http://, javascript:, //otro-sitio…) se descarta.
const tipoVideo = v => {
  if (typeof v !== 'string' || !v.trim()) return null;
  if (/^https:\/\/[^\s/]/i.test(v)) return 'externo';
  if (/^[a-z][a-z0-9+.-]*:|^[\/\\]{2}/i.test(v.trim())) return null;
  return 'local';
};

function bloqueVideo(t) {
  const wrap = document.createElement('div');
  wrap.className = 'media';
  if (tipoVideo(t.video) === 'externo') {
    const a = document.createElement('a');
    a.className = 'btn';
    a.href = t.video;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(icono('reproducir'), 'Ver vídeo');
    const note = document.createElement('p');
    note.className = 'media-note';
    note.textContent = 'Se abre fuera de la app y necesita conexión.';
    wrap.append(a, note);
  } else {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.type = 'button';
    btn.append(icono('reproducir'), 'Ver vídeo');
    btn.addEventListener('click', () => {
      const v = document.createElement('video');
      v.src = t.video;
      v.controls = true;
      v.playsInline = true;
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.setAttribute('aria-label', `Vídeo: ${t.nombre}`);
      v.addEventListener('error', () => {
        const p = document.createElement('p');
        p.className = 'media-note';
        p.textContent = 'No se ha podido cargar el vídeo. Puede que necesites conexión.';
        wrap.replaceChildren(p);
      });
      wrap.replaceChildren(v);
    });
    wrap.append(btn);
  }
  return wrap;
}

// «EN French climb»: la etiqueta del idioma pegada al nombre, que va con su
// `lang` para que el lector de pantalla lo pronuncie bien.
function enIdioma(codigo, idioma, lang, texto) {
  const etiqueta = document.createElement('abbr');
  etiqueta.className = 'idioma';
  etiqueta.title = idioma;
  etiqueta.textContent = codigo;
  const nombre = document.createElement('span');
  nombre.lang = lang;
  nombre.textContent = texto;
  const s = document.createElement('span');
  s.append(etiqueta, ' ', nombre);
  return s;
}

// `enteras`: las listas de figuras que salen ya abiertas (al volver atrás).
function openSheet(t, enteras = []) {
  pararLectura();
  if (!els.sheet.open) anteriores.length = 0;
  els.sheet.dataset.id = t.id;
  const b = els.sheetBody;
  b.replaceChildren();
  b.style.setProperty('--ap', `var(--${t.aparato})`);

  const top = document.createElement('div');
  top.className = 'sheet-top';
  const grab = document.createElement('div');
  grab.className = 'grabber';
  const h2 = document.createElement('h2');
  h2.textContent = t.nombre;
  const titulo = document.createElement('div');
  titulo.className = 'titulo-hoja';
  titulo.append(h2, botonCompartir(`Compartir ${t.nombre}`, () => paraCompartirFigura(t)));
  const alias = document.createElement('div');
  alias.className = 'alias';
  alias.append(enIdioma('EN', 'Inglés', 'en', t.alias));
  if (t.italiano) alias.append(' · ', enIdioma('IT', 'Italiano', 'it', t.italiano));
  top.append(grab);
  if (anteriores.length) {
    const antes = anteriores[anteriores.length - 1].t.nombre;
    const volver = document.createElement('button');
    volver.type = 'button';
    volver.className = 'volver';
    const nombre = document.createElement('span');
    nombre.textContent = antes;
    volver.append(icono('anterior'), nombre);
    volver.setAttribute('aria-label', `Volver a ${antes}`);
    volver.addEventListener('click', volverFicha);
    top.append(volver);
  }
  top.append(titulo, alias);
  if (t.otros && t.otros.length) {
    const otros = document.createElement('div');
    otros.className = 'otros';
    otros.textContent = `También: ${t.otros.join(' · ')}`;
    top.append(otros);
  }

  const tags = document.createElement('div');
  tags.className = 'tags';
  const t1 = document.createElement('span');
  t1.className = 'tag ap';
  t1.textContent = APARATOS[t.aparato].nombre;
  const t2 = document.createElement('span');
  t2.className = 'tag';
  t2.textContent = NIVELES[t.nivel];
  tags.append(t1, t2);
  if (t.dinamico) {
    const t3 = document.createElement('span');
    t3.className = 'tag';
    t3.textContent = 'Dinámico';
    tags.append(t3);
  }

  b.append(top, tags);
  const [hPasos, olPasos] = section('Cómo se ejecuta', t.pasos, true);
  if (typeof DIBUJOS !== 'undefined' && DIBUJOS[t.id]) b.append(montarDibujo(t, DIBUJOS[t.id], olPasos));
  if (tipoVideo(t.video)) b.append(bloqueVideo(t));
  b.append(hPasos, olPasos, ...bloqueCuaderno(t));
  const [hAntes, ulAntes] = section('Antes de intentarlo', [], false);
  for (const r of t.requisitos) {
    const li = document.createElement('li');
    li.append(...conEnlaces(r));
    ulAntes.append(li);
  }
  b.append(hAntes, ulAntes);
  const otras = fs => fs.filter(f => f && f !== t);
  b.append(...listaEnlazada('De dónde vienes', 'desde', t, otras((t.desde || []).map(id => porId[id])), enteras.includes('desde')));
  if (t.progresion) {
    // Los pasos para aprenderla, como escalones: cada uno tiene que salir
    // siempre antes de subir al siguiente, y si un día no sale, se vuelve al
    // anterior.
    const [h, ol] = section('Cómo aprenderla', t.progresion, true);
    const nota = document.createElement('p');
    nota.className = 'progresion-nota';
    nota.textContent = 'Pasa al siguiente escalón cuando el anterior te salga siempre. Si un día no sale, vuelve al anterior.';
    b.append(h, nota, ol);
  }
  if (t.errores) b.append(...section('Errores comunes', t.errores, false));

  if (t.seguridad) {
    const s = document.createElement('div');
    s.className = 'safety';
    const strong = document.createElement('strong');
    strong.textContent = 'Seguridad';
    s.append(strong, document.createTextNode(t.seguridad));
    b.append(s);
  }
  b.append(...listaEnlazada('Qué viene después', 'salidas', t, otras(salidas[t.id] || []), enteras.includes('salidas')));

  const actions = document.createElement('div');
  actions.className = 'sheet-actions';
  const close = document.createElement('button');
  close.className = 'btn';
  close.type = 'button';
  close.textContent = 'Cerrar';
  close.addEventListener('click', () => els.sheet.close());
  actions.append(close);
  b.append(actions);

  if (!els.sheet.open) els.sheet.showModal();
  ajustarNota(b.querySelector('.nota'));
  els.sheet.scrollTop = 0;
  h2.tabIndex = -1;
  h2.focus({ preventScroll: true });
}

/* ---------- Combos ---------- */

const porId = Object.fromEntries(TRUCOS.map(t => [t.id, t]));
const salidas = {};
for (const t of TRUCOS) for (const d of t.desde || []) (salidas[d] ||= []).push(t);

const TIPOS = { mezcla: 'Mezcla', estaticos: 'Solo estáticos', dinamico: 'Con dinámico' };
const ANIMACION = [[false, 'Da igual'], [true, 'En todos los pasos', 'reproducir']];
const combo = { aparato: 'telas', nivelMax: 2, largo: 4, tipo: 'mezcla', animadas: false, reto: true, ultimo: null };
const cEls = {
  aparato: document.getElementById('c-aparato'),
  nivel: document.getElementById('c-nivel'),
  largo: document.getElementById('c-largo'),
  tipo: document.getElementById('c-tipo'),
  anim: document.getElementById('c-anim'),
  reto: document.getElementById('c-reto'),
  resumen: document.getElementById('c-resumen'),
  ajustar: document.getElementById('c-ajustar'),
  ajustes: document.getElementById('ajustes'),
  result: document.getElementById('c-result'),
  vistas: document.getElementById('c-vistas'),
  vistaGenerar: document.getElementById('c-vista-generar'),
  vistaGuardados: document.getElementById('c-vista-guardados'),
  guardar: document.getElementById('c-guardar'),
  compartir: document.getElementById('c-compartir'),
  pegar: document.getElementById('c-pegar'),
  cuenta: document.getElementById('c-cuenta'),
  lista: document.getElementById('c-lista'),
  hoja: document.getElementById('hoja-combo'),
  hojaBody: document.getElementById('hoja-combo-body')
};
const azar = arr => arr[Math.floor(Math.random() * arr.length)];

// Un intento: empieza en una figura de inicio y va encadenando figuras que salen
// de la posición actual. Si no hay salida, deshace hasta la posición anterior
// ("vuelve a …") y sigue desde ahí. Las caídas solo pueden ir al final.
// Con `animadas`, solo entran figuras con dibujo; las vueltas son a figuras ya
// hechas, así que todos los pasos del combo quedan con animación.
function intentoCombo({ aparato, nivelMax, largo, tipo, animadas }) {
  const vale = t => t.aparato === aparato && t.nivel <= nivelMax && !(tipo === 'estaticos' && t.dinamico)
    && (!animadas || tieneAnimacion(t));
  const inicios = TRUCOS.filter(t => vale(t) && (t.inicio || !(t.desde && t.desde.length)));
  if (!inicios.length) return [];
  const primero = azar(inicios);
  const pasos = [{ tipo: 'figura', t: primero }];
  const pila = [primero];
  const usadas = new Set([primero.id]);
  let n = 1;
  while (n < largo && pila.length) {
    const actual = pila[pila.length - 1];
    const ultimoHueco = n === largo - 1;
    // Las figuras `final` solo cierran el combo: en el último hueco o, si desde
    // aquí no hay otra salida, antes de tiempo (el combo sale más corto, pero
    // generarCombo se queda con el más largo que encuentre).
    const salen = (salidas[actual.id] || []).filter(t => vale(t) && !usadas.has(t.id));
    const siguen = salen.filter(t => !t.final);
    const opciones = ultimoHueco || !siguen.length ? salen : siguen;
    if (opciones.length) {
      const sig = azar(opciones);
      pasos.push({ tipo: 'figura', t: sig });
      usadas.add(sig.id);
      pila.push(sig);
      n++;
      if (sig.final) break;
    } else {
      pila.pop();
      if (!pila.length) break;
      const base = pila[pila.length - 1];
      if (pasos[pasos.length - 1].tipo === 'vuelta') pasos.pop();
      pasos.push({ tipo: 'vuelta', t: base });
    }
  }
  while (pasos.length && pasos[pasos.length - 1].tipo === 'vuelta') pasos.pop();
  return pasos;
}

const figurasDe = pasos => pasos.filter(p => p.tipo === 'figura').length;
const firma = pasos => pasos.map(p => p.tipo[0] + p.t.id).join('|');

const conDinamico = pasos => pasos.some(p => p.tipo === 'figura' && p.t.dinamico);
// Con "Con dinámico", un combo que incluye alguno gana siempre a uno que no.
const puntos = pasos => figurasDe(pasos) + (combo.tipo === 'dinamico' && conDinamico(pasos) ? 100 : 0);

function generarCombo() {
  let mejor = [];
  for (let i = 0; i < 120; i++) {
    const p = intentoCombo(combo);
    const distinto = !combo.ultimo || firma(p) !== combo.ultimo;
    if (puntos(p) > puntos(mejor) || (puntos(p) === puntos(mejor) && distinto && Math.random() < .5)) mejor = p;
    const completo = figurasDe(mejor) >= combo.largo && (combo.tipo !== 'dinamico' || conDinamico(mejor));
    if (completo && distinto) break;
  }
  combo.ultimo = firma(mejor);
  return mejor;
}

// ¿Cambiando algún ajuste saldría un combo que cumpla `ok`? Sirve para sugerir
// solo los cambios que de verdad ayudan.
function ayudaria(cambios, ok) {
  const o = { ...combo, ...cambios };
  for (let i = 0; i < 120; i++) if (ok(intentoCombo(o))) return true;
  return false;
}

/* ---------- Combo animado ---------- */

// Orientación del tronco (de la cadera al cuello), en grados.
const anguloTronco = f => Math.atan2(f.cuello[1] - f.cadera[1], f.cuello[0] - f.cadera[0]) * 180 / Math.PI;

// Al empalmar dos figuras, si el cuerpo cambia mucho de orientación (p. ej. al
// volver del banco a la llave de cadera) la transición gira en vez de
// aplastarse. Las extremidades se emparejan del modo que menos deforma. Con
// `bulto` (el maniquí), cambiarlas de lado solo vale de frente: de perfil, una
// está delante y la otra detrás, y se vería el salto.
function empalme(a, b, bulto = false) {
  let giro = anguloTronco(b) - anguloTronco(a);
  giro = ((giro + 180) % 360 + 360) % 360 - 180;
  if (giro === -180) giro = 180;
  giro = Math.round(giro);
  if (Math.abs(giro) < 45) return null;
  const cA = centroPose(a), cB = centroPose(b);
  const coste = espejo => ['hombro', 'codo', 'mano', 'rodilla', 'pie'].reduce((suma, parte) => {
    for (const lado of ['I', 'D']) {
      const ja = parte + lado, jb = parte + (espejo ? (lado === 'I' ? 'D' : 'I') : lado);
      if (!a[ja] || !b[jb]) continue;
      const q = rotarPunto(b[jb], cB, -giro);
      suma += (a[ja][0] - (q[0] - cB[0] + cA[0])) ** 2 + (a[ja][1] - (q[1] - cB[1] + cA[1])) ** 2;
    }
    return suma;
  }, 0);
  const deFrente = f => distancia(f.hombroI || f.cuello, f.hombroD || f.cuello) > 6;
  return { giro, espejo: (!bulto || (deFrente(a) && deFrente(b))) && coste(true) < coste(false) };
}

// Une los fotogramas de todas las figuras del combo en un solo dibujo. Cada
// fotograma se lleva su aparato. Si después viene otra figura, la
// figura se queda en su `posicion` (por defecto, el último fotograma), y las
// vueltas ("vuelve a …") van a la `posicion` de esa figura.
function dibujoCombo(pasos) {
  const fotogramas = [], info = [];
  const posicion = fig => fig.posicion ?? fig.fotogramas.length - 1;
  let numFig = 0, giroRueda = 0, caras = 0, girado = 0;
  pasos.forEach((paso, n) => {
    const fig = DIBUJOS[paso.t.id];
    if (paso.tipo === 'figura') numFig++;
    const hasta = n < pasos.length - 1 ? posicion(fig) : fig.fotogramas.length - 1;
    const indices = paso.tipo === 'figura' ? fig.fotogramas.slice(0, hasta + 1).map((_, i) => i) : [posicion(fig)];
    indices.forEach((i, m) => {
      const { giro, giroPortor, centroGiro, gira, rodar, avance, ...f } = fig.fotogramas[i];
      // Solo la primera figura puede empezar desde el suelo; las demás van en el
      // aire. Las de suelo (`deSuelo`: acroyoga, portes, banquina, acrobacias, verticales y rueda Cyr) lo llevan siempre.
      const deSuelo = !!APARATOS[paso.t.aparato].deSuelo;
      const fr = { ...f, aparato: f.aparato || fig.aparato || [], suelo: deSuelo || (n === 0 && !!(f.suelo ?? fig.suelo)) };
      if (fig.miraAlOtroLado) fr.miraAlOtroLado = true;
      // Hay dibujos sin hombros; al empalmarlos con otros que atan el aparato al
      // hombro, cuentan como si estuvieran en el cuello.
      fr.hombroI ||= fr.cuello;
      fr.hombroD ||= fr.cuello;
      if (m > 0) {
        if (giro) fr.giro = giro;
        if (giroPortor) fr.giroPortor = giroPortor;
        if (centroGiro) fr.centroGiro = centroGiro;
        if (gira) fr.gira = gira;
        if (rodar) fr.rodar = rodar;
        if (avance) fr.avance = avance;
      } else if (fotogramas.length) {
        const antes = fotogramas[fotogramas.length - 1];
        // El maniquí puede llevar otra postura (ver dibujos.js): su giro sale de ella.
        const { giro, centroGiro, vuelta, ...m } = f.maniqui || {};
        const suyo = empalme(fotogramaManiqui(antes), fotogramaManiqui({ ...fr, maniqui: m }), true);
        Object.assign(fr, empalme(antes, fr));
        fr.maniqui = { ...m, giro: suyo?.giro, espejo: suyo?.espejo };
      }
      // La rueda es igual por las dos caras: al empalmar, si una figura la deja
      // girada media vuelta, la siguiente sigue desde ahí en vez de deshacerla.
      const rueda = fr.aparato.find(p => p[0] === 'rueda');
      if (rueda) {
        // Y el giro entero se completa, para verla como en su ficha.
        if (m === 0) {
          caras = 180 * Math.round((giroRueda - rueda[2][0]) / 180);
          fr.gira = ((((gira || 0) - girado) % 360) + 360) % 360;
        }
        girado += fr.gira || 0;
        giroRueda = rueda[2][0] + caras;
        if (caras) fr.aparato = fr.aparato.map(p => p === rueda ? ['rueda', p[1], [giroRueda, p[2][1]]] : p);
      }
      fotogramas.push(fr);
      info.push({ n, paso, i, total: fig.fotogramas.length, numFig });
    });
  });
  // Si alguna figura necesita un lienzo más alto, el combo entero lo usa.
  const alto = Math.max(240, ...pasos.map(p => DIBUJOS[p.t.id].alto || 240));
  return { fig: { fotogramas, alto, maniqui: true }, info };
}

// Reproductor del combo entero, sincronizado con la lista del combo. Se para
// cuando `visible()` devuelve false.
function montarCombo(pasos, ol, aparato, visible) {
  const { fig, info } = dibujoCombo(pasos);
  const nFig = figurasDe(pasos);
  const texto = document.createElement('p');
  texto.className = 'dib-texto';
  const r = crearReproductor(fig, {
    texto: j => {
      const { paso, i, total, numFig } = info[j];
      return paso.tipo === 'figura'
        ? { corto: `Figura ${numFig} de ${nFig}`, aria: `Combo: ${paso.t.nombre}, paso ${i + 1} de ${total}` }
        : { corto: 'Vuelta', aria: `Combo: vuelve a ${paso.t.nombre.toLowerCase()}` };
    },
    alMarcar: j => {
      const { n, paso, i } = info[j];
      [...ol.children].forEach((li, m) => li.classList.toggle('actual', m === n));
      if (paso.tipo === 'figura') texto.textContent = `${paso.t.nombre} · ${i + 1}. ${paso.t.pasos[i]}`;
      else texto.replaceChildren(icono('vuelta'), `Vuelve a ${paso.t.nombre.toLowerCase()}`);
    },
    visible: () => r.wrap.isConnected && visible(),
    pausa: 700,
    ...(aparato === 'cuerda' && { arriba: 'Cuerda de arriba' })
  });
  r.wrap.classList.add('dibujo-combo');
  r.wrap.style.setProperty('--ap', `var(--${aparato})`);
  r.wrap.append(texto);
  r.ir(0, false);
  if (!movimientoReducido()) requestAnimationFrame(r.reproducir);
  return r.wrap;
}

// Los ajustes están en una hoja aparte: al tocarlos solo cambia el resumen, y
// el combo nuevo se genera al cerrar la hoja (si algo ha cambiado).
function buildComboControls() {
  const cambia = (k, v) => () => { combo[k] = v; combo.ultimo = null; pintarChips(); pintarResumen(); };
  cEls.aparato.append(...Object.entries(APARATOS).map(([k, ap]) =>
    chip(ap.nombre, () => combo.aparato === k, cambia('aparato', k))));
  cEls.nivel.append(...[1, 2, 3].map(n =>
    chip(NIVELES[n], () => combo.nivelMax === n, cambia('nivelMax', n))));
  cEls.largo.append(...[3, 4, 5].map(n =>
    chip(String(n), () => combo.largo === n, cambia('largo', n))));
  cEls.tipo.append(...Object.entries(TIPOS).map(([k, label]) =>
    chip(label, () => combo.tipo === k, cambia('tipo', k))));
  cEls.anim.append(...ANIMACION.map(([v, label, ico]) =>
    chip(label, () => combo.animadas === v, cambia('animadas', v), { ico })));
  // Poner o quitar el reto no cambia el combo: no hace falta generar otro.
  cEls.reto.append(...[[true, 'Con reto'], [false, 'Sin reto']].map(([v, label]) =>
    chip(label, () => combo.reto === v, () => { combo.reto = v; pintarChips(); })));

  cEls.ajustar.prepend(icono('filtros'));
  let antes = null, retoAntes = null;
  const clave = () => JSON.stringify([combo.aparato, combo.nivelMax, combo.largo, combo.tipo, combo.animadas]);
  cEls.ajustar.addEventListener('click', () => { antes = clave(); retoAntes = combo.reto; cEls.ajustes.showModal(); });
  document.getElementById('ajustes-listo').addEventListener('click', () => cEls.ajustes.close());
  cEls.ajustes.addEventListener('click', e => { if (e.target === cEls.ajustes) cEls.ajustes.close(); });
  cEls.ajustes.addEventListener('close', () => {
    if (clave() !== antes) mostrarCombo();
    else if (combo.reto !== retoAntes) ponerReto();
  });
}

// «Hasta Intermedio · 4 figuras · Mezcla». El aparato ya sale arriba, en el
// título; con TODOS se elige en los ajustes y va al principio.
function pintarResumen() {
  const b = txt => { const e = document.createElement('b'); e.textContent = txt; return e; };
  cEls.aparato.parentElement.hidden = !!state.aparato;
  const partes = [...(state.aparato ? ['Hasta '] : [b(APARATOS[combo.aparato].nombre), ' · hasta ']), b(NIVELES[combo.nivelMax]),
    ' · ', b(String(combo.largo)), ' figuras · ', b(TIPOS[combo.tipo])];
  if (combo.animadas) partes.push(' · ', b('con animación'));
  cEls.resumen.replaceChildren(...partes);
}

const comboAnimado = pasos => pasos.every(p => p.t && tieneAnimacion(p.t));

// La lista del combo y, si todas sus figuras tienen dibujo, encima el combo
// animado de seguido. Un paso sin figura (`t` nulo) es de un combo guardado
// cuyo `id` ya no está en tricks.js: sale como un paso sin ficha.
function pintarCombo(pasos, aparato, visible) {
  const ol = document.createElement('ol');
  ol.className = 'combo';
  for (const paso of pasos) {
    if (paso.tipo === 'figura' && paso.t) {
      ol.append(card(paso.t));
      continue;
    }
    const li = document.createElement('li');
    li.className = 'vuelta';
    if (paso.tipo === 'figura') li.textContent = 'Una figura que ya no está en la app';
    else li.append(icono('vuelta'), `vuelve a ${paso.t ? paso.t.nombre.toLowerCase() : 'una figura que ya no está en la app'}`);
    ol.append(li);
  }
  const animado = comboAnimado(pasos);
  return { animado, nodos: animado ? [montarCombo(pasos, ol, aparato, visible), ol] : [ol] };
}

function bloqueSeguridad(pasos) {
  const riesgo = pasos.filter(p => p.tipo === 'figura' && p.t && (p.t.seguridad || p.t.nivel === 3)).map(p => p.t);
  const s = document.createElement('div');
  s.className = 'safety';
  const strong = document.createElement('strong');
  strong.textContent = 'Seguridad';
  s.append(strong);
  for (const t of riesgo) {
    const line = document.createElement('div');
    line.style.marginBottom = '6px';
    const b = document.createElement('b');
    b.textContent = t.nombre + ': ';
    line.append(b, document.createTextNode(t.seguridad || 'Figura avanzada: trabájala con supervisión.'));
    s.append(line);
  }
  const conFigura = pasos.find(p => p.t);
  const ap = (conFigura && APARATOS[conFigura.t.aparato]) || {};
  s.append(document.createTextNode(ap.consejoCombo || 'Encadena cada transición a baja altura antes de subir, y prueba el combo con tu profe.'));
  return s;
}

/* ---------- Retos creativos ---------- */

// Juegos para crear del manual de la FEDEC (la federación europea de escuelas
// de circo): cada combo de «Generar» trae uno, que se puede cambiar por otro.
// Los de `palmadas` piden a alguien que dé una palmada para parar y otra para
// seguir; si entrenas sin nadie, la app hace de profe (ver más abajo). `sigue(n)`
// es lo que pide la palmada n de seguir. No salen en los aparatos de suelo:
// parar en seco en mitad de un mortal o de un portor no es buena idea.
// `aparatos`: solo en esos.
const PARTES_GUIA = ['la cabeza', 'el pecho', 'la cadera', 'un codo', 'una rodilla', 'los pies', 'una mano'];
const RETOS = [
  { titulo: 'Para y cambia de ritmo', palmadas: true,
    texto: 'Haz el combo y, con cada palmada, para en seco donde estés. Con la siguiente, sigue a un ritmo muy distinto: si ibas despacio, rápido, y al revés.',
    sigue: n => n % 2 ? 'muy despacio' : 'rápido' },
  { titulo: 'Para y cambia de dirección', palmadas: true,
    texto: 'Con cada palmada, para donde estés. Con la siguiente, sigue hacia otro lado: si subías, baja; si girabas hacia un lado, gira hacia el otro. Si te atreves, cambia también el ritmo.',
    sigue: () => 'hacia otro lado' },
  { titulo: 'Que guíe otra parte del cuerpo', palmadas: true,
    texto: 'Con cada palmada, para donde estés. Con la siguiente, sigue en la misma dirección, como si no hubieras parado, pero que el movimiento lo lleve otra parte del cuerpo: la cabeza, el pecho, un codo, una rodilla…',
    sigue: () => `que guíe ${azar(PARTES_GUIA)}` },
  { titulo: 'Enlaces libres',
    texto: 'Las figuras del combo son obligatorias y van en este orden, pero cómo pasas de una a otra lo decides tú: sube, baja, gira, haz una pausa… Si entrenáis en grupo, haced todas el mismo combo y mirad los enlaces de cada una.' },
  { titulo: 'El mismo combo, otra música',
    texto: 'Haz el combo con tres músicas muy distintas: una lenta, una rápida y una que no pegue nada. Deja que cada una cambie cómo lo haces: el ritmo, las pausas, la intención.' },
  { titulo: 'En bucle, con desfase',
    texto: 'Repite el combo varias veces seguidas, como una frase musical en bucle, y en cada vuelta cambia dónde paras y cuánto: una pausa larga aquí, ninguna allá. En grupo, empezad el mismo bucle unos segundos después de la anterior, en canon.',
    aviso: () => 'Repetir cansa: en cuanto se te empiece a ir la técnica, para.' },
  { titulo: 'Arriba, en medio y abajo',
    texto: 'Reparte el combo en tres alturas: lo más arriba que llegas, a media altura y lo más cerca del suelo. Decide en qué altura va cada figura y cómo subes o bajas de una a otra, sin quedarte siempre en la misma.' },
  { titulo: 'Con otra calidad',
    texto: 'Haz el combo varias veces, cada una con una calidad distinta: suspendida (como si flotaras arriba), con impulso, con ataque (seco y rápido), con rebote, ligera o pesada. Usa la respiración para marcar cada una.' },
  { titulo: 'Tocar, rodar, deslizar', aparatos: ['telas', 'cuerda', 'trapecio', 'aro', 'straps', 'acrobacias', 'verticales', 'cyr'],
    texto: 'En los enlaces, que no solo trabajen las manos y los pies: busca que otras partes del cuerpo (la espalda, la cadera, la cabeza, los brazos) toquen, rueden o se deslicen por el aparato o por el suelo.' },
  { titulo: 'Relevo', aparatos: ['telas', 'cuerda'],
    texto: 'En pareja: una hace el combo arriba y la otra sube a relevarla. El relevo es un diálogo entre las dos: os tocáis, os apoyáis, os pasáis el peso… En grupo, cada una releva a la anterior.',
    aviso: ap => `Solo si el anclaje y la ${ap === 'telas' ? 'tela' : 'cuerda'} aguantan a dos personas a la vez: pregúntaselo a tu profe.` }
];
const AVISO_PALMADAS = '¿Entrenas sin nadie? La app da las palmadas: dice «¡Para!» y «¡Sigue!» cuando menos te lo esperas. Si una te pilla en mitad de una caída o de un dinámico, termínalo y para después.';

const retosPara = ap => RETOS.filter(r => (!r.palmadas || !APARATOS[ap].deSuelo) && (!r.aparatos || r.aparatos.includes(ap)));
let retoActual = null;
function elegirReto(ap) {
  const posibles = retosPara(ap);
  const otros = posibles.filter(r => r !== retoActual);
  retoActual = azar(otros.length ? otros : posibles);
}

function bloqueReto(ap) {
  const r = retoActual;
  const s = document.createElement('section');
  s.className = 'reto';
  s.style.setProperty('--ap', `var(--${ap})`);
  const h = document.createElement('h3');
  h.textContent = 'Reto creativo';
  const titulo = document.createElement('p');
  titulo.className = 'reto-titulo';
  titulo.textContent = r.titulo;
  const texto = document.createElement('p');
  texto.textContent = r.texto;
  s.append(h, titulo, texto);
  const aviso = r.palmadas ? AVISO_PALMADAS : r.aviso?.(ap);
  if (aviso) {
    const a = document.createElement('p');
    a.className = 'reto-aviso';
    a.textContent = aviso;
    s.append(a);
  }
  const acciones = document.createElement('div');
  acciones.className = 'reto-acciones';
  if (r.palmadas) {
    const estado = document.createElement('p');
    estado.className = 'reto-estado';
    estado.hidden = true;
    const boton = document.createElement('button');
    boton.className = 'btn';
    boton.type = 'button';
    pintarBotonPalmadas(boton, false);
    boton.addEventListener('click', () => palmadas.boton === boton ? pararPalmadas() : empezarPalmadas(r, boton, estado));
    s.append(estado);
    acciones.append(boton);
  }
  const otro = document.createElement('button');
  otro.className = 'btn';
  otro.type = 'button';
  otro.append(icono('barajar'), 'Otro reto');
  otro.addEventListener('click', () => {
    elegirReto(ap);
    ponerReto();
    cEls.result.querySelector('.reto .btn:last-child')?.focus();
  });
  acciones.append(otro);
  s.append(acciones);
  return s;
}

// Pone, cambia o quita el reto del combo que se está viendo.
function ponerReto() {
  pararPalmadas();
  const viejo = cEls.result.querySelector('.reto');
  if (!combo.reto || !comboActual.length) { viejo?.remove(); return; }
  if (!retoActual || !retosPara(combo.aparato).includes(retoActual)) elegirReto(combo.aparato);
  const nuevo = bloqueReto(combo.aparato);
  if (viejo) viejo.replaceWith(nuevo);
  else cEls.result.querySelector('.safety')?.before(nuevo);
}

// La app hace de profe: a ratos al azar dice «¡Para!» y, al poco, «¡Sigue…!»
// con lo que pide el reto. Usa el sonido de las rutinas (rutinas.js): la voz si
// está puesta y, siempre, unos pitidos. Mantiene la pantalla encendida y se
// para sola al salir de «Generar», al cambiar de combo o de reto, o a los 6
// minutos, por si se queda olvidada.
const palmadas = { reto: null, boton: null, estado: null, timer: null, n: 0, hasta: 0 };
const segundosEntre = (a, b) => (a + Math.random() * (b - a)) * 1000;
const SONIDO_PALMADA = {
  para: () => { tono(784, .14, 0, .26, true); tono(523, .3, .16, .26, true); },
  sigue: () => { tono(660, .12, 0, .26, true); tono(988, .3, .15, .26, true); }
};

function pintarBotonPalmadas(boton, activas) {
  boton.replaceChildren(icono(activas ? 'pausa' : 'reproducir'), activas ? 'Parar palmadas' : 'Palmadas con la app');
  boton.classList.toggle('activo', activas);
}

const palmadasVivas = () => !!palmadas.boton?.isConnected
  && !document.getElementById('view-combos').hidden && !cEls.vistaGenerar.hidden;

function empezarPalmadas(reto, boton, estado) {
  pararPalmadas();
  prepararSonido();
  Object.assign(palmadas, { reto, boton, estado, n: Math.floor(Math.random() * 2), hasta: Date.now() + 6 * 60e3 });
  pintarBotonPalmadas(boton, true);
  estado.hidden = false;
  estado.textContent = 'Empieza el combo';
  // Lo primero que se dice tiene que ir dentro del toque (si no, Safari no habla).
  SONIDO_PALMADA.sigue();
  decir('Empieza el combo.', true);
  mantenerPantalla();
  palmadas.timer = setTimeout(darPara, segundosEntre(8, 16));
}

function darPara() {
  if (!palmadasVivas()) return pararPalmadas();
  if (Date.now() > palmadas.hasta) {
    decir('Se acabaron las palmadas.');
    return pararPalmadas(false);
  }
  SONIDO_PALMADA.para();
  decir('¡Para!');
  palmadas.estado.textContent = '¡Para!';
  palmadas.timer = setTimeout(darSigue, segundosEntre(3, 6));
}

function darSigue() {
  if (!palmadasVivas()) return pararPalmadas();
  const que = palmadas.reto.sigue(palmadas.n++);
  SONIDO_PALMADA.sigue();
  decir(`¡Sigue, ${que}!`);
  palmadas.estado.textContent = `Sigue: ${que}`;
  palmadas.timer = setTimeout(darPara, segundosEntre(8, 16));
}

function pararPalmadas(callarYa = true) {
  if (!palmadas.boton) return;
  clearTimeout(palmadas.timer);
  pintarBotonPalmadas(palmadas.boton, false);
  palmadas.estado.hidden = true;
  Object.assign(palmadas, { reto: null, boton: null, estado: null, timer: null });
  if (callarYa) callar();
  soltarPantalla();
}

// La pantalla se suelta sola al salir de la app: al volver, se pide otra vez.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (palmadas.boton || lectura)) mantenerPantalla();
});

// El combo que se ve en «Generar»: es el que guarda el botón Guardar.
let comboActual = [];

function mostrarCombo() {
  pararPalmadas();
  const pasos = generarCombo();
  comboActual = pasos;
  pintarGuardar();
  const out = [];
  if (!pasos.length) {
    const p = document.createElement('p');
    p.className = 'combo-empty';
    p.textContent = combo.animadas && ayudaria({ animadas: false }, c => c.length > 0)
      ? `Todavía no hay figuras de ${nombreEnFrase(combo.aparato)} con animación con las que empezar un combo. Pon Animación en «Da igual».`
      : 'No hay figuras con estos filtros.';
    cEls.result.replaceChildren(p);
    return;
  }
  const visible = () => !document.getElementById('view-combos').hidden && !cEls.vistaGenerar.hidden
    && !els.sheet.open && !cEls.ajustes.open && !document.getElementById('ajustes-app').open;
  const { animado, nodos } = pintarCombo(pasos, combo.aparato, visible);
  out.push(...nodos);
  if (!animado) {
    const p = document.createElement('p');
    p.className = 'combo-note';
    p.textContent = 'Para ver el combo animado de seguido, en Ajustar elige «En todos los pasos» en Animación.';
    out.push(p);
  }

  const condiciones = [`Con ${nombreEnFrase(combo.aparato)} hasta nivel ${NIVELES[combo.nivelMax].toLowerCase()}`];
  if (combo.tipo === 'estaticos') condiciones.push('solo estáticos');
  if (combo.animadas) condiciones.push('con animación');
  const lista = (xs, y) => xs.length > 1 ? xs.slice(0, -1).join(', ') + ` ${y} ` + xs[xs.length - 1] : xs[0];
  const filtro = lista(condiciones, 'y');
  const nota = texto => {
    const note = document.createElement('p');
    note.className = 'combo-note';
    note.textContent = texto;
    out.push(note);
  };
  // Las sugerencias solo incluyen los cambios que de verdad dan un combo mejor.
  const sugerencias = ok => [
    combo.nivelMax < 3 && ayudaria({ nivelMax: 3 }, ok) && 'sube el nivel máximo',
    combo.animadas && ayudaria({ animadas: false }, ok) && 'pon Animación en «Da igual»'
  ].filter(Boolean);
  const frase = (opciones, cierre) => opciones.length
    ? ' ' + lista(opciones, 'o').replace(/^./, c => c.toUpperCase()) + cierre
    : '';
  if (combo.tipo === 'dinamico' && !conDinamico(pasos)) {
    nota(`${filtro} no hay ningún dinámico que se pueda encadenar.${frase([...sugerencias(conDinamico), 'elige «Mezcla»'], '.')}`);
  }
  const hechas = figurasDe(pasos);
  if (hechas < combo.largo) {
    const masLargo = p => figurasDe(p) > hechas;
    nota(`${filtro} solo se ${hechas === 1 ? 'puede' : 'pueden'} encadenar ${hechas} ${hechas === 1 ? 'figura' : 'figuras'}.${frase(sugerencias(masLargo), ' para combos más largos.')}`);
  }

  if (combo.reto) {
    elegirReto(combo.aparato);
    out.push(bloqueReto(combo.aparato));
  }
  out.push(bloqueSeguridad(pasos));
  cEls.result.replaceChildren(...out);
}

document.getElementById('c-generar').addEventListener('click', mostrarCombo);

/* ---------- Combos guardados ---------- */

// Se guardan en el navegador, como las figuras marcadas. De cada combo solo se
// guardan los `id`, con la misma `firma` que usa el generador
// («ftel-llave-cadera|ftel-sirena|vtel-llave-cadera»), así que si cambian los
// pasos o el dibujo de una figura, los combos guardados lo cogen solos.
// { id, aparato, pasos: firma, creado: ms, nombre?: solo si se ha cambiado }
const COMBOS_KEY = 'cuaderno-aereo:combos';
const esGuardado = g => !!g && typeof g === 'object' && typeof g.id === 'string'
  && typeof g.pasos === 'string' && g.pasos !== '' && typeof g.aparato === 'string' && tiene(APARATOS, g.aparato)
  && typeof g.creado === 'number' && (g.nombre === undefined || typeof g.nombre === 'string');
// Acroportes se separó en acroyoga y portes: un combo guardado antes pasa al
// aparato de su primera figura (y, si ya no queda ninguna, a acroyoga).
const migrarGuardado = g => {
  if (!g || typeof g !== 'object' || g.aparato !== 'acroportes' || typeof g.pasos !== 'string') return g;
  const id = g.pasos.split('|').map(s => s.slice(1)).find(i => tiene(porId, i));
  return { ...g, aparato: id ? porId[id].aparato : 'acroyoga' };
};
const guardadosDe = texto => {
  try {
    const leidos = JSON.parse(texto || '[]');
    return Array.isArray(leidos) ? leidos.map(migrarGuardado).filter(esGuardado) : [];
  } catch (e) { return []; }
};
const leerGuardados = () => { try { return guardadosDe(localStorage.getItem(COMBOS_KEY)); } catch (e) { return []; } };
let guardados = leerGuardados();
const saveGuardados = () => { try { localStorage.setItem(COMBOS_KEY, JSON.stringify(guardados)); } catch (e) {} };

const pasosDe = g => g.pasos.split('|').map(s => {
  const id = s.slice(1);
  return { tipo: s[0] === 'v' ? 'vuelta' : 'figura', t: tiene(porId, id) ? porId[id] : null };
});
const nombreAuto = pasos => pasos.filter(p => p.tipo === 'figura' && p.t).map(p => p.t.nombre).join(' → ') || 'Combo';
const nombreDe = (g, pasos) => g.nombre || nombreAuto(pasos);
const guardadoDe = pasos => pasos.length ? guardados.find(g => g.pasos === firma(pasos)) : undefined;

function fechaCorta(ms) {
  const d = new Date(ms);
  const opciones = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== new Date().getFullYear()) opciones.year = 'numeric';
  return d.toLocaleDateString('es-ES', opciones);
}
// «Telas · 4 figuras · 1 dic» (sin fecha, si te lo han pasado y no lo has guardado)
const resumenGuardado = (g, pasos) => {
  const n = figurasDe(pasos);
  return `${APARATOS[g.aparato].nombre} · ${n} ${n === 1 ? 'figura' : 'figuras'} · ${g.creado ? fechaCorta(g.creado) : 'te lo han pasado'}`;
};

// Aviso abajo («Combo borrado · Deshacer»). Se va solo, salvo mientras tiene el foco.
// `donde`: el diálogo abierto, si lo hay, porque lo que queda debajo no se ve.
const aviso = document.getElementById('aviso');
let avisoTimer = null;
const quitarAviso = () => { clearTimeout(avisoTimer); aviso.replaceChildren(); };
// En «Generar» y en «Rutinas», el aviso va por encima de los botones de abajo.
const colocarAviso = () => aviso.classList.toggle('sobre-cta',
  (!document.getElementById('view-combos').hidden && !cEls.vistaGenerar.hidden) || !document.getElementById('view-rutinas').hidden);
function avisar(texto, accion, donde = document.body) {
  clearTimeout(avisoTimer);
  const caja = document.createElement('div');
  caja.className = 'aviso-caja';
  const span = document.createElement('span');
  span.textContent = texto;
  caja.append(span);
  if (accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'aviso-btn';
    b.textContent = accion.texto;
    b.addEventListener('click', () => { quitarAviso(); accion.fn(); });
    caja.append(b);
  }
  caja.addEventListener('focusin', () => clearTimeout(avisoTimer));
  caja.addEventListener('focusout', () => { avisoTimer = setTimeout(quitarAviso, 3000); });
  colocarAviso();
  donde.append(aviso);
  aviso.replaceChildren(caja);
  avisoTimer = setTimeout(quitarAviso, 6000);
}

function pintarBotonGuardar(b, guardado) {
  b.setAttribute('aria-pressed', String(!!guardado));
  b.replaceChildren(icono('marcador'), guardado ? 'Guardado' : 'Guardar');
}

function pintarGuardar() {
  cEls.guardar.disabled = cEls.compartir.disabled = !comboActual.length;
  pintarBotonGuardar(cEls.guardar, guardadoDe(comboActual));
}

const nuevoGuardado = ({ aparato, pasos, nombre }) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  aparato, pasos, creado: Date.now(), ...(nombre && { nombre })
});

const alCambiarGuardados = () => { saveGuardados(); pintarGuardar(); pintarGuardados(); };

// El botón Guardar de «Generar»: guarda el combo, o lo quita si ya estaba.
function alternarGuardado() {
  if (!comboActual.length) return;
  const ya = guardadoDe(comboActual);
  if (ya) return borrarGuardado(ya.id);
  guardados.unshift(nuevoGuardado({ aparato: comboActual[0].t.aparato, pasos: firma(comboActual) }));
  alCambiarGuardados();
  avisar('Combo guardado', { texto: 'Ver guardados', fn: () => setSubvista('guardados') });
}

function borrarGuardado(id) {
  const i = guardados.findIndex(g => g.id === id);
  if (i < 0) return;
  const [g] = guardados.splice(i, 1);
  alCambiarGuardados();
  avisar('Combo borrado', {
    texto: 'Deshacer',
    fn: () => {
      // Si mientras tanto se ha vuelto a guardar el mismo combo, vuelve el
      // original (con su nombre y su fecha) en lugar de quedar repetido.
      guardados = guardados.filter(x => x.id !== g.id && x.pasos !== g.pasos);
      guardados.splice(Math.min(i, guardados.length), 0, g);
      alCambiarGuardados();
    }
  });
}

function filaGuardado(g) {
  const pasos = pasosDe(g);
  const li = document.createElement('li');
  const fila = document.createElement('div');
  fila.className = 'fila';
  fila.style.setProperty('--ap', `var(--${g.aparato})`);
  const btn = document.createElement('button');
  btn.className = 'card guardado';
  btn.type = 'button';
  btn.dataset.id = g.id;
  btn.addEventListener('click', () => abrirGuardado(g));
  const main = document.createElement('div');
  main.className = 'card-main';
  const name = document.createElement('div');
  name.className = 'card-name';
  name.textContent = nombreDe(g, pasos);
  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = resumenGuardado(g, pasos);
  main.append(name, meta);
  btn.append(main);
  if (comboAnimado(pasos)) btn.append(iconoAnimacion('Combo con animación de seguido'));
  btn.append(icono('siguiente'));
  fila.append(btn);
  li.append(fila);
  return li;
}

function pintarGuardados() {
  const n = guardados.length;
  cEls.cuenta.textContent = n ? `${n} ${n === 1 ? 'combo guardado' : 'combos guardados'}` : '';
  if (!n) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'Aún no has guardado ningún combo. Cuando en «Generar» te salga uno que te guste, toca «Guardar».';
    cEls.lista.replaceChildren(p);
    return;
  }
  cEls.lista.replaceChildren(...guardados.map(filaGuardado));
}

// Cambiar el nombre: el título se convierte en un campo de texto. Intro o
// salir del campo lo guarda; Escape lo deja como estaba. Vacío = nombre automático.
function editarNombre(g, pasos, h2, lapiz) {
  const input = document.createElement('input');
  input.className = 'search';
  input.type = 'text';
  input.value = g.nombre || '';
  input.placeholder = nombreAuto(pasos);
  input.maxLength = 80;
  input.autocomplete = 'off';
  input.enterKeyHint = 'done';
  input.setAttribute('aria-label', 'Nombre del combo');
  let hecho = false;
  const terminar = (guardar, enfocar) => {
    if (hecho) return;
    hecho = true;
    if (guardar) {
      const nombre = input.value.trim();
      if (nombre) g.nombre = nombre; else delete g.nombre;
      saveGuardados();
      pintarGuardados();
    }
    h2.textContent = nombreDe(g, pasos);
    input.replaceWith(h2);
    lapiz.hidden = false;
    if (enfocar) lapiz.focus();
  };
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); terminar(true, true); }
    else if (e.key === 'Escape') { e.preventDefault(); terminar(false, true); }
  });
  input.addEventListener('blur', () => terminar(true, false));
  h2.replaceWith(input);
  lapiz.hidden = true;
  input.focus();
  input.select();
}

// Hoja de un combo guardado: la misma lista, animación y seguridad que en «Generar».
// `ajeno`: te lo han pasado y aún no es tuyo, así que se guarda en vez de borrarse.
function abrirGuardado(g, { ajeno = false } = {}) {
  const d = cEls.hoja, b = cEls.hojaBody;
  const pasos = pasosDe(g);
  d.dataset.id = g.id;
  b.replaceChildren();
  b.style.setProperty('--ap', `var(--${g.aparato})`);

  const top = document.createElement('div');
  top.className = 'sheet-top';
  const grab = document.createElement('div');
  grab.className = 'grabber';
  const titulo = document.createElement('div');
  titulo.className = 'titulo-hoja';
  const h2 = document.createElement('h2');
  h2.id = 'hoja-combo-titulo';
  h2.tabIndex = -1;
  h2.textContent = nombreDe(g, pasos);
  const lapiz = document.createElement('button');
  lapiz.type = 'button';
  lapiz.className = 'btn-titulo';
  lapiz.append(icono('lapiz'));
  lapiz.setAttribute('aria-label', 'Cambiar nombre');
  lapiz.addEventListener('click', () => editarNombre(g, pasos, h2, lapiz));
  titulo.append(h2, ...(ajeno ? [] : [lapiz]), botonCompartir('Compartir este combo', () => paraCompartirCombo(g)));
  const meta = document.createElement('div');
  meta.className = 'alias';
  meta.textContent = resumenGuardado(g, pasos);
  top.append(grab, titulo, meta);

  const { nodos } = pintarCombo(pasos, g.aparato, () => d.open && d.dataset.id === g.id && !els.sheet.open);

  const actions = document.createElement('div');
  actions.className = 'sheet-actions';
  const accion = document.createElement('button');
  accion.type = 'button';
  if (ajeno) {
    accion.className = 'btn primary';
    const mio = () => guardados.find(x => x.pasos === g.pasos);
    pintarBotonGuardar(accion, mio());
    accion.addEventListener('click', () => {
      const ya = mio();
      if (ya) guardados = guardados.filter(x => x !== ya);
      else guardados.unshift(nuevoGuardado(g));
      alCambiarGuardados();
      pintarBotonGuardar(accion, !ya);
    });
  } else {
    accion.className = 'btn';
    accion.textContent = 'Borrar';
    accion.addEventListener('click', () => { borrarGuardado(g.id); d.close(); });
  }
  const cerrar = document.createElement('button');
  cerrar.className = 'btn';
  cerrar.type = 'button';
  cerrar.textContent = 'Cerrar';
  cerrar.addEventListener('click', () => d.close());
  actions.append(accion, cerrar);

  b.append(top, ...nodos, bloqueSeguridad(pasos), actions);
  d.showModal();
  d.scrollTop = 0;
  h2.focus({ preventScroll: true });
}

const sub = { vista: 'generar' };
function setSubvista(v) {
  sub.vista = v;
  pararPalmadas();
  pintarChips();
  cEls.vistaGenerar.hidden = v !== 'generar';
  cEls.vistaGuardados.hidden = v !== 'guardados';
  if (v === 'generar' && !cEls.result.childElementCount) mostrarCombo();
  colocarAviso();
  window.scrollTo(0, 0);
}

function buildGuardados() {
  cEls.vistas.append(
    chip('Generar', () => sub.vista === 'generar', () => setSubvista('generar'), { cls: 'segmento' }),
    chip('Guardados', () => sub.vista === 'guardados', () => setSubvista('guardados'), { cls: 'segmento' })
  );
  cEls.guardar.addEventListener('click', alternarGuardado);
  cEls.compartir.append(icono('compartir'));
  cEls.compartir.addEventListener('click', () => compartir(cEls.compartir,
    paraCompartirCombo({ aparato: comboActual[0].t.aparato, pasos: firma(comboActual) })));
  cEls.pegar.hidden = !navigator.clipboard?.readText;
  cEls.pegar.addEventListener('click', pegarEnlace);
  cEls.hoja.addEventListener('click', e => { if (e.target === cEls.hoja) cEls.hoja.close(); });
  // Al cambiar el nombre o borrar, la fila que abrió la hoja se ha vuelto a
  // pintar, así que el foco no tiene adónde volver: se lleva a la fila nueva
  // (o a «Guardados», si el combo se ha borrado).
  cEls.hoja.addEventListener('close', () => {
    // Si el foco no ha podido volver, se queda en el cuerpo o dentro de la hoja ya cerrada.
    const a = document.activeElement;
    if (a && a !== document.body && !cEls.hoja.contains(a)) return;
    const fila = [...cEls.lista.querySelectorAll('.card')].find(c => c.dataset.id === cEls.hoja.dataset.id);
    (fila || cEls.vistas.querySelector('[aria-pressed="true"]')).focus();
  });
  pintarGuardar();
  pintarGuardados();
}

/* ---------- Compartir ---------- */

// Una figura o un combo se pasan con un enlace a esta misma app, sin servidor.
// Lo que abre va detrás de la almohadilla:
//   …/#figura=tra-nido
//   …/#nombre=Calentar&combo=ftel-llave-cadera.ftel-sirena.vtel-llave-cadera
// El combo es su `firma` con puntos, porque con «|» hay chats que cortan el
// enlace. Va al final para que tampoco lo corten en un signo del nombre.
const enlaceDe = datos => `${location.origin}${location.pathname}#${new URLSearchParams(datos)}`;

const paraCompartirFigura = t => ({
  title: t.nombre,
  text: `${t.nombre} (${t.alias}) · ${APARATOS[t.aparato].nombre}, ${NIVELES[t.nivel].toLowerCase()}`,
  url: enlaceDe({ figura: t.id })
});

function paraCompartirCombo({ aparato, pasos, nombre }) {
  const figuras = nombreAuto(pasosDe({ pasos }));
  const que = `Combo de ${nombreEnFrase(aparato)}`;
  return {
    title: nombre || que,
    text: nombre ? `${nombre} · ${que}: ${figuras}` : `${que}: ${figuras}`,
    url: enlaceDe({ ...(nombre && { nombre }), combo: pasos.replaceAll('|', '.') })
  };
}

// El menú de compartir del móvil. Si no lo hay, se copia el enlace.
async function compartir(boton, datos) {
  if (navigator.share) {
    try { return await navigator.share(datos); }
    catch (e) { if (e.name === 'AbortError') return; }   // lo has cerrado sin compartir
  }
  try {
    await navigator.clipboard.writeText(`${datos.text}\n${datos.url}`);
    avisar('Enlace copiado', null, boton.closest('dialog') || undefined);
  } catch (e) {
    prompt('Copia el enlace:', datos.url);
  }
}

function botonCompartir(etiqueta, datos) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-titulo';
  b.append(icono('compartir'));
  b.setAttribute('aria-label', etiqueta);
  b.addEventListener('click', () => compartir(b, datos()));
  return b;
}

// Lo que abre un enlace, o el primero que haya en un texto pegado: una figura,
// un combo o, si no se entiende o nombra algo que aquí no está, `roto`. null si
// no hay ninguno. Lo ha podido escribir cualquiera: solo valen `id` de la app.
function leerEnlace(texto) {
  for (const [, trozo] of texto.matchAll(/#(\S+)/g)) {
    const datos = new URLSearchParams(trozo);
    if (datos.has('figura')) {
      const id = datos.get('figura').replace(/[^a-z0-9]+$/, '');
      return tiene(porId, id) ? { figura: porId[id] } : { roto: true };
    }
    if (datos.has('combo')) {
      const pasos = datos.get('combo').replace(/[^a-z0-9]+$/, '').split('.');
      const figuras = pasosDe({ pasos: pasos.join('|') }).map(p => p.t).filter(Boolean);
      const vale = pasos.length <= 40 && pasos.every(p => /^[fv][a-z0-9-]+$/.test(p)) && pasos[0][0] === 'f'
        && figuras.length && figuras.every(t => t.aparato === figuras[0].aparato);
      if (!vale) return { roto: true };
      const nombre = (datos.get('nombre') || '').trim().slice(0, 80);
      return { combo: { id: 'compartido', aparato: figuras[0].aparato, pasos: pasos.join('|'), ...(nombre && { nombre }) } };
    }
  }
  return null;
}

// Abre lo que te han pasado. Devuelve false si en el texto no había ningún enlace.
function abrirEnlace(texto) {
  const e = leerEnlace(texto);
  if (!e) return false;
  for (const d of [els.llevas, els.sheet, cEls.hoja, cEls.ajustes]) if (d.open) d.close();
  if (e.figura) openSheet(e.figura);
  else if (e.combo) {
    const mio = guardados.find(g => g.pasos === e.combo.pasos);
    abrirGuardado(mio || e.combo, { ajeno: !mio });
  } else {
    alCerrarHoja();
    avisar('No encuentro lo que te han pasado. Si es nuevo, cierra la app y vuelve a abrirla.', null, els.elegir.open ? els.elegir : undefined);
  }
  return true;
}

// El enlace se queda en la dirección mientras lo miras, por si el navegador
// recarga la página al volver a ella, y se quita al cerrar. Quien entra por
// primera vez con un enlace elige aparato después.
function alCerrarHoja() {
  if (els.sheet.open || cEls.hoja.open) return;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (!aparatoGuardado && !els.elegir.open) abrirElegir();
}

// En el iPhone los enlaces se abren en Safari, que no comparte lo guardado con
// la app instalada: allí se copia el enlace y se abre desde «Guardados».
async function pegarEnlace() {
  let texto = '';
  try { texto = await navigator.clipboard.readText(); } catch (e) { return; }
  if (!abrirEnlace(texto)) avisar('No hay ningún enlace copiado. Copia el que te han pasado y vuelve a tocar.');
}

/* ---------- El aparato: el título y la pantalla de elegir ---------- */

const GRUPOS_APARATO = { aereo: 'Aéreos', pareja: 'En pareja o en grupo', suelo: 'En el suelo' };

function pintarTitulo() {
  const ap = state.aparato;
  const nombre = ap ? APARATOS[ap].nombre : 'Todos los aparatos';
  els.tituloNombre.textContent = nombre;
  els.titulo.style.setProperty('--ap', ap ? `var(--${ap})` : 'var(--muted)');
  els.titulo.setAttribute('aria-label', `${nombre}. Cambiar de aparato`);
}

function elegirAparato(a) {
  aparatoGuardado = a;
  try { localStorage.setItem(APARATO_KEY, a); } catch (e) {}
  const ap = a === TODOS ? null : a;
  if (ap === state.aparato) return;
  state.aparato = ap;
  // Combos y Rutinas pasan al aparato nuevo. Con TODOS se quedan como estaban.
  if (ap && combo.aparato !== ap) {
    combo.aparato = ap;
    combo.ultimo = null;
    pararPalmadas();
    cEls.result.replaceChildren();
  }
  if (typeof alCambiarAparato === 'function') alCambiarAparato(ap);
  pintarTitulo();
  pintarResumen();
  render();
  if (!document.getElementById('view-combos').hidden && sub.vista === 'generar' && !cEls.result.childElementCount) mostrarCombo();
  window.scrollTo(0, 0);
}

function abrirElegir() {
  for (const b of els.elegirGrupos.querySelectorAll('.ap-tile')) {
    const actual = b.dataset.ap === state.aparato;
    b.querySelector('.ap-marca').hidden = !actual;
    if (actual) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  }
  // La primera vez no se puede cerrar sin elegir: no hay adónde volver.
  els.elegirCerrar.hidden = !aparatoGuardado;
  els.elegir.showModal();
  els.elegir.scrollTop = 0;
  // El foco, en la pregunta y no en la X: el lector de pantalla la lee primero.
  document.getElementById('elegir-titulo').focus();
}

function buildElegir() {
  const grupos = {};
  for (const [k, ap] of Object.entries(APARATOS)) (grupos[tiene(GRUPOS_APARATO, ap.grupo) ? ap.grupo : 'otros'] ||= []).push(k);
  for (const g of [...Object.keys(GRUPOS_APARATO), 'otros']) {
    if (!grupos[g]) continue;
    const h = document.createElement('h3');
    h.textContent = GRUPOS_APARATO[g] || 'Otros';
    const rejilla = document.createElement('div');
    rejilla.className = 'elegir-rejilla';
    rejilla.append(...grupos[g].map(k => {
      const ap = APARATOS[k];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ap-tile';
      b.dataset.ap = k;
      b.style.setProperty('--ap', `var(--${k})`);
      const nombre = document.createElement('span');
      nombre.className = 'ap-nombre';
      nombre.textContent = ap.nombre;
      const cuenta = document.createElement('span');
      cuenta.className = 'ap-cuenta';
      cuenta.textContent = figurasTxt(TRUCOS.filter(t => t.aparato === k).length);
      const marca = document.createElement('span');
      marca.className = 'ap-marca';
      marca.textContent = 'Ahora';
      b.append(nombre, cuenta, marca);
      const muestra = porId[ap.muestra] || TRUCOS.find(t => t.aparato === k && tieneAnimacion(t));
      if (muestra) b.append(miniFigura(muestra));
      b.addEventListener('click', () => { elegirAparato(k); els.elegir.close(); });
      return b;
    }));
    els.elegirGrupos.append(h, rejilla);
  }
  els.elegirTodos.append(`Ver las ${TRUCOS.length} figuras juntas`, icono('siguiente'));
  els.elegirTodos.addEventListener('click', () => { elegirAparato(TODOS); els.elegir.close(); });
  els.elegirCerrar.append(icono('cerrar'));
  els.elegirCerrar.addEventListener('click', () => els.elegir.close());
  els.elegir.addEventListener('cancel', e => { if (!aparatoGuardado) e.preventDefault(); });
  els.elegir.addEventListener('close', () => els.titulo.focus({ preventScroll: true }));
  els.titulo.append(icono('abajo'));
  els.titulo.addEventListener('click', abrirElegir);
}

/* ---------- Pestañas ---------- */

// «Rutinas» (calentamiento y estiramiento) está en rutinas.js, que se carga después.
const VISTAS = ['figuras', 'combos', 'rutinas'];
function setVista(v) {
  pararPalmadas();
  for (const x of VISTAS) {
    document.getElementById(`tab-${x}`).setAttribute('aria-selected', String(x === v));
    document.getElementById(`view-${x}`).hidden = x !== v;
    document.getElementById(`${x}-tools`).hidden = x !== v;
  }
  if (v === 'combos' && sub.vista === 'generar' && !cEls.result.childElementCount) mostrarCombo();
  if (v === 'rutinas' && typeof alAbrirRutinas === 'function') alAbrirRutinas();
  colocarAviso();
  window.scrollTo(0, 0);
}
for (const v of VISTAS) document.getElementById(`tab-${v}`).addEventListener('click', () => setVista(v));

els.sheet.addEventListener('click', e => {
  if (e.target === els.sheet) els.sheet.close();
});
// El aviso de cierre puede llegar tarde, con otra ficha ya abierta.
els.sheet.addEventListener('close', () => {
  pararLectura();
  if (!els.sheet.open) anteriores.length = 0;
});
// El botón «atrás» de Android (y Escape) cierra el diálogo: si vienes de otra
// ficha, antes vuelve a ella.
els.sheet.addEventListener('cancel', e => {
  if (e.target !== els.sheet || !anteriores.length || !porId[els.sheet.dataset.id]) return;
  e.preventDefault();
  volverFicha();
});
for (const d of [els.sheet, cEls.hoja]) d.addEventListener('close', alCerrarHoja);
els.sheet.addEventListener('close', () => {
  // La lista enseña qué figuras tienen notas: se repinta al acabar de escribir.
  if (notasCambiadas) { notasCambiadas = false; refrescarProgreso(); }
  // Si la lista se ha repintado, la fila que abrió la ficha ya no está: el foco va a la nueva.
  // (El foco puede seguir un momento en lo que se tocó dentro, ya cerrado.)
  const foco = document.activeElement;
  if ((foco !== document.body && !els.sheet.contains(foco)) || document.querySelector('dialog[open]')) return;
  document.querySelector(`#list .star[data-id="${els.sheet.dataset.id}"]`)?.previousElementSibling.focus({ preventScroll: true });
});
els.llevas.addEventListener('click', e => { if (e.target === els.llevas) els.llevas.close(); });
// La fila se ha vuelto a pintar: el foco vuelve a su botón, si sigue ahí.
els.llevas.addEventListener('close', () => {
  const donde = cEls.hoja.open ? cEls.hoja : document.querySelector('main');
  [...donde.querySelectorAll(`.star[data-id="${els.llevas.dataset.id}"]`)].find(b => b.offsetParent)?.focus({ preventScroll: true });
});
// Con la app abierta en dos pestañas (un enlace compartido abre otra), lo que
// cambia en una se lee en la otra, para que no lo pise al guardar.
window.addEventListener('storage', e => {
  if (e.key === PROGRESO_KEY || e.key === null) { progreso = leerProgreso(); refrescarProgreso(); }
  if (e.key === COMBOS_KEY || e.key === null) { guardados = leerGuardados(); pintarGuardar(); pintarGuardados(); }
});
els.q.addEventListener('input', e => { state.q = e.target.value; render(); });

if (state.aparato) combo.aparato = state.aparato;
buildFilters();
buildComboControls();
buildGuardados();
buildElegir();
pintarTitulo();
pintarFiltros();
pintarResumen();
render();
if (!aparatoGuardado && !leerEnlace(location.hash)) abrirElegir();
// Con todo cargado: la ficha usa también rutinas.js y ajustes.js.
document.addEventListener('DOMContentLoaded', () => abrirEnlace(location.hash));
window.addEventListener('hashchange', () => abrirEnlace(location.hash));

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
