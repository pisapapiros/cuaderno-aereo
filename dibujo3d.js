// Prueba: el dibujo en 3D.
//
// Pinta las mismas poses que el dibujo plano (dibujos.js), con la misma
// animación (estadoDibujo, en app.js), pero en un <canvas> y con una cámara
// que se gira arrastrando. No hay modelos 3D: cada pose plana se «levanta»:
//
// - De perfil, los dos lados del cuerpo coinciden en el dibujo. En 3D el lado
//   I se adelanta (hacia quien mira) y el D se atrasa, a lo ancho de hombros y
//   caderas; cada brazo y cada pierna va en el plano de su hombro o su cadera.
// - De frente, el cuerpo ya está abierto en el plano del dibujo y se queda ahí.
// - Entre uno y otro (un paso de perfil a frente) se mezcla según lo
//   separados que estén los hombros en el dibujo.
//
// El aparato sigue al cuerpo: un punto atado a una articulación toma su
// profundidad, una correa que acaba en una mano cuelga en el plano de esa
// mano, y la barra del trapecio de perfil (un punto) pasa a ser una barra de
// verdad, con una cuerda a cada lado.
//
// Lo que el dibujo plano no dice, lo dicen dos cosas:
//
// - Una extremidad acortada en el dibujo (un muslo de frente, sentada en la
//   barra) sale hacia quien mira, lo justo para medir lo de siempre. De
//   perfil, la del lado D se va hacia el fondo. La segunda parte (pierna o
//   antebrazo) sigue a la primera, salvo que así la rodilla se doblara al
//   revés: entonces va hacia atrás (rodillas dobladas en la colgada).
// - `profundidad` en el fotograma (ver dibujos.js) saca del plano del dibujo
//   brazos, piernas o el tronco: es lo que da volumen a los dibujos de frente.
//
// Ejes: x a la derecha, y hacia arriba, z hacia quien mira. Con la cámara a 0°
// se ve lo mismo que en el dibujo plano, salvo lo que `profundidad` saca del
// plano, que se ve un poco más corto, como se vería de verdad.

