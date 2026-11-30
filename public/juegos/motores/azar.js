// Motor «azar» (La Brigada Antitrolas): cromos brillantes, ruletas y sobres sospechosos.
//   apuesta     → ¿en qué caja es más fácil que salga brillante? Elegir y luego abrir 300 sobres de cada para ver
//   probabilidad→ la probabilidad de un color en la ruleta: como fracción, en la regla del 0 al 1 y en %
//   fabrica     → mete bolas en la bolsa para que se cumpla lo que pide (P = 1/4, el verde imposible…)
//   grandes     → si giras 100 veces, ¿cuántas veces sale azul más o menos? Gira 10, 100 y 1 000 y mira qué pasa
//   trucada     → el quiosco dice «1 de cada 4 sobres trae brillante». Abre sobres y decide: ¿VERDAD o TROLA?
// Nivel: { modo, generar: { dif: 1-5 } }
import { el, svg, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, tampones, estampa, fmt, T } from './expediente.js';

const COLORES = { azul: '#2f5bd3', rojo: '#d7263d', amarillo: '#ffc531', verde: '#9bd84a', rosa: '#ff8ac4' };
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const frac = (a, b) => { const g = mcd(a, b) || 1; return `${a / g}/${b / g}`; };

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const dif = g.dif ?? 1;
  if (d.modo === 'apuesta') {
    let cajas;
    do {
      if (dif <= 1) { const n = elige([6, 8, 10]); cajas = [[azar(1, n - 1), n], [azar(1, n - 1), n]]; }
      else if (dif <= 3) cajas = [[azar(1, 4), azar(5, 10)], [azar(1, 6), azar(5, 12)]];
      else cajas = [[azar(2, 6), azar(8, 15)], [azar(2, 6), azar(8, 15)], [azar(1, 5), azar(6, 12)]];
      cajas = cajas.map(([b, n]) => [Math.min(b, n - 1), n]);
    } while (new Set(cajas.map(([b, n]) => (b / n).toFixed(4))).size < cajas.length || (dif >= 2 && cajas[0][1] === cajas[1][1]) || (dif >= 2 && cajas.some(([b, n]) => cajas.some(([b2, n2]) => b > b2 && b / n < b2 / n2)) === false));
    d.cajas = cajas;
  } else if (d.modo === 'probabilidad') {
    const n = dif <= 2 ? elige([4, 6, 8]) : dif <= 3 ? elige([4, 8, 10]) : elige([4, 5, 10, 20]);
    const cols = barajar(Object.keys(COLORES)).slice(0, dif <= 1 ? 2 : 3);
    let sect = Array.from({ length: n }, () => elige(cols));
    if (dif >= 3 && Math.random() < 0.25) sect = sect.map(() => cols[0]); // suceso seguro
    d.sect = sect; d.pide = elige([...cols, ...(dif >= 2 ? [elige(Object.keys(COLORES).filter((c) => !cols.includes(c)))] : [])]);
    d.forma = dif <= 2 ? 'fraccion' : dif === 3 ? 'regla' : 'porcentaje';
  } else if (d.modo === 'fabrica') {
    const P = dif <= 2 ? [[1, 2], [1, 3], [1, 4]] : [[2, 5], [3, 4], [1, 5], [3, 10], [2, 3]];
    const [a, b] = elige(P);
    const [c1, c2, c3] = barajar(Object.keys(COLORES));
    d.meta = { color: c1, a, b, imposible: dif >= 2 ? c3 : null, seguro: false, extra: dif >= 4 ? { color: c2, a: 1, b: b === 5 || b === 10 ? 5 : b * 2 } : null };
    if (d.meta.extra && (d.meta.extra.a / d.meta.extra.b + a / b >= 1)) d.meta.extra = null;
    d.paleta = [c1, c2, c3].slice(0, 3);
  } else if (d.modo === 'grandes') {
    const n = elige([4, 5, 8, 10]); const k = azar(1, n - 1);
    d.n = n; d.k = k; d.color = elige(['azul', 'rojo', 'verde']); d.giros = 100;
  } else if (d.modo === 'trucada') {
    const dicen = elige([[1, 4], [1, 5], [1, 3], [1, 10]]);
    const verdad = Math.random() < 0.5;
    const real = verdad ? dicen[0] / dicen[1] : elige([0.05, 0.08, 0.1, 0.12, 0.15].filter((p) => Math.abs(p - dicen[0] / dicen[1]) > 0.08));
    d.dicen = dicen; d.verdad = verdad; d.real = real;
  }
  return d;
}

