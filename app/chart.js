// NestEgg charts: spending drawn as inline SVG, no libraries, no network.
// The donut is a ring of stroke segments; the legend is plain HTML.

function donutChart(segments, size) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;
  let offset = 0;
  const rings = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const fraction = total > 0 ? s.value / total : 0;
      const dash = fraction * circumference;
      const gap = circumference - dash;
      const ring =
        `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${s.color}" ` +
        `stroke-width="26" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" ` +
        `stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return ring;
    })
    .join('');
  const center =
    `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" fill="#78716c">Spent</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="19" font-weight="800" fill="#1c1917">` +
    `$${Math.round(total).toLocaleString('en-US')}</text>`;
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" ` +
    `aria-label="Spending by category, ${segments.length} categories, $${Math.round(total).toLocaleString('en-US')} in total">` +
    `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#f0ede8" stroke-width="26" />` +
    rings + center + `</svg>`
  );
}

function legendList(segments) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const items = segments
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((s) => {
      const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
      return (
        `<li><span class="dot" style="background:${s.color}"></span>${s.label}` +
        `<span class="amt">$${Math.round(s.value).toLocaleString('en-US')}</span>` +
        `<span class="pct">${pct}%</span></li>`
      );
    })
    .join('');
  return `<ul class="legend">${items}</ul>`;
}

window.NestEggChart = { donutChart, legendList };
