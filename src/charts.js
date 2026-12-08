// Small SVG charts drawn at the real container width, with a hover/tap layer.
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
  for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) n.append(c);
  return n;
};
const responsive = (draw, height, label) => {
  const box = h('div', { class: 'lc-chart', style: { height: `${height}px` }, role: 'img', 'aria-label': label });
  let w = 0;
  const ro = new ResizeObserver(() => {
    if (!box.isConnected) { ro.disconnect(); return; }
    const nw = Math.round(box.clientWidth);
    if (nw && nw !== w) { w = nw; box.replaceChildren(...draw(w, height)); }
  });
  ro.observe(box);
  return box;
};
const tipAt = (tip, box, x, y, rows) => {
  tip.replaceChildren(...rows);
  tip.hidden = false;
  const bw = box.clientWidth;
  const tw = tip.offsetWidth;
  tip.style.left = `${Math.min(Math.max(4, x + 12 + tw > bw ? x - tw - 12 : x + 12), bw - tw - 4)}px`;
  tip.style.top = `${Math.max(0, y - 10)}px`;
};
const ring = (p, size = 56, text = `${Math.floor(p)}%`) => {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, p));
  return h('span', { class: 'lc-ring', style: { width: `${size}px`, height: `${size}px` }, role: 'img', 'aria-label': `${pct(v)} realizat` },
    sv('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, 'aria-hidden': 'true' },
      sv('circle', { cx: size / 2, cy: size / 2, r, class: 'lc-ring-bg' }),
      v > 0 ? sv('circle', { cx: size / 2, cy: size / 2, r, class: 'lc-ring-fg', 'stroke-dasharray': `${(c * v) / 100} ${c}`, transform: `rotate(-90 ${size / 2} ${size / 2})` }) : null),
    h('b', { style: { fontSize: `${Math.round(size / 4.6)}px` } }, text));
};
const monthTicks = (x0, x1, max) => {
  const out = [];
  const d = new Date(x0);
  let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  const months = Math.max(1, (x1 - x0) / (30.4 * DAY));
  const step = [1, 2, 3, 4, 6, 12, 24].find((n) => months / n <= max) || 24;
  while (t < x1) { out.push(t); const n = new Date(t); t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + step, 1); }
  return out;
};
const interp = (pts, t) => {
  if (!pts.length || t < pts[0][0] || t > pts.at(-1)[0]) return null;
  for (let i = 1; i < pts.length; i += 1) {
    const [a, va] = pts[i - 1];
    const [b, vb] = pts[i];
    if (t <= b) return b === a ? vb : va + ((vb - va) * (t - a)) / (b - a);
  }
  return pts.at(-1)[1];
};

