// Motor «balanza» (La Brigada Antitrolas): la balanza de dos platos del mercado y la báscula de la frutería.
//   equilibra → la etiqueta dice cuánto pesa (1 kg 350 g, ¾ kg, 1,25 kg…). Pon pesas para que la balanza se quede quieta.
//               La balanza está frenada: se suelta para comprobar (predecir antes de ver).
//   misterio  → no sabemos lo que pesa, pero la balanza está en equilibrio. Hay pesas en un plato… o en los dos.
//   trucada   → la báscula de la frutería marca de más. Con una pesa de prueba se descubre cuánto, y luego se calcula.
// Nivel: { modo, generar: { dif: 1-5 } }
import { el, svg, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, fmt, compuesto, enBase, icono, T } from './expediente.js';

const CAJA = [1000, 1000, 500, 200, 200, 100, 50, 20, 20, 10, 5, 2, 2, 1];
const txtPesa = (g) => (g >= 1000 ? `${g / 1000} kg` : `${g} g`);
const COSAS = [['sandia', 'la sandía'], ['saco', 'el saco de patatas'], ['harina', 'el paquete de harina'], ['azucar', 'el paquete de azúcar'], ['caja', 'la caja de fresas'], ['mantequilla', 'la mantequilla'], ['botella', 'la botella de aceite']];
const ESCRIBE = {
  g: (g) => `${fmt(g)} g`,
  kgg: (g) => compuesto(enBase(g, 'g'), 'kg'),
  dec: (g) => `${fmt(g / 1000)} kg`,
  fr: (g) => ({ 250: '¼ kg', 500: '½ kg', 750: '¾ kg', 1250: '1 ¼ kg', 1500: '1 ½ kg', 2500: '2 ½ kg' })[g] ?? `${fmt(g / 1000)} kg`,
};
// mejor reparto con la caja de pesas (para la pista y la corrección)
function reparto(g) {
  const out = []; let r = g;
  for (const p of CAJA) if (p <= r) { out.push(p); r -= p; }
  return r ? null : out;
}

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const dif = g.dif ?? 1;
  const [ico, nombre] = elige(COSAS);
  d.cosa = { ico, nombre };
  if (d.modo === 'equilibra') {
    let m, forma;
    for (let k = 0; k < 50; k++) {
      if (dif <= 1) { m = elige([300, 500, 700, 800, 1200, 1500, 600]); forma = 'g'; }
      else if (dif === 2) { m = azar(1, 2) * 1000 + azar(1, 9) * 50; forma = 'kgg'; }
      else if (dif === 3) { m = elige([250, 500, 750, 1250, 1500, 2500]); forma = 'fr'; }
      else if (dif === 4) { m = azar(1, 2) * 1000 + azar(1, 19) * 25; forma = elige(['kgg', 'dec']); }
      else { m = azar(1, 2) * 1000 + azar(1, 99) * 5 + elige([0, 2, 3, 7]); forma = elige(['kgg', 'dec']); }
      if (reparto(m)) break;
    }
    d.masa = m; d.forma = forma; d.etiqueta = ESCRIBE[forma](m);
  } else if (d.modo === 'misterio') {
    let izq = [], der = [], m;
    for (let k = 0; k < 80; k++) {
      m = dif <= 2 ? azar(3, 30) * 50 : azar(20, 280) * 10 + (dif >= 5 ? azar(0, 9) : 0);
      izq = dif >= 3 ? barajar([500, 200, 100, 50, 20]).slice(0, dif >= 4 ? 2 : 1) : [];
      const total = m + izq.reduce((a, b) => a + b, 0);
      const r = reparto(total);
      if (!r) continue;
      if (izq.some((p) => r.includes(p))) continue; // que no se puedan «tachar» sin pensar
      der = r; if (der.length > 7) continue;
      break;
    }
    d.masa = m; d.izq = izq; d.der = der;
    d.unidad = dif >= 4 && m % 10 === 0 && Math.random() < 0.5 ? 'kg' : 'g';
  } else if (d.modo === 'trucada') {
    const tipo = dif <= 3 ? 'plato' : 'kilo';
    if (tipo === 'plato') { d.extra = elige([50, 100, 150, 200, 250]); d.prueba = elige([500, 1000]); d.marca = azar(4, 25) * 100 + (dif >= 3 ? elige([0, 50]) : 0); d.real = d.marca - d.extra; }
    else { d.porKilo = elige([50, 100, 200]); d.prueba = 1000; d.kilos = azar(2, 6); d.marca = d.kilos * (1000 + d.porKilo); }
    d.tipo = tipo;
  }
  return d;
}

