// Motor «superficie» (La Brigada Antitrolas): áreas y perímetros en cuadrícula.
//   piso      → plano de un piso en anuncio («90 m²»): habitaciones rectangulares con sus medidas. Área total y sello.
//   construye → arrastra en la cuadrícula para hacer un rectángulo de N baldosas. Con "todos": encuentra todos los posibles
//               y descubre que con la misma área la valla (perímetro) cambia.
//   perimetro → cuánta valla hace falta: piezas de cuadritos o polígonos con lados marcados como iguales.
//   mitades   → figuras con medios cuadritos (triángulos, romboides, trapecios): área con coma (7,5 u²).
//   pinta     → pinta una figura con un área y un perímetro dados (misma área, distinto perímetro…).
// Nivel: { modo, generar: { dif: 1-5, … } }
import { el, svg, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, tampones, estampa, fmt, T } from './expediente.js';

const COL = ['#ffc531', '#5ec3ff', '#ff8ac4', '#9bd84a', '#ff8a1f', '#cda8ff'];
// área y perímetro de un conjunto de casillas «x,y»
function medidas(set) {
  let p = 0;
  for (const k of set) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!set.has(`${x + dx},${y + dy}`)) p++; }
  return { a: set.size, p };
}
function conexo(set) {
  if (!set.size) return false;
  const [ini] = set; const vis = new Set([ini]); const cola = [ini];
  while (cola.length) { const [x, y] = cola.pop().split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (set.has(k) && !vis.has(k)) { vis.add(k); cola.push(k); } } }
  return vis.size === set.size;
}
function poliomino(n, ancho = 6, alto = 5) {
  const set = new Set([`${azar(1, ancho - 2)},${azar(1, alto - 2)}`]);
  while (set.size < n) {
    const [x, y] = elige([...set]).split(',').map(Number);
    const [dx, dy] = elige([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < ancho && ny < alto) set.add(`${nx},${ny}`);
  }
  return [...set];
}
const divisores = (n) => { const out = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; };

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const dif = g.dif ?? 1;
  if (d.modo === 'piso') {
    // un rectángulo grande con 1-3 habitaciones; forma de L con dif ≥ 3
    const rooms = [];
    if (dif <= 1) rooms.push({ x: 0, y: 0, w: azar(4, 9), h: azar(3, 7) });
    else if (dif === 2) { const h = azar(3, 6); const w1 = azar(3, 6), w2 = azar(2, 5); rooms.push({ x: 0, y: 0, w: w1, h }, { x: w1, y: 0, w: w2, h }); }
    else { const w1 = azar(4, 7), h1 = azar(3, 5), w2 = azar(3, 5), h2 = azar(2, 4); rooms.push({ x: 0, y: 0, w: w1, h: h1 }, { x: 0, y: h1, w: w2, h: h2 }); if (dif >= 4) rooms.push({ x: w1, y: 0, w: azar(2, 4), h: h1 }); }
    const real = rooms.reduce((s, r) => s + r.w * r.h, 0);
    const ok = Math.random() < 0.5;
    d.rooms = rooms; d.real = real; d.dice = ok ? real : real + elige([10, 8, 12, 5, 15].filter((x) => x !== 0));
    if (dif >= 5) d.cm = true; // el plano en cm²: baldosas de 1 cm en un folio
    d.nombres = barajar(['Salón', 'Cocina', 'Dormitorio', 'Baño', 'Terraza', 'Estudio']).slice(0, rooms.length);
  } else if (d.modo === 'construye') {
    const A = g.area ?? elige(d.todos ? [12, 18, 24, 16, 20, 30, 36] : dif <= 1 ? [6, 8, 10, 12] : [15, 18, 20, 24, 28, 30, 36]);
    d.A = A; d.cols = Math.max(12, A >= 30 ? 15 : 12); d.filas = d.todos ? Math.min(10, Math.max(6, Math.ceil(Math.sqrt(A)) + 2)) : 8;
    d.posibles = divisores(A).filter(([a, b]) => Math.min(a, b) <= d.filas && Math.max(a, b) <= d.cols);
  } else if (d.modo === 'perimetro') {
    d.tipo = g.tipo ?? (dif <= 2 ? 'poli' : 'poligono');
    if (d.tipo === 'poli') d.celdas = poliomino(dif <= 1 ? azar(4, 6) : azar(6, 10));
    else {
      const t = elige(dif <= 3 ? ['regular', 'rectangulo', 'iso'] : ['regular', 'trapecio', 'romboide', 'cruz']);
      if (t === 'regular') { const n = elige([3, 4, 5, 6, 8]); d.pol = { t, n, lado: azar(2, 12), P: 0 }; d.pol.P = n * d.pol.lado; }
      else if (t === 'rectangulo') { const a = azar(3, 15), b = azar(2, 9); d.pol = { t, a, b, P: 2 * (a + b) }; }
      else if (t === 'iso') { const a = azar(4, 12), b = azar(3, 10); d.pol = { t, a, b, P: 2 * a + b }; }
      else if (t === 'trapecio') { const a = azar(6, 14), b = azar(2, a - 2), l = azar(3, 8); d.pol = { t, a, b, l, P: a + b + 2 * l }; }
      else if (t === 'romboide') { const a = azar(5, 14), l = azar(3, 8); d.pol = { t, a, l, P: 2 * (a + l) }; }
      else { const l = azar(2, 6); d.pol = { t, l, P: 12 * l }; }
    }
  } else if (d.modo === 'mitades') {
    const t = elige(dif <= 3 ? ['triangulo', 'romboide', 'casa'] : ['trapecio', 'triangulo', 'romboide', 'casa', 'flecha']);
    let pts;
    if (t === 'triangulo') { const b = azar(2, 6), h = azar(2, 5), s = azar(0, b); pts = [[0, h], [b, h], [s, 0]]; }
    else if (t === 'romboide') { const b = azar(2, 5), h = azar(2, 4), s = azar(1, 3); pts = [[s, 0], [s + b, 0], [b, h], [0, h]]; }
    else if (t === 'trapecio') { const B = azar(4, 7), b = azar(1, B - 2), h = azar(2, 4), s = azar(0, B - b); pts = [[s, 0], [s + b, 0], [B, h], [0, h]]; }
    else if (t === 'casa') { const b = elige([2, 4, 6]), h = azar(2, 3), t2 = azar(1, 3); pts = [[0, t2], [b / 2, 0], [b, t2], [b, t2 + h], [0, t2 + h]]; }
    else { const b = azar(3, 5), h = 2; pts = [[0, 1], [b, 1], [b, 0], [b + 2, 2], [b, 4], [b, 3], [0, 3]]; }
    let A = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; A += x1 * y2 - x2 * y1; }
    d.t = t; d.pts = pts; d.A = Math.abs(A) / 2;
    if (d.A % 1 === 0 && dif >= 3 && t !== 'casa') return generar({ ...spec });
  } else if (d.modo === 'pinta') {
    const tipo = g.tipo ?? elige(dif <= 3 ? ['masPerimetro', 'menosPerimetro'] : ['exacto', 'mismoP']);
    const ref = poliomino(azar(5, 8), 4, 4);
    const m = medidas(new Set(ref));
    d.tipo = tipo; d.ref = ref; d.refA = m.a; d.refP = m.p;
    if (tipo === 'exacto') { d.A = azar(6, 10); const pmin = 2 * Math.ceil(2 * Math.sqrt(d.A)); d.P = elige([pmin + 2, pmin + 4, 2 * d.A + 2].filter((p) => p <= 2 * d.A + 2)); }
  }
  return d;
}

