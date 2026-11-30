// Motor «datos» (La Brigada Antitrolas): estadística con datos de verdad y con datos que mienten.
//   trituradora → la máquina multiplica las cifras de un número hasta que queda una sola (persistencia multiplicativa)
//   barras      → construir un gráfico de barras arrastrando cada barra hasta su altura, con escala de 1, 2, 5 o 10
//   sectores    → leer un gráfico de sectores: si son 24 alumnos y la mitad eligió fútbol, ¿cuántos son?
//   resumen     → media (nivelando torres), mediana (ordenando), moda y rango de unas estimaciones
//   histograma  → repartir estimaciones (2,35 m, 2,8 m…) en intervalos y ver qué forma tienen
//   muestra     → ¿a quién preguntas para que la encuesta no salga torcida?
//   grafico     → un anuncio con un gráfico que no empieza en 0: ¿«el triple»? Sella y destápalo.
// Nivel: { modo, generar: { dif: 1-5, … } }
import { el, svg, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, tampones, estampa, fmt, T } from './expediente.js';

const COL = ['#ffc531', '#5ec3ff', '#ff8ac4', '#9bd84a', '#ff8a1f', '#cda8ff'];
const cifrasDe = (n) => String(n).split('').map(Number);
const cadena = (n) => { const out = [n]; while (out.at(-1) >= 10) out.push(cifrasDe(out.at(-1)).reduce((a, b) => a * b, 1)); return out; };
const TEMAS = [
  { q: 'Deporte favorito de 5.º', cats: ['Fútbol', 'Baloncesto', 'Natación', 'Patinaje', 'Pádel'] },
  { q: 'Fruta del recreo', cats: ['Manzana', 'Plátano', 'Mandarina', 'Uvas', 'Pera'] },
  { q: 'Cómo venimos al cole', cats: ['Andando', 'Coche', 'Bus', 'Bici', 'Metro'] },
  { q: 'Mascota en casa', cats: ['Perro', 'Gato', 'Peces', 'Pájaro', 'Ninguna'] },
];

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const dif = g.dif ?? 1;
  if (d.modo === 'trituradora') {
    let n;
    do n = dif <= 1 ? azar(12, 59) : dif <= 3 ? elige([azar(25, 99), 39, 77, 68, 86, 49, 57]) : elige([azar(120, 999), 277, 679, 999, 388, 486]);
    while (cadena(n).length < (dif <= 1 ? 2 : 3) || /0/.test(String(n).slice(0, -1)) && dif > 1);
    d.n = n; d.cadena = cadena(n);
  } else if (d.modo === 'barras') {
    const tema = elige(TEMAS), k = dif <= 2 ? 4 : 5;
    const paso = dif <= 1 ? 1 : dif === 2 ? 2 : dif === 3 ? 5 : 10;
    const max = paso * 8;
    const medio = paso % 2 === 0 ? paso / 2 : paso;
    d.tema = tema.q; d.cats = tema.cats.slice(0, k); d.paso = paso; d.max = max; d.medio = medio;
    do d.vals = Array.from({ length: k }, () => azar(1, max / medio) * medio); while (new Set(d.vals).size < k - 1);
    d.formato = dif <= 2 ? 'palitos' : 'tabla';
  } else if (d.modo === 'sectores') {
    const N = elige(dif <= 2 ? [12, 16, 20, 24, 40] : [24, 30, 36, 60, 120]);
    const fr = elige(dif <= 2 ? [[1, 2], [1, 4], [1, 4]] : [[1, 3], [1, 6], [1, 2], [1, 3]]);
    const tema = elige(TEMAS);
    const partes = dif <= 2 ? [[1, 2], [1, 4], [1, 4]] : elige([[[1, 2], [1, 3], [1, 6]], [[1, 3], [1, 3], [1, 6], [1, 6]], [[1, 2], [1, 4], [1, 8], [1, 8]]]);
    if (partes.some(([a, b]) => (N * a) % b)) return generar(spec);
    d.N = N; d.partes = partes; d.cats = barajar(tema.cats).slice(0, partes.length); d.tema = tema.q; d.pide = azar(0, partes.length - 1);
  } else if (d.modo === 'resumen') {
    const que = g.que ?? elige(['media', 'mediana', 'moda', 'rango']);
    d.que = que;
    if (que === 'media' && dif <= 2) { const n = azar(3, 5); let v; do v = Array.from({ length: n }, () => azar(1, 9)); while (v.reduce((a, b) => a + b) % n || new Set(v).size < 2); d.datos = v; d.torres = true; d.ctx = 'goles en los partidos del recreo'; d.u = 'goles'; }
    else {
      const n = que === 'mediana' && dif <= 3 ? elige([5, 7]) : azar(6, 9);
      const base = elige([[120, 180, 'cm', 'estimaciones del largo de la mesa del profe'], [3, 9, 'm', 'estimaciones del ancho de la pizarra'], [20, 45, 'cm', 'estimaciones del largo de un libro'], [1, 10, '', 'notas del último control']]);
      d.datos = Array.from({ length: n }, () => azar(base[0], base[1]));
      if (que === 'moda') { const m = elige(d.datos); d.datos[azar(0, n - 1)] = m; d.datos[(d.datos.indexOf(m) + 2) % n] = m; }
      d.u = base[2]; d.ctx = base[3];
    }
  } else if (d.modo === 'histograma') {
    const n = dif <= 3 ? 10 : 14, ini = elige([2, 3]);
    d.ancho = 0.5; d.ini = ini; d.bins = 4;
    d.datos = Array.from({ length: n }, () => +(ini + Math.random() * 1.99).toFixed(2)).map((v) => +(Math.round(v * 20) / 20).toFixed(2));
  } else if (d.modo === 'muestra') d.caso = elige(MUESTRAS);
  else if (d.modo === 'grafico') {
    const a = azar(40, 90), b = a + azar(2, 8);
    const ini = Math.floor(a / 10) * 10 - (a % 10 < 3 ? 10 : 0);
    const claim = elige(['el doble', 'el triple', 'muchísimos más']);
    d.a = a; d.b = b; d.ini = Math.max(0, ini); d.claim = claim; d.honesto = false;
    if (Math.random() < 0.35) { d.claim = elige(['el doble', 'el triple']); d.a = azar(10, 25); d.b = d.a * (d.claim === 'el doble' ? 2 : 3); d.ini = 0; d.honesto = true; } d.marca = elige(['Champú Melenón', 'Zapatillas Volando', 'Cereales Crujis']);
    d.mide = elige(['clientes contentos', 'ventas en un mes', 'votos en la encuesta']);
  }
  return d;
}
const MUESTRAS = [
  { q: '¿Cuál es el deporte favorito de los alumnos del cole?', ops: [
    ['Preguntar a los que salen del entrenamiento de baloncesto', 'Casi todos dirán baloncesto: ya están en un equipo de baloncesto.'],
    ['Preguntar a 5 alumnos de cada clase, elegidos por sorteo', null],
    ['Preguntar solo a 5.º A', 'Una clase no es todo el cole: los de 1.º pueden pensar muy distinto.'],
    ['Preguntar a mis amigos', 'Tus amigos se parecen a ti: es fácil que les guste lo mismo.']] },
  { q: '¿Cuánto tiempo tardan los alumnos en llegar al cole?', ops: [
    ['Preguntar a los que llegan en el autobús de ruta', 'Los del autobús viven lejos: saldría un tiempo mayor que el real.'],
    ['Preguntar a los primeros 10 que entran por la puerta', 'Los primeros suelen ser los que viven más cerca.'],
    ['Preguntar a 4 alumnos de cada clase, elegidos al azar de la lista', null],
    ['Preguntar a los profesores', 'Los profes no son alumnos: la pregunta era sobre los alumnos.']] },
  { q: '¿Les gusta la comida del comedor?', ops: [
    ['Preguntar a los que repiten plato', 'Si repiten, es que les gusta: salen todos contentos.'],
    ['Preguntar a los que no se comen el segundo', 'Si no se lo comen, es que no les gusta: salen todos quejándose.'],
    ['Preguntar a 3 alumnos de cada mesa, por sorteo', null],
    ['Preguntar a la cocinera', 'Ella no come en el comedor del cole. Y además, ¿qué va a decir?']] },
  { q: '¿Cuántos libros leen al mes los alumnos de 5.º?', ops: [
    ['Preguntar en la biblioteca a la hora del recreo', 'Los que están en la biblioteca en el recreo leen más que la media.'],
    ['Preguntar a todos los de 5.º, de forma anónima', null],
    ['Preguntar en voz alta en clase, levantando la mano', 'Delante de todos, alguno dirá que lee más de lo que lee.'],
    ['Preguntar al club de lectura', 'Al club de lectura van los que más leen.']] },
];

