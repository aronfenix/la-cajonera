// Motor «unidades» (La Brigada Antitrolas): el Diario del Cajón publica medidas… y no siempre con sentido.
//   arregla  → el titular tiene la unidad equivocada («una hormiga de 4 m»): elige la que tiene sentido, con referencias
//   cambia   → pasar una medida a otra unidad: primero predecir si el número sale más grande o más pequeño, luego escribirlo
//   intruso  → tres tarjetas dicen lo mismo con otras palabras (¼ kg, 250 g, 0,25 kg); una no. ¿Cuál?
//   ordena   → de menor a mayor, con unidades mezcladas (1 100 g, 3 kg, ½ kg…)
// Nivel: { modo, generar: { mag: "longitud"|"masa"|"capacidad"|[…], dif: 1-5 } }
import { el, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, fmt, UNI, enBase, desdeBase, compuesto, magDe } from './expediente.js';

// referencias para tener las unidades «en el cuerpo»
const REF = {
  mm: 'el grosor de una uña', cm: 'el ancho de un dedo', m: 'un paso muy largo', km: 'diez minutos andando',
  mg: 'un grano de sal', g: 'un clip', kg: 'un litro de leche', t: 'un coche pequeño',
  ml: 'unas gotas', cl: 'un sorbo', l: 'una botella grande de agua', hl: 'media bañera',
};
// cosas del mundo con su medida de verdad
const COSAS = {
  longitud: [['Una hormiga mide', 4, 'mm'], ['Un lápiz nuevo mide', 19, 'cm'], ['El aula de 5.º mide de largo', 9, 'm'], ['De Madrid a Toledo hay', 70, 'km'], ['Un alumno de 5.º mide', 140, 'cm'], ['Una moneda de un euro tiene de grosor', 2, 'mm'], ['Una vuelta a la pista de atletismo son', 400, 'm'], ['Un folio mide de largo', 30, 'cm'], ['El Everest mide', 8849, 'm'], ['Un maratón tiene', 42, 'km'], ['La uña del dedo meñique mide de ancho', 9, 'mm'], ['Una piscina olímpica mide de largo', 50, 'm']],
  masa: [['Una sandía pesa', 5, 'kg'], ['Un clip pesa', 1, 'g'], ['Un elefante africano pesa', 6, 't'], ['Una pastilla de vitamina C lleva', 500, 'mg'], ['Una mochila cargada pesa', 4, 'kg'], ['Una manzana pesa', 200, 'g'], ['Un camión cargado pesa', 20, 't'], ['Una hoja de papel pesa', 5, 'g'], ['Un alumno de 5.º pesa', 35, 'kg'], ['Un grano de arroz pesa', 25, 'mg'], ['Una ballena azul pesa', 150, 't'], ['Una tableta de chocolate pesa', 100, 'g']],
  capacidad: [['Un vaso de agua tiene', 250, 'ml'], ['Una bañera llena tiene', 200, 'l'], ['Una lata de refresco tiene', 33, 'cl'], ['Una cucharadita de jarabe tiene', 5, 'ml'], ['Un cubo de fregar tiene', 10, 'l'], ['Una botella grande tiene', 2, 'l'], ['Un camión cisterna lleva', 300, 'hl'], ['Un tetrabrik de zumo pequeño tiene', 20, 'cl'], ['Una gota de agua tiene', 1, 'ml'], ['Una piscina hinchable tiene', 5, 'hl'], ['Una taza de desayuno tiene', 300, 'ml'], ['El depósito de un coche tiene', 50, 'l']],
};
const UNS = { longitud: ['mm', 'cm', 'm', 'km'], masa: ['mg', 'g', 'kg', 't'], capacidad: ['ml', 'cl', 'l', 'hl'] };
const FR = { 0.5: '½', 0.25: '¼', 0.75: '¾' };
// una medida (en la unidad base) escrita de una forma: simple, compuesta, fracción o decimal
function escribe(b, u, forma) {
  const v = desdeBase(b, u);
  if (forma === 'compuesto') return compuesto(b, u);
  if (forma === 'fraccion') { const e = Math.floor(v), r = +(v - e).toFixed(3); return FR[r] ? `${e ? e + ' ' : ''}${FR[r]} ${u}` : `${fmt(v)} ${u}`; }
  return `${fmt(v)} ${u}`;
}

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const mag = elige([].concat(g.mag ?? 'longitud'));
  const dif = g.dif ?? 1;
  d.mag = mag;
  const us = UNS[mag];
  if (d.modo === 'arregla') {
    const [txt, v, u] = elige(COSAS[mag]);
    const otras = us.filter((x) => x !== u);
    // la unidad equivocada: la vecina (más fácil de pillar si es muy absurda) o cualquiera
    d.cosa = { txt, v, u, mal: elige(otras) };
    d.opciones = us;
  } else if (d.modo === 'cambia') {
    const pares = { longitud: [['m', 'cm'], ['cm', 'mm'], ['km', 'm'], ['m', 'mm']], masa: [['kg', 'g'], ['g', 'mg'], ['t', 'kg']], capacidad: [['l', 'ml'], ['l', 'cl'], ['cl', 'ml']] }[mag];
    let [gran, peq] = elige(dif <= 1 ? pares.slice(0, 2) : pares);
    const f = UNI[mag].u[gran] / UNI[mag].u[peq];
    let b, desde, hacia, forma = 'simple';
    if (dif <= 1) { b = enBase(azar(2, 9), gran); desde = gran; hacia = peq; }
    else if (dif === 2) { [gran, peq] = elige(pares.filter(([a, c]) => ({ m: 'cm', km: 'm', kg: 'g', l: 'ml' })[a] === c)); b = enBase(azar(1, 5), gran) + enBase(azar(1, 9) * (UNI[mag].u[gran] / UNI[mag].u[peq] >= 1000 ? azar(1, 99) : 5), peq); if (b >= enBase(10, gran)) b = enBase(2, gran) + enBase(35, peq); desde = gran; hacia = peq; forma = 'compuesto'; }
    else if (dif === 3) { const fr = elige([0.5, 0.25, 0.75, 1.5, 2.5, 1.25]); b = enBase(fr, gran); desde = gran; hacia = peq; forma = elige(['fraccion', 'simple']); }
    else if (dif === 4) { b = enBase(azar(2, 9), gran); desde = peq; hacia = gran; }
    else { b = enBase(elige([1.5, 2.5, 3.5, 1.25, 0.75, 0.5]), gran); desde = peq; hacia = gran; }
    d.cambio = { b, desde, hacia, forma, sol: desdeBase(b, hacia), f };
  } else if (d.modo === 'intruso') {
    const [gran, peq] = elige({ longitud: [['m', 'cm'], ['km', 'm']], masa: [['kg', 'g'], ['t', 'kg']], capacidad: [['l', 'ml'], ['l', 'cl']] }[mag]);
    const v = elige(dif <= 2 ? [0.5, 0.25, 1.5, 2.5] : [0.75, 1.25, 2.5, 0.5, 1.5, 3.25]);
    const b = enBase(v, gran);
    const iguales = barajar([
      escribe(b, gran, 'fraccion'), `${fmt(v)} ${gran}`.replace('.', ','), `${fmt(desdeBase(b, peq))} ${peq}`, v >= 1 && v % 1 ? compuesto(b, gran) : null,
    ].filter((x, i, a) => x && a.indexOf(x) === i)).slice(0, 3);
    while (iguales.length < 3) iguales.push(`${fmt(desdeBase(b, peq))} ${peq}`);
    // el intruso: el error típico (un cero de menos o de más, o leer la coma como unidades sueltas)
    const fp = UNI[mag].u[gran] / UNI[mag].u[peq];
    const malas = [`${fmt(desdeBase(b, peq) / 10)} ${peq}`, `${fmt(desdeBase(b, peq) * 10)} ${peq}`];
    if (v % 1) { const e = Math.floor(v), dec = String(v).split('.')[1]; malas.push(`${e ? e + ' ' + gran + ' ' : ''}${Number(dec)} ${peq}`); }
    const intruso = elige(malas.filter((m) => !iguales.includes(m)));
    d.tarjetas = barajar([...iguales.map((t) => ({ t, ok: true })), { t: intruso, ok: false }]);
    d.valor = escribe(b, gran, 'fraccion'); d.peq = `${fmt(desdeBase(b, peq))} ${peq}`;
  } else if (d.modo === 'ordena') {
    const n = dif <= 2 ? 4 : 5;
    const [gran, peq] = { longitud: ['km', 'm'], masa: ['kg', 'g'], capacidad: ['l', 'ml'] }[mag];
    const vals = new Set();
    while (vals.size < n) vals.add(elige(dif <= 2 ? [250, 500, 1000, 1500, 2000, 3000, 750, 1100] : [250, 500, 750, 900, 1000, 1100, 1250, 1500, 2000, 2500, 3000, 4000, 400]));
    d.cosas = barajar([...vals].map((v) => {
      const b = enBase(v, peq);
      const formas = v % 1000 === 0 ? [`${v / 1000} ${gran}`, `${fmt(v)} ${peq}`] : v === 500 || v === 250 || v === 750 ? [escribe(b, gran, 'fraccion'), `${v} ${peq}`] : v > 1000 ? [compuesto(b, gran), `${fmt(v)} ${peq}`, `${fmt(v / 1000)} ${gran}`] : [`${v} ${peq}`];
      return { b, t: formas.length > 1 && Math.random() < 0.7 ? elige(formas.filter((f) => !f.endsWith(' ' + peq))) : elige(formas) };
    }));
    for (let k = 0; k < 9 && d.cosas.every((c, i, a) => !i || a[i - 1].b < c.b); k++) d.cosas = barajar(d.cosas);
    d.orden = elige(['sube', 'baja']);
  }
  return d;
}