export function ronda(d, ctx) {
  ({ piso, construye, perimetro, mitades, pinta })[d.modo](d, ctx);
}

/* ---------- cuadrícula SVG con casillas tocables ---------- */
function rejilla(cols, filas, { tam } = {}) {
  const c = tam ?? Math.max(26, Math.min(44, Math.floor(Math.min(innerWidth - 120, 760) / cols)));
  const W = cols * c, H = filas * c;
  let lineas = '';
  for (let i = 0; i <= cols; i++) lineas += `<path d="M${i * c} 0 V${H}" />`;
  for (let j = 0; j <= filas; j++) lineas += `<path d="M0 ${j * c} H${W}" />`;
  const s = svg(`-4 -4 ${W + 8} ${H + 8}`, `<rect x="0" y="0" width="${W}" height="${H}" fill="#fffdf6"/><g class="bg-capa"></g><g stroke="#9fb7d6" stroke-width="1.5">${lineas}</g><g class="bg-encima"></g>`, { class: 'bg-rejilla', width: W + 8, height: H + 8 });
  const capa = s.querySelector('.bg-capa'), encima = s.querySelector('.bg-encima');
  const celda = (ev) => { const r = s.getBoundingClientRect(); const k = r.width / (W + 8); const x = Math.floor(((ev.clientX - r.left) / k - 4) / c), y = Math.floor(((ev.clientY - r.top) / k - 4) / c); return x >= 0 && y >= 0 && x < cols && y < filas ? [x, y] : null; };
  return { s, c, W, H, capa, encima, celda };
}
const NS = 'http://www.w3.org/2000/svg';
const nodoSvg = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
// el contorno (la valla) de un conjunto de casillas, como segmentos
function valla(set, c) {
  let d = '';
  for (const k of set) { const [x, y] = k.split(',').map(Number); if (!set.has(`${x},${y - 1}`)) d += `M${x * c} ${y * c}h${c}`; if (!set.has(`${x},${y + 1}`)) d += `M${x * c} ${(y + 1) * c}h${c}`; if (!set.has(`${x - 1},${y}`)) d += `M${x * c} ${y * c}v${c}`; if (!set.has(`${x + 1},${y}`)) d += `M${(x + 1) * c} ${y * c}v${c}`; }
  return d;
}
function animaValla(R, set, color = '#d7263d') {
  const p = nodoSvg('path', { d: valla(set, R.c), fill: 'none', stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round' });
  R.encima.append(p);
  const L = p.getTotalLength?.() || 1000;
  p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
  gsap.to(p, { strokeDashoffset: 0, duration: 1.2, ease: 'none' });
  return p;
}

/* ------------------------------------------------------------ el plano del piso */
function piso(d, ctx) {
  const u = d.cm ? 'cm' : 'm';
  ctx.reto(`La inmobiliaria anuncia un piso de **${d.dice} ${u}²**. ¿Cuánto mide de verdad? Calcula el área en **${u}²**.`);
  ctx.pista('Cada habitación es un rectángulo. Calcula el área de cada una y súmalas.');
  const W = Math.max(...d.rooms.map((r) => r.x + r.w)), H = Math.max(...d.rooms.map((r) => r.y + r.h));
  const c = Math.max(26, Math.min(48, Math.floor(520 / Math.max(W, H + 1))));
  let dib = '';
  d.rooms.forEach((r, k) => {
    dib += `<rect x="${r.x * c}" y="${r.y * c}" width="${r.w * c}" height="${r.h * c}" fill="${COL[k]}" fill-opacity=".55" stroke="${T}" stroke-width="5"/>`;
    dib += `<text x="${(r.x + r.w / 2) * c}" y="${(r.y + r.h / 2) * c + 6}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="800" font-size="17" fill="${T}">${d.nombres[k]}</text>`;
    // cotas: el ancho encima (o debajo) y el alto a la derecha
    dib += `<text x="${(r.x + r.w / 2) * c}" y="${r.y * c + 22}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="16" fill="#1c3a96">${r.w} ${u}</text>`;
    dib += `<text x="${(r.x + r.w) * c - 8}" y="${(r.y + r.h / 2) * c + 28}" text-anchor="end" font-family="Rotulo,sans-serif" font-weight="900" font-size="16" fill="#1c3a96">${r.h} ${u}</text>`;
  });
  const s = svg(`-6 -6 ${W * c + 12} ${H * c + 12}`, `<g stroke="#9fb7d6" stroke-width="1" opacity=".55">${Array.from({ length: W + 1 }, (_, i) => `<path d="M${i * c} 0V${H * c}"/>`).join('')}${Array.from({ length: H + 1 }, (_, j) => `<path d="M0 ${j * c}H${W * c}"/>`).join('')}</g>${dib}`, { class: 'bg-plano', width: W * c + 12, height: H * c + 12 });
  const anuncio = el('div', { class: 'bg-anuncio' }, el('small', { text: 'Inmobiliaria Cercanías' }), el('b', { text: `PISO DE ${d.dice} ${u.toUpperCase()}²` }), el('span', { class: 'bg-letrita', text: d.cm ? 'Plano dibujado en un folio: cada cuadradito, 1 cm²' : 'Cada cuadradito del plano: 1 m²' }));
  ctx.escenario.append(el('div', { class: 'bg-inspeccion' }, anuncio, el('div', { class: 'bg-ficha bg-hoja-plano' }, s)));
  const i = campo('Área', 6);
  const paso = el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Área total:' }), i, el('span', { text: `${u}²` })));
  ctx.escenario.append(paso);
  const per = d.rooms.reduce((a, r) => a + 2 * (r.w + r.h), 0);
  const cuenta = d.rooms.map((r) => `${r.w} × ${r.h} = ${r.w * r.h}`).join('; ');
  let err = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe el área.', true);
    if (v !== d.real) {
      err++; i.classList.add('mal'); temblor(i, 5); suena('mal');
      if (err < 2) return ctx.aviso(d.rooms.some((r) => v === 2 * (r.w + r.h)) || v === per ? 'Eso es lo que mide el borde (el perímetro). El área es lo de dentro: largo × ancho.' : d.rooms.some((r) => v === r.w + r.h) ? 'Has sumado el largo y el ancho. Para el área se multiplican.' : 'Calcula cada habitación por separado y suma.', true);
      i.value = d.real; i.classList.add('dado');
    } else { i.classList.add('bien'); chispasEn(i, 10, '#ffc531'); }
    i.readOnly = true; ctx.acciones.replaceChildren();
    const t = tampones();
    paso.append(el('p', { class: 'bg-compara' }, 'El anuncio dice ', el('b', { text: `${d.dice} ${u}²` }), '. ¿Es verdad?'), t.nodo);
    ctx.boton('Sellar', () => {
      if (t.valor() == null) return ctx.aviso('Elige VERDAD o TROLA.', true);
      t.bloquea(); ctx.acciones.replaceChildren();
      const verdad = d.dice === d.real; estampa(anuncio, verdad);
      ctx.fin(Math.max(0, 3 - err - (t.valor() === verdad ? 0 : 1)), `${cuenta}. Total: **${d.real} ${u}²**. ${verdad ? 'El anuncio dice la verdad.' : `El anuncio dice ${d.dice} ${u}²: **trola** de ${Math.abs(d.dice - d.real)} ${u}².`}`);
    });
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: 'El área es lo que cabe dentro: cuántos cuadraditos de 1 ' + u + '² hay.' },
    { texto: `Un rectángulo de ${d.rooms[0].w} por ${d.rooms[0].h}: ${d.rooms[0].h} filas de ${d.rooms[0].w}. Se multiplica.` },
    { texto: `${cuenta.split(';')[0]}${d.rooms.length > 1 ? '. Ahora las demás.' : '.'}` },
  ]);
  window.__sol = d.real;
}

