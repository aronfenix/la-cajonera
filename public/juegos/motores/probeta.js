// Motor «probeta» (La Brigada Antitrolas): capacidades en el laboratorio de la brigada.
//   llena       → llenar una jarra graduada hasta una cantidad (¾ l, 1 400 ml…). Solo algunas rayas tienen número:
//                 hay que averiguar cuánto vale cada raya. Se arrastra el nivel del agua y se cierra el grifo.
//   inspecciona → la botella dice «1,5 l». Se vacía en la jarra graduada: ¿cuánto había? ¿VERDAD o TROLA?
//   jarras      → servir una cantidad exacta con medidas de 1 l, ½ l, ¼ l, 200 ml… con los menos viajes posibles.
//   trasvasa    → solo hay dos garrafas sin rayas (5 l y 3 l). ¿Cómo consigues justo 4 l?
// Nivel: { modo, generar: { dif: 1-5 } }
import { el, svg, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, tampones, estampa, fmt, compuesto, enBase, T } from './expediente.js';

const FR = { 250: '¼ l', 500: '½ l', 750: '¾ l', 1250: '1 ¼ l', 1500: '1 ½ l', 1750: '1 ¾ l' };
const ESCALAS = {
  1: () => ({ max: 500, paso: 50, cada: 100, u: 'ml' }),
  2: () => elige([{ max: 1000, paso: 100, cada: 500, u: 'ml' }, { max: 250, paso: 10, cada: 50, u: 'ml' }]),
  3: () => ({ max: 1000, paso: 250, cada: 500, u: 'l' }),
  4: () => elige([{ max: 2000, paso: 200, cada: 1000, u: 'l' }, { max: 500, paso: 25, cada: 100, u: 'ml' }]),
  5: () => elige([{ max: 2000, paso: 250, cada: 1000, u: 'l' }, { max: 1000, paso: 50, cada: 200, u: 'ml' }]),
};
const rotulo = (ml, u) => (u === 'l' ? (ml === 0 ? '0' : FR[ml] && ml % 1000 ? FR[ml].replace(' l', '') : fmt(ml / 1000)) + ' l' : `${fmt(ml)} ml`);
const comoTexto = (ml, forma) => forma === 'fr' && FR[ml] ? FR[ml] : forma === 'dec' ? `${fmt(ml / 1000)} l` : forma === 'comp' && ml > 1000 ? compuesto(enBase(ml, 'ml'), 'l') : `${fmt(ml)} ml`;

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const dif = Math.min(5, g.dif ?? 1);
  if (d.modo === 'llena' || d.modo === 'inspecciona') {
    d.escala = ESCALAS[dif]();
    const e = d.escala;
    const ticks = [];
    for (let v = e.paso; v < e.max; v += e.paso) if (v % e.cada) ticks.push(v);
    d.ml = elige(ticks.length ? ticks : [e.paso]);
    d.forma = e.u === 'l' ? (FR[d.ml] ? elige(['fr', 'dec']) : 'dec') : 'ml';
    if (d.modo === 'inspecciona') {
      const cerca = [d.ml + e.paso, d.ml - e.paso, Math.ceil(d.ml / e.cada) * e.cada].filter((x) => x > 0 && x <= e.max && x !== d.ml);
      d.dice = Math.random() < 0.5 ? d.ml : elige(cerca);
      d.formaDice = FR[d.dice] ? elige(['fr', 'dec']) : d.dice >= 1000 || e.u === 'l' ? 'dec' : 'ml';
    }
  } else if (d.modo === 'jarras') {
    const medidas = dif <= 2 ? [1000, 500, 250] : dif <= 4 ? [1000, 500, 250, 200] : [500, 250, 200, 100];
    let ml;
    do ml = dif <= 1 ? elige([750, 1250, 1500, 1750]) : dif <= 3 ? elige([1750, 2250, 2750, 1450, 950]) : elige([1650, 2350, 1950, 850, 1150]);
    while (!minimo(ml, medidas));
    d.medidas = medidas; d.ml = ml; d.min = minimo(ml, medidas);
    d.forma = FR[ml] ? 'fr' : ml % 100 === 0 ? 'dec' : 'comp';
  } else if (d.modo === 'trasvasa') {
    const P = dif <= 3 ? [[5, 3, 4], [5, 3, 1], [4, 3, 2], [3, 5, 4]] : [[7, 4, 2], [9, 4, 6], [7, 5, 6], [8, 5, 2]];
    let [a, b, t] = elige(P);
    d.u = dif >= 3 && Math.random() < 0.5 ? 'ml' : 'l';
    const f = d.u === 'ml' ? 100 : 1; // en ml: 500 ml y 300 ml…
    d.cap = [a * f, b * f]; d.meta = t * f; d.min = bfs(a, b, t);
  }
  return d;
}
// el mínimo número de viajes con las medidas (todas se pueden repetir)
function minimo(ml, medidas) {
  const best = new Array(ml + 1).fill(Infinity); best[0] = 0;
  for (let v = 1; v <= ml; v++) for (const m of medidas) if (m <= v && best[v - m] + 1 < best[v]) best[v] = best[v - m] + 1;
  return isFinite(best[ml]) ? best[ml] : null;
}
function bfs(a, b, t) {
  const vis = new Set(['0,0']); let cola = [[0, 0, 0]];
  while (cola.length) {
    const [x, y, n] = cola.shift();
    if (x === t || y === t) return n;
    const mov = [[a, y], [x, b], [0, y], [x, 0], [x - Math.min(x, b - y), y + Math.min(x, b - y)], [x + Math.min(y, a - x), y - Math.min(y, a - x)]];
    for (const [p, q] of mov) { const k = p + ',' + q; if (!vis.has(k)) { vis.add(k); cola.push([p, q, n + 1]); } }
  }
  return 99;
}