export function ronda(d, ctx) {
  ({ arregla, cambia, intruso, ordena })[d.modo](d, ctx);
}

/* ------------------------------------------------------------ el titular con la unidad equivocada */
function arregla(d, ctx) {
  const c = d.cosa;
  ctx.reto('Este titular tiene **la unidad equivocada**. Cámbiala por la que tiene sentido.');
  ctx.pista('Piensa en algo que conozcas que mida, pese o quepa eso. Las referencias de cada unidad están en los botones.');
  let u = c.mal;
  const uni = el('span', { class: 'bg-uni-titular', text: u });
  const periodico = el('div', { class: 'bg-periodico' },
    el('div', { class: 'bg-cabecera' }, el('b', { text: 'El Diario del Cajón' }), el('small', { text: 'Edición de la mañana' })),
    el('h3', { class: 'bg-titular' }, `${c.txt} ${fmt(c.v)} `, uni));
  const botones = el('div', { class: 'bg-unidades', role: 'group', 'aria-label': 'Unidades' }, d.opciones.map((x) => el('button', { type: 'button', class: 'bg-chip-uni' + (x === u ? ' activa' : ''), 'data-u': x, onclick: (e) => {
    u = x; uni.textContent = x; suena('clic');
    botones.querySelectorAll('button').forEach((b) => b.classList.toggle('activa', b.dataset.u === x));
    if (!ctx.pizarra) gsap.fromTo(uni, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' });
  } }, el('b', { text: x }), el('small', { text: REF[x] }))));
  ctx.escenario.append(periodico, botones);
  let intentos = 0;
  ctx.boton('Publicar', () => {
    if (u === c.mal) return ctx.aviso(`Tal como está, ${c.txt.toLowerCase()} ${fmt(c.v)} ${c.mal}. ¿Te lo crees? Cambia la unidad.`, true);
    intentos++;
    if (u === c.u) { chispasEn(uni, 12, '#e8417a'); return ctx.fin(intentos === 1 ? 3 : 2, `**${fmt(c.v)} ${c.u}.** ${REF[c.u][0].toUpperCase() + REF[c.u].slice(1)} es 1 ${c.u}: ${c.txt.toLowerCase()} unas ${fmt(c.v)} veces eso. Con ${c.mal} era ${desdeBase(enBase(c.v, c.mal), c.u) > c.v ? 'muchísimo más' : 'muchísimo menos'}.`); }
    temblor(periodico, 6); suena('mal');
    const grande = UNI[d.mag].u[u] > UNI[d.mag].u[c.u];
    if (intentos >= 2) return ctx.fin(0, `Era **${fmt(c.v)} ${c.u}**. 1 ${c.u} es ${REF[c.u]}. Con ${u} sería ${grande ? 'demasiado' : 'muy poco'}: 1 ${u} es ${REF[u]}.`);
    ctx.aviso(`Con ${u} sería ${grande ? 'demasiado grande' : 'demasiado pequeño'}: 1 ${u} es ${REF[u]}. Prueba ${grande ? 'una unidad más pequeña' : 'una unidad más grande'}.`, true);
  });
  ctx.pistas([
    { texto: `Imagina ${fmt(c.v)} veces la referencia de cada unidad. ¿Cuál se parece a la realidad?` },
    { texto: `Con ${c.mal} sería ${UNI[d.mag].u[c.mal] > UNI[d.mag].u[c.u] ? 'enorme' : 'diminuto'}. Busca una unidad ${UNI[d.mag].u[c.mal] > UNI[d.mag].u[c.u] ? 'más pequeña' : 'más grande'}.` },
    { texto: `1 ${c.u} es ${REF[c.u]}.` },
  ]);
  window.__sol = c.u;
}

/* ------------------------------------------------------------ cambiar de unidad */
function cambia(d, ctx) {
  const c = d.cambio;
  const deTxt = escribe(c.b, c.desde, c.forma);
  const aMas = UNI[d.mag].u[c.hacia] < UNI[d.mag].u[c.desde];
  const fac = Math.max(UNI[d.mag].u[c.desde], UNI[d.mag].u[c.hacia]) / Math.min(UNI[d.mag].u[c.desde], UNI[d.mag].u[c.hacia]);
  const gran = aMas ? c.desde : c.hacia, peq = aMas ? c.hacia : c.desde;
  ctx.reto(`El diario lo quiere en **${c.hacia}**. ¿Cuánto es **${deTxt}**?`);
  ctx.pista(`Antes de calcular: al pasar a ${c.hacia}, ¿el número saldrá más grande o más pequeño?`);
  const tarjeta = el('div', { class: 'bg-cambio' }, el('span', { class: 'bg-medida', text: deTxt }), el('span', { class: 'bg-flecha', text: '→' }), el('span', { class: 'bg-medida destino', text: `? ${c.hacia}` }));
  ctx.escenario.append(tarjeta);
  let errores = 0;
  const pred = el('div', { class: 'bg-prediccion', role: 'group' },
    el('button', { type: 'button', class: 'tecla', 'data-v': 'mas', text: 'Más grande' }),
    el('button', { type: 'button', class: 'tecla', 'data-v': 'menos', text: 'Más pequeño' }));
  ctx.escenario.append(pred);
  pred.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || pred.dataset.hecho) return;
    const ok = (b.dataset.v === 'mas') === aMas;
    pred.dataset.hecho = '1'; b.classList.add(ok ? 'bien' : 'mal'); pred.querySelectorAll('button').forEach((x) => (x.disabled = true));
    if (!ok) { errores++; suena('mal'); }
    else suena('clic');
    ctx.aviso(aMas ? `${ok ? 'Eso es: ' : 'No: '}el ${peq} es más pequeño que el ${gran}, así que hacen falta **más** ${peq}. 1 ${gran} = ${fmt(fac)} ${peq}.` : `${ok ? 'Eso es: ' : 'No: '}el ${gran} es más grande, así que hacen falta **menos**. ${fmt(fac)} ${peq} = 1 ${gran}.`, !ok);
    paso2();
  });
  const paso2 = () => {
    const i = campo(c.hacia, 8, { coma: true });
    ctx.escenario.append(etiqueta(el('span', { text: `${deTxt} =` }), i, el('span', { text: c.hacia })));
    let int = 0;
    const ok = () => {
      const v = lee(i); if (v == null) return ctx.aviso('Escribe el número (con coma si hace falta).', true);
      int++;
      tarjeta.querySelector('.destino').textContent = `${fmt(v)} ${c.hacia}`;
      if (igual(v, c.sol)) { i.classList.add('bien'); i.readOnly = true; chispasEn(i, 12, '#e8417a'); return ctx.fin(Math.max(1, 3 - errores - (int - 1)), `**${deTxt} = ${fmt(c.sol)} ${c.hacia}.** ${aMas ? `Cada ${gran} son ${fmt(fac)} ${peq}` : `Cada ${fmt(fac)} ${peq} hacen 1 ${gran}`}${c.forma === 'fraccion' && c.sol % 1 === 0 && /[½¼¾]/.test(deTxt) ? ` y ${/¼/.test(deTxt) ? 'un cuarto' : /¾/.test(deTxt) ? 'tres cuartos' : 'la mitad'} de ${fmt(fac)} son ${fmt(desdeBase(enBase(+(desdeBase(c.b, c.desde) % 1).toFixed(3), c.desde), c.hacia))}` : ''}.`); }
      i.classList.add('mal'); temblor(i, 5); suena('mal');
      let msg = 'No es eso.';
      if ([10, 100, 1000].some((f) => igual(v * f, c.sol) || igual(v, c.sol * f))) msg = aMas ? `Te has equivocado de ceros: 1 ${gran} son **${fmt(fac)}** ${peq}.` : `Te has equivocado de ceros o de coma: ${fmt(fac)} ${peq} hacen 1 ${gran}.`;
      else if (aMas ? v < desdeBase(c.b, c.desde) : v > desdeBase(c.b, c.desde)) msg = `Habíamos dicho que salía un número ${aMas ? 'más grande' : 'más pequeño'}.`;
      else if (c.forma === 'compuesto') msg = `Por partes: los ${gran} pásalos a ${peq} y luego suma los ${peq} que ya había.`;
      if (int >= 2) { i.value = fmt(c.sol); i.classList.remove('mal'); i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, `Era **${fmt(c.sol)} ${c.hacia}**. 1 ${gran} = ${fmt(fac)} ${peq}: ${aMas ? `se multiplica por ${fmt(fac)}` : `se divide entre ${fmt(fac)}`}.`); }
      ctx.aviso(msg, true);
    };
    ctx.boton('Comprobar', ok); conIntro(i, ok);
  };
  ctx.pistas([
    { texto: `¿Qué es más pequeño, el ${peq} o el ${gran}? Si la unidad es más pequeña, caben más.` },
    { texto: `1 ${gran} = **${fmt(fac)} ${peq}**.` },
    { texto: aMas ? `Multiplica por ${fmt(fac)}${c.forma === 'compuesto' ? ' los ' + gran + ' y suma el resto' : ''}.` : `Divide entre ${fmt(fac)}: cuántas veces caben ${fmt(fac)} ${peq}.` },
  ]);
  window.__sol = c.sol;
}

