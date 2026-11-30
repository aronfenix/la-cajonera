// Piezas comunes de La Brigada Antitrolas: campos con coma, sellos VERDAD / TROLA, unidades y dibujitos.
// Lo usan los motores inspeccion, unidades, balanza, probeta, superficie, datos y azar.
import { el, svg, num, suena } from './nucleo.js';
import { gsap } from './vendor/gsap.js';
import { chispasEn, temblor } from './efectos.js';

export const T = '#1b1e3a';
const lento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- números con coma ---------- */
// 1.5 → «1,5»; 2 → «2»; 0.25 → «0,25» (nunca más de 3 decimales)
export const fmt = (v) => num(Math.round(v * 1000) / 1000).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
export function campo(etiqueta, ancho = 6, { coma = false } = {}) {
  const i = el('input', { class: 'campo-num', inputmode: 'numeric', autocomplete: 'off', 'aria-label': etiqueta, maxlength: 9, style: { width: ancho + 'ch' }, 'data-coma': coma ? '1' : null });
  i.addEventListener('input', () => { i.value = i.value.replace(coma ? /[^\d,]/g : /[^\d]/g, '').replace(/,(?=.*,)/g, ''); i.classList.remove('mal', 'bien'); });
  return i;
}
export function lee(i) {
  const t = String(i.value).replace(/\s/g, '').replace('.', ',');
  if (!/^\d+(,\d+)?$/.test(t)) return null;
  return Number(t.replace(',', '.'));
}
export const igual = (a, b) => a != null && Math.abs(a - b) < 1e-6;
export const conIntro = (i, fn) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fn(); } });
export const etiqueta = (...hijos) => el('label', { class: 'prediccion bg-campo' }, ...hijos);

/* ---------- unidades: todo se guarda en la unidad pequeña ---------- */
export const UNI = {
  longitud: { base: 'mm', u: { mm: 1, cm: 10, m: 1000, km: 1e6 }, orden: ['km', 'm', 'cm', 'mm'] },
  masa: { base: 'mg', u: { mg: 1, g: 1000, kg: 1e6, t: 1e9 }, orden: ['t', 'kg', 'g', 'mg'] },
  capacidad: { base: 'ml', u: { ml: 1, cl: 10, dl: 100, l: 1000, hl: 1e5 }, orden: ['hl', 'l', 'cl', 'ml'] },
};
export const magDe = (u) => Object.keys(UNI).find((k) => UNI[k].u[u]);
export const enBase = (v, u) => v * UNI[magDe(u)].u[u];
export const desdeBase = (b, u) => b / UNI[magDe(u)].u[u];
// «1 m 20 cm», «2 kg 350 g», «1 l 250 ml»: con dos unidades vecinas que se usen de verdad
const PAR = { m: 'cm', km: 'm', kg: 'g', t: 'kg', l: 'ml', cm: 'mm', g: 'mg' };
export function compuesto(b, gran) {
  const peq = PAR[gran];
  const fg = UNI[magDe(gran)].u[gran], fp = UNI[magDe(peq)].u[peq];
  const g = Math.floor(b / fg + 1e-9), r = Math.round((b - g * fg) / fp);
  if (!g) return `${fmt(r)} ${peq}`;
  return r ? `${fmt(g)} ${gran} ${fmt(r)} ${peq}` : `${fmt(g)} ${gran}`;
}
export const conUni = (b, u) => `${fmt(desdeBase(b, u))} ${u}`;

/* ---------- sellos de tinta: VERDAD / TROLA ---------- */
// Devuelve { nodo, valor() } con los dos tampones. Se elige uno tocándolo.
export function tampones(alElegir, { si = 'VERDAD', no = 'TROLA' } = {}) {
  let valor = null;
  const hazUno = (v, txt) => {
    const b = el('button', { type: 'button', class: 'bg-tampon ' + (v ? 'verdad' : 'trola'), 'aria-pressed': 'false' },
      el('img', { class: 'bg-tampon-img', src: new URL(`./brigada/tampon-${v ? 'verdad' : 'trola'}.webp`, import.meta.url).href, alt: '', draggable: 'false', width: 110, height: 110 }), el('span', { class: 'bg-goma', text: txt }));
    b.onclick = () => {
      valor = v;
      nodo.querySelectorAll('.bg-tampon').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      suena('clic'); alElegir?.(v);
    };
    return b;
  };
  const nodo = el('div', { class: 'bg-tampones', role: 'group', 'aria-label': 'Sellos' }, hazUno(true, si), hazUno(false, no));
  return { nodo, valor: () => valor, bloquea: () => nodo.querySelectorAll('button').forEach((b) => (b.disabled = true)) };
}
// el sello cae sobre la ficha
export function estampa(sobre, verdad, txt) {
  const s = el('div', { class: 'bg-estampa ' + (verdad ? 'verdad' : 'trola'), 'aria-hidden': 'true', text: txt ?? (verdad ? 'VERDAD' : 'TROLA') });
  sobre.append(s);
  suena(verdad ? 'selloBien' : 'selloMal');
  if (!lento()) gsap.from(s, { scale: 2.6, opacity: 0, rotation: verdad ? -30 : 20, duration: 0.32, ease: 'power3.in', onComplete: () => { temblor(sobre, 4); chispasEn(s, 8, verdad ? '#2f5bd3' : '#d7263d'); } });
  return s;
}