/* ---------- la jarra graduada (SVG) ---------- */
function jarra(e, { alto = 300, ancho = 150 } = {}) {
  const y0 = alto - 28, y1 = 30, h = y0 - y1; // y0: fondo; y1: raya del máximo
  const y = (v) => y0 - (v / e.max) * h;
  let rayas = '';
  for (let v = 0; v <= e.max; v += e.paso) {
    const gorda = v % e.cada === 0;
    rayas += `<path d="M${ancho - 18} ${y(v).toFixed(1)} h${gorda ? -46 : -26}" stroke="${T}" stroke-width="${gorda ? 3.5 : 2}"/>`;
    if (gorda) rayas += `<text x="${ancho - 70}" y="${(y(v) + 6).toFixed(1)}" text-anchor="end" font-family="Rotulo,sans-serif" font-weight="800" font-size="17" fill="${T}">${rotulo(v, e.u)}</text>`;
  }
  const s = svg(`0 0 ${ancho + 10} ${alto}`, `
    <defs><clipPath id="bg-dentro"><path d="M10 ${y1 - 18} h${ancho - 20} v${h + 14} q0 6 -6 6 h${-(ancho - 32)} q-6 0 -6 -6z"/></clipPath></defs>
    <g clip-path="url(#bg-dentro)"><rect class="bg-agua" x="0" y="${y0}" width="${ancho + 10}" height="${alto}" fill="#5ec3ff" fill-opacity=".85"/><rect class="bg-agua-brillo" x="0" y="${y0}" width="${ancho + 10}" height="6" fill="#bfe6ff"/></g>
    <path d="M10 ${y1 - 18} h${ancho - 20} v${h + 14} q0 6 -6 6 h${-(ancho - 32)} q-6 0 -6 -6z" fill="#e3f4ff" fill-opacity=".25" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${ancho - 10} ${y1} q24 6 22 40 q-2 30 -22 44" fill="none" stroke="${T}" stroke-width="7"/>
    ${rayas}`, { class: 'bg-jarra-svg', width: ancho + 10, height: alto });
  const agua = s.querySelector('.bg-agua'), brillo = s.querySelector('.bg-agua-brillo');
  const nivel = (v, dur = 0.35) => { gsap.to([agua], { attr: { y: y(v) }, duration: dur, ease: 'power2.out' }); gsap.to(brillo, { attr: { y: y(v) }, duration: dur, ease: 'power2.out' }); };
  return { s, y, y0, y1, nivel };
}

export function ronda(d, ctx) {
  ({ llena, inspecciona, jarras, trasvasa })[d.modo](d, ctx);
}