export function ronda(d, ctx) {
  ({ trituradora, barras, sectores, resumen, histograma, muestra, grafico })[d.modo](d, ctx);
}

/* ------------------------------------------------------------ la trituradora (persistencia multiplicativa) */
function trituradora(d, ctx) {
  ctx.reto(`La trituradora multiplica **las cifras** del número. Si sale más de una cifra, vuelve a entrar. ¿Qué sale con **${d.n}**?`);
  ctx.pista(`Por ejemplo, 39 → 3 × 9 = 27 → 2 × 7 = 14 → 1 × 4 = 4. Tres vueltas.`);
  const boca = el('div', { class: 'bg-boca', text: d.n });
  const maquina = el('div', { class: 'bg-trituradora' }, el('div', { class: 'bg-tolva' }, boca), el('div', { class: 'bg-motor-tri' }, el('span', { class: 'bg-engranaje' }), el('span', { class: 'bg-engranaje dos' })), el('small', { text: 'TRITURADORA DE CIFRAS' }));
  const lista = el('ol', { class: 'bg-vueltas' });
  ctx.escenario.append(el('div', { class: 'bg-lab' }, maquina, lista));
  let k = 0, err = 0;
  const vuelta = () => {
    const actual = d.cadena[k], sig = d.cadena[k + 1];
    const i = campo('Resultado', 4);
    const li = el('li', {}, el('span', { text: `${cifrasDe(actual).join(' × ')} =` }), i);
    lista.append(li);
    ctx.acciones.replaceChildren();
    const ok = () => {
      const v = lee(i); if (v == null) return ctx.aviso('Escribe lo que sale.', true);
      if (v !== sig) {
        err++; i.classList.add('mal'); temblor(i, 5); suena('mal');
        if (err >= 4) { i.value = sig; i.classList.add('dado'); }
        else return ctx.aviso(v === cifrasDe(actual).reduce((a, b) => a + b, 0) ? 'Eso es la suma. La trituradora **multiplica**.'.replace(/\*\*/g, '') : `Revisa: ${cifrasDe(actual).join(' × ')}.`, true);
      } else { i.classList.add('bien'); suena('clic'); }
      i.readOnly = true; ctx.aviso('');
      k++;
      if (!ctx.pizarra) gsap.fromTo(maquina.querySelectorAll('.bg-engranaje'), { rotation: 0 }, { rotation: 360, duration: 0.6, ease: 'power2.inOut' });
      boca.textContent = sig;
      if (sig < 10) {
        chispasEn(boca, 12, '#ffc531');
        return ctx.fin(Math.max(0, 3 - err), `**${d.cadena.join(' → ')}.** ${d.cadena.length - 1} vuelta${d.cadena.length > 2 ? 's' : ''}. ${d.cadena.length > 3 ? 'Este número aguanta mucho.' : 'Si sale un 0 en algún momento, la máquina para enseguida.'}`);
      }
      vuelta();
    };
    ctx.boton('Triturar', ok); conIntro(i, ok);
  };
  vuelta();
  ctx.pistas([
    { texto: 'Solo se multiplican las cifras del número que está en la boca de la máquina.' },
    { texto: `Ahora: ${cifrasDe(d.cadena[Math.min(k, d.cadena.length - 2)]).join(' × ')}.` },
    { texto: `Da ${d.cadena.length - 1} vueltas en total.` },
  ]);
  window.__sol = d.cadena;
}