/* ------------------------------------------------------------ el intruso */
function intruso(d, ctx) {
  ctx.reto('Tres tarjetas dicen **la misma medida** con otras palabras. Una es un intruso. ¿Cuál?');
  ctx.pista('Pásalas todas a la misma unidad en la cabeza y compara.');
  let int = 0, hecho = false;
  const caja = el('div', { class: 'bg-tarjetas' }, d.tarjetas.map((t, k) => el('button', { type: 'button', class: 'bg-tarjeta', style: { '--r': ((k % 2 ? 1 : -1) * (1 + k)) + 'deg' }, text: t.t, onclick: (e) => {
    if (hecho) return;
    const b = e.currentTarget; int++;
    if (!t.ok) { hecho = true; b.classList.add('bien'); chispasEn(b, 12, '#e8417a'); caja.querySelectorAll('.bg-tarjeta').forEach((x) => x !== b && x.classList.add('iguales')); return ctx.fin(int === 1 ? 3 : int === 2 ? 1 : 0, `**${t.t}** es el intruso. Las otras son ${d.valor}, es decir, **${d.peq}**.`); }
    b.classList.add('mal'); b.disabled = true; temblor(b, 5); suena('mal');
    ctx.aviso(`${t.t} es lo mismo que ${d.peq}. No es el intruso.`, true);
  } })));
  ctx.escenario.append(caja);
  ctx.pistas([
    { texto: 'Pasa cada tarjeta a la unidad pequeña.' },
    { texto: '½ es la mitad, ¼ es la cuarta parte y ¾ son tres cuartas partes. Y 0,5 es lo mismo que ½.' },
    { texto: `Todas menos una son **${d.peq}**.` },
  ]);
  window.__sol = d.tarjetas.findIndex((t) => !t.ok);
}

