// Comprueba la app antes de fusionar un PR y antes de publicarla:
//
//     node publicar/comprobar.mjs
//
// Corre en cada PR (.github/workflows/comprobar.yml) y en publicar.yml antes
// de montar el sitio. Sin dependencias: basta Node.
//
// Los errores (lo que rompería la app o la publicaría mal) hacen fallar la
// comprobación. Los avisos solo se señalan.

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const existe = f => fs.existsSync(path.join(RAIZ, f));

const errores = [];
const avisos = [];
// `donde` es el texto que se busca en el archivo para dar la línea.
const error = (archivo, msg, donde) => errores.push({ archivo, msg, donde });
const aviso = (archivo, msg, donde) => avisos.push({ archivo, msg, donde });

const lineaDe = (archivo, donde) => {
  if (!donde || !existe(archivo)) return 0;
  const i = leer(archivo).split('\n').findIndex(l => l.includes(donde));
  return i + 1;
};

// Lo que publica publicar.yml: todo menos lo que empieza por punto, los .md y
// la carpeta publicar/. Si cambias el rsync de publicar.yml, cambia esto.
const publicado = f => !f.split('/').some(p => p.startsWith('.')) && !f.endsWith('.md') && !f.startsWith('publicar/');
const VIDEO = /\.(mp4|webm|mov|m4v)$/i; // sw.js los sirve siempre desde la red

const archivos = (dir = '') => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap(e => {
  const f = dir ? `${dir}/${e.name}` : e.name;
  if (e.name.startsWith('.') || e.name === 'node_modules') return [];
  return e.isDirectory() ? archivos(f) : [f];
});
const todos = archivos();
const js = todos.filter(f => f.endsWith('.js') && !f.includes('/'));

// --- Sintaxis -----------------------------------------------------------------

const sintaxisRota = new Set();
for (const f of js) {
  try {
    execFileSync(process.execPath, ['--check', path.join(RAIZ, f)], { stdio: 'pipe' });
  } catch (e) {
    sintaxisRota.add(f);
    const salida = String(e.stderr || e.message).trim().split('\n');
    const linea = (salida[0].match(/:(\d+)$/) || [])[1];
    error(f, `JavaScript no válido: ${salida.find(l => /Error/.test(l)) || salida[0]}`, null);
    if (linea) errores[errores.length - 1].linea = Number(linea);
  }
}

// --- Datos: figuras, dibujos y ejercicios ------------------------------------

const DATOS = ['tricks.js', 'dibujos.js', 'dibujos-maniqui.js', 'ejercicios.js'];
let datos = null;
if (!DATOS.some(f => sintaxisRota.has(f))) {
  try {
    // Se cargan juntos, como en el navegador, que los comparte en el ámbito global.
    const codigo = DATOS.map(leer).join('\n;\n') + '\n;globalThis.__datos = { APARATOS, TRUCOS, DIBUJOS, PASOS_MANIQUI, EJERCICIOS };';
    const ctx = vm.createContext({});
    vm.runInContext(codigo, ctx, { filename: 'datos' });
    datos = ctx.__datos;
  } catch (e) {
    error('tricks.js', `No se pudieron cargar tricks.js, dibujos.js, dibujos-maniqui.js y ejercicios.js fuera del navegador: ${e.message}`);
  }
}

const esTexto = v => typeof v === 'string' && v.trim() !== '';
const esListaDeTextos = v => Array.isArray(v) && v.every(esTexto);

// Las figuras que nombra un requisito: «[Nido](tra-nido) cómodo.»
const ENLACE = /\[([^\]]+)\]\(([^)]+)\)/g;

const CAMPOS_FIGURA = new Set(['id', 'nombre', 'alias', 'italiano', 'otros', 'aparato', 'nivel', 'pasos', 'requisitos',
  'errores', 'desde', 'seguridad', 'progresion', 'dinamico', 'inicio', 'final']);