/* ------------------------------------------------------------ construir un gráfico de barras */
function barras(d, ctx) {
  ctx.reto(`Haz el gráfico de barras de la encuesta «**${d.tema}**». Arrastra cada barra hasta su altura.`);
  ctx.pista(`Mira la escala: cada raya del gráfico vale **${d.paso}**${d.paso > 1 ? '. Las alturas que caen entre dos rayas van en medio.' : '.'}`);
  // los datos
  const datos = el('div', { class: 'bg-ficha bg-datos' }, el('header', {}, el('b', { text: 'Resultados' })),
    el('table', { class: 'bg-tabla' }, el('tbody', {}, d.cats.map((c, k) => el('tr', {}, el('th', { text: c }), el('td', { text: d.formato === 'palitos' ? '' : d.vals[k] }, d.formato === 'palitos' ? palitos(d.vals[k]) : null))))));
  // el gráfico
  const H = 300, Wb = 64, gap = 26, n = d.cats.length, W = 60 + n * (Wb + gap);
  const y = (v) => H - 20 - (v / d.max) * (H - 50);
  let fondo = '';
  for (let v = 0; v <= d.max; v += d.paso) fondo += `<path d="M50 ${y(v)} H${W}" stroke="${v ? '#c9cbe0' : T}" stroke-width="${v ? 1.5 : 3}"/>` + ((v / d.paso) % 2 === 0 ? `<text x="42" y="${y(v) + 6}" text-anchor="end" font-family="Rotulo,sans-serif" font-weight="800" font-size="16" fill="${T}">${v}</text>` : '');
  const s = svg(`0 0 ${W + 10} ${H + 40}`, `${fondo}<path d="M50 ${y(d.max) - 10} V${y(0)}" stroke="${T}" stroke-width="3"/>${d.cats.map((c, k) => `<text x="${60 + k * (Wb + gap) + Wb / 2}" y="${H + 16}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="800" font-size="14" fill="${T}">${c}</text>`).join('')}`, { class: 'bg-grafico', width: W + 10, height: H + 40 });
  const alturas = d.cats.map(() => 0);
  const barrasN = d.cats.map((c, k) => {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x: 60 + k * (Wb + gap), width: Wb, y: y(0), height: 0, fill: COL[k % COL.length], stroke: T, 'stroke-width': 3, tabindex: 0, class: 'bg-barra', 'aria-label': c }).forEach(([a, v]) => r.setAttribute(a, v));
    const tir = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x: 60 + k * (Wb + gap) - 4, width: Wb + 8, y: y(0) - 9, height: 14, rx: 6, fill: T, class: 'bg-tirador' }).forEach(([a, v]) => tir.setAttribute(a, v));
    s.append(r, tir);
    return { r, tir };
  });
  const medio = d.medio;
  const pon = (k, v) => { v = Math.max(0, Math.min(d.max, Math.round(v / medio) * medio)); if (v === alturas[k]) return; alturas[k] = v; barrasN[k].r.setAttribute('y', y(v)); barrasN[k].r.setAttribute('height', y(0) - y(v)); barrasN[k].tir.setAttribute('y', y(v) - 9); suena('clic'); };
  s.style.touchAction = 'none';
  let arr = null;
  const valorEn = (ev) => { const r = s.getBoundingClientRect(); const kk = r.height / (H + 40); return ((H - 20 - (ev.clientY - r.top) / kk) / (H - 50)) * d.max; };
  const colEn = (ev) => { const r = s.getBoundingClientRect(); const kk = r.width / (W + 10); const x = (ev.clientX - r.left) / kk; const k = Math.floor((x - 60 + gap / 2) / (Wb + gap)); return k >= 0 && k < n ? k : null; };
  s.addEventListener('pointerdown', (ev) => { if (hecho) return; const k = colEn(ev); if (k == null) return; arr = k; s.setPointerCapture?.(ev.pointerId); pon(k, valorEn(ev)); });
  s.addEventListener('pointermove', (ev) => arr != null && pon(arr, valorEn(ev)));
  s.addEventListener('pointerup', () => (arr = null));
  barrasN.forEach(({ r }, k) => r.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowUp') { ev.preventDefault(); pon(k, alturas[k] + medio); } if (ev.key === 'ArrowDown') { ev.preventDefault(); pon(k, alturas[k] - medio); } }));
  ctx.escenario.append(el('div', { class: 'bg-lab' }, datos, el('div', { class: 'bg-tablero' }, s)));
  if (ctx.primera) import('./efectos.js').then(({ mano }) => mano(barrasN[0].tir, { tipo: 'arrastra', demora: 1600 }));
  let hecho = false, int = 0;
  ctx.boton('Comprobar', () => {
    if (hecho) return;
    int++;
    const mal = d.vals.map((v, k) => alturas[k] !== v);
    if (!mal.some(Boolean)) { hecho = true; chispasEn(s, 14, '#ffc531'); return ctx.fin(int === 1 ? 3 : 2, `**Gráfico correcto.** La más votada: ${d.cats[d.vals.indexOf(Math.max(...d.vals))]} (${Math.max(...d.vals)}). Con escala de ${d.paso}, cada raya vale ${d.paso}${d.paso > 1 ? ' y las mitades quedan entre dos rayas' : ''}.`); }
    mal.forEach((m, k) => m && temblor(barrasN[k].r, 4)); suena('mal');
    const k = mal.indexOf(true);
    if (int >= 3) { hecho = true; d.vals.forEach((v, j) => pon(j, v)); return ctx.fin(0, `Así quedaba. Cada raya valía **${d.paso}**: ${d.cats.map((c, j) => `${c} ${d.vals[j]}`).join(', ')}.`); }
    ctx.aviso(`Revisa ${d.cats[k]}: ${alturas[k] > d.vals[k] ? 'te has pasado' : alturas[k] ? 'te has quedado corto' : 'está vacía'}. Cada raya vale ${d.paso}.`, true);
  });
  ctx.pistas([
    { texto: `Mira los números del eje: van de ${2 * d.paso} en ${2 * d.paso}, y hay una raya en medio.` },
    { texto: `Cada raya vale **${d.paso}**. ${d.vals[0]} son ${d.vals[0] / d.paso} rayas.` },
    { texto: `${d.cats[0]}: ${d.vals[0]}. ${d.cats[1]}: ${d.vals[1]}.` },
  ]);
  window.__sol = d.vals;
}
// recuento con palitos de cinco en cinco
function palitos(n) {
  const out = el('span', { class: 'bg-palitos', 'aria-label': String(n) });
  for (let k = 0; k < Math.floor(n / 5); k++) out.append(svg('0 0 36 28', `<path d="M4 2v24M11 2v24M18 2v24M25 2v24M1 22L30 6" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/>`, { width: 32, height: 26 }));
  if (n % 5) out.append(svg(`0 0 ${(n % 5) * 7 + 2} 28`, Array.from({ length: n % 5 }, (_, j) => `<path d="M${4 + j * 7} 2v24" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/>`).join(''), { width: (n % 5) * 7 + 2, height: 26 }));
  return out;
}