/* ---------- el dibujo de la balanza ---------- */
function dibujaBalanza() {
  const W = 620, H = 330;
  const s = svg(`0 0 ${W} ${H}`, `
    <path d="M250 312 h120 l-20 -24 h-80z" fill="#9b6b43" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="300" y="110" width="20" height="180" fill="#c9cfdd" stroke="${T}" stroke-width="4"/>
    <g class="bg-brazo">
      <rect x="90" y="96" width="440" height="16" rx="8" fill="#ffc531" stroke="${T}" stroke-width="4"/>
      <circle cx="310" cy="104" r="13" fill="#e8417a" stroke="${T}" stroke-width="4"/>
      <path d="M310 92 v-30" stroke="${T}" stroke-width="5"/><path d="M302 66 l8 -14 l8 14z" fill="${T}"/>
      <g class="bg-plato izq" transform="translate(110 104)"><path d="M0 0 L-50 110 M0 0 L50 110" stroke="${T}" stroke-width="3"/><path d="M-70 110 q70 36 140 0z" fill="#c9cfdd" stroke="${T}" stroke-width="4" stroke-linejoin="round"/></g>
      <g class="bg-plato der" transform="translate(510 104)"><path d="M0 0 L-50 110 M0 0 L50 110" stroke="${T}" stroke-width="3"/><path d="M-70 110 q70 36 140 0z" fill="#c9cfdd" stroke="${T}" stroke-width="4" stroke-linejoin="round"/></g>
    </g>
    <g class="bg-freno"><rect x="282" y="150" width="56" height="26" rx="6" fill="#d7263d" stroke="${T}" stroke-width="3"/><text x="310" y="169" text-anchor="middle" font-family="Rotulo,sans-serif" font-weight="900" font-size="14" fill="#fff">FRENO</text></g>
    <path class="bg-aguja" d="M310 290 v-40" stroke="${T}" stroke-width="0"/>`, { class: 'bg-balanza-svg', width: W, height: H });
  return s;
}
// nodo HTML encima de cada plato, para poner las pesas y el objeto (se mueve con el brazo)
function montaBalanza(escenario) {
  const caja = el('div', { class: 'bg-balanza' });
  const s = dibujaBalanza();
  const platoI = el('div', { class: 'bg-carga izq' }), platoD = el('div', { class: 'bg-carga der' });
  caja.append(s, platoI, platoD);
  escenario.append(caja);
  const brazo = s.querySelector('.bg-brazo');
  const planos = [...s.querySelectorAll('.bg-plato')];
  // inclinación: el brazo gira; los platos cuelgan siempre rectos
  const inclina = (grados, rapido = false) => {
    const dur = rapido ? 0 : 0.9;
    gsap.to(brazo, { rotation: grados, svgOrigin: '310 104', duration: dur, ease: 'elastic.out(1,0.45)' });
    const r = (grados * Math.PI) / 180, dy = Math.sin(r) * 200, dx = (1 - Math.cos(r)) * 200;
    planos.forEach((p, k) => gsap.to(p, { rotation: -grados, svgOrigin: k ? '510 104' : '110 104', duration: dur, ease: 'elastic.out(1,0.45)' }));
    gsap.to(platoI, { y: -dy, x: dx, duration: dur, ease: 'elastic.out(1,0.45)' });
    gsap.to(platoD, { y: dy, x: -dx, duration: dur, ease: 'elastic.out(1,0.45)' });
  };
  const suelta = (izq, der) => {
    s.querySelector('.bg-freno').style.opacity = '0';
    const dif = der - izq;
    const g = dif === 0 ? 0 : Math.sign(dif) * Math.min(14, 3 + Math.abs(dif) / 60);
    inclina(g); suena(dif === 0 ? 'bien' : 'pon');
  };
  const frena = () => { s.querySelector('.bg-freno').style.opacity = '1'; inclina(0); };
  return { caja, platoI, platoD, suelta, frena, inclina };
}
const pesaNodo = (g, extra = {}) => el('button', { type: 'button', class: 'bg-pesa' + (g >= 1000 ? ' kilo' : g >= 100 ? ' grande' : g >= 10 ? ' media' : ' chica'), 'data-g': g, 'aria-label': txtPesa(g), ...extra }, el('span', { text: txtPesa(g) }));

