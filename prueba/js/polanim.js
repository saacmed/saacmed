// SAAC Pol · animaciones propias de cada tarjeta (dibujo y movimiento hechos para SAAC Med).
// Los pictogramas del cuaderno (ARASAAC) van aparte, en img/arasaac/pol/. Aquí no se usa ninguno.
// Cada animación es un SVG de 200x150. La persona que cuenta va de verde; la otra persona, en gris y sin cara.
(function () {
  const A = (attr, vals, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" repeatCount="indefinite"${extra}/>`;
  const T = (type, vals, dur, extra = '') => `<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" repeatCount="indefinite"${extra}/>`;
  const en = (x, y, inner, anim = '') => `<g transform="translate(${x},${y})"><g>${inner}${anim}</g></g>`;
  const ico = (n, tam, col = '#12305c') => ICO.en(n, 0, 0, tam, col);
  const svg = (inner, fondo = '#f3f6fa') => `<svg viewBox="0 0 200 150" class="polanim" xmlns="http://www.w3.org/2000/svg"><defs><filter id="pa-gris" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.47  0 0 0 0 0.56  0 0 0 0 0.62  0 0 0 1 0"/></filter></defs><rect width="200" height="150" rx="14" fill="${fondo}"/>${inner}</svg>`;
  const VERDE = '#2a9d8f', GRIS = '#78909c', AZUL = '#12305c', ROJO = '#e53935';

  // Las personas son los mismos personajes de SAAC Med (AV.dibujar): quien cuenta es el protagonista de la app, con su cara;
  // la otra persona es el mismo dibujo en silueta gris, sin rasgos, para no sugerir cómo era.
  // Pies en (x, 138). bd/bi = ángulo del brazo derecho/izquierdo (0 abajo, -90 hacia delante, -150 arriba); md/mi = movimiento de la mano.
  const BOCA = { bien: 'sonrisa', mal: 'triste', susto: 'susto', enfado: 'enfado', serio: 'tranquila' };
  const limpio = (c) => Object.assign({}, c, { acc: {}, juguete: '', objeto: '', objetos: [] });
  const prota = () => limpio(window.ANTCORE.contexto().prota);
  const NEUTRO = { id: 'pa-otro', papel: 'acomp', nombre: '', edad: 'adulto', sexo: 'nino', piel: 2, cara: 'ovalada', pelo: 'calvo', colorPelo: '#78909c', ojos: '#78909c', superior: 'camiseta', colorSup: '#78909c', estampado: '', inferior: 'largo', colorInf: '#78909c', zapatos: '#78909c', colorAcc: '#78909c', acc: {} };
  const AGENTE = { id: 'pa-agente', papel: 'acomp', nombre: '', edad: 'adulto', sexo: 'nino', piel: 2, cara: 'ovalada', pelo: 'rapado', colorPelo: '#3b2414', ojos: '#5a3a1e', superior: 'camisa', colorSup: '#12305c', estampado: '', inferior: 'largo', colorInf: '#0d2343', zapatos: '#1d1d1d', colorAcc: '#12305c', acc: {} };
  const AMIGA = { id: 'pa-am1', papel: 'acomp', nombre: '', edad: 'nino', sexo: 'nina', piel: 3, cara: 'redonda', pelo: 'media', colorPelo: '#1d1a1a', ojos: '#5a3a1e', superior: 'camiseta', colorSup: '#e67e22', estampado: '', inferior: 'largo', colorInf: '#3a7bd5', zapatos: '#e94f37', colorAcc: '#e94f37', acc: {} };
  const AMIGO = { id: 'pa-am2', papel: 'acomp', nombre: '', edad: 'nino', sexo: 'nino', piel: 1, cara: 'redonda', pelo: 'corto', colorPelo: '#b9722d', ojos: '#3b6ea5', superior: 'sudadera', colorSup: '#27ae60', estampado: '', inferior: 'largo', colorInf: '#2f3e5c', zapatos: '#ffffff', colorAcc: '#2d9cdb', acc: {} };
  function fig(c, x, o = {}) {
    const g = AV.geometria(c, { sinAyudas: true, pose: o.pose }), alt = AV.puntos(c, { sinAyudas: true }).altura;
    const k = (o.alto || 104) / alt * (o.k || 1), y = o.y ?? 138;
    const punto = (lado, a) => [lado * g.tw + g.armL * 0.92 * -Math.sin(a * Math.PI / 180), g.shY + 6 + g.armL * 0.92 * Math.cos(a * Math.PI / 180)];
    const mov = (a, m, hay) => m || (hay ? (a <= -120 || a >= 120 ? 'saluda' : 'aprieta') : undefined);
    const al = {};
    if (o.bd != null) al.der = { to: punto(1, o.bd), anim: mov(o.bd, o.md, o.ad) };
    if (o.bi != null) al.izq = { to: punto(-1, o.bi), anim: mov(o.bi, o.mi, o.ai) };
    let dib = AV.dibujar(c, { boca: BOCA[o.cara || 'bien'], alcanza: al, sinAyudas: true, pose: o.pose });
    let obj = ''; if (o.objD && o.bd != null) { const h = punto(1, o.bd); obj = `<g transform="translate(${h[0]},${h[1]})">${o.objD(g.r)}</g>`; } // el objeto va fuera del filtro gris
    if (o.placa) { // uniforme de policía: gorra azul con escudo, hombreras, «POLICÍA» en el pecho, placa y cinturón
      const F = AV.cara(c), R = F.radio, cx = 0, cy = g.headY + F.centro[1], yv = cy - R * 0.5, tw = g.tw, AZ = '#12305c', ORO = '#f2c94c';
      dib += `<path d="M ${-R * 1.0} ${yv} C ${-R * 1.08} ${cy - R * 1.5} ${R * 1.08} ${cy - R * 1.5} ${R * 1.0} ${yv} Z" fill="${AZ}" stroke="#0b2145" stroke-width="${R * 0.04}"/>` +
        `<path d="M ${-R * 1.02} ${yv} Q 0 ${yv - R * 0.2} ${R * 1.02} ${yv} Q ${R * 1.1} ${yv + R * 0.2} ${R * 0.92} ${yv + R * 0.2} Q 0 ${yv + R * 0.04} ${-R * 0.92} ${yv + R * 0.2} Q ${-R * 1.1} ${yv + R * 0.2} ${-R * 1.02} ${yv} Z" fill="#0b2145"/>` +
        `<rect x="${-R * 0.98}" y="${yv - R * 0.2}" width="${R * 1.96}" height="${R * 0.1}" fill="#fff" opacity="0.85"/>` +
        `<path transform="translate(${cx},${yv - R * 0.52}) scale(${R / 46})" d="M -9 -10 l 9 -4 l 9 4 l 0 10 l -9 8 l -9 -8 Z" fill="${ORO}" stroke="#b8860b" stroke-width="1.2"/>`;
      const yp = g.shY + g.torso * 0.26, yb = g.hipY - g.torso * 0.1;
      dib += [-1, 1].map((s) => `<rect x="${s * tw * 0.72 - tw * 0.2}" y="${g.shY - 1}" width="${tw * 0.4}" height="${g.torso * 0.09}" rx="2" fill="#0b2145"/><rect x="${s * tw * 0.72 - tw * 0.2}" y="${g.shY + g.torso * 0.03}" width="${tw * 0.4}" height="${g.torso * 0.025}" fill="${ORO}"/>`).join('') +
        `<path transform="translate(${tw * 0.48},${yp}) scale(${g.r / 30})" d="M -7 -8 l 7 -3 l 7 3 l 0 8 l -7 6 l -7 -6 Z" fill="${ORO}" stroke="#b8860b" stroke-width="1"/>` +
        `<text x="${-tw * 0.42}" y="${yp + g.torso * 0.04}" text-anchor="middle" font-size="${tw * 0.26}" font-weight="900" font-family="Arial, sans-serif" fill="#fff"${o.flip ? ` transform="translate(${-tw * 0.84},0) scale(-1,1)"` : ''}>POLICÍA</text>` +
        `<rect x="${-tw}" y="${yb}" width="${tw * 2}" height="${g.torso * 0.11}" fill="#1d1d1d"/><rect x="${-tw * 0.16}" y="${yb - 1}" width="${tw * 0.32}" height="${g.torso * 0.11 + 2}" rx="2" fill="${ORO}"/>`;
    }
    return `<g transform="translate(${x},${y})"><g><g transform="scale(${(o.flip ? -1 : 1) * k},${k})">${o.gris ? `<g filter="url(#pa-gris)">${dib}</g>` : dib}${obj}</g>${o.anim || (o.anda ? T('translate', '0 0;0 -4;0 0', 0.3) : '')}</g></g>`;
  }
  const yo = (x, o = {}) => fig(prota(), x, o);
  const otro = (x, o = {}) => fig(o.c || NEUTRO, x, Object.assign({ gris: !o.c, alto: 112 }, o));
  const agente = (x, o = {}) => fig(AGENTE, x, Object.assign({ alto: 112, placa: true }, o));
  const bocadillo = (x, y, txt, anim = '', col = '#fff', tinta = '#263238') => `<g transform="translate(${x},${y})"><g><path d="M -24 -14 h 48 a 6 6 0 0 1 6 6 v 16 a 6 6 0 0 1 -6 6 h -30 l -8 9 l 0 -9 h -10 a 6 6 0 0 1 -6 -6 v -16 a 6 6 0 0 1 6 -6 Z" fill="${col}" stroke="#b0bec5" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="${tinta}">${txt}</text>${anim}</g></g>`;
  const estrella = (x, y, r = 8, col = '#f2c94c', anim = A('opacity', '0;1;0', 0.8)) => `<g transform="translate(${x},${y})"><path d="M 0 ${-r} L ${r * 0.3} ${-r * 0.3} L ${r} 0 L ${r * 0.3} ${r * 0.3} L 0 ${r} L ${-r * 0.3} ${r * 0.3} L ${-r} 0 L ${-r * 0.3} ${-r * 0.3} Z" fill="${col}">${anim}</path></g>`;
  const duda = (x, y, t = 22, anim = A('opacity', '0.2;1;0.2', 1.4), col = '#e67e22') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${t}" font-weight="900" fill="${col}">?${anim}</text>`;
  const rayas = (x, y, n = 3) => Array.from({ length: n }, (_, i) => `<line x1="${x}" y1="${y + i * 12}" x2="${x - 22}" y2="${y + i * 12}" stroke="#90a4ae" stroke-width="3" stroke-linecap="round">${A('opacity', '0;1;0', 0.6, ` begin="${i * 0.15}s"`)}</line>`).join('');
  const ondas = (x, y, dir = 1) => [10, 18, 26].map((r, i) => `<path d="M ${x} ${y - r} a ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} 0 ${r * 2}" fill="none" stroke="#e67e22" stroke-width="3" stroke-linecap="round">${A('opacity', '0;1;0', 1.2, ` begin="${i * 0.2}s"`)}</path>`).join('');
  const suelo = `<rect x="0" y="136" width="200" height="14" fill="#e3e9ee"/>`;

  // ---- familias de escena ----
  const llama = (dcha) => svg(en(52, 76, ico('phone', 54, VERDE), T('rotate', '-12;12;-12', 0.35)) + ondas(84, 60) + dcha);
  const lugar = (nombre, col, fondo) => svg(en(100, 92, ico(nombre, 84, col)) + en(100, 30, ico('map-pin', 36, ROJO), T('translate', '0 -34;0 0;0 -8;0 0;0 0', 1.8)), fondo);
  // el objeto se lo lleva una mano gris
  const robo = (nombre, col = AZUL) => svg(suelo + `<g><g>${en(56, 88, ico(nombre, 62, col))}${T('translate', '0 0;0 0;58 -4;58 -4', 2.4, ' keyTimes="0;0.35;0.8;1"')}${A('opacity', '1;1;1;0', 2.4, ' keyTimes="0;0.6;0.85;1"')}</g></g>` +
    otro(156, { flip: true, bd: -78, md: 'aprieta', anim: T('translate', '0 0;0 0;-14 0;30 0', 2.4, ' keyTimes="0;0.2;0.45;1"') }));
  // un objeto que amenaza: se balancea y saltan chispas
  const amenaza = (nombre, col = '#455a64', giro = '-18 0 30;16 0 30;-18 0 30') => svg(en(100, 74, ico(nombre, 84, col), T('rotate', giro, 0.9)) + estrella(160, 34, 9, ROJO) + estrella(38, 44, 7, ROJO, A('opacity', '0;1;0', 0.8, ' begin="0.4s"')));
  // algo que se va por la derecha
  const huye = (inner, dur = 1.8, xr = -34) => svg(suelo + `<g><g>${inner}${rayas(xr, 74)}${T('translate', '-90 0;290 0', dur)}</g></g>`);
  // coches, autobús, metro y ambulancia: los mismos dibujos de los viajes de SAAC Med
  const coche = (tipo, color, ancho = 150, alto = 84) => { const v = window.COCHE.TIPOS[tipo], k = Math.min(ancho / v.ancho, alto / (v.alto || 175)); return `<g transform="translate(${-v.ancho * k / 2},138) scale(${k})">${window.COCHE.dibujar(tipo, color, [])}</g>`; };
  const veh = (tipo, color) => huye(coche(tipo, color), 2, -92);
  // patinete, moto, bici y monopatín: la silueta montada encima
  const monta = (nombre, o) => huye(otro(o.x || 0, Object.assign({ alto: 78 }, o)) + en(0, 104, ico(nombre, 70, '#455a64')), 1.9, -52);
  const brilla = (nombre, px, py, col = AZUL) => svg(en(100, 78, ico(nombre, 92, col)) + `<circle cx="${px}" cy="${py}" r="6" fill="#b0bec5" stroke="#546e7a" stroke-width="2"/>` + estrella(px + 12, py - 12, 9) + estrella(px - 14, py + 10, 6, '#f2c94c', A('opacity', '0;1;0', 0.8, ' begin="0.4s"')));
  // calzado que camina
  const zapato = (tipo, col) => tipo === 'chancla' ? `<ellipse cx="0" cy="0" rx="13" ry="26" fill="${col}"/><path d="M -9 -4 L 0 -16 L 9 -4" fill="none" stroke="#263238" stroke-width="3.5" stroke-linecap="round"/>`
    : tipo === 'zapato' ? `<path d="M -26 8 q 0 -22 16 -22 q 8 0 12 10 l 22 6 q 6 2 4 8 Z" fill="${col}"/><rect x="-26" y="8" width="54" height="6" rx="3" fill="#263238"/>`
      : `<path d="M -26 8 q -2 -24 14 -24 q 6 0 10 9 l 24 7 q 8 3 6 8 Z" fill="${col}"/><path d="M -6 -6 l 6 -5 M 2 -3 l 6 -5 M 10 0 l 5 -5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><rect x="-28" y="8" width="58" height="7" rx="3.5" fill="#fff" stroke="#b0bec5"/>`;
  const pasos = (tipo, col) => svg(suelo + en(62, 108, zapato(tipo, col), T('translate', '0 0;0 -22;0 0;0 0', 1, ' keyTimes="0;0.25;0.5;1"')) + en(136, 108, zapato(tipo, col), T('translate', '0 0;0 0;0 -22;0 0', 1, ' keyTimes="0;0.5;0.75;1"')));
  const MODELO = Object.assign({}, NEUTRO, { id: 'pa-mod', pelo: 'corto', colorPelo: '#5b3a1e', ojos: '#5a3a1e', colorSup: '#90a4ae' });
  const rostro = (c, boca, R0, extra) => { const F = AV.cara(c), k = R0 / F.radio; return `<g transform="translate(0,${-F.centro[1] * k}) scale(${k})">${AV.cabeza(c, { boca, sinFoto: true })}${extra ? extra(F, F.radio) : ''}</g>`; };
  const cabeza = (extra, o = {}) => svg(`<g transform="translate(100,74)">${rostro(Object.assign({}, MODELO, o.c), o.boca || 'tranquila', 46, extra)}</g>`);

  // la familia: los acompañantes de la app, si los hay
  const familia = () => { const ac = (window.ANTCORE.contexto().acomps || []).slice(0, 2).map(limpio); const l = ac.length ? ac : [AMIGA];
    return yo(122, { alto: 84 }) + l.map((c, i) => fig(c, 152 + i * 28, { alto: 104 })).join(''); };
  // «Necesito asistencia médica»: la médica de SAAC Med cura al protagonista (le pone una venda en el brazo)
  const medica = () => limpio(window.ANTCORE.contexto().med || AMIGA);
  const AA = {
    3: () => svg(suelo + yo(70, { cara: 'mal', bd: -62 }) + fig(medica(), 132, { alto: 112, flip: true, bd: -74, md: 'frota' }) +
      `<g transform="translate(101,80)"><rect x="-9" y="-5" width="18" height="10" rx="3" fill="#fff" stroke="#b0bec5" stroke-width="1.2">${A('opacity', '0;0;1;1', 2.4, ' keyTimes="0;0.45;0.6;1"')}</rect></g>` +
      `<g transform="translate(100,30)"><g><circle r="15" fill="#fff" stroke="#e53935" stroke-width="2.5"/><path d="M -8 0 h 16 M 0 -8 v 16" stroke="#e53935" stroke-width="5" stroke-linecap="round"/>${T('scale', '1;1.15;1', 1.2)}</g></g>`, '#ffebee'),
  };
  const E = {
    1: () => svg(suelo + yo(66, { cara: 'mal', anim: T('translate', '0 0;-5 0;0 0;0 0', 0.9, ' keyTimes="0;0.45;0.6;1"') }) + otro(138, { flip: true, bd: -88, anim: T('translate', '0 0;-16 0;0 0;0 0', 0.9, ' keyTimes="0;0.4;0.6;1"') }) + estrella(92, 62, 11, ROJO, A('opacity', '0;0;1;0', 0.9, ' keyTimes="0;0.35;0.45;1"'))),
    2: () => svg(suelo + yo(60, { cara: 'mal' }) + otro(142, { flip: true, bd: -70, ad: T('rotate', '-70;-95;-70', 0.5) }) + bocadillo(112, 30, '¡#@!', A('opacity', '0.2;1;0.2', 0.7), '#ffebee', ROJO)),
    3: () => svg(suelo + yo(62, { cara: 'enfado', bd: -60, ad: T('rotate', '-60;-85;-60', 0.6) }) + otro(138, { flip: true, bd: -60, ad: T('rotate', '-85;-60;-85', 0.6) }) + bocadillo(52, 26, '¡!', A('opacity', '1;0.1;1', 1.2)) + bocadillo(148, 26, '¡!', A('opacity', '0.1;1;0.1', 1.2), '#eceff1')),
    4: () => svg(suelo + yo(58, { cara: 'susto', bd: -150, bi: 150, anim: T('translate', '-1.5 0;1.5 0;-1.5 0', 0.18) }) + otro(146, { flip: true, bd: -88, objD: (r) => ICO.en('pistola', r * 0.5, -r * 0.2, r * 1.5, '#263238') }) + bocadillo(120, 26, '¡dame!', A('opacity', '0.3;1;0.3', 0.9), '#eceff1')),
    5: () => svg(suelo + yo(56, { cara: 'susto', bd: -80, ad: T('rotate', '-10;-80;-80', 2.2, ' keyTimes="0;0.4;1"') }) + `<g><g>${otro(104, { anda: true, bd: -30 })}${en(126, 86, ico('wallet', 26, '#8d5524'))}${T('translate', '0 0;0 0;120 0', 2.2, ' keyTimes="0;0.25;1"')}</g></g>` + rayas(96, 70)),
    6: () => svg(suelo + yo(58, { cara: 'susto', bd: -100, anim: T('translate', '0 0;-10 0;0 0', 1.6) }) + otro(146, { flip: true, bd: -40, ad: T('rotate', '-30;-85;-30', 1.6) }) + en(102, 60, ico('ban', 44, ROJO), T('scale', '0.8;1.15;0.8', 0.8))),
    7: () => svg(en(100, 82, ico('monitor', 100, AZUL)) + `<g><g>${en(100, 74, ico('banknote', 40, '#27ae60'))}${T('translate', '0 0;70 -50', 1.8)}${A('opacity', '1;1;0', 1.8)}</g></g>` + en(54, 40, ico('user-x', 30, GRIS), A('opacity', '0.3;1;0.3', 1.2))),
    8: () => svg(suelo + en(36, 92, ico('door-open', 86, '#8d5524')) + `<g><g>${yo(0, { anda: true, cara: 'susto', bd: -40, bi: 40 })}${T('translate', '60 0;240 0', 2)}</g></g>` + rayas(70, 78)),
    9: () => svg(suelo + yo(100, { cara: 'mal', bd: -50, bi: 50, anim: T('rotate', '-4 0 -40;4 0 -40;-4 0 -40', 2) }) + duda(46, 50, 34) + duda(156, 60, 28, A('opacity', '1;0.2;1', 1.4)) + duda(150, 110, 20, A('opacity', '0.2;1;0.2', 0.9))),
    10: () => svg(suelo + `<g transform="translate(62,138)"><g>${yo(0, { y: 0, cara: 'mal', bd: -120, bi: 120 })}${T('rotate', '0;0;82;82', 2, ' keyTimes="0;0.2;0.5;1"')}</g></g>` + estrella(52, 70, 9, '#f2c94c', A('opacity', '0;0;1;0', 2, ' keyTimes="0;0.45;0.6;1"')) + estrella(74, 52, 7, '#f2c94c', A('opacity', '0;0;1;0', 2, ' keyTimes="0;0.5;0.7;1"'))),
    11: () => svg(en(100, 76, ico('id-card', 84, AZUL), T('scale', '1 1;0.05 1;1 1;1 1', 2.4, ' keyTimes="0;0.2;0.4;1"')) + en(162, 36, ico('repeat', 30, '#27ae60'), T('rotate', '0;360', 2.4))),
    12: () => svg(suelo + yo(64, { cara: 'mal', bd: -50, bi: 50 }) + `<g><g>${en(140, 40, ico('key', 44, '#e67e22'))}${T('translate', '0 0;0 70;0 70', 1.8, ' keyTimes="0;0.6;1"')}${A('opacity', '1;1;0', 1.8, ' keyTimes="0;0.6;1"')}</g></g>` + duda(140, 60, 40, A('opacity', '0;0;1', 1.8, ' keyTimes="0;0.6;1"'))),
  };
  const B = {
    3: () => llama(suelo + familia()),
    4: () => llama(suelo + fig(AMIGA, 130, { alto: 92, bd: -150, md: 'saluda' }) + fig(AMIGO, 168, { alto: 92, bi: 150, mi: 'saluda' })),
    5: () => llama(en(148, 88, ico('house', 78, '#c0392b'), T('scale', '1;1.06;1', 0.7))),
    6: () => llama(suelo + otro(150) + duda(150, 34, 30)),
  };
  const trazo = (d, col, L) => svg(`<path d="${d}" fill="none" stroke="${col}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L}" stroke-dashoffset="${L}">${A('stroke-dashoffset', `${L};0;0`, 1.8, ' keyTimes="0;0.5;1"')}</path>`);
  const F = { 1: () => trazo('M 46 80 L 84 116 L 156 34', '#27ae60', 190), 2: () => trazo('M 54 32 L 146 118 M 146 32 L 54 118', ROJO, 260) };
  const H = {
    1: () => lugar('house', '#c0392b', '#fff3e0'), 2: () => lugar('school', '#1e63d8', '#e3f2fd'), 3: () => lugar('trees', '#27ae60', '#e8f5e9'), 4: () => lugar('copa', '#8e44ad', '#f3e5f5'),
    5: () => lugar('calle', '#546e7a', '#eceff1'), 6: () => lugar('store', '#e67e22', '#fff3e0'), 7: () => lugar('cajero', '#00897b', '#e0f2f1'),
    8: () => svg(en(100, 70, ico('map-pin', 80, GRIS), T('translate', '0 -6;0 4;0 -6', 1.4)) + duda(100, 138, 30)),
  };
  const I = {
    3: () => svg(en(100, 80, ico('house', 120, '#c0392b')) + otro(100, { k: 0.5, y: 128, anim: T('scale', '1;1.12;1', 1) })),
    4: () => svg(suelo + yo(74) + otro(126, { bd: -150, ad: T('rotate', '-140;-170;-140', 0.6) }) + en(100, 30, ico('heart', 24, ROJO), T('scale', '0.8;1.2;0.8', 0.9))),
    5: () => svg(suelo + otro(100, { anim: T('translate', '-3 0;3 0;-3 0', 2.4) }) + duda(100, 34, 34) + duda(58, 70, 22, A('opacity', '1;0.2;1', 1.4)) + duda(142, 70, 22, A('opacity', '0.2;1;0.2', 0.9))),
  };
  const talla = (vals, flecha, yF) => svg(suelo + `<line x1="150" y1="40" x2="150" y2="136" stroke="#b0bec5" stroke-width="3" stroke-dasharray="4 5"/>` + `<g transform="translate(92,138)"><g>${otro(0, { y: 0 })}${T('scale', vals, 1.8)}</g></g>` + en(166, yF, ico(flecha, 34, '#e67e22'), T('translate', flecha === 'arrow-up' ? '0 8;0 -8;0 8' : '0 -8;0 8;0 -8', 0.9)));
  const K = {
    4: () => talla('1 0.85;1 1.2;1 0.85', 'arrow-up', 56), 5: () => talla('0.9 0.9;0.9 0.62;0.9 0.9', 'arrow-down', 96),
    15: () => cabeza((F, R) => [-1, 1].map((s) => `<rect x="${s * F.oreja[0] * 0.7 - R * 0.09}" y="${F.ojo[1] - R * 0.12}" width="${R * 0.18}" height="${R * 0.7}" rx="${R * 0.08}" fill="#5b3a1e">${A('opacity', '0.35;1;0.35', 1.1)}</rect>`).join('')),
    16: () => svg(`<path d="M 30 75 Q 100 14 170 75 Q 100 136 30 75 Z" fill="#fff" stroke="#263238" stroke-width="5"/><circle cx="100" cy="75" r="26" fill="#5b3a1e">${A('fill', '#5b3a1e;#1e63d8;#27ae60;#1d1d1d;#5b3a1e', 4)}${A('cx', '86;114;86', 2.6)}</circle><circle cx="100" cy="75" r="11" fill="#111">${A('cx', '86;114;86', 2.6)}</circle>` +
      `<path d="M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z" fill="#f2c9a0" stroke="#263238" stroke-width="5">${A('d', 'M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 136 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z', 3.2, ' keyTimes="0;0.86;0.93;1"')}</path>`),
  };
  const J = {
    4: () => pasos('zapatilla', '#e53935'), 10: () => pasos('zapato', '#5b3a1e'), 16: () => pasos('chancla', '#1e63d8'),
    6: () => brilla('ear', 108, 104), 12: () => cabeza((F, R) => `<circle cx="${R * 0.13}" cy="${F.nariz[1] + R * 0.02}" r="${R * 0.09}" fill="none" stroke="#607d8b" stroke-width="${R * 0.05}"/><g transform="translate(${R * 0.36},${F.nariz[1] - R * 0.16}) scale(${R / 50})">${estrella(0, 0, 8, '#f2c94c', A('opacity', '0;1;0', 1))}</g>`),
    17: () => cabeza((F, R) => { const y = F.centro[1] - R * 0.42; return `<path d="M ${-R * 1.04} ${y} Q 0 ${y - R * 1.75} ${R * 1.04} ${y} Q 0 ${y - R * 0.42} ${-R * 1.04} ${y} Z" fill="#c0392b"/><g transform="translate(${R * 1.0},${y})"><g><path d="M 0 0 l ${R * 0.5} ${R * 0.2} l ${-R * 0.3} ${R * 0.14} Z M 0 0 l ${R * 0.34} ${R * 0.5} l ${-R * 0.3} ${-R * 0.1} Z" fill="#c0392b"/>${T('rotate', '-12;14;-12', 0.9)}</g></g>`; }, { c: { pelo: 'calvo' } }),
    18: () => svg(`<rect x="30" y="52" width="150" height="46" rx="23" fill="#f2c9a0"/><circle cx="176" cy="75" r="22" fill="#f2c9a0"/><path d="M 62 78 q 10 -22 20 0 q 10 22 20 0 q 10 -22 20 0 M 74 64 l 36 22 M 110 64 l -36 22" fill="none" stroke="#263238" stroke-width="4" stroke-linecap="round" stroke-dasharray="230" stroke-dashoffset="230">${A('stroke-dashoffset', '230;0;0', 2.6, ' keyTimes="0;0.7;1"')}</path>`),
  };
  const L = {
    1: () => robo('wallet', '#8d5524'), 2: () => robo('banknote', '#27ae60'), 3: () => robo('gem', '#00acc1'), 4: () => robo('shopping-bag', '#8e44ad'), 5: () => robo('cascos-musica', '#5c6bc0'), 6: () => robo('smartphone', '#263238'),
    7: () => robo('patinete', '#00897b'), 8: () => robo('bike', '#e67e22'), 9: () => svg(suelo + `<g><g>${en(100, 100, zapato('zapatilla', '#e53935'))}${T('translate', '0 0;0 0;130 0;130 0', 2.4, ' keyTimes="0;0.35;0.85;1"')}${A('opacity', '1;1;0;0', 2.4, ' keyTimes="0;0.6;0.9;1"')}</g></g>` + rayas(70, 86)),
    10: () => robo('backpack', '#1e63d8'), 11: () => robo('shirt', '#e67e22'), 12: () => svg(en(60, 60, ico('gift', 40, GRIS), A('opacity', '1;0.15;1', 1.6)) + en(140, 60, ico('book-open', 40, GRIS), A('opacity', '0.15;1;0.15', 1.6)) + duda(100, 126, 46)),
  };
  // un arma en la mano de la silueta, que da un paso hacia delante; saltan chispas
  const arma = (nombre, col, ang, tam = 2.6, girada) => svg(suelo + otro(134, { flip: true, bd: ang,
    objD: (r) => (girada ? `<g transform="scale(-1,1)">${ICO.en(nombre, -r * tam * 0.36, -r * tam * 0.32, r * tam, col)}</g>` : ICO.en(nombre, r * tam * 0.36, -r * tam * 0.36, r * tam, col)),
    anim: T('translate', '0 0;-22 0;0 0;0 0', 1.3, ' keyTimes="0;0.3;0.6;1"') }) + estrella(52, 54, 11, ROJO, A('opacity', '0;1;0;0', 1.3, ' keyTimes="0;0.3;0.5;1"')) + estrella(36, 84, 7, ROJO, A('opacity', '0;0;1;0', 1.3, ' keyTimes="0;0.3;0.45;1"')));
  const M = {
    1: () => svg(suelo + otro(128, { flip: true, bd: -88, anim: T('translate', '0 0;-34 0;0 0;0 0', 1, ' keyTimes="0;0.25;0.5;1"') }) + estrella(50, 62, 14, ROJO, A('opacity', '0;1;0;0', 1, ' keyTimes="0;0.25;0.45;1"'))),
    2: () => arma('cuchillo', '#455a64', -92), 3: () => arma('botella', '#00897b', -140, 2.8), 4: () => arma('hacha', '#8d5524', -140, 3.2), 5: () => arma('palo', '#8d5524', -140, 3.4),
    6: () => arma('syringe', '#00acc1', -88, 2.4, true),
    7: () => svg(suelo + otro(132, { flip: true, bd: -88, objD: (r) => ICO.en('pistola', r * 0.75, r * 0.15, r * 2.4, '#263238'), anim: T('rotate', '0;3;0;0', 1.2, ' keyTimes="0;0.1;0.3;1"') }) + estrella(48, 60, 13, '#e67e22', A('opacity', '0;1;0;0', 1.2, ' keyTimes="0;0.08;0.3;1"'))),
    8: () => svg(suelo + yo(58, { cara: 'mal', alto: 96 }) + `<g><g>${en(0, 70, ico('mail', 56, AZUL))}${T('translate', '210 0;128 0;128 0', 1.8, ' keyTimes="0;0.5;1"')}</g></g>` + bocadillo(150, 28, '¡#@!', A('opacity', '0;0;1;1', 1.8, ' keyTimes="0;0.5;0.6;1"'), '#ffebee', ROJO)),
    9: () => svg(suelo + yo(58, { cara: 'mal', alto: 96 }) + en(136, 84, ico('globe', 64, '#1e63d8'), T('rotate', '0;360', 6)) + bocadillo(150, 30, '¡#@!', A('opacity', '0.2;1;0.2', 0.9), '#ffebee', ROJO)),
    10: () => svg(suelo + otro(60, { bd: -70 }) + ondas(92, 52) + bocadillo(146, 50, '¡#@!', T('scale', '0.8;1.15;0.8', 0.7), '#ffebee', ROJO)),
  };
  const N = {
    1: () => huye(otro(0, { anda: true, bd: -50, bi: 50 }), 1.6), 2: () => monta('patinete', { y: 124, x: -6, bd: -60 }), 3: () => monta('moto', { y: 104, pose: 'sentado', bd: -70 }), 4: () => monta('bike', { y: 100, pose: 'sentado', bd: -70 }), 5: () => veh('autobus', '#e94f37'), 6: () => veh('turismo', '#4f4f4f'), 7: () => monta('monopatin', { y: 114, bd: -40, bi: 40 }), 8: () => veh('metro', '#2d9cdb'),
  };
  const FRASE = {
    policia: () => svg(suelo + agente(100, { bd: -150, ad: T('rotate', '-140;-172;-140', 0.7) }), '#e3e9f4'),
    ayudar: () => svg(suelo + agente(70, { bd: -80 }) + yo(132, { flip: true, bd: -80 }) + en(101, 44, ico('heart', 30, ROJO), T('scale', '0.8;1.25;0.8', 0.9)), '#e3e9f4'),
    tranquilo: () => svg(`<g transform="translate(100,76)"><g>${rostro(prota(), 'calma', 46)}${T('scale', '1;1.07;1', 3.2)}</g></g>`, '#e0f2f1'),
    espera: () => svg(en(100, 76, ico('hourglass', 90, '#e67e22'), T('rotate', '0;0;180;180', 3, ' keyTimes="0;0.7;0.85;1"')), '#fff3e0'),
    llamar: () => llama(suelo + agente(150)),
    hablar: () => svg(suelo + agente(56) + yo(144, { flip: true }) + bocadillo(72, 24, '···', A('opacity', '1;0.1;1', 1.6)) + bocadillo(128, 24, '···', A('opacity', '0.1;1;0.1', 1.6), '#e0f2f1'), '#e3e9f4'),
    casa: () => svg(suelo + en(152, 92, ico('house', 84, '#c0392b')) + `<g><g>${agente(0, { anda: true, k: 0.8 })}${yo(30, { anda: true, k: 0.8 })}${T('translate', '-40 0;84 0;84 0', 2.6, ' keyTimes="0;0.8;1"')}</g></g>`, '#fff3e0'),
    comisaria: () => svg(suelo + en(160, 84, ico('shield', 60, AZUL)) + `<g><g>${coche('turismo', '#12305c', 110, 64)}<circle cx="4" cy="91" r="5" fill="#1e63d8">${A('fill', '#1e63d8;#e53935;#1e63d8', 0.4)}</circle>${T('translate', '-50 0;96 0;96 0', 2.4, ' keyTimes="0;0.8;1"')}</g></g>`, '#e3e9f4'),
    ambulancia: () => svg(suelo + en(162, 82, ico('hospital', 62, '#c0392b')) + `<g><g>${coche('ambulancia', '#ffffff', 116, 70)}${T('translate', '-50 0;92 0;92 0', 2.4, ' keyTimes="0;0.8;1"')}</g></g>`, '#ffebee'),
    documento: () => svg(en(100, 76, ico('id-card', 92, AZUL), T('scale', '1 1;0.05 1;1 1;1 1', 2.4, ' keyTimes="0;0.2;0.4;1"')) + duda(166, 44, 30), '#e3e9f4'),
    gracias: () => svg(suelo + yo(100, { bd: -150, bi: 150, anim: T('translate', '0 0;0 -10;0 0', 0.6) }) + estrella(44, 44, 13) + estrella(158, 38, 11, '#f2c94c', A('opacity', '0;1;0', 0.8, ' begin="0.3s"')) + estrella(164, 92, 8, '#f2c94c', A('opacity', '0;1;0', 0.8, ' begin="0.6s"')), '#fff8e1'),
    '091': () => svg(en(62, 76, ico('phone', 60, VERDE), T('rotate', '-12;12;-12', 0.35)) + `<text x="142" y="90" text-anchor="middle" font-size="44" font-weight="900" fill="${AZUL}">091${A('opacity', '0.4;1;0.4', 1)}</text>`, '#e3e9f4'),
    verdad: () => svg(suelo + yo(84, { bd: -100, ad: T('rotate', '-100;-112;-100', 1.2) }) + en(146, 60, ico('circle-check', 54, '#27ae60'), T('scale', '0.85;1.1;0.85', 1.2))),
    pregunto: () => svg(suelo + yo(84, { cara: 'serio', bd: -160, ad: T('rotate', '-150;-172;-150', 0.8) }) + duda(144, 70, 54)),
    nose: () => svg(suelo + yo(100, { cara: 'serio', bd: -60, bi: 60, ad: T('rotate', '-40;-70;-40', 1.2), ai: T('rotate', '40;70;40', 1.2) }) + duda(48, 50, 30) + duda(152, 50, 30, A('opacity', '1;0.2;1', 1.4))),
  };
  const TABLA = { A: AA, E, B, F, H, I, K, J, L, M, N };
  window.POLANIM = {
    tiene: (ref, n) => !!(TABLA[ref] && TABLA[ref][n]),
    de: (ref, n) => (TABLA[ref] && TABLA[ref][n] ? TABLA[ref][n]() : ''),
    frase: (k) => (FRASE[k] ? FRASE[k]() : ''),
  };
})();