/* ------------------------------------------------------------ construir rectángulos de N baldosas */
function construye(d, ctx) {
  const R = rejilla(d.cols, d.filas);
  const todos = !!d.todos;
  ctx.reto(todos ? `Encuentra **todos los rectángulos** distintos de **${d.A} baldosas**. Girado cuenta como el mismo.` : `Construye un patio rectangular de **${d.A} baldosas** (${d.A} u²).`);
  ctx.pista('Arrastra en la cuadrícula de una esquina a la otra.');
  const caja = el('div', { class: 'bg-tablero' }, R.s);
  const hallados = el('div', { class: 'bg-hallados' });
  ctx.escenario.append(caja, todos ? hallados : '');
  let sel = null, ini = null;
  const marco = nodoSvg('rect', { fill: '#ffc531', 'fill-opacity': '.65', stroke: T, 'stroke-width': 4, rx: 3 });
  const cotaA = nodoSvg('text', { 'font-family': 'Rotulo,sans-serif', 'font-weight': 900, 'font-size': 18, fill: '#1c3a96', 'text-anchor': 'middle' });
  const cotaB = nodoSvg('text', { 'font-family': 'Rotulo,sans-serif', 'font-weight': 900, 'font-size': 18, fill: '#1c3a96' });
  R.encima.append(marco, cotaA, cotaB);
  const pinta = () => {
    if (!sel) { marco.setAttribute('width', 0); cotaA.textContent = cotaB.textContent = ''; return; }
    const [x, y, w, h] = sel;
    Object.entries({ x: x * R.c, y: y * R.c, width: w * R.c, height: h * R.c }).forEach(([k, v]) => marco.setAttribute(k, v));
    // solo se ven los lados (no el área): multiplicar es cosa del alumno
    cotaA.setAttribute('x', (x + w / 2) * R.c); cotaA.setAttribute('y', y * R.c - 6 < 14 ? (y + h) * R.c + 18 : y * R.c - 6); cotaA.textContent = w;
    cotaB.setAttribute('x', (x + w) * R.c + 6); cotaB.setAttribute('y', (y + h / 2) * R.c + 6); cotaB.textContent = h;
  };
  R.s.style.touchAction = 'none';
  R.s.addEventListener('pointerdown', (ev) => { const p = R.celda(ev); if (!p || hecho) return; ini = p; sel = [p[0], p[1], 1, 1]; R.s.setPointerCapture?.(ev.pointerId); pinta(); suena('clic'); });
  R.s.addEventListener('pointermove', (ev) => { if (!ini) return; const p = R.celda(ev); if (!p) return; const x = Math.min(ini[0], p[0]), y = Math.min(ini[1], p[1]); const ns = [x, y, Math.abs(p[0] - ini[0]) + 1, Math.abs(p[1] - ini[1]) + 1]; if (ns.join() !== sel.join()) { sel = ns; pinta(); suena('clic'); } });
  R.s.addEventListener('pointerup', () => (ini = null));
  const encontrados = [];
  let hecho = false, err = 0;
  const lado = (w, h) => `${Math.min(w, h)} × ${Math.max(w, h)}`;
  ctx.boton(todos ? 'Guardar este' : 'Comprobar', () => {
    if (hecho) return;
    if (!sel) return ctx.aviso('Arrastra en la cuadrícula para hacer el rectángulo.', true);
    const [, , w, h] = sel;
    if (w * h !== d.A) {
      err++; temblor(caja, 5); suena('mal');
      const msg = w + h === d.A ? `${w} + ${h} = ${d.A}, pero el área no se suma: se multiplica. ${w} × ${h} = ${w * h}.` : `Ese tiene ${w} × ${h} = **${w * h}** baldosas, no ${d.A}.`;
      if (!todos && err >= 3) { hecho = true; return ctx.fin(0, `Valía, por ejemplo, **${lado(...d.posibles.at(-1))}**. Las parejas de números que multiplicadas dan ${d.A}: ${d.posibles.map(([a, b]) => `${a} × ${b}`).join(', ')}.`); }
      return ctx.aviso(msg.replace(/\*\*/g, ''), true);
    }
    if (!todos) { hecho = true; chispasEn(caja, 14, '#ffc531'); animaValla(R, new Set(Array.from({ length: w * h }, (_, k) => `${sel[0] + (k % w)},${sel[1] + Math.floor(k / w)}`))); const otros = d.posibles.filter(([a, b]) => lado(a, b) !== lado(w, h)); return ctx.fin(Math.max(1, 3 - err), `**${w} × ${h} = ${d.A}.**${otros.length ? ` También valían: ${otros.map(([a, b]) => `${a} × ${b}`).join(', ')}.` : ''} Valla de este patio: ${2 * (w + h)} u.`); }
    const k = lado(w, h);
    if (encontrados.includes(k)) return ctx.aviso(`El de ${k} ya lo tienes (girado es el mismo).`, true);
    encontrados.push(k); suena('bien');
    hallados.append(el('span', { class: 'bg-hallado' }, el('b', { text: k }), el('small', { text: `valla: ${2 * (w + h)} u` })));
    sel = null; pinta();
    if (encontrados.length === d.posibles.length) {
      hecho = true;
      const ps = d.posibles.map(([a, b]) => ({ k: `${a} × ${b}`, p: 2 * (a + b) })).sort((x, y) => x.p - y.p);
      return ctx.fin(Math.max(1, 3 - Math.floor(err / 2)), `**Todos: ${ps.map((x) => x.k).join(', ')}.** Misma área, ${d.A} u², y vallas distintas: de ${ps[0].p} u (${ps[0].k}, el más cuadrado) a ${ps.at(-1).p} u (${ps.at(-1).k}, el más alargado).`);
    }
    ctx.aviso(`Guardado. Te faltan ${d.posibles.length - encontrados.length}.`);
  });
  ctx.pistas([
    { texto: `El área de un rectángulo es largo × ancho. Busca dos números que multiplicados den ${d.A}.` },
    { texto: `Prueba con 1, 2, 3… ¿Entre cuáles se puede dividir ${d.A}?` },
    { texto: `Por ejemplo: **${d.posibles[Math.floor(d.posibles.length / 2)].join(' × ')}**.` },
  ]);
  window.__sol = d.posibles;
}