export function ronda(d, ctx) {
  ({ equilibra, misterio, trucada })[d.modo](d, ctx);
}

/* ------------------------------------------------------------ equilibrar con la caja de pesas */
function equilibra(d, ctx) {
  ctx.reto(`La etiqueta dice **${d.etiqueta}**. Pon pesas en el otro plato para que la balanza quede **en equilibrio**.`);
  ctx.pista('Toca una pesa de la caja para ponerla; tócala en el plato para quitarla. Cuando lo tengas, quita el freno.');
  const b = montaBalanza(ctx.escenario);
  b.platoI.append(el('div', { class: 'bg-objeto' }, icono(d.cosa.ico, 70), el('span', { class: 'bg-etiq', text: d.etiqueta })));
  const puestas = [];
  const caja = el('div', { class: 'bg-caja-pesas', role: 'group', 'aria-label': 'Caja de pesas' });
  const pinta = () => {
    caja.replaceChildren(...CAJA.map((g, k) => puestas.includes(k) ? el('span', { class: 'bg-pesa hueco' }) : pesaNodo(g, { onclick: () => { puestas.push(k); suena('coge'); pinta(); } })));
    b.platoD.replaceChildren(...puestas.map((k) => pesaNodo(CAJA[k], { onclick: () => { puestas.splice(puestas.indexOf(k), 1); suena('quita'); pinta(); } })));
    if (!b.caja.classList.contains('frenada')) { b.frena(); b.caja.classList.add('frenada'); }
  };
  b.caja.classList.add('frenada');
  pinta();
  ctx.escenario.append(el('div', { class: 'bg-caja-titulo' }, el('b', { text: 'Caja de pesas' })), caja);
  let sueltas = 0, hecho = false;
  ctx.boton('Quitar el freno', async () => {
    if (hecho) return;
    if (!puestas.length) return ctx.aviso('El plato está vacío. Pon alguna pesa.', true);
    sueltas++;
    const suma = puestas.reduce((a, k) => a + CAJA[k], 0);
    b.caja.classList.remove('frenada');
    b.suelta(d.masa, suma);
    await espera(900);
    const sol = reparto(d.masa).map(txtPesa).join(' + ');
    if (suma === d.masa) { hecho = true; chispasEn(b.platoD, 14, '#ffc531'); return ctx.fin(sueltas === 1 ? 3 : sueltas === 2 ? 2 : 1, `**En equilibrio.** ${d.forma === "g" ? "" : `${d.etiqueta} son ${fmt(d.masa)} g, y `}tus pesas suman ${puestas.map((k) => CAJA[k]).sort((a, c) => c - a).map(txtPesa).join(' + ')} = ${fmt(suma)} g.`); }
    if (sueltas >= 3) { hecho = true; return ctx.fin(0, `${d.etiqueta} son **${fmt(d.masa)} g**. Por ejemplo: ${sol}. Tus pesas sumaban ${fmt(suma)} g.`); }
    ctx.aviso(suma > d.masa ? 'Baja tu plato: te has pasado. Quita algo y vuelve a frenar.' : 'Sube tu plato: te falta peso. Añade algo y vuelve a probar.', true);
  });
  const fr = d.forma === 'fr';
  ctx.pistas([
    { texto: fr ? '½ kg es la mitad de 1 000 g; ¼ kg, la cuarta parte; ¾ kg, tres cuartas partes.' : d.forma === 'dec' ? `${d.etiqueta}: la cifra de después de la coma son las centenas de gramo. Pásalo a gramos.` : 'Pásalo todo a gramos: 1 kg = 1 000 g.' },
    { texto: `Son **${fmt(d.masa)} g**. Empieza por las pesas grandes.` },
    { texto: `Por ejemplo, empieza con ${reparto(d.masa).slice(0, 2).map(txtPesa).join(' y ')}.` },
  ]);
  window.__sol = d.masa;
}

