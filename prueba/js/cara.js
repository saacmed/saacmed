// SAAC Med · caras. Diseño y autoría: Santiago Díaz Fandiño (© 2026). Dibujo en SVG a partir de sus láminas.
// Redibujada en SVG a partir de las láminas que eligió Santi el 27-12-2026 (cara base y 20 expresiones):
// contorno fino, ojos con blanco e iris oscuro, cejas finas, nariz discreta, mofletes rosados.
// Cabeza de radio R centrada en (0,0); cada rasgo es una pieza para poder combinarla y animarla.
(function () {
  const n = (v) => Math.round(v * 10) / 10;
  const osc = (hex, f) => { const h = hex.replace('#', ''); const c = [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };

  // Tonos de piel y contorno, tomados de la lámina de Santi.
  const PIELES = ['#FFE3CD', '#F8CFAF', '#EBB68A', '#D9A069', '#C48550', '#9D673B', '#7E4C2B', '#5F351D'];
  const BORDES = ['#B78467', '#B48164', '#A8704B', '#966338', '#7F4923', '#673A19', '#4E2811', '#36180D'];
  const bordeDe = (piel) => { const i = PIELES.indexOf(String(piel).toUpperCase()); return i >= 0 ? BORDES[i] : osc(piel, 0.66); };

  // Las 20 expresiones de la lámina (mismo orden). ce = cejas [punta de dentro, de fuera] en R (+ = baja);
  // oj = ojos; bo = boca; ex = extras.
  const EXP = {
    sonrisa: { ce: [0, 0], oj: 'abierto', bo: 'sonrisa' },
    feliz: { ce: [-0.04, -0.02], oj: 'feliz', bo: 'risa' },
    tranquila: { ce: [0.01, 0.01], oj: 'abierto', bo: 'neutra' },
    triste: { ce: [-0.09, 0.05], oj: 'abierto', bo: 'triste', ex: ['ojeras'] },
    llora: { ce: [-0.11, 0.06], oj: 'llorar', bo: 'llanto', ex: ['lagrimas', 'arrugasT'] },
    dolor: { ce: [0.1, -0.03], oj: 'apretado', bo: 'dientes', ex: ['arrugas'] },
    susto: { ce: [-0.12, 0.0], oj: 'grande', bo: 'susto', ex: ['arrugasT'] },
    enfado: { ce: [0.13, -0.07], oj: 'abierto', bo: 'triste', ex: ['arrugas'] },
    sorpresa: { ce: [-0.13, -0.13], oj: 'grande', bo: 'o' },
    nervios: { ce: [-0.09, 0.04], oj: 'lado', bo: 'dientes' },
    aburre: { ce: [0.02, 0.02], oj: 'medio', bo: 'triste', ex: ['ojeras'] },
    dormido: { ce: [0.01, 0.01], oj: 'cerrado', bo: 'sonrisa' },
    cansado: { ce: [-0.07, 0.05], oj: 'medio', bo: 'pequena', ex: ['ojeras'] },
    mareo: { ce: [-0.09, 0.05], oj: 'espiral', bo: 'ondulada', ex: ['arrugasT'] },
    nauseas: { ce: [-0.1, 0.05], oj: 'abierto', bo: 'puchero', ex: ['verde'] },
    vomito: { ce: [-0.07, 0.04], oj: 'apretado', bo: 'puchero', ex: ['mofletes', 'arrugas'] },
    duda: { ce: [0.03, 0.03], oj: 'lado', bo: 'ladeada', asim: 1 },
    verguenza: { ce: [-0.07, 0.03], oj: 'lado', bo: 'sonrisa', ex: ['rubor'] },
    abierta: { ce: [0.09, -0.03], oj: 'apretado', bo: 'abierta', ex: ['arrugas'] },
    tapada: { ce: [-0.09, 0.05], oj: 'medio', bo: 'pequena', ex: ['narizRoja'] },
  };
  Object.assign(EXP, { contento: EXP.feliz, calma: EXP.tranquila, pena: EXP.triste, mueca: EXP.dolor });

  const LIN = '#3a2a20';
  const linea = (d, w, col = LIN, extra = '') => `<path d="${d}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  function ojo(sx, tipo, R, col, piel, borde) {
    const x = sx * R * 0.34, y = R * 0.03, ri = R * 0.17, w = R * 0.035;
    const blanco = (k = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(ri * 1.2 * k)}" ry="${n(ri * 1.05 * k)}" fill="#fff" stroke="${borde}" stroke-width="${n(R * 0.012)}" opacity=".98"/>`;
    const iris = (k = 0.85, dx = 0, dy = 0) => `<circle cx="${n(x + dx)}" cy="${n(y + dy + ri * 0.05)}" r="${n(ri * k)}" fill="${col}"/><circle cx="${n(x + dx)}" cy="${n(y + dy + ri * 0.08)}" r="${n(ri * k * 0.55)}" fill="#1e1612"/><circle cx="${n(x + dx + ri * k * 0.35)}" cy="${n(y + dy - ri * k * 0.3)}" r="${n(ri * k * 0.3)}" fill="#fff"/>`;
    const parpado = (k = 1) => linea(`M ${n(x - ri * 1.25 * k)} ${n(y + ri * 0.1)} Q ${n(x)} ${n(y - ri * 2.25 * k)} ${n(x + ri * 1.25 * k)} ${n(y + ri * 0.1)}`, w * 0.8);
    switch (tipo) {
      case 'grande': return blanco(1.15) + iris(0.62) + parpado(1.15);
      case 'lado': return blanco() + iris(0.8, ri * 0.42, 0) + parpado();
      case 'medio': // párpado caído hasta la mitad
        return blanco() + iris(0.85, 0, ri * 0.1) + `<path d="M ${n(x - ri * 1.3)} ${n(y + ri * 0.05)} Q ${n(x)} ${n(y - ri * 2.4)} ${n(x + ri * 1.3)} ${n(y + ri * 0.05)} Z" fill="${piel}"/>` + linea(`M ${n(x - ri * 1.22)} ${n(y + ri * 0.05)} Q ${n(x)} ${n(y - ri * 0.25)} ${n(x + ri * 1.22)} ${n(y + ri * 0.05)}`, w);
      case 'cerrado': // dormido: curva hacia abajo con pestañas
        return linea(`M ${n(x - ri * 1.1)} ${n(y)} Q ${n(x)} ${n(y + ri * 0.9)} ${n(x + ri * 1.1)} ${n(y)}`, w) + linea(`M ${n(x - sx * ri * 0.2)} ${n(y + ri * 0.42)} l ${n(-sx * ri * 0.15)} ${n(ri * 0.35)} M ${n(x + sx * ri * 0.5)} ${n(y + ri * 0.33)} l ${n(sx * ri * 0.15)} ${n(ri * 0.32)}`, w * 0.6);
      case 'feliz': return linea(`M ${n(x - ri * 1.05)} ${n(y + ri * 0.35)} Q ${n(x)} ${n(y - ri * 0.95)} ${n(x + ri * 1.05)} ${n(y + ri * 0.35)}`, w * 1.1);
      case 'llorar': return linea(`M ${n(x - ri * 1.05)} ${n(y + ri * 0.2)} Q ${n(x)} ${n(y - ri * 0.7)} ${n(x + ri * 1.05)} ${n(y + ri * 0.2)}`, w * 1.1) + linea(`M ${n(x - ri * 0.9)} ${n(y + ri * 0.45)} Q ${n(x)} ${n(y + ri * 0.75)} ${n(x + ri * 0.9)} ${n(y + ri * 0.45)}`, w * 0.6, LIN, 'opacity=".5"');
      case 'apretado': return linea(`M ${n(x - sx * ri * 0.95)} ${n(y - ri * 0.6)} L ${n(x + sx * ri * 0.75)} ${n(y)} L ${n(x - sx * ri * 0.95)} ${n(y + ri * 0.6)}`, w * 1.1);
      case 'espiral': return linea(`M ${n(x)} ${n(y)} m ${n(-ri)} 0 a ${n(ri)} ${n(ri)} 0 1 1 ${n(ri * 2)} 0 a ${n(ri * 0.75)} ${n(ri * 0.75)} 0 1 1 ${n(-ri * 1.5)} 0 a ${n(ri * 0.45)} ${n(ri * 0.45)} 0 1 1 ${n(ri * 0.9)} 0 a ${n(ri * 0.2)} ${n(ri * 0.2)} 0 1 1 ${n(-ri * 0.4)} 0`, w, '#5a3e30');
      default: return blanco() + iris() + parpado();
    }
  }

  function boca(tipo, R) {
    const y = R * 0.5, w = R * 0.04, lin = '#9a4c44', dentro = '#8a3a34', lengua = '#e9807a';
    const L = (d, k = 1) => linea(d, w * k, lin);
    const hueco = (d) => `<path d="${d}" fill="${dentro}" stroke="${lin}" stroke-width="${n(w * 0.7)}" stroke-linejoin="round"/>`;
    switch (tipo) {
      case 'sonrisa': return L(`M ${n(-R * 0.15)} ${n(y)} Q 0 ${n(y + R * 0.08)} ${n(R * 0.15)} ${n(y)}`) + L(`M ${n(-R * 0.05)} ${n(y + R * 0.09)} Q 0 ${n(y + R * 0.11)} ${n(R * 0.05)} ${n(y + R * 0.09)}`, 0.5);
      case 'risa': return hueco(`M ${n(-R * 0.26)} ${n(y - R * 0.05)} Q 0 ${n(y - R * 0.08)} ${n(R * 0.26)} ${n(y - R * 0.05)} Q ${n(R * 0.22)} ${n(y + R * 0.24)} 0 ${n(y + R * 0.24)} Q ${n(-R * 0.22)} ${n(y + R * 0.24)} ${n(-R * 0.26)} ${n(y - R * 0.05)} Z`) + `<path d="M ${n(-R * 0.22)} ${n(y - R * 0.045)} Q 0 ${n(y - R * 0.07)} ${n(R * 0.22)} ${n(y - R * 0.045)} L ${n(R * 0.2)} ${n(y + R * 0.02)} Q 0 ${n(y + R * 0.0)} ${n(-R * 0.2)} ${n(y + R * 0.02)} Z" fill="#fff"/><ellipse cx="0" cy="${n(y + R * 0.16)}" rx="${n(R * 0.12)}" ry="${n(R * 0.06)}" fill="${lengua}"/>`;
      case 'neutra': return L(`M ${n(-R * 0.11)} ${n(y + R * 0.03)} h ${n(R * 0.22)}`);
      case 'triste': return L(`M ${n(-R * 0.12)} ${n(y + R * 0.08)} Q 0 ${n(y - R * 0.02)} ${n(R * 0.12)} ${n(y + R * 0.08)}`);
      case 'pequena': return hueco(`M ${n(-R * 0.08)} ${n(y + R * 0.06)} Q 0 ${n(y - R * 0.02)} ${n(R * 0.08)} ${n(y + R * 0.06)} Q 0 ${n(y + R * 0.1)} ${n(-R * 0.08)} ${n(y + R * 0.06)} Z`);
      case 'llanto': return hueco(`M ${n(-R * 0.24)} ${n(y + R * 0.14)} Q ${n(-R * 0.2)} ${n(y - R * 0.06)} 0 ${n(y - R * 0.06)} Q ${n(R * 0.2)} ${n(y - R * 0.06)} ${n(R * 0.24)} ${n(y + R * 0.14)} Q 0 ${n(y + R * 0.1)} ${n(-R * 0.24)} ${n(y + R * 0.14)} Z`) + `<path d="M ${n(-R * 0.15)} ${n(y - R * 0.03)} Q 0 ${n(y - R * 0.06)} ${n(R * 0.15)} ${n(y - R * 0.03)} L ${n(R * 0.14)} ${n(y + R * 0.01)} Q 0 ${n(y - R * 0.01)} ${n(-R * 0.14)} ${n(y + R * 0.01)} Z" fill="#fff"/><ellipse cx="0" cy="${n(y + R * 0.09)}" rx="${n(R * 0.1)}" ry="${n(R * 0.035)}" fill="${lengua}"/>`;
      case 'dientes': return `<path d="M ${n(-R * 0.22)} ${n(y + R * 0.02)} Q ${n(-R * 0.2)} ${n(y - R * 0.06)} 0 ${n(y - R * 0.06)} Q ${n(R * 0.2)} ${n(y - R * 0.06)} ${n(R * 0.22)} ${n(y + R * 0.02)} Q ${n(R * 0.2)} ${n(y + R * 0.11)} 0 ${n(y + R * 0.11)} Q ${n(-R * 0.2)} ${n(y + R * 0.11)} ${n(-R * 0.22)} ${n(y + R * 0.02)} Z" fill="#fff" stroke="${lin}" stroke-width="${n(w * 0.8)}"/>` + L(`M ${n(-R * 0.21)} ${n(y + R * 0.025)} H ${n(R * 0.21)} M ${n(-R * 0.11)} ${n(y - R * 0.05)} V ${n(y + R * 0.1)} M 0 ${n(y - R * 0.06)} V ${n(y + R * 0.11)} M ${n(R * 0.11)} ${n(y - R * 0.05)} V ${n(y + R * 0.1)}`, 0.45);
      case 'susto': return hueco(`M ${n(-R * 0.17)} ${n(y + R * 0.15)} Q ${n(-R * 0.15)} ${n(y - R * 0.05)} 0 ${n(y - R * 0.05)} Q ${n(R * 0.15)} ${n(y - R * 0.05)} ${n(R * 0.17)} ${n(y + R * 0.15)} Q 0 ${n(y + R * 0.2)} ${n(-R * 0.17)} ${n(y + R * 0.15)} Z`) + `<path d="M ${n(-R * 0.11)} ${n(y - R * 0.025)} Q 0 ${n(y - R * 0.05)} ${n(R * 0.11)} ${n(y - R * 0.025)} L ${n(R * 0.1)} ${n(y + R * 0.01)} Q 0 ${n(y - R * 0.005)} ${n(-R * 0.1)} ${n(y + R * 0.01)} Z" fill="#fff"/><ellipse cx="0" cy="${n(y + R * 0.13)}" rx="${n(R * 0.09)}" ry="${n(R * 0.04)}" fill="${lengua}"/>`;
      case 'o': return hueco(`M 0 ${n(y - R * 0.03)} C ${n(R * 0.09)} ${n(y - R * 0.03)} ${n(R * 0.09)} ${n(y + R * 0.16)} 0 ${n(y + R * 0.16)} C ${n(-R * 0.09)} ${n(y + R * 0.16)} ${n(-R * 0.09)} ${n(y - R * 0.03)} 0 ${n(y - R * 0.03)} Z`) + `<ellipse cx="0" cy="${n(y + R * 0.11)}" rx="${n(R * 0.045)}" ry="${n(R * 0.03)}" fill="${lengua}"/>`;
      case 'ladeada': return L(`M ${n(-R * 0.1)} ${n(y + R * 0.07)} Q ${n(R * 0.04)} ${n(y + R * 0.02)} ${n(R * 0.13)} ${n(y + R * 0.05)}`);
      case 'ondulada': return L(`M ${n(-R * 0.18)} ${n(y + R * 0.05)} q ${n(R * 0.045)} ${n(-R * 0.06)} ${n(R * 0.09)} 0 t ${n(R * 0.09)} 0 t ${n(R * 0.09)} 0 t ${n(R * 0.09)} 0`);
      case 'puchero': return L(`M ${n(-R * 0.09)} ${n(y + R * 0.07)} Q ${n(-R * 0.045)} ${n(y + R * 0.0)} 0 ${n(y + R * 0.05)} Q ${n(R * 0.045)} ${n(y + R * 0.0)} ${n(R * 0.09)} ${n(y + R * 0.07)}`) + L(`M ${n(-R * 0.04)} ${n(y + R * 0.12)} Q 0 ${n(y + R * 0.14)} ${n(R * 0.04)} ${n(y + R * 0.12)}`, 0.5);
      case 'abierta': return hueco(`M ${n(-R * 0.17)} ${n(y + R * 0.16)} Q ${n(-R * 0.16)} ${n(y - R * 0.06)} 0 ${n(y - R * 0.06)} Q ${n(R * 0.16)} ${n(y - R * 0.06)} ${n(R * 0.17)} ${n(y + R * 0.16)} Q 0 ${n(y + R * 0.2)} ${n(-R * 0.17)} ${n(y + R * 0.16)} Z`) + `<path d="M ${n(-R * 0.11)} ${n(y - R * 0.035)} Q 0 ${n(y - R * 0.06)} ${n(R * 0.11)} ${n(y - R * 0.035)} L ${n(R * 0.1)} ${n(y)} Q 0 ${n(y - R * 0.015)} ${n(-R * 0.1)} ${n(y)} Z" fill="#fff"/><ellipse cx="0" cy="${n(y + R * 0.13)}" rx="${n(R * 0.1)}" ry="${n(R * 0.045)}" fill="${lengua}"/>`;
      default: return '';
    }
  }

  // ---------- Barbas, bigotes y complementos (lámina 4 de Santi). Unidades de R. ----------
  const WU = 0.024;
  function barbaSVG(t, c) {
    const cs = osc(c, 0.7);
    const boca = 'M -0.22 0.5 Q 0 0.42 0.22 0.5 Q 0.2 0.68 0 0.7 Q -0.2 0.68 -0.22 0.5 Z';
    const base = (fondo) => `M -0.93 -0.02 C -0.95 ${0.5 * fondo} -0.62 ${fondo} 0 ${fondo + 0.04} C 0.62 ${fondo} 0.95 ${0.5 * fondo} 0.93 -0.02 C 0.85 0.25 0.62 0.36 0.38 0.36 Q 0.18 0.34 0 0.4 Q -0.18 0.34 -0.38 0.36 C -0.62 0.36 -0.85 0.25 -0.93 -0.02 Z ${boca}`;
    switch (t) {
      case 'sombra': case 'corta': return `<path fill-rule="evenodd" d="${base(1.02)}" fill="${c}" opacity="${t === 'sombra' ? 0.22 : 0.4}"/>`;
      case 'completa': return `<path fill-rule="evenodd" d="${base(1.1)}" fill="${c}" stroke="${cs}" stroke-width="${WU}"/>` + `<path d="M -0.6 0.7 q 0.05 0.1 0.1 0.15 M 0.6 0.7 q -0.05 0.1 -0.1 0.15 M -0.1 0.95 q 0.1 0.05 0.2 0" fill="none" stroke="${cs}" stroke-width="0.02" opacity=".6"/>`;
      case 'larga': return `<path fill-rule="evenodd" d="M -0.93 -0.02 C -0.98 0.7 -0.7 1.45 -0.3 1.6 Q 0 1.72 0.3 1.6 C 0.7 1.45 0.98 0.7 0.93 -0.02 C 0.85 0.25 0.62 0.36 0.38 0.36 Q 0.18 0.34 0 0.4 Q -0.18 0.34 -0.38 0.36 C -0.62 0.36 -0.85 0.25 -0.93 -0.02 Z ${boca}" fill="${c}" stroke="${cs}" stroke-width="${WU}"/>` + `<path d="M -0.5 0.9 q 0.05 0.25 0.15 0.45 M 0.5 0.9 q -0.05 0.25 -0.15 0.45 M 0 0.85 v 0.5 M -0.75 0.5 q 0 0.2 0.08 0.35 M 0.75 0.5 q 0 0.2 -0.08 0.35" fill="none" stroke="${cs}" stroke-width="0.02" opacity=".6"/>`;
      case 'perilla': return `<path fill-rule="evenodd" d="M -0.3 0.42 Q -0.36 1.05 0 1.08 Q 0.36 1.05 0.3 0.42 Q 0 0.36 -0.3 0.42 Z ${boca}" fill="${c}" stroke="${cs}" stroke-width="${WU}"/>`;
      case 'chivo': return `<path d="M -0.16 0.78 Q 0 0.72 0.16 0.78 L 0 1.22 Z" fill="${c}" stroke="${cs}" stroke-width="${WU}"/>`;
      default: return '';
    }
  }
  function bigoteSVG(t, c) {
    const cs = osc(c, 0.7);
    switch (t) {
      case 'fino': return `<path d="M -0.26 0.47 Q -0.14 0.36 0 0.42 Q 0.14 0.36 0.26 0.47 Q 0.14 0.44 0 0.47 Q -0.14 0.44 -0.26 0.47 Z" fill="${c}" stroke="${cs}" stroke-width="0.015"/>`;
      case 'grueso': return `<path d="M -0.36 0.52 Q -0.3 0.33 -0.1 0.36 Q 0 0.38 0 0.42 Q 0 0.38 0.1 0.36 Q 0.3 0.33 0.36 0.52 Q 0.2 0.46 0 0.5 Q -0.2 0.46 -0.36 0.52 Z" fill="${c}" stroke="${cs}" stroke-width="${WU}"/>`;
      case 'manubrio': return bigoteSVG('grueso', c) + [-1, 1].map((sx) => `<path d="M ${sx * 0.34} 0.5 q ${sx * 0.12} 0 ${sx * 0.12} -0.12" fill="none" stroke="${c}" stroke-width="0.05" stroke-linecap="round"/>`).join('');
      default: return '';
    }
  }
  function complementos(a, ca, piel) {
    let s = '';
    const W2 = WU;
    if (a.pendientes) s += '<circle cx="-0.98" cy="0.3" r="0.07" fill="#f2c94c" stroke="#c9a227" stroke-width="0.015"/><circle cx="0.98" cy="0.3" r="0.07" fill="#f2c94c" stroke="#c9a227" stroke-width="0.015"/>';
    if (a.audifono) s += '<path d="M 1.02 -0.18 q 0.22 0.1 0.08 0.42" stroke="#d9b38c" stroke-width="0.1" fill="none" stroke-linecap="round"/><circle cx="0.95" cy="0.12" r="0.06" fill="#c49a6c"/>';
    if (a.mascarilla) s += '<path d="M -0.66 0.2 Q 0 0.1 0.66 0.2 L 0.6 0.72 Q 0 0.98 -0.6 0.72 Z" fill="#a9dcf2" stroke="#78b9d6" stroke-width="0.022" stroke-linejoin="round"/><path d="M -0.58 0.38 Q 0 0.3 0.58 0.38 M -0.56 0.54 Q 0 0.48 0.56 0.54" fill="none" stroke="#78b9d6" stroke-width="0.018"/><path d="M -0.66 0.22 L -0.95 0.02 M -0.62 0.65 L -0.95 0.22 M 0.66 0.22 L 0.95 0.02 M 0.62 0.65 L 0.95 0.22" stroke="#eef7fb" stroke-width="0.03" stroke-linecap="round"/>';
    if (a.gafas) s += [-1, 1].map((sx) => `<circle cx="${sx * 0.34}" cy="0.04" r="0.25" fill="#fff" fill-opacity=".18" stroke="#26313d" stroke-width="0.045"/>`).join('') + '<path d="M -0.1 0.0 Q 0 -0.05 0.1 0.0 M -0.59 0.0 L -0.95 -0.04 M 0.59 0.0 L 0.95 -0.04" fill="none" stroke="#26313d" stroke-width="0.04" stroke-linecap="round"/>';
    if (a.gafasSol) s += [-1, 1].map((sx) => `<path d="M ${sx * 0.34 - 0.27} -0.12 Q ${sx * 0.34} -0.16 ${sx * 0.34 + 0.27} -0.12 Q ${sx * 0.34 + 0.27} 0.26 ${sx * 0.34} 0.26 Q ${sx * 0.34 - 0.27} 0.26 ${sx * 0.34 - 0.27} -0.12 Z" fill="#2d3a45" stroke="#151c22" stroke-width="0.04"/><path d="M ${sx * 0.34 - 0.15} -0.05 l 0.1 -0.03" stroke="#fff" stroke-width="0.03" opacity=".4" stroke-linecap="round"/>`).join('') + '<path d="M -0.07 -0.08 Q 0 -0.12 0.07 -0.08 M -0.61 -0.1 L -0.95 -0.12 M 0.61 -0.1 L 0.95 -0.12" fill="none" stroke="#151c22" stroke-width="0.045" stroke-linecap="round"/>';
    if (a.gorro) s += `<path d="M -1.0 -0.3 C -1.06 -1.05 -0.6 -1.32 0 -1.32 C 0.6 -1.32 1.06 -1.05 1.0 -0.3 Z" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="${W2}"/>` + `<rect x="-1.05" y="-0.55" width="2.1" height="0.3" rx="0.1" fill="${osc(ca, 0.88)}" stroke="${osc(ca, 0.7)}" stroke-width="${W2}"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M ${(-0.9 + i * 0.15).toFixed(2)} -0.52 v 0.24" stroke="${osc(ca, 0.72)}" stroke-width="0.018"/>`).join('') + Array.from({ length: 7 }, (_, i) => `<path d="M ${(-0.6 + i * 0.2).toFixed(2)} -0.6 Q ${(-0.6 + i * 0.2).toFixed(2)} -0.95 ${(-0.45 + i * 0.15).toFixed(2)} -1.25" fill="none" stroke="${osc(ca, 0.8)}" stroke-width="0.016" opacity=".7"/>`).join('');
    if (a.gorra && !a.gorro) s += `<path d="M -0.96 -0.36 C -1.0 -1.0 -0.6 -1.22 0 -1.22 C 0.6 -1.22 1.0 -1.0 0.96 -0.36 Z" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="${W2}"/><path d="M -0.98 -0.36 Q 0 -0.52 0.98 -0.36 Q 1.05 -0.2 0.9 -0.18 Q 0 -0.3 -0.9 -0.18 Q -1.05 -0.2 -0.98 -0.36 Z" fill="${osc(ca, 0.8)}" stroke="${osc(ca, 0.65)}" stroke-width="${W2}"/><path d="M 0 -1.22 V -0.42 M -0.45 -1.1 Q -0.55 -0.8 -0.5 -0.44 M 0.45 -1.1 Q 0.55 -0.8 0.5 -0.44" fill="none" stroke="${osc(ca, 0.7)}" stroke-width="0.018"/><ellipse cx="0" cy="-1.24" rx="0.08" ry="0.05" fill="${osc(ca, 0.8)}"/>`;
    if (a.cascos) s += `<path d="M -1.02 -0.05 C -1.12 -1.0 -0.6 -1.3 0 -1.3 C 0.6 -1.3 1.12 -1.0 1.02 -0.05" fill="none" stroke="${osc(ca, 0.7)}" stroke-width="0.17" stroke-linecap="round"/><path d="M -1.02 -0.05 C -1.12 -1.0 -0.6 -1.3 0 -1.3 C 0.6 -1.3 1.12 -1.0 1.02 -0.05" fill="none" stroke="${ca}" stroke-width="0.12" stroke-linecap="round"/>` + [-1, 1].map((sx) => `<rect x="${sx > 0 ? 0.9 : -1.2}" y="-0.32" width="0.3" height="0.72" rx="0.13" fill="${ca}" stroke="${osc(ca, 0.65)}" stroke-width="${W2}"/><rect x="${sx > 0 ? 0.86 : -0.98}" y="-0.22" width="0.12" height="0.52" rx="0.05" fill="${osc(ca, 0.75)}"/>`).join('');
    if (a.diadema && !a.gorro) s += `<path d="M -0.94 -0.3 Q 0 -1.45 0.94 -0.3" stroke="${ca}" stroke-width="0.12" fill="none" stroke-linecap="round"/>`;
    if (a.lazo && !a.gorro) s += `<g transform="translate(0.62 -0.86)"><path d="M 0 0 L -0.3 -0.2 L -0.3 0.2 Z M 0 0 L 0.3 -0.2 L 0.3 0.2 Z" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="0.02"/><circle r="0.08" fill="${osc(ca, 0.75)}"/></g>`;
    void piel;
    return s;
  }

  // Cabeza vista por detrás (lámina 5): nuca, orejas y pelo; sin cara. o: { forma, piel, pelo, colorPelo, acc, colorAcc }
  function espalda(o = {}, R = 90) {
    const piel = o.piel || '#EBB68A', borde = bordeDe(piel), hp = o.colorPelo || '#5a3a26', hs = osc(hp, 0.68), a = o.acc || {}, ca = o.colorAcc || '#e94f37';
    const p = o.pelo || 'corto';
    let s = '';
    const pl = p !== 'calvo' && window.CARA_PELO ? window.CARA_PELO.pelo(p, hp) : null;
    for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.95)}" cy="${n(R * 0.1)}" rx="${n(R * 0.17)}" ry="${n(R * 0.22)}" fill="${piel}" stroke="${borde}" stroke-width="${n(R * 0.022)}"/>`;
    s += `<path d="M ${n(-R * 0.93)} 0 C ${n(-R * 0.93)} ${n(-R * 0.55)} ${n(-R * 0.52)} ${n(-R * 0.98)} 0 ${n(-R * 0.98)} C ${n(R * 0.52)} ${n(-R * 0.98)} ${n(R * 0.93)} ${n(-R * 0.55)} ${n(R * 0.93)} 0 C ${n(R * 0.93)} ${n(R * 0.5)} ${n(R * 0.74)} ${n(R * 1.0)} 0 ${n(R * 1.0)} C ${n(-R * 0.74)} ${n(R * 1.0)} ${n(-R * 0.93)} ${n(R * 0.5)} ${n(-R * 0.93)} 0 Z" fill="${piel}" stroke="${borde}" stroke-width="${n(R * 0.022)}"/>`;
    let h = '';
    if (pl) {
      const corto = ['corto', 'raya', 'tupe', 'pinchos', 'rapado', 'entradas', 'cresta', 'rizado'].includes(p);
      const op = p === 'rapado' ? ' fill-opacity=".75"' : p === 'cresta' ? ' fill-opacity=".35"' : '';
      if (p === 'hiyab') h += pl.atras;
      else if (p === 'afro') h += pl.atras;
      else {
        // casquete que tapa toda la nuca, con picos abajo en el pelo corto (como la lámina)
        h += `<path d="M -0.98 ${corto ? 0.2 : 0.45} C -1.04 -0.75 -0.62 -1.12 0 -1.12 C 0.62 -1.12 1.04 -0.75 0.98 ${corto ? 0.2 : 0.45} ${corto ? 'L 0.6 0.5 L 0.4 0.42 L 0.2 0.62 L 0 0.48 L -0.2 0.62 L -0.4 0.42 L -0.6 0.5' : 'Q 0 0.62'} Z" fill="${osc(hp, 0.92)}"${op} stroke="${hs}" stroke-width="0.024"/>`;
        h += `<path d="M -0.5 -0.9 l 0.1 0.12 l 0.08 -0.1 M 0.3 -0.85 l 0.1 0.12 l 0.08 -0.1 M -0.1 -0.6 l 0.1 0.12 l 0.08 -0.1" fill="none" stroke="${osc(hp, 1.4)}" stroke-width="0.03" opacity=".35"/>`;
        if (pl.atras && !['coleta', 'mono', 'coletas'].includes(p)) h = pl.atras + h;
        if (p === 'largo' || p === 'media' || p === 'ondulado' || p === 'flequillo') h += `<path d="M -1.0 0 L -1.06 ${p === 'flequillo' ? 0.52 : p === 'media' ? 0.85 : 1.55} Q 0 ${p === 'flequillo' ? 0.62 : p === 'media' ? 0.95 : 1.68} 1.06 ${p === 'flequillo' ? 0.52 : p === 'media' ? 0.85 : 1.55} L 1.0 0 Z" fill="${osc(hp, 0.92)}" stroke="${hs}" stroke-width="0.024"/><path d="M -0.5 0.1 V 1.3 M 0 0.1 V 1.45 M 0.5 0.1 V 1.3" stroke="${hs}" stroke-width="0.018" opacity=".5"/>`;
        if (p === 'coleta' || p === 'mono') h += `<path d="M -0.5 -0.95 Q 0 -0.4 0 -0.2 Q 0 -0.4 0.5 -0.95 M -0.85 -0.35 Q -0.2 -0.3 0 -0.2 Q 0.2 -0.3 0.85 -0.35" fill="none" stroke="${hs}" stroke-width="0.02" opacity=".6"/>`;
        if (p === 'coleta') h += `<path d="M -0.1 -0.18 C -0.35 0.3 -0.05 0.8 0.05 1.2 C 0.15 0.8 0.35 0.3 0.1 -0.18 Z" fill="${osc(hp, 0.92)}" stroke="${hs}" stroke-width="0.024"/><ellipse cx="0" cy="-0.2" rx="0.13" ry="0.07" fill="#3f8f9a" stroke="#2c6f78" stroke-width="0.015"/>`;
        if (p === 'mono') h += `<circle cx="0" cy="-0.95" r="0.28" fill="${osc(hp, 0.92)}" stroke="${hs}" stroke-width="0.024"/>`;
        if (p === 'coletas') h = pl.atras + h;
        if (p === 'trenzas') h += [-0.45, 0.45].map((x) => Array.from({ length: 6 }, (_, i) => `<ellipse cx="${x}" cy="${(0.35 + i * 0.2).toFixed(2)}" rx="0.11" ry="0.12" fill="${hp}" stroke="${hs}" stroke-width="0.024"/>`).join('')).join('');
        if (p === 'cresta') h += `<path d="M -0.14 0.3 C -0.2 -0.4 -0.2 -1.0 0 -1.45 C 0.2 -1.0 0.2 -0.4 0.14 0.3 Z" fill="${hp}" stroke="${hs}" stroke-width="0.024"/>`;
      }
      s += `<g transform="scale(${R})">${h}</g>`;
    }
    let x = '';
    if (a.gorro) x += `<path d="M -1.0 -0.3 C -1.06 -1.05 -0.6 -1.32 0 -1.32 C 0.6 -1.32 1.06 -1.05 1.0 -0.3 Z" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="0.024"/><rect x="-1.05" y="-0.55" width="2.1" height="0.3" rx="0.1" fill="${osc(ca, 0.88)}"/>`;
    if (a.gorra && !a.gorro) x += `<path d="M -0.96 -0.3 C -1.0 -1.0 -0.6 -1.22 0 -1.22 C 0.6 -1.22 1.0 -1.0 0.96 -0.3 Z" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="0.024"/><rect x="-0.18" y="-0.42" width="0.36" height="0.12" rx="0.05" fill="${osc(ca, 0.7)}"/>`;
    if (a.cascos) x += `<path d="M -1.02 -0.05 C -1.12 -1.0 -0.6 -1.3 0 -1.3 C 0.6 -1.3 1.12 -1.0 1.02 -0.05" fill="none" stroke="${ca}" stroke-width="0.14" stroke-linecap="round"/><rect x="-1.2" y="-0.32" width="0.3" height="0.72" rx="0.13" fill="${ca}"/><rect x="0.9" y="-0.32" width="0.3" height="0.72" rx="0.13" fill="${ca}"/>`;
    if (a.mascarilla) x += '<path d="M -0.95 0.05 Q -0.7 -0.1 -0.5 0.0 M 0.95 0.05 Q 0.7 -0.1 0.5 0.0" fill="none" stroke="#eef7fb" stroke-width="0.03"/>';
    if (x) s += `<g transform="scale(${R})">${x}</g>`;
    return s;
  }

  // Cabeza completa. o: { forma, piel, ojos (color), exp, colorCejas, tapones }
  function cabeza(o = {}, R = 90) {
    const piel = o.piel || '#EBB68A', osc1 = osc(piel, 0.86), borde = bordeDe(piel), bw = R * 0.022;
    const e = EXP[o.exp] || EXP.sonrisa, ex = e.ex || [], colOj = o.ojos || '#4D3A33';
    const gc = { finas: 0.75, normales: 1, gruesas: 1.45, pobladas: 1.9 }[o.cejas] || 1;
    const cc = o.colorCejas || (parseInt(piel.slice(1, 3), 16) < 0xA0 ? '#22150d' : '#8a5a3c');
    const pl = o.pelo && window.CARA_PELO ? window.CARA_PELO.pelo(o.pelo, o.colorPelo || '#5a3a26') : null;
    let s = pl && pl.atras ? `<g transform="scale(${R})">${pl.atras}</g>` : '';
    // orejas
    for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.95)}" cy="${n(R * 0.1)}" rx="${n(R * 0.17)}" ry="${n(R * 0.22)}" fill="${piel}" stroke="${borde}" stroke-width="${n(bw)}"/>` + linea(`M ${n(sx * R * 1.0)} 0 q ${n(sx * R * 0.05)} ${n(R * 0.1)} 0 ${n(R * 0.2)}`, R * 0.025, osc1);
    // mofletes hinchados (vómito): asoman por fuera del contorno
    if (ex.includes('mofletes')) for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.74)}" cy="${n(R * 0.48)}" rx="${n(R * 0.32)}" ry="${n(R * 0.27)}" fill="${piel}" stroke="${borde}" stroke-width="${n(bw)}"/>`;
    // forma: frente redonda, mejillas y mentón más estrechos
    const F = { redonda: [0.93, 0.98, 1.0, 0.74, 0.5, 0.56], ovalada: [0.84, 1.12, 1.08, 0.58, 0.55, 0.5], cuadrada: [0.94, 0.92, 1.0, 0.88, 0.7, 0.88] }[o.forma] || [0.93, 0.98, 1.0, 0.74, 0.5, 0.56];
    const [w, ht, hb, jw, k, t] = F.map((v, i) => (i < 4 ? v * R : v));
    s += `<path d="M ${n(-w)} 0 C ${n(-w)} ${n(-ht * t)} ${n(-w * t)} ${n(-ht)} 0 ${n(-ht)} C ${n(w * t)} ${n(-ht)} ${n(w)} ${n(-ht * t)} ${n(w)} 0 C ${n(w)} ${n(hb * k)} ${n(jw)} ${n(hb)} 0 ${n(hb)} C ${n(-jw)} ${n(hb)} ${n(-w)} ${n(hb * k)} ${n(-w)} 0 Z" fill="${piel}" stroke="${borde}" stroke-width="${n(bw)}"/>`;
    if (ex.includes('mofletes')) for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.7)}" cy="${n(R * 0.48)}" rx="${n(R * 0.33)}" ry="${n(R * 0.25)}" fill="${piel}"/>`;
    // color de la emoción
    if (ex.includes('verde')) s += `<ellipse cy="${n(R * 0.38)}" rx="${n(R * 0.72)}" ry="${n(R * 0.36)}" fill="#8fb84a" opacity=".32" filter="url(#caraDifu)"/>`;
    // mofletes rosados
    const rub = ex.includes('rubor') ? 0.75 : 0.4, rr = ex.includes('rubor') ? 1.25 : 1;
    for (const sx of [-1, 1]) s += `<ellipse cx="${n(sx * R * 0.56)}" cy="${n(R * 0.34)}" rx="${n(R * 0.15 * rr)}" ry="${n(R * 0.1 * rr)}" fill="${ex.includes('rubor') ? '#ef6f6a' : '#f0857a'}" opacity="${rub}"/>`;
    if (o.acc && o.acc.pecas) for (const [a, b] of [[-0.6, 0.22], [-0.5, 0.3], [-0.66, 0.32], [0.6, 0.22], [0.5, 0.3], [0.66, 0.32]]) s += `<circle cx="${n(a * R)}" cy="${n(b * R)}" r="${n(R * 0.025)}" fill="${osc(piel, 0.62)}"/>`;
    // ojeras
    if (ex.includes('ojeras')) for (const sx of [-1, 1]) s += linea(`M ${n(sx * R * 0.34 - R * 0.14)} ${n(R * 0.24)} Q ${n(sx * R * 0.34)} ${n(R * 0.31)} ${n(sx * R * 0.34 + R * 0.14)} ${n(R * 0.24)}`, R * 0.018, borde, 'opacity=".55"');
    // ojos
    for (const sx of [-1, 1]) s += ojo(sx, e.oj, R, colOj, piel, borde);
    // cejas finas: la punta de dentro y la de fuera se mueven con la emoción
    for (const sx of [-1, 1]) {
      const sube = e.asim && sx > 0 ? -0.12 : 0;
      const yi = -R * 0.25 + (e.ce[0] + sube) * R, yo = -R * 0.25 + (e.ce[1] + sube) * R;
      s += linea(`M ${n(sx * R * 0.16)} ${n(yi)} Q ${n(sx * R * 0.36)} ${n(Math.min(yi, yo) - R * 0.07)} ${n(sx * R * 0.52)} ${n(yo)}`, R * 0.042 * gc, cc);
    }
    // arrugas de la frente: de dolor/enfado (entre las cejas) o de preocupación (horizontales)
    if (ex.includes('arrugas')) s += linea(`M ${n(-R * 0.07)} ${n(-R * 0.36)} q ${n(R * 0.03)} ${n(R * 0.06)} 0 ${n(R * 0.11)} M ${n(R * 0.07)} ${n(-R * 0.36)} q ${n(-R * 0.03)} ${n(R * 0.06)} 0 ${n(R * 0.11)}`, R * 0.018, borde, 'opacity=".7"');
    if (ex.includes('arrugasT')) s += linea(`M ${n(-R * 0.1)} ${n(-R * 0.44)} q ${n(R * 0.1)} ${n(-R * 0.04)} ${n(R * 0.2)} 0`, R * 0.016, borde, 'opacity=".6"');
    // nariz discreta, con orificios donde caben los tapones
    const ny = R * 0.27, nc = ex.includes('narizRoja') ? '#e8706a' : osc(piel, 0.93), nl = osc(piel, 0.78);
    if (ex.includes('narizRoja')) s += `<ellipse cx="0" cy="${n(ny)}" rx="${n(R * 0.2)}" ry="${n(R * 0.15)}" fill="#ef6f6a" opacity=".35"/>`;
    s += `<g transform="translate(0 ${n(ny)}) scale(1.15) translate(0 ${n(-ny)})">`;
    s += `<path d="M ${n(-R * 0.12)} ${n(ny + R * 0.03)} C ${n(-R * 0.14)} ${n(ny - R * 0.05)} ${n(-R * 0.05)} ${n(ny - R * 0.09)} 0 ${n(ny - R * 0.09)} C ${n(R * 0.05)} ${n(ny - R * 0.09)} ${n(R * 0.14)} ${n(ny - R * 0.05)} ${n(R * 0.12)} ${n(ny + R * 0.03)} C ${n(R * 0.1)} ${n(ny + R * 0.07)} ${n(-R * 0.1)} ${n(ny + R * 0.07)} ${n(-R * 0.12)} ${n(ny + R * 0.03)} Z" fill="${nc}" opacity="${ex.includes('narizRoja') ? 0.9 : 0.5}"/>`;
    s += linea(`M ${n(-R * 0.12)} ${n(ny + R * 0.03)} C ${n(-R * 0.1)} ${n(ny + R * 0.07)} ${n(R * 0.1)} ${n(ny + R * 0.07)} ${n(R * 0.12)} ${n(ny + R * 0.03)}`, R * 0.022, nl);
    for (const sx of [-1, 1]) {
      if (o.tapones) s += `<ellipse cx="${n(sx * R * 0.05)}" cy="${n(ny + R * 0.06)}" rx="${n(R * 0.05)}" ry="${n(R * 0.04)}" fill="#fff" stroke="#b0b7c3" stroke-width="${n(R * 0.012)}"/>`;
      else s += `<ellipse cx="${n(sx * R * 0.05)}" cy="${n(ny + R * 0.035)}" rx="${n(R * 0.02)}" ry="${n(R * 0.013)}" fill="${nl}"/>`;
    }
    s += '</g>';
    const B = o.barba ? `<g transform="scale(${R})">${barbaSVG(o.barba, o.colorBarba || o.colorPelo || '#5a3a26')}</g>` : '';
    s += B + boca(e.bo, R);
    if (o.bigote) s += `<g transform="scale(${R})">${bigoteSVG(o.bigote, o.colorBarba || o.colorPelo || '#5a3a26')}</g>`;
    // lágrimas: dos regueros azules por las mejillas
    if (ex.includes('lagrimas')) for (const sx of [-1, 1]) s += `<path d="M ${n(sx * R * 0.28)} ${n(R * 0.12)} C ${n(sx * R * 0.3)} ${n(R * 0.3)} ${n(sx * R * 0.36)} ${n(R * 0.48)} ${n(sx * R * 0.46)} ${n(R * 0.62)} C ${n(sx * R * 0.56)} ${n(R * 0.6)} ${n(sx * R * 0.6)} ${n(R * 0.5)} ${n(sx * R * 0.56)} ${n(R * 0.4)} C ${n(sx * R * 0.52)} ${n(R * 0.28)} ${n(sx * R * 0.5)} ${n(R * 0.18)} ${n(sx * R * 0.46)} ${n(R * 0.12)} Z" fill="#9fd4ee" stroke="#6fb5d8" stroke-width="${n(R * 0.012)}" opacity=".85"/>`;
    const acc = o.acc || {};
    if (pl && pl.delante && !(acc.gorro && o.pelo !== 'hiyab')) s += `<g transform="scale(${R})">${pl.delante}</g>`;
    else if (pl && pl.delante && acc.gorro) s += `<g transform="scale(${R})">${pl.delante}</g>`;
    s += `<g transform="scale(${R})">${complementos(acc, o.colorAcc || '#e94f37', piel)}</g>`;
    return s;
  }

  const DEFS = '<desc>Cara de SAAC Med · diseño de Santiago Díaz Fandiño (© 2026)</desc><defs><filter id="caraDifu" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>';

  // Tarjeta de muestra: cabeza + cuello + hombros.
  function svg(o = {}) {
    const R = 90, piel = o.piel || '#EBB68A', borde = bordeDe(piel);
    return `<svg viewBox="${o.pelo ? '-150 -160 300 320' : '-125 -110 250 270'}" xmlns="http://www.w3.org/2000/svg">${DEFS}` +
      `<rect x="-24" y="66" width="48" height="44" rx="8" fill="${piel}" stroke="${borde}" stroke-width="2"/><path d="M -24 80 Q 0 92 24 80" stroke="${osc(piel, 0.88)}" stroke-width="6" fill="none"/><path d="M -110 160 Q -110 110 -60 102 Q -30 98 -26 100 Q 0 120 26 100 Q 30 98 60 102 Q 110 110 110 160 Z" fill="#4E8C98" stroke="#3A6E78" stroke-width="2.2" stroke-linejoin="round"/>` +
      cabeza(o, R) + '</svg>';
  }

  window.CARA = { svg, cabeza, espalda, EXP, PIELES, DEFS };
})();