export function ronda(d, ctx) {
  ({ apuesta, probabilidad, fabrica, grandes, trucada })[d.modo](d, ctx);
}

/* ---------- dibujos ---------- */
function ruleta(sect, r = 120) {
  const n = sect.length; let dib = '';
  sect.forEach((c, k) => {
    const a1 = -Math.PI / 2 + (k * 2 * Math.PI) / n, a2 = a1 + (2 * Math.PI) / n;
    dib += n === 1 ? `<circle cx="${r + 10}" cy="${r + 10}" r="${r}" fill="${COLORES[c]}" stroke="${T}" stroke-width="4"/>` : `<path d="M${r + 10} ${r + 10} L${(r + 10 + r * Math.cos(a1)).toFixed(1)} ${(r + 10 + r * Math.sin(a1)).toFixed(1)} A${r} ${r} 0 0 1 ${(r + 10 + r * Math.cos(a2)).toFixed(1)} ${(r + 10 + r * Math.sin(a2)).toFixed(1)}Z" fill="${COLORES[c]}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
  });
  return svg(`0 0 ${2 * r + 20} ${2 * r + 20}`, `${dib}<g class="bg-flecha-ru"><path d="M${r + 10} ${r + 10} L${r + 10} ${30}" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M${r + 10} 18 l-10 18 h20z" fill="${T}"/></g><circle cx="${r + 10}" cy="${r + 10}" r="12" fill="#fffdf6" stroke="${T}" stroke-width="4"/>`, { class: 'bg-ruleta', width: 2 * r + 20, height: 2 * r + 20 });
}
function cromos(b, n, tam = 28) {
  const caja = el('div', { class: 'bg-cromos' });
  for (let k = 0; k < n; k++) caja.append(el('i', { class: k < b ? 'brilla' : '', style: { width: tam + 'px', height: tam * 1.35 + 'px' } }));
  return caja;
}
const opina = (n, rnd = Math.random) => Array.from({ length: n }, () => rnd());

/* ------------------------------------------------------------ ¿dónde es más fácil? */
function apuesta(d, ctx) {
  ctx.reto('El quiosco tiene cajas de cromos. Sacas uno **a ciegas**. ¿En qué caja es **más fácil** que te toque uno brillante?');
  ctx.pista('No basta con mirar cuántos brillantes hay. Mira también cuántos cromos hay en total.');
  let elegida = null, hecho = false;
  const cajas = d.cajas.map(([b, n], k) => {
    const nodo = el('button', { type: 'button', class: 'bg-caja-cromos', onclick: () => { if (hecho) return; elegida = k; nodos.forEach((x, j) => x.classList.toggle('elegida', j === k)); suena('clic'); } },
      el('b', { text: `Caja ${'ABC'[k]}` }), cromos(b, n), el('small', { text: `${b} brillante${b > 1 ? 's' : ''} de ${n}` }), el('span', { class: 'bg-frec' }));
    return nodo;
  });
  const nodos = cajas;
  ctx.escenario.append(el('div', { class: 'bg-lab' }, cajas));
  ctx.boton('Abrir 300 sobres de cada', async () => {
    if (hecho) return;
    if (elegida == null) return ctx.aviso('Elige una caja primero.', true);
    hecho = true; ctx.acciones.replaceChildren();
    const p = d.cajas.map(([b, n]) => b / n);
    const mejor = p.indexOf(Math.max(...p));
    const veces = p.map((x) => opina(300).filter((r) => r < x).length);
    nodos.forEach((x, k) => { const f = x.querySelector('.bg-frec'); const o = { v: 0 }; gsap.to(o, { v: veces[k], duration: ctx.pizarra ? 0 : 1.2, onUpdate: () => (f.textContent = `${Math.round(o.v)} brillantes de 300`) }); });
    await espera(1300);
    const bien = elegida === mejor;
    const cmp = d.cajas.map(([b, n], k) => `${'ABC'[k]}: ${b} de ${n}${b / n === 0.5 ? ' (la mitad)' : ''}`).join('; ');
    ctx.fin(bien ? 3 : 0, `${bien ? '**Bien elegida.**' : `**La mejor era la ${'ABC'[mejor]}.**`} ${cmp}. ${d.cajas[mejor][0]}/${d.cajas[mejor][1]} es la fracción más grande: en proporción, más brillantes. Al abrir 300, se nota.`);
  });
  ctx.pistas([
    { texto: 'Escribe cada caja como fracción: brillantes / total.' },
    { texto: '¿En cuál los brillantes son una parte más grande del total? Compara con la mitad: ¿cuál pasa de la mitad?' },
    { texto: `Por ejemplo, la caja A tiene ${d.cajas[0][0]} de ${d.cajas[0][1]}: ${d.cajas[0][0] * 2 > d.cajas[0][1] ? 'más' : d.cajas[0][0] * 2 === d.cajas[0][1] ? 'justo' : 'menos'} de la mitad.` },
  ]);
}

/* ------------------------------------------------------------ probabilidad de un color */
function probabilidad(d, ctx) {
  const n = d.sect.length, k = d.sect.filter((c) => c === d.pide).length;
  ctx.reto(`Giras la ruleta. ¿Qué probabilidad hay de que se pare en **${d.pide}**?`);
  ctx.pista(d.forma === 'fraccion' ? 'Casos que te valen / casos posibles. Todos los trozos son iguales.' : d.forma === 'regla' ? 'Escríbela como fracción y luego ponla en la regla del 0 (imposible) al 1 (seguro).' : 'Escríbela como fracción y luego en tanto por ciento (de cada 100).');
  const ru = ruleta(d.sect);
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, ru));
  const a = campo('Casos que valen', 3), b = campo('Casos posibles', 3);
  const fr = el('span', { class: 'bg-fraccion' }, a, el('i'), b);
  const paso = el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: `P(${d.pide}) =` }), fr));
  ctx.escenario.append(paso);
  let err = 0;
  const ok1 = () => {
    const x = lee(a), y = lee(b); if (x == null || y == null) return ctx.aviso('Escribe arriba los casos que te valen y abajo los posibles.', true);
    if (!y || x * n !== k * y) {
      err++; temblor(fr, 5); suena('mal');
      if (err < 2) return ctx.aviso(y === n - k || x === n - k ? 'Has contado los que no son de ese color.' : y !== n ? `Abajo van todos los trozos: cuéntalos.` : `Cuenta los trozos ${d.pide}.`, true);
      a.value = k; b.value = n; a.classList.add('dado'); b.classList.add('dado');
    }
    a.readOnly = b.readOnly = true; ctx.acciones.replaceChildren();
    if (d.forma === 'fraccion') return cierra();
    if (d.forma === 'regla') return regla();
    return porcentaje();
  };
  const txtP = k === 0 ? `**0**: imposible, no hay ningún trozo ${d.pide}` : k === n ? `**1**: seguro, todo es ${d.pide}` : `**${k}/${n}**${frac(k, n) !== `${k}/${n}` ? ` (= ${frac(k, n)})` : ''}`;
  const cierra = (extra = '') => ctx.fin(Math.max(0, 3 - err), `P(${d.pide}) = ${txtP}.${extra}`);
  const regla = () => {
    ctx.pista('Arrastra la chincheta a su sitio en la regla de la probabilidad.');
    const W = 520; let x = 0.5;
    const s = svg(`0 0 ${W + 40} 110`, `<rect x="20" y="40" width="${W}" height="18" rx="9" fill="url(#bg-deg)" stroke="${T}" stroke-width="3"/><defs><linearGradient id="bg-deg"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#ffc531"/></linearGradient></defs>${[0, 0.25, 0.5, 0.75, 1].map((v) => `<path d="M${20 + v * W} 36 v26" stroke="${T}" stroke-width="3"/>`).join('')}<text x="20" y="90" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="16">0</text><text x="${20 + W / 2}" y="90" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="16">½</text><text x="${20 + W}" y="90" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="16">1</text><text x="20" y="108" text-anchor="middle" font-size="12">imposible</text><text x="${20 + W}" y="108" text-anchor="middle" font-size="12">seguro</text><g class="bg-chincheta"><circle cx="0" cy="20" r="14" fill="#d7263d" stroke="${T}" stroke-width="3"/><path d="M0 34 v16" stroke="${T}" stroke-width="4"/></g>`, { class: 'bg-grafico', width: W + 40, height: 110 });
    const ch = s.querySelector('.bg-chincheta');
    const pon = (v) => { x = Math.max(0, Math.min(1, v)); ch.setAttribute('transform', `translate(${20 + x * W} 0)`); };
    pon(0.5);
    s.style.touchAction = 'none'; let arr = false;
    const de = (ev) => { const r = s.getBoundingClientRect(); return (((ev.clientX - r.left) / r.width) * (W + 40) - 20) / W; };
    s.addEventListener('pointerdown', (ev) => { arr = true; s.setPointerCapture?.(ev.pointerId); pon(de(ev)); });
    s.addEventListener('pointermove', (ev) => arr && pon(de(ev)));
    s.addEventListener('pointerup', () => (arr = false));
    paso.append(el('div', { class: 'bg-tablero' }, s));
    ctx.boton('Clavar', () => {
      const ok = Math.abs(x - k / n) <= 0.05;
      pon(k / n);
      if (!ok) err++;
      cierra(` En la regla va ${k / n === 0 ? 'en el 0' : k / n === 1 ? 'en el 1' : k / n === 0.5 ? 'justo en el medio' : k / n < 0.5 ? 'antes de la mitad' : 'después de la mitad'}: ${fmt(k / n)}${ok ? '' : '. Tu chincheta estaba lejos.'}`);
    });
  };
  const porcentaje = () => {
    const p = campo('Porcentaje', 4, { coma: true }), dcm = campo('Decimal', 5, { coma: true });
    paso.append(etiqueta(el('span', { text: 'En decimal:' }), dcm), etiqueta(el('span', { text: 'En porcentaje:' }), p, el('span', { text: '%' })));
    let e2 = 0;
    const ok = () => {
      const v = lee(p), w = lee(dcm); if (v == null || w == null) return ctx.aviso('Escribe el decimal y el porcentaje.', true);
      const okD = igual(w, k / n), okP = igual(v, (100 * k) / n);
      if (okD && okP) { p.classList.add('bien'); dcm.classList.add('bien'); return cierra(` En decimal, ${fmt(k / n)}; de cada 100 giros, unos ${fmt((100 * k) / n)}: **${fmt((100 * k) / n)} %**.`); }
      e2++; suena('mal'); if (!okD) dcm.classList.add('mal'); if (!okP) p.classList.add('mal');
      if (e2 >= 2) { err++; return cierra(` En decimal, ${fmt(k / n)} (${k} : ${n}); en porcentaje, **${fmt((100 * k) / n)} %** (de cada 100, ${fmt((100 * k) / n)}).`); }
      ctx.aviso(!okD ? `Para el decimal, divide ${k} : ${n}.` : `Porcentaje: ¿cuántos de cada 100? Multiplica el decimal por 100.`, true);
    };
    ctx.boton('Comprobar', ok);
  };
  ctx.boton('Comprobar', ok1); conIntro(b, ok1);
  ctx.pistas([
    { texto: `Cuenta los trozos ${d.pide} (los que te valen) y todos los trozos (los posibles).` },
    { texto: `Hay ${n} trozos iguales.` },
    { texto: `Trozos ${d.pide}: ${k}.` },
  ]);
  window.__sol = [k, n];
}

