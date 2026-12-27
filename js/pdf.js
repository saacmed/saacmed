// SAAC Med · PDF del informe para el médico, hecho en el propio dispositivo (sin librerías ni servidores).
// PDF 1.4 con Helvetica (WinAnsi), rectángulos de color e imagen JPEG del cuerpo.
(function () {
  'use strict';
  const A4W = 595.28, A4H = 841.89, M = 42;
  const WIN = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };
  const SUST = { '≥': '>=', '≤': '<=', '→': '->', '←': '<-', '×': 'x', '\u00a0': ' ', '\u202f': ' ', '\u200b': '' };
  function limpia(s) {
    return String(s || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200d]/gu, (c) => ('©®™'.includes(c) ? c : '')).replace(/[≥≤→←\u00a0\u202f\u200b]/g, (c) => SUST[c]);
  }
  // cadena binaria (un byte por carácter) en WinAnsi, escapada para PDF
  function bin(s) {
    let o = '';
    for (const ch of limpia(s)) {
      const c = ch.codePointAt(0);
      let b = c < 128 || (c >= 0xa0 && c <= 0xff) ? c : WIN[ch];
      if (b == null) b = 63; // «?»
      const x = String.fromCharCode(b);
      o += x === '(' || x === ')' || x === '\\' ? '\\' + x : x;
    }
    return o;
  }
  // medir con el canvas (Arial/Helvetica tienen las mismas anchuras)
  const cv = document.createElement('canvas').getContext('2d');
  function ancho(s, size, negrita) { cv.font = `${negrita ? 'bold ' : ''}${size}px Helvetica, Arial, sans-serif`; return cv.measureText(limpia(s)).width * 1.02; }
  function partir(s, size, negrita, w) {
    const out = [];
    for (const par of limpia(s).split('\n')) {
      let l = '';
      for (const p of par.split(/\s+/)) {
        const prueba = l ? l + ' ' + p : p;
        if (ancho(prueba, size, negrita) <= w || !l) l = prueba; else { out.push(l); l = p; }
      }
      out.push(l);
    }
    return out;
  }
  const hex = (c) => { const n = parseInt(c.replace('#', ''), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => v.toFixed(3)).join(' '); };

  function Doc() {
    const pags = []; let cur = null; const imgs = [];
    const d = {
      y: 0, der: 0, derHasta: 0,
      nueva() { cur = []; pags.push(cur); d.y = M; d.derHasta = 0; },
      op(s) { cur.push(s); },
      w() { return A4W - 2 * M - (d.y < d.derHasta ? d.der : 0); },
      espacio(h, pie = 40) { if (d.y + h > A4H - M - pie) { d.nueva(); return true; } return false; },
      texto(s, { size = 10.5, neg = false, color = '#22313f', x = M, w = null, lh = 1.32 } = {}) {
        const ww = w || d.w() - (x - M);
        for (const l of partir(s, size, neg, ww)) {
          d.espacio(size * lh);
          d.op(`BT /${neg ? 'F2' : 'F1'} ${size} Tf ${hex(color)} rg ${x.toFixed(2)} ${(A4H - d.y - size).toFixed(2)} Td (${bin(l)}) Tj ET`);
          d.y += size * lh;
        }
      },
      linea(x, y, w, h, color) { d.op(`${hex(color)} rg ${x.toFixed(2)} ${(A4H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); },
      marco(x, y, w, h, color, fondo) { d.op(`q ${fondo ? hex(fondo) + ' rg ' : ''}${hex(color)} RG 1.2 w ${x.toFixed(2)} ${(A4H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fondo ? 'B' : 'S'} Q`); },
      imagen(jpg, x, y, w, h) { imgs.push(jpg); const n = imgs.length; d.op(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(A4H - y - h).toFixed(2)} cm /Im${n} Do Q`); cur.imgs = (cur.imgs || []).concat(n); },
      // monta el fichero
      bytes(pie) {
        const objs = []; // cada uno: string binaria o {cab, datos}
        const add = (o) => { objs.push(o); return objs.length; };
        const cat = add(''), pages = add(''), f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'), f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const imIds = imgs.map((im) => add({ cab: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.b.length} >>`, datos: im.b }));
        const kids = [];
        pags.forEach((p, i) => {
          const piep = pie ? pie(i + 1, pags.length) : [];
          const cont = p.concat(piep).join('\n');
          const c = add({ cab: `<< /Length ${cont.length} >>`, datos: cont });
          const xo = (p.imgs || []).map((n) => `/Im${n} ${imIds[n - 1]} 0 R`).join(' ');
          kids.push(add(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${A4W} ${A4H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xo ? ` /XObject << ${xo} >>` : ''} >> /Contents ${c} 0 R >>`));
        });
        objs[cat - 1] = `<< /Type /Catalog /Pages ${pages} 0 R >>`;
        objs[pages - 1] = `<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
        const partes = []; let len = 0; const offs = [];
        const put = (x) => { const u = typeof x === 'string' ? Uint8Array.from(x, (ch) => ch.charCodeAt(0) & 255) : x; partes.push(u); len += u.length; };
        put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
        objs.forEach((o, i) => {
          offs.push(len);
          if (typeof o === 'string') put(`${i + 1} 0 obj\n${o}\nendobj\n`);
          else { put(`${i + 1} 0 obj\n${o.cab}\nstream\n`); put(o.datos); put('\nendstream\nendobj\n'); }
        });
        const xref = len;
        put(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info << /Producer (SAAC Med) >> >>\nstartxref\n${xref}\n%%EOF`);
        return new Blob(partes, { type: 'application/pdf' });
      },
    };
    d.nueva();
    return d;
  }

  // SVG (con imágenes de la cara) → JPEG
  async function svgAJpeg(svg, w, h) {
    const hrefs = [...new Set([...svg.matchAll(/href="([^"#][^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:')))];
    for (const u of hrefs) {
      try {
        const b = await (await fetch(u)).blob();
        const du = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
        svg = svg.split(`href="${u}"`).join(`href="${du}"`);
      } catch (e) { /* sin esa capa */ }
    }
    svg = svg.replace(/class="zona on"/g, 'fill="#ffffff" fill-opacity="0.28" stroke="#e0533d" stroke-width="3" vector-effect="non-scaling-stroke"').replace(/class="zona "/g, 'fill="none" stroke="none"');
    if (!/xmlns:xlink/.test(svg)) svg = svg.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    svg = svg.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${w}" height="${h}"`);
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
    const k = 2, c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
    const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const du = c.toDataURL('image/jpeg', 0.88);
    const raw = atob(du.split(',')[1]);
    return { w: c.width, h: c.height, b: Uint8Array.from(raw, (ch) => ch.charCodeAt(0)) };
  }

  // inf: { titulo, eti, nombre, edad, hora, datos:[[k,v]], comT, com:[...], secMotivo, fis:[{tit, n, ntxt, al, alT, filas:[[k,v]], prev}], secEmo, ems:[...], nota, pie, svgs:[...] , etqs:[...] }
  async function informe(inf, adj = []) {
    const d = Doc();
    // cabecera
    d.linea(0, 0, A4W, 6, '#2C9697');
    d.y = M - 6;
    if (inf.logo) { try { const lg = await svgAJpeg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image href="${inf.logo}" width="128" height="128"/></svg>`, 64, 64); d.imagen(lg, M, d.y, 34, 34); } catch (e) { /* sin logo */ } }
    const xl = inf.logo ? M + 42 : M;
    d.texto('SAAC Med', { size: 13, neg: true, color: '#1A455E', x: xl });
    d.texto(inf.eti.toUpperCase(), { size: 8.5, neg: true, color: '#2C9697', x: xl });
    d.y = Math.max(d.y, M + 30);
    d.y += 6;
    d.texto(inf.nombre + (inf.edad ? '  ·  ' + inf.edad : ''), { size: 20, neg: true });
    d.texto(inf.hora, { size: 9.5, color: '#6b7a89' });
    d.y += 4; d.linea(M, d.y, A4W - 2 * M, 1.6, '#2C9697'); d.y += 12;
    // cuerpo a la derecha
    const ims = [];
    for (const s of inf.svgs) { try { ims.push(await svgAJpeg(s, 300, 440)); } catch (e) { /* sin imagen */ } }
    if (ims.length) {
      const iw = ims.length > 1 ? 92 : 130, ih = iw * 440 / 300, x0 = A4W - M - ims.length * iw - (ims.length - 1) * 6;
      ims.forEach((im, i) => { d.marco(x0 + i * (iw + 6), d.y, iw, ih, '#e4e0d8'); d.imagen(im, x0 + i * (iw + 6), d.y, iw, ih); if (inf.etqs[i]) { const yy = d.y; d.y = d.y + ih + 3; d.texto(inf.etqs[i], { size: 8, neg: true, color: '#6b7a89', x: x0 + i * (iw + 6), w: iw }); d.y = yy; } });
      d.der = A4W - x0 + 10; d.derHasta = d.y + ih + 16;
    }
    // datos del paciente
    for (const [k, v] of inf.datos) { d.texto(k, { size: 8.5, neg: true, color: '#6b7a89' }); d.texto(v, { size: 10.5 }); d.y += 3; }
    // cómo atenderle
    d.y += 2;
    const y0 = d.y, wcom = d.w();
    const lineas = inf.com.reduce((n, s) => n + partir(s, 10, false, wcom - 20).length, 0);
    d.marco(M, y0, wcom, 20 + 13.2 * lineas + 6, '#cfe8e5', '#eef7f6');
    d.y += 8; d.texto(inf.comT, { size: 10.5, neg: true, color: '#1f6f66', x: M + 10, w: wcom - 20 });
    for (const s of inf.com) d.texto(s, { size: 10, x: M + 10, w: wcom - 20 });
    d.y = Math.max(d.y + 8, y0);
    if (d.y < d.derHasta) d.y = d.derHasta;
    // motivo de consulta
    if (inf.fis.length) { d.y += 6; d.texto(inf.secMotivo.toUpperCase(), { size: 9, neg: true, color: '#6b7a89' }); d.y += 2; }
    for (const s of inf.fis) {
      const w = A4W - 2 * M;
      const filasH = s.filas.reduce((n, [k, v]) => n + Math.max(1, partir(v, 10, false, w - 130).length), 0) * 13.2;
      const prevH = s.prev ? partir(s.prev, 9, false, w - 24).length * 12 : 0;
      const h = 12 + 18 + (s.n ? 14 : 0) + filasH + prevH + 10;
      d.espacio(h);
      const yc = d.y;
      d.marco(M, yc, w, h, s.al ? '#e0533d' : '#e4e0d8', s.al ? '#fff6f4' : '#ffffff');
      d.y += 10;
      d.texto(s.tit, { size: 13.5, neg: true, x: M + 12, w: w - 120 });
      if (s.al) { const yy = d.y; d.y = yc + 11; d.texto('! ' + s.alT, { size: 9.5, neg: true, color: '#c0392b', x: A4W - M - 12 - ancho('! ' + s.alT, 9.5, true), w: 110 }); d.y = yy; }
      if (s.n) {
        for (let i = 1; i <= 5; i++) d.linea(M + 12 + (i - 1) * 15, d.y + 2, 12, 6.5, i <= s.n ? s.col : '#e4e0d8');
        const yy = d.y; d.texto(`${s.n}/5  ${s.ntxt}`, { size: 9.5, neg: true, x: M + 92, w: 200 }); d.y = yy + 14;
      }
      for (const [k, v] of s.filas) {
        const yy = d.y; d.texto(k, { size: 9.5, neg: true, color: '#6b7a89', x: M + 12, w: 112 }); d.y = yy;
        d.texto(v, { size: 10, x: M + 130, w: w - 142 });
      }
      if (s.prev) d.texto(s.prev, { size: 9, color: '#6b7a89', x: M + 12, w: w - 24 });
      d.y = yc + h + 8;
    }
    if (inf.ems.length) {
      d.y += 4; d.texto(inf.secEmo.toUpperCase(), { size: 9, neg: true, color: '#6b7a89' }); d.y += 2;
      for (const s of inf.ems) d.texto('•  ' + s, { size: 10.5 });
    }
    // documentos que aporta la familia: lista y, las fotos, en páginas propias
    if (adj.length) {
      d.y += 8; d.texto((inf.docsT || 'Documentos').toUpperCase(), { size: 9, neg: true, color: '#6b7a89' }); d.y += 2;
      for (const a of adj) d.texto(`•  ${a.nombre} (${a.tipo}${a.fecha ? ', ' + a.fecha : ''})${a.mime === 'application/pdf' ? '  [PDF aparte]' : ''}`, { size: 10.5 });
    }
    d.y += 10; d.texto(inf.nota, { size: 9, color: '#6b7a89' });
    for (const a of adj.filter((x) => x.mime === 'image/jpeg' && x.w && x.h)) {
      try {
        const b = new Uint8Array(await a.blob.arrayBuffer());
        d.nueva(); d.der = 0; d.derHasta = 0;
        d.texto(`${a.nombre}`, { size: 13, neg: true, color: '#1A455E' });
        d.texto(`${a.tipo}${a.fecha ? '  ·  ' + a.fecha : ''}`, { size: 9.5, color: '#6b7a89' });
        d.y += 6;
        const mw = A4W - 2 * M, mh = A4H - d.y - M - 40, k = Math.min(mw / a.w, mh / a.h);
        const w = a.w * k, h = a.h * k;
        d.marco(M + (mw - w) / 2, d.y, w, h, '#e4e0d8');
        d.imagen({ w: a.w, h: a.h, b }, M + (mw - w) / 2, d.y, w, h);
      } catch (e) { /* sin esa foto */ }
    }
    const pie = (n, tot) => [`BT /F1 8 Tf ${hex('#6b7a89')} rg ${M} 24 Td (${bin(inf.pie)}) Tj ET`, `BT /F1 8 Tf ${hex('#6b7a89')} rg ${(A4W - M - 30).toFixed(2)} 24 Td (${n}/${tot}) Tj ET`];
    return d.bytes(pie);
  }

  window.PDFSAAC = { informe };
})();
