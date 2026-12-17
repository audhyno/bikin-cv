// Gambar hasil tata letak sebagai SVG (pratinjau). Font = berkas yang sama dengan PDF.
import { keluarga } from './font.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = (v) => Math.round(v * 100) / 100;

export function halamanSVG(hasil, i, { id = '' } = {}) {
  const { W, H, font } = hasil;
  const h = hasil.halaman[i];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(W)} ${n(H)}" class="kertas" role="img" aria-label="Halaman ${i + 1}"><rect width="${n(W)}" height="${n(H)}" fill="#ffffff"/>`;
  let klip = 0;
  for (const it of h.item) {
    if (it.t === 'teks') s += `<text x="${n(it.x)}" y="${n(it.y)}" font-family="${keluarga(font, it.v)}" font-size="${n(it.s)}" fill="${it.c}" xml:space="preserve">${esc(it.str)}</text>`;
    else if (it.t === 'kotak') s += `<rect x="${n(it.x)}" y="${n(it.y)}" width="${n(it.w)}" height="${n(it.h)}" fill="${it.c}"/>`;
    else if (it.t === 'garis') s += `<line x1="${n(it.x1)}" y1="${n(it.y1)}" x2="${n(it.x2)}" y2="${n(it.y2)}" stroke="${it.c}" stroke-width="${it.tebal}"/>`;
    else if (it.t === 'foto') {
      const r = it.d / 2, cid = `k${id}${i}-${klip++}`;
      s += `<clipPath id="${cid}"><circle cx="${n(it.x + r)}" cy="${n(it.y + r)}" r="${n(r)}"/></clipPath><image href="${esc(it.src)}" x="${n(it.x)}" y="${n(it.y)}" width="${n(it.d)}" height="${n(it.d)}" clip-path="url(#${cid})" preserveAspectRatio="xMidYMid slice"/>`;
      if (it.cincin) s += `<circle cx="${n(it.x + r)}" cy="${n(it.y + r)}" r="${n(r - 1)}" fill="none" stroke="${it.cincin}" stroke-width="2"/>`;
    }
  }
  return s + '</svg>';
}
