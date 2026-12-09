// Paleta da direção criativa (docs/direcao-criativa/README.md, seção 5).
export const C = {
  concreto: '#CDBFA8', concretoSombra: '#A8997F', concretoEscuro: '#6D6354',
  tinta: '#2B2024', terracota: '#C8664A', azulejo: '#4F7FA0', planta: '#5F8A6A',
  ambar: '#FFD36B', creme: '#F3E2C4',
  vazio: '#3a2e36', vazioClaro: '#4a3a44', poco: '#8a7c68',
  ceu: { dia: '#9fc9c4', entardecer: '#d98a5a', noite: '#1F2036' },
  rua: { dia: '#8a7d6a', entardecer: '#6a5848', noite: '#2b2434' },
};

const mixCache = new Map();
/** Mistura dois #rrggbb (t de 0 a 1, arredondado em 1/16 para limitar o cache). */
export function mix(a, b, t) {
  const q = Math.round(t * 16) / 16;
  const k = a + b + q;
  let v = mixCache.get(k);
  if (!v) {
    const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const A = p(a), Bc = p(b);
    v = '#' + A.map((x, i) => Math.round(x + (Bc[i] - x) * q).toString(16).padStart(2, '0')).join('');
    mixCache.set(k, v);
  }
  return v;
}
