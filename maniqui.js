// Prueba: el maniquí de madera, para el dibujo en 3D.
//
// Un muñeco de dibujo, con el pecho, la cintura y la pelvis separados y una bola en
// cada articulación, para que se vea qué se dobla y hacia dónde gira el tronco. Se
// pinta con WebGL 2, sin dependencias: volúmenes de verdad, con su sombra en la
// pared del fondo. Si el navegador no lo tiene, `pintar` devuelve false y
// dibujo3d.js pinta el monigote de siempre.
//
// Aquí solo se construye y se pinta. Las articulaciones, el aparato y los agarres
// llegan ya en 3D desde dibujo3d.js (`escenaManiqui`).
//
// Hay un solo contexto de WebGL, fuera de la página, que se copia al lienzo de cada
// dibujo: los navegadores limitan cuántos puede haber a la vez.

const Maniqui = (() => {
  const RAD = Math.PI / 180;
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const mix = (a, b, k) => suma(a, resta(b, a), k);
  const por = (v, k) => v.map(c => c * k);
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  // `v` sin lo que tenga en la dirección `d`; si no queda nada, otro perpendicular cualquiera.
  const perpendicular = (v, d) => {
    const p = suma(v, d, -punto(v, d));
    return Math.hypot(...p) > 1e-3 ? unit(p) : unit(cruz(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
  };

  // La madera de las piezas y la de las bolas. Los portores la llevan teñida del color del aparato.
  const CLARA = [.86, .60, .33], OSCURA = [.74, .48, .24];
  let MADERA = CLARA, BOLA = OSCURA;
  function vestir(tinte) {
    const tenir = (c, k) => tinte ? mix(c, por(tinte, k / 255), .62) : c;
    MADERA = tenir(CLARA, .92); BOLA = tenir(OSCURA, .7);
  }

  // ---------- Volúmenes ----------
  //
  // Todo son mallas de anillos. Cada vértice: posición, normal, color y las
  // coordenadas de la veta (en los ejes de su pieza, para que gire con ella).
  // Se rehacen en cada fotograma, así que van en memoria que se reutiliza, y cada
  // vértice se comparte entre los triángulos que lo tocan (`indices`).
  const LADOS = 20, POR_VERTICE = 13;
  let datos = new Float32Array(POR_VERTICE * 16384), indices = new Uint32Array(6 * 16384), nV = 0, nI = 0, semilla = 0;
  function reservar(vertices, triangulos) {
    if ((nV + vertices) * POR_VERTICE > datos.length) { const d = new Float32Array(datos.length * 2); d.set(datos); datos = d; reservar(vertices, triangulos); }
    if (nI + triangulos * 3 > indices.length) { const d = new Uint32Array(indices.length * 2); d.set(indices); indices = d; reservar(vertices, triangulos); }
  }
  // Empieza una malla de `n` anillos de `m` puntos. Los puntos se ponen después, en orden.
  let origen = 0;
  function empezar(n, m) { reservar(n * m, 2 * n * m); origen = nV; }
  function vertice(x, y, z, color, a, b, c, veta) {
    const o = nV++ * POR_VERTICE;
    datos[o] = x; datos[o + 1] = y; datos[o + 2] = z;
    datos[o + 6] = color[0]; datos[o + 7] = color[1]; datos[o + 8] = color[2];
    datos[o + 9] = a; datos[o + 10] = b; datos[o + 11] = c; datos[o + 12] = veta;
  }
  // Los triángulos y las normales, de lo que cambia la superficie a los lados de cada punto.
  function acabar(m, alReves = false) {
    const n = (nV - origen) / m, S = POR_VERTICE, signo = alReves ? -1 : 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const fila = origen + i * m, k = (j + 1) % m;
      const a = (fila + k) * S, b = (fila + (j + m - 1) % m) * S;
      const c = (origen + Math.min(n - 1, i + 1) * m + j) * S, d = (origen + Math.max(0, i - 1) * m + j) * S;
      const ux = datos[a] - datos[b], uy = datos[a + 1] - datos[b + 1], uz = datos[a + 2] - datos[b + 2];
      const vx = datos[c] - datos[d], vy = datos[c + 1] - datos[d + 1], vz = datos[c + 2] - datos[d + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = signo / (Math.sqrt(x * x + y * y + z * z) || 1);
      const o = (fila + j) * S;
      datos[o + 3] = x * l; datos[o + 4] = y * l; datos[o + 5] = z * l;
      if (i === n - 1) continue;
      indices[nI++] = fila + j; indices[nI++] = fila + k; indices[nI++] = fila + m + j;
      indices[nI++] = fila + k; indices[nI++] = fila + m + k; indices[nI++] = fila + m + j;
    }
  }

  // Una pieza a lo largo de `eje` desde `o`. `lado` y `frente` son los ejes de su
  // sección. Cada corte: [altura, medio ancho, medio fondo, adelanto]. Entre los
  // cortes, la silueta es una curva suave. `cuadrado` (2 = elipse) la hace más de caja.
  function pieza(o, eje, lado, frente, cortes, { color = MADERA, veta = 1, cuadrado = 2, lados = LADOS } = {}) {
    const s = ++semilla * 17.3, PASOS = 3, q = [0, 0, 0, 0];
    const en = (i, c) => cortes[limitar(i, 0, cortes.length - 1)][c] || 0;
    const potencia = 2 / cuadrado, cs = [], sn = [];
    for (let j = 0; j < lados; j++) {
      const w = j / lados * 2 * Math.PI, c = Math.cos(w), z = Math.sin(w);
      cs.push(Math.sign(c) * Math.abs(c) ** potencia);
      sn.push(Math.sign(z) * Math.abs(z) ** potencia);
    }
    empezar((cortes.length - 1) * PASOS + 1, lados);
    for (let i = 0; i < cortes.length - 1; i++) {
      for (let n = i ? 1 : 0; n <= PASOS; n++) {
        const t = n / PASOS;
        for (let c = 0; c < 4; c++) {
          const p0 = en(i - 1, c), p1 = en(i, c), p2 = en(i + 1, c), p3 = en(i + 2, c);
          const v = .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);
          q[c] = limitar(v, Math.min(p1, p2) - (c === 3 ? 9 : 0), Math.max(p1, p2) + .6);
        }
        const h = q[0], a = Math.max(q[1], .02), b = Math.max(q[2], .02);
        for (let j = 0; j < lados; j++) {
          const x = cs[j] * a, y = sn[j] * b + q[3];
          vertice(o[0] + eje[0] * h + lado[0] * x + frente[0] * y, o[1] + eje[1] * h + lado[1] * x + frente[1] * y,
            o[2] + eje[2] * h + lado[2] * x + frente[2] * y, color, x + s, h, y, veta);
        }
      }
    }
    // Hacia dónde salen las normales depende de si los tres ejes son dextrógiros.
    acabar(lados, punto(cruz(lado, frente), eje) < 0);
  }

  const bola = (c, r, op = {}) => elipsoide(c, [0, 1, 0], [1, 0, 0], [0, 0, 1], r, r, r, { color: BOLA, ...op });
  function elipsoide(c, eje, lado, frente, h, a, b, op = {}) {
    const cortes = [];
    for (let i = 0; i <= 6; i++) { const t = Math.PI * i / 6; cortes.push([-Math.cos(t) * h, Math.sin(t) * a, Math.sin(t) * b]); }
    pieza(c, eje, lado, frente, cortes, op);
  }

  // Un tubo por una lista de puntos (cuerdas, telas, dedos), con la punta redonda.
  // `grosor`: el radio, o uno por punto.
  function tubo(pts, grosor, color, lados = 10) {
    const radio = i => Array.isArray(grosor) ? grosor[i] : grosor;
    let u = null;
    empezar(pts.length + 6, lados);
    const anillo = (c, d, r) => {
      u = perpendicular(u || [d[1], d[2], d[0]], d);
      const w = cruz(d, u);
      for (let j = 0; j < lados; j++) {
        const g = j / lados * 2 * Math.PI;
        const x = Math.cos(g) * r, y = Math.sin(g) * r;
        vertice(c[0] + u[0] * x + w[0] * y, c[1] + u[1] * x + w[1] * y, c[2] + u[2] * x + w[2] * y, color, 0, 0, 0, 0);
      }
    };
    const n = pts.length - 1, d0 = unit(resta(pts[1], pts[0])), d1 = unit(resta(pts[n], pts[n - 1]));
    for (const g of [89.5, 55, 25]) anillo(suma(pts[0], d0, -Math.sin(g * RAD) * radio(0)), d0, Math.cos(g * RAD) * radio(0));
    for (let i = 0; i <= n; i++) anillo(pts[i], unit(resta(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])), radio(i));
    for (const g of [25, 55, 89.5]) anillo(suma(pts[n], d1, Math.sin(g * RAD) * radio(n)), d1, Math.cos(g * RAD) * radio(n));
    acabar(lados);
  }

  // ---------- El cuerpo ----------

  // Un hueso: de la bola de arriba a la de abajo. `perfil` da el grosor, en fracciones
  // del largo; los extremos se quedan cortos para que se vea la articulación.
  function hueso(a, b, frente, perfil, op) {
    const v = resta(b, a), largo = Math.hypot(...v), eje = unit(v), f = perpendicular(frente, eje);
    pieza(a, eje, cruz(f, eje), f, perfil.map(([t, r, fondo = r, adelanto = 0]) => [t * largo, r, fondo, adelanto]), op);
  }
  const MUSLO = [[.05, .5], [.07, 3.6], [.16, 5.2], [.35, 5.4], [.65, 4.6], [.88, 3.7], [.93, 3], [.94, .5]];
  const PIERNA = [[.06, .5], [.07, 2.9], [.14, 3.5], [.32, 3.9, 4.2, -.5], [.6, 3], [.8, 2.4], [.92, 2.2], [.94, .5]];
  const BRAZO = [[.08, .5], [.1, 2.6], [.2, 3.4], [.5, 3.3], [.85, 2.7], [.91, 2.2], [.92, .5]];
  const ANTEBRAZO = [[.08, .5], [.09, 2.3], [.2, 3], [.45, 3], [.82, 2.2], [.94, 1.8], [.95, .5]];

  function cuerpo({ P, lados: L, manos }) {
    const { frente } = L;
    // El tronco, en tres piezas: la pelvis sigue a la cadera y el pecho, a los hombros. Con
    // la espalda arqueada o redonda, cada una va en su dirección y la bola de la cintura las une.
    const abajo = unit(resta(P.espalda, P.cadera)), arriba = unit(resta(P.cuello, P.espalda));
    const hC = perpendicular(resta(P.caderaI, P.caderaD), abajo), hP = perpendicular(L.H, arriba);
    const adelante = (h, eje) => { const f = cruz(eje, h); return punto(f, frente) < 0 ? por(f, -1) : f; };
    const fC = adelante(hC, abajo), fP = adelante(hP, arriba);
    pieza(P.cadera, abajo, hC, fC, [[-7, .5, .5], [-6.6, 6.5, 4.4], [-3, 9.6, 6.6, -.6], [3, 10.2, 7, -.8], [9, 8.6, 6], [13.4, 6.8, 4.8], [14, .5, .5]], { cuadrado: 2.5 });
    elipsoide(suma(P.espalda, abajo, -7), abajo, hC, fC, 5.8, 6.4, 5, { color: BOLA });
    const largo = Math.hypot(...resta(P.cuello, P.espalda));
    pieza(suma(P.espalda, arriba, -4), arriba, hP, fP, [[0, .5, .5], [.5, 6.4, 4.8], [6, 8.8, 6.3, .4], [13, 11.2, 7.4, 1], [20, 12.6, 7, .5], [largo - 2, 12, 6], [largo + 1.5, 8, 4.6], [largo + 3, 3.6, 3.2], [largo + 3.2, .5, .5]], { cuadrado: 2.7 });

    // El cuello y la cabeza: un huevo con la barbilla hacia delante.
    const cuello = resta(P.cabeza, P.cuello), eC = unit(cuello), fCa = perpendicular(frente, eC), lC = cruz(fCa, eC);
    elipsoide(suma(P.cuello, eC, 1.4), eC, lC, fCa, 3.6, 3.6, 3.6, { color: BOLA });
    pieza(P.cabeza, eC, lC, fCa, [[-9.6, .5, .5, 1], [-9.2, 3.6, 3.8, 1], [-5, 5.4, 6.4, .8], [1, 7.4, 8.2, .2], [6.5, 7.4, 8, -.4], [10, 4.8, 5.2, -.6], [11.6, .1, .1, -.6]]);

    for (const l of ['I', 'D']) {
      const m = L[l].muslo.delante, e = L[l].espinilla.delante;
      bola(P['cadera' + l], 5);
      hueso(P['cadera' + l], P['rodilla' + l], m, MUSLO);
      bola(P['rodilla' + l], 3.5);
      hueso(P['rodilla' + l], P['pie' + l], e, PIERNA);
      bola(P['pie' + l], 2.4);
      // El pie: talón redondo, empeine alto y punta plana. La planta es el lado contrario a `delante`.
      const pie = L[l].pie, d = pie.d;
      pieza(P['talon' + l], d, cruz(pie.delante, d), pie.delante,
        [[-.6, .2, .2, -.6], [0, 1.9, 1.7, -.5], [3, 2.6, 2.5, -.1], [8, 3, 2.2, -.4], [13, 3.3, 1.6, -.9], [17, 2.3, 1.1, -1.2], [18.4, .2, .2, -1.2]]);

      const hacia = suma(por(frente, -1), arriba, -.2);
      bola(P['hombro' + l], 4.1);
      hueso(P['hombro' + l], P['codo' + l], hacia, BRAZO);
      bola(P['codo' + l], 2.7);
      mano(P['codo' + l], P['mano' + l], manos[l], L, l === 'I' ? 1 : -1, hacia);
    }
  }

  // El antebrazo y la mano. Abierta, la palma con los dedos juntos y el pulgar aparte.
  // Agarrando, la cuerda cruza la palma, que queda a un lado (el de fuera, o encima de una
  // barra); los dedos pasan por delante y vuelven, y el pulgar cierra por el otro lado.
  // `cierra` va de 0 a 1. `palma`: a qué lado del aro queda la palma (en la rueda Cyr).
  // Con `apoya` ({ n, dedos, peso }), la palma abierta va plana contra lo que tiene debajo (`n`, hacia
  // fuera de esa superficie); con `yemas`, solo tocan las puntas de los dedos, a esa altura.
  function mano(codo, m, { eje = [0, 1, 0], radio = 1.5, cierra, apoya, yemas, lazo, palma }, L, s, hacia) {
    const d = unit(resta(m, codo)), e0 = unit(eje), R = radio + 1;
    // De qué mano se trata: dónde queda el pulgar respecto a los dedos y la palma.
    const diestra = punto(cruz(L.frente, L.T), L.H) * s > 0 ? 1 : -1;
    // Hacia dónde apuntan los dedos: siguen al antebrazo y, si este va a lo largo de la
    // cuerda (colgada) o empuja hacia abajo una barra (apoyo), hacia delante. Con el codo por
    // delante de la cuerda, no: la muñeca quedaría al otro lado y el antebrazo la cruzaría.
    const vertical = !palma && Math.abs(e0[1]) > .7;
    const dedos = perpendicular(palma ? suma(d, L.frente, .2) : suma(d, L.frente, vertical ? .9 * limitar(1 + punto(d, L.frente) * 4, 0, 1) : 3 * limitar(-d[1] * 2 - .4, 0, 1)), e0);
    let dorso;
    if (vertical) {
      // En una cuerda o una tela, el pulgar va arriba, y eso decide a qué lado queda la palma.
      dorso = por(cruz(dedos, por(e0, Math.sign(e0[1]))), diestra);
    } else {
      // En una barra, el dorso queda arriba si se apoya, y hacia el cuerpo si cuelga de ella.
      dorso = cruz(e0, dedos);
      if (punto(dorso, palma || suma([0, 1, 0], L.frente, -.4)) < 0) dorso = por(dorso, -1);
    }
    const plana = apoya ? apoya.peso : yemas !== undefined ? 1 : 0;
    const muneca = mix(suma(m, d, -4.4 * (1 - plana)), suma(suma(m, dorso, R + 1.2), suma(por(d, .6), dedos, .4), -5.4), cierra);
    hueso(codo, muneca, hacia, ANTEBRAZO);
    bola(muneca, 2.1);
    if (lazo) {
      const e = unit(resta(muneca, codo)), u = perpendicular([e[1], e[2], e[0]], e), w = cruz(e, u), aro = [];
      for (let g = 0; g <= 18; g++) aro.push(suma(suma(suma(muneca, e, -1.8), u, Math.cos(g * 20 * RAD) * 3.5), w, Math.sin(g * 20 * RAD) * 3.5));
      tubo(aro, 1.25, lazo.map(c => c / 255), 8);
    }
    if (yemas !== undefined) {
      // La palma en alto y los dedos en abanico, hasta el suelo.
      const lado = por(cruz([0, 1, 0], L.frente), diestra), punta = (x, z) => { const q = suma(suma(m, L.frente, x), lado, z); return [q[0], yemas + .9, q[2]]; };
      elipsoide(suma(m, d, 1.2), d, lado, L.frente, 2.4, 3.4, 2.8, { color: MADERA });
      for (const [x, z, r] of [[-7.5, -3.6, .9], [-8.6, -1.2, 1], [-8.4, 1.4, 1], [-6.6, 4.2, .95], [3.4, 5.6, 1.15]]) {
        const p = punta(x, z), sale = suma(suma(m, d, 1.6), suma(por(L.frente, x), lado, z), .3), codillo = suma(mix(sale, p, .5), [0, 1, 0], 2.2);
        tubo([sale, mix(sale, codillo, .6), codillo, mix(codillo, p, .55), p], r, MADERA, 8);
      }
      return;
    }
    if (cierra < .5) {
      const suelta = perpendicular(suma(por(L.frente, .8), L.H, s * .6), d);
      if (plana) d.splice(0, 3, ...unit(mix(d, apoya.dedos, plana)));
      const plano = perpendicular(plana ? mix(suelta, apoya.n, plana) : suelta, d), ancho = por(cruz(plano, d), diestra);
      pieza(suma(muneca, d, 1), d, ancho, plano, [[0, .02, .02], [.4, 1.7, 1.2], [3, 2.8, 1.5], [5.5, 2.9, 1.3], [9, 2.4, 1], [11.6, 1.3, .7], [12.2, .1, .1]]);
      const base = suma(suma(muneca, d, 2.4), ancho, 1.8);
      tubo([base, suma(suma(base, d, 2.2), ancho, 1.7), suma(suma(base, d, 4.6), ancho, 2)], .95, MADERA, 8);
      return;
    }
    const e = por(cruz(dedos, por(dorso, -1)), diestra);      // hacia el pulgar
    // La palma, de la muñeca a los nudillos, por el lado de `dorso`.
    pieza(suma(suma(m, dorso, R + .5), dedos, -4.4), dedos, e, dorso,
      [[0, .02, .02], [.4, 2.3, 1.2], [2.5, 3.5, 1.6], [5.5, 3.8, 1.5], [7, 3.6, 1.1, -.5], [7.6, .02, .02, -.8]], { cuadrado: 2.6 });
    // Un punto alrededor de la cuerda: 0°, en la palma; 90°, por delante; 180°, en el lado contrario.
    const vuelta = (alto, a, r) => suma(suma(suma(m, e, alto), dorso, Math.cos(a * RAD) * r), dedos, Math.sin(a * RAD) * r);
    [[-2.75, .85, 205], [-.95, .98, 222], [.95, 1.02, 226], [2.8, .95, 215]].forEach(([alto, grueso, hasta]) => {
      const pts = [];
      for (let g = 0; g <= 9; g++) { const a = 35 + (hasta - 35) * g / 9; pts.push(vuelta(alto, a, R + (a < 90 ? .35 : 0))); }
      tubo(pts, grueso, MADERA, 8);
    });
    // El pulgar: sale del talón de la palma, cruza la cuerda por el lado de la muñeca y
    // descansa por fuera del índice y el corazón, sin asomar por encima del puño.
    const pulgar = [[-.2, -20, R + .3], [1, -48, R + .6], [2, -80, R + .7], [2.3, -108, R + 1.2], [1.9, -132, R + 1.9], [1.2, -154, R + 2], [.4, -174, R + 2]]
      .map(([alto, a, r]) => vuelta(alto, a, r));
    tubo(pulgar, [1.5, 1.6, 1.4, 1.25, 1.2, 1.15, .95], MADERA, 10);
  }

  // ---------- WebGL ----------

  const VERTICES = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec4 v;
  uniform mat3 gira; uniform vec3 centro; uniform vec4 lente; uniform vec2 luz; uniform bool sombra; uniform mat3 aLuz; uniform vec3 caja;
  out vec3 vP, vN, vC; out vec4 vV;
  void main(){
    vP = gira * (p - centro); vN = gira * n; vC = c; vV = v;
    if (sombra) { vec3 q = aLuz * vP; gl_Position = vec4(q.xy / caja.x, -(q.z - caja.y) / caja.z, 1.); return; }
    // lente: escala en x e y (ya en unidades de recorte) y el desplazamiento.
    float w = (520. - vP.z) / 520.;
    gl_Position = vec4(vP.xy * lente.xy + lente.zw * w, (-vP.z / 400.) * w, w);
  }`;
  const PIXELES = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vP, vN, vC; in vec4 vV; out vec4 sale;
  uniform bool sombra, pared; uniform mat3 aLuz; uniform vec3 caja, fondo; uniform vec4 lente; uniform sampler2DShadow mapa;
  float azar(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(azar(i), azar(i + vec3(1,0,0)), f.x), mix(azar(i + vec3(0,1,0)), azar(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(azar(i + vec3(0,0,1)), azar(i + vec3(1,0,1)), f.x), mix(azar(i + vec3(0,1,1)), azar(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // Cuánta luz llega: la media de varias muestras en un disco, para que el borde sea suave.
  float llega(vec3 p, float radio, int n, float margen){
    vec3 q = aLuz * p; float s = 0.;
    for (int i = 0; i < n; i++) {
      float r = sqrt((float(i) + .5) / float(n)) * radio, a = float(i) * 2.39996;
      vec2 t = (q.xy + r * vec2(cos(a), sin(a))) / caja.x * .5 + .5;
      s += texture(mapa, vec3(t, -(q.z + margen - caja.y) / caja.z * .5 + .5));
    }
    return s / float(n);
  }
  void main(){
    if (sombra) return;
    vec3 L = vec3(aLuz[0].z, aLuz[1].z, aLuz[2].z);
    if (pared) {
      // vC.z: 1 en el suelo, que va un punto más oscuro que la pared.
      float l = llega(vP, mix(3.2, 2.4, vC.z), 40, 1. + vC.z);
      vec2 q = (vP.xy * lente.xy * 520. / (520. - vP.z) + lente.zw) * .8; float brillo = 1. - .13 * dot(q, q);
      // vV.x: lo que le falta al suelo, si se está yendo; por detrás se ve la pared.
      sale = vec4(fondo * brillo * mix(1., .93, vC.z) * mix(mix(.80, .72, vC.z), 1., l), 1. - vV.x); return;
    }
    vec3 N = normalize(vN), V = normalize(vec3(0, 0, 520) - vP);
    if (dot(N, V) < 0.) N = -N;
    vec3 base = vC;
    if (vV.w > .5) {
      float aro = ruido(vec3(vV.x * .9, vV.y * .07, vV.z * .9)) * 5.;
      float fina = ruido(vec3(vV.x * 5., vV.y * .25, vV.z * 5.));
      base *= .93 + .10 * smoothstep(.25, .75, abs(fract(aro) - .5) * 2.) + .06 * (fina - .5);
    }
    float luz = max(dot(N, L), 0.) * llega(vP + N * .5, .9, 12, .5);
    float cielo = .5 + .5 * N.y;
    vec3 col = base * (mix(vec3(.40, .35, .33), vec3(.58, .56, .55), cielo) + luz * vec3(.74, .70, .64));
    float nv = max(dot(N, V), 0.);
    col *= mix(.62, 1., smoothstep(0., .45, nv));
    col += luz * .20 * pow(max(dot(N, normalize(L + V)), 0.), 38.);
    sale = vec4(col, 1.);
  }`;

  const MAPA = 2048;
  let construido = null, G = null, sinWebGL = false;
  function preparar() {
    if (G || sinWebGL) return G;
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) { sinWebGL = true; return null; }
    const prog = gl.createProgram();
    for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PIXELES]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fuente);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('Maniquí:', gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { sinWebGL = true; return null; }
    gl.useProgram(prog);
    const u = {};
    for (const n of ['gira', 'centro', 'lente', 'sombra', 'pared', 'aLuz', 'caja', 'fondo', 'mapa']) u[n] = gl.getUniformLocation(prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    let desde = 0;
    [3, 3, 3, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, POR_VERTICE * 4, desde * 4); desde += n; });
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAPA, MAPA);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST);
    // Si el móvil quita el contexto (al volver de otra app), se crea otro en el siguiente dibujo.
    cv.addEventListener('webglcontextlost', () => { G = null; });
    return (G = { cv, gl, u, fb, tex });
  }

  // La luz va con la cámara, arriba a la izquierda: la sombra cae siempre en la
  // pared, abajo a la derecha, se mire desde donde se mire.
  const LUZ = unit([-.42, .66, 1]);
  const A_LUZ = (() => { const x = unit(cruz([0, 1, 0], LUZ)), y = cruz(LUZ, x); return [0, 1, 2].flatMap(i => [x[i], y[i], LUZ[i]]); })();

  // El suelo, en cuadros (uno grande se deformaría con la perspectiva), y por debajo de la pared.
  function piso(centro, y, hay) {
    const N = 22, A = 34, base = nV;
    reservar((N + 1) ** 2, 2 * N * N);
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) vertice(centro[0] + (i - N / 2) * A, y, centro[2] + (j - N / 2) * A, [0, 0, 1], 1 - hay, 0, 0, 0);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = base + i * (N + 1) + j;
      for (const n of [a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1]) indices[nI++] = n;
    }
  }

  // Pinta en `ctx` (w × h). `mundo`: { P, lados, manos, tubos }, y si los hay `suelo` (su altura) con
  // `haySuelo` (de 0 a 1: si no está entero, se transparenta), `otros` (los portores: { P, lados, manos,
  // color }) y `paredes` ([de, a], de canto). `cam`: { giro, alto, centro, esc (píxeles por unidad), cx, cy,
  // caja }. `fondo`: el color de la pared.
  function pintar(ctx, w, h, mundo, cam, fondo) {
    // En pantallas de poca densidad se pinta al doble y se reduce, para que el borde no salga dentado.
    const destino = [w, h], doble = w < 560 ? 2 : 1;
    w *= doble; h *= doble;
    cam = { ...cam, esc: cam.esc * doble, cx: cam.cx * doble, cy: cam.cy * doble };
    const g = preparar();
    if (!g || g.gl.isContextLost()) return false;
    const { cv, gl, u, fb, tex } = g;
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }

    // La figura y su primer plano pintan el mismo mundo: se construye una vez.
    if (construido !== mundo) {
      nV = nI = semilla = 0;
      cuerpo(mundo);
      for (const o of mundo.otros || []) { vestir(o.color); cuerpo(o); }
      vestir(null);
      for (const [a, b] of mundo.paredes || []) {
        const v = resta(b, a), largo = Math.hypot(...v);
        pieza(suma(a, [-2.4, 0, 0]), unit(v), [0, 0, 1], [1, 0, 0], [[0, 42, 1.6], [1, 42.5, 2], [largo - 1, 42.5, 2], [largo, 42, 1.6]], { color: [.98, .93, .86], veta: 0, cuadrado: 9, lados: 32 });
      }
      for (const t of mundo.tubos) tubo(t.pts, t.r, t.color.map(c => c / 255));
      construido = mundo;
    }
    const deCuerpo = nI, vertices = nV;

    const cg = Math.cos(cam.giro * RAD), sg = Math.sin(cam.giro * RAD), ch = Math.cos(cam.alto * RAD), sh = Math.sin(cam.alto * RAD);
    const filas = [[cg, 0, sg], [sg * sh, ch, -cg * sh], [-sg * ch, sh, cg * ch]];
    // La pared, siempre de cara a la cámara y justo detrás de lo que quede más lejos.
    let lejos = 0;
    for (const j in mundo.P) lejos = Math.min(lejos, punto(filas[2], resta(mundo.P[j], cam.centro)));
    // Con suelo, siempre a la misma distancia: así la esquina no se mueve con el cuerpo.
    const conSuelo = typeof mundo.suelo === 'number' && cam.centro[1] + 520 * sh > mundo.suelo + 6;
    const hay = conSuelo ? mundo.haySuelo : 0;
    if (conSuelo && cam.caja) lejos += (-(cam.caja[0] * ch + (cam.centro[1] - mundo.suelo) * Math.abs(sh)) - 6 - lejos) * hay;
    const z = Math.max(lejos - 24, -230), k = (520 - z) / 520;
    const medio = Math.max(w, h) / cam.esc * k;
    // Coordenadas de la pared, en los ejes de la cámara: se deshace el giro para usar el mismo sombreador.
    const alMundo = q => suma(cam.centro, [0, 1, 2].map(i => filas[0][i] * q[0] + filas[1][i] * q[1] + filas[2][i] * q[2]));
    const x0 = (w / 2 - cam.cx) / cam.esc * k, y0 = (cam.cy - h / 2) / cam.esc * k;
    reservar(4, 2);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
      vertice(...alMundo([x0 + a * medio, y0 + b * medio, z]), [0, 0, 0], 0, 0, 0, 0);
    for (const n of [0, 1, 2, 0, 2, 3]) indices[nI++] = vertices + n;
    if (conSuelo) piso(cam.centro, mundo.suelo, hay);
    const delFondo = nI - deCuerpo;

    gl.bufferData(gl.ARRAY_BUFFER, datos.subarray(0, nV * POR_VERTICE), gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices.subarray(0, nI), gl.DYNAMIC_DRAW);
    nV = vertices;                         // la pared no se guarda: cambia con la cámara
    nI = deCuerpo;
    gl.uniformMatrix3fv(u.gira, false, [0, 1, 2].flatMap(i => filas.map(f => f[i])));
    gl.uniform3fv(u.centro, cam.centro);
    gl.uniformMatrix3fv(u.aLuz, false, A_LUZ);
    gl.uniform3f(u.caja, Math.hypot(w, h) / cam.esc / 2 + Math.abs(z) * .9 + Math.hypot(x0, y0), 0, 420);
    gl.uniform4f(u.lente, 2 * cam.esc / w, 2 * cam.esc / h, 2 * cam.cx / w - 1, 1 - 2 * cam.cy / h);
    gl.uniform3fv(u.fondo, fondo.map(c => c / 255));
    gl.uniform1i(u.mapa, 0);

    // Primero, lo que ve la luz; luego, lo que ve la cámara.
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, MAPA, MAPA);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(u.sombra, 1);
    gl.uniform1i(u.pared, 0);
    gl.drawElements(gl.TRIANGLES, deCuerpo, gl.UNSIGNED_INT, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(u.sombra, 0);
    gl.drawElements(gl.TRIANGLES, deCuerpo, gl.UNSIGNED_INT, 0);
    gl.uniform1i(u.pared, 1);
    if (hay && hay < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
    gl.drawElements(gl.TRIANGLES, delFondo, gl.UNSIGNED_INT, deCuerpo * 4);
    gl.disable(gl.BLEND);
    ctx.drawImage(cv, 0, cv.height - h, w, h, 0, 0, ...destino);
    return true;
  }

  return { pintar };
})();