/* ------------------------------------------------------------ la balanza ya está equilibrada: ¿cuánto pesa? */
function misterio(d, ctx) {
  const u = d.unidad;
  ctx.reto(`La balanza está **en equilibrio**. ¿Cuánto pesa ${d.cosa.nombre}? Dalo en **${u}**.`);
  ctx.pista(d.izq.length ? 'Ojo: en el plato del objeto también hay pesas.' : 'Lo que hay en un plato pesa lo mismo que lo del otro.');
  const b = montaBalanza(ctx.escenario);
  b.suelta(0, 0);
  b.platoI.append(el('div', { class: 'bg-objeto' }, icono(d.cosa.ico, 70), el('span', { class: 'bg-etiq misterio', text: '?' })), ...d.izq.map((g) => pesaNodo(g, { disabled: true })));
  b.platoD.append(...d.der.map((g) => pesaNodo(g, { disabled: true })));
  const i = campo('Peso', 7, { coma: true });
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, etiqueta(el('span', { text: 'Pesa' }), i, el('span', { text: u }))));
  const derT = d.der.reduce((a, c) => a + c, 0), izqT = d.izq.reduce((a, c) => a + c, 0);
  const sol = u === 'kg' ? d.masa / 1000 : d.masa;
  let int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe cuánto pesa.', true);
    int++;
    const cuenta = d.izq.length ? `En un plato hay ${fmt(derT)} g; en el otro, el objeto y ${fmt(izqT)} g de pesas. Objeto = ${fmt(derT)} − ${fmt(izqT)} = **${fmt(d.masa)} g**` : `Las pesas suman ${d.der.map(txtPesa).join(' + ')} = **${fmt(d.masa)} g**`;
    if (igual(v, sol)) { i.classList.add('bien'); i.readOnly = true; b.platoI.querySelector('.misterio').textContent = `${fmt(sol)} ${u}`; return ctx.fin(int === 1 ? 3 : 2, `${cuenta}${u === 'kg' ? `, que son ${fmt(sol)} kg` : ''}.`); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = fmt(sol); i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, `${cuenta}${u === 'kg' ? `, que son ${fmt(sol)} kg` : ''}.`); }
    if (d.izq.length && igual(v, u === 'kg' ? derT / 1000 : derT)) return ctx.aviso('Eso pesan las pesas de un plato. Pero el objeto no está solo en el suyo.', true);
    if (d.izq.length && igual(v, u === 'kg' ? (derT + izqT) / 1000 : derT + izqT)) return ctx.aviso('Las pesas que acompañan al objeto no se suman: hay que quitarlas.', true);
    if ([10, 100, 1000].some((f) => igual(v * f, sol) || igual(v, sol * f))) return ctx.aviso(`Revisa la unidad: lo quiero en ${u}. 1 kg = 1 000 g.`, true);
    ctx.aviso('Suma con cuidado las pesas de cada plato.', true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: d.izq.length ? 'Si quitas lo mismo de los dos platos, la balanza sigue en equilibrio.' : 'Suma todas las pesas del plato.' },
    { texto: d.izq.length ? `Las pesas del otro plato suman ${fmt(derT)} g. Al objeto le acompañan ${fmt(izqT)} g.` : `Empieza por las grandes: ${d.der.slice(0, 2).map(txtPesa).join(' + ')}…` },
    { texto: u === 'kg' ? `En gramos son ${fmt(d.masa)}. Pásalo a kilos.` : d.izq.length ? `Resta: ${fmt(derT)} − ${fmt(izqT)}.` : `En total, ${fmt(d.masa)} g… ¿o no? Compruébalo.` },
  ]);
  window.__sol = sol;
}