/* ------------------------------------------------------------ llenar hasta una cantidad */
function llena(d, ctx) {
  const e = d.escala;
  const meta = comoTexto(d.ml, d.forma);
  ctx.reto(`Llena la jarra con **${meta}** de agua.`);
  ctx.pista('Arrastra el agua arriba o abajo. Fíjate: no todas las rayas tienen número. ¿Cuánto vale cada raya?');
  const j = jarra(e);
  let v = 0;
  const caja = el('div', { class: 'bg-lab' }, el('div', { class: 'bg-jarra', tabindex: 0, role: 'slider', 'aria-label': 'Nivel del agua', 'aria-valuemin': 0, 'aria-valuemax': e.max }, j.s));
  const pedido = el('div', { class: 'bg-pedido' }, el('small', { text: 'Pedido' }), el('b', { text: meta }));
  caja.prepend(pedido);
  ctx.escenario.append(caja);
  const zona = caja.querySelector('.bg-jarra');
  const pon = (nv) => { nv = Math.max(0, Math.min(e.max, Math.round(nv / e.paso) * e.paso)); if (nv !== v) { v = nv; j.nivel(v, 0.15); suena('clic'); } };
  let arr = false;
  const desdePuntero = (ev) => { const r = j.s.getBoundingClientRect(); const k = r.height / j.s.viewBox.baseVal.height; const yy = (ev.clientY - r.top) / k; pon(((j.y0 - yy) / (j.y0 - j.y1)) * e.max); };
  zona.style.touchAction = 'none';
  zona.addEventListener('pointerdown', (ev) => { if (hecho) return; arr = true; zona.setPointerCapture?.(ev.pointerId); desdePuntero(ev); });
  zona.addEventListener('pointermove', (ev) => arr && desdePuntero(ev));
  zona.addEventListener('pointerup', () => (arr = false));
  zona.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowUp') { ev.preventDefault(); pon(v + e.paso); } if (ev.key === 'ArrowDown') { ev.preventDefault(); pon(v - e.paso); } });
  if (ctx.primera) import('./efectos.js').then(({ mano }) => mano(zona, { tipo: 'arrastra', dx: 0.5, demora: 1800 }));
  let int = 0, hecho = false;
  const valorRaya = `${fmt(e.paso)} ml`;
  ctx.boton('Cerrar el grifo', () => {
    if (hecho) return;
    if (!v) return ctx.aviso('La jarra está vacía. Arrastra el agua hacia arriba.', true);
    int++;
    if (v === d.ml) { hecho = true; chispasEn(zona, 14, '#5ec3ff'); return ctx.fin(int === 1 ? 3 : 2, `**${meta}${d.forma !== 'ml' ? ` = ${fmt(d.ml)} ml` : ''}.** Entre ${rotulo(0, e.u)} y ${rotulo(e.cada, e.u)} hay ${e.cada / e.paso} saltos: cada raya vale **${valorRaya}**.`); }
    temblor(zona, 5); suena('mal');
    if (int >= 2) { hecho = true; j.nivel(d.ml, 0.6); return ctx.fin(0, `Era aquí: ${fmt(d.ml)} ml. Entre dos números (${rotulo(0, e.u)} y ${rotulo(e.cada, e.u)}) hay ${e.cada / e.paso} rayas: cada una vale **${valorRaya}**. Tú habías llenado ${fmt(v)} ml.`); }
    ctx.aviso(v > d.ml ? 'Te has pasado. Cuenta cuánto vale cada raya.' : 'Te has quedado corto. ¿Cuánto vale cada raya?', true);
  });
  ctx.pistas([
    { texto: `Mira dos números seguidos de la jarra: ${rotulo(0, e.u)} y ${rotulo(e.cada, e.u)}. ¿Cuántos saltos hay entre ellos?` },
    { texto: `Hay ${e.cada / e.paso} saltos para ${fmt(e.cada)} ml: cada raya vale **${valorRaya}**.` },
    { texto: `${meta} son **${fmt(d.ml)} ml**: ${d.ml / e.paso} rayas desde abajo.` },
  ]);
  window.__sol = d.ml;
}

