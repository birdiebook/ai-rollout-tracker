import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import data from './data.json';
import { C, DIR, FONT, NO_STATE, STATE, sv } from './theme';

// Timeline (frames at 30 fps)
const T = {
  titleOut: 100,
  scatterIn: 100,
  firstBranch: 135,
  step: 56,
  hold: 525,
  morph: 565,
  morphLen: 55,
  bars: 580,
  barsOut: 850,
  summary: 870
};
export const DURATION = 1110;

type Dot = (typeof data.branches)[number]['dots'][number];
type Branch = (typeof data.branches)[number];

const branches = data.branches as Branch[];
const placed = branches.filter((b) => b.dots.length > 0);
const stepStart = (code: string) => T.firstBranch + placed.findIndex((b) => b.code === code) * T.step;

// Scatter geometry
const PX = 210;
const PY = 185;
const PS = 670;
const sx = (p: number) => PX + (p / 100) * PS;
const sy = (p: number) => PY + PS - (p / 100) * PS;
const SPAWN = { x: 1130, y: 300 };

// Bar geometry
const ROW_Y0 = 250;
const ROW_H = 76;
const TX = 720;
const TW = 700;
const bx = (v: number) => TX + v * TW;
const rowY = (i: number) => ROW_Y0 + i * ROW_H + ROW_H / 2;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const stateStyle = (s: string) => STATE[s] ?? NO_STATE;
const hasState = (s: string) => s in STATE;

function divergingFill(v: number): string {
  const t = Math.max(-1, Math.min(1, (v - 0.5) * 2));
  const a = Math.abs(t) ** 0.85;
  return interpolateColors(a, [0, 1], [C.mid, t >= 0 ? C.acc : C.brk]);
}

// Bar from the 0.5 midpoint to the index, rounded only at the data end.
function barPath(x0: number, x1: number, yc: number, h: number, r = 4): string {
  const y0 = yc - h / 2;
  const y1 = yc + h / 2;
  if (Math.abs(x1 - x0) < 0.5) return '';
  const rr = Math.min(r, Math.abs(x1 - x0));
  if (x1 > x0)
    return `M${x0},${y0} H${x1 - rr} Q${x1},${y0} ${x1},${y0 + rr} V${y1 - rr} Q${x1},${y1} ${x1 - rr},${y1} H${x0} Z`;
  return `M${x0},${y0} H${x1 + rr} Q${x1},${y0} ${x1},${y0 + rr} V${y1 - rr} Q${x1},${y1} ${x1 + rr},${y1} H${x0} Z`;
}

const Glyph: React.FC<{ dir: number; x: number; y: number; r: number; color: string; opacity: number }> = ({
  dir,
  x,
  y,
  r,
  color,
  opacity
}) => {
  const ring = { stroke: C.page, strokeWidth: 2, paintOrder: 'stroke' as const };
  if (r <= 0.2) return null;
  if (dir === 0) return <circle cx={x} cy={y} r={r * 0.85} fill={color} opacity={opacity} {...ring} />;
  const k = dir === 1 ? -1 : 1;
  const pts = [
    [x, y + k * r * 1.05],
    [x - r, y - k * r * 0.75],
    [x + r, y - k * r * 0.75]
  ]
    .map((p) => p.join(','))
    .join(' ');
  return <polygon points={pts} fill={color} opacity={opacity} strokeLinejoin="round" {...ring} />;
};

const Title: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const out = 1 - fade(f, T.titleOut - 5, T.titleOut + 12);
  const lift = (d: number) => interpolate(spring({ frame: f - d, fps, config: { damping: 18 } }), [0, 1], [30, 0]);
  const op = (d: number) => fade(f, d, d + 12) * out;
  return (
    <AbsoluteFill style={{ padding: '0 160px', justifyContent: 'center' }}>
      <div style={{ color: C.muted, fontSize: 32, opacity: op(4), transform: `translateY(${lift(4)}px)` }}>
        AI-utrullningen i nio grenar
      </div>
      <div
        style={{
          color: C.ink,
          fontSize: 104,
          fontWeight: 680,
          letterSpacing: -2,
          marginTop: 12,
          opacity: op(10),
          transform: `translateY(${lift(10)}px)`
        }}
      >
        Var ändras takten?
      </div>
      <div
        style={{ color: C.ink2, fontSize: 34, marginTop: 28, maxWidth: 1300, lineHeight: 1.4, opacity: op(18), transform: `translateY(${lift(18)}px)` }}
      >
        Takt och förändring i takt per gren, utan larmnivåer och utan vald riktning. Skarp ögonblicksbild{' '}
        {data.date}.
      </div>
    </AbsoluteFill>
  );
};