/* ------------------------------------------------------------ gráfico de sectores */
function sectores(d, ctx) {
  const [a, b] = d.partes[d.pide];
  const sol = (d.N * a) / b;
  ctx.reto(`En la encuesta «${d.tema}» han contestado **${d.N} alumnos**. ¿Cuántos eligieron **${d.cats[d.pide]}**?`);
  ctx.pista('Mira qué parte del círculo ocupa: ¿la mitad, un cuarto, un tercio…?');
  let ang = -Math.PI / 2, dib = '';
  d.partes.forEach(([p, q], k) => {
    const a2 = ang + (2 * Math.PI * p) / q, x1 = 150 + 120 * Math.cos(ang), y1 = 150 + 120 * Math.sin(ang), x2 = 150 + 120 * Math.cos(a2), y2 = 150 + 120 * Math.sin(a2);
    const med = (ang + a2) / 2;
    dib += `<path d="M150 150 L${x1.toFixed(1)} ${y1.toFixed(1)} A120 120 0 ${p / q > 0.5 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${COL[k]}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`;
    dib += `<text x="${(150 + 72 * Math.cos(med)).toFixed(1)}" y="${(155 + 72 * Math.sin(med)).toFixed(1)}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="15" fill="${T}">${d.cats[k]}</text>`;
    ang = a2;
  });
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, svg('0 0 300 300', dib, { class: 'bg-grafico', width: 300, height: 300 })));
  const i = campo('Alumnos', 4);
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: `${d.cats[d.pide]}:` }), i, el('span', { text: 'alumnos' }))));
  const nombre = { 2: 'la mitad', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto', 8: 'un octavo' }[b];
  let int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe cuántos.', true);
    int++;
    if (v === sol) { i.classList.add('bien'); i.readOnly = true; return ctx.fin(int === 1 ? 3 : 2, `**${sol} alumnos.** ${d.cats[d.pide]} ocupa ${nombre} del círculo: ${d.N} : ${b} = ${sol}.`); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = sol; i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, `Eran **${sol}**. Ocupa ${nombre} del círculo, así que es ${nombre} de ${d.N}: ${d.N} : ${b} = ${sol}.`); }
    ctx.aviso('¿Cuántos trozos como ese caben en el círculo entero? Reparte los alumnos entre esos trozos.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: `¿Cuántos trozos iguales a ${d.cats[d.pide]} harían falta para completar el círculo?` },
    { texto: `Es **${nombre}** del círculo.` },
    { texto: `${nombre[0].toUpperCase() + nombre.slice(1)} de ${d.N}: ${d.N} : ${b}.` },
  ]);
  window.__sol = sol;
}