/* ------------------------------------------------------------ ordenar con unidades mezcladas */
function ordena(d, ctx) {
  const sube = d.orden === 'sube';
  ctx.reto(`Ordénalas de **${sube ? 'menor a mayor' : 'mayor a menor'}**. Toca las tarjetas en orden.`);
  ctx.pista('Ojo: no todas están en la misma unidad.');
  const bien = [...d.cosas].sort((a, b) => (sube ? a.b - b.b : b.b - a.b));
  const fila = el('div', { class: 'bg-fila-orden' }, bien.map(() => el('span', { class: 'bg-hueco' })));
  let puestas = [];
  const caja = el('div', { class: 'bg-tarjetas' }, d.cosas.map((c, k) => el('button', { type: 'button', class: 'bg-tarjeta', style: { '--r': ((k % 2 ? 1 : -1) * (1 + k)) + 'deg' }, text: c.t, onclick: (e) => {
    const b = e.currentTarget; if (b.disabled) return;
    const hueco = fila.children[puestas.length];
    hueco.textContent = c.t; hueco.classList.add('lleno'); b.disabled = true; b.classList.add('usada'); puestas.push(c); suena('pon');
    if (puestas.length === bien.length) corrige();
  } })));
  ctx.escenario.append(el('div', { class: 'bg-orden' }, el('small', { text: sube ? 'menor' : 'mayor' }), fila, el('small', { text: sube ? 'mayor' : 'menor' })), caja);
  ctx.boton('Empezar de nuevo', () => { puestas = []; [...fila.children].forEach((h) => { h.textContent = ''; h.className = 'bg-hueco'; }); caja.querySelectorAll('.bg-tarjeta').forEach((b) => { b.disabled = false; b.classList.remove('usada'); }); suena('quita'); }, true);
  const [gran, peq] = { longitud: ['km', 'm'], masa: ['kg', 'g'], capacidad: ['l', 'ml'] }[d.mag];
  const corrige = () => {
    const mal = puestas.map((c, k) => c !== bien[k] && c.b !== bien[k].b);
    [...fila.children].forEach((h, k) => h.classList.add(mal[k] ? 'mal' : 'bien'));
    const n = mal.filter(Boolean).length;
    const lista = bien.map((c) => `${c.t} (${fmt(desdeBase(c.b, peq))} ${peq})`).join(sube ? ' < ' : ' > ');
    ctx.fin(n === 0 ? 3 : n <= 2 ? 1 : 0, n === 0 ? `**Bien ordenadas.** Todo en ${peq}: ${lista}.` : `El orden era: ${lista}. Pásalas todas a **${peq}** antes de comparar.`);
  };
  ctx.pistas([
    { texto: `Pásalas todas a ${peq}.` },
    { texto: `1 ${gran} = 1 000 ${peq}; ½ ${gran} = 500 ${peq}; ¼ ${gran} = 250 ${peq}.` },
    { texto: `La ${sube ? 'más pequeña' : 'más grande'} es **${bien[0].t}**.` },
  ]);
  window.__sol = bien.map((c) => c.t);
}