/* ------------------------------------------------------------ la botella dice… */
function inspecciona(d, ctx) {
  const e = d.escala;
  const dice = comoTexto(d.dice, d.formaDice);
  ctx.reto(`La etiqueta dice **${dice}**. Vaciamos la botella en la jarra. ¿Cuántos **ml** había?`);
  ctx.pista('Lee la jarra con cuidado: ¿cuánto vale cada raya?');
  const j = jarra(e);
  const etiquetaB = el('div', { class: 'bg-anuncio bg-etiqueta-bot' }, el('small', { text: 'Aguas del Cajón' }), el('b', { text: dice }));
  ctx.escenario.append(el('div', { class: 'bg-lab' }, etiquetaB, el('div', { class: 'bg-jarra' }, j.s)));
  setTimeout(() => j.nivel(d.ml, ctx.pizarra ? 0 : 1.4), 300);
  const i = campo('Mililitros', 6);
  const paso = el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Había' }), i, el('span', { text: 'ml' })));
  ctx.escenario.append(paso);
  let err = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe los mililitros.', true);
    if (v !== d.ml) {
      err++; i.classList.add('mal'); temblor(i, 5); suena('mal');
      if (err < 2) return ctx.aviso(`No. Entre ${rotulo(0, e.u)} y ${rotulo(e.cada, e.u)} hay ${e.cada / e.paso} rayas. ¿Cuánto vale cada una?`, true);
      i.value = fmt(d.ml); i.classList.add('dado');
    } else { i.classList.add('bien'); chispasEn(i, 10, '#5ec3ff'); }
    i.readOnly = true; ctx.acciones.replaceChildren();
    const verdad = d.ml === d.dice;
    const t = tampones();
    paso.append(el('p', { class: 'bg-compara' }, 'La etiqueta dice ', el('b', { text: `${dice}${d.formaDice !== 'ml' ? ` (${fmt(d.dice)} ml)` : ''}` }), '. ¿Dice la verdad?'), t.nodo);
    ctx.boton('Sellar', () => {
      if (t.valor() == null) return ctx.aviso('Elige VERDAD o TROLA.', true);
      t.bloquea(); ctx.acciones.replaceChildren(); estampa(etiquetaB, verdad);
      const bien = t.valor() === verdad;
      ctx.fin(Math.max(0, 3 - err - (bien ? 0 : 1)), `Había **${fmt(d.ml)} ml** (cada raya, ${fmt(e.paso)} ml). La etiqueta dice ${dice}${d.formaDice !== 'ml' ? `, que son ${fmt(d.dice)} ml` : ''}: **${verdad ? 'verdad' : 'trola'}**${verdad ? '' : `, ${d.ml < d.dice ? 'faltan' : 'sobran'} ${fmt(Math.abs(d.dice - d.ml))} ml`}.`);
    });
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: `Busca dos números seguidos en la jarra y cuenta las rayas de en medio.` },
    { texto: `Cada raya vale **${fmt(e.paso)} ml**.` },
    { texto: d.formaDice !== 'ml' ? `${dice} son ${fmt(d.dice)} ml. Compara.` : `Cuenta las rayas desde abajo: ${d.ml / e.paso}.` },
  ]);
  window.__sol = d.ml;
}

