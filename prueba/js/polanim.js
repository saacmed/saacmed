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
    // sombra en el suelo: acompaña a la figura cuando se desplaza, pero no cuando solo da el paso
    const sh = o.sombra === false ? '' : `<ellipse cx="0" cy="0.5" rx="${g.tw * k * 1.5}" ry="3" fill="#37474f" opacity="0.14"/>`;
    return `<g transform="translate(${x},${y})">${o.anda ? sh : ''}<g>${o.anda ? '' : sh}<g transform="scale(${(o.flip ? -1 : 1) * k},${k})">${o.gris ? `<g filter="url(#pa-gris)">${dib}</g>` : dib}${obj}</g>${o.anim || (o.anda ? T('translate', '0 0;0 -3;0 0', 0.6, ' calcMode="spline" keyTimes="0;0.5;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"') : '')}</g></g>`;
  }
  const yo = (x, o = {}) => fig(prota(), x, o);
  const otro = (x, o = {}) => fig(o.c || NEUTRO, x, Object.assign({ gris: !o.c, alto: 112 }, o));
  const agente = (x, o = {}) => fig(AGENTE, x, Object.assign({ alto: 112, placa: true }, o));
  // ---- movimiento: ciclos lentos (2-3 s), con pausa y aceleración suave; el primer fotograma ya cuenta la escena ----
  const tiempos = (vals, t) => t || vals.split(';').map((_, i, a) => +(i / (a.length - 1)).toFixed(3)).join(';');
  const suave = (vals, t, curva = '0.4 0 0.2 1') => ` calcMode="spline" keyTimes="${tiempos(vals, t)}" keySplines="${Array(vals.split(';').length - 1).fill(curva).join(';')}"`;
  const As = (attr, vals, dur, t, extra = '') => A(attr, vals, dur, suave(vals, t) + extra);
  const Ts = (type, vals, dur, t, extra = '') => T(type, vals, dur, suave(vals, t) + extra);
  const late = (dur = 2.2) => Ts('scale', '1;1.16;1;1', dur, '0;0.22;0.45;1'); // un latido y pausa
  const parpadea = (dur = 2.2, ini = 0) => As('opacity', '1;0.2;1;1', dur, '0;0.3;0.6;1', ini ? ` begin="${ini}s"` : ''); // empieza visible
  const alterna = (a, dur = 3.2) => As('opacity', a ? '1;1;0.15;0.15;1' : '0.15;0.15;1;1;0.15', dur, '0;0.4;0.5;0.9;1'); // dos cosas que se turnan

  const bocadillo = (x, y, txt, anim = '', col = '#fff', tinta = '#263238') => `<g transform="translate(${x},${y})"><g><path d="M -24 -14 h 48 a 6 6 0 0 1 6 6 v 16 a 6 6 0 0 1 -6 6 h -30 l -8 9 l 0 -9 h -10 a 6 6 0 0 1 -6 -6 v -16 a 6 6 0 0 1 6 -6 Z" fill="${col}" stroke="#b0bec5" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="${tinta}">${txt}</text>${anim}</g></g>`;
  const insulto = (x, y, anim = late()) => bocadillo(x, y, '¡#@!', anim, '#ffebee', ROJO);
  const estrella = (x, y, r = 8, col = '#f2c94c', anim = parpadea(2)) => `<g transform="translate(${x},${y})"><path d="M 0 ${-r} L ${r * 0.3} ${-r * 0.3} L ${r} 0 L ${r * 0.3} ${r * 0.3} L 0 ${r} L ${-r * 0.3} ${r * 0.3} L ${-r} 0 L ${-r * 0.3} ${-r * 0.3} Z" fill="${col}">${anim}</path></g>`;
  const duda = (x, y, t = 22, anim = parpadea(2.4), col = '#e67e22') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${t}" font-weight="900" fill="${col}">?${anim}</text>`;
  const ondas = (x, y, dir = 1) => [10, 18, 26].map((r, i) => `<path d="M ${x} ${y - r} a ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} 0 ${r * 2}" fill="none" stroke="#e67e22" stroke-width="3" stroke-linecap="round">${As('opacity', '1;0.2;1;1', 2.2, '0;0.3;0.6;1', ` begin="${-i * 0.3}s"`)}</path>`).join('');
  const cosa = (nombre, col = AZUL, tam = 36) => ICO.en(nombre, 0, 0, tam, col, '#fff'); // un objeto, sobre un disco blanco para que se lea
  const movil = (r) => `<rect x="${-r * 0.42}" y="${-r * 1.0}" width="${r * 0.84}" height="${r * 1.6}" rx="${r * 0.16}" fill="#263238"/><rect x="${-r * 0.32}" y="${-r * 0.84}" width="${r * 0.64}" height="${r * 1.14}" rx="${r * 0.06}" fill="#80cbc4"/>`;

  // ---- fondos: un suelo y algo de cielo o de pared, iguales en todas las escenas del mismo tipo ----
  const piso = (col = '#dde4ea', borde = '#c9d3db') => `<rect x="0" y="136" width="200" height="14" fill="${col}"/><line x1="0" y1="136" x2="200" y2="136" stroke="${borde}" stroke-width="1.5"/>`;
  const suelo = piso();
  const nube = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})" fill="#fff"><ellipse rx="16" ry="7"/><ellipse cx="-8" cy="-5" rx="8" ry="6"/><ellipse cx="5" cy="-7" rx="10" ry="8"/></g>`;
  const cielo = nube(30, 24) + nube(88, 15, 0.6);
  const AMB = {
    neutro: ['#f1f5f9', suelo],
    sala: ['#f6f0e7', piso('#e7dccd', '#d6c8b4')],
    comi: ['#e3e9f4', piso('#d0d9e7', '#bcc7d8')],
    calle: ['#e6f1f9', cielo + piso('#aab7c0', '#90a0aa') + `<line x1="4" y1="144" x2="200" y2="144" stroke="#fff" stroke-width="2" stroke-dasharray="14 12" opacity="0.85"/>`],
    parque: ['#e6f1f9', cielo + piso('#cfe8c9', '#b2d8a9')],
  };
  const esc = (inner, amb = 'neutro', fondo) => svg(AMB[amb][1] + inner, fondo || AMB[amb][0]);
  const ciudad = `<g fill="#d3e0ea"><rect x="6" y="94" width="26" height="42"/><rect x="36" y="78" width="22" height="58"/><rect x="64" y="102" width="30" height="34"/><rect x="102" y="86" width="24" height="50"/><rect x="132" y="100" width="28" height="36"/><rect x="166" y="82" width="26" height="54"/></g>`;

  // ---- decorado: casa, edificios con su cartel, árbol, banco, farola y cajero (base en el suelo) ----
  const ventana = (x, y, luz = '#bfe3f7') => `<rect x="${x - 6.5}" y="${y}" width="13" height="13" rx="2" fill="${luz}" stroke="#fff" stroke-width="2"/>`;
  const casa = (x, k = 1, y = 136) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-34" y="-50" width="68" height="50" fill="#ffe8cc" stroke="#e0bd8c" stroke-width="1.5"/><path d="M -42 -48 L 0 -84 L 42 -48 Z" fill="#c0392b" stroke="#a93226" stroke-width="1.5" stroke-linejoin="round"/><rect x="-8" y="-27" width="16" height="27" rx="2" fill="#8d5524"/><circle cx="4" cy="-13" r="1.5" fill="#f2c94c"/>${ventana(-21, -40)}${ventana(21, -40)}</g>`;
  const cartel = (nombre, col, y, tam = 22) => `<circle cx="0" cy="${y}" r="${tam * 0.72}" fill="#fff" stroke="${col}" stroke-width="2"/>${ICO.en(nombre, 0, y, tam, col)}`;
  const edificio = (x, w, h, pared, banda, extra = '', o = {}) => `<g transform="translate(${x},136)"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${pared}" stroke="${banda}" stroke-width="1.5"/><rect x="${-w / 2 - 3}" y="${-h - 7}" width="${w + 6}" height="9" rx="2" fill="${banda}"/>` +
    `<rect x="-10" y="-28" width="20" height="28" rx="2" fill="${o.puerta || '#bfe3f7'}" stroke="${banda}" stroke-width="1.5"/><line x1="0" y1="-28" x2="0" y2="0" stroke="${banda}" stroke-width="1.2"/>` +
    [-1, 1].map((s) => ventana(s * (w / 2 - 14), -h + 12, o.luz) + (h > 62 ? ventana(s * (w / 2 - 14), -h + 34, o.luz) : '')).join('') + extra + `</g>`;
  const arbol = (x, k = 1) => `<g transform="translate(${x},136) scale(${k})"><rect x="-4" y="-36" width="8" height="36" rx="2" fill="#8d5524"/><circle cx="-13" cy="-40" r="13" fill="#4caf50"/><circle cx="13" cy="-40" r="13" fill="#4caf50"/><circle cx="0" cy="-52" r="20" fill="#43a047"/></g>`;
  const banco = (x) => `<g transform="translate(${x},136)"><path d="M -16 -16 v 16 M 16 -16 v 16 M -16 -30 v 12 M 16 -30 v 12" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/><rect x="-22" y="-20" width="44" height="5" rx="2" fill="#a1887f"/><rect x="-22" y="-32" width="44" height="5" rx="2" fill="#a1887f"/></g>`;
  const farola = (x) => `<g transform="translate(${x},136)"><path d="M 0 0 V -80 q 0 -8 -10 -8 h -8" fill="none" stroke="#546e7a" stroke-width="3.5" stroke-linecap="round"/><path d="M -26 -88 h 12 l -2 8 h -8 Z" fill="#f2c94c" stroke="#546e7a" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  const cajero = (x) => `<g transform="translate(${x},136)"><rect x="-44" y="-104" width="88" height="104" fill="#e0f2f1" stroke="#b2dfdb" stroke-width="1.5"/><rect x="-24" y="-82" width="48" height="66" rx="5" fill="#00897b"/><rect x="-17" y="-75" width="34" height="20" rx="2" fill="#bfe3f7" stroke="#fff" stroke-width="2"/>` +
    [0, 1, 2].map((i) => [0, 1].map((j) => `<rect x="${-14 + i * 10}" y="${-49 + j * 8}" width="7" height="5" rx="1" fill="#fff"/>`).join('')).join('') +
    `<g><rect x="-11" y="-32" width="22" height="10" rx="1.5" fill="#66bb6a" stroke="#2e7d32" stroke-width="1.2"/>${Ts('translate', '0 6;0 6;0 0;0 6', 2.8, '0;0.5;0.6;1')}</g><rect x="-15" y="-34" width="30" height="5" rx="2" fill="#263238"/></g>`;
  // la chincheta roja que dice «aquí»: está clavada, da un salto y vuelve
  const chincheta = (x, y, col = ROJO, borde = '#b71c1c') => `<g transform="translate(${x},${y})"><g><path d="M 0 0 C -11 -13 -13 -19 -13 -25 A 13 13 0 1 1 13 -25 C 13 -19 11 -13 0 0 Z" fill="${col}" stroke="${borde}" stroke-width="1.5"/><circle cx="0" cy="-25" r="5" fill="#fff"/>${Ts('translate', '0 0;0 0;0 -12;0 0;0 -4;0 0', 2.8, '0;0.4;0.58;0.76;0.86;1')}</g></g>`;

  // ---- familias de escena ----
  // un lugar: quien cuenta está allí y la chincheta lo señala
  const lugar = (deco, pin, amb = 'calle', x = 40) => esc(deco + yo(x, { alto: 78, cara: 'serio' }) + chincheta(pin[0], pin[1]), amb);
  // llamar por teléfono: quien llama a la izquierda, las ondas y, en el globo, a quién se llama
  const globo = (inner) => `<rect x="104" y="18" width="90" height="116" rx="16" fill="#fff" stroke="#b0bec5" stroke-width="2"/>${inner}`;
  const llama = (dcha) => esc(yo(38, { alto: 96, bd: -150, objD: movil }) + ondas(74, 56) + globo(dcha));
  // lo que se llevan: está junto a quien cuenta; la silueta gris lo coge y se va con ello
  const KT_ROBO = '0;0.16;0.36;0.44;0.8;0.82;1', OP_ROBO = A('opacity', '1;1;0;0;1', 3.4, ' keyTimes="0;0.76;0.8;0.86;1"');
  const robo = (obj, y = 90) => esc(yo(38, { cara: 'susto', alto: 96, bd: -70 }) +
    `<g><g>${otro(160, { flip: true, bd: -80 })}${Ts('translate', '0 0;0 0;-36 0;-36 0;84 0;0 0;0 0', 3.4, KT_ROBO)}${OP_ROBO}</g></g>` +
    `<g><g><g transform="translate(82,${y})">${obj}</g>${Ts('translate', '0 0;0 0;0 0;6 -2;126 -2;0 0;0 0', 3.4, KT_ROBO)}${OP_ROBO}</g></g>`);
  // algo o alguien que se va por la derecha: se ve quieto un momento, acelera y sale; vuelve a aparecer fundiéndose
  const estela = (x, y, dur) => [0, 1, 2].map((i) => `<line x1="${x}" y1="${y + i * 12}" x2="${x - 22 + i * 4}" y2="${y + i * 12}" stroke="#90a4ae" stroke-width="3" stroke-linecap="round" opacity="0">${A('opacity', '0;0;1;1;0;0', dur, ' keyTimes="0;0.16;0.32;0.7;0.74;1"')}</line>`).join('');
  const huye = (inner, o = {}) => { const x = o.x ?? 60, dur = o.dur || 3.2;
    return esc((o.amb ? '' : ciudad) + (o.deco || '') + `<g><g>${inner}${estela(o.ex ?? -34, o.ey ?? 74, dur)}${T('translate', `${x} 0;${x} 0;${x + 260} 0;${x} 0;${x} 0`, dur, ' calcMode="spline" keyTimes="0;0.18;0.74;0.76;1" keySplines="0 0 1 1;0.55 0 1 0.75;0 0 1 1;0 0 1 1"')}${A('opacity', '1;1;0;0;1', dur, ' keyTimes="0;0.7;0.74;0.8;1"')}</g></g>`, o.amb || 'calle'); };
  // coches, autobús, metro y ambulancia: los mismos dibujos de los viajes de SAAC Med; gris = con la silueta al volante
  const coche = (tipo, color, ancho = 150, alto = 84, gris) => { const v = window.COCHE.TIPOS[tipo], k = Math.min(ancho / v.ancho, alto / (v.alto || 175));
    return `<g transform="translate(${-v.ancho * k / 2},138) scale(${k})">${window.COCHE.dibujar(tipo, color, [])}${gris ? `<circle cx="${v.asientos[0]}" cy="${v.base - 17}" r="14" fill="${GRIS}"/>` : ''}</g>`; };
  const veh = (tipo, color) => huye(coche(tipo, color, 150, 84, true), { x: 88, ex: -84, ey: 84 });
  // patinete, moto, bici y monopatín: la silueta montada encima
  const monta = (nombre, o) => huye(otro(o.x || 0, Object.assign({ alto: 78, sombra: false }, o)) + en(0, 104, ico(nombre, 70, '#455a64')), { x: 70, ex: -48 });
  const brilla = (nombre, px, py, col = AZUL) => svg(en(100, 78, ico(nombre, 92, col)) + `<circle cx="${px}" cy="${py}" r="6" fill="#b0bec5" stroke="#546e7a" stroke-width="2"/>` + estrella(px + 12, py - 12, 9) + estrella(px - 14, py + 10, 6, '#f2c94c', parpadea(2, 0.7)));
  // calzado que camina
  const zapato = (tipo, col) => tipo === 'chancla' ? `<ellipse cx="0" cy="0" rx="13" ry="26" fill="${col}"/><path d="M -9 -4 L 0 -16 L 9 -4" fill="none" stroke="#263238" stroke-width="3.5" stroke-linecap="round"/>`
    : tipo === 'zapato' ? `<path d="M -26 8 q 0 -22 16 -22 q 8 0 12 10 l 22 6 q 6 2 4 8 Z" fill="${col}"/><rect x="-26" y="8" width="54" height="6" rx="3" fill="#263238"/>`
      : `<path d="M -26 8 q -2 -24 14 -24 q 6 0 10 9 l 24 7 q 8 3 6 8 Z" fill="${col}"/><path d="M -6 -6 l 6 -5 M 2 -3 l 6 -5 M 10 0 l 5 -5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><rect x="-28" y="8" width="58" height="7" rx="3.5" fill="#fff" stroke="#b0bec5"/>`;
  const pasos = (tipo, col) => esc(en(62, 110, zapato(tipo, col), Ts('translate', '0 0;0 -20;0 0;0 0', 2.4, '0;0.2;0.42;1')) + en(136, 110, zapato(tipo, col), Ts('translate', '0 0;0 0;0 -20;0 0;0 0', 2.4, '0;0.5;0.7;0.92;1')));
  const MODELO = Object.assign({}, NEUTRO, { id: 'pa-mod', pelo: 'corto', colorPelo: '#5b3a1e', ojos: '#5a3a1e', colorSup: '#90a4ae' });
  const rostro = (c, boca, R0, extra) => { const F = AV.cara(c), k = R0 / F.radio; return `<g transform="translate(0,${-F.centro[1] * k}) scale(${k})">${AV.cabeza(c, { boca, sinFoto: true })}${extra ? extra(F, F.radio) : ''}</g>`; };
  const cabeza = (extra, o = {}) => svg(`<g transform="translate(100,74)">${rostro(Object.assign({}, MODELO, o.c), o.boca || 'tranquila', 46, extra)}</g>`);

  // la familia: los acompañantes de la app, si los hay
  const familia = () => { const ac = (window.ANTCORE.contexto().acomps || []).slice(0, 2).map(limpio); const l = ac.length ? ac : [AMIGA];
    return l.map((c, i) => fig(c, (l.length > 1 ? 130 : 149) + i * 38, { alto: l.length > 1 ? 84 : 92, y: 128 })).join(''); };
  // «Necesito asistencia médica»: la médica de SAAC Med cura al protagonista (le pone una venda en el brazo)
  const medica = () => limpio(window.ANTCORE.contexto().med || AMIGA);
  const AA = {
    3: () => esc(yo(70, { cara: 'mal', bd: -62 }) + fig(medica(), 132, { alto: 112, flip: true, bd: -74, md: 'frota' }) +
      `<g transform="translate(101,80)"><rect x="-9" y="-5" width="18" height="10" rx="3" fill="#fff" stroke="#b0bec5" stroke-width="1.2">${As('opacity', '1;1;0;0;1', 3.2, '0;0.5;0.56;0.8;1')}</rect></g>` +
      `<g transform="translate(100,30)"><g><circle r="15" fill="#fff" stroke="#e53935" stroke-width="2.5"/><path d="M -8 0 h 16 M 0 -8 v 16" stroke="#e53935" stroke-width="5" stroke-linecap="round"/>${late()}</g></g>`, 'neutro', '#ffebee'),
  };
  const KT_GOLPE = '0;0.25;0.8;1'; // el golpe: empieza en el impacto, se retira, espera y vuelve a dar
  const chispa = (x, y, r = 11, ini = 0) => estrella(x, y, r, ROJO, As('opacity', '1;0;0;1', 2.8, KT_GOLPE, ini ? ` begin="${ini}s"` : ''));
  const E = {
    1: () => esc(yo(64, { cara: 'mal', anim: Ts('translate', '-6 0;0 0;0 0;-6 0', 2.8, KT_GOLPE) }) + otro(140, { flip: true, bd: -88, anim: Ts('translate', '-16 0;0 0;0 0;-16 0', 2.8, KT_GOLPE) }) + chispa(94, 60, 12)),
    2: () => esc(yo(58, { cara: 'mal' }) + otro(142, { flip: true, bd: -78, md: 'aprieta' }) + insulto(110, 30)),
    3: () => esc(yo(62, { cara: 'enfado', bd: -60, md: 'aprieta' }) + otro(138, { flip: true, bd: -60, md: 'aprieta' }) + bocadillo(48, 20, '¡!', alterna(1)) + bocadillo(152, 20, '¡!', alterna(0), '#eceff1')),
    4: () => esc(yo(56, { cara: 'susto', bd: -150, bi: 150, anim: Ts('translate', '-1.5 0;1.5 0;-1.5 0', 1.8) }) + otro(146, { flip: true, bd: -88, objD: (r) => ICO.en('pistola', r * 0.5, -r * 0.2, r * 1.5, '#263238') }) + bocadillo(118, 24, '¡dame!', late(), '#eceff1')),
    5: () => robo(cosa('wallet', '#8d5524')),
    6: () => esc(yo(56, { cara: 'susto', bd: -100, anim: Ts('translate', '0 0;-10 0;-10 0;0 0', 3, '0;0.25;0.7;1') }) + otro(146, { flip: true, bd: -60, md: 'aprieta', anim: Ts('translate', '0 0;-8 0;-8 0;0 0', 3, '0;0.25;0.7;1') }) + en(100, 56, cosa('ban', ROJO, 34), late())),
    7: () => esc(`<rect x="82" y="116" width="78" height="5" rx="2" fill="#a1887f"/><path d="M 90 121 v 15 M 152 121 v 15" stroke="#8d6e63" stroke-width="4"/>` + en(120, 88, ico('monitor', 62, AZUL)) + yo(40, { cara: 'susto', alto: 96, bd: -50 }) +
      `<circle cx="172" cy="38" r="25" fill="#eceff1" stroke="#b0bec5" stroke-width="2"/>` + otro(172, { alto: 42, y: 60, sombra: false }) +
      `<g><g>${en(120, 82, ico('banknote', 30, '#27ae60'))}${Ts('translate', '0 0;0 0;44 -34;44 -34', 3, '0;0.25;0.75;1')}${As('opacity', '1;1;1;0', 3, '0;0.25;0.8;1')}</g></g>`, 'sala'),
    8: () => huye(yo(0, { anda: true, cara: 'susto', bd: -40, bi: 40 }), { x: 92, amb: 'sala', deco: en(34, 92, ico('door-open', 86, '#8d5524')), ex: -30 }),
    9: () => esc(ciudad + yo(100, { cara: 'mal', bd: -50, bi: 50, anim: Ts('rotate', '-4 0 -40;4 0 -40;-4 0 -40', 3.2) }) + duda(44, 56, 34) + duda(158, 64, 28, parpadea(2.4, 0.8)) + duda(150, 112, 20, parpadea(2.4, 1.6)), 'calle'),
    10: () => esc(`<g transform="translate(58,134)"><g>${yo(0, { y: 0, cara: 'mal', bd: -120, bi: 120, sombra: false })}${T('rotate', '80;80;0;0;80', 3.4, ' calcMode="spline" keyTimes="0;0.48;0.58;0.72;1" keySplines="0 0 1 1;0.4 0 0.2 1;0 0 1 1;0.6 0 1 0.8"')}</g></g>` +
      estrella(50, 84, 9, '#f2c94c', As('opacity', '1;0.3;1;0;0;1', 3.4, '0;0.2;0.44;0.5;0.96;1')) + estrella(76, 70, 7, '#f2c94c', As('opacity', '1;1;0.3;0;0;1', 3.4, '0;0.2;0.44;0.5;0.96;1'))),
    11: () => esc(yo(54, { bd: -80 }) + en(136, 80, ico('id-card', 62, AZUL), Ts('scale', '1 1;1 1;0.05 1;1 1;1 1', 3.2, '0;0.3;0.45;0.6;1')) + en(170, 34, ico('repeat', 28, '#27ae60'), Ts('rotate', '0;0;360;360', 3.2, '0;0.3;0.6;1')), 'comi'),
    12: () => esc(yo(60, { cara: 'mal', bd: -50, bi: 50 }) + `<g><g>${en(138, 44, cosa('key', '#e67e22', 34))}${T('translate', '0 0;0 0;0 62;0 62', 3, ' calcMode="spline" keyTimes="0;0.2;0.55;1" keySplines="0 0 1 1;0.6 0 1 0.8;0 0 1 1"')}${As('opacity', '1;1;1;0;0', 3, '0;0.2;0.5;0.62;1')}</g></g>` + duda(138, 72, 40, As('opacity', '0;0;1;1', 3, '0;0.58;0.7;1'))),
  };
  const B = {
    3: () => llama(familia()),
    4: () => llama(fig(AMIGA, 130, { alto: 80, y: 128, bi: 150, mi: 'saluda' }) + fig(AMIGO, 168, { alto: 80, y: 128, bd: -150, md: 'saluda' })),
    5: () => llama(casa(149, 0.92, 128) + en(176, 42, ico('phone', 22, VERDE), Ts('rotate', '0;-14;14;-14;14;0;0', 2.6, '0;0.1;0.2;0.3;0.4;0.5;1'))),
    6: () => llama(otro(149, { alto: 92, y: 128 }) + duda(178, 50, 28)),
  };
  // sí y no: el trazo ya está dibujado, se borra y se vuelve a trazar
  const trazo = (d, col, L) => svg(`<path d="${d}" fill="none" stroke="${col}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L} ${L * 3}" stroke-dashoffset="0">${A('stroke-dashoffset', `0;0;${L + 24};0;0`, 3, ' calcMode="spline" keyTimes="0;0.45;0.46;0.85;1" keySplines="0 0 1 1;0 0 1 1;0.4 0 0.2 1;0 0 1 1"')}</path>`);
  const F = { 1: () => trazo('M 46 80 L 84 116 L 156 34', '#27ae60', 164), 2: () => trazo('M 54 32 L 146 118 M 146 32 L 54 118', ROJO, 128) };
  const nota = (x, y, ini) => en(x, y, ico('music', 16, '#8e44ad'), parpadea(2.4, ini));
  const H = {
    1: () => lugar(casa(124, 1.05), [124, 49]),
    2: () => lugar(edificio(126, 104, 64, '#e3eefc', '#1e63d8', cartel('school', '#1e63d8', -42, 20) + `<path d="M 40 -71 v -20" stroke="#546e7a" stroke-width="2"/><path d="M 40 -91 l 14 5 l -14 5 Z" fill="#e53935"/>`), [126, 66]),
    3: () => lugar(arbol(104, 0.8) + banco(104) + arbol(160, 1.15), [160, 56], 'parque'),
    4: () => lugar(edificio(126, 96, 70, '#4a3566', '#8e44ad', cartel('copa', '#8e44ad', -44, 22), { puerta: '#2d2040', luz: '#ffe082' }) + nota(86, 40, 0) + nota(176, 52, 1.2), [126, 60]),
    5: () => lugar(ciudad + farola(164), [100, 134], 'calle', 52),
    6: () => lugar(edificio(126, 112, 76, '#fff1df', '#e67e22', cartel('shopping-bag', '#e67e22', -50, 24) + `<path d="M -22 -30 h 44 l 4 8 h -52 Z" fill="#e67e22"/>`), [126, 54]),
    7: () => esc(cajero(140) + yo(70, { alto: 84, cara: 'serio', bd: -82 }) + chincheta(140, 52), 'calle'),
    8: () => esc(yo(66, { cara: 'serio', bd: -55, bi: 55, md: 'aprieta', mi: 'aprieta' }) + chincheta(140, 132, '#90a4ae', '#607d8b') + duda(140, 76, 36)),
  };
  const I = {
    3: () => esc(casa(150, 1) + yo(38, { alto: 84, cara: 'serio' }) + otro(90, { anim: Ts('scale', '1;1.05;1;1', 2.8, '0;0.22;0.45;1') }), 'calle'),
    4: () => esc(yo(72) + otro(128, { bd: -150, md: 'saluda' }) + en(100, 30, ico('heart', 24, ROJO), late())),
    5: () => esc(otro(100, { anim: Ts('translate', '-3 0;3 0;-3 0', 3.2) }) + duda(100, 30, 30) + duda(54, 72, 24, parpadea(2.4, 0.8)) + duda(146, 72, 24, parpadea(2.4, 1.6))),
  };
  const talla = (vals, flecha, yF) => esc(`<line x1="150" y1="40" x2="150" y2="136" stroke="#b0bec5" stroke-width="3" stroke-dasharray="4 5"/>` + `<g transform="translate(92,138)"><g>${otro(0, { y: 0, sombra: false })}${Ts('scale', vals, 3)}</g></g>` + en(166, yF, ico(flecha, 34, '#e67e22'), Ts('translate', flecha === 'arrow-up' ? '0 8;0 -8;0 8' : '0 -8;0 8;0 -8', 3)));
  const K = {
    4: () => talla('1 0.85;1 1.2;1 0.85', 'arrow-up', 56), 5: () => talla('0.9 0.9;0.9 0.62;0.9 0.9', 'arrow-down', 96),
    15: () => cabeza((F, R) => [-1, 1].map((s) => `<rect x="${s * F.oreja[0] * 0.7 - R * 0.09}" y="${F.ojo[1] - R * 0.12}" width="${R * 0.18}" height="${R * 0.7}" rx="${R * 0.08}" fill="#5b3a1e">${parpadea(2.4)}</rect>`).join('')),
    16: () => svg(`<path d="M 30 75 Q 100 14 170 75 Q 100 136 30 75 Z" fill="#fff" stroke="#263238" stroke-width="5"/><circle cx="100" cy="75" r="26" fill="#5b3a1e">${A('fill', '#5b3a1e;#1e63d8;#27ae60;#1d1d1d;#5b3a1e', 6)}${As('cx', '86;114;86', 3.2)}</circle><circle cx="100" cy="75" r="11" fill="#111">${As('cx', '86;114;86', 3.2)}</circle>` +
      `<path d="M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z" fill="#f2c9a0" stroke="#263238" stroke-width="5">${A('d', 'M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 136 30 75 Z;M 30 75 Q 100 14 170 75 Q 100 14 30 75 Z', 3.2, ' keyTimes="0;0.86;0.93;1"')}</path>`),
  };
  const J = {
    4: () => pasos('zapatilla', '#e53935'), 10: () => pasos('zapato', '#5b3a1e'), 16: () => pasos('chancla', '#1e63d8'),
    6: () => brilla('ear', 108, 104), 12: () => cabeza((F, R) => `<circle cx="${R * 0.13}" cy="${F.nariz[1] + R * 0.02}" r="${R * 0.09}" fill="none" stroke="#607d8b" stroke-width="${R * 0.05}"/><g transform="translate(${R * 0.36},${F.nariz[1] - R * 0.16}) scale(${R / 50})">${estrella(0, 0, 8)}</g>`),
    17: () => cabeza((F, R) => { const y = F.centro[1] - R * 0.42; return `<path d="M ${-R * 1.04} ${y} Q 0 ${y - R * 1.75} ${R * 1.04} ${y} Q 0 ${y - R * 0.42} ${-R * 1.04} ${y} Z" fill="#c0392b"/><g transform="translate(${R * 1.0},${y})"><g><path d="M 0 0 l ${R * 0.5} ${R * 0.2} l ${-R * 0.3} ${R * 0.14} Z M 0 0 l ${R * 0.34} ${R * 0.5} l ${-R * 0.3} ${-R * 0.1} Z" fill="#c0392b"/>${Ts('rotate', '-12;14;-12', 2.4)}</g></g>`; }, { c: { pelo: 'calvo' } }),
    18: () => svg(`<rect x="30" y="52" width="150" height="46" rx="23" fill="#f2c9a0"/><circle cx="176" cy="75" r="22" fill="#f2c9a0"/><path d="M 62 78 q 10 -22 20 0 q 10 22 20 0 q 10 -22 20 0 M 74 64 l 36 22 M 110 64 l -36 22" fill="none" stroke="#263238" stroke-width="4" stroke-linecap="round" stroke-dasharray="230 690" stroke-dashoffset="0">${A('stroke-dashoffset', '0;0;250;0;0', 3.4, ' keyTimes="0;0.35;0.36;0.9;1"')}</path>`),
  };
  const L = {
    1: () => robo(cosa('wallet', '#8d5524')), 2: () => robo(cosa('banknote', '#27ae60')), 3: () => robo(cosa('gem', '#00acc1')), 4: () => robo(cosa('shopping-bag', '#8e44ad')), 5: () => robo(cosa('cascos-musica', '#5c6bc0')), 6: () => robo(cosa('smartphone', '#263238')),
    7: () => robo(cosa('patinete', '#00897b', 40), 108), 8: () => robo(cosa('bike', '#e67e22', 40), 108), 9: () => robo(`<circle r="25" fill="#fff"/><g transform="translate(-1,-1) scale(0.62)">${zapato('zapatilla', '#e53935')}</g>`),
    10: () => robo(cosa('backpack', '#1e63d8')), 11: () => robo(cosa('shirt', '#e67e22')),
    12: () => robo(`<rect x="-19" y="-19" width="38" height="38" rx="8" fill="#fff" stroke="#e67e22" stroke-width="2.5" stroke-dasharray="6 4"/>${duda(0, 10, 28, '')}`),
  };
  // un arma en la mano de la silueta, que da un paso hacia delante; saltan chispas
  const arma = (nombre, col, ang, tam = 2.6, girada) => esc(otro(134, { flip: true, bd: ang,
    objD: (r) => (girada ? `<g transform="scale(-1,1)">${ICO.en(nombre, -r * tam * 0.36, -r * tam * 0.32, r * tam, col)}</g>` : ICO.en(nombre, r * tam * 0.36, -r * tam * 0.36, r * tam, col)),
    anim: Ts('translate', '-22 0;0 0;0 0;-22 0', 2.8, KT_GOLPE) }) + chispa(40, 96, 10) + chispa(24, 74, 7, 0.15));
  const M = {
    1: () => esc(otro(128, { flip: true, bd: -88, anim: Ts('translate', '-34 0;0 0;0 0;-34 0', 2.8, KT_GOLPE) }) + chispa(50, 62, 14)),
    2: () => arma('cuchillo', '#455a64', -92), 3: () => arma('botella', '#00897b', -140, 2.8), 4: () => arma('hacha', '#8d5524', -140, 3.2), 5: () => arma('palo', '#8d5524', -140, 3.4),
    6: () => arma('syringe', '#00acc1', -88, 2.4, true),
    7: () => esc(otro(132, { flip: true, bd: -88, objD: (r) => ICO.en('pistola', r * 0.75, r * 0.15, r * 2.4, '#263238'), anim: Ts('rotate', '3;0;0;3', 2.8, '0;0.2;0.92;1') }) + estrella(48, 60, 13, '#e67e22', As('opacity', '1;0;0;1', 2.8, '0;0.2;0.92;1'))),
    8: () => esc(yo(54, { cara: 'mal', alto: 96 }) + `<g><g>${en(0, 74, cosa('mail', AZUL, 40))}${Ts('translate', '126 0;126 0;220 0;126 0;126 0', 3.6, '0;0.45;0.5;0.8;1')}${As('opacity', '1;1;0;0;1;1', 3.6, '0;0.4;0.45;0.5;0.6;1')}</g></g>` + insulto(150, 26, As('opacity', '1;1;0;0;1;1', 3.6, '0;0.4;0.45;0.8;0.88;1')), 'sala'),
    9: () => esc(yo(54, { cara: 'mal', alto: 96 }) + en(134, 86, cosa('globe', '#1e63d8', 44), late(2.6)) + insulto(150, 28, parpadea(2.6, 0.6)), 'sala'),
    10: () => esc(otro(60, { bd: -70 }) + ondas(92, 52) + insulto(148, 50)),
  };
  const N = {
    1: () => huye(otro(0, { anda: true, bd: -50, bi: 50 }), { ex: -42 }), 2: () => monta('patinete', { y: 124, x: -6, bd: -60 }), 3: () => monta('moto', { y: 104, pose: 'sentado', bd: -70 }), 4: () => monta('bike', { y: 100, pose: 'sentado', bd: -70 }), 5: () => veh('autobus', '#e94f37'), 6: () => veh('turismo', '#4f4f4f'), 7: () => monta('monopatin', { y: 114, bd: -40, bi: 40 }), 8: () => veh('metro', '#2d9cdb'),
  };
  // lo que dice el agente: siempre el agente de uniforme con quien cuenta, en la sala de la policía o en la calle
  const llega = (x0, x1) => Ts('translate', `${x0} 0;${x0} 0;${x1} 0;${x1} 0`, 3.4, '0;0.12;0.72;1');
  const tarjeta = (x, y) => en(x, y, ico('id-card', 60, AZUL), Ts('scale', '1 1;1 1;0.05 1;1 1;1 1', 3.2, '0;0.3;0.45;0.6;1'));
  const FRASE = {
    policia: () => esc(agente(100, { bd: -150, md: 'saluda' }), 'comi'),
    ayudar: () => esc(agente(66, { bd: -80 }) + yo(134, { flip: true, bd: -80 }) + en(100, 42, ico('heart', 30, ROJO), late()), 'comi'),
    tranquilo: () => svg(`<g transform="translate(100,76)"><g>${rostro(prota(), 'calma', 46)}${Ts('scale', '1;1.07;1', 4)}</g></g>`, '#e0f2f1'),
    espera: () => esc(agente(62, { bd: -140 }) + en(140, 80, ico('hourglass', 64, '#e67e22'), Ts('rotate', '0;0;180;180', 3.2, '0;0.6;0.85;1')), 'comi'),
    llamar: () => esc(agente(78, { bd: -150, objD: movil }) + ondas(118, 52), 'comi'),
    hablar: () => esc(agente(56, { alto: 100 }) + yo(144, { flip: true, alto: 92 }) + bocadillo(72, 20, '···', alterna(1)) + bocadillo(128, 20, '···', alterna(0), '#e0f2f1'), 'comi'),
    casa: () => esc(casa(154, 1.08) + `<g><g>${agente(0, { anda: true, k: 0.8 })}${yo(32, { anda: true, k: 0.8 })}${llega(22, 82)}</g></g>`, 'calle'),
    comisaria: () => esc(edificio(148, 88, 72, '#e3ebf7', AZUL, cartel('shield', AZUL, -46, 22)) + `<g><g>${coche('turismo', '#12305c', 100, 58)}<circle cx="-4" cy="94" r="4.5" fill="#1e63d8">${As('fill', '#1e63d8;#e53935;#1e63d8', 1.6)}</circle>${llega(54, 96)}</g></g>`, 'calle'),
    ambulancia: () => esc(edificio(150, 84, 78, '#ffffff', '#c0392b', cartel('plus', ROJO, -52, 22)) + `<g><g>${coche('ambulancia', '#ffffff', 104, 64)}${llega(56, 96)}</g></g>`, 'calle'),
    documento: () => esc(agente(56, { bd: -80 }) + tarjeta(138, 82) + duda(174, 40, 30), 'comi'),
    gracias: () => esc(agente(58, { bd: -150, md: 'saluda' }) + yo(134, { bd: -150, bi: 150, anim: Ts('translate', '0 0;0 -12;0 0;0 0', 2, '0;0.22;0.45;1') }) + estrella(96, 40, 12) + estrella(176, 34, 10, '#f2c94c', parpadea(2, 0.6)) + estrella(178, 92, 8, '#f2c94c', parpadea(2, 1.2)), 'comi', '#fff8e1'),
    '091': () => esc(yo(50, { alto: 96, bd: -150, objD: movil }) + ondas(86, 56) + en(150, 84, `<text x="0" y="14" text-anchor="middle" font-size="40" font-weight="900" fill="${AZUL}">091</text>`, late(2.4)), 'comi'),
    verdad: () => esc(yo(84, { bd: -100, md: 'aprieta' }) + en(146, 60, cosa('circle-check', '#27ae60', 44), late())),
    pregunto: () => esc(yo(84, { cara: 'serio', bd: -160, md: 'saluda' }) + duda(144, 74, 54)),
    nose: () => esc(yo(100, { cara: 'serio', bd: -60, bi: 60, md: 'aprieta', mi: 'aprieta' }) + duda(48, 50, 30) + duda(152, 50, 30, parpadea(2.4, 1.2))),
  };
  const TABLA = { A: AA, E, B, F, H, I, K, J, L, M, N };
  window.POLANIM = {
    tiene: (ref, n) => !!(TABLA[ref] && TABLA[ref][n]),
    de: (ref, n) => (TABLA[ref] && TABLA[ref][n] ? TABLA[ref][n]() : ''),
    frase: (k) => (FRASE[k] ? FRASE[k]() : ''),
  };
})();