/* ------------------------------------------------------------ fabricar la bolsa */
function fabrica(d, ctx) {
  const m = d.meta;
  const cond = [`P(${m.color}) = **${m.a}/${m.b}**`, m.extra && `P(${m.extra.color}) = **${m.extra.a}/${m.extra.b}**`, m.imposible && `que salga ${m.imposible} sea **imposible**`].filter(Boolean);
  ctx.reto(`Mete bolas en la bolsa para que ${cond.join(' y ')}.`);
  ctx.pista('Toca un color para meter una bola. Toca una bola de la bolsa para sacarla. Hay muchas soluciones.');
  const bolsa = [];
  const dentro = el('div', { class: 'bg-bolsa' });
  const pinta = () => dentro.replaceChildren(...bolsa.map((c, k) => el('button', { type: 'button', class: 'bg-bola', style: { background: COLORES[c] }, 'aria-label': `Bola ${c}`, onclick: () => { bolsa.splice(k, 1); suena('quita'); pinta(); } })));
  const colores = el('div', { class: 'bg-unidades' }, [...new Set([...d.paleta, ...Object.keys(COLORES)])].slice(0, 4).map((c) => el('button', { type: 'button', class: 'bg-chip-uni', onclick: () => { if (bolsa.length >= 20) return ctx.aviso('Caben 20 bolas como mucho.', true); bolsa.push(c); suena('coge'); pinta(); } }, el('span', { class: 'bg-bola', style: { background: COLORES[c] } }), el('small', { text: c }))));
  ctx.escenario.append(el('div', { class: 'bg-lab' }, el('div', { class: 'bg-saco' }, dentro, el('b', { text: 'Bolsa' })), colores));
  let int = 0, hecho = false;
  ctx.boton('Comprobar', () => {
    if (hecho) return;
    const N = bolsa.length; if (!N) return ctx.aviso('La bolsa está vacía.', true);
    const cuenta = (c) => bolsa.filter((x) => x === c).length;
    const ok1 = cuenta(m.color) * m.b === m.a * N;
    const ok2 = !m.extra || cuenta(m.extra.color) * m.extra.b === m.extra.a * N;
    const ok3 = !m.imposible || cuenta(m.imposible) === 0;
    int++;
    const resumen = `Has metido ${N}: ${Object.keys(COLORES).filter(cuenta).map((c) => `${cuenta(c)} ${c}`).join(', ')}.`;
    if (ok1 && ok2 && ok3) { hecho = true; chispasEn(dentro, 14, '#ffc531'); return ctx.fin(int === 1 ? 3 : int === 2 ? 2 : 1, `${resumen} P(${m.color}) = ${cuenta(m.color)}/${N}${frac(cuenta(m.color), N) !== `${cuenta(m.color)}/${N}` ? ` = ${frac(cuenta(m.color), N)}` : ''}. **Cumple.** Otra forma: ${m.a * 2} ${m.color} de ${m.b * 2} bolas.`); }
    temblor(dentro, 5); suena('mal');
    if (int >= 3) { hecho = true; const L = m.extra ? (m.b * m.extra.b) / mcd(m.b, m.extra.b) : m.b; return ctx.fin(0, `${resumen} Una solución: ${L} bolas, ${(m.a * L) / m.b} ${m.color}${m.extra ? `, ${(m.extra.a * L) / m.extra.b} ${m.extra.color}` : ''} y el resto de otro color${m.imposible ? ` (nunca ${m.imposible})` : ''}.`); }
    ctx.aviso(!ok3 ? `Si hay alguna ${m.imposible}, no es imposible.` : !ok1 ? `${resumen} P(${m.color}) = ${cuenta(m.color)}/${N}, y tiene que ser ${m.a}/${m.b}.` : `${m.extra.color}: ${cuenta(m.extra.color)}/${N}, y tiene que ser ${m.extra.a}/${m.extra.b}.`, true);
  });
  ctx.pistas([
    { texto: `${m.a}/${m.b}: de cada ${m.b} bolas, ${m.a} ${m.color}.` },
    { texto: `Prueba con ${m.b} bolas en total.` },
    { texto: `${m.a} ${m.color} y ${m.b - m.a} de otro${m.imposible ? ` color (que no sea ${m.imposible})` : ''}${m.extra ? `, pero cuidado con el ${m.extra.color}` : ''}.` },
  ]);
}