/* ------------------------------------------------------------ servir con medidas */
const nombreMedida = (m) => FR[m] ?? (m >= 1000 ? `${m / 1000} l` : `${m} ml`);
function jarras(d, ctx) {
  const meta = comoTexto(d.ml, d.forma);
  ctx.reto(`Hay que servir **${meta}** de zumo en la jarra grande. Con **los menos viajes** posibles.`);
  ctx.pista('Toca una medida para echarla. La jarra grande no tiene rayas: lleva la cuenta tú.');
  const echadas = [];
  const total = () => echadas.reduce((a, b) => a + b, 0);
  const H = 260, maxV = Math.max(2500, Math.ceil((d.ml + 500) / 500) * 500);
  const s = svg(`0 0 200 ${H + 20}`, `<defs><clipPath id="bg-gde"><path d="M30 20 h140 l-10 ${H - 10} h-120z"/></clipPath></defs><g clip-path="url(#bg-gde)"><rect class="bg-zumo" x="0" y="${H + 10}" width="200" height="${H}" fill="#ff8a1f" fill-opacity=".9"/></g><path d="M30 20 h140 l-10 ${H - 10} h-120z" fill="#fff8e6" fill-opacity=".25" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`, { class: 'bg-jarra-svg', width: 200, height: H + 20 });
  const zumo = s.querySelector('.bg-zumo');
  const sube = () => gsap.to(zumo, { attr: { y: H + 10 - ((H - 10) * Math.min(total(), maxV)) / maxV }, duration: 0.5, ease: 'power2.out' });
  const lista = el('div', { class: 'bg-viajes', 'aria-live': 'polite' });
  const pinta = () => lista.replaceChildren(el('b', { text: `Viajes: ${echadas.length}` }), ...echadas.map((m) => el('span', { text: nombreMedida(m) })));
  const medidas = el('div', { class: 'bg-medidas' }, d.medidas.map((m) => el('button', { type: 'button', class: 'bg-medida-btn', onclick: (ev) => { if (hecho) return; echadas.push(m); sube(); pinta(); suena('coge'); bote(ev.currentTarget, 6); } }, svg('0 0 60 60', `<path d="M14 ${60 - Math.max(18, (m / 1000) * 46)} h32 l-3 ${Math.max(18, (m / 1000) * 46) - 6} h-26z" fill="#ffd9a8" stroke="${T}" stroke-width="3"/><path d="M46 ${60 - Math.max(18, (m / 1000) * 46) + 6} q8 4 0 12" fill="none" stroke="${T}" stroke-width="3"/>`, { width: 54, height: 54 }), el('b', { text: nombreMedida(m) }))));
  ctx.escenario.append(el('div', { class: 'bg-lab' }, el('div', { class: 'bg-pedido' }, el('small', { text: 'Pedido' }), el('b', { text: meta })), el('div', { class: 'bg-jarra' }, s), lista), medidas);
  pinta();
  let hecho = false, int = 0;
  ctx.boton('Vaciar y empezar', () => { if (hecho) return; echadas.length = 0; sube(); pinta(); suena('quita'); }, true);
  ctx.boton('Servir', () => {
    if (hecho) return;
    if (!echadas.length) return ctx.aviso('La jarra está vacía.', true);
    int++;
    const t = total();
    const suma = echadas.map(nombreMedida).join(' + ');
    if (t === d.ml) {
      hecho = true; chispasEn(s, 14, '#ff8a1f');
      const est = echadas.length === d.min ? (int === 1 ? 3 : 2) : echadas.length === d.min + 1 ? 2 : 1;
      return ctx.fin(est, `**${meta}${d.forma !== 'ml' ? ` = ${fmt(d.ml)} ml` : ''}.** ${suma} = ${fmt(t)} ml en ${echadas.length} viajes.${echadas.length > d.min ? ` Se puede en **${d.min}**: prueba con las medidas grandes primero.` : ' No se puede con menos.'}`);
    }
    temblor(s, 5); suena('mal');
    if (int >= 3) { hecho = true; return ctx.fin(0, `Había que llegar a ${fmt(d.ml)} ml y tenías ${suma} = ${fmt(t)} ml.`); }
    ctx.aviso(t > d.ml ? `Te has pasado: tienes ${fmt(t)} ml. Vacía y vuelve a empezar.` : `Aún no llega. Llevas ${suma}.`, true);
  });
  ctx.pistas([
    { texto: `${meta} son **${fmt(d.ml)} ml**. ½ l = 500 ml y ¼ l = 250 ml.` },
    { texto: `Empieza con la medida más grande que quepa: ¿cuántas veces cabe en ${fmt(d.ml)} ml?` },
    { texto: `Se puede en **${d.min} viajes**.` },
  ]);
  window.__sol = d.ml;
}

