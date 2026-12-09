const UNITS = ['', ' mil', ' mi', ' bi', ' tri'];

/** Dinheiro compacto em pt-BR: 950, 1,2 mil, 3,4 mi. */
export function fmtMoney(n) {
  const v = Math.floor(Math.max(0, n));
  if (v < 1000) return String(v);
  const i = Math.min(UNITS.length - 1, Math.floor(Math.log10(v) / 3));
  const x = v / 1000 ** i;
  return (x < 10 ? x.toFixed(1) : String(Math.floor(x))).replace('.', ',') + UNITS[i];
}

/** Duração curta: 45 s, 3 min 20 s, 2 h 5 min. */
export function fmtDuration(sec) {
  const s = Math.ceil(sec);
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
  return `${Math.floor(s / 3600)} h${Math.floor((s % 3600) / 60) ? ` ${Math.floor((s % 3600) / 60)} min` : ''}`;
}
