// SAAC Med · generador de códigos QR (modo byte, corrección M, versiones 1 a 6: hasta 106 caracteres). Sin dependencias.
(() => {
  // [palabras de datos, palabras de corrección por bloque, bloques]
  const V = [null, [16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  function divisor(g) { const r = new Array(g).fill(0); r[g - 1] = 1; let raiz = 1; for (let i = 0; i < g; i++) { for (let j = 0; j < g; j++) { r[j] = mul(r[j], raiz); if (j + 1 < g) r[j] ^= r[j + 1]; } raiz = mul(raiz, 2); } return r; }
  function resto(datos, div) { const r = div.map(() => 0); datos.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); return r; }

  function matriz(texto) {
    const bytes = [...new TextEncoder().encode(texto)];
    const ver = V.findIndex((v, i) => i && bytes.length <= v[0] - 2);
    if (ver < 1) throw new Error('Texto demasiado largo para el QR');
    const [nd, nec, nb] = V[ver], n = ver * 4 + 17;
    // datos: modo byte (0100), longitud (8 bits), bytes, terminador y relleno
    const bits = []; const pon = (v, l) => { for (let i = l - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    pon(4, 4); pon(bytes.length, 8); bytes.forEach((b) => pon(b, 8));
    pon(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let p = 0xEC; cw.length < nd; p ^= 0xEC ^ 0x11) cw.push(p);
    // bloques con su corrección, entrelazados
    const tb = nd / nb, div = divisor(nec), bl = [];
    for (let b = 0; b < nb; b++) { const d = cw.slice(b * tb, (b + 1) * tb); bl.push([d, resto(d, div)]); }
    const fin = [];
    for (let i = 0; i < tb; i++) bl.forEach((b) => fin.push(b[0][i]));
    for (let i = 0; i < nec; i++) bl.forEach((b) => fin.push(b[1][i]));
    // módulos
    const m = Array.from({ length: n }, () => new Array(n).fill(false)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (x, y, v) => { if (x >= 0 && x < n && y >= 0 && y < n) { m[y][x] = !!v; fn[y][x] = true; } };
    const buscador = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    buscador(3, 3); buscador(n - 4, 3); buscador(3, n - 4);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    if (ver > 1) { const c = n - 7; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const formato = (mask) => {
      const d = mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // nivel M = 00
      const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
      set(8, n - 8, true);
    };
    formato(0);
    // datos en zigzag
    let k = 0;
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) {
        const x = der - j, arriba = ((der + 1) & 2) === 0, y = arriba ? n - 1 - v : v;
        if (!fn[y][x] && k < fin.length * 8) { m[y][x] = ((fin[k >>> 3] >>> (7 - (k & 7))) & 1) !== 0; k++; }
      }
    }
    // máscara: se prueba las ocho y se queda la de menos penalización (rachas y proporción de oscuros)
    const MASC = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => (x * y) % 2 + (x * y) % 3 === 0, (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
    const aplica = (i) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASC[i](x, y)) m[y][x] = !m[y][x]; };
    const pena = () => {
      let p = 0, osc = 0;
      for (let y = 0; y < n; y++) { let rx = 1, ry = 1; for (let x = 0; x < n; x++) { if (m[y][x]) osc++;
        if (x) { if (m[y][x] === m[y][x - 1]) { rx++; if (rx === 5) p += 3; else if (rx > 5) p++; } else rx = 1; if (m[x][y] === m[x - 1][y]) { ry++; if (ry === 5) p += 3; else if (ry > 5) p++; } else ry = 1; }
        if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) p += 3; } }
      return p + Math.floor(Math.abs(osc * 20 / (n * n) - 10)) * 10;
    };
    let mejor = 0, min = Infinity;
    for (let i = 0; i < 8; i++) { aplica(i); formato(i); const p = pena(); if (p < min) { min = p; mejor = i; } aplica(i); }
    aplica(mejor); formato(mejor);
    return m;
  }

  // SVG con margen blanco de 4 módulos
  function svg(texto, tam = 240, color = '#12305c') {
    const m = matriz(texto), n = m.length, t = n + 8; let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${tam}" height="${tam}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="${color}"/></svg>`;
  }
  window.QR = { matriz, svg };
})();
