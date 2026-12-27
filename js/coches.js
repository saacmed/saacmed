// Animaciones y dibujos de SAAC Med. Diseño y autoría: Santiago Díaz Fandiño (© 2026).
// SAAC Med · coches (vista lateral, mirando a la derecha). Origen: suelo, extremo trasero.
(function () {
  const TIPOS = {
    pequeno: {
      nombre: 'Pequeño', ancho: 230,
      cuerpo: 'M 10 -30 L 10 -62 Q 15 -76 40 -79 L 62 -82 Q 86 -126 130 -126 L 160 -126 Q 190 -123 205 -84 L 220 -78 Q 230 -72 228 -46 L 226 -30 Z',
      ventana: 'M 70 -84 Q 92 -118 130 -118 L 158 -118 Q 183 -115 196 -84 Z', base: -84,
      asientos: [165, 105], ruedas: [55, 185], pilares: [136], puertas: [84, 136, 200],
    },
    turismo: {
      nombre: 'Turismo', ancho: 300,
      cuerpo: 'M 8 -30 L 8 -62 Q 12 -76 40 -80 L 85 -84 Q 115 -124 160 -125 L 200 -125 Q 232 -121 256 -86 L 285 -80 Q 298 -74 296 -48 L 294 -30 Z',
      ventana: 'M 94 -86 Q 120 -117 160 -118 L 198 -118 Q 226 -114 246 -86 Z', base: -86,
      asientos: [215, 140], ruedas: [70, 240], pilares: [176], puertas: [118, 176, 238],
    },
    suv: {
      nombre: 'Todoterreno', ancho: 300,
      cuerpo: 'M 8 -34 L 8 -82 Q 12 -94 40 -97 L 70 -100 Q 86 -152 130 -152 L 230 -152 Q 250 -150 262 -102 L 285 -97 Q 298 -90 296 -62 L 294 -34 Z',
      ventana: 'M 80 -102 Q 94 -144 130 -144 L 228 -144 Q 244 -141 253 -102 Z', base: -102,
      asientos: [222, 145], ruedas: [70, 240], rueda: 28, pilares: [184], puertas: [112, 184, 248],
    },
    monovolumen: {
      nombre: 'Monovolumen', ancho: 300,
      cuerpo: 'M 8 -32 L 8 -88 Q 12 -142 60 -150 L 210 -152 Q 246 -150 266 -102 L 288 -94 Q 298 -87 296 -60 L 294 -32 Z',
      ventana: 'M 32 -98 Q 37 -140 70 -143 L 208 -144 Q 238 -142 255 -102 Z', base: -100,
      asientos: [225, 150, 80], ruedas: [70, 245], pilares: [118, 190], puertas: [118, 190, 252],
    },
    furgoneta: {
      nombre: 'Furgoneta', ancho: 320,
      cuerpo: 'M 8 -32 L 8 -160 Q 10 -170 25 -170 L 232 -170 Q 250 -168 264 -122 L 302 -102 Q 316 -94 314 -62 L 312 -32 Z',
      ventana: 'M 40 -150 L 190 -150 L 190 -118 L 40 -118 Z M 205 -160 L 232 -160 Q 245 -156 255 -118 L 205 -118 Z', base: -118,
      asientos: [228, 120], ruedas: [70, 268], pilares: [], puertas: [196, 262],
    },
  };
  // Pequeño, turismo y todoterreno estaban dibujados con el maletero largo delante: se dan la vuelta
  // (capó largo a la derecha, que es hacia donde mira el coche) sin mover faros ni conductor.
  const espejo = (d, W) => d.replace(/([MLQCT])([^MLQCTZHVz]*)/g, (m, c, args) => {
    const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    return c + ' ' + v.map((x, i) => i % 2 === 0 ? +(W - x).toFixed(1) : x).join(' ') + ' ';
  });
  for (const k of ['pequeno', 'turismo', 'suv']) {
    const t = TIPOS[k], W = t.ancho;
    t.cuerpo = espejo(t.cuerpo, W); t.ventana = espejo(t.ventana, W);
    t.asientos = t.asientos.map((_, i, a) => W - a[a.length - 1 - i]);
    t.ruedas = t.ruedas.map((x) => W - x).sort((a, b) => a - b);
    t.pilares = t.pilares.map((x) => W - x);
    t.puertas = t.puertas.map((x) => W - x).sort((a, b) => a - b);
  }
  const COLORES = ['#e94f37', '#2d9cdb', '#27ae60', '#f2c94c', '#ffffff', '#bdbdbd', '#4f4f4f', '#1d1d1d', '#9b51e0', '#f2994a', '#8b0000', '#1b3a6b'];
  let uid = 0;

  function dibujar(tipo, color, ocupantes = [], op = {}) {
    const t = TIPOS[tipo] || TIPOS.turismo;
    const id = 'vc' + uid++;
    const rr = t.rueda || 24;
    const W = t.ancho, B = t.base;
    const os = (f) => AV.osc(color, f);
    const lum = (() => { const h = color.replace('#', ''); const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; })();
    const claro = lum > 200, oscuro = lum < 70;
    const linea = claro ? '#9aa4ad' : oscuro ? '#6d7680' : os(0.62);
    const umbral = -44; // línea de los bajos (estribo)
    let s = `<defs><clipPath id="${id}v"><path d="${t.ventana}"/></clipPath><clipPath id="${id}c"><path d="${t.cuerpo}"/></clipPath>` +
      `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6eefa"/><stop offset="1" stop-color="#a9d3ec"/></linearGradient></defs>`;
    s += `<ellipse cx="${W / 2}" cy="2" rx="${W * 0.5}" ry="7" fill="rgba(0,0,0,0.14)"/>`;
    // Carrocería: color, bajos más oscuros, reflejo a la altura de la cintura y pasos de rueda.
    s += `<path d="${t.cuerpo}" fill="${color}"/>`;
    s += `<g clip-path="url(#${id}c)">` +
      `<rect x="0" y="${umbral}" width="${W}" height="20" fill="${oscuro ? '#3a4047' : os(0.84)}"/>` +
      `<rect x="0" y="${B + 4}" width="${W}" height="5" fill="#fff" opacity="${claro ? 0.0 : oscuro ? 0.16 : 0.22}"/>` +
      t.ruedas.map((x) => `<circle cx="${x}" cy="${-rr}" r="${rr + 7}" fill="#2b3036"/>`).join('') + `</g>`;
    s += `<path d="${t.cuerpo}" fill="none" stroke="${linea}" stroke-width="2.5" stroke-linejoin="round"/>`;
    // Ventanillas con los ocupantes detrás del cristal.
    s += `<path d="${t.ventana}" fill="url(#${id}g)"/>`;
    s += `<g clip-path="url(#${id}v)">`;
    const n = t.asientos.length;
    const atras = Math.min(3, Math.max(1, ocupantes.length - (n - 1)));
    const sitio = (i) => i < n - 1 ? t.asientos[i] : t.asientos[n - 1] + 30 * ((i - (n - 1)) - (atras - 1) / 2);
    const orden = ocupantes.slice(0, n - 1 + 3).map((c, i) => [c, i]).reverse();
    orden.forEach(([c, i]) => {
      if (!c) return;
      const k = c.edad === 'adulto' || c.edad === 'mayor' ? 0.5 : c.edad === 'adolescente' ? 0.48 : 0.46;
      const y = B - (c.edad === 'adulto' || c.edad === 'mayor' ? 24 : 18);
      s += `<g transform="translate(${sitio(i)},${y}) scale(${k})">${AV.cabeza(c, { boca: 'sonrisa' })}</g>`;
    });
    // reflejo diagonal del cristal y montantes entre ventanillas
    s += `<path d="M ${W * 0.3} ${B} l 26 -70 l 14 0 l -26 70 Z M ${W * 0.62} ${B} l 26 -70 l 7 0 l -26 70 Z" fill="#fff" opacity="0.28"/>`;
    s += (t.pilares || []).map((x) => `<rect x="${x - 4}" y="${B - 80}" width="8" height="80" fill="${os(0.92)}"/>`).join('');
    s += `</g>`;
    s += `<path d="${t.ventana}" fill="none" stroke="#33404d" stroke-width="3" stroke-linejoin="round"/>`;
    // Puertas, tiradores y retrovisor
    s += `<g clip-path="url(#${id}c)">` + (t.puertas || []).map((x) => `<path d="M ${x} ${B + 2} L ${x} ${umbral + 2}" stroke="${linea}" stroke-width="2"/>`).join('') + `</g>`;
    const pu = t.puertas || [];
    for (let i = 1; i < pu.length; i++) s += `<rect x="${pu[i] - 22}" y="${B + 14}" width="15" height="4.5" rx="2.2" fill="${linea}"/>`;
    const fr = pu.length ? pu[pu.length - 1] : W * 0.75;
    s += `<path d="M ${fr - 2} ${B - 2} q 4 -12 14 -10 l 0 10 Z" fill="${oscuro ? '#2c3238' : os(0.85)}" stroke="${linea}" stroke-width="1.5"/>`;
    // Parachoques y luces
    s += `<rect x="${W - 22}" y="${umbral - 4}" width="24" height="12" rx="6" fill="#56606b"/>`;
    s += `<rect x="-2" y="${umbral - 4}" width="22" height="12" rx="6" fill="#56606b"/>`;
    s += `<path d="M ${W - 4} ${B + 20} q -16 -2 -18 10 q 10 4 20 1 Z" fill="#fff8c4" stroke="#c9b25a" stroke-width="1.5"/>`;
    s += `<rect x="4" y="${B + 18}" width="9" height="16" rx="3" fill="#ef4444" stroke="#a52a2a" stroke-width="1.2"/>`;
    // Ruedas: neumático, llanta de cinco radios y tapacubos (giran en las escenas).
    for (const x of t.ruedas) {
      const radios = [0, 72, 144, 216, 288].map((a) => `<rect x="${x - rr * 0.09}" y="${-rr - rr * 0.5}" width="${rr * 0.18}" height="${rr * 0.5}" rx="${rr * 0.06}" fill="#9aa3ad" transform="rotate(${a} ${x} ${-rr})"/>`).join('');
      // Gira sobre su eje (coordenadas propias) a la velocidad del suelo: una vuelta = 2πr recorridos.
      const vuelta = op.vel ? `<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${-rr}" to="360 ${x} ${-rr}" dur="${(2 * Math.PI * rr / op.vel).toFixed(2)}s" repeatCount="indefinite"/>` : '';
      s += `<g class="rueda">${vuelta}<circle cx="${x}" cy="${-rr}" r="${rr}" fill="#1f2327"/><circle cx="${x}" cy="${-rr}" r="${rr * 0.92}" fill="none" stroke="#353b41" stroke-width="${rr * 0.08}"/>` +
        `<circle cx="${x}" cy="${-rr}" r="${rr * 0.58}" fill="#dfe4e9"/>${radios}<circle cx="${x}" cy="${-rr}" r="${rr * 0.17}" fill="#7d8791"/><circle cx="${x}" cy="${-rr}" r="${rr * 0.58}" fill="none" stroke="#b7c0c8" stroke-width="1.5"/></g>`;
    }
    return s;
  }

  function svgSuelto(tipo, color, ocupantes, w = 340, h = 200) {
    const t = TIPOS[tipo] || TIPOS.turismo;
    const k = Math.min((w - 20) / t.ancho, (h - 20) / 175);
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${(w - t.ancho * k) / 2},${h - 12}) scale(${k})">${dibujar(tipo, color, ocupantes)}</g></svg>`;
  }

  window.COCHE = { TIPOS, COLORES, dibujar, svgSuelto };
})();