/* ---------- la ficha del expediente (cartulina con su cabecera) ---------- */
export function ficha({ num: n, titulo, firma, cls = '' }, ...cuerpo) {
  return el('article', { class: 'bg-ficha ' + cls },
    el('header', {}, el('span', { class: 'bg-num', text: n ?? 'EXP.' }), el('b', { text: titulo }), firma && el('small', { text: firma })),
    el('div', { class: 'bg-cuerpo' }, ...cuerpo));
}

/* ---------- dibujitos planos (viewBox 0 0 60 60) ---------- */
const s = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
export const ICONO = {
  pan: `<path d="M6 34 q0 -16 24 -16 q24 0 24 16 v4 q0 4 -4 4 h-40 q-4 0 -4 -4z" fill="#e3a24f" ${s}/><path d="M18 24 l4 8 M30 22 l2 9 M42 24 l-2 8" fill="none" ${s}/>`,
  vagon: `<rect x="6" y="16" width="48" height="24" rx="3" fill="#2f5bd3" ${s}/><rect x="12" y="21" width="10" height="8" fill="#5ec3ff" ${s}/><rect x="25" y="21" width="10" height="8" fill="#5ec3ff" ${s}/><rect x="38" y="21" width="10" height="8" fill="#5ec3ff" ${s}/><circle cx="17" cy="44" r="5" fill="${T}"/><circle cx="43" cy="44" r="5" fill="${T}"/>`,
  locomotora: `<path d="M6 40 v-20 h22 v-8 h10 v8 h16 v20z" fill="#e8417a" ${s}/><rect x="10" y="24" width="12" height="9" fill="#5ec3ff" ${s}/><circle cx="16" cy="44" r="5" fill="${T}"/><circle cx="44" cy="44" r="5" fill="${T}"/>`,
  hormiga: `<ellipse cx="14" cy="32" rx="7" ry="6" fill="${T}"/><ellipse cx="29" cy="32" rx="6" ry="5" fill="${T}"/><ellipse cx="46" cy="31" rx="10" ry="7.5" fill="${T}"/><path d="M24 36 l-6 10 M30 37 l0 11 M35 36 l7 10 M24 28 l-6 -9 M30 27 l1 -10 M35 28 l7 -9 M9 28 l-5 -8 M9 28 l3 -10" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>`,
  clip: `<path d="M14 40 h30 a7 7 0 0 0 0 -14 h-28 a5 5 0 0 0 0 10 h24" fill="none" stroke="#7d868c" stroke-width="5" stroke-linecap="round"/>`,
  pista: `<rect x="6" y="14" width="48" height="32" rx="16" fill="#e8417a" ${s}/><rect x="16" y="22" width="28" height="16" rx="8" fill="#9bd84a" ${s}/>`,
  zapatilla: `<path d="M6 40 v-14 q8 0 12 -8 l8 4 q6 6 16 8 q12 2 12 10 v2 h-48z" fill="#5ec3ff" ${s}/><path d="M6 42 h48" stroke="${T}" stroke-width="5"/>`,
  libro: `<rect x="14" y="8" width="32" height="44" rx="2" fill="#e8417a" ${s}/><path d="M20 8 v44" ${s}/><rect x="24" y="16" width="16" height="6" fill="#fffdf6" ${s}/>`,
  bufanda: `<path d="M8 20 h44 v14 h-44z" fill="#ffc531" ${s}/><path d="M18 20 v14 M30 20 v14 M42 20 v14" stroke="#e8417a" stroke-width="5"/><path d="M8 34 v8 M14 34 v8 M46 34 v8 M52 34 v8" ${s}/>`,
  tramo: `<path d="M6 40 q14 -24 24 -10 q10 14 24 -10" fill="none" stroke="#c99658" stroke-width="9" stroke-linecap="round"/><path d="M6 40 q14 -24 24 -10 q10 14 24 -10" fill="none" stroke="${T}" stroke-width="2" stroke-dasharray="4 4"/>`,
  chuche: `<path d="M18 30 l-10 -8 v16z M42 30 l10 -8 v16z" fill="#e8417a" ${s}/><ellipse cx="30" cy="30" rx="13" ry="10" fill="#ff8ac4" ${s}/><path d="M24 26 q6 8 12 0" fill="none" stroke="#fffdf6" stroke-width="3"/>`,
  estuche: `<rect x="6" y="20" width="48" height="22" rx="10" fill="#9bd84a" ${s}/><path d="M10 26 h40" stroke="${T}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="48" cy="26" r="3" fill="#ffc531" ${s}/>`,
  botella: `<path d="M25 6 h10 v8 q8 6 8 14 v24 q0 3 -3 3 h-20 q-3 0 -3 -3 v-24 q0 -8 8 -14z" fill="#bfe6ff" ${s}/><rect x="17" y="30" width="26" height="12" fill="#5ec3ff" ${s}/>`,
  caja: `<rect x="8" y="16" width="44" height="34" fill="#d39a5c" ${s}/><path d="M8 26 h44 M30 16 v10" stroke="#a8743c" stroke-width="5"/><path d="M8 16 h44" ${s}/>`,
  pastilla: `<rect x="10" y="22" width="40" height="16" rx="8" fill="#fffdf6" ${s}/><path d="M30 22 v16" ${s}/><rect x="30" y="22" width="20" height="16" rx="8" fill="#5ec3ff" ${s}/>`,
  harina: `<path d="M14 12 h32 l4 40 h-40z" fill="#fffdf6" ${s}/><path d="M16 22 h28" ${s}/><circle cx="30" cy="36" r="6" fill="#ffc531" ${s}/>`,
  azucar: `<rect x="12" y="12" width="36" height="40" rx="3" fill="#5ec3ff" ${s}/><rect x="20" y="22" width="20" height="14" fill="#fffdf6" ${s}/>`,
  mantequilla: `<path d="M8 36 l10 -14 h34 l-10 14z" fill="#fff27a" ${s}/><path d="M8 36 h34 v10 h-34z M42 36 l10 -14 v10 l-10 14z" fill="#ffc531" ${s}/>`,
  huevo: `<path d="M30 8 q16 0 16 26 q0 18 -16 18 q-16 0 -16 -18 q0 -26 16 -26z" fill="#f6e7c8" ${s}/>`,
  vaso: `<path d="M16 10 h28 l-4 42 h-20z" fill="#e3f4ff" ${s}/><path d="M18 26 h24 l-2.6 24 h-18.8z" fill="#5ec3ff"/><path d="M16 10 h28 l-4 42 h-20z" fill="none" ${s}/>`,
  cubo: `<path d="M12 18 h36 l-4 34 h-28z" fill="#9bd84a" ${s}/><path d="M12 18 q18 -18 36 0" fill="none" ${s}/>`,
  lata: `<rect x="16" y="8" width="28" height="44" rx="5" fill="#d7263d" ${s}/><path d="M16 16 h28 M16 44 h28" ${s}/><path d="M22 26 q8 8 16 0" fill="none" stroke="#fffdf6" stroke-width="3"/>`,
  cuchara: `<ellipse cx="18" cy="22" rx="11" ry="8" fill="#c9cfdd" ${s} transform="rotate(-35 18 22)"/><path d="M25 28 l24 22" stroke="${T}" stroke-width="5" stroke-linecap="round"/><path d="M25 28 l24 22" stroke="#c9cfdd" stroke-width="2.4" stroke-linecap="round"/>`,
  calendario: `<rect x="8" y="12" width="44" height="40" rx="4" fill="#fffdf6" ${s}/><path d="M8 22 h44" stroke="#e8417a" stroke-width="8"/><path d="M16 30 h6 M27 30 h6 M38 30 h6 M16 40 h6 M27 40 h6" ${s}/>`,
  regla: `<rect x="4" y="22" width="52" height="16" rx="2" fill="#ffe27a" ${s}/><path d="M10 22 v6 M16 22 v4 M22 22 v6 M28 22 v4 M34 22 v6 M40 22 v4 M46 22 v6" ${s}/>`,
  balda: `<rect x="4" y="38" width="52" height="8" fill="#c99658" ${s}/><path d="M10 46 v8 M50 46 v8" ${s}/>`,
  garrafa: `<path d="M20 8 h12 v6 h10 q6 0 6 6 v30 q0 4 -4 4 h-32 q-4 0 -4 -4 v-26 q0 -10 12 -10z" fill="#bfe6ff" ${s}/><path d="M38 14 v10" ${s}/>`,
  saco: `<path d="M14 14 q16 -6 32 0 l6 36 q-22 6 -44 0z" fill="#e0ad70" ${s}/><path d="M18 14 q12 6 24 0" fill="none" ${s}/>`,
  sandia: `<path d="M8 28 a22 22 0 0 0 44 0z" fill="#9bd84a" ${s}/><path d="M13 28 a17 17 0 0 0 34 0z" fill="#e8417a"/><circle cx="24" cy="34" r="1.6" fill="${T}"/><circle cx="32" cy="38" r="1.6" fill="${T}"/><circle cx="38" cy="33" r="1.6" fill="${T}"/>`,
};
export const icono = (k, tam = 44, extra = '') => svg('0 0 60 60', ICONO[k] || ICONO.caja, { width: tam, height: tam, class: 'bg-icono ' + extra });
