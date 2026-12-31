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
  const CLAVE = 'cuaderno-aereo-3d';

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

  function levantar(pose, profundidad = {}) {
    const hI = pose.hombroI || pose.cuello, hD = pose.hombroD || pose.cuello;
    const abierto = Math.min(1, dist2D(hI, hD) / (2 * HOMBRO));
    const perfil = 1 - abierto;
    // Un poco de profundidad también de frente, para saber qué lado va delante.
    const zH = HOMBRO * perfil + 2 * abierto, zC = CADERA * perfil + 2 * abierto;
    // De frente, cada cadera se separa hacia su hombro.
    const k = CADERA / (2 * HOMBRO), lat = [(hI[0] - hD[0]) * k, (hI[1] - hD[1]) * k];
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
    const fuera = (a, b, largo) => {
      const r = Math.min(1, dist2D(a, b) / (largo * .995));
      return largo * Math.sqrt(1 - r * r);
    };
    if (typeof MEDIDAS !== 'undefined') {
      for (const [raiz, medio, fin, l1, l2, lado, pierna] of [
        [hI, 'codoI', 'manoI', MEDIDAS.brazo, MEDIDAS.antebrazo, 1, false],
        [hD, 'codoD', 'manoD', MEDIDAS.brazo, MEDIDAS.antebrazo, 2 * abierto - 1, false],
        [c, 'rodillaI', 'pieI', MEDIDAS.muslo, MEDIDAS.pierna, 1, true],
        [c, 'rodillaD', 'pieD', MEDIDAS.muslo, MEDIDAS.pierna, 2 * abierto - 1, true]]) {
        const z1 = lado * fuera(raiz, pose[medio], l1), z2 = fuera(pose[medio], pose[fin], l2);
        // La rodilla no se dobla al revés: si la pierna saliera más que el muslo, va hacia atrás.
        // Con un margen: si salen lo mismo (una pierna estirada hacia un lado), no hay rodilla doblada.
        const s2 = pierna && z2 / l2 > Math.abs(z1) / l1 + .04 ? -lado : lado;
        P[medio][2] += z1;
        P[fin][2] += z1 + s2 * z2;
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
  function aro(centro, eje, r) {
    const e = unit(eje);
    const u = unit(cruz(e, Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), w = cruz(e, u);
    const pts = [];
    for (let n = 0; n <= 16; n++) {
      const t = n / 16 * 2 * Math.PI;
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
  function lados(P, mira = 1) {
    const T = unit(resta(P.cuello, P.cadera)), H = unit(resta(P.hombroI, P.hombroD));
    const f = cruz(T, H), signo = (Math.abs(f[2]) > .5 && f[2] < 0 ? -1 : 1) * (mira < 0 ? -1 : 1);
    const frente = unit(por(f, signo)), C = unit(resta(P.caderaI, P.caderaD));
    const pierna = l => {
      const s = {};
      for (const parte in SEGMENTOS) {
        const [a, b] = SEGMENTOS[parte], d = unit(resta(P[b + l], P[a + l]));
        let del = suma(por(cruz(por(d, -1), C), signo), frente, .05);
        del = unit(suma(del, d, -punto(del, d)));
        s[parte] = { d, delante: del, fuera: por(cruz(d, del), signo * (l === 'I' ? 1 : -1)) };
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

  // El cuerpo de una figura con telas: articulaciones, lados, pies y las curvas.
  function conTelas(estado, profundidad) {
    const P = levantar(estado.pose, profundidad), L = lados(P, estado.mira);
    ponerPies(P, L, estado.flexion, estado.pies);
    const telas = estado.aparato.filter(p => p[0] === 'tela' || p[0] === 'tela2')
      .map(([tipo, A, B, k]) => {
        // La cola, lo que cuelga del último punto pegado al cuerpo, va más oscura: en
        // una envoltura hay que distinguirla de la tela que viene de arriba.
        const ultimo = q => q.reduce((n, p, i) => Array.isArray(p) && typeof p[0] === 'string' && p[0] !== 'cae' && p[0] !== 'entre' ? i : n, -1);
        const fin = Math.min(ultimo(A), ultimo(B));
        const { pts, indice } = curva(puntosTela(P, L, A, B, k));
        return { otra: tipo === 'tela2', pts, cola: fin < 0 ? Infinity : indice[fin] };
      });
    return { P, telas };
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
    const { P, telas } = pies ? conTelas(estado, profundidad) : { P: levantar(pose, profundidad), telas: [] };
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
    const ap = [];
    // Trozos cortos, para que se ordenen bien con el cuerpo al cruzarse.
    const tramo = (a, b, r, color = 'ap') => {
      const n = Math.max(1, Math.ceil(Math.hypot(...resta(b, a)) / 9));
      for (let i = 0; i < n; i++) ap.push({ a: suma(a, resta(b, a), i / n), b: suma(a, resta(b, a), (i + 1) / n), ra: r, rb: r, color });
    };
    for (const { otra, pts, cola } of telas) {
      for (let i = 1; i < pts.length; i++) ap.push({ a: pts[i - 1], b: pts[i], ra: R_TELA, rb: R_TELA, color: (otra ? 'otra' : 'ap') + (i > cola ? 'Cola' : ''), sesgo: .5, contorno: 1 });
    }
    const barrasPerfil = aparato.filter(p => p[0] === 'barra' && !p[2]).map(p => p[1]);
    const enBarra = q => barrasPerfil.some(b => dist2D(q, b) < .6);
    for (const [tipo, a, b] of aparato) {
      if (tipo === 'linea' || tipo === 'cuerda') {
        if (barrasPerfil.length && (enBarra(a) || enBarra(b))) {
          // Las dos cuerdas del trapecio, una a cada lado de la barra.
          for (const z of [TRAPECIO, -TRAPECIO]) tramo(de2D(a, z), de2D(b, z), 1.9);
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
        tramo(de2D(a, -TRAPECIO - 3), de2D(a, TRAPECIO + 3), 3.2);
      } else if (tipo === 'anclaje') {
        for (const z of barrasPerfil.length ? [TRAPECIO, -TRAPECIO] : [0]) ap.push({ c: de2D(a, z), r: 3.4, color: 'anclaje' });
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
    return { cuerpo, ap };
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
    for (let x = -medio; x <= medio; x += 20) linea([x, SUELO, -40], [x, SUELO, 40]);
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
  function crear({ cerca = false } = {}) {
    const cv = document.createElement('canvas');
    cv.width = 460;
    cv.height = 552;
    cv.setAttribute('role', 'img');
    const L = { cv, ctx: cv.getContext('2d'), sombra: document.createElement('canvas'), vista: { ...VISTA }, ultimo: null,
      cerca: cerca ? { giro: 0, alto: 0, zoom: 1 } : null };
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
    activo: () => { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } },
    recordar: si => { try { localStorage.setItem(CLAVE, si ? '1' : '0'); } catch (e) {} }
  };
})();