const Dibujo3D = (() => {
  const HOMBRO = 9, CADERA = 6, TRAPECIO = 9.5;
  const SUELO = -117;                      // el y = 237 del dibujo plano
  const DIST = 520;                        // distancia de la cámara: perspectiva suave
  const ANCHO = 232;                       // unidades del dibujo que caben a lo ancho
  // Vista de tres cuartos: giro y altura en grados, sin zoom. x e y llevan el
  // centro del dibujo a otro sitio al hacer zoom (en anchos del lienzo).
  const VISTA = { giro: -34, alto: 14, zoom: 1, x: 0, y: 0 };
  const ZOOM = 4;                          // el zoom máximo
  const RAD = Math.PI / 180;
  const CLAVE = 'cuaderno-aereo-3d', CLAVE_DIBUJO = 'cuaderno-aereo-dibujo';

  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const de2D = (p, z = 0) => [p[0] - 100, 120 - p[1], z];
  const dist2D = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Gira v un ángulo t (en radianes) alrededor del eje unitario e.
  const rotar = (v, e, t) => {
    const c = Math.cos(t), s = Math.sin(t), k = (e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) * (1 - c), x = cruz(e, v);
    return [0, 1, 2].map(i => v[i] * c + x[i] * s + e[i] * k);
  };

  // ---------- De la pose plana a 3D ----------

  // Cuánto se acorta en el dibujo un hueso, o sea, cuánto sale del plano (de 0 a 1).
  const acortado = (a, b, largo) => {
    const r = Math.min(1, dist2D(a, b) / (largo * .995));
    return Math.sqrt(1 - r * r);
  };
  // La rodilla no se dobla al revés: si la pierna saliera más que el muslo, va hacia atrás (-1).
  // Con un margen: si salen lo mismo (una pierna estirada hacia un lado), no hay rodilla doblada.
  const haciaDonde = (muslo, pierna) => pierna > muslo + .04 ? -1 : 1;
  // Entre dos fotogramas, si la pierna pasa de salir hacia un lado a salir hacia el otro, lo hace
  // poco a poco. (Solo el maniquí: en un cuerpo con bulto, el salto se nota.)
  function rodillasEntre({ fig, i, j, k }, espejo, campo = null) {
    if (i === j || typeof MEDIDAS === 'undefined') return null;
    const signo = (g, l) => {
      const f = campo ? g[campo] : g;
      const muslo = acortado(f.cadera, f['rodilla' + l], MEDIDAS.muslo), pierna = acortado(f['rodilla' + l], f['pie' + l], MEDIDAS.pierna);
      return pierna < .15 ? null : haciaDonde(muslo, pierna);
    };
    const de = l => {
      const otro = l === 'I' ? 'D' : 'I';
      const a = signo(fig.fotogramas[i], espejo && k >= .5 ? otro : l), b = signo(fig.fotogramas[j], espejo && k < .5 ? otro : l);
      return (a ?? b ?? 1) * (1 - k) + (b ?? a ?? 1) * k;
    };
    return { I: de('I'), D: de('D') };
  }

  function levantar(pose, profundidad = {}, HOMBRO_Z = HOMBRO, CADERA_Z = CADERA, rodillas = null, fondo = null) {
    const hI = pose.hombroI || pose.cuello, hD = pose.hombroD || pose.cuello;
    const abierto = Math.min(1, dist2D(hI, hD) / (2 * HOMBRO));
    const perfil = 1 - abierto;
    // Un poco de profundidad también de frente, para saber qué lado va delante.
    // Con las medidas en negativo, el lado que queda hacia quien mira es el D (`vuelta: -1`).
    const zH = HOMBRO_Z * perfil + 2 * abierto, zC = CADERA_Z * perfil + 2 * abierto, lejos = 2 * abierto - 1;
    const [ladoI, ladoD] = CADERA_Z < 0 ? [lejos, 1] : [1, lejos];
    // De frente, cada cadera se separa hacia su hombro.
    const k = Math.abs(CADERA_Z) / (2 * HOMBRO), lat = [(hI[0] - hD[0]) * k, (hI[1] - hD[1]) * k];
    const c = pose.cadera;
    const P = {
      cabeza: de2D(pose.cabeza), cuello: de2D(pose.cuello), cadera: de2D(c),
      espalda: de2D(pose.espalda || [(pose.cuello[0] + c[0]) / 2, (pose.cuello[1] + c[1]) / 2]),
      centroHombros: de2D([(hI[0] + hD[0]) / 2, (hI[1] + hD[1]) / 2]),
      hombroI: de2D(hI, zH), codoI: de2D(pose.codoI, zH), manoI: de2D(pose.manoI, zH),
      hombroD: de2D(hD, -zH), codoD: de2D(pose.codoD, -zH), manoD: de2D(pose.manoD, -zH),
      caderaI: de2D([c[0] + lat[0], c[1] + lat[1]], zC), rodillaI: de2D(pose.rodillaI, zC), pieI: de2D(pose.pieI, zC),
      caderaD: de2D([c[0] - lat[0], c[1] - lat[1]], -zC), rodillaD: de2D(pose.rodillaD, -zC), pieD: de2D(pose.pieD, -zC)
    };

    // Lo acortado en el dibujo sale del plano: hacia quien mira, o hacia el
    // fondo el lado D de perfil (entre medias, según lo abierto del dibujo).
    const fuera = (a, b, largo) => largo * acortado(a, b, largo);
    if (typeof MEDIDAS !== 'undefined') {
      for (const [raiz, medio, fin, l1, l2, lado, pierna] of [
        [hI, 'codoI', 'manoI', MEDIDAS.brazo, MEDIDAS.antebrazo, ladoI, false],
        [hD, 'codoD', 'manoD', MEDIDAS.brazo, MEDIDAS.antebrazo, ladoD, false],
        [c, 'rodillaI', 'pieI', MEDIDAS.muslo, MEDIDAS.pierna, ladoI, true],
        [c, 'rodillaD', 'pieD', MEDIDAS.muslo, MEDIDAS.pierna, ladoD, true]]) {
        const z1 = lado * fuera(raiz, pose[medio], l1), z2 = fuera(pose[medio], pose[fin], l2);
        const s2 = !pierna ? 1 : rodillas ? rodillas[fin.slice(-1)] : haciaDonde(Math.abs(z1) / l1, z2 / l2);
        P[medio][2] += z1;
        P[fin][2] += z1 + lado * s2 * z2;
        if (Math.abs(s2) < 1) P[fin] = suma(P[medio], unit(resta(P[fin], P[medio])), l2);
      }
    }

    // `profundidad`: grados que sale del plano del dibujo cada extremidad
    // (alrededor del hombro o la cadera) o el tronco con la cabeza y los brazos
    // (alrededor de la cadera). Positivo, hacia quien mira: de frente, hacia
    // delante. Gira alrededor del eje del plano que es perpendicular a la pieza,
    // así que la pieza no cambia de medida.
    const girar = (grados, o, hacia, piezas) => {
      if (!grados) return;
      const d = resta(P[hacia], o);
      let e = unit([d[1], -d[0], 0]);
      if (!e[0] && !e[1]) e = [-1, 0, 0];
      for (const j of piezas) P[j] = suma(o, rotar(resta(P[j], o), e, grados * RAD));
    };
    const pr = profundidad || {};
    girar(pr.brazoI, P.hombroI, 'manoI', ['codoI', 'manoI']);
    girar(pr.brazoD, P.hombroD, 'manoD', ['codoD', 'manoD']);
    girar(pr.piernaI, P.caderaI, 'pieI', ['rodillaI', 'pieI']);
    girar(pr.piernaD, P.caderaD, 'pieD', ['rodillaD', 'pieD']);
    girar(pr.tronco, P.cadera, 'cuello',
      ['espalda', 'cuello', 'cabeza', 'centroHombros', 'hombroI', 'codoI', 'manoI', 'hombroD', 'codoD', 'manoD']);
    // Rueda Cyr: las manos y los pies que la agarran van a su profundidad.
    for (const fin in fondo) {
      const [z, cuenta] = fondo[fin], l = fin.slice(-1), mano = fin.startsWith('mano');
      const raiz = P[(mano ? 'hombro' : 'cadera') + l], medio = P[(mano ? 'codo' : 'rodilla') + l];
      medio[2] += ((raiz[2] + z) / 2 - medio[2]) * cuenta;
      P[fin][2] += (z - P[fin][2]) * cuenta;
    }
    return P;
  }

  // Piezas del cuerpo: [desde, hasta, radio al principio, radio al final, sesgo].
  // El sesgo adelanta o atrasa la pieza al ordenar por profundidad (el tronco
  // tapa el centro de la línea de hombros y de caderas).
  const CUERPO = [
    ['cadera', 'caderaI', 4.6, 4.4, -1], ['cadera', 'caderaD', 4.6, 4.4, -1],
    ['centroHombros', 'hombroI', 3.6, 3.6, -1], ['centroHombros', 'hombroD', 3.6, 3.6, -1],
    ['cuello', 'cabeza', 2.8, 2.8, -2],
    ['hombroI', 'codoI', 3.0, 2.6, 0], ['codoI', 'manoI', 2.6, 2.1, 0],
    ['hombroD', 'codoD', 3.0, 2.6, 0], ['codoD', 'manoD', 2.6, 2.1, 0],
    ['caderaI', 'rodillaI', 4.3, 3.4, 0], ['rodillaI', 'pieI', 3.3, 2.4, 0],
    ['caderaD', 'rodillaD', 4.3, 3.4, 0], ['rodillaD', 'pieD', 3.3, 2.4, 0]
  ];
  const TRONCO = [5.4, 6.2];               // radios del tronco, en la cadera y en el cuello
  // Un muñeco entero: las piezas de CUERPO y el tronco, que va de una pieza con
  // la espalda recta y en cuatro trozos si se arquea o se redondea (`arco` en
  // dibujos.js): la curva pasa por `espalda` a mitad de camino.
  // Con `trozos`, brazos y piernas van en trozos cortos: así se ordenan bien con
  // una tela que los rodea (ver «Telas»), que por un lado pasa por delante y por
  // el otro por detrás.
  function piezas(P, color, trozos = false) {
    const lista = trozos ? CUERPO.flatMap(([a, b, ra, rb, sesgo]) => trocear(P[a], P[b], ra, rb, 6).map(t => ({ ...t, sesgo, color, contorno: 1.2 })))
      : CUERPO.map(([a, b, ra, rb, sesgo]) => ({ a: P[a], b: P[b], ra, rb, sesgo, color, borde: true }));
    const centro = suma(P.cadera, resta(P.cuello, P.cadera), .5), desvio = resta(P.espalda, centro);
    const n = trozos ? 8 : Math.hypot(...desvio) > .5 ? 4 : 1;
    const en = t => suma(suma(P.cadera, resta(P.cuello, P.cadera), t), desvio, 4 * t * (1 - t));
    const radio = t => TRONCO[0] + (TRONCO[1] - TRONCO[0]) * t;
    for (let i = 0; i < n; i++) {
      lista.push({ a: en(i / n), b: en((i + 1) / n), ra: radio(i / n), rb: radio((i + 1) / n), sesgo: 0, color, ...(trozos ? { contorno: 1.2 } : { borde: true }) });
    }
    return lista;
  }
  // Una cápsula en trozos de `largo` como mucho.
  function trocear(a, b, ra, rb, largo) {
    const n = Math.max(1, Math.round(Math.hypot(...resta(b, a)) / largo)), v = resta(b, a);
    return Array.from({ length: n }, (_, i) => ({ a: suma(a, v, i / n), b: suma(a, v, (i + 1) / n),
      ra: ra + (rb - ra) * i / n, rb: ra + (rb - ra) * (i + 1) / n }));
  }
  // Cuánto va por detrás el contorno de un trozo: más si el trozo viene de frente,
  // para no tapar a los que le siguen.
  const trasero = dz => 1.4 + 2 * Math.abs(dz);
  const ATADAS = ['manoI', 'manoD', 'pieI', 'pieD', 'rodillaI', 'rodillaD', 'codoI', 'codoD',
    'cadera', 'cuello', 'hombroI', 'hombroD', 'cabeza'];

  // Un punto del aparato: si coincide con una articulación, va con ella (y
  // toma su profundidad); si está cerca, toma parte de su profundidad.
  function resolver(q, pose, P) {
    let mejor = null, d = 6;
    for (const j of ATADAS) {
      if (!pose[j]) continue;
      const dj = dist2D(q, pose[j]);
      if (dj < d) { d = dj; mejor = j; }
    }
    if (!mejor) return { p: de2D(q), j: null };
    if (d < 0.6) return { p: P[mejor], j: mejor };
    return { p: de2D(q, P[mejor][2] * (1 - d / 6)), j: null };
  }

  // ---------- Pelo ----------
  //
  // De salida, media melena ondulada, hasta los hombros y sin flequillo; en los
  // ajustes de la app (ajustes.js) se cambia con `peinar()`. Cada mechón sale
  // de un punto del cuero cabelludo, baja pegado a la cabeza hasta donde la
  // cabeza deja de estar debajo y desde ahí cuelga recto: el pelo cae siempre
  // hacia el suelo, también cabeza abajo. Los rizos son bolitas en espiral a lo
  // largo del mechón, que se abre un poco hacia las puntas; el pelo liso y el
  // recogido van en cápsulas seguidas, sin onda.
  //
  // Para dejar la cara despejada hay que saber hacia dónde mira la cabeza. Los
  // dibujos no lo dicen, pero siguen un convenio: de perfil miran hacia donde
  // estaba la derecha al empezar (tronco − 90° en `postura`) y giran con el
  // cuerpo; de frente miran siempre hacia quien mira el dibujo, también cabeza
  // abajo (en la cruz de espalda, por ejemplo, las telas que se cruzan por
  // detrás de la espalda van dibujadas detrás del cuerpo). Con el lado I
  // delante, de perfil sale de arriba × (hombro I − hombro D); de frente esa
  // cuenta da la vuelta al ponerse cabeza abajo, así que nunca se deja que mire
  // hacia el fondo. Una figura que mira al revés del convenio lleva
  // `miraAlOtroLado` en dibujos.js, y llega aquí como `mira` (1 o −1, y entre
  // medias al pasar de una a otra en un combo: la cabeza gira poco a poco).

  const CABEZA = 10.5;
  const azar = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const horizontal = v => [v[0], 0, v[2]];
  const por = (v, k) => v.map(c => c * k);
  const ABAJO = [0, -1, 0];

  // El peinado, y lo que hace cada opción. Las mismas claves están en
  // `OPCIONES_PELO` (ajustes.js), con su nombre.
  let peinado = { forma: 'suelto', largo: 'media', textura: 'ondulado', volumen: 'normal', flequillo: 'no' };
  // Suelto: hasta dónde baja la punta en la nuca, desde el centro de la cabeza con
  // la cabeza derecha, y cuánto se acorta a los lados, en lo alto y al azar.
  // `cola` es lo que mide la coleta o la trenza.
  const LARGOS = {
    corto: { nuca: 10, lados: 3, capas: 3, varia: 1.6, cola: 17 },
    media: { nuca: 19.5, lados: 8.5, capas: 5.5, varia: 2.4, cola: 28 },
    largo: { nuca: 38, lados: 13, capas: 9, varia: 4, cola: 44 }
  };
  // Cuánto se aparta la onda del mechón (en 0, liso), cada cuánto da la vuelta y
  // cada cuánto va una bolita.
  const TEXTURAS = {
    liso: { onda: 0, vuelta: 10, paso: 3 },
    ondulado: { onda: 1, vuelta: 10, paso: 2.4 },
    rizado: { onda: 2.6, vuelta: 7, paso: 1.9 }
  };
  // Cuánto se separa el pelo de la cabeza, cuánto se abre hacia las puntas y lo gordo que va.
  const VOLUMENES = {
    poco: { capa: .2, abre: .2, grosor: .85 },
    normal: { capa: .9, abre: 1.2, grosor: 1 },
    mucho: { capa: 2.4, abre: 4, grosor: 1.2 }
  };
  // Dónde se recoge: hacia arriba y hacia delante (negativo, hacia la nuca).
  const NUDOS = { coleta: [.5, -.87], trenza: [-.05, -1], mono: [.8, -.6] };
  // El nacimiento del pelo recogido y del rapado: un círculo alrededor de la
  // coronilla que pasa por la frente, por encima de las orejas y por la nuca. El eje
  // va echado hacia atrás, y ABERTURA es lo que se abre a su alrededor.
  const CORONILLA = [.77, -.64], ABERTURA = 80 * RAD;

  // Las raíces, repartidas por la cabeza (en sus propios ejes: arriba, delante,
  // lado). Sin flequillo: por delante solo salen de lo alto de la cabeza, y
  // esos mechones se peinan hacia atrás. `cuelga` es hasta dónde baja la punta.
  // El corte va en V: en el centro de la nuca la media melena roza los hombros
  // (que quedan a 19) y se acorta en línea recta hacia los lados. Y a capas:
  // cuanto más alta sale la raíz, más arriba acaba, y cada mechón varía un
  // poco, para que el borde no sea recto.
  function raices({ forma, largo, volumen }) {
    if (forma !== 'suelto') return nacimiento(forma === 'rapado');
    const capa = CABEZA + VOLUMENES[volumen].capa, { nuca, lados, capas, varia } = LARGOS[largo];
    const lista = [], N = 52, oro = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const arriba = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - arriba * arriba);
      const delante = r * Math.cos(i * oro), lado = r * Math.sin(i * oro);
      if (!(arriba > .85 || (delante < .15 && arriba > -.35))) continue;
      const v = delante <= 0 ? Math.abs(lado) / (Math.hypot(lado, delante) || 1) : 1;   // 0 en la nuca, 1 a los lados
      const cuelga = nuca - lados * v - capas * Math.max(0, arriba) + varia * (azar(i, 1) - .5);
      const mide = capa * Math.asin(Math.max(0, arriba)) + cuelga - Math.max(0, -arriba) * capa;
      lista.push({ arriba, delante, lado, largo: mide, fase: azar(i, 2) * 2 * Math.PI, gordo: azar(i, 3) });
    }
    return lista;
  }
  // Recogido, las raíces van en fila por el nacimiento: de ahí al nudo, los
  // mechones ya cubren la cabeza. Rapado, llenan todo lo de dentro.
  function nacimiento(lleno) {
    const [a, d] = CORONILLA, n = lleno ? 300 : 48, oro = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: n }, (_, i) => {
      const t = lleno ? Math.acos(1 - (1 - Math.cos(ABERTURA)) * (i + .5) / n) : ABERTURA, g = lleno ? i * oro : i / n * 2 * Math.PI;
      const c = Math.cos(t), s = Math.sin(t) * Math.cos(g);
      return { arriba: a * c - d * s, delante: d * c + a * s, lado: Math.sin(t) * Math.sin(g) };
    });
  }
  let mechones = raices(peinado);

  function pelo(P, mira = 1) {
    const { forma, flequillo } = peinado, vol = VOLUMENES[peinado.volumen], capa = CABEZA + vol.capa;
    const H = P.cabeza, arriba = unit(resta(P.cabeza, P.cuello));
    const f = cruz(resta(P.cuello, P.cadera), resta(P.hombroI, P.hombroD));
    f[2] = Math.abs(f[2]);              // nunca de espaldas a quien mira (ver arriba)
    let delante = resta(f, por(arriba, punto(f, arriba)));
    delante = Math.hypot(...delante) > 1e-3 ? unit(delante) : unit(cruz(arriba, [0, 0, 1]));
    if (mira !== 1) {
      // Gira la cara alrededor del eje de la cabeza: media vuelta con mira = −1.
      const a = (1 - mira) * Math.PI / 2;
      delante = unit(suma(por(delante, Math.cos(a)), cruz(arriba, delante), Math.sin(a)));
    }
    const lado = cruz(arriba, delante), haciaDelante = horizontal(delante);
    const hacia = (a, d, l = 0) => unit(suma(suma(por(arriba, a), delante, d), lado, l));
    const pelos = [];

    // Por dónde cae un mechón que sale hacia `d`, a `radio` del centro de la
    // cabeza. Si la raíz mira hacia arriba, baja pegado a la cabeza hasta su
    // «ecuador» (el de la gravedad) y de ahí cuelga; los de delante (`frente`) se
    // apartan hacia atrás para no taparle la cara. Al llegar al suelo, se
    // extiende por él. `en(s, onda)` es el punto a una distancia s de la raíz.
    const caida = (d, radio, frente = 0) => {
      let e = null, arco = 0;
      if (d[1] > 0) {
        let h = suma(horizontal(d), haciaDelante, -1.2 * Math.max(0, frente));
        if (Math.hypot(...h) < .05) h = por(haciaDelante, -1);
        if (Math.hypot(...h) < .05) h = [1, 0, 0];
        e = unit(h);
        arco = radio * Math.acos(limitar(punto(d, e), -1, 1));
      }
      const fuera = e || (Math.hypot(...horizontal(d)) > .05 ? unit(horizontal(d)) : [0, 0, 0]);
      const inicio = suma(H, e || d, radio);
      return { arco, fuera, en: (s, abre = 0, onda = 0) => {
        if (s < arco) return suma(H, unit(suma(por(d, 1 - s / arco), e, s / arco)), radio + onda);
        const t = s - arco, c = suma(suma(inicio, ABAJO, t), fuera, abre * Math.min(1, t / 20));
        const sobra = SUELO + 2 - c[1];
        return sobra > 0 ? suma([c[0], SUELO + 2, c[2]], fuera, sobra) : c;
      } };
    };
    // Un mechón liso: cápsulas seguidas por los puntos, con el radio que diga `r(k)`. Con
    // `bulto` va sombreado, para que se distingan los que se cruzan (la trenza, el moño).
    const hebra = (pts, r, bulto = false) => {
      for (let i = 1; i < pts.length; i++)
        pelos.push({ a: pts[i - 1], b: pts[i], ra: r((i - 1) / (pts.length - 1)), rb: r(i / (pts.length - 1)), color: 'pelo', pelo: !bulto });
    };
    const tramos = (n, en) => Array.from({ length: n + 1 }, (_, i) => en(i / n));
    // Un mechón suelto o de la coleta, con la textura elegida: `en(s, giro, k)` es
    // el punto a una distancia s, y `giro`, por dónde va la onda.
    const mechon = (largo, fase, grosor, en) => {
      const { onda, vuelta, paso } = TEXTURAS[peinado.textura];
      // Las puntas, más finas: así el borde se deshilacha en vez de acabar en bloque.
      const r = k => grosor * (1 - .45 * k ** 1.5);
      if (!onda) { hebra(tramos(Math.max(2, Math.ceil(largo / paso)), k => en(k * largo, 0, k)), r); return; }
      for (let s = 0; s <= largo; s += paso)
        pelos.push({ c: en(s, fase + s * 2 * Math.PI / vuelta, s / largo), r: r(s / largo), color: 'pelo', rizo: true });
    };
    const { onda } = TEXTURAS[peinado.textura];
    const ondular = (c, giro, k, cuanto = 1) => {
      const amp = onda * (.25 + .6 * k) * cuanto;
      return [c[0] + amp * Math.cos(giro), c[1], c[2] + amp * Math.sin(giro)];
    };

    if (forma === 'rapado') {
      // Al uno: motas pegadas al cuero cabelludo.
      for (const m of mechones) pelos.push({ c: suma(H, hacia(m.arriba, m.delante, m.lado), CABEZA - .6), r: 1.5, color: 'pelo', pelo: true });
      return pelos;
    }

    if (forma === 'suelto') {
      for (const m of mechones) {
        const { arco, en } = caida(hacia(m.arriba, m.delante, m.lado), capa, m.delante);
        // Ondas amplias y suaves, con poco volumen.
        mechon(m.largo, m.fase, (2.9 + .4 * m.gordo) * vol.grosor, (s, giro, k) =>
          s < arco ? en(s, 0, .3 * onda * Math.sin(giro)) : ondular(en(s, vol.abre), giro, k));
      }
    } else {
      // Recogido: el pelo va tirante, pegado a la cabeza, de la raíz al nudo.
      const nudo = hacia(...NUDOS[forma]);
      for (const m of mechones) {
        const d = hacia(m.arriba, m.delante, m.lado), a = Math.acos(limitar(punto(d, nudo), -1, 1));
        const eje = cruz(d, nudo);
        if (Math.hypot(...eje) < 1e-3) continue;
        const e = unit(eje);
        hebra(tramos(Math.max(2, Math.ceil(a * capa / 3)), k => suma(H, rotar(d, e, a * k), CABEZA - .3 + vol.capa * .6 + k)), k => (1.5 + .8 * k) * vol.grosor);
      }
      if (forma === 'mono') {
        // El moño: el pelo enrollado, en tres vueltas cada vez más cerradas.
        const g = vol.grosor ** 2;
        for (const [alto, r, gordo] of [[1.4, 3.9, 2.5], [4, 3.1, 2.3], [6, 1.2, 2.1]])
          hebra(aro(suma(H, nudo, capa + alto * g), nudo, r * g), () => gordo * g, true);
      } else {
        // La cola sale del nudo, se despega de la cabeza y cuelga.
        const { cola } = LARGOS[peinado.largo], { fuera, arco } = caida(nudo, capa + 3.4);
        const ancho = Math.hypot(...fuera) > .5 ? unit(cruz(fuera, ABAJO)) : lado;
        const centro = s => caida(nudo, capa + .6 + 2.8 * Math.min(1, s / 5)).en(s, vol.abre);
        if (forma === 'trenza') {
          // Tres cabos que se cruzan, y las puntas sueltas por debajo de la goma.
          const g = vol.grosor, fin = cola - 5;
          for (const cabo of [0, 1, 2]) {
            hebra(tramos(Math.ceil(fin / 1.6), k => {
              const s = k * fin, giro = s * 2 * Math.PI / 13 + cabo * 2 * Math.PI / 3, abre = Math.min(1, s / 4) * (1 - .35 * k) * g;
              return suma(suma(centro(s), ancho, 2.5 * abre * Math.sin(giro)), fuera, 1.5 * abre * Math.sin(2 * giro));
            }), k => (2.4 - .8 * k) * g, true);
          }
          for (const l of [-1, 0, 1]) hebra(tramos(3, k => suma(centro(fin + k * 5), ancho, l * k * 1.6)), k => (1.7 - .9 * k) * g);
        } else {
          for (let i = 0; i < 8; i++) {
            const t = i * 2.4, r = i ? 1.2 + 1.5 * azar(i, 5) : 0;
            mechon(cola * (1 - .22 * azar(i, 4)), t * 3, 2.5 * vol.grosor, (s, giro, k) => {
              const abre = r * vol.grosor * Math.min(1, s / 9) * (1 - .3 * k);
              const c = suma(suma(centro(s), ancho, abre * Math.cos(t)), fuera, abre * Math.sin(t));
              return s < arco ? c : ondular(c, giro, k);
            });
          }
        }
      }
    }

    // El flequillo cae por la frente, pegado a la cabeza también boca abajo.
    if (flequillo === 'si') {
      for (let i = 0; i < 9; i++) {
        const x = i / 4 - 1, de = hacia(.86, .5, x * .5), a = hacia(.4 - .16 * Math.abs(x) + .1 * (azar(i, 6) - .5), .9, x * .85);
        const largo = capa * Math.acos(limitar(punto(de, a), -1, 1)), eje = unit(cruz(de, a));
        mechon(largo, i, 2.4 * vol.grosor, (s, giro, k) => suma(H, rotar(de, eje, s / capa), CABEZA + .5 * vol.capa + .25 * onda * Math.sin(giro)));
      }
    }
    return pelos;
  }

  // Un aro alrededor de un eje (lazo en la muñeca, vuelta de tela en el pie…).
  function aro(centro, eje, r, trozos = 16) {
    const e = unit(eje);
    const u = unit(cruz(e, Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), w = cruz(e, u);
    const pts = [];
    for (let n = 0; n <= trozos; n++) {
      const t = n / trozos * 2 * Math.PI;
      pts.push(suma(suma(centro, u, Math.cos(t) * r), w, Math.sin(t) * r));
    }
    return pts;
  }

  // ---------- Telas que rodean el cuerpo ----------
  //
  // Una pieza ['tela', puntos] (o 'tela2', la otra tela) no es una línea recta:
  // pasa por los puntos que se le den, pegada al cuerpo por el lado que digan
  // (por fuera de la espinilla, por debajo de la planta, por la lumbar…). Los
  // puntos están explicados al principio de dibujos.js. Con ellos se hace una
  // curva suave, en 3D, que sirve para los dos dibujos: el 3D la pinta tal cual y
  // el plano (`plano`, más abajo) la ve de frente.
  const R_TELA = 1.8, TOBILLO = 35;
  const SEGMENTOS = { muslo: ['cadera', 'rodilla', 4.3, 3.4], espinilla: ['rodilla', 'pie', 3.3, 2.4] };

  // Por dónde cae cada lado del cuerpo. `delante` y `fuera` de una pierna son los de
  // su hueso: al doblar la rodilla o abrir la cadera, giran con él. En los
  // dibujos de frente, el lado I va siempre a la izquierda, también cabeza abajo, así
  // que ahí la cuenta sale al revés (`signo`).
  // `mira` a 0: el cuerpo se da la vuelta sobre sí mismo, y no hay que corregir nada.
  // `rota`, en grados: cuánto gira la pierna hacia fuera, sobre su eje.
  function lados(P, mira = 1, rota = {}) {
    const T = unit(resta(P.cuello, P.cadera)), H = unit(resta(P.hombroI, P.hombroD));
    const f = cruz(T, H), signo = mira === 0 ? 1 : (Math.abs(f[2]) > .5 && f[2] < 0 ? -1 : 1) * (mira < 0 ? -1 : 1);
    const frente = unit(por(f, signo)), C = unit(resta(P.caderaI, P.caderaD));
    const pierna = l => {
      const s = {};
      for (const parte in SEGMENTOS) {
        const [a, b] = SEGMENTOS[parte], d = unit(resta(P[b + l], P[a + l]));
        let del = suma(por(cruz(por(d, -1), C), signo), frente, .05);
        del = unit(suma(del, d, -punto(del, d)));
        const hacia = signo * (l === 'I' ? 1 : -1);
        if (rota[l]) del = rotar(del, d, rota[l] * RAD * hacia);
        s[parte] = { d, delante: del, fuera: por(cruz(d, del), hacia) };
      }
      return s;
    };
    return { T, H, frente, I: pierna('I'), D: pierna('D') };
  }

  // El pie sale del tobillo. `flexion` es el ángulo con la espinilla: 90, el pie
  // en flex; 0, en punta. `cuanto` (de 0 a 1) lo hace crecer en las
  // transiciones entre una figura que lleva pies y otra que no.
  function ponerPies(P, L, { I = TOBILLO, D = TOBILLO } = {}, cuanto = 1) {
    for (const [l, grados] of [['I', I], ['D', D]]) {
      const e = L[l].espinilla, a = grados * RAD;
      const d = suma(por(e.delante, Math.sin(a)), e.d, Math.cos(a));
      L[l].pie = { d, delante: suma(por(e.delante, Math.cos(a)), e.d, -Math.sin(a)), fuera: e.fuera };
      P['talon' + l] = suma(P['pie' + l], d, -3 * cuanto);
      P['punta' + l] = suma(P['pie' + l], d, 15 * cuanto);
    }
  }

  // Un punto pegado al cuerpo: [parte, t, lado, separación]. `lado` en grados: 0, por
  // delante (en el pie, por el empeine); 90, por fuera; 180, por detrás (por la
  // planta); 270, por dentro. En el tronco, 90 es el lado I y 270, el D.
  function pegado(P, L, [parte, t, lado, sep = 0]) {
    const a = lado * RAD, c = Math.cos(a), s = Math.sin(a);
    if (parte === 'tronco') {
      const desvio = resta(P.espalda, suma(P.cadera, resta(P.cuello, P.cadera), .5));
      const o = suma(suma(P.cadera, resta(P.cuello, P.cadera), t), desvio, 4 * t * (1 - t));
      // De ancho, la cadera y los hombros sobresalen del tronco.
      const ancho = 6 + 4.4 * limitar(1 - t / .25, 0, 1) + 4 * limitar((t - .85) / .15, 0, 1), r = R_TELA + sep;
      return suma(suma(o, L.frente, c * (5.4 + .8 * limitar(t, 0, 1) + r)), L.H, s * (ancho + r));
    }
    const l = parte.slice(-1), nombre = parte.slice(0, -1), e = L[l][nombre];
    const [de, a2, ra, rb] = nombre === 'pie' ? ['talon', 'punta', 2.9, 2] : SEGMENTOS[nombre];
    const o = suma(P[de + l], resta(P[a2 + l], P[de + l]), t), r = ra + (rb - ra) * limitar(t, 0, 1) + R_TELA + sep;
    return suma(suma(o, e.delante, c * r), e.fuera, s * r);
  }

  // Los puntos de una tela en 3D, a una fracción k del camino entre los de un
  // fotograma (A) y los del siguiente (B). Si los dos van por la misma parte del
  // cuerpo, el punto resbala por ella; si no, va de uno a otro en línea recta.
  function puntosTela(P, L, A, B, k) {
    const sitio = (q, antes) => typeof q === 'string' ? P[q]
      : typeof q[0] === 'number' ? de2D(q, q[2] || 0)
      : q[0] === 'cae' ? [antes[0], 120 - q[1], antes[2]]
      : q[0] === 'entre' ? suma(sitio(q[1]), resta(sitio(q[2]), sitio(q[1])), q[3])
      : pegado(P, L, q);
    let antes = null;
    return A.map((a, i) => {
      const b = B[i], misma = Array.isArray(a) && Array.isArray(b) && a[0] === b[0] && typeof a[0] === 'string' && a[0] !== 'entre';
      const mezclar = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * k;
      const p = k >= 1 ? sitio(b, antes) : misma ? sitio([a[0], mezclar(a[1], b[1]), mezclar(a[2], b[2]), mezclar(a[3], b[3])], antes)
        : suma(sitio(a, antes), resta(sitio(b, antes), sitio(a, antes)), k);
      return (antes = p);
    });
  }

  // Una curva suave por los puntos, en trozos cortos. Entre dos puntos lejanos va
  // casi recta, como una tela tensa; entre los cercanos de una vuelta, redonda.
  function curva(q) {
    const largo = q.slice(1).map((p, i) => Math.hypot(...resta(p, q[i])));
    const tangente = i => {
      const a = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)], v = resta(c, a);
      const m = Math.hypot(...v);
      return m < 1e-6 ? [0, 0, 0] : por(v, Math.min(largo[i - 1] ?? largo[i], largo[i] ?? largo[i - 1]) / m);
    };
    const pts = [q[0]], indice = [0];        // indice: en qué trozo cae cada punto dado
    for (let i = 0; i < q.length - 1; i++) {
      const m1 = tangente(i), m2 = tangente(i + 1), n = Math.max(1, Math.ceil(largo[i] / 2.5));
      for (let j = 1; j <= n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1, 2].map(c => (2 * t3 - 3 * t2 + 1) * q[i][c] + (t3 - 2 * t2 + t) * m1[c]
          + (3 * t2 - 2 * t3) * q[i + 1][c] + (t3 - t2) * m2[c]));
      }
      indice.push(pts.length - 1);
    }
    return { pts, indice };
  }

  // Si los dos fotogramas no tienen los mismos puntos (solo pasa con el maniquí), la tela va
  // de una curva a la otra: cada trocito, al que está a la misma altura de la otra. Las dos se
  // calculan con el cuerpo donde está ahora, para que en las puntas no haya saltos.
  const TROZOS_TELA = 90;
  function entreCurvas(P, L, A, B, k) {
    const [a, b] = [A, B].map(q => {
      const { pts, indice } = curva(puntosTela(P, L, q, q, 1)), largo = [0];
      for (let i = 1; i < pts.length; i++) largo.push(largo[i - 1] + Math.hypot(...resta(pts[i], pts[i - 1])));
      const total = largo[largo.length - 1], fin = ultimoPegado(q);
      let i = 1;
      return { cola: fin < 0 ? 1 : largo[indice[fin]] / total, pts: Array.from({ length: TROZOS_TELA + 1 }, (_, n) => {
        const d = total * n / TROZOS_TELA;
        while (i < pts.length - 1 && largo[i] < d) i++;
        return suma(pts[i - 1], resta(pts[i], pts[i - 1]), limitar((d - largo[i - 1]) / (largo[i] - largo[i - 1] || 1), 0, 1));
      }) };
    });
    const t = k * k * (3 - 2 * k), cola = a.cola + (b.cola - a.cola) * t;
    return { pts: a.pts.map((p, n) => suma(p, resta(b.pts[n], p), t)), cola: cola >= 1 ? Infinity : Math.round(cola * TROZOS_TELA) };
  }
  // El último punto que va pegado al cuerpo: desde ahí, la tela es la cola.
  const ultimoPegado = q => q.reduce((n, p, i) => Array.isArray(p) && typeof p[0] === 'string' && p[0] !== 'cae' && p[0] !== 'entre' ? i : n, -1);

  // El cuerpo de una figura con telas: articulaciones, lados, pies y las curvas.
  function conTelas(estado, profundidad, ...medidas) {
    const P = levantar(estado.pose, profundidad, ...medidas), L = lados(P, estado.vuelta ? 0 : estado.mira || 1, estado.rota);
    ponerPies(P, L, estado.flexion, estado.pies);
    const telas = estado.aparato.filter(p => p[0] === 'tela' || p[0] === 'tela2')
      .map(([tipo, A, B, k, suelta = 1]) => {
        // La que sale de la otra empieza más fina, para que no asome hasta separarse.
        const grueso = Math.min(1, .4 + 1.5 * suelta);
        // La cola, lo que cuelga del último punto pegado al cuerpo, va más oscura: en
        // una envoltura hay que distinguirla de la tela que viene de arriba.
        const fin = Math.min(ultimoPegado(A), ultimoPegado(B));
        if (A.length !== B.length) return { otra: tipo === 'tela2', grueso, ...entreCurvas(P, L, A, B, k) };
        const { pts, indice } = curva(puntosTela(P, L, A, B, k));
        return { otra: tipo === 'tela2', grueso, pts, cola: fin < 0 ? Infinity : indice[fin] };
      });
    return { P, telas, L };
  }

  // Para el dibujo plano (svgDibujo, en app.js): las piezas del monigote y de las
  // telas en 2D, de atrás adelante. Cada una lleva su clase de CSS. Con `cerca`, el
  // primer plano: vistas desde el ángulo de `foco`, que queda en el centro, `medio`.
  function plano(estado, cerca = false) {
    const { P, telas } = conTelas(estado, cerca ? estado.profundidad : {});
    let medio = null;
    if (cerca) {
      const { puntos: [a, b], k, giro, alto } = estado.foco;
      const ver = v => rotar(rotar(v, [0, 1, 0], giro * RAD), [1, 0, 0], alto * RAD);
      const centro = ver(suma(P[a], resta(P[b], P[a]), k));
      for (const j in P) P[j] = ver(P[j]);
      for (const t of telas) t.pts = t.pts.map(ver);
      medio = [centro[0] + 100, 120 - centro[1]];
    }
    const lista = [], en = p => [p[0] + 100, 120 - p[1]];
    const linea = (clase, a, b, largo = 8, sesgo = 0, borde = null) => {
      for (const t of trocear(a, b, 0, 0, largo)) {
        const z = (t.a[2] + t.b[2]) / 2 + sesgo;
        lista.push({ z, clase, a: en(t.a), b: en(t.b) });
        if (borde) lista.push({ z: z - trasero(t.a[2] - t.b[2]), clase: borde, a: en(t.a), b: en(t.b) });
      }
    };
    for (const [l, capa] of [['D', 'lejos'], ['I', 'cerca']]) {
      linea(`cuerpo ${capa}`, P.cadera, P['cadera' + l]);
      linea(`cuerpo ${capa}`, P['cadera' + l], P['rodilla' + l]);
      linea(`cuerpo ${capa}`, P['rodilla' + l], P['pie' + l]);
      linea(`cuerpo brazo ${capa}`, P['pie' + l], P['punta' + l]);
      linea(`cuerpo brazo ${capa}`, P['hombro' + l], P['codo' + l], 8, 0, l === 'I' ? 'contorno brazo' : null);
      linea(`cuerpo brazo ${capa}`, P['codo' + l], P['mano' + l], 8, 0, l === 'I' ? 'contorno brazo' : null);
      linea('cuerpo', P.centroHombros, P['hombro' + l]);
    }
    linea('cuerpo', P.cadera, P.espalda);
    linea('cuerpo', P.espalda, P.cuello);
    lista.push({ z: P.cabeza[2], cabeza: en(P.cabeza) });
    for (const { otra, pts, cola } of telas) {
      for (let i = 1; i < pts.length; i++) linea(`ap${otra ? ' otra' : ''}${i > cola ? ' cola' : ''}`, pts[i - 1], pts[i], 8, .5, 'contorno tela');
    }
    return { piezas: lista.sort((p, q) => p.z - q.z), medio };
  }

  // Todo lo que hay que pintar, en 3D: piezas (cápsulas) y esferas.
  // La figura entera y su primer plano pintan el mismo estado: se calcula una vez.
  let escenas = new WeakMap();             // `peinar` las tira: llevan el pelo
  function escena(estado) {
    if (!escenas.has(estado)) escenas.set(estado, calcularEscena(estado));
    return escenas.get(estado);
  }
  function calcularEscena(estado) {
    const { pose, aparato, mira, profundidad, portor, profundidadPortor, zPortor, portor2, profundidadPortor2, zPortor2 } = estado;
    const pies = estado.pies || aparato.some(p => p[0] === 'tela' || p[0] === 'tela2');
    const { P, telas } = pies ? conTelas(estado, profundidad) : { P: levantar(pose, profundidad, HOMBRO, CADERA, null, estado.fondo), telas: [] };
    const cuerpo = piezas(P, 'cuerpo', !!pies);
    if (pies) {
      for (const l of ['I', 'D']) {
        cuerpo.push({ a: P['talon' + l], b: P['punta' + l], ra: 2.9, rb: 2, color: 'cuerpo', contorno: 1.2 },
          { c: P['mano' + l], r: 2.9, color: 'cuerpo' });
      }
    }
    // La cabeza sin borde: el borde abriría una raya entre la cara y el pelo.
    cuerpo.push({ c: P.cabeza, r: CABEZA, color: 'cuerpo' }, ...pelo(P, mira));
    // Acroyoga y portes: el portor, otro muñeco igual, en el color del aparato y sin
    // pelo (así se distinguen también al girar). Se levanta igual que el ágil.
    // En banquina hay dos portores. Vistos de lado, `zPortor` los aparta en
    // profundidad, uno hacia quien mira y otro hacia el fondo, frente a frente:
    // el de delante (z > 0) está de espaldas, así que su profundidad se invierte.
    for (const [q, prof, z] of [[portor, profundidadPortor, zPortor], [portor2, profundidadPortor2, zPortor2]]) {
      if (!q) continue;
      const Q = levantar(q, prof);
      if (z) for (const j in Q) Q[j] = [Q[j][0], Q[j][1], (z > 0 ? -Q[j][2] : Q[j][2]) + z];
      cuerpo.push(...piezas(Q, 'ap'), { c: Q.cabeza, r: CABEZA, color: 'ap', borde: true });
    }
    const ap = piezasAparato(aparato, pose, P);
    for (const { otra, pts, cola } of telas) {
      for (let i = 1; i < pts.length; i++) ap.push({ a: pts[i - 1], b: pts[i], ra: R_TELA, rb: R_TELA, color: (otra ? 'otra' : 'ap') + (i > cola ? 'Cola' : ''), sesgo: .5, contorno: 1 });
    }
    // Rueda Cyr: el aro y, luego, todo junto girado e inclinado (app.js).
    if (estado.rueda) {
      const { aro: puntos, uniones } = trazoRueda(estado), { punto: girar } = giroDeRueda(estado);
      for (const [pts, r, color] of [[puntos, 2.5, 'ap'], ...uniones.map(u => [u, 3, 'anclaje'])]) {
        for (let n = 1; n < pts.length; n++) ap.push({ a: de2D(pts[n - 1], pts[n - 1][2]), b: de2D(pts[n], pts[n][2]), ra: r, rb: r, color });
      }
      for (const p of [...cuerpo, ...ap]) for (const e of ['a', 'b', 'c']) if (p[e]) p[e] = girar(p[e]);
    }
    return { cuerpo, ap };
  }

  // Rueda Cyr: lleva un punto, o una dirección, del plano de la figura a donde queda con la
  // figura y la rueda giradas e inclinadas (`girarConRueda`, en app.js). `deshacer`, al revés.
  function giroDeRueda(estado) {
    const ver = girarConRueda(estado), mover = q => { const v = ver([q[0] + 100, 120 - q[1]], q[2]); return de2D(v, v[2]); };
    const cero = mover([0, 0, 0]), ejes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => resta(mover(e), cero));
    return { punto: mover, direccion: v => suma(suma(por(ejes[0], v[0]), ejes[1], v[1]), ejes[2], v[2]),
      deshacer: q => { const v = resta(q, cero); return ejes.map(e => punto(e, v)); } };
  }

  // El aro: `giro` en grados desde el plano del dibujo (0, de frente; 90, de canto). Si es
  // positivo, la mitad derecha queda hacia quien mira.
  const ejeAro = giro => [-Math.sin(giro * RAD), 0, Math.cos(giro * RAD)];

  // Las piezas del aparato (menos las telas que rodean el cuerpo). `ancho`: de la
  // cuerda del trapecio al centro de la barra, de perfil.
  function piezasAparato(aparato, pose, P, ancho = TRAPECIO, trozo = 9) {
    const ap = [];
    // Trozos cortos, para que se ordenen bien con el cuerpo al cruzarse.
    const tramo = (a, b, r, color = 'ap') => {
      const n = Math.max(1, Math.ceil(Math.hypot(...resta(b, a)) / trozo));
      for (let i = 0; i < n; i++) ap.push({ a: suma(a, resta(b, a), i / n), b: suma(a, resta(b, a), (i + 1) / n), ra: r, rb: r, color });
    };
    const barrasPerfil = aparato.filter(p => p[0] === 'barra' && !p[2]).map(p => p[1]);
    const enBarra = q => barrasPerfil.some(b => dist2D(q, b) < .6);
    for (const [tipo, a, b, giro] of aparato) {
      if (tipo === 'linea' || tipo === 'cuerda') {
        if (barrasPerfil.length && (enBarra(a) || enBarra(b))) {
          // Las dos cuerdas del trapecio, una a cada lado de la barra.
          for (const z of [ancho, -ancho]) tramo(de2D(a, z), de2D(b, z), 1.9);
          continue;
        }
        const A = resolver(a, pose, P), B = resolver(b, pose, P);
        // Una correa que acaba en una mano cuelga en el plano de esa mano.
        if (/^mano/.test(A.j) && !B.j) B.p = [B.p[0], B.p[1], A.p[2]];
        if (/^mano/.test(B.j) && !A.j) A.p = [A.p[0], A.p[1], B.p[2]];
        tramo(A.p, B.p, 1.9);
      } else if (tipo === 'barra' && b) {
        tramo(de2D(a), de2D(b), 3.2);
      } else if (tipo === 'barra') {
        tramo(de2D(a, -ancho - 3), de2D(a, ancho + 3), 3.2);
      } else if (tipo === 'aro') {
        const pts = aro(de2D(a), ejeAro(giro), b, 36);
        for (let n = 0; n < 36; n++) ap.push({ a: pts[n], b: pts[n + 1], ra: 2.6, rb: 2.6, color: 'ap' });
      } else if (tipo === 'anclaje') {
        for (const z of barrasPerfil.length ? [ancho, -ancho] : [0]) ap.push({ c: de2D(a, z), r: 3.4, color: 'anclaje' });
      } else if (tipo === 'dedos') {
        // Cinco dedos en abanico, de la mano a las yemas en el suelo.
        const { p } = resolver(a, pose, P);
        for (const [x, z] of [[7.5, -3.5], [8.5, 0], [7.5, 3.5], [4.5, 6], [-5, 1]])
          ap.push({ a: p, b: [p[0] + x, p[1] - 8.5, p[2] + z], ra: 1.9, rb: 1.3, color: 'cuerpo' });
      } else if (tipo === 'lazo' || tipo === 'envoltura') {
        const { p, j } = resolver(a, pose, P);
        let eje = [0, 1, 0], c = p, r = 5;
        const lado = j && j.slice(-1);
        if (j && j.startsWith('mano')) { eje = resta(p, P['codo' + lado]); c = suma(p, unit(eje), -3); r = 4.4; }
        else if (j && j.startsWith('pie')) { eje = resta(p, P['rodilla' + lado]); c = suma(p, unit(eje), -4); r = 4.6; }
        else if (j && j.startsWith('rodilla')) { eje = resta(p, P['cadera' + lado]); r = 5.4; }
        else if (j === 'cadera') { eje = resta(P.cuello, P.cadera); r = 8; }
        const pts = aro(c, eje, r);
        for (let n = 0; n < pts.length - 1; n++) ap.push({ a: pts[n], b: pts[n + 1], ra: 1.5, rb: 1.5, color: 'ap' });
      }
    }
    return ap;
  }

  // ---------- El maniquí (maniqui.js) ----------
  //
  // Las mismas poses, para un cuerpo con más volumen: es más ancho de hombros y de
  // caderas, y las manos cierran sobre lo que agarran.
  const HOMBRO_M = 13.6, CADERA_M = 6.5, TRAPECIO_M = 20;
  const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // En una transición, el contacto puede cambiar de lado de golpe (la barra pasa de la tripa
  // a la corva; el codo, de un lado al otro). Se calcula la transición entera, se suaviza lo
  // que corrigen los contactos y se guarda: las posturas de los dos extremos no cambian.
  const MUESTRAS = 36, tramos = new WeakMap();
  function correccion(estado) {
    const { fig, i, j, k } = estado.tramo || {};
    if (!fig || i === j) return null;
    if (!tramos.has(fig)) tramos.set(fig, {});
    const guardados = tramos.get(fig), clave = i + '-' + j;
    if (!guardados[clave]) {
      const estados = Array.from({ length: MUESTRAS + 1 }, (_, n) => estadoDibujo(fig, i, j, n / MUESTRAS));
      const cuerpo = suavizar(estados.map(e => escenaManiqui(e, {}, { solo: 'cuerpo' })));
      const brazos = estados.map((e, n) => escenaManiqui(e, {}, { solo: 'brazos', cuerpo: cuerpo[n] }));
      guardados[clave] = { cuerpo };
      for (const q in brazos[0]) guardados[clave][q] = suavizar(brazos.map(b => b[q]));
    }
    const x = limitar(k, 0, 1) * MUESTRAS, n = Math.min(MUESTRAS - 1, Math.floor(x)), sale = {};
    for (const q in guardados[clave]) {
      const [a, b] = guardados[clave][q].slice(n, n + 2);
      sale[q] = suma(a, resta(b, a), x - n);
    }
    return sale;
  }
  // Solo cambia lo que hay alrededor de un salto. Si el salto está junto a un extremo, se
  // reparte por el camino, para llegar justo a la postura.
  function suavizar(v) {
    const fin = v.length - 1, brusco = v.map((p, n) => n && n < fin ? Math.hypot(...suma(suma(v[n - 1], v[n + 1]), p, -2)) : 0);
    const liso = v.map((_, n) => {
      let total = 0, q = [0, 0, 0];
      v.forEach((p, m) => { const g = Math.exp(-(((m - n) / 2.4) ** 2) / 2); total += g; q = suma(q, p, g); });
      return por(q, 1 / total);
    });
    return v.map((p, n) => {
      const w = Math.max(...brusco.map((b, m) => suave(1.5, 4, b) * (1 - suave(4, 9, Math.abs(m - n)))));
      let q = suma(p, resta(liso[n], p), w);
      for (const e of [0, fin]) q = suma(q, resta(v[e], liso[e]), w * (1 - suave(0, 9, Math.abs(n - e))));
      return n && n < fin ? q : p;
    });
  }

  // Donde no hay ni barras (ni aro) ni telas, lo brusco puede estar en cualquier parte: un pie que se gira al
  // llegar al suelo, una mano que coge al otro. Se suaviza cada articulación de cada cuerpo.
  const enteros = new WeakMap();
  const esBarra = p => p[0] === 'barra' || p[0] === 'aro';
  const seSuavizaEntero = ({ tramo, espejo, aparato }) => tramo && !espejo && !aparato.some(p => esBarra(p) || esPiezaTela(p));
  function alisar(mundo, estado) {
    const { fig, i, j, k } = estado.tramo;
    if (i === j) return;
    if (!enteros.has(fig)) enteros.set(fig, {});
    const guardados = enteros.get(fig), clave = i + '-' + j, cuerposDe = m => [m, ...m.otros];
    if (!guardados[clave]) {
      const mundos = Array.from({ length: MUESTRAS + 1 }, (_, n) => cuerposDe(escenaManiqui(estadoDibujo(fig, i, j, n / MUESTRAS), {}, { entera: true })));
      guardados[clave] = mundos[0].map((c, n) => Object.fromEntries(Object.keys(c.P).map(q => [q, suavizar(mundos.map(m => m[n].P[q]))])));
      guardados[clave].manos = mundos.map(m => m.map(c => c.manos));
    }
    const x = limitar(k, 0, 1) * MUESTRAS, n = Math.min(MUESTRAS - 1, Math.floor(x));
    cuerposDe(mundo).forEach((c, m) => {
      if (mundo.otros.length) c.manos = guardados[clave].manos[Math.round(x)][m];
      for (const q in c.P) { const v = guardados[clave][m][q]; c.P[q] = suma(v[n], resta(v[n + 1], v[n]), x - n); }
      c.lados = lados(c.P, c.mira);
      for (const l of ['I', 'D']) {
        const e = c.lados[l].espinilla, d = unit(resta(c.P['punta' + l], c.P['talon' + l])), g = Math.atan2(punto(d, e.delante), punto(d, e.d));
        c.lados[l].pie = { d, delante: llano(suma(por(e.delante, Math.cos(g)), e.d, -Math.sin(g)), d), fuera: e.fuera };
      }
    });
  }

  // `parcial` es para `correccion` y `alisar`: qué parte se pide, y lo que ya está suavizado.
  function escenaManiqui(estado, C, parcial = null) {
    const entero = seSuavizaEntero(estado), fijado = parcial || !entero && correccion(estado) || {};
    const { pose, mueve } = estado, { aparato, sueltas } = separar(estado.aparato);
    const cerca = estado.vuelta < 0 ? -1 : 1;    // qué lado pasa por delante al darse la vuelta
    const { P, telas, L } = conTelas({ ...estado, pies: 1 }, estado.profundidad, HOMBRO_M * cerca, CADERA_M * cerca, estado.tramo && rodillasEntre(estado.tramo, estado.espejo), estado.fondo);
    // Los anclajes no se dibujan: las cuerdas y las telas siguen hacia arriba, fuera del cuadro.
    const anclajes = aparato.filter(p => p[0] === 'anclaje').map(p => p[1]);
    const lejos = (a, b) => [a[0] + (a[0] - b[0]) * 3, a[1] + (a[1] - b[1]) * 3];
    const alto = aparato.map(([tipo, a, b, ...resto]) => tipo === 'linea' && (anclajes.some(q => dist2D(q, a) < 1) || a[1] < 1)
      ? [tipo, lejos(a, b), b] : [tipo, a, b, ...resto]);
    // Sin barra, las cuerdas que pasan por el cuerpo van aparte, de una pieza y dándole la vuelta.
    const enrolladas = alto.some(esBarra) ? [] : cadenasDelCuerpo(alto, sueltas.envoltura, pose, P);
    const [baja, sube] = [1, 2].map(n => alto.find(p => p[0] === 'linea' && dist2D(p[n], pose.cuello) < .6));
    const tubos = [];
    const deUnaPieza = new Set(enrolladas.flatMap(c => c.piezas));
    for (const p of piezasAparato(alto.filter(p => p[0] !== 'anclaje' && p[0] !== 'aro' && !esPiezaTela(p) && !deUnaPieza.has(p) && !(baja && sube && (p === baja || p === sube))), pose, P, TRAPECIO_M, 1e3)) {
      if (p.a) tubos.push({ pts: [p.a, p.b], r: p.ra > 3 ? 2.4 : 1.5, barra: p.ra > 3, color: p.ra > 3 ? C.barra : C.ap });
    }
    // El aro, de una pieza: para el cuerpo es una barra curva.
    for (const [tipo, c, r, giro] of alto) {
      if (tipo === 'aro') tubos.push({ pts: aro(de2D(c), ejeAro(giro), r, 48), r: 1.9, barra: true, aro: { c: de2D(c), eje: ejeAro(giro), r }, color: C.ap });
    }
    const rueda = estado.rueda && tuboRueda(estado, C);
    if (rueda) tubos.push(rueda);
    for (const { otra, grueso, pts, cola } of telas) {
      const [de, a] = otra ? [C.otra, C.otraCola] : [C.ap, C.apCola], n = Math.min(cola, pts.length - 1), r = R_TELA * grueso;
      // Hacia arriba sigue recta, como viene; si ahí va floja o torcida, en vertical.
      const viene = unit(resta(pts[0], pts[Math.min(8, pts.length - 1)])), techo = suma(pts[0], viene[1] > .85 ? viene : [0, 1, 0], 200);
      tubos.push({ pts: [techo, ...pts.slice(0, n + 1)], r, curva: true, color: de });
      if (n < pts.length - 1) tubos.push({ pts: pts.slice(n), r: r - .06, curva: true, color: a });
    }

    // De frente, los hombros se abren y bajan un poco: el pecho es más ancho que el del monigote.
    const original = { I: P.manoI, D: P.manoD };
    abrirHombros(P, L);

    if (mueve) for (const j in P) P[j] = suma(P[j], mueve);
    const barras = tubos.filter(t => t.barra && t !== rueda);
    if (fijado.cuerpo) for (const j in P) P[j] = suma(P[j], fijado.cuerpo);
    else {
      const antes = P.cadera;
      encajarCorvas(P, barras);
      apoyarEnBarras(P, barras);
      if (fijado.solo === 'cuerpo') return resta(P.cadera, antes);
    }
    const suelo = estado.suelo ? SUELO_M : null, cuerpo = { P, L, mira: estado.mira || 1, flexion: estado.flexion, manos: {} };
    const otros = parcial?.solo ? [] : portores(estado);
    // A mitad de camino, con pareja, todo sale de lo que guarda `alisar`: aquí no hace falta calcularlo.
    const guardado = otros.length && entero && !parcial && estado.tramo.i !== estado.tramo.j;
    if (otros.length && !guardado) emparejar(cuerpo, otros, estado.tramo);
    if (rueda) pisarRueda(cuerpo, rueda, estado.fondo);
    else if (suelo !== null && !guardado) {
      const antes = P.cadera;
      asentar([cuerpo, ...otros], suelo, estado.suelo);
      const baja = resta(P.cadera, antes);
      for (const l of ['I', 'D']) original[l] = suma(original[l], baja);
    }
    for (const c of enrolladas) tubos.push({ pts: cuerdaDelCuerpo(c, P, cuerpo.L), r: 1.5, curva: true, color: C.ap });
    // La cuerda que pasa por el cuello va por detrás, de una pieza.
    if (baja && sube && !deUnaPieza.has(baja)) tubos.push({ pts: [de2D(baja[2]), suma(P.cuello, L.frente, -6.4), de2D(sube[1])].reverse(), r: 1.5, color: C.ap });
    for (const t of tubos) if (!t.barra) desviar(t, capsulas(P));

    // Las manos: si agarran una cuerda, una tela o una barra, van a ella y se cierran; si no,
    // se abren. El peso es gradual, para que en las transiciones no den saltos.
    const manos = {};
    for (const [l] of LADOS) {
      const m = original[l], libre = P['mano' + l];
      // De cada cuerda, tela o barra, su punto más cercano. Al pasar de una a otra (de la barra
      // a la cuerda) la mano va cambiando de sitio poco a poco: pesa más la que está más cerca.
      const Z = .4, opciones = tubos.map(t => {
        let mejor = null;
        for (let i = 1; i < t.pts.length; i++) {
          const a = t.pts[i - 1], v = resta(t.pts[i], a), w = [v[0], v[1], v[2] * Z], q = resta(m, a);
          const k = limitar((q[0] * w[0] + q[1] * w[1] + q[2] * Z * w[2]) / (punto(w, w) || 1), 0, 1);
          const c = suma(a, v, k), d = Math.hypot(c[0] - m[0], c[1] - m[1], (c[2] - m[2]) * Z);
          if (!mejor || d < mejor.d) mejor = { c, d, eje: unit(v), radio: t.r, t };
        }
        return mejor;
      });
      const dMejor = Math.min(...opciones.map(o => o.d), 1e3);
      const cierra = (1 - suave(5, 18, dMejor)) * suave(.5, .9, estado.agarra?.[l] ?? 1);
      let agarre = [0, 0, 0], eje = [0, 0, 0], radio = 0, total = 0;
      for (const o of opciones) {
        const peso = Math.exp((dMejor - o.d) / .5);
        if (peso < .01) continue;
        const c = o.t.barra ? juntoAlCuerpo(o.c, o.eje, P, o.t) : o.c;
        agarre = suma(agarre, c, peso);
        eje = suma(eje, o.eje, peso * (punto(eje, o.eje) < 0 ? -1 : 1));
        radio += o.radio * peso;
        total += peso;
      }
      agarre = total ? por(agarre, 1 / total) : libre;
      const hasta = fijado['mano' + l] || suma(libre, resta(agarre, libre), cierra);
      // Suelta, el codo se queda donde lo pone la postura; agarrando, donde deje llegar a la mano.
      const codo = doblar(P['hombro' + l], P['codo' + l], hasta, MEDIDAS.brazo, MEDIDAS.antebrazo);
      P['codo' + l] = fijado['codo' + l] || suma(P['codo' + l], resta(codo, P['codo' + l]), suave(0, .5, cierra));
      P['mano' + l] = hasta;
      manos[l] = { cierra, eje: total ? eje : [0, 1, 0], radio: total ? radio / total : 1.5 };
      // En la rueda, la palma va por detrás del aro y por dentro: lo empuja hacia fuera.
      if (rueda) manos[l].palma = suma(por(cuerpo.L.frente, -1), unit(resta(rueda.aro.c, hasta)), .6);
    }
    if (fijado.solo) return { manoI: P.manoI, manoD: P.manoD, codoI: P.codoI, codoD: P.codoD };
    // Y los brazos, ya en su sitio: la cuerda los rodea, menos donde la agarra la mano.
    const brazos = LADOS.flatMap(([l]) => [
      { a: P['hombro' + l], b: P['codo' + l], r: 3.7 },
      { a: P['codo' + l], b: suma(P['codo' + l], resta(P['mano' + l], P['codo' + l]), manos[l].cierra > .5 ? .5 : 1), r: 3.2 }]);
    for (const t of tubos) if (!t.barra) desviar(t, brazos, LADOS.filter(([l]) => manos[l].cierra > .5).map(([l]) => P['mano' + l]));
    for (const l in cuerpo.manos) manos[l] = { ...manos[l], ...cuerpo.manos[l] };
    for (const q of sueltas.dedos) manos[dist2D(q, pose.manoI) < dist2D(q, pose.manoD) ? 'I' : 'D'].yemas = SUELO_M;
    for (const q of sueltas.lazo) {
      const j = ['manoI', 'manoD', 'pieI', 'pieD'].find(j => dist2D(q, pose[j]) < .6), l = j && j.slice(-1);
      if (j && j.startsWith('mano')) manos[l].lazo = C.ap;
      else if (j) tubos.push({ pts: aro(suma(P[j], cuerpo.L[l].espinilla.d, -2.5), cuerpo.L[l].espinilla.d, 4.3), r: 1.3, color: C.ap });
      // Suelto, el lazo cuelga abierto.
      else tubos.push({ pts: aro(suma(de2D(q, tubos.find(t => dist2D(q, [t.pts.at(-1)[0] + 100, 120 - t.pts.at(-1)[1]]) < 1)?.pts.at(-1)[2] || 0), [0, -5.5, 0]), [0, 0, 1], 5), r: 1.3, color: C.ap });
    }
    const mundo = { P, lados: cuerpo.L, mira: cuerpo.mira, manos, tubos, suelo, haySuelo: estado.suelo, paredes: sueltas.pared.map(p => p.map(q => de2D(q))),
      otros: otros.map(o => ({ P: o.P, lados: o.L, mira: o.mira, manos: { I: { cierra: 0 }, D: { cierra: 0 }, ...o.manos }, color: C.ap })) };
    if (entero && !parcial) alisar(mundo, estado);
    if (rueda && !parcial) girarMundo(mundo, estado, rueda, C);
    return mundo;
  }

  // De frente, los hombros se abren y bajan un poco: el pecho es más ancho que el del monigote.
  function abrirHombros(P, L) {
    const abierto = Math.min(1, Math.hypot(P.hombroI[0] - P.hombroD[0], P.hombroI[1] - P.hombroD[1]) / (2 * HOMBRO));
    for (const [l, s] of LADOS) {
      const aparta = suma(por(L.T, -6 * abierto), L.H, s * (HOMBRO_M - HOMBRO) * abierto);
      for (const j of ['hombro', 'codo', 'mano']) P[j + l] = suma(P[j + l], aparta);
    }
  }
  const LADOS = [['I', 1], ['D', -1]];

  // Lo que no es ni una cuerda, ni una tela, ni una barra se pinta aparte.
  function separar(piezas) {
    const sueltas = { lazo: [], envoltura: [], dedos: [], pared: [], rueda: [] };
    const aparato = piezas.filter(([tipo, ...p]) => !sueltas[tipo] || void sueltas[tipo].push(tipo === 'pared' ? p : p[0]));
    return { aparato, sueltas };
  }

  // ---------- Cuerdas que pasan por el cuerpo ----------
  //
  // En el plano van a trozos, de articulación en articulación. Aquí, los trozos que se siguen
  // son una sola cuerda: da la vuelta donde hay una `envoltura`, baja en espiral por un brazo
  // o una pierna si va a lo largo, y en el resto se apoya por donde toca.
  const HUESOS = { 'mano-codo': [1, 2.5], 'codo-hombro': [1, 3], 'rodilla-pie': [1, 4], 'cadera-rodilla': [1, 5.4] };
  function cadenasDelCuerpo(piezas, vueltas, pose, P) {
    const cadenas = [];
    for (const p of piezas) {
      if (p[0] !== 'linea' && p[0] !== 'cuerda') continue;
      const c = cadenas.find(c => dist2D(c.q.at(-1), p[1]) < .6);
      if (c) { c.q.push(p[2]); c.piezas.push(p); } else cadenas.push({ q: [p[1], p[2]], piezas: [p] });
    }
    return cadenas.map(({ q, piezas }) => {
      const v = q.map(p => resolver(p, pose, P)), nudo = q.map(p => vueltas.some(e => dist2D(e, p) < .6));
      const hueso = v.map(({ j }, i) => {
        const de = v[i - 1]?.j;
        return i && j && de && de.slice(-1) === j.slice(-1) || (de === 'cadera' && /^rodilla/.test(j)) || (j === 'cadera' && /^rodilla/.test(de)) ? tramoHueso(de, j) : null;
      });
      // Si solo va de un punto fijo a la mano, no toca el cuerpo: es una cuerda normal.
      return nudo.some(Boolean) || hueso.some(Boolean) || v.slice(1, -1).some(({ j }) => j) ? { piezas, v, nudo, hueso } : null;
    }).filter(Boolean);
  }
  // El recorrido, con el cuerpo ya en su sitio.
  function cuerdaDelCuerpo({ v, nudo, hueso }, P, L) {
    const pts = [], en = ({ p, j }) => j ? P[j] : p;
    v.forEach((q, i) => {
      if (hueso[i]) pts.push(...espiral(hueso[i], v[i - 1].j, P, L));
      const { j } = q, p = en(q), antes = pts.at(-1) || en(v[Math.max(0, i - 1)]), luego = v[i + 1] ? en(v[i + 1]) : p;
      if (nudo[i] && j) pts.push(...vueltaEn(j, antes, luego, P, L));
      else pts.push(j && !j.startsWith('mano') ? apoyo(j, p, antes, luego, P, L) : p);
    });
    return densa(pts);
  }
  function tramoHueso(a, b) {
    for (const h in HUESOS) {
      const [x, y] = h.split('-');
      if (a.startsWith(x) && b.startsWith(y) || a.startsWith(y) && b.startsWith(x)) return h;
    }
    return null;
  }
  function espiral(h, de, P, L) {
    const [x, y] = h.split('-'), [vueltas, r] = HUESOS[h];
    const l = [x, y].map(n => Object.keys(P).find(j => j === n + de.slice(-1))).find(Boolean)?.slice(-1);
    if (!l) return [];
    let a = P[x + l], b = P[y + l];
    if (!de.startsWith(x)) [a, b] = [b, a];
    const eje = unit(resta(b, a)), u = llano(L.frente, eje), w = cruz(eje, u), pts = [], n = Math.round(vueltas * 12);
    for (let i = 0; i <= n; i++) {
      const t = .14 + .72 * i / n, g = i / n * vueltas * 2 * Math.PI;
      pts.push(suma(suma(suma(a, resta(b, a), t), u, Math.cos(g) * (r + 1.5)), w, Math.sin(g) * (r + 1.5)));
    }
    return pts;
  }
  // Una vuelta y lo que falte para salir hacia donde sigue la cuerda.
  function vueltaEn(j, antes, luego, P, L) {
    const l = j.slice(-1), cadera = j === 'cadera';
    const eje = cadera ? L.T : unit(resta(P[j], P[{ pie: 'rodilla', rodilla: 'cadera', codo: 'hombro', mano: 'codo' }[j.slice(0, -1)] + l] || P.cadera));
    const [desde, hasta] = cadera ? [5, -3] : j.startsWith('pie') ? [-7, -1.5] : [-3, 2], r = j.startsWith('pie') ? 2.7 : j.startsWith('rodilla') ? 4.2 : 3.4;
    const u = llano(resta(antes, P[j]), eje), w = cruz(eje, u), sale = resta(luego, P[j]);
    let fin = Math.atan2(punto(sale, w), punto(sale, u));
    if (fin < .6) fin += 2 * Math.PI;
    const total = 2 * Math.PI + fin, n = Math.round(total * 2.4), pts = [];
    for (let i = 0; i <= n; i++) {
      const g = total * i / n, d = suma(por(u, Math.cos(g)), w, Math.sin(g));
      const radio = (cadera ? 1 / Math.hypot(punto(d, L.H) / 10.6, punto(d, L.frente) / 7.8) : r) + 1.6;
      pts.push(suma(suma(P[j], eje, desde + (hasta - desde) * i / n), d, radio));
    }
    return pts;
  }
  // Por dónde pasa la cuerda si solo se apoya: por la corva, por la espalda, o por el lado al que aprieta.
  function apoyo(j, p, antes, luego, P, L) {
    const l = j.slice(-1), n = j.slice(0, -1);
    if (n === 'rodilla') {
      const hueco = suma(unit(resta(P['cadera' + l], p)), unit(resta(P['pie' + l], p)));
      return Math.hypot(...hueco) > .5 ? suma(p, unit(hueco), 6) : suma(p, L[l].muslo.delante, -5.4);
    }
    if (j === 'cadera' || j === 'cuello') return suma(p, L.frente, j === 'cadera' ? -9 : -6.4);
    const tira = suma(unit(resta(antes, p)), unit(resta(luego, p)));
    return suma(p, Math.hypot(...tira) > .3 ? unit(tira) : L.frente, n === 'hombro' ? -5.9 : -4.2);
  }
  // `v` sin lo que tenga a lo largo de `eje`; si no queda nada, otro perpendicular.
  function llano(v, eje) {
    const p = suma(v, eje, -punto(v, eje));
    return Math.hypot(...p) > 1e-3 ? unit(p) : unit(cruz(eje, Math.abs(eje[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
  }
  const densa = pts => pts.flatMap((p, i) => {
    if (!i) return [p];
    const v = resta(p, pts[i - 1]), n = Math.max(1, Math.min(60, Math.ceil(Math.hypot(...v) / 4)));
    return Array.from({ length: n }, (_, m) => suma(pts[i - 1], v, (m + 1) / n));
  });

  // ---------- El suelo y los portores ----------

  const SUELO_M = SUELO - 3.4;             // el tobillo queda a esa altura del suelo

  // Los pies de quien toca el suelo no lo atraviesan: el tobillo se dobla lo justo.
  function pisar(c, suelo, cuanto = 1) {
    const f = { I: c.flexion?.I ?? TOBILLO, D: c.flexion?.D ?? TOBILLO };
    for (const l of ['I', 'D']) {
      if (c.apoyado?.[l] !== undefined) f[l] = c.apoyado[l];
      if (suelo === null) continue;
      const e = c.L[l].espinilla, alto = c.P['pie' + l][1] - suelo - 2.6;
      if (alto > 16) continue;
      let mejor = f[l], peor = 1e9;
      for (let g = 0; g <= 125; g += 2.5) {
        const y = 15 * (e.delante[1] * Math.sin(g * RAD) + e.d[1] * Math.cos(g * RAD)), falta = Math.max(0, -alto - y) * 40 + Math.abs(g - f[l]);
        if (falta < peor) { peor = falta; mejor = g; }
      }
      f[l] += (mejor - f[l]) * cuanto;
    }
    ponerPies(c.P, c.L, f);
  }
  // Lleva la mano o el pie de un cuerpo hasta `hasta`, doblando el codo o la rodilla.
  function llevar(P, parte, l, hasta, peso) {
    if (peso <= 0) return;
    const [raiz, medio, a, b] = parte === 'mano' ? ['hombro', 'codo', MEDIDAS.brazo, MEDIDAS.antebrazo] : ['cadera', 'rodilla', MEDIDAS.muslo, MEDIDAS.pierna];
    const fin = suma(P[parte + l], resta(hasta, P[parte + l]), peso);
    P[medio + l] = doblar(P[raiz + l], P[medio + l], fin, a, b);
    P[parte + l] = fin;
  }
  // Hacia dónde van los dedos de una mano apoyada: hacia donde los lleva la muñeca al doblarse
  // hacia atrás. Con el antebrazo tumbado, siguen al antebrazo.
  function dedosDe({ P, L }, l, n) {
    const d = unit(resta(P['mano' + l], P['codo' + l])), tumbado = suave(.75, .95, Math.hypot(...suma(d, n, -punto(d, n))));
    const atras = suma(por(L.T, punto(d, L.frente)), L.frente, -punto(d, L.T));
    return llano(suma(por(llano(d, n), tumbado), llano(Math.hypot(...atras) > .2 ? atras : L.T, n), 1 - tumbado), n);
  }

  // Todo el grupo descansa en el suelo: ni lo atraviesa ni se queda flotando por poco. `cuanto`
  // suelo hay: 1, entero; menos, si se está yendo (en un combo, de una figura de pie a una en el aire).
  function asentar(cuerpos, suelo, cuanto = 1) {
    for (let n = 0; n < 2; n++) {
      let bajo = 1e9;
      for (const c of cuerpos) {
        pisar(c, suelo, cuanto);
        for (const k of capsulas(c.P)) for (const [q, t] of [[k.a, 0], [k.b, 1]]) bajo = Math.min(bajo, q[1] - radioEn(k.r, t));
        bajo = Math.min(bajo, c.P.manoI[1] - 2.4, c.P.manoD[1] - 2.4, c.P.codoI[1] - 3, c.P.codoD[1] - 3);
      }
      const hueco = bajo - suelo, sube = cuanto * (hueco < 0 ? -hueco : -hueco * (1 - suave(5, 13, hueco)));
      for (const c of cuerpos) for (const j in c.P) c.P[j] = suma(c.P[j], [0, sube, 0]);
    }
    for (const c of cuerpos) {
      for (const l of ['I', 'D']) {
        const peso = c.manos[l] ? 0 : cuanto * (1 - suave(4, 10, c.P['mano' + l][1] - suelo));
        if (peso) {
          llevar(c.P, 'mano', l, [c.P['mano' + l][0], suelo + 2.4, c.P['mano' + l][2]], peso);
          c.manos[l] = { cierra: 0, apoya: { n: [0, 1, 0], dedos: dedosDe(c, l, [0, 1, 0]), peso } };
        }
        const pie = c.P['pie' + l], alto = pie[1] - suelo - 3.4;
        if (alto > 0 && alto < 7 && c.L[l].espinilla.d[1] < -.6) llevar(c.P, 'pie', l, [pie[0], suelo + 3.4, pie[2]], cuanto * (1 - suave(3, 7, alto)));
      }
      c.L = lados(c.P, c.mira);
      pisar(c, suelo, cuanto);
    }
  }

  // Hacia dónde mira un portor de perfil no lo dice el dibujo (el portor no lleva pelo). Lo dicen
  // sus rodillas; si no las dobla, tumbado mira hacia arriba y de pie, hacia donde doble los codos.
  const miras = new WeakMap();
  function miraPortor(fig, campo) {
    if (!miras.has(fig)) miras.set(fig, {});
    const m = miras.get(fig);
    if (m[campo]) return m[campo];
    let rodillas = 0, codos = 0, tumbado = 0;
    for (const f of fig.fotogramas) {
      const q = f[campo];
      if (!q || q.hombroI && q.hombroD && dist2D(q.hombroI, q.hombroD) > 6) continue;
      const dobla = (a, b, c) => {
        const u = [b[0] - a[0], a[1] - b[1]], v = [c[0] - b[0], b[1] - c[1]], s = (u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
        return Math.abs(s) > .12 ? s : 0;
      };
      for (const l of ['I', 'D']) {
        rodillas -= dobla(q.cadera, q['rodilla' + l], q['pie' + l]);
        codos += dobla(q['hombro' + l] || q.cuello, q['codo' + l], q['mano' + l]);
      }
      const T = [q.cuello[0] - q.cadera[0], q.cadera[1] - q.cuello[1]];
      if (Math.abs(T[0]) > Math.abs(T[1]) * 2) tumbado -= Math.sign(T[0]);
    }
    return (m[campo] = Math.sign(Math.abs(rodillas) > .3 ? rodillas : tumbado || codos) || 1);
  }

  function portores(estado) {
    const fig = estado.tramo?.fig, lista = [];
    for (const n of ['', '2']) {
      const q = estado['portor' + n], z = estado['zPortor' + n];
      if (!q) continue;
      const P = levantar(q, estado['profundidadPortor' + n], HOMBRO_M, CADERA_M, estado.tramo && rodillasEntre(estado.tramo, false, 'portor' + n));
      // El que está de espaldas (z > 0) tiene la profundidad al revés: ver `calcularEscena`.
      if (z) for (const j in P) P[j] = [P[j][0], P[j][1], (z > 0 ? -P[j][2] : P[j][2]) + z];
      const mira = z ? (z > 0 ? -1 : 1) : fig ? miraPortor(fig, 'portor' + n) : 1;
      const c = { P, L: lados(P, mira), mira, manos: {}, pose: q };
      abrirHombros(P, c.L);
      ponerPies(P, c.L);
      lista.push(c);
    }
    return lista;
  }

  // El ágil y sus portores se tocan sin atravesarse. Primero se aparta el ágil, entero; luego,
  // las manos y los pies de cada uno van a donde se agarran o se apoyan. Entre dos pasos, solo los
  // que tocan algo en uno de los dos: no se agarran a lo que pasa por su lado.
  const contactos = new WeakMap();
  function contactosDe(fig, i) {
    if (!contactos.has(fig)) contactos.set(fig, {});
    const c = contactos.get(fig);
    if (!c[i]) {
      const e = estadoDibujo(fig, i, i, 1), { P, L } = conTelas({ ...e, pies: 1 }, e.profundidad, HOMBRO_M, CADERA_M);
      abrirHombros(P, L);
      c[i] = emparejar({ P, L, mira: e.mira || 1, flexion: e.flexion, manos: {} }, portores(e));
    }
    return c[i];
  }
  function emparejar(agil, otros, tramo = null) {
    const [ca, cb] = tramo && tramo.i !== tramo.j ? [contactosDe(tramo.fig, tramo.i), contactosDe(tramo.fig, tramo.j)] : [null, null];
    const toca = new Set(), permiso = (n, que) => ca ? suave(.15, .85, ca.has(n + que) * (1 - tramo.k) + cb.has(n + que) * tramo.k) : 1;
    const bultos = P => capsulas(P).slice(0, -6).concat(['I', 'D'].flatMap(l => [
      { a: P['cadera' + l], b: P['rodilla' + l], r: 5.6, pierna: true }, { a: P['rodilla' + l], b: P['pie' + l], r: PANTORRILLA, pierna: true },
      { a: P['pie' + l], b: P['pie' + l], r: 4.2, pierna: true }]));
    let movido = [0, 0, 0];
    // Solo las piezas que pueden llegar a tocarse. Sentado en los hombros, los muslos van a los lados de la cabeza.
    const medio = k => por(suma(k.a, k.b), .5), largo = k => Math.hypot(...resta(k.a, k.b)) / 2, mias = bultos(agil.P), pares = [];
    for (const o of otros) for (const b of bultos(o.P)) for (const a of mias) {
      if (!(a.pierna && b.alto || b.pierna && a.alto) && Math.hypot(...resta(medio(a), medio(b))) < largo(a) + largo(b) + 32) pares.push([a, b]);
    }
    for (let n = 0; n < 16; n++) {
      let peor = null;
      for (const [a, b] of pares) {
        const { dif, d, s, t } = cercanos(suma(a.a, movido), suma(a.b, movido), b.a, b.b), mete = radioEn(a.r, s) + radioEn(b.r, t) - 1 - d;
        if (mete > .1 && (!peor || mete > peor.mete)) peor = { mete, hacia: d > .3 ? [dif[0] / d, dif[1] / d, 0] : [0, 1, 0] };
      }
      if (!peor) break;
      const va = suma(movido, peor.hacia, Math.min(3, peor.mete)), cuanto = Math.hypot(...va);
      movido = cuanto > 15 ? por(va, 15 / cuanto) : va;
    }
    for (const j in agil.P) agil.P[j] = suma(agil.P[j], movido);
    agil.L = lados(agil.P, agil.mira);
    const tomadas = new Set();
    for (const o of otros) for (const [de, a] of [[o, agil], [agil, o]]) {
      for (const parte of ['mano', 'pie']) for (const l of ['I', 'D']) {
        if (de === agil && tomadas.has(parte + l)) continue;
        const p = de.P[parte + l], cuales = ['manoI', 'manoD', 'pieI', 'pieD'].map(j => ({ j, d: dist2D(suma(p, de === agil ? movido : [0, 0, 0], -1), suma(a.P[j], a === agil ? movido : [0, 0, 0], -1)), z: Math.abs(p[2] - a.P[j][2]) }))
          .filter(x => x.d < 9).sort((x, y) => x.d + x.z * .3 - y.d - y.z * .3)[0];
        const quien = de === agil ? 'A' : 'P' + otros.indexOf(o), puede = permiso(quien, parte + l);
        if (cuales) {
          const peso = (1 - suave(5, 9, cuales.d)) * puede, j = cuales.j, m = j.slice(-1);
          if (peso > .5) toca.add(quien + parte + l);
          if (!peso) continue;
          if (de !== agil) tomadas.add(j);
          tocar(de, parte, l, a, j.slice(0, -1), m, peso);
          continue;
        }
        // Si no, contra lo que tenga más cerca del otro cuerpo.
        let mejor = null;
        for (const k of capsulas(a.P).slice(0, -6).concat(bultos(a.P).slice(-6))) {
          const { dif, d, t } = cercanos(p, p, k.a, k.b), fuera = d - radioEn(k.r, t);
          if (d > .3 && (!mejor || fuera < mejor.fuera)) mejor = { fuera, n: por(dif, 1 / d) };
        }
        const alto = parte === 'mano' ? 2.2 : 3.4, peso = mejor ? (1 - suave(5, 10, mejor.fuera)) * puede : 0;
        if (!peso) continue;
        if (peso > .5) toca.add(quien + parte + l);
        llevar(de.P, parte, l, suma(p, mejor.n, alto - mejor.fuera), peso);
        plantar(de, parte, l, mejor.n, peso);
      }
      de.L = lados(de.P, de.mira);
    }
    for (const c of [agil, ...otros]) pisar(c, null);
    return toca;
  }
  // Una palma o una planta contra una superficie de normal `n`.
  function plantar(c, parte, l, n, peso) {
    if (parte === 'mano') { c.manos[l] = { cierra: 0, apoya: { n, dedos: dedosDe(c, l, n), peso } }; return; }
    const e = lados(c.P, c.mira)[l].espinilla;
    let g = Math.atan2(-punto(e.d, n), punto(e.delante, n)) / RAD;
    if (g < -30) g += 180;
    (c.apoyado ??= {})[l] = TOBILLO + (limitar(g > 125 ? g - 180 : g, 0, 110) - TOBILLO) * peso;
  }
  // La mano (o el pie) de uno con la mano o el pie del otro.
  function tocar(de, parte, l, a, otra, m, peso) {
    const q = a.P[otra + m], brazo = unit(resta(q, de.P[(parte === 'mano' ? 'codo' : 'rodilla') + l]));
    const suyo = unit(resta(q, a.P[(otra === 'mano' ? 'codo' : 'rodilla') + m])), enfrente = punto(brazo, suyo) < -.55;
    if (parte === 'mano' && otra === 'mano') {
      // Cogidos: los dedos de uno, por dentro de los del otro.
      const eje = llano(cruz(brazo, de.L.frente), brazo);
      llevar(de.P, 'mano', l, suma(q, brazo, -1.6), peso);
      llevar(a.P, 'mano', m, suma(q, suyo, -1.6), peso);
      if (peso > .5) { de.manos[l] = { cierra: 1, eje, radio: 1.5 }; a.manos[m] = { cierra: 1, eje, radio: 1.5 }; }
    } else if (parte === 'mano' && !enfrente) {
      // Agarra el tobillo.
      llevar(de.P, 'mano', l, suma(q, suyo, -4), peso);
      if (peso > .5) de.manos[l] = { cierra: 1, eje: suyo, radio: 2.8 };
    } else {
      // Planta con palma (o con planta): uno empuja contra el otro.
      const alto = (parte === 'mano' ? 2.2 : 3.4) + (otra === 'mano' ? 2.2 : 3.4);
      llevar(de.P, parte, l, suma(q, brazo, -alto), peso);
      plantar(de, parte, l, por(brazo, -1), peso);
      plantar(a, otra, m, brazo, peso);
    }
  }

  // ---------- La rueda Cyr ----------
  //
  // Todo se calcula en el plano de la figura, como en los demás dibujos, y al final la figura
  // y la rueda giran y se inclinan juntas. Solo entonces se sabe qué toca el suelo.

  const R_RUEDA = 2.3, PLANTA = 3.4;       // el tubo, y del tobillo a la planta
  function tuboRueda(estado, C) {
    const pts = trazoRueda(estado).aro.map(p => de2D(p, p[2])), c = por(suma(pts[0], pts[36]), .5);
    return { pts, r: R_RUEDA, barra: true, rueda: true, aro: { c, eje: unit(cruz(resta(pts[0], c), resta(pts[18], c))), r: RUEDA_R }, color: C.ap };
  }

  // Los pies van encima del aro, no en su eje: sube el cuerpo entero lo que pidan los dos y
  // luego cada pierna ajusta lo que falte. El aro queda debajo del puente del pie.
  function pisarRueda(c, { pts, aro: { c: centro } }, fondo = {}) {
    const pies = ['I', 'D'].map(l => ({ l, peso: fondo['pie' + l]?.[1] || 0 })).filter(p => p.peso > .01);
    const sitio = l => {
      const p = c.P['pie' + l], q = pts.reduce((a, b) => Math.hypot(...resta(b, p)) < Math.hypot(...resta(a, p)) ? b : a);
      const n = unit(resta(centro, q)), eje = unit(cruz(n, cruz(resta(pts[18], centro), resta(pts[0], centro))));
      // Lo que el pie cruza el aro (de frente, todo; de perfil, nada) se echa hacia atrás.
      const hacia = c.L.frente, cruza = suma(hacia, eje, -punto(hacia, eje));
      return { n, mueve: suma(por(n, R_RUEDA + PLANTA), suma(cruza, n, -punto(cruza, n)), -4.5) };
    };
    if (pies.length) {
      const total = pies.reduce((s, p) => s + p.peso, 0), lugares = pies.map(p => ({ ...p, ...sitio(p.l), de: c.P['pie' + p.l] }));
      const todo = por(lugares.reduce((s, p) => suma(s, p.mueve, p.peso), [0, 0, 0]), Math.max(...pies.map(p => p.peso)) / total);
      for (const j in c.P) c.P[j] = suma(c.P[j], todo);
      for (const p of lugares) llevar(c.P, 'pie', p.l, suma(p.de, p.mueve), p.peso);
      c.L = lados(c.P, c.mira);
      for (const p of lugares) plantar(c, 'pie', p.l, p.n, p.peso);
    }
    pisar(c, null);
  }

  // Gira e inclina la figura con la rueda, y apoya en el suelo lo que llegue a él: los pies y las
  // manos que no van en el aro, y las manos que lo empujan contra el suelo, que se abren.
  function girarMundo(mundo, estado, rueda, C) {
    const { punto: lleva, direccion, deshacer } = giroDeRueda(estado), baja = R_RUEDA - 3.4, suelo = mundo.suelo ?? SUELO_M;
    const mover = q => suma(lleva(q), [0, baja, 0]), { P, manos } = mundo;
    const girarLados = ({ T, H, frente, ...L }) => ({ T: direccion(T), H: direccion(H), frente: direccion(frente),
      ...Object.fromEntries(['I', 'D'].map(l => [l, Object.fromEntries(Object.entries(L[l]).map(([parte, e]) =>
        [parte, { d: direccion(e.d), delante: direccion(e.delante), fuera: direccion(e.fuera) }]))])) });
    for (const j in P) P[j] = mover(P[j]);
    rueda.pts = rueda.pts.map(mover);
    for (const u of trazoRueda(estado).uniones) mundo.tubos.push({ pts: u.map(p => mover(de2D(p, p[2]))), r: R_RUEDA + .5, color: por(C.ap || [0, 0, 0], .45) });
    const c = { P, L: girarLados(mundo.lados), mira: mundo.mira }, pisan = {};
    for (const l of ['I', 'D']) {
      const m = manos[l], libre = 1 - (estado.fondo?.['pie' + l]?.[1] || 0), pie = P['pie' + l], alto = Math.abs(pie[1] - suelo - PLANTA);
      for (const q of ['eje', 'palma']) if (m[q]) m[q] = direccion(m[q]);
      pisan[l] = libre * (1 - suave(4, 9, alto));
      llevar(P, 'pie', l, [pie[0], suelo + PLANTA, pie[2]], pisan[l]);
      const mano = P['mano' + l], sube = mano[1] - suelo, enRueda = m.cierra > .5;
      if (enRueda && sube < 9) {
        // El aro pasa entre la palma y el suelo: los dedos, estirados, o se los pillaría.
        const n = unit(resta(mover(rueda.aro.c), mano));
        llevar(P, 'mano', l, suma(mano, n, R_RUEDA + 1.6), 1);
        manos[l] = { cierra: 0, apoya: { n, dedos: llano(suma(c.L.frente, unit(resta(mano, P['codo' + l])), .35), n), peso: 1 } };
      } else if (!enRueda && sube < 10) {
        const peso = 1 - suave(4, 10, sube);
        llevar(P, 'mano', l, [mano[0], suelo + 2.4, mano[2]], peso);
        manos[l] = { cierra: 0, apoya: { n: [0, 1, 0], dedos: dedosDe(c, l, [0, 1, 0]), peso } };
      }
    }
    const pies = c.L, arriba = [0, 1, 0];
    mundo.lados = girarLados(lados(Object.fromEntries(Object.entries(P).map(([j, p]) => [j, deshacer(suma(p, [0, -baja, 0]))])), mundo.mira));
    for (const l of ['I', 'D']) {
      // El pie gira con la figura; se aplana si pisa el suelo, y nunca lo atraviesa con la punta.
      const e = mundo.lados[l].espinilla, tumbado = llano(e.delante, arriba), antes = pies[l].pie, pie = P['pie' + l];
      let d = unit(suma(antes.d, resta(tumbado, antes.d), pisan[l]));
      const minimo = limitar((suelo + 1.2 - pie[1]) / 15, -1, 1);
      if (d[1] < minimo) d = suma(por(llano(suma(d, tumbado, .3), arriba), Math.sqrt(1 - minimo ** 2)), arriba, minimo);
      mundo.lados[l].pie = { d, delante: llano(suma(antes.delante, resta(arriba, antes.delante), pisan[l]), d), fuera: e.fuera };
      P['talon' + l] = suma(pie, d, -3);
      P['punta' + l] = suma(pie, d, 15);
    }
    marcasSuelo(mundo, estado, suelo, C);
  }

  // Si la rueda avanza en línea recta, es el suelo el que corre: unas marcas lo dejan ver.
  function marcasSuelo(mundo, estado, suelo, C) {
    if (!(estado.tramo?.fig.fotogramas || []).some(f => f.avance)) return;
    const CADA = 42, LEJOS = 5 * CADA;
    for (let n = -5; n <= 5; n++) {
      const x = n * CADA - (((estado.avance || 0) % CADA) + CADA) % CADA, largo = 44 * (1 - suave(LEJOS - 2 * CADA, LEJOS, Math.abs(x)));
      if (largo > 1) mundo.tubos.push({ pts: [[x, suelo + 1, -largo], [x, suelo + 1, largo]], r: .6, color: mezcla(C.ap || [0, 0, 0], [150, 140, 128], .6) });
    }
  }

  // ---------- Contactos ----------
  //
  // Las posturas se dibujaron para un monigote de palo, y el maniquí abulta más. Una barra
  // no cede: el cuerpo entero se aparta de ella lo justo para quedar apoyado. Una cuerda o
  // una tela sí: se desvía y sigue tensa a los dos lados de donde toca.

  // El bulto de cada pieza de maniqui.js, a grandes rasgos y nunca menos que la pieza: si
  // se cambia el cuerpo allí, hay que cambiarlo aquí. `r` es el radio, o una lista
  // [fracción, radio] si se estrecha.
  const PANTORRILLA = [[0, 3.8], [.15, 3.8], [.32, 4.8], [.5, 4.1], [.65, 3.1], [.8, 2.6], [1, 2.6]];
  const PIE = [[0, 2.5], [.25, 2.9], [.8, 3.4], [1, 2.8]];
  const capsulas = P => {
    const lado = unit(resta(P.hombroI, P.hombroD)), pecho = suma(P.espalda, unit(resta(P.cuello, P.espalda)), 12);
    const cadera = unit(resta(P.caderaI, P.caderaD));
    return [
      { a: suma(P.cadera, cadera, 4), b: suma(P.cadera, cadera, -4), r: 7.6 }, { a: P.cadera, b: P.espalda, r: 7 },
      { a: suma(pecho, lado, 5), b: suma(pecho, lado, -5), r: 8 }, { a: P.espalda, b: pecho, r: 7 },
      { a: P.hombroI, b: P.hombroD, r: 4.3, alto: true }, { a: P.cuello, b: P.cabeza, r: 3.8, alto: true }, { a: P.cabeza, b: P.cabeza, r: 8.4, alto: true },
      ...['I', 'D'].flatMap(l => [{ a: P['cadera' + l], b: P['rodilla' + l], r: 5.6 }, { a: P['rodilla' + l], b: P['pie' + l], r: PANTORRILLA },
        { a: P['talon' + l], b: P['punta' + l], r: PIE }])];
  };
  const radioEn = (r, t) => {
    if (!Array.isArray(r)) return r;
    const i = Math.max(1, r.findIndex(([f]) => f >= t)), [a, ra] = r[i - 1], [b, rb] = r[i];
    return ra + (rb - ra) * limitar((t - a) / (b - a), 0, 1);
  };

  // Los puntos más cercanos de dos segmentos, p-q y a-b.
  function cercanos(p, q, a, b) {
    const u = resta(q, p), v = resta(b, a), w = resta(p, a);
    const uu = punto(u, u), vv = punto(v, v), uv = punto(u, v), uw = punto(u, w), vw = punto(v, w), D = uu * vv - uv * uv;
    let s = D > 1e-6 * uu * vv && vv > 1e-6 ? limitar((uv * vw - vv * uw) / D, 0, 1) : limitar(-uw / (uu || 1), 0, 1);
    const t = vv > 1e-6 ? limitar((s * uv + vw) / vv, 0, 1) : 0;
    s = uu > 1e-6 ? limitar((t * uv - uw) / uu, 0, 1) : 0;
    const en = suma(p, u, s), otro = suma(a, v, t), dif = resta(en, otro);
    return { s, t, en, dif, d: Math.hypot(...dif) };
  }

  // Si la barra cae justo en el eje de una pieza, se aparta de lado (hacia arriba, si puede):
  // a lo largo de la pieza no saldría nunca.
  function deLado(c, [a, b]) {
    const n = cruz(resta(c.b, c.a), unit(resta(b, a))), largo = Math.hypot(...n);
    return largo < .5 ? [0, 1, 0] : por(n, (n[1] < 0 ? -1 : 1) / largo);
  }

  // Una barra es un tramo recto; un aro, muchos. El tramo que más cerca pasa de un punto.
  const tramosDe = t => t.pts.slice(1).map((b, i) => [t.pts[i], b]);
  const tramoCerca = (t, q) => t.pts.length === 2 ? t.pts : tramosDe(t).map(s => ({ s, d: cercanos(...s, q, q).d })).reduce((a, b) => b.d < a.d ? b : a).s;

  // Colgada de las corvas: la barra va en el hueco de la rodilla doblada, tocando el muslo y
  // la pantorrilla, y no en el centro de la rodilla, que es donde la pone el dibujo.
  function encajarCorvas(P, barras) {
    for (const t of barras) {
      let mueve = [0, 0, 0], total = 0, max = 0;
      for (const l of ['I', 'D']) {
        const R = P['rodilla' + l], [a, b] = tramoCerca(t, R), eje = unit(resta(b, a)), llano = v => suma(v, eje, -punto(v, eje));
        const hueco = suma(unit(resta(P['cadera' + l], R)), unit(resta(P['pie' + l], R)));
        const cos = Math.min(.95, Math.hypot(...hueco) / 2), hasta = llano(resta(a, R));
        const peso = (1 - suave(3, 5.5, Math.hypot(...hasta))) * suave(.15, .45, cos);
        if (!peso) continue;
        const fondo = Math.min(14, 7.9 / Math.sqrt(1 - cos * cos));
        mueve = suma(mueve, suma(hasta, unit(llano(hueco)), -fondo), peso);
        total += peso;
        max = Math.max(max, peso);
      }
      if (total) for (const j in P) P[j] = suma(P[j], mueve, max / total);
    }
  }

  function apoyarEnBarras(P, barras) {
    for (let n = 0; n < 10; n++) {
      let peor = null;
      for (const c of capsulas(P)) {
        const medio = suma(c.a, resta(c.b, c.a), .5), alcance = Math.hypot(...resta(c.b, c.a)) / 2 + 20;
        for (const t of barras) for (const s of tramosDe(t)) {
          // Del aro, solo los tramos que pasan cerca.
          if (t.aro && Math.hypot(...resta(s[0], medio)) > alcance) continue;
          const { dif, d, t: k } = cercanos(...s, c.a, c.b), mete = radioEn(c.r, k) + t.r - d;
          if (mete > .05 && (!peor || mete > peor.mete)) peor = { mete, hacia: d > .3 ? por(dif, -1 / d) : deLado(c, s) };
        }
      }
      if (!peor) return;
      for (const j in P) P[j] = suma(P[j], peor.hacia, peor.mete);
    }
  }

  // Una cuerda recta gana un vértice donde la toca el cuerpo. Una tela que ya va en curva, con
  // muchos puntos, se aparta punto a punto. Cerca de `fijos` (las manos) no se mueve.
  function desviar(t, cuerpo, fijos = []) {
    const suelta = p => fijos.length ? suave(4, 10, Math.min(...fijos.map(f => Math.hypot(...resta(f, p))))) : 1;
    if (t.curva) {
      // Tras apartarla se suaviza lo que se ha movido, y se vuelve a apartar: así no hace picos.
      for (let n = 0; n < 4; n++) {
        const movido = t.pts.map(() => false);
        t.pts = t.pts.map((p, i) => {
          for (const c of i ? cuerpo : []) {
            const { dif, d, t: k } = cercanos(p, p, c.a, c.b), mete = radioEn(c.r, k) + t.r - d;
            if (mete > 0 && d > .3) { p = suma(p, dif, mete / d * suelta(p)); movido[i] = true; }
          }
          return p;
        });
        if (n < 3) t.pts = t.pts.map((p, i, q) => movido[i] && q[i - 1] && q[i + 1] ? suma(por(p, .5), suma(q[i - 1], q[i + 1]), .25) : p);
      }
      return;
    }
    for (let n = 0; n < 8; n++) {
      let peor = null;
      for (let i = 1; i < t.pts.length; i++) for (const c of cuerpo) {
        const q = cercanos(t.pts[i - 1], t.pts[i], c.a, c.b), mete = (radioEn(c.r, q.t) + t.r - q.d) * suelta(q.en);
        if (mete > .15 && q.d > .05 && (!peor || mete > peor.mete)) peor = { ...q, mete, i };
      }
      if (!peor) return;
      const { i, s, en, dif, d, mete } = peor, nuevo = suma(en, dif, (mete + .05) / d), largo = Math.hypot(...resta(t.pts[i], t.pts[i - 1]));
      // Si ya hay un vértice al lado, se mueve ese; los extremos (el anclaje y la barra), nunca.
      const cual = s * largo < 2 ? i - 1 : (1 - s) * largo < 2 ? i : -1;
      if (cual > 0 && cual < t.pts.length - 1) t.pts[cual] = nuevo;
      else if (cual >= 0) return;
      else t.pts.splice(i, 0, nuevo);
    }
  }

  // La mano que agarra una barra se aparta a lo largo de ella hasta no pisar el muslo ni la cadera.
  function juntoAlCuerpo(c, eje, P, { pts: [a, b], aro }) {
    const hueco = q => Math.min(...capsulas(P).filter(k => !k.alto).map(k => { const { d, t } = cercanos(q, q, k.a, k.b); return d - radioEn(k.r, t); }));
    const largo = Math.hypot(...resta(b, a)), en = punto(resta(c, a), eje);
    for (let s = 0; s < 12; s += .5) for (const lado of [1, -1]) {
      const q = aro ? suma(aro.c, rotar(resta(c, aro.c), aro.eje, s * lado / aro.r)) : suma(c, eje, s * lado), x = en + s * lado;
      if ((aro || x > 4 && x < largo - 4) && hueco(q) > 3.6) return q;
    }
    return c;
  }
  const esPiezaTela = p => p[0] === 'tela' || p[0] === 'tela2';

  // Dónde queda el codo para que la mano llegue a `fin`, doblado hacia donde ya estaba. Si no
  // llega, el brazo se estira lo que falte: mejor eso que soltar el agarre.
  function doblar(raiz, medio, fin, l1, l2) {
    const v = resta(fin, raiz), d = Math.max(Math.hypot(...v), .01), e = por(v, 1 / d);
    if (d >= l1 + l2 - .01) return suma(raiz, e, d * l1 / (l1 + l2));
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const q = resta(medio, raiz), lado = suma(q, e, -punto(q, e));
    return suma(suma(raiz, e, a), Math.hypot(...lado) > .01 ? unit(lado) : [0, -1, 0], h);
  }

  // Lo que hay que ver de la figura: el centro y el alto de lo que ocupa el cuerpo en todos
  // sus pasos. Es el mismo en toda la figura, para que la cámara no se mueva sola.
  function encuadre(fig) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], redondo = [];
    fig.fotogramas.forEach((f, i) => {
      const e = estadoDibujo(fig, i, i, 1), { P, otros, suelo, tubos } = escenaManiqui(e, {});
      for (const Q of [P, ...otros.map(o => o.P)]) for (const j in Q) for (const c of [0, 1, 2]) { min[c] = Math.min(min[c], Q[j][c]); max[c] = Math.max(max[c], Q[j][c]); }
      if (e.rueda) redondo.push(...Object.values(P));
      if (suelo !== null) min[1] = Math.min(min[1], suelo);
      for (const t of tubos) if (t.rueda) for (const q of t.pts) { redondo.push(q); for (const c of [0, 1, 2]) { min[c] = Math.min(min[c], q[c]); max[c] = Math.max(max[c], q[c]); } }
    });
    // La rueda da vueltas: en horizontal ocupa un círculo, no un cuadrado.
    const lados = redondo.length ? 2 * Math.max(...redondo.map(q => Math.hypot(q[0] - (min[0] + max[0]) / 2, q[2] - (min[2] + max[2]) / 2)))
      : Math.hypot(max[0] - min[0], max[2] - min[2]), ancho = lados + 34, alto = (max[1] - min[1]) * 1.06 + 62;
    // `caja`: lo que ocupa la figura en horizontal y hacia abajo, desde el centro. Con suelo, la pared va detrás.
    return { centro: por(suma(min, max), .5), ancho: Math.max(ancho, alto / 1.2), caja: [lados / 2, (max[1] - min[1]) / 2] };
  }

  const mundos = new WeakMap();
  function pintarManiqui(L, w, h, estado, C) {
    const mano = L.cerca, { centro, ancho } = L.encuadre, v = L.vista;
    // Como en `escena`: la figura y su primer plano comparten el cálculo, mientras no cambien los colores.
    const clave = [C.ap, C.otra, C.fondo].join();
    let guardado = mundos.get(estado);
    if (guardado?.clave !== clave) mundos.set(estado, guardado = { clave, mundo: escenaManiqui(estado, C) });
    const { mundo } = guardado;
    let cam = { giro: v.giro, alto: v.alto, centro, esc: w / ancho * v.zoom, cx: w * (.5 + v.x), cy: h / 2 + w * v.y, caja: L.encuadre.caja };
    if (mano && estado.foco) {
      const { puntos: [a, b], k, giro, alto, zoom } = estado.foco;
      cam = { giro: giro + mano.giro, alto: limitar(alto + mano.alto, -80, 80), esc: w / ANCHO * limitar(zoom * mano.zoom, 1, ZOOM * 1.5),
        centro: suma(mundo.P[a], resta(mundo.P[b], mundo.P[a]), k), cx: w / 2, cy: h / 2 };
      L.vista = { ...v, zoom: cam.esc * ANCHO / w };
    }
    return Maniqui.pintar(L.ctx, w, h, mundo, cam, C.claro ? [250, 241, 226] : [104, 94, 84]);
  }

  // ---------- Colores (del CSS, siguen al aparato y al modo claro/oscuro) ----------

  const probador = document.createElement('canvas').getContext('2d');
  function rgb(valor, porDefecto) {
    probador.fillStyle = porDefecto;
    probador.fillStyle = (valor || '').trim() || porDefecto;
    const s = probador.fillStyle;
    if (s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    return s.match(/[\d.]+/g).slice(0, 3).map(Number);
  }
  const mezcla = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  function colores(el) {
    const st = getComputedStyle(el);
    const fondo = rgb(st.getPropertyValue('--surface-2'), '#1f232c');
    const luz = (fondo[0] * .3 + fondo[1] * .59 + fondo[2] * .11) / 255;
    const ap = rgb(st.getPropertyValue('--ap'), '#e86a92'), otra = rgb(st.getPropertyValue('--tela-2'), '#4fb3e8');
    const apagado = c => c.map((v, i) => v * .6 + fondo[i] * .4);
    return {
      fondo, claro: luz > .5,
      cuerpo: rgb(st.color, '#eef1f6'),
      barra: [240, 232, 214],
      ap, otra, apCola: apagado(ap), otraCola: apagado(otra),
      pelo: rgb(st.getPropertyValue('--pelo'), '#b07a4e'),
      anclaje: rgb(st.getPropertyValue('--muted'), '#9aa3b2'),
      linea: rgb(st.getPropertyValue('--line'), '#2b303b')
    };
  }

  // ---------- Pintar ----------

  // `lienzo` es lo que se ve en vertical del dibujo plano (240, o `alto` en
  // las figuras que no caben): se encuadra igual, con el suelo abajo, y la
  // cámara gira alrededor del centro de lo que se ve.
  function camara(vista, ancho, alto, lienzo = 240) {
    const g = vista.giro * RAD, h = vista.alto * RAD;
    const cg = Math.cos(g), sg = Math.sin(g), ch = Math.cos(h), sh = Math.sin(h);
    const esc = ancho / (ANCHO * lienzo / 240) * vista.zoom, cx = ancho * (.5 + vista.x), cy = alto / 2 + ancho * vista.y;
    const centro = lienzo / 2 - 120;
    return q => {
      const p = [q[0], q[1] - centro, q[2]];
      const x1 = p[0] * cg + p[2] * sg, z1 = -p[0] * sg + p[2] * cg;
      const y2 = p[1] * ch - z1 * sh, z2 = p[1] * sh + z1 * ch;
      const s = DIST / (DIST - z2) * esc;
      // z: para ordenar (lo de detrás primero); f: profundidad en horizontal, para apagar lo lejano.
      return { x: cx + x1 * s, y: cy - y2 * s, z: z2, f: z1, s };
    };
  }

  // Primer plano: la cámara de `foco` (ver dibujos.js), con la articulación en el
  // centro. Lo que se gira o se amplía a mano se suma, y se sigue girando a su alrededor.
  function enfocar({ pose, profundidad, foco }, lienzo, mano) {
    const P = levantar(pose, profundidad), [a, b] = foco.puntos;
    const v = { giro: foco.giro + mano.giro, alto: limitar(foco.alto + mano.alto, -80, 80), zoom: limitar(foco.zoom * mano.zoom, 1, ZOOM * 1.5), x: 0, y: 0 };
    const centro = suma(P[a], resta(P[b], P[a]), foco.k), p = camara({ ...v, zoom: 1 }, 1, 1.2, lienzo)(centro);
    return { ...v, centro, x: (.5 - p.x) * v.zoom, y: (.6 - p.y) * v.zoom };
  }

  function trazarCapsula(ctx, a, b, ra, rb) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    ctx.beginPath();
    if (L <= Math.abs(ra - rb) + .01) {
      const c = ra >= rb ? a : b;
      ctx.arc(c.x, c.y, Math.max(ra, rb), 0, 2 * Math.PI);
      return null;
    }
    const ang = Math.atan2(dy, dx), phi = Math.acos((ra - rb) / L);
    ctx.arc(a.x, a.y, ra, ang + phi, ang - phi + 2 * Math.PI);
    ctx.arc(b.x, b.y, rb, ang - phi, ang + phi);
    ctx.closePath();
    return { ang, phi };
  }

  // Tres tonos (luz, base, sombra) de un color, apagados hacia el fondo según la profundidad.
  function tonos(col, C, f) {
    const niebla = limitar((10 - f + (C.nitido || 0)) / 30, 0, 1) * .55;
    const base = C[col];
    return [mezcla(base, [255, 255, 255], .35), base, mezcla(base, [0, 0, 0], .38)].map(t => css(mezcla(t, C.fondo, niebla)));
  }

  function pintarCapsula(ctx, p, C, px) {
    const { a, b } = p, ra = p.ra * a.s, rb = p.rb * b.s;
    const [luz, base, sombra] = tonos(p.color, C, (a.f + b.f) / 2);
    if (p.pelo) {
      // Un mechón liso: sin sombreado, para que se funda con los de al lado, y con un
      // brillo fino a lo largo, por el lado de la luz.
      trazarCapsula(ctx, a, b, ra, rb);
      ctx.fillStyle = base;
      ctx.fill();
      const L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L < .01) return;
      let nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
      if (nx + ny > 0) { nx = -nx; ny = -ny; }
      ctx.beginPath();
      ctx.moveTo(a.x + nx * ra * .35, a.y + ny * ra * .35);
      ctx.lineTo(b.x + nx * rb * .35, b.y + ny * rb * .35);
      ctx.strokeStyle = luz;
      ctx.lineWidth = (ra + rb) * .09;
      ctx.lineCap = 'round';
      ctx.stroke();
      return;
    }
    // El borde (del color del fondo) va por los lados y no llega a las puntas,
    // para no morder la pieza contigua (como el contorno del brazo en el plano).
    const forma = trazarCapsula(ctx, a, b, ra, rb);
    if (p.borde && forma) {
      const { ang, phi } = forma;
      ctx.save();
      ctx.strokeStyle = css(C.fondo);
      ctx.lineWidth = 2.6 * px;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const s of [1, -1]) {
        const ca = Math.cos(ang + s * phi), sa = Math.sin(ang + s * phi);
        const A = [a.x + ca * ra, a.y + sa * ra], B = [b.x + ca * rb, b.y + sa * rb];
        ctx.moveTo(A[0] + (B[0] - A[0]) * .2, A[1] + (B[1] - A[1]) * .2);
        ctx.lineTo(A[0] + (B[0] - A[0]) * .8, A[1] + (B[1] - A[1]) * .8);
      }
      ctx.stroke();
      ctx.restore();
      trazarCapsula(ctx, a, b, ra, rb);
    }
    // Sombreado de cilindro, con la luz arriba a la izquierda.
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    let nx = L > .01 ? -(b.y - a.y) / L : -.707, ny = L > .01 ? (b.x - a.x) / L : -.707;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, r = (ra + rb) / 2;
    const g = ctx.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
    g.addColorStop(0, luz);
    g.addColorStop(.4, base);
    g.addColorStop(1, sombra);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function pintarSilueta(ctx, p, C, px) {
    trazarCapsula(ctx, p.a, p.b, p.ra * p.a.s + p.silueta * px, p.rb * p.b.s + p.silueta * px);
    ctx.fillStyle = css(C.fondo);
    ctx.fill();
  }

  function pintarEsfera(ctx, p, C, px) {
    const { c } = p, r = p.r * c.s;
    const [luz, base, sombra] = tonos(p.color, C, c.f);
    if (p.pelo) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = base;
      ctx.fill();
      return;
    }
    if (p.rizo) {
      // Un rizo: bola lisa (las de al lado se funden con ella en una sola
      // melena) con una onda clara encima.
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = base;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(c.x + r * .05, c.y + r * .1, r * .6, Math.PI * 1.05, Math.PI * 1.7);
      ctx.strokeStyle = luz;
      ctx.lineWidth = r * .22;
      ctx.lineCap = 'round';
      ctx.stroke();
      return;
    }
    if (p.borde) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, r + 1.3 * px, 0, 2 * Math.PI);
      ctx.fillStyle = css(C.fondo);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(c.x - r * .35, c.y - r * .4, r * .1, c.x, c.y, r);
    g.addColorStop(0, luz);
    g.addColorStop(.45, base);
    g.addColorStop(1, sombra);
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function pintar(L) {
    if (!L.ultimo) return;
    const { cv, ctx } = L;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    L.ancho = cv.clientWidth || L.ancho || 230;     // oculto no mide nada: se queda con lo último
    const w = Math.round(L.ancho * dpr), h = Math.round(w * 1.2);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const [estado, suelo] = L.ultimo;
    const C = colores(cv);
    const lienzo = estado.alto || 240;
    if (L.encuadre && pintarManiqui(L, w, h, estado, C)) return;
    if (L.cerca && estado.foco) L.vista = enfocar(estado, lienzo, L.cerca);
    const proy = camara(L.vista, w, h, lienzo);
    // De cerca, la niebla de lo lejano cuenta desde la envoltura, para que se vea siempre nítida.
    if (L.cerca && estado.foco) C.nitido = Math.min(0, proy(L.vista.centro).f - 15);
    const px = w / (ANCHO * lienzo / 240) * L.vista.zoom;
    const { cuerpo, ap } = escena(estado);
    ctx.clearRect(0, 0, w, h);

    // Suelo: una cuadrícula (más larga si el lienzo es más ancho), y la sombra del cuerpo justo debajo.
    ctx.save();
    ctx.strokeStyle = css(C.linea);
    ctx.lineWidth = Math.max(1, px * (suelo ? .9 : .6));
    ctx.globalAlpha = suelo ? 1 : .7;
    ctx.beginPath();
    const linea = (p, q) => { const A = proy(p), B = proy(q); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); };
    const medio = Math.round((lienzo / 2.4 - 20) / 20) * 20;
    // Si la rueda avanza, es el suelo el que pasa por debajo.
    const paso = -(((estado.avance || 0) % 20) + 20) % 20;
    for (let x = -medio + paso; x <= medio + .01; x += 20) if (x >= -medio) linea([x, SUELO, -40], [x, SUELO, 40]);
    for (let z = -40; z <= 40; z += 20) linea([-medio, SUELO, z], [medio, SUELO, z]);
    ctx.stroke();
    ctx.restore();
    if (!L.cerca) pintarSombra(L, cuerpo, proy, C);

    // Cuerpo y aparato, de atrás adelante. En el primer plano, solo lo que se ve.
    const dentro = (a, b, r) => !L.cerca || (Math.max(a.x, b.x) + r > 0 && Math.min(a.x, b.x) - r < w && Math.max(a.y, b.y) + r > 0 && Math.min(a.y, b.y) - r < h);
    const piezas = [...cuerpo, ...ap].flatMap(p => {
      if (p.c) { const c = proy(p.c); return dentro(c, c, p.r * c.s) ? { ...p, c, z: c.z } : []; }
      const a = proy(p.a), b = proy(p.b), z = (a.z + b.z) / 2 + (p.sesgo || 0);
      if (!dentro(a, b, p.ra * a.s + 3 * px)) return [];
      const q = { ...p, a, b, z };
      // El contorno de lo que va en trozos: la misma pieza, más gorda y del color del
      // fondo, un poco por detrás. Así separa lo que se cruza sin marcar los trozos.
      return p.contorno ? [{ ...q, z: z - trasero(a.z - b.z), silueta: p.contorno }, q] : q;
    });
    piezas.sort((p, q) => p.z - q.z);
    for (const p of piezas) (p.c ? pintarEsfera : p.silueta ? pintarSilueta : pintarCapsula)(ctx, p, C, px);
  }

  // La sombra del cuerpo en el suelo, justo debajo.
  function pintarSombra(L, cuerpo, proy, C) {
    const { ctx, sombra } = L, { width: w, height: h } = L.cv;
    if (sombra.width !== w || sombra.height !== h) { sombra.width = w; sombra.height = h; }
    const sctx = sombra.getContext('2d');
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = '#000';
    const alSuelo = p => proy([p[0], SUELO, p[2]]);
    for (const p of cuerpo) {
      if (p.c) { const c = alSuelo(p.c); sctx.beginPath(); sctx.ellipse(c.x, c.y, p.r * c.s, p.r * c.s * Math.max(.15, Math.sin(L.vista.alto * RAD)), 0, 0, 2 * Math.PI); sctx.fill(); continue; }
      const a = alSuelo(p.a), b = alSuelo(p.b);
      trazarCapsula(sctx, a, b, p.ra * a.s, p.rb * b.s);
      sctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = C.claro ? .1 : .35;
    ctx.drawImage(sombra, 0, 0);
    ctx.restore();
  }

  // ---------- El lienzo ----------

  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cambia el peinado (una parte, o entero) y repinta los lienzos que estén puestos.
  const alPeinar = new WeakMap();          // lienzo → cómo repintarlo
  function peinar(cambios) {
    peinado = { ...peinado, ...cambios };
    mechones = raices(peinado);
    escenas = new WeakMap();
    for (const cv of document.querySelectorAll('canvas')) alPeinar.get(cv)?.();
  }

  // Con `cerca`, el lienzo es el primer plano de la envoltura: la cámara va a lo que
  // diga cada paso, y al arrastrar o pellizcar se gira y se amplía desde ahí.
  // `maniqui`: la figura, si se pinta con el maniquí de madera (maniqui.js).
  function crear({ cerca = false, maniqui = null } = {}) {
    const cv = document.createElement('canvas');
    cv.width = 460;
    cv.height = 552;
    cv.setAttribute('role', 'img');
    const L = { cv, ctx: cv.getContext('2d'), sombra: document.createElement('canvas'), vista: { ...VISTA }, ultimo: null,
      cerca: cerca ? { giro: 0, alto: 0, zoom: 1 } : null,
      encuadre: maniqui && typeof Maniqui !== 'undefined' ? encuadre(maniqui) : null };
    let arrastre = null, pinza = null, viaje = null;
    const dedos = new Map();
    const repintar = () => pintar(L);
    alPeinar.set(cv, repintar);
    // Lleva la cámara a otra vista poco a poco.
    const irA = (hacia, dur = 700) => {
      cancelAnimationFrame(viaje);
      hacia = { ...L.vista, ...hacia };
      if (reducido()) { L.vista = hacia; repintar(); return; }
      const desde = { ...L.vista }, t0 = performance.now();
      const paso = ahora => {
        const k = Math.min(1, (ahora - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        for (const c in hacia) L.vista[c] = desde[c] + (hacia[c] - desde[c]) * e;
        repintar();
        if (k < 1 && cv.isConnected) viaje = requestAnimationFrame(paso);
      };
      viaje = requestAnimationFrame(paso);
    };

    // Zoom. Las cuentas van en anchos del lienzo, desde su centro: un punto del
    // dibujo que sin zoom está en q se ve en (x, y) + q * zoom.
    const enLienzo = e => {
      const r = cv.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.width - .6];
    };
    // Deja el punto del dibujo `q` (sin zoom) en `m`, con zoom `z`, sin dejar
    // huecos en los bordes: el dibujo ampliado siempre llena el lienzo.
    const encuadrar = (z, q, m) => {
      if (L.cerca) { L.cerca.zoom = limitar(L.cerca.zoom * z / L.vista.zoom, .4, 2); repintar(); return; }
      z = limitar(z, 1, ZOOM);
      L.vista.zoom = z;
      L.vista.x = limitar(m[0] - q[0] * z, -(z - 1) * .5, (z - 1) * .5);
      L.vista.y = limitar(m[1] - q[1] * z, -(z - 1) * .6, (z - 1) * .6);
      repintar();
    };
    const sinZoom = m => [(m[0] - L.vista.x) / L.vista.zoom, (m[1] - L.vista.y) / L.vista.zoom];
    const pellizco = () => {
      const [a, b] = [...dedos.values()];
      return { m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3 };
    };

    // Un dedo (o el ratón): arrastrar en horizontal gira alrededor; con ratón,
    // en vertical cambia la altura. Con el dedo, el arrastre vertical se queda
    // para hacer scroll. Dos dedos: pellizcar hace zoom y moverlos lo desplaza.
    cv.addEventListener('pointerdown', e => {
      cancelAnimationFrame(viaje);
      dedos.set(e.pointerId, enLienzo(e));
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      if (dedos.size === 1) {
        arrastre = { x: e.clientX, y: e.clientY, giro: (L.cerca || L.vista).giro, alto: (L.cerca || L.vista).alto, dedo: e.pointerType === 'touch' };
      } else if (dedos.size === 2) {
        // Hasta levantar todos los dedos, ya no se gira: así, al soltar uno, no da un salto.
        arrastre = null;
        const { m, d } = pellizco();
        pinza = { d, zoom: L.vista.zoom, q: sinZoom(m) };
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, enLienzo(e));
      if (pinza && dedos.size >= 2) {
        const { m, d } = pellizco();
        encuadrar(pinza.zoom * d / pinza.d, pinza.q, m);
        return;
      }
      if (!arrastre) return;
      const v = L.cerca || L.vista;
      v.giro = arrastre.giro + (e.clientX - arrastre.x) * .6;
      if (!arrastre.dedo) v.alto = limitar(arrastre.alto + (e.clientY - arrastre.y) * .4, L.cerca ? -80 : -5, 80);
      repintar();
    });
    const soltar = e => {
      dedos.delete(e.pointerId);
      if (dedos.size < 2) pinza = null;
      if (!dedos.size) arrastre = null;
    };
    cv.addEventListener('pointerup', soltar);
    cv.addEventListener('pointercancel', soltar);
    // Con dos dedos, que el navegador no amplíe la página ni haga scroll
    // (gesturestart es para Safari en iPhone).
    cv.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    cv.addEventListener('gesturestart', e => e.preventDefault());
    // En el ordenador: pellizcar en el trackpad (o Ctrl + rueda) hace zoom
    // hacia el puntero. La rueda sola sigue haciendo scroll.
    cv.addEventListener('wheel', e => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      cancelAnimationFrame(viaje);
      const m = enLienzo(e), dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      encuadrar(L.vista.zoom * Math.exp(-limitar(dy, -60, 60) * .01), sinZoom(m), m);
    }, { passive: false });
    // Doble toque: si hay zoom, lo quita; si no, vuelve a la vista de tres
    // cuartos (o a la del dibujo plano, si ya estaba).
    cv.addEventListener('dblclick', () => {
      if (L.cerca) { L.cerca = { giro: 0, alto: 0, zoom: 1 }; repintar(); return; }
      if (L.vista.zoom > 1.01) { irA({ zoom: 1, x: 0, y: 0 }, 400); return; }
      const enTresCuartos = Math.abs(L.vista.giro - VISTA.giro) < 1 && Math.abs(L.vista.alto - VISTA.alto) < 1;
      irA(enTresCuartos ? { ...VISTA, giro: 0, alto: 0 } : VISTA);
    });
    return {
      el: cv,
      pintar: (estado, suelo, etiqueta) => {
        L.ultimo = [estado, suelo];
        if (etiqueta) cv.setAttribute('aria-label', `${etiqueta} (en 3D)`);
        repintar();
        // El maniquí calcula cada transición entera antes de moverse: mejor en la pausa entre
        // dos pasos que al arrancar, que en un móvil se nota.
        clearTimeout(L.previa);
        const { i, j } = estado.tramo || {}, n = maniqui?.fotogramas.length;
        if (L.encuadre && i === j && n > 1) L.previa = setTimeout(() => cv.isConnected && escenaManiqui(estadoDibujo(maniqui, i + 1 < n ? i : 0, i + 1 < n ? i + 1 : 1, .5), {}), 150);
      },
      // Al pasar del plano a 3D, la cámara sale de la vista del dibujo plano.
      entrar: () => { L.vista = { ...VISTA, giro: 0, alto: 0 }; irA(VISTA, 900); },
      // Pone la cámara en una vista ({ giro, alto, zoom, x, y }; vale una parte) sin animar.
      vista: v => { cancelAnimationFrame(viaje); L.vista = { ...L.vista, ...v }; repintar(); }
    };
  }

  return {
    peinar,
    peinado: () => ({ ...peinado }),
    crear,
    plano,
    // En las figuras con maniquí se elige entre los tres dibujos: 'plano', 'clasico' (el 3D) o 'maniqui'.
    dibujo: () => { try { const d = localStorage.getItem(CLAVE_DIBUJO); return ['plano', 'clasico'].includes(d) ? d : 'maniqui'; } catch (e) { return 'maniqui'; } },
    recordarDibujo: d => { try { localStorage.setItem(CLAVE_DIBUJO, d); } catch (e) {} },
    activo: () => { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } },
    recordar: si => { try { localStorage.setItem(CLAVE, si ? '1' : '0'); } catch (e) {} }
  };
})();