/* ------------------------------------------------------------ la ley de los grandes números */
function grandes(d, ctx) {
  const sect = barajar([...Array(d.k).fill(d.color), ...Array(d.n - d.k).fill(d.color === 'azul' ? 'amarillo' : 'azul')]);
  const p = d.k / d.n, esp = d.giros * p;
  ctx.reto(`Si giras esta ruleta **${d.giros} veces**, ¿cuántas veces crees que saldrá **${d.color}**, más o menos?`);
  ctx.pista(`De ${d.n} trozos, ${d.k} son ${d.color}.`);
  ctx.escenario.append(el('div', { class: 'bg-tablero' }, ruleta(sect, 90)));
  const i = campo('Veces', 4);
  const paso = el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Unas' }), i, el('span', { text: `veces de ${d.giros}` })));
  ctx.escenario.append(paso);
  let hecho = false;
  const ok = async () => {
    const v = lee(i); if (v == null || hecho) return ctx.aviso('Escribe tu predicción.', true);
    hecho = true; i.readOnly = true; ctx.acciones.replaceChildren();
    const filas = el('div', { class: 'bg-giros' });
    paso.append(filas);
    for (const g of [10, 100, 1000]) {
      const n = opina(g).filter((r) => r < p).length;
      const fila = el('div', { class: 'bg-giro' }, el('b', { text: `${fmt(g)} giros` }), el('span', { class: 'bg-barra-f' }, el('i', { style: { width: '0%', background: COLORES[d.color] } }), el('em', { style: { left: p * 100 + '%' } })), el('span', { text: '' }));
      filas.append(fila);
      const o = { v: 0 };
      gsap.to(fila.querySelector('i'), { width: (n / g) * 100 + '%', duration: ctx.pizarra ? 0 : 0.8 });
      gsap.to(o, { v: n, duration: ctx.pizarra ? 0 : 0.8, onUpdate: () => (fila.lastChild.textContent = `${Math.round(o.v)} ${d.color} (${fmt(Math.round((o.v / g) * 1000) / 10)} %)`) });
      suena('clic');
      await espera(ctx.pizarra ? 50 : 950);
    }
    const dist = Math.abs(v - esp);
    ctx.fin(dist <= 2 ? 3 : dist <= 8 ? 2 : dist <= 15 ? 1 : 0, `Lo esperable: ${d.k}/${d.n} de ${d.giros} = **${fmt(esp)}**. Tú dijiste ${v}. Fíjate en las barras: con 10 giros puede salir cualquier cosa; con 1 000, la proporción se acerca mucho a ${fmt(p * 100)} % (la raya negra). Cuantas más veces repites, más se parece a la probabilidad.`);
  };
  ctx.boton('Girar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: `La probabilidad de ${d.color} es ${d.k}/${d.n}.` },
    { texto: `${d.k}/${d.n} de ${d.giros}: divide ${d.giros} entre ${d.n} y multiplica por ${d.k}.` },
    { texto: `Unas ${fmt(esp)}… aunque el azar casi nunca da el número exacto.` },
  ]);
  window.__sol = esp;
}