const ScatterFrame: React.FC<{ f: number }> = ({ f }) => {
  const op = fade(f, T.scatterIn, T.scatterIn + 25) * (1 - fade(f, T.morph, T.morph + 25));
  const ticks = [0, 25, 50, 75, 100];
  const nPlaced = placed.reduce((a, b) => a + b.dots.length, 0);
  const nCounted = branches.reduce((a, b) => a + b.n_series, 0);
  return (
    <g opacity={op} fontFamily={FONT}>
      <text x={PX - 90} y={100} fill={C.ink} fontSize={36} fontWeight={620}>
        Takt och förändring i takt, serie för serie
      </text>
      <text x={PX - 90} y={140} fill={C.ink2} fontSize={22}>
        Percentil mot seriens egen historik. {nPlaced} av {nCounted} räknade serier har percentil och visas som punkter.
      </text>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1={PY} y2={PY + PS} stroke={t === 50 ? C.axis : C.grid} strokeWidth={1} strokeDasharray={t === 50 ? '6 6' : undefined} />
          <line y1={sy(t)} y2={sy(t)} x1={PX} x2={PX + PS} stroke={t === 50 ? C.axis : C.grid} strokeWidth={1} strokeDasharray={t === 50 ? '6 6' : undefined} />
          <text x={sx(t)} y={PY + PS + 30} fill={C.muted} fontSize={18} textAnchor="middle">
            {t}
          </text>
          <text x={PX - 14} y={sy(t) + 6} fill={C.muted} fontSize={18} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <text x={PX + PS / 2} y={PY + PS + 62} fill={C.ink2} fontSize={22} textAnchor="middle">
        Takt → högre än vanligt för serien
      </text>
      <text
        transform={`translate(${PX - 62}, ${PY + PS / 2}) rotate(-90)`}
        fill={C.ink2}
        fontSize={22}
        textAnchor="middle"
      >
        Förändring i takt → ökar mer än vanligt
      </text>
      {/* legend: identity is glyph + word, never colour alone */}
      <g transform={`translate(${PX}, ${PY + PS + 104})`}>
        {(['1', '0', '-1'] as const).map((d, i) => (
          <g key={d} transform={`translate(${i * 250}, 0)`}>
            <Glyph dir={Number(d)} x={10} y={-7} r={9} color={DIR[d].color} opacity={1} />
            <text x={30} y={0} fill={C.ink2} fontSize={20}>
              {DIR[d].word}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
};

const Dots: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const out: React.ReactNode[] = [];
  branches.forEach((b, bi) => {
    if (!b.dots.length) return;
    const s0 = stepStart(b.code);
    const next = s0 + T.step;
    b.dots.forEach((d: Dot, k) => {
      const p = spring({ frame: f - s0 - 8 - k * 3, fps, config: { damping: 15, mass: 0.7 } });
      if (p <= 0.001) return;
      let x = interpolate(p, [0, 1], [SPAWN.x, sx(d.pace_pct)]);
      let y = interpolate(p, [0, 1], [SPAWN.y, sy(d.change_pct)]);
      let r = 9 * Math.min(1, p * 1.4);
      let opacity = interpolate(f, [next, next + 12], [1, 0.3], clamp);
      opacity = interpolate(f, [T.hold, T.hold + 15], [opacity, 0.95], clamp);
      // morph: every dot flies to the end of its branch's bar and dissolves into it
      const m0 = T.morph + bi * 4 + (k % 4) * 2;
      const m = interpolate(f, [m0, m0 + T.morphLen - 15], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      if (m > 0) {
        const tx = b.index === null ? bx(0.5) : bx(b.index);
        x = interpolate(m, [0, 1], [x, tx]);
        y = interpolate(m, [0, 1], [y, rowY(bi)]);
        r = r * interpolate(m, [0, 0.7, 1], [1, 0.8, 0]);
      }
      out.push(<Glyph key={`${b.code}-${d.series}`} dir={d.direction} x={x} y={y} r={r} color={DIR[String(d.direction)].color} opacity={opacity} />);
    });
  });
  return <g>{out}</g>;
};

const BranchPanel: React.FC<{ f: number }> = ({ f }) => {
  const panelOp = fade(f, T.firstBranch - 10, T.firstBranch + 5) * (1 - fade(f, T.morph - 25, T.morph - 5));
  const activeIdx = placed.reduce((acc, b, i) => (f >= stepStart(b.code) ? i : acc), 0);
  return (
    <div style={{ position: 'absolute', left: 1080, top: 200, width: 740, opacity: panelOp }}>
      <div style={{ display: 'flex', gap: 18, fontSize: 22, marginBottom: 40 }}>
        {branches.map((b) => {
          const isActive = placed[activeIdx]?.code === b.code;
          const seen = placed.findIndex((p) => p.code === b.code) <= activeIdx && b.dots.length > 0;
          return (
            <span
              key={b.code}
              style={{
                color: isActive ? C.ink : seen ? C.ink2 : C.axis,
                fontWeight: isActive ? 680 : 400,
                borderBottom: `3px solid ${isActive ? C.ink : 'transparent'}`,
                paddingBottom: 6
              }}
            >
              {b.code}
            </span>
          );
        })}
      </div>
      {placed.map((b, i) => {
        const s0 = stepStart(b.code);
        const op = fade(f, s0, s0 + 10) * (i === placed.length - 1 ? 1 : 1 - fade(f, s0 + T.step - 8, s0 + T.step));
        if (op <= 0) return null;
        const st = stateStyle(b.state);
        const counts = [
          { d: '1', n: b.n_up },
          { d: '0', n: b.n_neutral },
          { d: '-1', n: b.n_down }
        ];
        return (
          <div key={b.code} style={{ position: 'absolute', top: 90, left: 0, width: 740, opacity: op }}>
            <div style={{ color: C.ink, fontSize: 30, fontWeight: 680 }}>{b.code}</div>
            <div style={{ color: C.ink, fontSize: 52, fontWeight: 620, lineHeight: 1.1, marginTop: 4 }}>{b.name}</div>
            <div style={{ color: C.muted, fontSize: 22, marginTop: 16 }}>
              {b.n_series} räknade serier i {b.n_families} {b.n_families === 1 ? 'källfamilj' : 'källfamiljer'} · {b.dots.length} som punkter
            </div>
            <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {counts.map(({ d, n }) => (
                <div key={d} style={{ display: 'flex', alignItems: 'baseline', gap: 16, fontSize: 28, color: C.ink2 }}>
                  <span style={{ color: DIR[d].color, width: 30 }}>{DIR[d].glyph}</span>
                  <span style={{ color: C.ink, fontWeight: 620, width: 40, textAlign: 'right' }}>{n}</span>
                  <span>{DIR[d].word}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 40, fontSize: 30, color: C.ink }}>
              <span style={{ color: st.color }}>{st.glyph}</span> {b.state}
              <span style={{ color: C.muted, fontSize: 24 }}>
                {b.index !== null ? `  ·  index ${sv(b.index)}` : ''}
                {!hasState(b.state) ? `  ·  ${b.n_families} av minst ${data.rules.min_families} källfamiljer` : ''}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Bars: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const out = 1 - fade(f, T.barsOut, T.barsOut + 18);
  const lift = interpolate(f, [T.barsOut, T.barsOut + 18], [0, -30], clamp);
  const head = fade(f, T.bars, T.bars + 20) * out;
  const lo = data.rules.braking_at_most;
  const hi = data.rules.accelerating_at_least;
  const top = ROW_Y0 - 12;
  const bottom = ROW_Y0 + branches.length * ROW_H + 4;
  return (
    <g fontFamily={FONT} transform={`translate(0, ${lift})`}>
      <g opacity={head}>
        <text x={120} y={100} fill={C.ink} fontSize={36} fontWeight={620}>
          Diffusionsindex per gren
        </text>
        <text x={120} y={140} fill={C.ink2} fontSize={22}>
          Andel röster för mer takt, en röst per källfamilj. Ett tillstånd kräver minst {data.rules.min_families} källfamiljer.
        </text>
        {[0, lo, 0.5, hi, 1].map((v) => (
          <g key={v}>
            <line x1={bx(v)} x2={bx(v)} y1={top} y2={bottom} stroke={v === 0.5 ? C.axis : C.grid} strokeWidth={v === lo || v === hi ? 2 : 1} strokeDasharray={v === lo || v === hi ? '6 6' : undefined} />
            <text x={bx(v)} y={top - 12} fill={v === lo || v === hi ? C.ink2 : C.muted} fontSize={19} textAnchor="middle">
              {v === 0 || v === 1 ? String(v) : v === 0.5 ? '0,5' : sv(v)}
            </text>
          </g>
        ))}
        <text x={bx(lo) - 12} y={bottom + 34} fill={C.ink2} fontSize={20} textAnchor="end">
          ▼ bromsar in
        </text>
        <text x={bx(0.5)} y={bottom + 34} fill={C.ink2} fontSize={20} textAnchor="middle">
          ● stabil
        </text>
        <text x={bx(hi) + 12} y={bottom + 34} fill={C.ink2} fontSize={20}>
          ▲ accelererar
        </text>
      </g>
      {branches.map((b, i) => {
        const yc = rowY(i);
        const rowOp = fade(f, T.bars + i * 5, T.bars + 15 + i * 5) * out;
        const g = spring({ frame: f - (T.morph + i * 4 + 22), fps, config: { damping: 18, mass: 0.8 } });
        const st = stateStyle(b.state);
        const has = hasState(b.state);
        const v = b.index === null ? 0.5 : interpolate(g, [0, 1], [0.5, b.index]);
        const path = barPath(bx(0.5), bx(v), yc, 30);
        const labelX = v >= 0.5 ? bx(v) + 14 : bx(v) - 14;
        return (
          <g key={b.code} opacity={rowOp}>
            <text x={120} y={yc + 9} fill={C.ink} fontSize={26} fontWeight={680}>
              {b.code}
            </text>
            <text x={186} y={yc + 9} fill={has ? C.ink : C.ink2} fontSize={26}>
              {b.name}
            </text>
            {path &&
              (has ? (
                <path d={path} fill={divergingFill(b.index ?? 0.5)} />
              ) : (
                <path d={path} fill="none" stroke={C.muted} strokeWidth={2} strokeDasharray="5 5" />
              ))}
            {b.index !== null && (
              <text x={labelX} y={yc + 8} fill={has ? C.ink : C.muted} fontSize={22} textAnchor={v >= 0.5 ? 'start' : 'end'} opacity={fade(g, 0.6, 1)}>
                {sv(b.index)}
              </text>
            )}
            <text x={1510} y={yc + 9} fontSize={26} fill={has ? C.ink : C.muted}>
              <tspan fill={st.color}>{st.glyph}</tspan> {b.state}
              {!has && (
                <tspan fill={C.muted} fontSize={20}>
                  {'  '}
                  {b.n_families} av {data.rules.min_families} familjer
                </tspan>
              )}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Summary: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const lift = (d: number) => interpolate(spring({ frame: f - d, fps, config: { damping: 18 } }), [0, 1], [24, 0]);
  const op = (d: number) => fade(f, d, d + 14);
  const groups: { label: string; glyph: string; color: string; codes: string[] }[] = [
    ...(['accelererar', 'stabil', 'bromsar in'] as const).map((s) => ({
      label: s,
      glyph: STATE[s].glyph,
      color: STATE[s].color,
      codes: (data.headline.by_state as Record<string, string[]>)[s] ?? []
    })),
    {
      label: 'för få källor',
      glyph: NO_STATE.glyph,
      color: NO_STATE.color,
      codes: Object.entries(data.headline.by_state as Record<string, string[]>)
        .filter(([s]) => !(s in STATE))
        .flatMap(([, c]) => c)
    }
  ];
  const s = T.summary;
  return (
    <AbsoluteFill style={{ padding: '0 160px', justifyContent: 'center' }}>
      <div style={{ color: C.muted, fontSize: 28, opacity: op(s), transform: `translateY(${lift(s)}px)` }}>
        Läget {data.date}
      </div>
      <div
        style={{ color: C.ink, fontSize: 64, fontWeight: 620, lineHeight: 1.2, marginTop: 16, maxWidth: 1500, opacity: op(s + 6), transform: `translateY(${lift(s + 6)}px)` }}
      >
        {data.headline.sentence}
      </div>
      <div style={{ color: C.ink2, fontSize: 36, marginTop: 20, opacity: op(s + 30), transform: `translateY(${lift(s + 30)}px)` }}>
        {data.headline.no_state}
      </div>
      <div style={{ display: 'flex', gap: 56, marginTop: 56, fontSize: 30 }}>
        {groups.map((g, i) => (
          <div key={g.label} style={{ opacity: op(s + 55 + i * 8), transform: `translateY(${lift(s + 55 + i * 8)}px)` }}>
            <div style={{ color: C.ink2 }}>
              <span style={{ color: g.color }}>{g.glyph}</span> {g.label}
            </div>
            <div style={{ color: C.ink, fontWeight: 680, marginTop: 8 }}>{g.codes.length ? g.codes.join('  ') : '–'}</div>
          </div>
        ))}
      </div>
      <div style={{ color: C.muted, fontSize: 26, marginTop: 72, maxWidth: 1500, opacity: op(s + 110) }}>{data.caveat}</div>
    </AbsoluteFill>
  );
};

export const Lage: React.FC = () => {
  const f = useCurrentFrame();
  const footer = fade(f, T.scatterIn, T.scatterIn + 20);
  return (
    <AbsoluteFill style={{ backgroundColor: C.page, fontFamily: FONT }}>
      {f < T.titleOut + 15 && <Title f={f} />}
      {f >= T.scatterIn && f < T.summary && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {f < T.morph + 30 && <ScatterFrame f={f} />}
          {f >= T.bars - 20 && <Bars f={f} />}
          <Dots f={f} />
        </svg>
      )}
      {f >= T.firstBranch - 10 && f < T.morph && <BranchPanel f={f} />}
      {f >= T.summary - 5 && <Summary f={f} />}
      <div style={{ position: 'absolute', left: 120, bottom: 40, color: C.muted, fontSize: 18, opacity: footer }}>
        ai-rollout-tracker · {data.record} {data.date} · diffusionsindex {data.rules.index_rule} · git {data.git_sha}
      </div>
    </AbsoluteFill>
  );
};