if (datos) {
  const { APARATOS, TRUCOS, DIBUJOS, PASOS_MANIQUI, EJERCICIOS } = datos;
  const ids = new Set();

  if (!Array.isArray(TRUCOS) || !TRUCOS.length) error('tricks.js', 'TRUCOS tiene que ser una lista con figuras.', 'const TRUCOS');
  else {
    for (const t of TRUCOS) {
      const id = t && t.id;
      const en = `id:'${id}'`;
      const mal = msg => error('tricks.js', `${id || 'Figura sin id'}: ${msg}`, en);

      if (!esTexto(id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { mal('el id tiene que ir en minúsculas, con guiones y sin tildes.'); continue; }
      if (ids.has(id)) mal('id repetido.');
      ids.add(id);

      if (!esTexto(t.nombre)) mal('falta `nombre`.');
      if (!esTexto(t.alias)) mal('falta `alias` (el nombre en inglés).');
      if (!esTexto(t.italiano)) aviso('tricks.js', `${id}: falta \`italiano\` (el nombre que se usa en Italia, no una traducción literal).`, en);
      if (!APARATOS[t.aparato]) mal(`aparato desconocido «${t.aparato}» (los que hay están en APARATOS).`);
      if (![1, 2, 3].includes(t.nivel)) mal('`nivel` tiene que ser 1, 2 o 3.');
      if (!esListaDeTextos(t.pasos) || !t.pasos.length) mal('`pasos` tiene que ser una lista de textos, con al menos uno.');
      for (const c of ['requisitos', 'errores']) if (!esListaDeTextos(t[c])) mal(`\`${c}\` tiene que ser una lista de textos.`);
      for (const c of ['otros', 'progresion', 'desde']) if (c in t && !esListaDeTextos(t[c])) mal(`\`${c}\` tiene que ser una lista de textos.`);
      for (const c of ['dinamico', 'inicio', 'final']) if (c in t && typeof t[c] !== 'boolean') mal(`\`${c}\` tiene que ser true o false.`);
      if ('seguridad' in t && !esTexto(t.seguridad)) mal('`seguridad` tiene que ser un texto.');
      for (const c of Object.keys(t)) {
        if (!CAMPOS_FIGURA.has(c)) aviso('tricks.js', `${id}: campo desconocido \`${c}\`. ¿Una errata? Si es nuevo, añádelo a CAMPOS_FIGURA en publicar/comprobar.mjs.`, en);
      }
    }

    for (const t of TRUCOS) {
      for (const r of esListaDeTextos(t.requisitos) ? t.requisitos : []) {
        const mal = msg => error('tricks.js', `${t.id}: ${msg} en el requisito «${r}».`, `id:'${t.id}'`);
        for (const [, , id] of r.matchAll(ENLACE)) {
          if (id === t.id) mal('el enlace lleva a ella misma');
          else if (!ids.has(id)) mal(`el enlace «${id}» no es ninguna figura`);
        }
        if (/[[\]]/.test(r.replace(ENLACE, ''))) mal('hay un enlace mal escrito (se escribe [Nido](tra-nido))');
      }
      for (const d of Array.isArray(t.desde) ? t.desde : []) {
        if (d === t.id) aviso('tricks.js', `${t.id}: \`desde\` la incluye a ella misma. ¿A propósito?`, `id:'${t.id}'`);
        else if (!ids.has(d)) error('tricks.js', `${t.id}: \`desde\` nombra «${d}», que no es ninguna figura.`, `id:'${t.id}'`);
      }
    }

    const porNombre = new Map();
    for (const t of TRUCOS) {
      const clave = `${t.aparato}|${String(t.nombre).toLowerCase()}`;
      if (porNombre.has(clave)) aviso('tricks.js', `${t.id}: se llama igual que ${porNombre.get(clave)} en el mismo aparato.`, `id:'${t.id}'`);
      else porNombre.set(clave, t.id);
    }

    // El número de figuras del README.
    const readme = existe('README.md') ? leer('README.md') : '';
    const cuenta = readme.match(/(\d+) figuras \((\d+) dinámicas\)/);
    if (cuenta) {
      const n = TRUCOS.length;
      const din = TRUCOS.filter(t => t.dinamico).length;
      if (Number(cuenta[1]) !== n || Number(cuenta[2]) !== din) {
        error('README.md', `dice «${cuenta[0]}», pero hay ${n} figuras (${din} dinámicas).`, cuenta[0]);
      }
    }
  }

  if (!DIBUJOS || typeof DIBUJOS !== 'object') error('dibujos.js', 'Falta DIBUJOS.', 'const DIBUJOS');
  else {
    for (const [id, d] of Object.entries(DIBUJOS)) {
      if (ids.size && !ids.has(id)) error('dibujos.js', `Hay dibujo para «${id}», que no es ninguna figura.`, `'${id}'`);
      if (!d || !Array.isArray(d.fotogramas) || !d.fotogramas.length) error('dibujos.js', `${id}: el dibujo no tiene fotogramas.`, `'${id}'`);
      else if (d.portada !== undefined && !d.fotogramas[d.portada]) error('dibujos.js', `${id}: la portada ${d.portada} no existe (se cuentan desde 0).`, `'${id}'`);
    }
    // El maniquí lleva lo suyo aparte, un paso por fotograma.
    for (const [id, pasos] of Object.entries(PASOS_MANIQUI)) {
      const n = DIBUJOS[id].fotogramas.length;
      if (pasos.length !== n) error('dibujos-maniqui.js', `${id}: lleva ${pasos.length} pasos, y el dibujo tiene ${n} fotogramas.`, `'${id}'`);
    }
  }

  if (!Array.isArray(EJERCICIOS) || !EJERCICIOS.length) error('ejercicios.js', 'EJERCICIOS tiene que ser una lista con ejercicios.', 'const EJERCICIOS');
  else {
    const vistos = new Set();
    for (const e of EJERCICIOS) {
      const en = `id:'${e && e.id}'`;
      if (!esTexto(e && e.id)) { error('ejercicios.js', 'Ejercicio sin id.', null); continue; }
      if (vistos.has(e.id)) error('ejercicios.js', `${e.id}: id repetido.`, en);
      vistos.add(e.id);
      if (!esTexto(e.nombre)) error('ejercicios.js', `${e.id}: falta \`nombre\`.`, en);
    }
  }
}

// --- sw.js: caché sin conexión ---------------------------------------------------

const CACHE_DEV = 'cuaderno-aereo-dev';
let assets = null;
if (!existe('sw.js')) error('sw.js', 'Falta sw.js.');
else {
  const sw = leer('sw.js');
  const cache = sw.match(/const CACHE = '([^']*)';/);
  if (!cache) error('sw.js', `Falta la línea \`const CACHE = '${CACHE_DEV}';\`: publicar.yml la necesita para poner la versión.`);
  else if (cache[1] !== CACHE_DEV) {
    error('sw.js', `Deja \`CACHE\` en '${CACHE_DEV}': al publicar se pone sola con el commit. Subirla a mano hace chocar los PRs en paralelo.`, 'const CACHE');
  }

  const lista = sw.match(/const ASSETS = (\[[^\]]*\]);/);
  if (!lista) error('sw.js', 'No encuentro `const ASSETS = [...]`.');
  else {
    try {
      assets = vm.runInNewContext(lista[1]);
    } catch (e) {
      error('sw.js', `ASSETS no se puede leer: ${e.message}`, 'const ASSETS');
    }
  }
}

