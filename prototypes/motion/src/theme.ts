// Dark palette from the site's design tokens (web/src/lib/design/tokens.ts). Colour means direction only:
// blue = more pace, orange = less pace, grey = balance. Every colour has a glyph and a word beside it.
export const C = {
  page: '#0d0d0d',
  surface: '#1a1a19',
  ink: '#f0efec',
  ink2: '#c3c2b7',
  muted: '#9a988f',
  grid: '#2c2c2a',
  axis: '#4a4a46',
  acc: '#3987e5',
  brk: '#d46600',
  stb: '#8f8d85',
  mid: '#383835'
};

export const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

export type Dir = 1 | 0 | -1;
export const DIR: Record<string, { glyph: string; word: string; color: string }> = {
  '1': { glyph: '▲', word: 'ökar takten', color: C.acc },
  '0': { glyph: '●', word: 'oförändrad takt', color: C.stb },
  '-1': { glyph: '▼', word: 'minskar takten', color: C.brk }
};

export const STATE: Record<string, { glyph: string; color: string }> = {
  accelererar: { glyph: '▲', color: C.acc },
  stabil: { glyph: '●', color: C.stb },
  'bromsar in': { glyph: '▼', color: C.brk }
};
export const NO_STATE = { glyph: '○', color: C.muted };

export const sv = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