/* ------------------------------------------------------------ media, mediana, moda y rango */
function resumen(d, ctx) {
  const v = d.datos, n = v.length, ord = [...v].sort((a, b) => a - b);
  const media = v.reduce((a, b) => a + b, 0) / n;
  const mediana = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2;
  const cuenta = {}; v.forEach((x) => (cuenta[x] = (cuenta[x] || 0) + 1));
  const maxc = Math.max(...Object.values(cuenta)); const modas = Object.keys(cuenta).filter((k) => cuenta[k] === maxc).map(Number);
  const rango = ord.at(-1) - ord[0];
  const u = d.u ? ' ' + d.u : '';
  const sol = { media, mediana, moda: modas[0], rango }[d.que];
  const def = { media: 'la **media**: lo que tocaría a cada uno si se repartiera todo por igual', mediana: 'la **mediana**: el dato del medio cuando están ordenados', moda: 'la **moda**: el dato que más se repite', rango: 'el **rango**: la distancia entre el dato más grande y el más pequeño' }[d.que];
  ctx.reto(`Datos: ${d.ctx}. Calcula ${def}.`);
  if (d.torres) return torres(d, ctx, media);
  const cartas = el('div', { class: 'bg-tarjetas' }, v.map((x, k) => el('span', { class: 'bg-tarjeta dato', style: { '--r': ((k % 2 ? 1 : -1) * (1 + (k % 3))) + 'deg' }, text: `${x}${u}` })));
  ctx.escenario.append(cartas);
  const i = campo('Resultado', 6, { coma: true });
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: d.que[0].toUpperCase() + d.que.slice(1) + ':' }), i, el('span', { text: d.u }))));
  ctx.pista(d.que === 'mediana' ? 'Ordena los datos (en tu cabeza o en papel) y busca el del medio.' : d.que === 'media' ? 'Suma todos y reparte entre cuántos datos hay. Puede salir con coma.' : d.que === 'rango' ? 'Busca el mayor y el menor.' : 'Busca el que aparece más veces.');
  const explica = {
    media: `Suma: ${v.join(' + ')} = ${v.reduce((a, b) => a + b, 0)}. Entre ${n}: **${fmt(media)}${u}**.`,
    mediana: `Ordenados: ${ord.join(', ')}. ${n % 2 ? `El del medio (el ${(n + 1) / 2}.º): **${fmt(mediana)}${u}**.` : `Hay dos en medio, ${ord[n / 2 - 1]} y ${ord[n / 2]}: la mediana está entre los dos, **${fmt(mediana)}${u}**.`}`,
    moda: `${modas[0]} aparece ${maxc} veces: **${modas[0]}${u}**.`,
    rango: `El mayor es ${ord.at(-1)} y el menor, ${ord[0]}: ${ord.at(-1)} − ${ord[0]} = **${rango}${u}**.`,
  }[d.que];
  let int = 0;
  const ok = () => {
    const x = lee(i); if (x == null) return ctx.aviso('Escribe el resultado.', true);
    int++;
    const vale = d.que === 'moda' ? modas.some((m) => igual(x, m)) : d.que === 'media' ? Math.abs(x - media) < 0.051 : igual(x, sol);
    if (vale) { i.classList.add('bien'); i.readOnly = true; return ctx.fin(int === 1 ? 3 : 2, explica + (d.que === 'media' && media % 1 ? ' (Redondeado a las décimas también vale.)' : '')); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = fmt(Math.round(sol * 100) / 100); i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, explica); }
    if (d.que === 'mediana' && igual(x, v[Math.floor(n / 2)])) return ctx.aviso('Ese es el del medio tal como están. Primero hay que ordenarlos.', true);
    if (d.que === 'media' && igual(x, mediana)) return ctx.aviso('Eso es la mediana. La media es repartir: suma y divide.', true);
    if (d.que === 'rango' && (igual(x, ord.at(-1)) || igual(x, ord[0]))) return ctx.aviso('El rango no es un dato: es la diferencia entre el mayor y el menor.', true);
    ctx.aviso('Revisa la cuenta.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: d.que === 'media' ? `Hay ${n} datos. Súmalos todos.` : d.que === 'mediana' ? 'Ordénalos de menor a mayor.' : d.que === 'rango' ? 'Busca el mayor y el más pequeño.' : 'Cuenta cuántas veces sale cada uno.' },
    { texto: d.que === 'media' ? `La suma es ${v.reduce((a, b) => a + b, 0)}. Divide entre ${n}.` : d.que === 'mediana' ? `Ordenados: ${ord.join(', ')}.` : d.que === 'rango' ? `El mayor es ${ord.at(-1)}.` : `Hay uno que sale ${maxc} veces.` },
    { texto: d.que === 'mediana' ? (n % 2 ? `El del medio es el ${(n + 1) / 2}.º.` : 'Hay dos en medio: busca el número que está justo entre los dos.') : d.que === 'rango' ? `El menor es ${ord[0]}. Resta.` : d.que === 'media' ? `Sale ${Math.floor(media)} y algo.` : `Es el ${modas[0]}… ¿o no? Compruébalo.` },
  ]);
  window.__sol = sol;
}
// la media nivelando torres: se mueven cubos de una torre a otra hasta que todas tienen la misma altura
function torres(d, ctx, media) {
  ctx.pista('Toca el cubo de arriba de una torre alta y luego una torre baja para pasárselo. Cuando estén todas igual, esa altura es la media.');
  const alt = [...d.datos];
  let cogido = null;
  const caja = el('div', { class: 'bg-torres' });
  const pinta = () => caja.replaceChildren(...alt.map((h, k) => el('button', { type: 'button', class: 'bg-torre' + (cogido === k ? ' cogida' : ''), 'aria-label': `Partido ${k + 1}: ${h} goles`, onclick: () => toca(k) },
    el('span', { class: 'bg-cubos' }, Array.from({ length: h }, (_, j) => el('i', { style: { background: COL[k % COL.length] }, class: cogido === k && j === h - 1 ? 'arriba' : '' }))), el('small', { text: `P${k + 1}` }))));
  const toca = (k) => {
    if (hecho) return;
    if (cogido == null) { if (!alt[k]) return; cogido = k; suena('coge'); }
    else if (cogido === k) { cogido = null; suena('quita'); }
    else { alt[cogido]--; alt[k]++; cogido = null; suena('pon'); }
    pinta();
  };
  pinta();
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, caja), el('p', { class: 'bg-compara' }, 'Goles en cada partido: ', el('b', { text: d.datos.join(', ') })));
  const i = campo('Media', 4);
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Media:' }), i, el('span', { text: 'goles por partido' }))));
  let hecho = false, int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe la media.', true);
    int++;
    const suma = d.datos.reduce((a, b) => a + b, 0);
    if (v === media) { hecho = true; i.classList.add('bien'); i.readOnly = true; return ctx.fin(int === 1 ? 3 : 2, `**${media} goles por partido.** Al nivelar, todas las torres quedan de ${media}. Con la cuenta: ${d.datos.join(' + ')} = ${suma}, y ${suma} : ${d.datos.length} = ${media}.`); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { hecho = true; i.value = media; i.classList.add('dado'); return ctx.fin(0, `Era **${media}**: ${suma} goles repartidos en ${d.datos.length} partidos. Nivela las torres y lo verás.`); }
    ctx.aviso(alt.every((h) => h === alt[0]) ? `Las torres miden ${alt[0]}… ¿has escrito eso?` : 'Nivela primero las torres: que todas tengan la misma altura.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: 'Pasa cubos de las torres altas a las bajas.' },
    { texto: `En total hay ${d.datos.reduce((a, b) => a + b, 0)} cubos y ${d.datos.length} torres.` },
    { texto: `Cada torre tiene que acabar con ${media} cubos.` },
  ]);
  window.__sol = media;
}