/* ------------------------------------------------------------ la báscula trucada */
function trucada(d, ctx) {
  const prueba = txtPesa(d.prueba);
  const lectura = d.tipo === 'plato' ? d.prueba + d.extra : d.prueba + d.porKilo;
  ctx.reto(`Una denuncia: la báscula de la frutería **marca de más**. Ponemos una pesa de prueba de **${prueba}**.`);
  const pantalla = el('div', { class: 'bg-lcd', text: '0 g' });
  const bascula = el('div', { class: 'bg-bascula' }, el('div', { class: 'bg-bandeja' }, el('div', { class: 'bg-sobre' })), el('div', { class: 'bg-cuerpo-bas' }, pantalla, el('small', { text: 'FRUTAS PACO' })));
  ctx.escenario.append(bascula);
  const sobre = bascula.querySelector('.bg-sobre');
  sobre.append(pesaNodo(d.prueba, { disabled: true }));
  const cuenta = (hasta) => { const o = { v: 0 }; gsap.to(o, { v: hasta, duration: ctx.pizarra ? 0 : 1, ease: 'power2.out', onUpdate: () => (pantalla.textContent = `${fmt(Math.round(o.v))} g`) }); };
  cuenta(lectura);
  let preg, sol, unidad = 'g', explica;
  if (d.tipo === 'plato') {
    preg = `Ahora pesan unas cerezas y la báscula marca **${compuesto(enBase(d.marca, 'g'), 'kg')}**. ¿Cuánto pesan de verdad?`;
    sol = d.real; explica = `La báscula suma **${d.extra} g** a todo (con ${prueba} marca ${fmt(lectura)} g). Cerezas: ${fmt(d.marca)} − ${d.extra} = **${fmt(d.real)} g**.`;
  } else {
    preg = `Esta báscula se pasa lo mismo **por cada kilo**. Si te llevas **${d.kilos} kg** de naranjas de verdad, ¿cuánto marcará?`;
    sol = d.marca; explica = `Por cada kilo marca ${d.porKilo} g de más (con 1 kg marca ${fmt(lectura)} g). Con ${d.kilos} kg: ${d.kilos} × ${fmt(1000 + d.porKilo)} = **${fmt(d.marca)} g**. Pagas ${fmt(d.kilos * d.porKilo)} g que no te llevas.`;
  }
  const p = el('p', { class: 'bg-compara' }); p.append(...[preg].map((t) => t.split(/\*\*(.+?)\*\*/g).map((x, k) => (k % 2 ? el('b', { text: x }) : x))).flat());
  const i = campo('Gramos', 7);
  ctx.escenario.append(el('div', { class: 'bg-pasos' }, p, etiqueta(el('span', { text: d.tipo === 'plato' ? 'Pesan' : 'Marcará' }), i, el('span', { text: unidad }))));
  ctx.pista('Primero mira cuánto se pasa con la pesa de prueba.');
  let int = 0;
  const ok = () => {
    const v = lee(i); if (v == null) return ctx.aviso('Escribe los gramos.', true);
    int++;
    if (igual(v, sol)) { i.classList.add('bien'); i.readOnly = true; return ctx.fin(int === 1 ? 3 : 2, explica); }
    i.classList.add('mal'); temblor(i, 5); suena('mal');
    if (int >= 2) { i.value = fmt(sol); i.classList.add('dado'); i.readOnly = true; return ctx.fin(0, explica); }
    if (d.tipo === 'plato' && igual(v, d.marca + d.extra)) return ctx.aviso('La báscula marca de más: hay que quitar, no sumar.', true);
    if (d.tipo === 'kilo' && igual(v, d.kilos * 1000 + d.porKilo)) return ctx.aviso(`No se pasa ${d.porKilo} g en total: se pasa ${d.porKilo} g **cada** kilo.`.replace(/\*\*/g, ''), true);
    ctx.aviso(d.tipo === 'plato' ? `Con ${prueba} marca ${fmt(lectura)} g. ¿Cuánto se pasa?` : `Cada kilo marca ${fmt(lectura)} g. ¿Y ${d.kilos} kilos?`, true);
  };
  ctx.boton('Comprobar', ok); conIntro(i, ok);
  ctx.pistas([
    { texto: `La pesa pesa ${fmt(d.prueba)} g y la báscula marca ${fmt(lectura)} g.`, ver: () => bote(pantalla, 8) },
    { texto: d.tipo === 'plato' ? `Se pasa ${fmt(lectura - d.prueba)} g. Siempre lo mismo.` : `Cada kilo, ${d.porKilo} g de más.` },
    { texto: d.tipo === 'plato' ? `Resta: ${fmt(d.marca)} − ${d.extra}.` : `${d.kilos} × ${fmt(1000 + d.porKilo)}.` },
  ]);
  window.__sol = sol;
}