/* ------------------------------------------------------------ dos garrafas sin rayas */
function trasvasa(d, ctx) {
  const [A, B] = d.cap, u = d.u;
  const tx = (v) => `${fmt(v)} ${u}`;
  ctx.reto(`Solo tienes dos garrafas **sin rayas**: una de ${tx(A)} y otra de ${tx(B)}. Consigue **justo ${tx(d.meta)}** en una de ellas.`);
  ctx.pista('Puedes llenar una garrafa en el grifo, vaciarla en el fregadero o echar el agua de una en otra hasta que se llene o se vacíe.');
  const est = [0, 0], pasos = [];
  const H = 220;
  const garrafa = (cap, k) => {
    const alto = 60 + (cap / Math.max(A, B)) * (H - 60);
    const s = svg(`0 0 140 ${H + 10}`, `<defs><clipPath id="bg-g${k}"><rect x="20" y="${H - alto}" width="100" height="${alto}" rx="14"/></clipPath></defs><g clip-path="url(#bg-g${k})"><rect class="bg-nivel" x="0" y="${H}" width="140" height="${H}" fill="#5ec3ff"/></g><rect x="20" y="${H - alto}" width="100" height="${alto}" rx="14" fill="#e3f4ff" fill-opacity=".2" stroke="${T}" stroke-width="4"/><rect x="52" y="${H - alto - 16}" width="36" height="18" rx="4" fill="#c9cfdd" stroke="${T}" stroke-width="3"/>`, { width: 140, height: H + 10, class: 'bg-jarra-svg' });
    const caja = el('div', { class: 'bg-garrafa' }, el('span', { class: 'bg-etiq', text: tx(cap) }), s,
      el('div', { class: 'bg-ops' },
        el('button', { type: 'button', class: 'tecla', text: 'Llenar', onclick: () => mueve('llena', k) }),
        el('button', { type: 'button', class: 'tecla', text: 'Vaciar', onclick: () => mueve('vacia', k) }),
        el('button', { type: 'button', class: 'tecla', text: k ? '← Echar' : 'Echar →', onclick: () => mueve('echa', k) })));
    return { caja, s, alto, cap };
  };
  const G = [garrafa(A, 0), garrafa(B, 1)];
  const lista = el('ol', { class: 'bg-bitacora' });
  ctx.escenario.append(el('div', { class: 'bg-lab' }, G[0].caja, G[1].caja, el('div', { class: 'bg-bitacora-caja' }, el('b', { text: 'Bitácora' }), lista)));
  const pinta = () => G.forEach((g, k) => { gsap.to(g.s.querySelector('.bg-nivel'), { attr: { y: H - (g.alto * est[k]) / g.cap }, duration: 0.45, ease: 'power2.out' }); });
  // en las garrafas no hay rayas: la cuenta la lleva el alumno (la bitácora solo apunta lo que se ha hecho)
  let hecho = false;
  const mueve = (op, k) => {
    if (hecho) return;
    const o = 1 - k;
    if (op === 'llena') { if (est[k] === d.cap[k]) return ctx.aviso('Ya está llena.', true); est[k] = d.cap[k]; pasos.push(`Lleno la de ${tx(d.cap[k])}`); }
    if (op === 'vacia') { if (!est[k]) return ctx.aviso('Ya está vacía.', true); est[k] = 0; pasos.push(`Vacío la de ${tx(d.cap[k])}`); }
    if (op === 'echa') { const m = Math.min(est[k], d.cap[o] - est[o]); if (!m) return ctx.aviso(est[k] ? 'La otra ya está llena.' : 'Esta está vacía: no hay nada que echar.', true); est[k] -= m; est[o] += m; pasos.push(`Echo la de ${tx(d.cap[k])} en la de ${tx(d.cap[o])}${est[k] ? ' hasta llenarla' : ''}`); }
    ctx.aviso('');
    suena('coge'); pinta();
    lista.append(el('li', { text: pasos.at(-1) }));
    lista.scrollTop = lista.scrollHeight;
    if (est.includes(d.meta)) {
      hecho = true; const g = G[est.indexOf(d.meta)]; chispasEn(g.caja, 16, '#5ec3ff');
      const n = pasos.length;
      ctx.acciones.replaceChildren();
      return ctx.fin(n <= d.min ? 3 : n <= d.min + 2 ? 2 : 1, `**${tx(d.meta)} en la garrafa de ${tx(g.cap)}**, en ${n} pasos.${n > d.min ? ` El camino más corto tiene ${d.min}.` : ' Imposible en menos.'} La clave: ${tx(d.meta)} = ${restaClave(A, B, d.meta, tx)}.`);
    }
    if (pasos.length >= 30) { hecho = true; ctx.acciones.replaceChildren(); ctx.fin(0, `Demasiados trasvases. Busca una cuenta que dé ${tx(d.meta)} con ${tx(A)} y ${tx(B)}: ${restaClave(A, B, d.meta, tx)}.`); }
  };
  ctx.boton('Volver a empezar', () => { if (hecho) return; est[0] = est[1] = 0; pasos.length = 0; lista.replaceChildren(); pinta(); suena('quita'); }, true);
  ctx.pistas([
    { texto: `Piensa en una cuenta con ${fmt(A)} y ${fmt(B)} que dé ${fmt(d.meta)}: sumando o restando, una o varias veces.` },
    { texto: `${restaClave(A, B, d.meta, tx)}.` },
    { texto: `Empieza llenando la garrafa de ${tx(primera(A, B, d.meta))}.` },
  ]);
  window.__sol = d.meta;
}
function restaClave(A, B, t, tx) {
  for (let i = 0; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * A + j * B === t) return `${i ? `${i > 1 ? i + ' × ' : ''}${tx(A)}` : ''}${j > 0 ? ' + ' : ' − '}${Math.abs(j) > 1 ? Math.abs(j) + ' × ' : ''}${tx(B)}`.replace(/^ \+ /, '');
  for (let j = 0; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * A + j * B === t) return `${j > 1 ? j + ' × ' : ''}${tx(B)}${i > 0 ? ' + ' : ' − '}${Math.abs(i) > 1 ? Math.abs(i) + ' × ' : ''}${tx(A)}`;
  return `${tx(t)}`;
}
function primera(A, B, t) {
  for (let i = 1; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * A + j * B === t) return A;
  return B;
}
