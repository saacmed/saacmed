// SAAC Pol · comunicación aumentativa con la policía, dentro de SAAC Med.
// Adapta a pantalla el cuaderno «Comunicación con pictogramas para situaciones de emergencia y en comisaría»
// (Policía Nacional y ARASAAC): mismas secuencias (letras A-N) y mismos números, para poder citarlos en el atestado.
// Aquí la persona señala en la tablet, el autor se va dibujando como un retrato y al final sale la denuncia.
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const PIEL6 = [[1, 7], [2, 6], [3, 4], [4, 3], [5, 1], [6, 0]]; // número de la tarjeta → tono de piel del personaje (de oscuro a claro)
  const PALETA = [[1, '#1d1d1d', 'negro'], [2, '#5b3a1e', 'marrón'], [3, '#e67e22', 'naranja'], [4, '#8e1b1b', 'granate'], [5, '#ffffff', 'blanco'], [6, '#9e9e9e', 'gris'], [7, '#f2c94c', 'amarillo'], [8, '#e53935', 'rojo'], [9, '#27ae60', 'verde'], [10, '#1e63d8', 'azul'], [11, '#e040c8', 'rosa']];
  const hex = (n) => (PALETA.find((y) => y[0] === n) || [])[1];
  const DELITO = [1, 2, 3, 4, 5, 6, 7];

  // Pictogramas del cuaderno (autor: Sergio Palao; origen: ARASAAC, arasaac.org; licencia CC BY-NC-SA; propiedad: Gobierno de Aragón)
  const PIC = 'img/arasaac/pol/';
  const CON_PIC = { A: [1, 2, 3], A2: [4, 5, 6, 7, 8], B: [3, 4, 5, 6], E: 12, F: 2, H: 8, I: 5, J: 18, K: 17, L: 12, M: 10, N: 8 };
  const picto = (ref, n) => { const c = CON_PIC[ref]; return c && typeof n === 'number' && (Array.isArray(c) ? c.includes(n) : n <= c) ? `${PIC}${ref}_${n}.png` : ''; };
  const enPicto = () => CUAD.enPicto();
  const img = (k, cls = 'cq-picto') => `<img class="${cls}" src="${PIC}${k}.png" alt="">`;
  const ilus = (k, tam) => (enPicto() ? img(k) : POLANIM.frase(k) || ICO.h('shield', tam || 64));
  // ---------- Retrato del autor: se construye con lo señalado en I, J y K ----------
  function retrato(run, forzar) {
    const r = Object.assign({}, run.r), col = run.col || {};
    const tiene = (ref, n) => (r[ref] || []).includes(n) || (forzar && forzar[0] === ref && forzar[1] === n);
    const c = (ref, n) => hex(((col[ref] || {})[n]));
    const p = { id: 'autor', papel: 'acomp', nombre: '', edad: 'adulto', sexo: 'nino', piel: 2, cara: 'ovalada', pelo: 'corto', colorPelo: '#8d99a0', ojos: '#5a3a1e', superior: 'camiseta', colorSup: '#cfd8dc', estampado: '', inferior: 'largo', colorInf: '#78909c', zapatos: '#546e7a', colorAcc: '#546e7a', acc: {}, barba: '', bigote: '', complexion: 'normal' };
    if (tiene('I', 2)) { p.sexo = 'nina'; p.pelo = 'largo'; }
    const pi = (r.IP || []).find((n) => typeof n === 'number'); if (pi) p.piel = (PIEL6.find((y) => y[0] === pi) || [0, 2])[1];
    if (tiene('K', 1)) p.edad = 'adolescente';
    if (tiene('K', 3)) { p.edad = 'mayor'; p.arrugas = 'pocas'; p.colorPelo = '#c7c4bd'; }
    if (tiene('K', 6)) p.complexion = 'grande';
    if (tiene('K', 7)) p.complexion = 'delgado';
    [[8, 'corto'], [9, 'largo'], [10, 'rizado'], [11, 'calvo']].forEach(([n, pelo]) => { if (tiene('K', n)) { p.pelo = pelo; if (c('K', n)) p.colorPelo = c('K', n); } });
    if (tiene('K', 12)) { p.bigote = 'grueso'; if (c('K', 12)) p.colorBarba = c('K', 12); }
    if (tiene('K', 13)) { p.barba = 'completa'; if (c('K', 13)) p.colorBarba = c('K', 13); }
    if (tiene('K', 14)) { p.barba = 'perilla'; if (c('K', 14)) p.colorBarba = c('K', 14); }
    if (tiene('K', 16) && c('K', 16)) p.ojos = c('K', 16);
    if (tiene('K', 17)) p.acc.gafas = true;
    [[2, 'camiseta'], [8, 'camisa'], [9, 'sudadera'], [15, 'chubasquero']].forEach(([n, s]) => { if (tiene('J', n)) { p.superior = s; if (c('J', n)) p.colorSup = c('J', n); } });
    [[1, 'largo'], [13, 'corto'], [7, 'falda'], [3, 'chandal']].forEach(([n, s]) => { if (tiene('J', n)) { p.inferior = s; if (c('J', n)) p.colorInf = c('J', n); if (n === 3) { if (!tiene('J', 2) && !tiene('J', 8) && !tiene('J', 15)) p.superior = 'sudadera'; if (c('J', 3)) p.colorSup = c('J', 3); } } });
    [4, 10, 16].forEach((n) => { if (tiene('J', n) && c('J', n)) p.zapatos = c('J', n); });
    if (tiene('J', 11)) { p.acc.gorra = true; if (c('J', 11)) p.colorAcc = c('J', 11); }
    if (tiene('J', 14)) p.acc.mascarilla = true;
    if (tiene('J', 6)) p.acc.pendientes = true;
    if (tiene('J', 5)) { p.acc.gorro = true; p.acc.mascarilla = true; p.colorAcc = c('J', 5) || '#1d1d1d'; }
    return p;
  }
  // Dibujo del retrato: empieza como silueta gris y se va llenando; la talla (alto/bajo) se ve contra una marca de altura media,
  // y encima van los rasgos que el personaje no trae: patillas, piercing en la nariz, pañuelo y tatuaje.
  function retratoSvg(run, w, h, forzar) {
    const r = run.r || {}, col = run.col || {}, p = retrato(run, forzar);
    const tiene = (ref, n) => (r[ref] || []).includes(n) || (forzar && forzar[0] === ref && forzar[1] === n);
    const c = (ref, n) => hex(((col[ref] || {})[n]));
    const sabe = forzar || ['I', 'IP', 'K', 'J'].some((k) => (r[k] || []).some((n) => typeof n === 'number'));
    const g = AV.geometria(p, {}), F = AV.cara(p), R = F.radio, cy = g.headY + F.centro[1], alt = AV.puntos(p, {}).altura;
    const talla = tiene('K', 4) ? 1.12 : tiene('K', 5) ? 0.84 : 1, gr = h > 200, base = (h - (gr ? 46 : 12)) / (alt * 1.12), k = base * talla, y0 = gr ? h - 14 : h - 3;
    const pelo = p.colorPelo;
    let ex = '';
    if (tiene('K', 15)) ex += [-1, 1].map((s) => `<rect x="${s * F.oreja[0] * 0.7 - R * 0.09}" y="${g.headY + F.ojo[1] - R * 0.12}" width="${R * 0.18}" height="${R * 0.7}" rx="${R * 0.08}" fill="${pelo}"/>`).join('');
    if (tiene('J', 12)) ex += `<circle cx="${R * 0.13}" cy="${g.headY + F.nariz[1] + R * 0.02}" r="${R * 0.09}" fill="none" stroke="#607d8b" stroke-width="${R * 0.05}"/>`;
    if (tiene('J', 17)) { const y = cy - R * 0.42, cp = c('J', 17) || '#78909c'; ex += `<path d="M ${-R * 1.04} ${y} Q 0 ${y - R * 1.75} ${R * 1.04} ${y} Q 0 ${y - R * 0.42} ${-R * 1.04} ${y} Z" fill="${cp}" stroke="${AV.osc(cp, 0.75)}" stroke-width="${R * 0.03}"/><path transform="translate(${R},${y})" d="M 0 0 l ${R * 0.5} ${R * 0.2} l ${-R * 0.3} ${R * 0.14} Z M 0 0 l ${R * 0.34} ${R * 0.5} l ${-R * 0.3} ${-R * 0.1} Z" fill="${cp}"/>`; }
    if (tiene('J', 18)) { const x = g.tw + g.aw / 2 - 3, y = g.shY + g.armL * 0.72, s = g.aw * 0.5, ct = c('J', 18) || '#263238'; ex += `<path d="M ${x - s} ${y} q ${s * 0.5} ${-s} ${s} 0 q ${s * 0.5} ${s} ${s} 0 M ${x - s * 0.7} ${y + s * 0.9} l ${s * 1.4} 0 M ${x} ${y - s * 0.9} v ${s * 2.4}" fill="none" stroke="${ct}" stroke-width="${s * 0.32}" stroke-linecap="round"/>`; }
    const dib = AV.dibujar(p, { boca: 'tranquila', sinAyudas: true }) + ex;
    const yM = y0 - alt * base, yT = y0 - alt * k;
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="pol-gris" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.69  0 0 0 0 0.73  0 0 0 1 0"/></filter></defs>` +
      (gr ? `<rect x="0" y="${h - 14}" width="${w}" height="14" fill="#e3e9ef"/>` : '') +
      (talla !== 1 ? `<line x1="8" y1="${yM}" x2="${w - 8}" y2="${yM}" stroke="#b0bec5" stroke-width="2" stroke-dasharray="5 5"/>${gr ? `<text x="${w - 8}" y="${yM - 5}" text-anchor="end" font-size="11" font-weight="700" fill="#90a4ae">altura media</text>` : ''}` +
        `<path d="M 16 ${yM} L 16 ${yT} m -5 ${talla > 1 ? 7 : -7} l 5 ${talla > 1 ? -7 : 7} l 5 ${talla > 1 ? 7 : -7}" fill="none" stroke="#e67e22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
      `<g transform="translate(${w / 2},${y0}) scale(${k})"${sabe ? '' : ' filter="url(#pol-gris)"'}>${dib}</g>` +
      (sabe ? '' : `<text x="${w / 2}" y="${h * 0.42}" text-anchor="middle" font-size="${h * 0.2}" font-weight="900" fill="#fff" opacity="0.9">?</text>`) + `</svg>`;
  }
  const mini = (ref, n) => (ctx, r, run) => retratoSvg({ r: {}, col: {} }, 110, 140, [ref, n]);
  // rasgos señalados, en palabras, debajo del dibujo
  const rasgos = (run) => { const out = []; ['I', 'K', 'J'].forEach((ref) => { const pn = PANT.find((x) => x.ref === ref); (run.r[ref] || []).forEach((n) => { const o = pn && pn.ops.find((y) => y.n === n); if (!o) return; const h = hex(((run.col || {})[ref] || {})[n]); out.push(`<span class="pol-rasgo">${h ? `<i style="background:${h}"></i>` : ''}${C().esc(o.t)}</span>`); }); }); return out.join(''); };
  const lado = (r, run) => `<h3>Así era</h3><div class="pol-retrato">${retratoSvg(run, 240, 330)}</div><div class="pol-rasgos">${rasgos(run)}</div><p class="sub">Se va dibujando con lo que señalas. Lo que no sepas se queda en gris.</p>`;
  const delito = (r) => (r.E || []).some((n) => DELITO.includes(n));

  const PANT = [
    { ref: 'HOLA', tipo: 'info', t: 'Hola. Soy policía.', rapidas: [],
      dib: () => `<span class="cq-ilus">${ilus('policia')}</span>`,
      html: () => `<p class="cq-grande">Estamos aquí para ayudarte.</p><p class="cq-grande">Tranquilo. Tranquila.</p><p>Vamos a hablar con dibujos. Tú tocas el dibujo que quieras. No hay prisa.</p>` },
    { ref: 'A', letra: 'A', t: '¿Cómo estás?', excl: [1],
      ops: [{ n: 1, t: 'Estoy bien', cara: 'sonrisa' }, { n: 2, t: 'Estoy mal', cara: 'triste' }, { n: 3, t: 'Necesito asistencia médica', acta: 'necesita asistencia médica' }],
      rapidas: ['nose'] },
    { ref: 'A2', letra: 'A', t: '¿Cómo te sientes?', sub: 'Puedes tocar varias.', multi: true, si: (r) => !(r.A || []).includes(1),
      ops: [{ n: 4, t: 'Triste', cara: 'llora' }, { n: 5, t: 'Con vergüenza', cara: 'verguenza' }, { n: 6, t: 'Con miedo', cara: 'susto' }, { n: 7, t: 'Con nervios', cara: 'nervios' }, { n: 8, t: 'Con enfado', cara: 'enfado' }] },
    { ref: 'B', letra: 'B', t: '¿A quién llamamos?', sub: 'Vamos a llamar a alguien para que venga contigo.', multi: true,
      ops: [{ n: 3, t: 'A mi familia', ico: 'users' }, { n: 4, t: 'A mis amigas o amigos', ico: 'smile' }, { n: 5, t: 'A mi casa', ico: 'house' }, { n: 6, t: 'A otra persona', ico: 'user' }] },
    { ref: 'E', letra: 'E', t: '¿Qué te ha pasado?', sub: 'Puedes tocar varias.', multi: true, cls: 'cq-4',
      ops: [{ n: 1, t: 'Me han agredido', ico: 'hand-fist' }, { n: 2, t: 'Me han insultado o amenazado', ico: 'megafono' }, { n: 3, t: 'He discutido', ico: 'angry' }, { n: 4, t: 'Me han asaltado', ico: 'pistola' },
        { n: 5, t: 'Me han quitado algo', ico: 'wallet', acta: 'le han sustraído algo' }, { n: 6, t: 'Han tratado de abusar de mí', ico: 'ban' }, { n: 7, t: 'Me han robado en internet', ico: 'globe' }, { n: 8, t: 'Me he escapado', ico: 'door-open' },
        { n: 9, t: 'Estoy perdido o perdida', ico: 'map-pin' }, { n: 10, t: 'Me he caído', ico: 'bandage' }, { n: 11, t: 'Quiero renovar documentos', ico: 'id-card' }, { n: 12, t: 'He perdido algo', ico: 'key' }],
      aviso: (r) => ((r.E || []).includes(6) ? `<div class="cq-aviso">${ICO.h('hand-heart', 24)}<div>Si es una agresión sexual, o quien cuenta es un niño o una niña, hay un <a href="#protege">protocolo especial</a> para contarlo en privado y sin prisa.</div></div>` : '') },
    { ref: 'F', letra: 'F', t: '¿Quieres denunciar?', si: delito, rapidas: ['nose'],
      ops: [{ n: 1, t: 'Sí', ico: 'check' }, { n: 2, t: 'No', ico: 'x' }] },
    { ref: 'G', letra: 'G', tipo: 'info', t: 'Recuerda', si: delito, rapidas: [],
      html: () => `<ul class="cq-reglas con-ilus"><li><span class="cq-ilus">${ilus('verdad')}</span><b>Tengo que contar la verdad.</b></li><li><span class="cq-ilus">${ilus('pregunto')}</span><b>Si algo no lo entiendo, pregunto.</b></li><li><span class="cq-ilus">${ilus('nose')}</span><b>Si no lo sé, digo «no lo sé».</b></li></ul>` },
    { ref: 'H', letra: 'H', t: '¿Dónde ha pasado?', si: (r) => delito(r) || (r.E || []).includes(10), cls: 'cq-4',
      ops: [{ n: 1, t: 'En casa', ico: 'house' }, { n: 2, t: 'En el centro educativo', ico: 'school' }, { n: 3, t: 'En el parque', ico: 'trees' }, { n: 4, t: 'En un bar o discoteca', ico: 'copa' },
        { n: 5, t: 'En la calle', ico: 'calle' }, { n: 6, t: 'En un centro comercial', ico: 'store' }, { n: 7, t: 'En un cajero', ico: 'cajero' }, { n: 8, t: 'En otro lugar', ico: 'map-pin' }] },
    { ref: 'I', letra: 'I', t: '¿Quién ha sido?', sub: 'Puedes tocar varias.', multi: true, si: delito, lado,
      ops: [{ n: 1, t: 'Un hombre', dib: mini('I', 1) }, { n: 2, t: 'Una mujer', dib: mini('I', 2) }, { n: 3, t: 'Alguien de mi familia', ico: 'house' }, { n: 4, t: 'Un amigo o una amiga', ico: 'users' }, { n: 5, t: 'Alguien que no conozco', ico: 'user-x' }] },
    { ref: 'IP', letra: 'I', t: 'Indica el color de la piel', si: (r) => delito(r) && !(r.I || []).includes('nose'), lado, cls: 'cq-6',
      ops: PIEL6.map(([n, i]) => ({ n, t: String(n), hex: AV.PIEL[i] })) },
    { ref: 'K', letra: 'K', t: '¿Cómo era?', sub: 'Toca todo lo que recuerdes. Después puedes indicar el color del pelo, de la barba o de los ojos.', multi: true, si: (r) => delito(r) && !(r.I || []).includes('nose'), lado, cls: 'cq-5',
      color: { t: 'Indica el color', paleta: PALETA, por: 'item', solo: [8, 9, 10, 12, 13, 14, 16] },
      ops: [{ n: 1, t: 'Joven', dib: mini('K', 1) }, { n: 2, t: 'Adulto', dib: mini('K', 2) }, { n: 3, t: 'Mayor', dib: mini('K', 3) }, { n: 4, t: 'Alto', dib: mini('K', 4) }, { n: 5, t: 'Bajo', dib: mini('K', 5) }, { n: 6, t: 'Grueso', dib: mini('K', 6) }, { n: 7, t: 'Delgado', dib: mini('K', 7) },
        { n: 8, t: 'Pelo corto', dib: mini('K', 8) }, { n: 9, t: 'Pelo largo', dib: mini('K', 9) }, { n: 10, t: 'Pelo rizado', dib: mini('K', 10) }, { n: 11, t: 'Calvo', dib: mini('K', 11) },
        { n: 12, t: 'Bigote', dib: mini('K', 12) }, { n: 13, t: 'Barba', dib: mini('K', 13) }, { n: 14, t: 'Perilla', dib: mini('K', 14) }, { n: 15, t: 'Patillas', dib: mini('K', 15) }, { n: 16, t: 'Ojos (color)', ico: 'eye' }, { n: 17, t: 'Con gafas', dib: mini('K', 17) }] },
    { ref: 'J', letra: 'J', t: '¿Cómo iba vestido?', sub: 'Toca la ropa y después su color.', multi: true, si: (r) => delito(r) && !(r.I || []).includes('nose'), lado, cls: 'cq-6',
      color: { t: 'Indica el color', paleta: PALETA, por: 'item' },
      ops: [{ n: 1, t: 'Pantalón largo', dib: mini('J', 1) }, { n: 2, t: 'Camiseta de manga corta', dib: mini('J', 2) }, { n: 3, t: 'Chándal', dib: mini('J', 3) }, { n: 4, t: 'Zapatillas', ico: 'footprints' }, { n: 5, t: 'Pasamontañas', dib: mini('J', 5) }, { n: 6, t: 'Piercing en la oreja', ico: 'ear' },
        { n: 7, t: 'Falda', dib: mini('J', 7) }, { n: 8, t: 'Camiseta de manga larga', dib: mini('J', 8) }, { n: 9, t: 'Sudadera', dib: mini('J', 9) }, { n: 10, t: 'Zapatos', ico: 'footprints' }, { n: 11, t: 'Gorra', dib: mini('J', 11) }, { n: 12, t: 'Piercing en la nariz', dib: mini('J', 12) },
        { n: 13, t: 'Pantalón corto', dib: mini('J', 13) }, { n: 14, t: 'Mascarilla', dib: mini('J', 14) }, { n: 15, t: 'Abrigo', dib: mini('J', 15) }, { n: 16, t: 'Chanclas', ico: 'footprints' }, { n: 17, t: 'Pañuelo', dib: mini('J', 17) }, { n: 18, t: 'Tatuaje', dib: mini('J', 18) }] },
    { ref: 'L', letra: 'L', t: '¿Qué te han quitado?', sub: 'Puedes tocar varias.', multi: true, si: (r) => (r.E || []).some((n) => [4, 5, 7].includes(n)), cls: 'cq-4',
      ops: [{ n: 1, t: 'La cartera', ico: 'wallet' }, { n: 2, t: 'Dinero', ico: 'banknote' }, { n: 3, t: 'Joyas', ico: 'gem' }, { n: 4, t: 'El bolso', ico: 'shopping-bag' }, { n: 5, t: 'Los cascos', ico: 'cascos-musica' }, { n: 6, t: 'El móvil', ico: 'smartphone' },
        { n: 7, t: 'El patinete', ico: 'patinete' }, { n: 8, t: 'La bicicleta', ico: 'bike' }, { n: 9, t: 'Las zapatillas', ico: 'footprints' }, { n: 10, t: 'La mochila', ico: 'backpack' }, { n: 11, t: 'La sudadera', ico: 'shirt' }, { n: 12, t: 'Otra cosa', ico: 'circle-help' }] },
    { ref: 'M', letra: 'M', t: '¿Qué ha usado?', sub: 'Puedes tocar varias.', multi: true, si: (r) => (r.E || []).some((n) => [1, 2, 4, 6, 7].includes(n)), cls: 'cq-5',
      ops: [{ n: 1, t: 'El puño', ico: 'hand-fist' }, { n: 2, t: 'Un cuchillo', ico: 'cuchillo' }, { n: 3, t: 'Una botella', ico: 'botella' }, { n: 4, t: 'Un hacha', ico: 'hacha' }, { n: 5, t: 'Un palo', ico: 'palo' },
        { n: 6, t: 'Una jeringuilla', ico: 'syringe' }, { n: 7, t: 'Una pistola', ico: 'pistola' }, { n: 8, t: 'El correo electrónico', ico: 'mail' }, { n: 9, t: 'Internet', ico: 'globe' }, { n: 10, t: 'La voz', ico: 'megafono' }] },
    { ref: 'N', letra: 'N', t: '¿Cómo se ha ido?', si: (r) => delito(r) && !(r.E || []).every((n) => n === 7), multi: true, cls: 'cq-4',
      ops: [{ n: 1, t: 'Corriendo', ico: 'correr' }, { n: 2, t: 'En patinete', ico: 'patinete' }, { n: 3, t: 'En moto', ico: 'moto' }, { n: 4, t: 'En bicicleta', ico: 'bike' }, { n: 5, t: 'En autobús', ico: 'bus' }, { n: 6, t: 'En coche', ico: 'car' }, { n: 7, t: 'En monopatín', ico: 'monopatin' }, { n: 8, t: 'En tranvía o metro', ico: 'train' }] },
  ];

  // Lo que dice el agente: tarjetas grandes para enseñar mientras se habla
  const FRASES = [['policia', 'Hola. Soy policía.'], ['ayudar', 'Vamos a ayudarte.'], ['tranquilo', 'Tranquilo. Tranquila.'], ['espera', 'Espera un momento.'], ['llamar', 'Vamos a llamar.'], ['hablar', 'Vamos a hablar.'],
    ['casa', 'Te acompañamos a tu casa.'], ['comisaria', 'Vamos en el coche patrulla a la comisaría.'], ['ambulancia', 'Vamos en ambulancia al hospital.'], ['documento', '¿Llevas tu documento?'], ['gracias', '¡Gracias! Lo has hecho genial.'], ['091', 'Si necesitas ayuda, llama al 091.']];

  // ---------- La denuncia ----------
  const DATOS = [['dependencia', 'Dependencia'], ['diligencias', 'Atestado / diligencias n.º'], ['agente', 'Agente(s), carné profesional'], ['nombre', 'Denunciante: nombre y apellidos'], ['documento', 'Documento de identidad'], ['domicilio', 'Domicilio y teléfono'], ['apoyo', 'Persona de apoyo presente (nombre y relación)'], ['motivo', 'Dificultad de comunicación (autismo, discapacidad intelectual, idioma, edad, estado de shock…)']];
  function denuncia(run, guardada) {
    const L = (() => { const R0 = CUAD.run(); return lectorDe(run); })();
    const d = run.datos || {};
    const lista = (ref) => L.items(ref).map((x) => `<span data-notr>${x.cod ? `<b>${x.cod}</b> ` : ''}«${esc(window.T(x.t))}»${x.color ? ` (${window.T('color')} ${x.color.n}, ${esc(window.T(x.color.nombre))})` : ''}</span>`).join('; ');
    const rap = (ref) => ({ nose: 'responde «no lo sé»', nodigo: 'responde «no quiero decirlo»' }[L.rapida(ref)] || '');
    const fila = (ref, preg) => { const t = lista(ref) || rap(ref); return t ? `<tr><th>${preg}</th><td>${t}</td></tr>` : ''; };
    const f = new Date(run.fin || run.t0);
    const quiere = L.tiene('F', 1) ? 'SÍ desea denunciar' : L.tiene('F', 2) ? 'NO desea denunciar' : 'no consta';
    const campo = ([k, t]) => `<label class="den-campo"><span>${t}</span><input type="text" value="${esc(d[k] || '')}" oninput="POL.dato('${k}',this.value)"${guardada ? ' readonly' : ''}></label>`;
    const hayAutor = (run.r.I || []).some((n) => typeof n === 'number') || (run.r.K || []).length || (run.r.J || []).length;
    return `<div class="hoja-doc denuncia">${DOC.barra(guardada ? '' : `<button class="btn pri" onclick="POL.guardar(this)">${ICO.h('save', 22)}Guardar en este dispositivo</button>`)}
      <div class="den-cab"><span class="den-esc">${ICO.h('shield', 44)}</span><div><h2>Denuncia</h2><p>Recogida con apoyo de comunicación aumentativa y alternativa · SAAC Pol</p></div><div class="den-fecha">${f.toLocaleDateString((window.I18N && I18N.lang() !== 'es' ? I18N.lang() : 'es-ES'), { day: 'numeric', month: 'long', year: 'numeric' })}<br>${f.toLocaleTimeString((window.I18N && I18N.lang() !== 'es' ? I18N.lang() : 'es-ES'), { hour: '2-digit', minute: '2-digit' })} h</div></div>
      <section class="den-datos">${DATOS.map(campo).join('')}</section>
      <p class="den-nota">Las respuestas se han obtenido señalando tarjetas en pantalla. Cada respuesta se cita con la letra de la secuencia y el número de la tarjeta (por ejemplo, <b>E-1</b>), que coinciden con los del cuaderno «Comunicación con pictogramas para situaciones de emergencia y en comisaría».</p>
      <h3>Manifestación</h3>
      <table class="den-tabla">
        ${fila('A', 'A · ¿Cómo estás?')}${fila('A2', 'A · ¿Cómo te sientes?')}${fila('B', 'B · ¿A quién llamamos?')}${fila('E', 'E · ¿Qué te ha pasado?')}
        ${L.pant('F') && (run.r.F || []).length ? `<tr><th>F · ¿Quieres denunciar?</th><td><b>${quiere}</b></td></tr>` : ''}
        ${(run.r.F || []).length || delito(run.r) ? `<tr><th>G · Recuerda</th><td>Se le muestran las tres indicaciones: contar la verdad, preguntar si no entiende y decir «no lo sé» si no lo sabe.</td></tr>` : ''}
        ${fila('H', 'H · ¿Dónde ha pasado?')}${fila('I', 'I · ¿Quién ha sido?')}${fila('IP', 'I · Color de la piel')}${fila('K', 'K · ¿Cómo era?')}${fila('J', 'J · ¿Cómo iba vestido?')}${fila('L', 'L · ¿Qué le han quitado?')}${fila('M', 'M · ¿Qué ha usado?')}${fila('N', 'N · ¿Cómo se ha ido?')}
      </table>
      ${L.tiene('A', 3) ? `<p class="den-alerta">${ICO.h('circle-alert', 20)} Señala que <b>necesita asistencia médica</b> (A-3).</p>` : ''}
      ${hayAutor ? `<h3>Retrato compuesto con lo señalado</h3><div class="den-retrato"><span>${retratoSvg(run, 180, 250)}</span><p>Dibujo orientativo generado por la aplicación a partir de las tarjetas señaladas en I, J y K. No es un retrato robot pericial.</p></div>` : ''}
      <h3>Observaciones del agente</h3>
      <textarea class="den-obs" rows="4" placeholder="Lo que la persona ha añadido con gestos, palabras o con ayuda de su acompañante; cómo se ha verificado cada respuesta…" oninput="POL.dato('obs',this.value)"${guardada ? ' readonly' : ''}>${esc(d.obs || '')}</textarea>
      <div class="den-firmas"><div>Denunciante</div><div>Persona de apoyo</div><div>Agente</div></div>
      <p class="fd-pie">Documento de apoyo para la toma de la denuncia y su constancia en el atestado. No sustituye a la diligencia oficial. Hecho con SAAC Pol (saacmed.com). Secuencias y numeración del cuaderno de la Policía Nacional y ARASAAC.</p></div>`;
  }
  // lector para un «run» cualquiera (también los guardados)
  function lectorDe(run) {
    const RAPK = ['nose', 'nodigo', 'si', 'no'];
    const pant = (ref) => PANT.find((p) => p.ref === ref);
    return {
      pant, rapida: (ref) => (run.r[ref] || []).find((n) => RAPK.includes(n)),
      tiene: (ref, ...ns) => (run.r[ref] || []).some((n) => ns.includes(n)),
      items(ref) { const p = pant(ref); if (!p) return []; const cc = (run.col || {})[ref] || {};
        return (run.r[ref] || []).filter((n) => !RAPK.includes(n)).map((n) => { const o = p.ops.find((y) => y.n === n) || { t: String(n) }; const q = p.color && cc[n] != null && p.color.paleta.find((y) => y[0] === cc[n]);
          return { n, cod: `${p.letra}-${n}`, t: p.ref === 'IP' ? 'color de piel ' + n : (o.acta || o.t), color: q ? { n: q[0], nombre: q[2] } : null }; }); },
    };
  }

  function inicio() {
    const st = C().st, den = st.denuncias || [];
    return `<div class="pol"><div class="pol-cab"><span class="pol-esc">${ICO.h('shield', 54)}</span><div><h1>SAAC <em>Pol</em></h1><p class="sub">Para contar a la policía qué ha pasado, señalando. Sirve a cualquier persona a la que le cueste hablar: autismo, discapacidad intelectual, otro idioma, personas mayores, estado de shock.</p></div></div>
      <div class="fila pol-acc"><button class="btn pri gordo" onclick="CUAD.empezar('pol')">${ICO.h('play', 26)}Empezar</button><div class="segm" role="group" aria-label="Cómo se ven las tarjetas"><button class="${enPicto() ? '' : 'sel'}" onclick="CUAD.picto(false)">${ICO.h('user-round', 20)}Animaciones</button><button class="${enPicto() ? 'sel' : ''}" onclick="CUAD.picto(true)">${ICO.h('sticker', 20)}Pictogramas</button></div></div>
      <h2>Preparar la visita</h2><p class="sub">Historias paso a paso para ver antes de ir a la comisaría.</p>
      <div class="fila" style="margin-bottom:18px"><button class="btn" onclick="location.hash='#crear';setTimeout(()=>ANT.plantilla('comisaria'),60)">${ICO.h('shield', 22)}Ir a contar lo que ha pasado</button><button class="btn" onclick="location.hash='#crear';setTimeout(()=>ANT.plantilla('dni'),60)">${ICO.h('id-card', 22)}Sacar el DNI o el pasaporte</button></div>
      <h2>Frases del agente</h2><p class="sub">Toca una frase para enseñarla en grande mientras la dices.</p>
      <div class="pol-frases">${FRASES.map(([ic, t], i) => `<button onclick="POL.frase(${i})"><i class="pol-fr">${ilus(ic)}</i><span>${t}</span></button>`).join('')}</div>
      <details class="grupo pol-guia"><summary>Guía de uso para el agente</summary>
        <ul><li>La tablet no habla por ti: sé parte activa. Nombra cada tarjeta mientras la señalas.</li><li>Acuerda antes cómo dice «sí» y «no» la persona.</li><li>Haz preguntas cerradas y deja tiempo para que señale.</li><li>Repite en voz alta la tarjeta que ha tocado, para comprobar la respuesta.</li><li>Lenguaje claro y sencillo, sin infantilizar. Habla despacio y con calma, a su altura.</li><li>Cuenta siempre con la familia o la persona de apoyo.</li><li>Cada tarjeta lleva su letra y su número. En el atestado: «al preguntar ¿quién ha sido?, señala la tarjeta I-1 (un hombre) y el color de piel 6».</li><li>Termina siempre con «¡Gracias! Lo has hecho genial».</li></ul>
        <p class="sub">Si la persona necesita asistencia médica, «¿Qué me pasa?» de SAAC Med le deja señalar qué le duele, dónde y cuánto. Para agresiones sexuales y para menores hay <a href="#protege">protocolos especiales</a>.</p></details>
      ${den.length ? `<h2>Denuncias guardadas en este dispositivo</h2><div class="grupo">${den.map((x) => `<div class="sint-linea"><span class="fecha">${new Date(x.fin || x.t0).toLocaleString((window.I18N && I18N.lang() !== 'es' ? I18N.lang() : 'es-ES'), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span><span>${esc((x.datos || {}).nombre || 'Sin nombre')}</span><span class="fila"><button class="btn peq" onclick="POL.verGuardada('${x.uid}')">${ICO.h('eye', 20)}Ver</button><button class="btn peq" id="pd-${x.uid}" onclick="POL.borrar('${x.uid}')" aria-label="Borrar">${ICO.h('trash-2', 20)}</button></span></div>`).join('')}</div>` : ''}
      <p class="creditos">SAAC Pol adapta el cuaderno «Comunicación con pictogramas para situaciones de emergencia y en comisaría», elaborado por la Policía Nacional y ARASAAC. No es una aplicación oficial. Pictogramas: autor Sergio Palao; origen ARASAAC (arasaac.org); licencia CC BY-NC-SA; propiedad del Gobierno de Aragón. Las animaciones son propias de SAAC Med.</p></div>`;
  }
  function final() {
    return `<div class="cuad cuad-pol cq-fin"><div class="estrella">${ICO.h('star', 130)}</div><h1>¡Gracias! Lo has hecho genial.</h1><p class="cq-grande">Si necesitas ayuda, llama al <b>091</b> y te ayudamos.</p>
      <div class="fila no-paciente" style="justify-content:center"><button class="btn pri gordo" onclick="POL.ver()">${ICO.h('file-text', 26)}Ver la denuncia</button><button class="btn" onclick="CUAD.volver(0)">${ICO.h('arrow-left', 22)}Repasar las respuestas</button><button class="btn" onclick="CUAD.salir()">${ICO.h('x', 22)}Cerrar sin guardar</button></div>
      <p class="sub solo-paciente">Devuelve la tablet al agente.</p></div>`;
  }

  window.POL = {
    retrato,
    frase(i) { const [ic, t] = FRASES[i]; DOC.abrir(`<button class="frase-grande" onclick="DOC.cerrar()"><span class="fg-dib">${POLANIM.frase(ic)}${img(ic, 'fg-pic')}</span><b>${t}</b><small>Toca para cerrar</small></button>`, 'oscura'); },
    ver() { DOC.abrir(denuncia(CUAD.run())); },
    dato(k, v) { const r = CUAD.run(); if (!r) return; r.datos = r.datos || {}; r.datos[k] = String(v).slice(0, 1500); try { sessionStorage.setItem('saac.cuaderno', JSON.stringify(r)); } catch (e) { } },
    guardar(b) {
      const c = C(), st = c.st, r = JSON.parse(JSON.stringify(CUAD.run()));
      r.uid = r.uid || Math.random().toString(36).slice(2, 9);
      st.denuncias = (st.denuncias || []).filter((x) => x.uid !== r.uid); st.denuncias.unshift(r); st.denuncias = st.denuncias.slice(0, 50); c.guardar();
      CUAD.run().uid = r.uid; if (b) { b.innerHTML = ICO.h('check', 22) + 'Guardada'; b.disabled = true; }
    },
    verGuardada(uid) { const r = (C().st.denuncias || []).find((x) => x.uid === uid); if (r) DOC.abrir(denuncia(r, true)); },
    borrar(uid) { const b = document.getElementById('pd-' + uid); if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; b.classList.add('acento'); return; } const c = C(); c.st.denuncias = (c.st.denuncias || []).filter((x) => x.uid !== uid); c.guardar(); c.repintar(); },
  };
  CUAD.registrar({ id: 'pol', vista: 'pol', marca: 'pol', pantallas: PANT, picto, anim: (ref, n) => POLANIM.de(ref, n) });
  window.ANT_VISTAS = Object.assign(window.ANT_VISTAS || {}, { pol: () => (CUAD.activo('pol') ? (window.PAC ? `<div class="cq-pac">${PAC.boton('Pantalla para la persona')}</div>` : '') + CUAD.vista() : CUAD.terminado('pol') ? final() : inicio()) });
})();