// Progress over time: plan (dashed), done (solid, dots on logged days), forecast (dotted). y in % of hours.
const lineChart = ({ series, x0, x1, now, total, height = 230, label }) => responsive((w, hgt) => {
  const m = { l: 38, r: 12, t: 16, b: 24 };
  const X = (t) => m.l + ((t - x0) / (x1 - x0)) * (w - m.l - m.r);
  const Y = (v) => hgt - m.b - (v / 100) * (hgt - m.t - m.b);
  const val = (h0) => (total ? (h0 * 100) / total : 0);
  const grid = [0, 25, 50, 75, 100].map((v) => sv('g', { class: 'lc-grid' }, sv('line', { x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v) }), sv('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end' }, `${v}%`)));
  const ticks = monthTicks(x0, x1, Math.max(2, Math.floor(w / 90))).map((t) => sv('text', { class: 'lc-axis', x: X(t), y: hgt - 6, 'text-anchor': 'middle' }, monthFmt(t)));
  const todayLine = now > x0 && now < x1 ? sv('g', { class: 'lc-today' }, sv('line', { x1: X(now), x2: X(now), y1: m.t - 4, y2: hgt - m.b }), sv('text', { x: X(now) + 4, y: m.t + 2 }, 'azi')) : null;
  const lines = series.filter((s) => s.pts.length).map((s) => sv('g', { class: `lc-s-${s.cls}` },
    sv('path', { d: s.pts.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(val(v)).toFixed(1)}`).join('') }),
    s.dots ? (s.pts.length <= 40 ? s.pts : s.pts.slice(-1)).map(([t, v]) => sv('circle', { cx: X(t), cy: Y(val(v)), r: 4 })) : null));
  const real = series.find((s) => s.cls === 'real' && s.pts.length);
  const last = real && real.pts.at(-1);
  const direct = last ? sv('text', { class: 'lc-direct', x: Math.min(X(last[0]) + 7, w - m.r - 30), y: Y(val(last[1])) - 8 }, pct(val(last[1]))) : null;
  const cross = sv('line', { class: 'lc-cross', y1: m.t, y2: hgt - m.b, visibility: 'hidden' });
  const marks = sv('g');
  const tip = h('div', { class: 'lc-tip', hidden: true });
  const box = () => tip.parentNode;
  const hit = sv('rect', { x: m.l, y: 0, width: Math.max(1, w - m.l - m.r), height: hgt, fill: 'transparent' });
  const show = (e) => {
    const r = hit.getBoundingClientRect();
    const t = Math.round((x0 + ((e.clientX - r.left) / r.width) * (x1 - x0)) / DAY) * DAY;
    const x = X(t);
    cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', 'visible');
    const rows = [h('strong', null, fmt(t))];
    marks.replaceChildren();
    for (const s of series) {
      const v = interp(s.pts, t);
      if (v === null) continue;
      marks.append(sv('circle', { class: `lc-s-${s.cls} lc-mark`, cx: x, cy: Y(val(v)), r: 5 }));
      rows.push(h('div', null, h('i', { class: `lc-key lc-key-${s.cls}` }), `${s.name}: ${pct(val(v))} · ${hrs(v)}`));
    }
    tipAt(tip, box(), x, e.clientY - box().getBoundingClientRect().top, rows);
  };
  const hide = () => { cross.setAttribute('visibility', 'hidden'); marks.replaceChildren(); tip.hidden = true; };
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', hide);
  return [sv('svg', { width: w, height: hgt, class: 'lc-svg' }, grid, ticks, todayLine, lines, direct, cross, marks, hit), tip];
}, height, label);

// Columns with an optional dashed reference line (for example the planned hours per week).
const columnChart = ({ bars, ref, refLabel, height = 170, label, unit = hrs }) => responsive((w, hgt) => {
  const m = { l: 34, r: 8, t: 14, b: 24 };
  const max = Math.max(ref || 0, ...bars.map((b) => b.value), 1) * 1.15;
  const Y = (v) => hgt - m.b - (v / max) * (hgt - m.t - m.b);
  const band = (w - m.l - m.r) / bars.length;
  const bw = Math.max(4, Math.min(28, band * 0.6));
  const tip = h('div', { class: 'lc-tip', hidden: true });
  const every = Math.ceil(bars.length / Math.max(2, Math.floor(w / 70)));
  const nodes = bars.map((b, i) => {
    const x = m.l + band * i + (band - bw) / 2;
    const y = Y(b.value);
    const r = Math.min(4, bw / 2, (hgt - m.b - y) / 2);
    const show = (e) => tipAt(tip, tip.parentNode, x + bw / 2, e.clientY - tip.parentNode.getBoundingClientRect().top, [h('strong', null, b.label), h('div', null, `${unit(b.value)}${ref ? ` · plan ${unit(ref)}` : ''}`)]);
    const hitRect = sv('rect', { x: m.l + band * i, y: m.t, width: band, height: hgt - m.t - m.b, fill: 'transparent' });
    hitRect.addEventListener('pointerenter', show);
    hitRect.addEventListener('pointerdown', show);
    hitRect.addEventListener('pointerleave', () => { tip.hidden = true; });
    return sv('g', null,
      b.value > 0 ? sv('path', { class: 'lc-col', d: `M${x},${hgt - m.b}V${y + r}q0,-${r} ${r},-${r}h${bw - 2 * r}q${r},0 ${r},${r}V${hgt - m.b}Z` }) : null,
      i % every === 0 ? sv('text', { class: 'lc-axis', x: x + bw / 2, y: hgt - 6, 'text-anchor': 'middle' }, b.tick) : null,
      hitRect);
  });
  const axis = [0, max / 1.15 / 2, max / 1.15].map((v) => sv('g', { class: 'lc-grid' }, sv('line', { x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v) }), sv('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end' }, num(v))));
  const refLine = ref ? sv('g', { class: 'lc-ref' }, sv('line', { x1: m.l, x2: w - m.r, y1: Y(ref), y2: Y(ref) }), sv('text', { x: m.l + 4, y: Y(ref) - 5 }, refLabel)) : null;
  return [sv('svg', { width: w, height: hgt, class: 'lc-svg' }, axis, nodes, refLine), tip];
}, height, label);