/* ------------------------------------------------------------ perímetro */
function perimetro(d, ctx) {
  let P, explica, dibujo;
  if (d.tipo === 'poli') {
    const set = new Set(d.celdas);
    P = medidas(set).p;
    const xs = d.celdas.map((k) => +k.split(',')[0]), ys = d.celdas.map((k) => +k.split(',')[1]);
    const R = rejilla(Math.max(...xs) + 3, Math.max(...ys) + 3, { tam: 44 });
    R.capa.setAttribute('transform', `translate(${R.c} ${R.c})`);
    d.celdas.forEach((k) => { const [x, y] = k.split(',').map(Number); R.capa.append(nodoSvg('rect', { x: x * R.c, y: y * R.c, width: R.c, height: R.c, fill: '#9bd84a' })); });
    dibujo = R.s;
    const g = nodoSvg('g', { transform: `translate(${R.c} ${R.c})` }); R.encima.append(g);
    explica = () => { const p = nodoSvg('path', { d: valla(set, R.c), fill: 'none', stroke: '#d7263d', 'stroke-width': 6, 'stroke-linecap': 'round' }); g.append(p); const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; gsap.to(p, { strokeDashoffset: 0, duration: 1.4, ease: 'none' }); };
    ctx.reto('El huerto del cole: cada cuadradito tiene **1 m** de lado. ¿Cuántos metros de valla hacen falta para rodearlo?');
    ctx.pista('La valla va por el borde, no por dentro. Cuenta los lados de cuadradito que tocan el exterior.');
  } else {
    const p = d.pol; P = p.P;
    const tick = (x1, y1, x2, y2, n) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ang = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2; let o = ''; for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 7, cx = mx + Math.cos(ang - Math.PI / 2) * off, cy = my + Math.sin(ang - Math.PI / 2) * off; o += `<path d="M${cx - Math.cos(ang) * 9} ${cy - Math.sin(ang) * 9} L${cx + Math.cos(ang) * 9} ${cy + Math.sin(ang) * 9}" stroke="${T}" stroke-width="3"/>`; } return o; };
    const lab = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="20" fill="#1c3a96">${t}</text>`;
    let pts = [], extra = '';
    if (p.t === 'regular') { const r = 110; for (let k = 0; k < p.n; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / p.n + (p.n % 2 ? 0 : Math.PI / p.n); pts.push([160 + r * Math.cos(a), 140 + r * Math.sin(a)]); } pts.forEach((q, k) => { const r2 = pts[(k + 1) % p.n]; extra += tick(q[0], q[1], r2[0], r2[1], 1); }); const [a, b] = [pts[0], pts[1]]; extra += lab((a[0] + b[0]) / 2 + 24, (a[1] + b[1]) / 2 - 8, `${p.lado} m`); }
    else if (p.t === 'rectangulo') { pts = [[30, 50], [290, 50], [290, 220], [30, 220]]; extra = lab(160, 40, `${p.a} m`) + lab(320, 140, `${p.b} m`) + tick(30, 220, 290, 220, 1) + tick(30, 50, 290, 50, 1) + tick(30, 50, 30, 220, 2) + tick(290, 50, 290, 220, 2); }
    else if (p.t === 'iso') { pts = [[160, 30], [270, 240], [50, 240]]; extra = lab(240, 120, `${p.a} m`) + lab(160, 270, `${p.b} m`) + tick(160, 30, 270, 240, 1) + tick(160, 30, 50, 240, 1); }
    else if (p.t === 'trapecio') { pts = [[100, 50], [220, 50], [300, 220], [20, 220]]; extra = lab(160, 40, `${p.b} m`) + lab(160, 250, `${p.a} m`) + lab(290, 130, `${p.l} m`) + tick(220, 50, 300, 220, 2) + tick(100, 50, 20, 220, 2); }
    else if (p.t === 'romboide') { pts = [[90, 50], [300, 50], [230, 220], [20, 220]]; extra = lab(195, 40, `${p.a} m`) + lab(290, 140, `${p.l} m`) + tick(90, 50, 300, 50, 1) + tick(20, 220, 230, 220, 1) + tick(300, 50, 230, 220, 2) + tick(90, 50, 20, 220, 2); }
    else { const u = 60, o = 70; const C = [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]]; pts = C.map(([x, y]) => [o + x * u, 20 + y * u]); pts.forEach((q, k) => { const r2 = pts[(k + 1) % pts.length]; extra += tick(q[0], q[1], r2[0], r2[1], 1); }); extra += lab(o + 1.5 * u, 12, `${p.l} m`); }
    const poly = `<polygon points="${pts.map((q) => q.join(' ')).join(' ')}" fill="${elige(COL)}" fill-opacity=".7" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    dibujo = svg('-10 -10 360 300', poly + extra + '<path class="bg-recorrido" fill="none" stroke="#d7263d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M' + pts.map((q) => q.join(' ')).join(' L') + 'Z"/>', { class: 'bg-plano', width: 360, height: 300 });
    const rec = dibujo.querySelector('.bg-recorrido'); rec.style.opacity = 0;
    explica = () => { rec.style.opacity = 1; const L = rec.getTotalLength(); rec.style.strokeDasharray = L; rec.style.strokeDashoffset = L; gsap.to(rec, { strokeDashoffset: 0, duration: 1.4, ease: 'none' }); };
    ctx.reto('¿Cuántos metros de valla hacen falta para rodear esta parcela?');
    ctx.pista('Las rayitas iguales marcan lados que miden lo mismo. Los lados sin medida, búscales su pareja.');
  }
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, dibujo));
  const i = campo('Perímetro', 5);
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Valla:' }), i, el('span', { text: 'm' }))));
  const sumas = { regular: () => `${d.pol.n} lados iguales: ${d.pol.n} × ${d.pol.lado} = ${P} m`, rectangulo: () => `${d.pol.a} + ${d.pol.b} + ${d.pol.a} + ${d.pol.b} = ${P} m`, iso: () => `${d.pol.a} + ${d.pol.a} + ${d.pol.b} = ${P} m`, trapecio: () => `${d.pol.a} + ${d.pol.b} + ${d.pol.l} + ${d.pol.l} = ${P} m`, romboide: () => `${d.pol.a} + ${d.pol.l} + ${d.pol.a} + ${d.pol.l} = ${P} m`, cruz: () => `12 lados iguales: 12 × ${d.pol.l} = ${P} m` };
  const txt = () => (d.tipo === 'poli' ? `Contando los lados del borde: **${P} m**. El área (${d.celdas.length} m²) no tiene nada que ver.` : `${sumas[d.pol.t]().replace(/= (\d+) m$/, '= **$1 m**')}.`);
  let int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe los metros.', true);
    int++;
    if (v === P) { i.classList.add('bien'); i.readOnly = true; explica(); return ctx.fin(int === 1 ? 3 : 2, txt()); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = P; i.classList.add('dado'); i.readOnly = true; explica(); return ctx.fin(0, txt()); }
    if (d.tipo === 'poli' && v === d.celdas.length) return ctx.aviso('Eso son los cuadraditos de dentro (el área). La valla va por el borde.', true);
    if (d.tipo !== 'poli') { const vis = { regular: d.pol.lado, rectangulo: d.pol.a + d.pol.b, iso: d.pol.a + d.pol.b, trapecio: d.pol.a + d.pol.b + d.pol.l, romboide: d.pol.a + d.pol.l, cruz: d.pol.l }[d.pol.t]; if (v === vis) return ctx.aviso('Has sumado solo los lados que tienen número. ¿Y los otros, que miden lo mismo?', true); }
    ctx.aviso('Recorre el borde entero y ve sumando. No te dejes ningún lado.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: d.tipo === 'poli' ? 'Pon el dedo en una esquina y recorre el borde contando lados de cuadradito.' : 'Cuenta cuántos lados tiene la figura.' },
    { texto: d.tipo === 'poli' ? `Arriba y abajo, y luego a los lados. No cuentes las líneas de dentro.` : 'Los lados con las mismas rayitas miden lo mismo.' },
    { texto: d.tipo === 'poli' ? `Son más de ${P - 4} y menos de ${P + 4}.` : sumas[d.pol.t]().replace(/= \d+ m$/, '= ?') },
  ]);
  window.__sol = P;
}

