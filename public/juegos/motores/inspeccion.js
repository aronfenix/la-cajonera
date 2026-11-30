// Motor «inspeccion» (La Brigada Antitrolas): un anuncio dice cuánto mide, pesa o cabe algo.
// La brigada tiene las pruebas (las piezas con su medida) y tiene que calcular el total y sellar VERDAD o TROLA.
//   Sumas y multiplicaciones en contexto de medida, con cambios de unidad (cm y m, g y kg, ml y l…).
// Nivel: { modo: "inspecciona", diferencia: bool, generar: { mag: "longitud"|"masa"|"capacidad"|[…], dif: 1-5, casos: [claves] } }
import { el, azar, elige, barajar, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { espera, chispasEn, temblor, bote } from './efectos.js';
import { campo, lee, igual, conIntro, etiqueta, tampones, estampa, ficha, icono, fmt, enBase, desdeBase, compuesto, conUni, magDe } from './expediente.js';

const B = (v, u) => enBase(v, u);
// Cada caso: (verdad, dif) → { marca, anuncio, pregunta, partes: [{ico, n, v, u, nombre}], afirma: {op, b, txt}, uni }
// op: '=' exacto · '>=' al menos · '<=' como mucho (caben, carga máxima…)
const CASOS = {
  // ---------------- longitud
  bocadillo: (ok, dif) => {
    const largo = dif >= 3 ? elige([150, 200]) : 100;
    const a = ok ? elige(largo === 100 ? [10, 20, 25] : [25, 50, 30, 15].filter((x) => largo % x === 0)) : elige([12, 15, 16, 18, 22, 35].filter((x) => largo % x));
    const n = ok ? largo / a : Math.floor(largo / a);
    return { marca: 'Bocatas Lola', anuncio: `BOCADILLO DE ${fmt(largo / 100)} METRO${largo > 100 ? 'S' : ''}`, afirma: { op: '=', b: B(largo, 'cm'), txt: `${fmt(largo / 100)} m` }, pregunta: '¿Cuánto mide el bocadillo entero?', partes: [{ ico: 'pan', n, v: a, u: 'cm', nombre: 'panes' }], uni: 'cm' };
  },
  tren: (ok, dif) => {
    const loco = elige([18, 20, 22]), vag = elige([12, 14, 16]);
    let n = azar(4, 7); const total = loco + n * vag;
    const claim = ok ? total : Math.round(total / 10) * 10 === total ? total + 10 : Math.round(total / 10) * 10;
    const m = Math.floor(claim / 100), cm = claim % 100;
    return { marca: 'Juguetes Trenecín', anuncio: `TREN GIGANTE: ¡${m ? m + ' m ' : ''}${cm ? cm + ' cm' : ''} DE VÍA LLENA!`, afirma: { op: '=', b: B(claim, 'cm'), txt: `${m ? m + ' m ' : ''}${cm ? cm + ' cm' : ''}`.trim() }, pregunta: '¿Cuánto mide el tren con la locomotora?', partes: [{ ico: 'locomotora', n: 1, v: loco, u: 'cm', nombre: 'locomotora' }, { ico: 'vagon', n, v: vag, u: 'cm', nombre: 'vagones' }], uni: 'cm' };
  },
  hormigas: (ok, dif) => {
    const a = elige([4, 5, 6]), cm = elige([3, 4, 5, 6, 8, 9].filter((c) => ok ? (c * 10) % a === 0 : (c * 10) % a)) || 6;
    const n = ok ? (cm * 10) / a : Math.floor((cm * 10) / a) + elige([-1, 1]);
    return { marca: 'Revista Bichos Raros', anuncio: `UNA FILA DE ${n} HORMIGAS MIDE ${cm} CM`, afirma: { op: '=', b: B(cm, 'cm'), txt: `${cm} cm` }, pregunta: '¿Cuánto mide la fila de hormigas?', partes: [{ ico: 'hormiga', n, v: a, u: 'mm', nombre: 'hormigas' }], uni: 'mm', nota: 'Una hormiga mide como el grosor de unas pocas uñas.' };
  },
  clips: (ok, dif) => {
    const a = elige([3, 4, 5]);
    // «más de un metro»: verdad si la cadena llega
    const nn = ok ? Math.ceil(100 / a) + azar(0, 3) : Math.floor(100 / a) - azar(1, 4);
    return { marca: 'Récords del recreo', anuncio: `NUESTRA CADENA DE CLIPS MIDE MÁS DE 1 METRO`, afirma: { op: '>', b: B(100, 'cm'), txt: '1 m' }, pregunta: '¿Cuánto mide la cadena de clips?', partes: [{ ico: 'clip', n: nn, v: a, u: 'cm', nombre: 'clips' }], uni: 'cm' };
  },
  carrera: (ok, dif) => {
    const vuelta = elige([200, 250, 400, 500]), km = elige([2, 3, 4, 5, 6].filter((k) => (k * 1000) % vuelta === 0));
    const n = ok ? (km * 1000) / vuelta : (km * 1000) / vuelta - elige([1, 2]);
    return { marca: 'Club Corre que te pillo', anuncio: `CARRERA SOLIDARIA DE ${km} KM: ${n} VUELTAS A LA PISTA`, afirma: { op: '=', b: B(km, 'km'), txt: `${km} km` }, pregunta: '¿Cuánto se corre en total?', partes: [{ ico: 'pista', n, v: vuelta, u: 'm', nombre: 'vueltas' }], uni: 'm' };
  },
  trenReal: (ok, dif) => {
    const vag = elige([20, 25, 30]), loco = elige([15, 18, 20]), n = azar(8, 18);
    const total = loco * 2 + n * vag;
    const claim = ok ? (total <= 500 ? 500 : 1000) : total > 500 ? 500 : Math.max(250, Math.floor(total / 100) * 100);
    const op = '<=';
    const real = total <= claim;
    if (real !== ok) return null;
    return { marca: 'Estación de Villarriba', anuncio: `EL ANDÉN MIDE ${claim === 1000 ? '1 KM' : claim === 500 ? 'MEDIO KILÓMETRO' : claim + ' M'}: EL TREN CABE ENTERO`, afirma: { op, b: B(claim, 'm'), txt: claim === 500 ? 'medio kilómetro (500 m)' : conUni(B(claim, 'm'), 'm') }, pregunta: '¿Cuánto mide el tren?', partes: [{ ico: 'locomotora', n: 2, v: loco, u: 'm', nombre: 'locomotoras' }, { ico: 'vagon', n, v: vag, u: 'm', nombre: 'vagones' }], uni: 'm' };
  },
  bufanda: (ok, dif) => {
    const trozos = Array.from({ length: azar(3, 4) }, () => azar(55, 140));
    const total = trozos.reduce((a, b) => a + b, 0);
    const m = Math.round(total / 100);
    const claim = ok ? total : m * 100 === total ? total + 20 : m * 100;
    return { marca: 'Abuelas Tejedoras', anuncio: `LA BUFANDA MÁS LARGA DEL BARRIO: ${compuesto(B(claim, 'cm'), 'm').toUpperCase()}`, afirma: { op: '=', b: B(claim, 'cm'), txt: compuesto(B(claim, 'cm'), 'm') }, pregunta: '¿Cuánto mide la bufanda cosiendo los trozos?', partes: trozos.map((t) => ({ ico: 'bufanda', n: 1, v: t, u: 'cm', nombre: 'trozo', mostrar: compuesto(B(t, 'cm'), 'm') })), uni: 'cm' };
  },
  camino: (ok, dif) => {
    const t = [azar(4, 9) * 100 + azar(1, 9) * 5, azar(1, 6) * 100 + azar(1, 9) * 4, azar(2, 7) * 100 + azar(10, 60)];
    const total = t.reduce((a, b) => a + b, 0);
    const claim = ok ? Math.ceil(total / 500) * 500 : Math.floor(total / 500) * 500;
    if (claim === total || claim <= 0) return null;
    return { marca: 'Inmobiliaria Cercanías', anuncio: `PISOS A MENOS DE ${claim >= 1000 ? fmt(claim / 1000) + ' KM' : claim + ' M'} DEL COLE`, afirma: { op: '<', b: B(claim, 'm'), txt: claim >= 1000 ? `${fmt(claim / 1000)} km` : `${claim} m` }, pregunta: '¿Cuánto mide el camino del piso al cole?', partes: t.map((x, k) => ({ ico: 'tramo', n: 1, v: x, u: 'm', nombre: ['calle', 'parque', 'avenida'][k], mostrar: x >= 1000 ? compuesto(B(x, 'm'), 'km') : `${x} m` })), uni: 'm' };
  },
  estanteria: (ok, dif) => {
    const g = elige([3, 4, 5, 6]), balda = elige([50, 60, 80, 100]);
    const caben = Math.floor(balda / g);
    const n = ok ? caben - azar(0, 2) : caben + azar(1, 3);
    return { marca: 'Muebles Montatelo', anuncio: `EN ESTA BALDA DE ${balda >= 100 ? '1 M' : balda + ' CM'} CABEN ${n} LIBROS`, afirma: { op: '<=', b: B(balda, 'cm'), txt: balda >= 100 ? '1 m (100 cm)' : `${balda} cm` }, pregunta: `¿Cuánto ocupan los ${n} libros juntos?`, partes: [{ ico: 'libro', n, v: g, u: 'cm', nombre: 'libros de grosor' }], uni: 'cm' };
  },
  // ---------------- masa
  chuches: (ok, dif) => {
    const a = elige([4, 5, 8, 10, 20, 25]), meta = elige([250, 500, 1000]);
    const n = ok ? meta / a : meta / a - elige([2, 3, 5]);
    if (n % 1) return null;
    return { marca: 'Chuches Pepa', anuncio: `BOLSA DE ${meta === 500 ? 'MEDIO KILO' : meta === 250 ? 'UN CUARTO DE KILO' : 'UN KILO'}`, afirma: { op: '=', b: B(meta, 'g'), txt: meta === 1000 ? '1 kg' : meta === 500 ? '½ kg' : '¼ kg' }, pregunta: '¿Cuánto pesan las chuches de la bolsa?', partes: [{ ico: 'chuche', n, v: a, u: 'g', nombre: 'chuches' }], uni: 'g', nota: 'La bolsa vacía no cuenta: pesa casi nada.' };
  },
  mochila: (ok, dif) => {
    const libro = elige([350, 400, 450, 500, 600]), nl = azar(3, 6), est = elige([150, 200, 250]), agua = elige([500, 750]);
    const total = nl * libro + est + agua;
    const kg = ok ? Math.ceil(total / 1000) : Math.floor(total / 1000);
    if (kg * 1000 === total || kg < 1) return null;
    return { marca: 'Mochilas Ligerita', anuncio: `CON TODO DENTRO, PESA MENOS DE ${kg} KG`, afirma: { op: '<', b: B(kg, 'kg'), txt: `${kg} kg` }, pregunta: '¿Cuánto pesa todo lo que va dentro?', partes: [{ ico: 'libro', n: nl, v: libro, u: 'g', nombre: 'libros' }, { ico: 'estuche', n: 1, v: est, u: 'g', nombre: 'estuche' }, { ico: 'botella', n: 1, v: agua, u: 'g', nombre: 'botella de agua' }], uni: 'g' };
  },
  camion: (ok, dif) => {
    const c = elige([20, 25, 40, 50]), max = elige([1, 2, 3]);
    const n = ok ? (max * 1000) / c - azar(0, 4) : (max * 1000) / c + azar(2, 6);
    return { marca: 'Transportes Ya Llega', anuncio: `EL PUENTE AGUANTA ${max} T. EL CAMIÓN PASA SIN PROBLEMA`, afirma: { op: '<=', b: B(max, 't'), txt: `${max} t (${max * 1000} kg)` }, pregunta: '¿Cuánto pesa la carga del camión?', partes: [{ ico: 'caja', n, v: c, u: 'kg', nombre: 'cajas' }], uni: 'kg', nota: 'Solo cuenta la carga.' };
  },
  vitaminas: (ok, dif) => {
    const mg = elige([250, 500]), g = elige([1, 2, 3]);
    const n = ok ? (g * 1000) / mg : (g * 1000) / mg + elige([-1, 1]);
    return { marca: 'Laboratorios Zas', anuncio: `TOMA ${n} PASTILLAS Y LLEVARÁS ${g} G DE VITAMINA C`, afirma: { op: '=', b: B(g, 'g'), txt: `${g} g` }, pregunta: '¿Cuánta vitamina hay en todas las pastillas?', partes: [{ ico: 'pastilla', n, v: mg, u: 'mg', nombre: 'pastillas' }], uni: 'mg' };
  },
  tarta: (ok, dif) => {
    const har = elige([250, 500]), az = elige([150, 200, 250]), man = elige([100, 125]), hu = 60, nh = azar(2, 4);
    const total = har + az + man + hu * nh;
    const claim = ok ? total : Math.round(total / 100) * 100 === total ? total + 50 : Math.round(total / 100) * 100;
    return { marca: 'Pastelería La Miga', anuncio: `TARTA CASERA DE ${compuesto(B(claim, 'g'), 'kg').toUpperCase()}`, afirma: { op: '=', b: B(claim, 'g'), txt: compuesto(B(claim, 'g'), 'kg') }, pregunta: '¿Cuánto pesan todos los ingredientes juntos?', partes: [{ ico: 'harina', n: 1, v: har, u: 'g', nombre: 'harina', mostrar: har === 500 ? '½ kg' : '¼ kg' }, { ico: 'azucar', n: 1, v: az, u: 'g', nombre: 'azúcar' }, { ico: 'mantequilla', n: 1, v: man, u: 'g', nombre: 'mantequilla' }, { ico: 'huevo', n: nh, v: hu, u: 'g', nombre: 'huevos' }], uni: 'g', nota: 'Suponemos que no se pierde nada al hornear.' };
  },
  // ---------------- capacidad
  vasos: (ok, dif) => {
    const v = elige([200, 250]), l = elige([1, 1.5, 2]);
    const n = ok ? (l * 1000) / v : (l * 1000) / v + elige([1, 2]);
    if (n % 1) return null;
    return { marca: 'Refrescos Burbuja', anuncio: `CON UNA BOTELLA DE ${fmt(l)} L SE LLENAN ${n} VASOS`, afirma: { op: '>=', b: 0, txt: `${fmt(l)} l`, botella: B(l, 'l') }, pregunta: `¿Cuánto hace falta para llenar los ${n} vasos?`, partes: [{ ico: 'vaso', n, v, u: 'ml', nombre: 'vasos' }], uni: 'ml', invertido: true };
  },
  piscina: (ok, dif) => {
    const c = elige([8, 10, 12]), meta = elige([200, 300, 500]);
    const n = ok ? Math.ceil(meta / c) + azar(0, 2) : Math.floor(meta / c) - azar(2, 5);
    return { marca: 'Piscinas Chapuzón', anuncio: `LLÉNALA CON ${n} CUBOS: CABEN ${meta} LITROS`, afirma: { op: '>=', b: B(meta, 'l'), txt: `${meta} l` }, pregunta: '¿Cuánta agua echas con todos los cubos?', partes: [{ ico: 'cubo', n, v: c, u: 'l', nombre: 'cubos' }], uni: 'l', nota: 'Es verdad si con esos cubos la piscina se llena.' };
  },
  latas: (ok, dif) => {
    const n = elige([4, 6, 8, 12]), cl = 33;
    const total = n * cl;
    const l = ok ? Math.floor(total / 100) : Math.floor(total / 100) + 1;
    if (!l) return null;
    return { marca: 'Supermercado Más', anuncio: `PACK DE ${n} LATAS: ¡MÁS DE ${l} LITRO${l > 1 ? 'S' : ''} DE REFRESCO!`, afirma: { op: '>', b: B(l, 'l'), txt: `${l} l (${l * 100} cl)` }, pregunta: '¿Cuánto refresco hay en el pack?', partes: [{ ico: 'lata', n, v: cl, u: 'cl', nombre: 'latas' }], uni: 'cl' };
  },
  jarabe: (ok, dif) => {
    const cuch = 5, veces = elige([2, 3, 4]), dias = 7;
    const total = cuch * veces * dias;
    const f = ok ? [150, 200, 250].find((x) => x >= total) : [100, 120, 150].filter((x) => x < total).pop();
    if (!f) return null;
    return { marca: 'Farmacia Tos Fuera', anuncio: `UN FRASCO DE ${f} ML DA PARA TODA LA SEMANA`, afirma: { op: '>=', b: B(f, 'ml'), txt: `${f} ml`, frasco: true }, pregunta: `¿Cuánto jarabe se toma en ${dias} días?`, partes: [{ ico: 'cuchara', n: veces, v: cuch, u: 'ml', nombre: 'cucharadas al día' }, { ico: 'calendario', n: dias, v: 0, u: 'ml', nombre: 'días', soloCuenta: true }], uni: 'ml', invertido: true, producto: [cuch, veces, dias] };
  },
  garrafa: (ok, dif) => {
    const v = elige([200, 250]), l = elige([2, 3, 5]);
    const salen = (l * 1000) / v, n = ok ? salen - azar(0, 2) : salen + azar(2, 5);
    return { marca: 'Aguas del Cajón', anuncio: `DE ESTA GARRAFA DE ${l} L SALEN ${n} VASOS`, afirma: { op: '>=', b: B(l, 'l'), txt: `${l} l`, botella: B(l, 'l') }, pregunta: `¿Cuánta agua hace falta para ${n} vasos?`, partes: [{ ico: 'vaso', n, v, u: 'ml', nombre: 'vasos' }], uni: 'ml', invertido: true };
  },
};
// qué casos hay por magnitud y dificultad
const POR = {
  longitud: { 1: ['bocadillo', 'tren'], 2: ['bocadillo', 'tren', 'estanteria', 'clips'], 3: ['hormigas', 'carrera', 'estanteria'], 4: ['bufanda', 'carrera', 'trenReal', 'hormigas'], 5: ['camino', 'trenReal', 'bufanda'] },
  masa: { 1: ['chuches'], 2: ['chuches', 'camion'], 3: ['mochila', 'vitaminas'], 4: ['tarta', 'mochila', 'camion'], 5: ['tarta', 'vitaminas', 'mochila'] },
  capacidad: { 1: ['vasos', 'piscina'], 2: ['vasos', 'latas', 'piscina'], 3: ['garrafa', 'latas'], 4: ['jarabe', 'garrafa'], 5: ['jarabe', 'latas', 'garrafa'] },
};
const cumple = (t, a) => ({ '=': t === a.b, '<=': t <= a.b, '>=': t >= a.b, '<': t < a.b, '>': t > a.b })[a.op];

export function generar(spec) {
  const d = structuredClone(spec);
  const g = typeof d.generar === 'object' ? d.generar : {};
  delete d.generar;
  const mags = [].concat(g.mag ?? 'longitud');
  const dif = g.dif ?? 1;
  for (let k = 0; k < 60; k++) {
    const mag = elige(mags);
    const clave = elige(g.casos ?? POR[mag][Math.min(5, dif)]);
    const ok = Math.random() < 0.5;
    const c = CASOS[clave](ok, dif);
    if (!c) continue;
    c.partes.forEach((p) => (p.b = enBase(p.v, p.u)));
    c.total = c.producto ? enBase(c.producto.reduce((a, b) => a * b, 1), c.uni) : c.partes.reduce((s, p) => s + (p.soloCuenta ? 0 : p.n * p.b), 0);
    if (c.afirma.botella) c.afirma.b = c.afirma.botella;
    c.verdad = c.invertido ? c.total <= c.afirma.b : cumple(c.total, c.afirma);
    if (c.verdad !== ok) continue;
    if (c.partes.some((p) => p.n <= 0)) continue;
    d.caso = { ...c, clave, mag };
    return d;
  }
  throw new Error('No he podido generar un caso de inspección');
}

const OP = { '=': 'mide justo', '<=': 'como mucho', '>=': 'al menos', '<': 'menos de', '>': 'más de' };

export function ronda(d, ctx) {
  const c = d.caso;
  const u = c.uni;
  const total = desdeBase(c.total, u);
  const objetivo = desdeBase(c.afirma.b, u);
  ctx.reto(c.pregunta.replace(/\?$/, `? Dalo en **${u}**.`));
  ctx.pista(c.nota ?? 'Mira las pruebas: cuántas piezas hay y cuánto mide, pesa o cabe cada una.');
  // el anuncio
  const anuncio = el('div', { class: 'bg-anuncio' }, el('small', { text: c.marca }), el('b', { text: c.anuncio }));
  // las pruebas
  const filas = c.partes.map((p) => {
    const ico = el('div', { class: 'bg-iconos' }, p.n <= 8 ? Array.from({ length: p.n }, () => icono(p.ico, p.n > 5 ? 30 : 38)) : [icono(p.ico, 40), el('b', { class: 'bg-por', text: `× ${p.n}` })]);
    const dato = p.soloCuenta ? `${p.n} ${p.nombre}` : `${p.n > 1 ? p.n + ' ' + p.nombre + ', ' : (p.nombre ? p.nombre + ': ' : '')}${p.mostrar ?? fmt(p.v) + ' ' + p.u}${p.n > 1 ? ' cada uno' : ''}`;
    return el('li', { class: 'bg-prueba' }, ico, el('span', { class: 'bg-dato', text: dato }));
  });
  const pruebas = el('ul', { class: 'bg-pruebas' }, filas);
  const hoja = ficha({ num: 'PRUEBAS', titulo: 'Lo que ha encontrado la brigada' }, pruebas);
  const tablero = el('div', { class: 'bg-inspeccion' }, anuncio, hoja);
  ctx.escenario.append(tablero);

  // paso 1: el total
  const i = campo('Total', 7);
  const fila = etiqueta(el('span', { text: 'En total:' }), i, el('span', { text: u }));
  const paso = el('div', { class: 'bg-pasos' }, fila);
  ctx.escenario.append(paso);
  let errores = 0, revelado = false;
  const ingenuo = c.partes.reduce((s, p) => s + (p.soloCuenta ? 0 : p.n * p.v), 0); // sumar números sin mirar unidades
  const sumaNs = c.partes.reduce((s, p) => s + p.n + (p.soloCuenta ? 0 : p.v), 0);
  const explicaTotal = () => {
    if (c.producto) return `${c.producto[0]} ml × ${c.producto[1]} × ${c.producto[2]} días = **${fmt(total)} ${u}**`;
    const trozos = c.partes.filter((p) => !p.soloCuenta).map((p) => p.n > 1 ? `${p.n} × ${fmt(desdeBase(p.b, u))}` : fmt(desdeBase(p.b, u)));
    return `${trozos.join(' + ')} = **${fmt(total)} ${u}**`;
  };
  const comprueba1 = () => {
    const v = lee(i);
    if (v == null) return ctx.aviso('Escribe el total.', true);
    if (igual(v, total)) {
      i.classList.add('bien'); i.readOnly = true; chispasEn(i, 10, '#ffc531'); suena('bien');
      return paso2();
    }
    errores++; i.classList.add('mal'); temblor(i, 5); suena('mal');
    const unaPieza = c.partes.find((p) => !p.soloCuenta && igual(Math.abs(v - total), desdeBase(p.b, u)));
    let msg = 'No sale eso. Calcula cada grupo de pruebas y luego súmalos.';
    if (c.partes.some((p) => p.u !== u) && igual(v, ingenuo)) msg = `Has sumado números con unidades distintas. Pásalo todo a **${u}** antes de sumar.`;
    else if (unaPieza) msg = `Te ${v < total ? 'falta' : 'sobra'} justo una pieza. Cuenta otra vez cuántas hay.`;
    else if (igual(v, sumaNs)) msg = 'Has sumado el número de piezas y su medida. Cuando hay muchas iguales, se **multiplica**.';
    else if ([10, 100, 1000].some((f) => igual(v * f, total) || igual(v, total * f))) msg = `El número está bien… pero en otra unidad. Aquí lo quiero en **${u}**.`;
    if (errores >= 2) {
      revelado = true; i.value = fmt(total); i.classList.remove('mal'); i.classList.add('dado'); i.readOnly = true;
      ctx.aviso(`Era ${explicaTotal().replace(/\*\*/g, '')}. Sigamos: ahora toca sellar.`);
      return paso2();
    }
    ctx.aviso(msg, true);
  };
  ctx.boton('Comprobar', comprueba1);
  conIntro(i, comprueba1);

  // paso 2: el sello
  const paso2 = async () => {
    ctx.acciones.replaceChildren();
    await espera(350);
    const compara = el('p', { class: 'bg-compara' }, `El anuncio dice: `, el('b', { text: c.invertido ? `${c.afirma.txt} ${c.afirma.frasco ? 'en el frasco' : 'en la botella'}` : `${OP[c.afirma.op]} ${c.afirma.txt}` }), `. Tú has calculado `, el('b', { text: `${fmt(total)} ${u}` }), '.');
    const t = tampones();
    paso.append(compara, t.nodo);
    if (!ctx.pizarra) gsap.from([compara, t.nodo], { y: 20, opacity: 0, duration: 0.35, stagger: 0.1 });
    ctx.pista('¿Dice la verdad el anuncio? Elige un sello y estámpalo.');
    ctx.boton('Sellar', () => {
      const v = t.valor();
      if (v == null) return ctx.aviso('Elige VERDAD o TROLA.', true);
      t.bloquea(); ctx.acciones.replaceChildren();
      estampa(anuncio, c.verdad);
      const bien = v === c.verdad;
      if (!bien) errores++;
      if (!c.verdad && d.diferencia && c.afirma.op === '=') return paso3(bien);
      cierra(bien);
    });
  };
  // paso 3: ¿cuánto le falta o le sobra?
  const paso3 = async (bienSello) => {
    await espera(500);
    const falta = c.total < c.afirma.b;
    const dif = Math.abs(total - objetivo);
    const j = campo('Diferencia', 6);
    const f3 = etiqueta(el('span', { text: falta ? 'Le faltan' : 'Le sobran' }), j, el('span', { text: u }));
    paso.append(f3);
    ctx.pista(`El anuncio dice ${c.afirma.txt}, es decir, **${fmt(objetivo)} ${u}**. ¿Cuánto ${falta ? 'falta' : 'sobra'}?`);
    let int = 0;
    const ok3 = () => {
      const v = lee(j); if (v == null) return ctx.aviso('Escribe la diferencia.', true);
      int++;
      if (igual(v, dif)) { j.classList.add('bien'); j.readOnly = true; return cierra(bienSello, `Y le ${falta ? 'faltan' : 'sobran'} **${fmt(dif)} ${u}**: ${fmt(Math.max(total, objetivo))} − ${fmt(Math.min(total, objetivo))}.`); }
      j.classList.add('mal'); temblor(j, 5); suena('mal');
      if (int >= 2) { errores++; j.value = fmt(dif); j.classList.add('dado'); j.readOnly = true; return cierra(bienSello, `Le ${falta ? 'faltaban' : 'sobraban'} **${fmt(dif)} ${u}**: ${fmt(Math.max(total, objetivo))} − ${fmt(Math.min(total, objetivo))}.`); }
      ctx.aviso(igual(v, objetivo - 0) ? 'Eso es lo que dice el anuncio. Réstale lo que has calculado tú.' : `Resta: ${fmt(Math.max(total, objetivo))} − ${fmt(Math.min(total, objetivo))}.`, true);
    };
    ctx.boton('Comprobar', ok3); conIntro(j, ok3); j.focus();
  };
  const cierra = (bienSello, extra = '') => {
    const txt = c.afirma.txt.replace(/\s*\(.*\)/, '');
    const conv = txt.endsWith(' ' + u) ? '' : ` ${txt[0].toUpperCase() + txt.slice(1)} son ${fmt(objetivo)} ${u}.`;
    const porque = c.invertido
      ? (c.verdad ? `Hacen falta ${fmt(total)} ${u} y hay ${fmt(objetivo)} ${u}: llega.` : `Hacen falta ${fmt(total)} ${u}, pero solo hay ${fmt(objetivo)} ${u}: no llega.`)
      : `${fmt(total)} ${u} ${c.verdad ? 'cumple' : 'no cumple'} «${OP[c.afirma.op]} ${fmt(objetivo)} ${u}».`;
    const est = revelado ? Math.min(1, 3 - errores) : Math.max(0, 3 - errores);
    ctx.fin(Math.max(0, est), `**${c.verdad ? 'Verdad' : 'Trola'}.** ${explicaTotal()}.${conv} ${porque}${extra ? ' ' + extra : ''}${!bienSello ? ' Ojo con el sello: compara siempre en la **misma unidad**.' : ''}`);
  };

  const p0 = c.partes.find((p) => !p.soloCuenta);
  const mixtas = c.partes.some((p) => p.u !== u) || (c.afirma.txt && !c.afirma.txt.includes(u));
  ctx.pistas([
    { texto: mixtas ? `Fíjate en las unidades: aquí se mezclan. Pásalo todo a **${u}**.` : `Hay ${c.partes.filter((p) => !p.soloCuenta).length > 1 ? 'varios grupos' : `${p0.n} ${p0.nombre}`}. Cuando hay muchas piezas iguales, multiplica.`, ver: () => bote(hoja, 8) },
    { texto: c.producto ? `Cada día: ${c.producto[0]} × ${c.producto[1]} ml. Luego, por ${c.producto[2]} días.` : `Calcula cada grupo: ${c.partes.filter((p) => !p.soloCuenta).map((p) => p.n > 1 ? `${p.n} × ${fmt(desdeBase(p.b, u))}` : fmt(desdeBase(p.b, u))).join(', luego + ')}.` },
    { texto: `El anuncio habla de ${c.afirma.txt}, que son **${fmt(objetivo)} ${u}**. Compara con tu total.` },
  ]);
  window.__sol = total;
}