if (assets) {
  const enAssets = new Set(assets.map(a => a.replace(/^\.\//, '')));
  for (const a of enAssets) {
    if (a && !existe(a)) error('sw.js', `ASSETS lleva «${a}», que no existe.`, 'const ASSETS');
  }
  for (const f of todos) {
    if (publicado(f) && f !== 'sw.js' && !VIDEO.test(f) && !enAssets.has(f)) {
      error('sw.js', `«${f}» se publica, pero no está en ASSETS: sin cobertura no cargará.`, 'const ASSETS');
    }
  }
}

// --- index.html: CSP y referencias ----------------------------------------------

const locales = [];
if (!existe('index.html')) error('index.html', 'Falta index.html.');
else {
  const html = leer('index.html');
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/);
  if (!csp) error('index.html', 'Falta la Content Security Policy (ver «Seguridad» en el README).', '<head>');
  else if (/'unsafe-inline'|'unsafe-eval'|(^|[\s;])\*($|[\s;])/.test(csp[1])) {
    error('index.html', "La CSP no puede llevar 'unsafe-inline', 'unsafe-eval' ni *: el código va en archivos aparte.", 'Content-Security-Policy');
  }

  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\ssrc=/.test(m[1]) || m[2].trim()) error('index.html', 'Hay un <script> con código dentro: la CSP no lo ejecuta. Llévalo a un .js.', m[0].slice(0, 40));
  }
  if (/<style\b/i.test(html)) error('index.html', 'Hay un <style>: la CSP no lo aplica. Llévalo a styles.css.', '<style');

  for (const m of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
    if (!/^[a-z]+:|^#|^\/\//i.test(m[1])) locales.push({ archivo: 'index.html', ref: m[1] });
  }
}

// Atributos que la CSP bloquea, en el HTML y en el HTML que se genera desde JS.
for (const f of ['index.html', ...js]) {
  if (!existe(f) || sintaxisRota.has(f)) continue;
  leer(f).split('\n').forEach((l, i) => {
    const etiqueta = l.match(/<[a-z][a-z0-9-]*(?:\s[^<>]*?)?\s(style|on[a-z]+)\s*=/i);
    if (etiqueta) {
      errores.push({
        archivo: f, linea: i + 1,
        msg: `Atributo \`${etiqueta[1]}=\` en HTML: la CSP lo bloquea. Usa una clase de styles.css, elemento.style o addEventListener.`,
      });
    }
  });
}

if (existe('manifest.webmanifest')) {
  try {
    const m = JSON.parse(leer('manifest.webmanifest'));
    for (const i of m.icons || []) locales.push({ archivo: 'manifest.webmanifest', ref: i.src });
  } catch (e) {
    error('manifest.webmanifest', `No es JSON válido: ${e.message}`);
  }
}

for (const { archivo, ref } of locales) {
  const f = ref.split(/[?#]/)[0].replace(/^\.\//, '');
  if (!f) continue;
  if (!existe(f)) error(archivo, `Enlaza «${ref}», que no existe.`, ref);
  else if (assets && !assets.map(a => a.replace(/^\.\//, '')).includes(f)) error(archivo, `Usa «${f}», que no está en ASSETS de sw.js.`, ref);
}

// --- Nombres globales repetidos ---------------------------------------------------

// Los scripts de index.html comparten el ámbito global: si dos declaran el mismo
// nombre, el segundo no se ejecuta y la app no carga (o, con dos `function`, una
// pisa a la otra). La sintaxis se mira archivo por archivo y no lo ve.
const scripts = !existe('index.html') ? [] : [...new Set(
  [...leer('index.html').matchAll(/<script\b([^>]*)>/gi)]
    .filter(m => !/\stype="module"/i.test(m[1])) // los módulos tienen su propio ámbito
    .map(m => (m[1].match(/\ssrc="([^"]+)"/i) || [])[1])
    .filter(src => src && !/^[a-z]+:|^\/\//i.test(src))
    .map(src => src.split(/[?#]/)[0].replace(/^\.\//, ''))
)].filter(f => existe(f) && !sintaxisRota.has(f));

const sePuedeDeclarar = n => {
  try { new vm.Script(`let ${n};`); return true; } catch (e) { return false; }
};

// Cuáles de esos nombres declara el archivo en el primer nivel, y en qué línea. Se
// lo dice el propio motor: con un `let` delante, compilar (sin ejecutar) falla en
// el primero que ya exista; se apunta, se quita y se repite. Así no confunden los
// textos, los comentarios ni lo que se declara dentro de una función.
const declarados = (f, nombres) => {
  const quedan = new Set(nombres);
  const lineas = new Map();
  while (quedan.size) {
    try {
      new vm.Script(`let ${[...quedan].join(', ')};\n${leer(f)}`, { filename: f, lineOffset: -1 });
      break;
    } catch (e) {
      const repetido = (e.message.match(/^Identifier '(.+)' has already been declared$/) || [])[1];
      if (!quedan.delete(repetido)) {
        error(f, `No se pudo mirar si repite nombres de otro script: ${e.message}`);
        break;
      }
      const linea = String(e.stack).split('\n')[0].match(/:(\d+)$/);
      lineas.set(repetido, linea ? Number(linea[1]) : 0);
    }
  }
  return lineas;
};

// Solo pueden chocar las palabras que salen en más de un archivo.
const enCuantos = new Map();
for (const f of scripts) {
  for (const n of new Set(leer(f).match(/[\p{ID_Start}$_][\p{ID_Continue}$]*/gu))) enCuantos.set(n, (enCuantos.get(n) || 0) + 1);
}
const candidatos = [...enCuantos.keys()].filter(n => enCuantos.get(n) > 1 && sePuedeDeclarar(n));

const globales = new Map(); // nombre → «archivo:línea» donde se declara antes
for (const f of scripts) {
  for (const [n, linea] of declarados(f, candidatos)) {
    const antes = globales.get(n) || [];
    if (antes.length) {
      error(f, `\`${n}\` ya se declara en ${antes.join(' y en ')}. Los scripts de index.html comparten el ámbito global: la app no carga o uno pisa al otro. Cambia uno de los nombres.`);
      errores[errores.length - 1].linea = linea;
    }
    globales.set(n, [...antes, linea ? `${f}:${linea}` : f]);
  }
}

// --- Resultado -----------------------------------------------------------------

const enActions = !!process.env.GITHUB_ACTIONS;
const escapar = s => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const mostrar = (tipo, { archivo, msg, donde, linea }) => {
  const l = linea || lineaDe(archivo, donde);
  if (enActions) console.log(`::${tipo} file=${archivo}${l ? `,line=${l}` : ''}::${escapar(msg)}`);
  else console.log(`${tipo === 'error' ? '✗' : '!'} ${archivo}${l ? `:${l}` : ''}  ${msg}`);
};
avisos.forEach(a => mostrar('warning', a));
errores.forEach(e => mostrar('error', e));

const resumen = `${errores.length} ${errores.length === 1 ? 'error' : 'errores'}, ${avisos.length} ${avisos.length === 1 ? 'aviso' : 'avisos'}`;
if (errores.length) {
  console.log(`\nLa comprobación falla: ${resumen}.`);
  process.exit(1);
}
console.log(`${avisos.length ? '\n' : ''}Todo bien (${resumen}).`);