/* ------------------------------------------------------------ medios cuadraditos */
function mitades(d, ctx) {
  const xs = d.pts.map((p) => p[0]), ys = d.pts.map((p) => p[1]);
  const W = Math.max(...xs) + 2, H = Math.max(...ys) + 2;
  const R = rejilla(W, H, { tam: Math.min(56, Math.floor(480 / Math.max(W, H))) });
  const c = R.c;
  const poly = nodoSvg('polygon', { points: d.pts.map(([x, y]) => `${(x + 1) * c} ${(y + 1) * c}`).join(' '), fill: '#cda8ff', 'fill-opacity': '.75', stroke: T, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  R.encima.append(poly);
  ctx.reto('Cada cuadradito es **1 u²**. ¿Cuál es el área de la figura?');
  ctx.pista('Los trozos cortados por la mitad son medio cuadradito. Dos mitades hacen uno entero.');
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, R.s));
  const i = campo('Área', 5, { coma: true });
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Área:' }), i, el('span', { text: 'u²' }))));
  const forma = { triangulo: 'un triángulo es la mitad del rectángulo que lo envuelve', romboide: 'si cortas el triángulo de un lado y lo pasas al otro, sale un rectángulo', trapecio: 'los triángulos de los lados juntos hacen cuadraditos enteros', casa: 'la pared es un rectángulo y el tejado, un triángulo: la mitad de su rectángulo', flecha: 'cuenta el rectángulo y luego la punta, que es un triángulo' }[d.t];
  let int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe el área (con coma si hay medios).', true);
    int++;
    if (igual(v, d.A)) { i.classList.add('bien'); i.readOnly = true; chispasEn(i, 10, '#cda8ff'); return ctx.fin(int === 1 ? 3 : 2, `**${fmt(d.A)} u².** Truco: ${forma}.`); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = fmt(d.A); i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, `Era **${fmt(d.A)} u²**. ${forma[0].toUpperCase() + forma.slice(1)}.`); }
    ctx.aviso(v % 1 === 0 && d.A % 1 ? 'Sale con medio: hay trozos que no hacen pareja.' : 'Cuenta primero los cuadraditos enteros. Luego junta las mitades de dos en dos.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: 'Cuenta los cuadraditos enteros que hay dentro.' },
    { texto: `Truco: ${forma}.` },
    { texto: `El área está entre ${Math.floor(d.A) - 1} y ${Math.ceil(d.A) + 1}.` },
  ]);
  window.__sol = d.A;
}