/* ------------------------------------------------------------ el quiosco sospechoso */
function trucada(d, ctx) {
  const [a, b] = d.dicen;
  ctx.reto(`El quiosco dice: **«1 de cada ${b} sobres trae cromo brillante»**. Abre sobres para comprobarlo y luego sella.`);
  ctx.pista('Puedes abrir de 10 en 10, de 100 en 100 o 1 000 de golpe. Con pocos sobres, el azar engaña.');
  const cartel = el('div', { class: 'bg-anuncio' }, el('small', { text: 'Kiosko Lolo' }), el('b', { text: `¡1 DE CADA ${b} TRAE BRILLANTE!` }));
  let abiertos = 0, brillan = 0;
  const marcador = el('div', { class: 'bg-marcador' });
  const pinta = () => marcador.replaceChildren(el('b', { text: `${fmt(abiertos)} sobres abiertos` }), el('span', { text: `${fmt(brillan)} con brillante` }), el('small', { text: abiertos ? `Esperábamos unos ${fmt(Math.round(abiertos / b))}` : '—' }));
  pinta();
  const abre = (n) => { if (hecho) return; brillan += opina(n).filter((r) => r < d.real).length; abiertos += n; pinta(); suena('cremallera'); bote(marcador, 6); };
  const botones = el('div', { class: 'bg-prediccion' }, [10, 100, 1000].map((n) => el('button', { type: 'button', class: 'tecla', text: `Abrir ${fmt(n)}`, onclick: () => abre(n) })));
  const t = tampones();
  ctx.escenario.append(el('div', { class: 'bg-inspeccion' }, cartel, el('div', {}, marcador, botones)), el('div', { class: 'bg-pasos' }, t.nodo));
  let hecho = false;
  ctx.boton('Sellar', () => {
    if (hecho) return;
    if (t.valor() == null) return ctx.aviso('Elige VERDAD o TROLA.', true);
    if (!abiertos) return ctx.aviso('Sin abrir ni un sobre no hay pruebas.', true);
    hecho = true; t.bloquea(); ctx.acciones.replaceChildren(); estampa(cartel, d.verdad);
    const bien = t.valor() === d.verdad;
    const est = !bien ? 0 : abiertos >= 100 ? 3 : 1;
    ctx.fin(est, `**${d.verdad ? 'Verdad' : 'Trola'}.** De verdad, ${d.verdad ? `1 de cada ${b}` : `más o menos ${fmt(Math.round(d.real * 100))} de cada 100 (y no ${fmt(100 / b)})`}. Tú abriste ${fmt(abiertos)} y salieron ${fmt(brillan)} (esperables si fuera verdad: ${fmt(Math.round(abiertos / b))}).${abiertos < 100 ? ' Con tan pocos sobres, la diferencia puede ser suerte: abre más antes de acusar a nadie.' : ''}`);
  });
  ctx.pistas([
    { texto: `Si fuera verdad, de cada ${b} sobres saldría 1 brillante. De ${b * 10}, unos 10.` },
    { texto: 'Con 10 sobres puede salir cualquier cosa. Abre al menos 100.' },
    { texto: 'Compara lo que sale con lo que esperábamos. ¿Se parece o está muy lejos?' },
  ]);
}