/* ------------------------------------------------------------ histograma */
function histograma(d, ctx) {
  const lims = Array.from({ length: d.bins + 1 }, (_, k) => +(d.ini + k * d.ancho).toFixed(2));
  const bin = (x) => Math.min(d.bins - 1, Math.floor((x - d.ini) / d.ancho + 1e-9));
  ctx.reto('Estimaciones del ancho de la pizarra, en metros. Lleva cada una a **su intervalo** para hacer el histograma.');
  ctx.pista(`Cada columna recoge desde un número hasta justo antes del siguiente. Por ejemplo, ${fmt(lims[1])} va en «${fmt(lims[1])} a ${fmt(lims[2])}».`);
  const pend = [...d.datos];
  const actual = el('div', { class: 'bg-medida' });
  const resto = el('small', { class: 'bg-resto' });
  const cols = lims.slice(0, -1).map((a, k) => el('button', { type: 'button', class: 'bg-col-hist', onclick: () => echa(k) }, el('span', { class: 'bg-pila' }), el('b', { text: `${fmt(a)} a ${fmt(lims[k + 1])}` })));
  ctx.escenario.append(el('div', { class: 'bg-lab' }, el('div', { class: 'bg-pedido' }, el('small', { text: 'Estimación' }), actual, resto), el('div', { class: 'bg-histo' }, cols)));
  let err = 0, hecho = false;
  const muestra = () => { actual.textContent = `${fmt(pend[0])} m`; resto.textContent = `Quedan ${pend.length}`; if (!ctx.pizarra) gsap.from(actual, { scale: 0.6, opacity: 0, duration: 0.25 }); };
  const echa = (k) => {
    if (hecho) return;
    const x = pend[0];
    if (bin(x) !== k) { err++; temblor(cols[k], 5); suena('mal'); return ctx.aviso(`${fmt(x)} no está entre ${fmt(lims[k])} y ${fmt(lims[k + 1])}.`, true); }
    ctx.aviso('');
    cols[k].querySelector('.bg-pila').append(el('i', { style: { background: COL[k] } })); suena('pon');
    pend.shift();
    if (pend.length) return muestra();
    hecho = true;
    const cuenta = cols.map((c) => c.querySelector('.bg-pila').children.length);
    const top = cuenta.indexOf(Math.max(...cuenta));
    ctx.fin(err === 0 ? 3 : err <= 2 ? 2 : err <= 4 ? 1 : 0, `**Histograma hecho.** El intervalo con más estimaciones es el de ${fmt(lims[top])} a ${fmt(lims[top + 1])} m (${cuenta[top]}). En un histograma las columnas van pegadas porque los intervalos van seguidos: no hay huecos entre 2,5 y 2,51.`);
  };
  muestra();
  ctx.pistas([
    { texto: 'Mira primero la parte entera (los metros) y luego la cifra de las décimas.' },
    { texto: `«${fmt(lims[0])} a ${fmt(lims[1])}» recoge desde ${fmt(lims[0])} hasta ${fmt(lims[1] - 0.01)}.` },
    { texto: `La de ahora va en la columna «${fmt(lims[bin(pend[0] ?? d.ini)])} a ${fmt(lims[bin(pend[0] ?? d.ini) + 1])}».` },
  ]);
  window.__sol = d.datos.map(bin);
}

