// SAAC Med · caras con las imágenes de Santiago Díaz Fandiño (© 2026): sus láminas del 27-12-2026,
// separadas en capas (expresión con su piel, pelo, barba y complementos) y colocadas por los ojos.
// Las animaciones del cuerpo, los gestos y las escenas siguen siendo las de la app.
(function () {
  let CAPAS = null;
  try { const x = new XMLHttpRequest(); x.open('GET', 'img/caras/gen/capas.json?v=37', false); x.send(); if (x.status === 200) CAPAS = JSON.parse(x.responseText); } catch (e) { CAPAS = null; }
  if (!CAPAS) return;
  let nClip = 0;
  const n = (v) => Math.round(v * 10) / 10;
  const PIELES = ['#FFE3CD', '#F8CFAF', '#EBB68A', '#D9A069', '#C48550', '#9D673B', '#7E4C2B', '#5F351D'];
  const ALIAS = { contento: 'feliz', calma: 'tranquila', pena: 'triste', mueca: 'dolor' };
  const VCAPA = { comp_bigote_fino: 38, comp_bigote_grueso: 38 }; // láminas retocadas (sin cejas ni pestañas sueltas)
  const img = (clave, R, extra = '') => {
    const c = CAPAS[clave]; if (!c) return '';
    return `<image href="img/caras/gen/${clave}.webp?v=${VCAPA[clave] || 37}" x="${n(c[0] * R)}" y="${n(c[1] * R)}" width="${n(c[2] * R)}" height="${n(c[3] * R)}" preserveAspectRatio="none"${extra}/>`;
  };
  // Tinte del pelo: luminancia del pelo original × color pedido.
  const filtros = new Set();
  function filtroPelo(hex, L0 = 0.27) {
    const h = (hex || '').replace('#', '');
    if (h.length < 6) return '';
    const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const k = c.map((v) => Math.min(4, v / L0).toFixed(3));
    const id = 'tp' + h + (L0 === 0.27 ? '' : 'i');
    filtros.add(id);
    return { id, def: `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map((i) => `${(0.299 * k[i]).toFixed(3)} ${(0.587 * k[i]).toFixed(3)} ${(0.114 * k[i]).toFixed(3)} 0 0`).join(' ')} 0 0 0 1 0"/></filter>` };
  }
  // Tinte de pelo y barba: color pedido + las luces y sombras del dibujo alrededor de su brillo medio
  // (así el rubio, el canoso y el rapado no se queman ni quedan planos)
  const LMED = { pelo_afro: 0.215, pelo_hiyab: 0.324, pelo_rapado: 0.375, pelo_cresta: 0.242, peloat_flequillo: 0.191, peloat_hiyab: 0.233, peloat_largo: 0.196, peloat_media: 0.195, peloat_ondulado: 0.2 };
  function tintePelo(hex, clave) {
    const h = (hex || '').replace('#', '');
    if (h.length < 6) return '';
    const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const lc = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], L0 = LMED[clave] || 0.255;
    const g = lc > 0.55 ? 1.0 : 1.25; // los claros, menos contraste
    const id = 'tq' + h + Math.round(L0 * 1000);
    const fila = (v) => `${(0.299 * g).toFixed(3)} ${(0.587 * g).toFixed(3)} ${(0.114 * g).toFixed(3)} 0 ${(v - g * L0).toFixed(3)}`;
    return { id, def: `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${c.map(fila).join(' ')} 0 0 0 1 0"/></filter>` };
  }
  const BARBA = { sombra: 'barba_sombra', corta: 'barba_sombra', completa: 'barba_completa', larga: 'barba_larga', perilla: 'barba_completa', chivo: 'barba_sombra' };
  // dónde empieza la boca de cada expresión (en R, medido en las láminas)
  const BOCA = { abierta: 0.36, aburre: 0.48, cansado: 0.48, dolor: 0.395, dormido: 0.47, duda: 0.43, enfado: 0.435, feliz: 0.36, llora: 0.375, mareo: 0.455, nauseas: 0.375, nervios: 0.405, sonrisa: 0.415, sorpresa: 0.375, susto: 0.38, tapada: 0.425, tranquila: 0.485, triste: 0.455, verguenza: 0.45, vomito: 0.33 };
  const MAN = { x0: 0.3, y0: 0.5 }, PER = { cy: 0.62, rx: 0.34, ry: 0.36 }, CHI = { cy: 0.8, rx: 0.2, ry: 0.17 };
  // o: { piel (hex o índice), exp, pelo, colorPelo, barba, bigote, colorBarba, acc }
  function cabeza(o = {}, R = 40) {
    let pi = typeof o.piel === 'number' ? o.piel : PIELES.indexOf(String(o.piel || '').toUpperCase());
    if (pi < 0) pi = 2;
    let e = ALIAS[o.exp] || o.exp || 'sonrisa';
    if (!CAPAS[`exp_${e}_p${pi}`]) e = 'sonrisa';
    // melenas: pelo de detrás, antes que la cara
    let s = '';
    if (o.pelo && CAPAS['peloat_' + o.pelo] && !((o.acc || {}).gorro || (o.acc || {}).gorra)) { const f = o.pelo === 'hiyab' ? '' : tintePelo(o.colorPelo, 'peloat_' + o.pelo); s += f ? `<defs>${f.def}</defs>` + img('peloat_' + o.pelo, R, ` filter="url(#${f.id})"`) : img('peloat_' + o.pelo, R); }
    // cuello (después del pelo de detrás y antes de la cara): lados perfilados y escote curvo, sin rayas arriba ni abajo
    if (o.cuello) { const { y0, yb, borde } = o.cuello, X = (v) => n(v * R), xc = 0.255;
      s += `<path d="M ${X(-xc)} ${X(y0)} L ${X(-xc)} ${X(yb)} Q 0 ${X(yb + 0.16)} ${X(xc)} ${X(yb)} L ${X(xc)} ${X(y0)} Z" fill="${PIELES[pi]}"/>` +
        `<path d="M ${X(-xc)} ${X(y0)} V ${X(yb + 0.01)} M ${X(xc)} ${X(y0)} V ${X(yb + 0.01)}" stroke="${borde}" stroke-width="${Math.max(0.6, R * 0.022).toFixed(2)}" stroke-linecap="round" fill="none"/>`; }
    // la cara se recorta justo bajo la barbilla: el trocito de cuello de la lámina (corte recto) no se ve; el cuello lo pone el cuerpo
    { const id = 'cb' + (++nClip); s += `<defs><clipPath id="${id}"><rect x="${n(-2 * R)}" y="${n(-2 * R)}" width="${n(4 * R)}" height="${n(2.78 * R)}"/></clipPath></defs>` + img(`exp_${e}_p${pi}`, R, ` clip-path="url(#${id})"`); }
    // color de ojos: se tiñe el iris de la lámina (marrón = el original)
    const oj = String(o.ojos || '').toLowerCase();
    if (oj && !['#5a3a1e', '#3b2414', '#4a2c17'].includes(oj) && CAPAS['iris_' + e]) {
      const f = filtroPelo(oj, 0.24);
      if (f) s += `<defs>${f.def}</defs>` + img('iris_' + e, R, ` filter="url(#${f.id})"`);
    }
    // cejas: capa aparte de la lámina; color (colorCejas o, si no hay, uno según la piel) y grosor
    // arrugas (personas mayores): frente, patas de gallo, surcos junto a la nariz y bolsas; del tono de la piel
    if (o.arrugas) {
      const mu = o.arrugas === 'muchas', hp = PIELES[pi].replace('#', '');
      const col = '#' + [0, 2, 4].map((i) => Math.round(parseInt(hp.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0')).join('');
      const X = (v) => n(v * R);
      let d = '';
      [-0.36, -0.45, -0.54].slice(0, mu ? 3 : 2).forEach((y, i) => { const a = 0.3 - i * 0.03; d += `M ${X(-a)} ${X(y)} Q 0 ${X(y - 0.05)} ${X(a)} ${X(y)} `; });
      [-1, 1].forEach((sg) => {
        d += `M ${X(sg * 0.6)} ${X(-0.03)} L ${X(sg * 0.7)} ${X(-0.08)} M ${X(sg * 0.61)} ${X(0.04)} L ${X(sg * 0.72)} ${X(0.04)} `;
        if (mu) d += `M ${X(sg * 0.6)} ${X(0.1)} L ${X(sg * 0.69)} ${X(0.15)} M ${X(sg * 0.2)} ${X(0.2)} Q ${X(sg * 0.34)} ${X(0.27)} ${X(sg * 0.48)} ${X(0.2)} `;
        d += `M ${X(sg * 0.19)} ${X(0.36)} Q ${X(sg * 0.31)} ${X(0.5)} ${X(sg * 0.27)} ${X(mu ? 0.68 : 0.62)} `;
      });
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${Math.max(0.6, R * (mu ? 0.026 : 0.022)).toFixed(2)}" stroke-linecap="round" opacity="${mu ? 0.75 : 0.55}"/>`;
    }
    if (CAPAS['ceja_' + e]) {
      let cc = o.colorCejas || (pi >= 5 ? '#22150d' : '#7a4a2c');
      // contraste con la piel: en pieles oscuras las cejas se oscurecen hasta verse
      const lumH = (x) => { const v = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255); return 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]; };
      const lp = lumH(PIELES[pi]), lc = lumH(cc);
      if (lc > lp * 0.5 && lc < lp * 1.15) { const f = (lp * 0.45) / Math.max(lc, 0.01); cc = '#' + [1, 3, 5].map((i) => Math.round(parseInt(cc.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join(''); }
      const h = cc.replace('#', '');
      const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
      const k = c.map((v) => Math.min(4, v / 0.4).toFixed(3));
      const mo = { finas: ['erode', 0.012], gruesas: ['dilate', 0.02], pobladas: ['dilate', 0.036] }[o.cejas];
      const id = 'cj' + h + (o.cejas || 'n') + Math.round(R);
      const mat = `<feColorMatrix in="${mo ? 'g' : 'SourceGraphic'}" type="matrix" values="${[0, 1, 2].map((i) => `${(0.299 * k[i]).toFixed(3)} ${(0.587 * k[i]).toFixed(3)} ${(0.114 * k[i]).toFixed(3)} 0 0`).join(' ')} 0 0 0 1 0"/>`;
      const def = `<filter id="${id}" color-interpolation-filters="sRGB" x="-20%" y="-50%" width="140%" height="200%">${mo ? `<feMorphology operator="${mo[0]}" radius="${Math.max(0.35, R * mo[1]).toFixed(2)}" result="g"/>` : ''}${mat}</filter>`;
      s += `<defs>${def}</defs>` + img('ceja_' + e, R, ` filter="url(#${id})"`);
    }
    const a = o.acc || {};
    const tinte = (col, clave) => { const f = tintePelo(col, clave); return f ? `<defs>${f.def}</defs>` + img(clave, R, ` filter="url(#${f.id})"`) : img(clave, R); };
    // barbas: la lámina de «tres días» vino del color de la piel y el recorte la perdió; todas salen de la completa (o la larga):
    // de tres días y corta, la misma forma más tenue; perilla (bigote y barbilla) y de chivo (solo barbilla), recortadas
    if (o.barba && BARBA[o.barba]) {
      const b = o.barba, g = tinte(o.colorBarba || o.colorPelo, b === 'larga' ? 'comp_barba_larga' : 'comp_barba_completa');
      // máscara con la silueta de la cara (la lámina en blanco): lo tenue no asoma por debajo de la barbilla
      const mk = () => { const id = 'mb' + (++nClip); return { id, def: `<filter id="${id}f" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="${n(-2 * R)}" y="${n(-2 * R)}" width="${n(4 * R)}" height="${n(2.78 * R)}">${img(`exp_${e}_p${pi}`, R, ` filter="url(#${id}f)"`)}</mask>` }; };
      if (b === 'sombra' || b === 'corta') { const m = mk(); s += `<defs>${m.def}</defs><g mask="url(#${m.id})" opacity="${b === 'sombra' ? 0.3 : 0.62}">${g}</g>`; }
      else if (b === 'perilla' || b === 'chivo') {
        const id = 'cbb' + (++nClip), X = (v) => n(v * R);
        const forma = b === 'perilla' ? `<ellipse cx="0" cy="${X(PER.cy)}" rx="${X(PER.rx)}" ry="${X(PER.ry)}"/>` : `<ellipse cx="0" cy="${X(CHI.cy)}" rx="${X(CHI.rx)}" ry="${X(CHI.ry)}"/>`;
        s += `<defs><clipPath id="${id}">${forma}</clipPath></defs><g clip-path="url(#${id})">${g}</g>`;
      } else s += g;
    }
    if (o.bigote) {
      // el bigote no tapa la boca: si la expresión abre la boca más arriba, se achata desde su borde de arriba (bajo la nariz)
      const fino = o.bigote === 'fino', arriba = fino ? 0.329 : 0.302, alto = fino ? 0.144 : 0.241;
      const sy = Math.max(0.5, Math.min(1, ((BOCA[e] || 0.45) + 0.045 - arriba) / alto));
      s += `<g transform="translate(0 ${n(arriba * R)}) scale(1 ${sy.toFixed(3)}) translate(0 ${n(-arriba * R)})">`;
      s += tinte(o.colorBarba || o.colorPelo, fino ? 'comp_bigote_fino' : 'comp_bigote_grueso');
      // manubrio: el grueso con las puntas enroscadas hacia arriba
      if (o.bigote === 'manubrio') { const X = (v) => n(v * R), col = o.colorBarba || o.colorPelo || '#3b2414';
        s += [-1, 1].map((k) => `<path d="M ${X(k * MAN.x0)} ${X(MAN.y0)} Q ${X(k * (MAN.x0 + 0.13))} ${X(MAN.y0 + 0.04)} ${X(k * (MAN.x0 + 0.15))} ${X(MAN.y0 - 0.1)} Q ${X(k * (MAN.x0 + 0.15))} ${X(MAN.y0 - 0.16)} ${X(k * (MAN.x0 + 0.09))} ${X(MAN.y0 - 0.14)}" fill="none" stroke="${col}" stroke-width="${Math.max(1, R * 0.055).toFixed(2)}" stroke-linecap="round"/>`).join(''); }
      s += '</g>';
    }
    // con gorra o gorro se quita el pelo de arriba: solo asoma lo que cae por debajo (melenas, coletas, trenzas)
    const tapa = a.gorro || a.gorra;
    if (o.pelo && o.pelo !== 'calvo' && o.pelo !== 'hiyab') {
      if (!tapa) s += o.pelo === 'cresta' ? `<g opacity="0.42" transform="translate(0 ${n(0.2 * R)}) scale(0.88) translate(0 ${n(-0.2 * R)})">${tinte(o.colorPelo, 'pelo_rapado')}</g>` + tinte(o.colorPelo, 'pelo_cresta') : tinte(o.colorPelo, 'pelo_' + o.pelo); // la cresta lleva los lados rapados
      else if (['largo', 'ondulado', 'media', 'trenzas', 'coleta', 'coletas', 'rizado', 'flequillo'].includes(o.pelo)) {
        const id = 'cp' + (++nClip);
        s += `<defs><clipPath id="${id}"><rect x="${n(-2 * R)}" y="${n(-0.42 * R)}" width="${n(4 * R)}" height="${n(4 * R)}"/></clipPath></defs><g clip-path="url(#${id})">${tinte(o.colorPelo, 'pelo_' + o.pelo)}</g>`;
      }
    } else if (o.pelo === 'hiyab' && !tapa) s += img('pelo_hiyab', R);
    if (a.mascarilla) s += img('comp_mascarilla', R);
    if (a.gafas) s += img('comp_gafas', R);
    if (a.gafasSol) s += [-1, 1].map((sx) => `<ellipse cx="${n(sx * 0.34 * R)}" cy="${n(0.05 * R)}" rx="${n(0.24 * R)}" ry="${n(0.19 * R)}" fill="#2b3640"/>`).join('') + img('comp_gafasSol', R);
    if (a.gorro) s += img('comp_gorro', R);
    else if (a.gorra) s += img('comp_gorra', R);
    if (a.cascos) s += img('comp_cascos', R);
    // complementos dibujados (no venían en la lámina), ajustados a la geometría de las imágenes
    const ca = o.colorAcc || '#e94f37';
    const os = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
    const P = (v) => n(v * R);
    if (a.pecas) for (const [x, y] of [[-0.5, 0.2], [-0.42, 0.26], [-0.56, 0.28], [-0.47, 0.33], [0.5, 0.2], [0.42, 0.26], [0.56, 0.28], [0.47, 0.33]]) s += `<circle cx="${P(x)}" cy="${P(y)}" r="${P(0.018)}" fill="#8a5233" opacity=".55"/>`;
    if (a.pendientes) for (const sx of [-1, 1]) s += `<circle cx="${P(sx * 0.86)}" cy="${P(0.33)}" r="${P(0.045)}" fill="#f2c94c" stroke="#b8901c" stroke-width="${P(0.012)}"/>`;
    if (a.audifono) s += `<path d="M ${P(0.9)} ${P(-0.12)} q ${P(0.13)} ${P(0.12)} ${P(0.04)} ${P(0.42)}" stroke="#d9b38c" stroke-width="${P(0.07)}" fill="none" stroke-linecap="round"/><circle cx="${P(0.84)} " cy="${P(0.12)}" r="${P(0.04)}" fill="#b98c5e"/>`;
    if (a.diadema && !tapa) s += `<path d="M ${P(-0.84)} ${P(-0.28)} Q 0 ${P(-1.48)} ${P(0.84)} ${P(-0.28)}" stroke="${os(ca, 0.7)}" stroke-width="${P(0.1)}" fill="none" stroke-linecap="round"/><path d="M ${P(-0.84)} ${P(-0.28)} Q 0 ${P(-1.48)} ${P(0.84)} ${P(-0.28)}" stroke="${ca}" stroke-width="${P(0.07)}" fill="none" stroke-linecap="round"/>`;
    if (a.lazo && !tapa) s += `<g transform="translate(${P(0.55)} ${P(-0.88)}) rotate(-15)"><path d="M 0 0 L ${P(-0.26)} ${P(-0.17)} L ${P(-0.26)} ${P(0.17)} Z M 0 0 L ${P(0.26)} ${P(-0.17)} L ${P(0.26)} ${P(0.17)} Z" fill="${ca}" stroke="${os(ca, 0.65)}" stroke-width="${P(0.02)}" stroke-linejoin="round"/><circle r="${P(0.07)}" fill="${os(ca, 0.8)}" stroke="${os(ca, 0.65)}" stroke-width="${P(0.02)}"/></g>`;
    if (o.tapones) for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.06)}" cy="${n(R * 0.36)}" rx="${n(R * 0.05)}" ry="${n(R * 0.04)}" fill="#fff" stroke="#b0b7c3" stroke-width="${n(R * 0.012)}"/>`;
    const FORMA = { ovalada: [0.88, 1.07], cuadrada: [1.1, 0.95] }[o.forma];
    if (FORMA) s = `<g transform="translate(0 ${n(0.03 * R)}) scale(${FORMA[0]} ${FORMA[1]}) translate(0 ${n(-0.03 * R)})">${s}</g>`;
    return s;
  }
  window.CARAIMG = { cabeza, CAPAS };
})();
