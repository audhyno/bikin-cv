// Ekspor PDF dengan teks asli (bisa dipilih, dicari, dan dibaca ATS).
import { bytesFont } from './font.js';

let pustaka = null;
function muatSkrip(src) {
  return new Promise((ok, gagal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => gagal(new Error('Gagal memuat ' + src));
    document.head.append(s);
  });
}
async function siap() {
  if (!pustaka) pustaka = Promise.all([muatSkrip('vendor/pdf-lib.min.js'), muatSkrip('vendor/fontkit.umd.min.js')]);
  try { await pustaka; } catch (e) { pustaka = null; throw e; }
  return { PDFLib: window.PDFLib, fontkit: window.fontkit };
}
// Foto disimpan persegi (JPEG kecil); untuk PDF dipotong lingkaran jadi PNG transparan
async function fotoLingkaran(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const n = Math.min(img.naturalWidth, img.naturalHeight, 600);
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2); g.clip();
  g.drawImage(img, (img.naturalWidth - Math.min(img.naturalWidth, img.naturalHeight)) / 2, (img.naturalHeight - Math.min(img.naturalWidth, img.naturalHeight)) / 2, Math.min(img.naturalWidth, img.naturalHeight), Math.min(img.naturalWidth, img.naturalHeight), 0, 0, n, n);
  const b64 = c.toDataURL('image/png').split(',')[1];
  return Uint8Array.from(atob(b64), (x) => x.charCodeAt(0));
}
const rgbDari = (rgb, h) => { const v = parseInt(h.slice(1), 16); return rgb(((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255); };

export async function buatPDF(hasil, { judul, penulis, kata = [] }) {
  const { PDFLib, fontkit } = await siap();
  const { PDFDocument, rgb, PDFName, PDFString } = PDFLib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = {};
  const dipakai = new Set(hasil.halaman.flatMap((h) => h.item.filter((x) => x.t === 'teks').map((x) => x.v)));
  for (const v of dipakai) font[v] = await doc.embedFont(bytesFont(hasil.font, v), { subset: true });
  const gambar = new Map();
  for (const h of hasil.halaman) for (const it of h.item) {
    if (it.t === 'foto' && !gambar.has(it.src)) {
      gambar.set(it.src, await doc.embedPng(await fotoLingkaran(it.src)));
    }
  }
  const { W, H } = hasil;
  for (const h of hasil.halaman) {
    const pg = doc.addPage([W, H]);
    for (const it of h.item) {
      if (it.t === 'teks') {
        pg.drawText(it.str, { x: it.x, y: H - it.y, size: it.s, font: font[it.v], color: rgbDari(rgb, it.c) });
        if (it.link) {
          const ann = doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [it.x, H - it.y - it.s * 0.3, it.x + it.w, H - it.y + it.s * 0.9], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(it.link) } });
          const ref = doc.context.register(ann);
          const annots = pg.node.lookup(PDFName.of('Annots'));
          if (annots) annots.push(ref); else pg.node.set(PDFName.of('Annots'), doc.context.obj([ref]));
        }
      } else if (it.t === 'kotak') pg.drawRectangle({ x: it.x, y: H - it.y - it.h, width: it.w, height: it.h, color: rgbDari(rgb, it.c) });
      else if (it.t === 'garis') pg.drawLine({ start: { x: it.x1, y: H - it.y1 }, end: { x: it.x2, y: H - it.y2 }, thickness: it.tebal, color: rgbDari(rgb, it.c) });
      else if (it.t === 'foto') {
        pg.drawImage(gambar.get(it.src), { x: it.x, y: H - it.y - it.d, width: it.d, height: it.d });
        if (it.cincin) pg.drawCircle({ x: it.x + it.d / 2, y: H - it.y - it.d / 2, size: it.d / 2 - 1, borderColor: rgbDari(rgb, it.cincin), borderWidth: 2 });
      }
    }
  }
  doc.setTitle(judul); doc.setAuthor(penulis || ''); doc.setSubject(judul);
  if (kata.length) doc.setKeywords(kata);
  doc.setCreator('Bikin CV'); doc.setProducer('Bikin CV (pdf-lib)');
  doc.setLanguage(hasil.bahasa === 'en' ? 'en' : 'id');
  doc.setCreationDate(new Date()); doc.setModificationDate(new Date());
  return doc.save();
}