/* ------------------------------------------------------------ ¿a quién preguntamos? */
function muestra(d, ctx) {
  const c = d.caso;
  ctx.reto(`Queremos saber: **${c.q}** No podemos preguntar a todo el mundo. ¿A quién preguntamos para que salga **justo**?`);
  ctx.pista('Una encuesta sale torcida cuando eliges a gente que ya piensa parecido.');
  let int = 0, hecho = false;
  const ops = barajar(c.ops);
  ctx.escenario.append(el('div', { class: 'bg-opciones' }, ops.map(([t, mal]) => el('button', { type: 'button', class: 'bg-tarjeta opcion', text: t, onclick: (e) => {
    if (hecho) return; int++;
    const b = e.currentTarget;
    if (!mal) { hecho = true; b.classList.add('bien'); return ctx.fin(int === 1 ? 3 : int === 2 ? 1 : 0, `**${t}.** Por sorteo y de todos los grupos: así nadie tiene más papeletas de salir. ${ops.filter(([, m]) => m).map(([x, m]) => `«${x}»: ${m}`).slice(0, 1).join('')}`); }
    b.classList.add('mal'); b.disabled = true; temblor(b, 5); suena('mal'); ctx.aviso(mal, true);
  } }))));
  ctx.pistas([
    { texto: 'Piensa en cada opción: ¿esa gente se parece entre sí?' },
    { texto: 'La buena mezcla gente de todos los grupos.' },
    { texto: 'Busca la palabra «sorteo», «azar» o «todos».' },
  ]);
}