/* ------------------------------------------------------------ pintar con condiciones */
function pinta(d, ctx) {
  const R = rejilla(9, 7, { tam: 46 });
  const set = new Set();
  const casillas = new Map();
  const RA = rejilla(5, 5, { tam: 26 });
  d.ref.forEach((k) => { const [x, y] = k.split(',').map(Number); RA.capa.append(nodoSvg('rect', { x: x * RA.c, y: y * RA.c, width: RA.c, height: RA.c, fill: '#5ec3ff' })); });
  RA.encima.append(nodoSvg('path', { d: valla(new Set(d.ref), RA.c), fill: 'none', stroke: '#d7263d', 'stroke-width': 4 }));
  const enunciado = {
    masPerimetro: `Pinta una figura con **la misma área** que la azul (${d.refA} u²) pero **más perímetro**.`,
    menosPerimetro: `Pinta una figura con **la misma área** que la azul (${d.refA} u²) pero **menos perímetro**.`,
    mismoP: `Pinta una figura con **el mismo perímetro** que la azul (${d.refP} u) pero **distinta área**.`,
    exacto: `Pinta una figura de **${d.A} u²** de área y **${d.P} u** de perímetro.`,
  }[d.tipo];
  ctx.reto(enunciado);
  ctx.pista('Toca casillas para pintarlas o borrarlas. Las casillas tienen que tocarse por un lado.');
  const ref = el('div', { class: 'bg-ref' }, el('small', { text: 'Figura azul' }), RA.s, el('span', { text: `Área ${d.refA} u² · Perímetro ${d.refP} u` }));
  if (d.tipo === 'exacto') ref.hidden = true;
  ctx.escenario.append(el('div', { class: 'bg-lab' }, ref, el('div', { class: 'bg-tablero' }, R.s)));
  R.s.style.touchAction = 'none';
  let modo = null;
  const toca = (p) => {
    const k = p.join(',');
    if (modo === null) modo = !set.has(k);
    if (modo && !set.has(k)) { set.add(k); const r = nodoSvg('rect', { x: p[0] * R.c, y: p[1] * R.c, width: R.c, height: R.c, fill: '#ffc531' }); R.capa.append(r); casillas.set(k, r); suena('clic'); }
    else if (!modo && set.has(k)) { set.delete(k); casillas.get(k).remove(); casillas.delete(k); suena('quita'); }
    linea?.remove(); linea = null;
  };
  let linea = null, arr = false;
  R.s.addEventListener('pointerdown', (ev) => { if (hecho) return; const p = R.celda(ev); if (!p) return; arr = true; modo = null; R.s.setPointerCapture?.(ev.pointerId); toca(p); });
  R.s.addEventListener('pointermove', (ev) => { if (!arr) return; const p = R.celda(ev); if (p) toca(p); });
  R.s.addEventListener('pointerup', () => { arr = false; });
  let hecho = false, int = 0;
  ctx.boton('Borrar todo', () => { if (hecho) return; set.clear(); casillas.forEach((r) => r.remove()); casillas.clear(); linea?.remove(); suena('quita'); }, true);
  ctx.boton('Comprobar', () => {
    if (hecho) return;
    if (!set.size) return ctx.aviso('Pinta alguna casilla.', true);
    if (!conexo(set)) return ctx.aviso('La figura tiene que ser de una pieza: las casillas se tocan por un lado.', true);
    const m = medidas(set);
    linea = animaValla(R, set);
    int++;
    const cumple = { masPerimetro: m.a === d.refA && m.p > d.refP, menosPerimetro: m.a === d.refA && m.p < d.refP, mismoP: m.p === d.refP && m.a !== d.refA, exacto: m.a === d.A && m.p === d.P }[d.tipo];
    const tuya = `La tuya: área **${m.a} u²**, perímetro **${m.p} u**.`;
    if (cumple) { hecho = true; chispasEn(R.s, 14, '#ffc531'); return ctx.fin(int === 1 ? 3 : int === 2 ? 2 : 1, `${tuya} ${d.tipo === 'mismoP' ? 'Mismo borde, distinto interior.' : d.tipo === 'exacto' ? 'Las dos condiciones a la vez.' : 'Misma área, distinto borde.'} El área y el perímetro van cada uno por su lado.`); }
    temblor(R.s, 5); suena('mal');
    if (int >= 3) { hecho = true; return ctx.fin(0, `${tuya} ${d.tipo === 'exacto' ? `Un rectángulo de ${d.A} con ${d.P} u de borde, o una figura alargada.` : 'Una figura más alargada tiene más borde; una más apretada (cuadrada), menos.'}`); }
    ctx.aviso(tuya.replace(/\*\*/g, '') + ' ' + ({ masPerimetro: m.a !== d.refA ? `Necesitas ${d.refA} casillas.` : 'Estírala: las figuras alargadas tienen más borde.', menosPerimetro: m.a !== d.refA ? `Necesitas ${d.refA} casillas.` : 'Apriétala: cuanto más cuadrada, menos borde.', mismoP: m.p !== d.refP ? `El borde tiene que medir ${d.refP} u.` : 'Tiene el mismo área también: cámbiala.', exacto: m.a !== d.A ? `Necesitas ${d.A} casillas.` : m.p < d.P ? 'Te falta borde: estírala.' : 'Te sobra borde: apriétala.' }[d.tipo]), true);
  });
  ctx.pistas([
    { texto: d.tipo === 'mismoP' ? 'Para el perímetro, cuenta los lados del borde. Para el área, las casillas.' : `Primero, el número de casillas: ${d.tipo === 'exacto' ? d.A : d.refA}.` },
    { texto: 'Una tira larga tiene mucho borde; un bloque cuadrado, poco.' },
    { texto: { masPerimetro: `Una tira de 1 × ${d.refA} tiene ${2 * d.refA + 2} u de borde.`, menosPerimetro: 'Junta las casillas en un bloque lo más cuadrado posible.', mismoP: `Un rectángulo con ${d.refP} u de borde: los dos lados distintos suman ${d.refP / 2}.`, exacto: `Prueba con un rectángulo cuyos lados sumen ${d.P / 2}… y luego ajusta.` }[d.tipo] },
  ]);
}