/* ------------------------------------------------------------ el gráfico tramposo */
function grafico(d, ctx) {
  ctx.reto(`El anuncio de ${d.marca} dice: **«¡${d.claim} de ${d.mide} que la competencia!»** Mira el gráfico. ¿Verdad o trola?`);
  ctx.pista('Antes de mirar las barras, mira dónde empieza el eje.');
  const H = 280;
  const dibuja = (ini) => {
    const y = (v) => H - 20 - ((v - ini) / (d.b + 6 - ini)) * (H - 50);
    let f = '';
    const paso = ini > 0 ? 2 : d.b + 6 > 60 ? 10 : 5;
    for (let v = ini; v <= d.b + 6; v += paso) f += `<path d="M60 ${y(v)} H330" stroke="${v === ini ? T : '#c9cbe0'}" stroke-width="${v === ini ? 3 : 1.4}"/><text x="52" y="${y(v) + 5}" text-anchor="end" font-family="Rotulo,sans-serif" font-weight="800" font-size="14" fill="${T}">${v}</text>`;
    f += `<rect x="100" y="${y(d.a)}" width="70" height="${y(ini) - y(d.a)}" fill="#c9cfdd" stroke="${T}" stroke-width="3"/><rect x="220" y="${y(d.b)}" width="70" height="${y(ini) - y(d.b)}" fill="#e8417a" stroke="${T}" stroke-width="3"/>`;
    f += `<text x="135" y="${H + 2}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="800" font-size="15">Los otros</text><text x="255" y="${H + 2}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="800" font-size="15">${d.marca.split(' ')[0]}</text>`;
    return f;
  };
  const s = svg(`0 0 340 ${H + 10}`, dibuja(d.ini), { class: 'bg-grafico', width: 340, height: H + 10 });
  const anuncio = el('div', { class: 'bg-anuncio' }, el('small', { text: d.marca }), el('b', { text: `¡${d.claim.toUpperCase()}!` }), el('div', { class: 'bg-tablero' }, s));
  ctx.escenario.append(anuncio);
  const t = tampones();
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, t.nodo));
  ctx.boton('Sellar', async () => {
    if (t.valor() == null) return ctx.aviso('Elige VERDAD o TROLA.', true);
    t.bloquea(); ctx.acciones.replaceChildren();
    estampa(anuncio, d.honesto);
    await espera(600);
    if (d.honesto) return ctx.fin(t.valor() === true ? 3 : 0, `**Verdad.** El eje empieza en 0 y las barras dicen ${d.b} frente a ${d.a}: ${d.b} = ${d.claim === 'el doble' ? 2 : 3} × ${d.a}. Esta vez el gráfico es honrado. Lo primero, mirar dónde empieza el eje.`);
    s.innerHTML = dibuja(0); if (!ctx.pizarra) gsap.from(s.querySelectorAll('rect'), { scaleY: 0.4, transformOrigin: '50% 100%', duration: 0.6, ease: 'back.out(1.4)' });
    const veces = (d.b / d.a).toFixed(2).replace('.', ',');
    ctx.fin(t.valor() === false ? 3 : 0, `**Trola.** El eje empezaba en ${d.ini}, no en 0, y así ${d.b - d.a} de diferencia parece enorme. Con el eje desde 0: ${d.b} frente a ${d.a}, solo ${d.b - d.a} más (${veces} veces, ni de lejos ${d.claim === 'el triple' ? 'el triple' : d.claim === 'el doble' ? 'el doble' : 'muchísimos más'}).`);
  });
  ctx.pistas([
    { texto: 'Lee el número de abajo del eje vertical. ¿Es 0?', ver: () => bote(s, 6) },
    { texto: `Lee el valor de cada barra en el eje: unos ${d.a} y unos ${d.b}.` },
    { texto: `${d.claim === 'el triple' ? `El triple de ${d.a} sería ${3 * d.a}` : d.claim === 'el doble' ? `El doble de ${d.a} sería ${2 * d.a}` : `${d.b} − ${d.a} = ${d.b - d.a}`}.` },
  ]);
}
