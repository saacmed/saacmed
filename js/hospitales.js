// Animaciones y dibujos de SAAC Med. Diseño y autoría: Santiago Díaz Fandiño (© 2026).
// SAAC Med · hospitales de la provincia de Cádiz (bocetos ilustrados, escena 800x500, suelo en y=440).
// Son dibujos aproximados: se ajustan con fotos reales de cada fachada.
(function () {
  const cielo = (id, a = '#8fd3ff', b = '#e6f6ff') => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>`;
  const sol = (x = 700, y = 70) => `<circle cx="${x}" cy="${y}" r="34" fill="#ffd93b"/><circle cx="${x}" cy="${y}" r="46" fill="#ffd93b" opacity="0.25"/>`;
  const nube = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})" opacity="0.95"><ellipse cx="0" cy="0" rx="40" ry="18" fill="#fff"/><ellipse cx="30" cy="-10" rx="30" ry="20" fill="#fff"/><ellipse cx="-28" cy="-6" rx="24" ry="15" fill="#fff"/></g>`;
  const suelo = (c = '#cfd8dc') => `<rect y="430" width="800" height="70" fill="${c}"/><rect y="428" width="800" height="6" fill="#b0bec5"/>`;
  const ventanas = (x, y, cols, filas, w, h, gx, gy, col = '#7fc4e8') => {
    let s = '';
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) s += `<rect x="${x + i * (w + gx)}" y="${y + j * (h + gy)}" width="${w}" height="${h}" rx="2" fill="${col}"/>`;
    return s;
  };
  const cartel = (x, y, texto, w = 260) => `<g><rect x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="6" fill="#007a3d"/><text x="${x}" y="${y + 23}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="system-ui">${texto}</text></g>`;
  const entrada = (x, w = 120) => `<rect x="${x - w / 2 - 14}" y="350" width="${w + 28}" height="14" rx="3" fill="#90a4ae"/><rect x="${x - w / 2}" y="364" width="${w}" height="66" fill="#a7d8f0" stroke="#78909c" stroke-width="3"/><line x1="${x}" y1="364" x2="${x}" y2="430" stroke="#78909c" stroke-width="3"/>`;
  const palmera = (x, k = 1) => `<g transform="translate(${x},430) scale(${k})"><path d="M -4 0 Q -10 -80 4 -150 L 12 -150 Q 2 -80 8 0 Z" fill="#8d6e4f"/><g fill="#3c9a4a"><path d="M 8 -150 Q -40 -170 -70 -130 Q -30 -160 8 -146 Z"/><path d="M 8 -150 Q 60 -175 85 -128 Q 40 -158 8 -146 Z"/><path d="M 8 -152 Q -10 -200 -50 -195 Q -12 -185 6 -148 Z"/><path d="M 8 -152 Q 30 -205 70 -190 Q 30 -182 10 -148 Z"/></g></g>`;
  const pino = (x, k = 1) => `<g transform="translate(${x},430) scale(${k})"><path d="M -5 0 L -3 -110 L 5 -110 L 7 0 Z" fill="#7a5a3a"/><ellipse cx="0" cy="-122" rx="70" ry="24" fill="#3e7d3a"/><ellipse cx="0" cy="-136" rx="50" ry="18" fill="#4b8f45"/></g>`;
  const arbol = (x, k = 1) => `<g transform="translate(${x},430) scale(${k})"><rect x="-6" y="-70" width="12" height="70" fill="#7a5a3a"/><circle cx="0" cy="-95" r="40" fill="#4caf50"/><circle cx="-24" cy="-80" r="26" fill="#43a047"/><circle cx="24" cy="-82" r="26" fill="#43a047"/></g>`;
  const cruz = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-22" y="-22" width="44" height="44" rx="6" fill="#fff"/><rect x="-6" y="-17" width="12" height="34" fill="#007a3d"/><rect x="-17" y="-6" width="34" height="12" fill="#007a3d"/></g>`;

  const LISTA = [
    {
      id: 'puertadelmar', nombre: 'Hospital Puerta del Mar', ciudad: 'Cádiz', puertaX: 470,
      dibujar: () => cielo('cpm') + sol(80, 70) + nube(620, 70) + nube(250, 110, 0.7) +
        `<rect y="330" width="800" height="100" fill="#3fa9d6"/><path d="M 0 345 Q 40 338 80 345 T 160 345 T 240 345 T 320 345 T 400 345 T 480 345 T 560 345 T 640 345 T 720 345 T 800 345" stroke="#fff" stroke-width="3" fill="none" opacity="0.6"/>` +
        `<rect x="300" y="80" width="340" height="350" fill="#f7f7f2" stroke="#d8d8cf" stroke-width="3"/><rect x="300" y="80" width="340" height="18" fill="#e0e0d6"/>` +
        ventanas(318, 112, 9, 8, 26, 20, 9, 12) +
        `<rect x="250" y="300" width="440" height="130" fill="#eeeee6" stroke="#d8d8cf" stroke-width="3"/>` + ventanas(268, 318, 12, 1, 26, 20, 9, 0) +
        cartel(470, 260, 'Hospital Puerta del Mar', 300) + entrada(470) + palmera(200) + palmera(740, 0.9) + palmera(150, 0.75) + suelo(),
    },
    {
      id: 'puertoreal', nombre: 'Hospital Universitario de Puerto Real', ciudad: 'Puerto Real', puertaX: 420,
      dibujar: () => cielo('cpr') + sol(690, 70) + nube(160, 80) + nube(420, 60, 0.6) +
        `<rect y="380" width="800" height="50" fill="#9ccc65"/>` +
        `<rect x="110" y="210" width="620" height="220" fill="#f3e6d3" stroke="#d6c3a5" stroke-width="3"/><rect x="110" y="200" width="620" height="16" fill="#c9a77e"/>` +
        `<rect x="125" y="240" width="590" height="34" fill="#7fc4e8"/><rect x="125" y="300" width="590" height="34" fill="#7fc4e8"/>` +
        [...Array(12)].map((_, i) => `<line x1="${125 + i * 49}" y1="240" x2="${125 + i * 49}" y2="334" stroke="#d6c3a5" stroke-width="4"/>`).join('') +
        cartel(420, 158, 'Hospital Universitario de Puerto Real', 380) + entrada(420, 130) + pino(60, 1.1) + pino(770, 1) + pino(-10, 0.8) + suelo(),
    },
    {
      id: 'sancarlos', nombre: 'Hospital San Carlos', ciudad: 'San Fernando', puertaX: 410,
      dibujar: () => cielo('csc') + sol(90, 80) + nube(600, 80) +
        `<rect x="150" y="200" width="520" height="230" fill="#f1d9a7" stroke="#d1b27a" stroke-width="3"/><path d="M 320 200 L 410 140 L 500 200 Z" fill="#e9c98b" stroke="#d1b27a" stroke-width="3"/>` +
        [...Array(8)].map((_, i) => { const x = 175 + i * 62; return `<path d="M ${x} 300 L ${x} 262 Q ${x + 17} 238 ${x + 34} 262 L ${x + 34} 300 Z" fill="#7fc4e8" stroke="#d1b27a" stroke-width="2"/>`; }).join('') +
        `<rect x="150" y="315" width="520" height="8" fill="#e3c48d"/>` + ventanas(175, 338, 8, 1, 34, 26, 28, 0) +
        cartel(410, 205, 'Hospital San Carlos', 240) + entrada(410, 110) + palmera(100, 0.85) + palmera(720, 0.95) + suelo('#d7ccc8'),
    },
    {
      id: 'jerez', nombre: 'Hospital Universitario de Jerez', ciudad: 'Jerez de la Frontera', puertaX: 430,
      dibujar: () => cielo('cje') + sol(700, 70) + nube(130, 70) + nube(520, 50, 0.7) +
        `<rect x="150" y="220" width="560" height="210" fill="#fafafa" stroke="#d5d5d5" stroke-width="3"/>` + ventanas(168, 238, 14, 4, 24, 22, 14, 18) +
        `<rect x="360" y="90" width="140" height="340" fill="#f0f0f0" stroke="#d5d5d5" stroke-width="3"/>` + ventanas(376, 110, 4, 6, 20, 18, 12, 14) +
        cartel(430, 180, 'Hospital Universitario de Jerez', 330) + entrada(430, 110) + arbol(90) + arbol(760, 0.9) + suelo(),
    },
    {
      id: 'centrosalud', nombre: 'Centro de salud', ciudad: '(el de tu barrio)', puertaX: 400,
      dibujar: () => cielo('ccs') + sol(680, 80) + nube(180, 90) +
        `<rect x="220" y="260" width="360" height="170" fill="#ffffff" stroke="#cfd8dc" stroke-width="3"/><rect x="210" y="248" width="380" height="16" fill="#007a3d"/>` + ventanas(240, 290, 2, 1, 70, 50, 20, 0) + ventanas(470, 290, 2, 1, 40, 50, 20, 0) +
        cruz(400, 222, 1) + entrada(400, 90) + arbol(130) + arbol(680, 0.85) + suelo(),
    },
  ];


  // ---------- Fachada genérica (hospitales nuevos y los que aún no tienen dibujo propio) ----------
  const oscH = (hex, f) => { const h = (hex || '#f5f5f0').replace('#', ''); return '#' + [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join(''); };
  const cartelAuto = (x, y, texto) => {
    const t = String(texto || 'Hospital').slice(0, 60);
    const fs = t.length > 42 ? 13 : t.length > 32 ? 15 : 17;
    const w = Math.min(760, Math.max(200, t.length * fs * 0.58 + 40));
    const esc = t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<g><rect x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="6" fill="#007a3d"/><text x="${x}" y="${y + 22}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff" font-family="system-ui">${esc}</text></g>`;
  };
  const ESTILOS = {
    bloque: 'Bloque grande', torre: 'Torre', clasico: 'Clásico, con arcos', moderno: 'Moderno, bajo', pequeno: 'Pequeño (clínica o centro de salud)',
  };
  const COLORES = ['#f7f7f2', '#f3e6d3', '#f1d9a7', '#e3eef5', '#f4dcd6', '#e6efe0'];
  function fachada(o) {
    const col = o.color || '#f7f7f2', bd = oscH(col, 0.85), sid = 'cg' + String(o.id || 'x').replace(/[^a-z0-9]/gi, '');
    let s = cielo(sid) + sol(690, 70) + nube(150, 80) + nube(480, 60, 0.7);
    const e = o.estilo || 'bloque';
    if (e === 'bloque') s += `<rect x="130" y="150" width="540" height="280" fill="${col}" stroke="${bd}" stroke-width="3"/><rect x="130" y="140" width="540" height="14" fill="${bd}"/>` + ventanas(150, 200, 14, 5, 22, 18, 15, 12) + cartelAuto(400, 158, o.nombre) + entrada(400, 120) + arbol(70) + arbol(740, 0.9);
    else if (e === 'torre') s += `<rect x="150" y="270" width="500" height="160" fill="${col}" stroke="${bd}" stroke-width="3"/>` + ventanas(168, 290, 13, 2, 22, 18, 15, 14) + `<rect x="330" y="90" width="140" height="340" fill="${oscH(col, 0.96)}" stroke="${bd}" stroke-width="3"/>` + ventanas(346, 110, 4, 6, 20, 18, 12, 14) + cartelAuto(400, 228, o.nombre) + entrada(400, 110) + arbol(80) + arbol(730, 0.9);
    else if (e === 'clasico') s += `<rect x="150" y="200" width="500" height="230" fill="${col}" stroke="${bd}" stroke-width="3"/><path d="M 320 200 L 400 145 L 480 200 Z" fill="${oscH(col, 0.95)}" stroke="${bd}" stroke-width="3"/>` + [...Array(8)].map((_, i) => { const x = 172 + i * 59; return `<path d="M ${x} 300 L ${x} 262 Q ${x + 17} 238 ${x + 34} 262 L ${x + 34} 300 Z" fill="#7fc4e8" stroke="${bd}" stroke-width="2"/>`; }).join('') + ventanas(172, 330, 8, 1, 34, 24, 25, 0) + cartelAuto(400, 204, o.nombre) + entrada(400, 110) + palmera(95, 0.85) + palmera(720, 0.95);
    else if (e === 'moderno') s += `<rect x="110" y="250" width="580" height="180" fill="${col}" stroke="${bd}" stroke-width="3"/><rect x="110" y="250" width="580" height="12" fill="#007a3d"/><rect x="130" y="285" width="540" height="50" fill="#7fc4e8"/>` + [...Array(10)].map((_, i) => `<line x1="${130 + i * 60}" y1="285" x2="${130 + i * 60}" y2="335" stroke="${bd}" stroke-width="4"/>`).join('') + cartelAuto(400, 200, o.nombre) + entrada(400, 120) + arbol(60) + arbol(750, 0.85);
    else s += `<rect x="220" y="260" width="360" height="170" fill="${col}" stroke="${bd}" stroke-width="3"/><rect x="210" y="248" width="380" height="16" fill="#007a3d"/>` + ventanas(240, 290, 2, 1, 70, 50, 20, 0) + ventanas(470, 290, 2, 1, 40, 50, 20, 0) + cruz(400, 222, 1) + cartelAuto(400, 150, o.nombre) + entrada(400, 90) + arbol(130) + arbol(680, 0.85);
    return s + suelo();
  }
  const conFachada = (o) => ({ puertaX: 400, ...o, dibujar: () => fachada(o) });
  // Más hospitales de la provincia (boceto genérico hasta que tengan dibujo propio).
  [
    ['puntaeuropa', 'Hospital Punta de Europa', 'Algeciras', 'bloque', '#f3efe6'],
    ['lalinea', 'Hospital de La Línea', 'La Línea de la Concepción', 'bloque', '#e3eef5'],
    ['lajanda', 'Hospital de La Janda', 'Vejer de la Frontera', 'moderno', '#f7f7f2'],
    ['villamartin', 'Hospital Virgen de las Montañas', 'Villamartín', 'clasico', '#f7f7f2'],
    ['santamaria', 'Hospital Santa María del Puerto', 'El Puerto de Santa María', 'moderno', '#f3e6d3'],
    ['sanrafael', 'Hospital San Rafael', 'Cádiz', 'clasico', '#f1d9a7'],
    ['sanjuangrande', 'Hospital San Juan Grande', 'Jerez de la Frontera', 'clasico', '#f4dcd6'],
    ['virgencamino', 'Hospital Virgen del Camino', 'Sanlúcar de Barrameda', 'moderno', '#e6efe0'],
    ['viamed', 'Hospital Viamed Bahía de Cádiz', 'Chiclana de la Frontera', 'moderno', '#e3eef5'],
    ['hlajerez', 'Hospital HLA Jerez Puerta del Sur', 'Jerez de la Frontera', 'torre', '#f7f7f2'],
    ['quironcampo', 'Hospital Quirónsalud Campo de Gibraltar', 'Los Barrios', 'moderno', '#f7f7f2'],
  ].forEach(([id, nombre, ciudad, estilo, color]) => LISTA.splice(LISTA.length - 1, 0, conFachada({ id, nombre, ciudad, estilo, color })));

  // ---------- Los de cada familia: propios, quitados y preferidos (todo en el estado local) ----------
  function de(id, st) {
    const p = st && (st.hospPropios || []).find((x) => x.id === id);
    if (p) return conFachada({ ...p, propio: true });
    return LISTA.find((x) => x.id === id) || null;
  }
  function todos(st) {
    const oc = new Set((st && st.hospOcultos) || []), fav = (st && st.hospFav) || [];
    const l = [...LISTA.filter((h) => !oc.has(h.id)), ...((st && st.hospPropios) || []).map((p) => conFachada({ ...p, propio: true }))];
    return l.map((h, i) => [h, i]).sort((a, b) => (fav.includes(b[0].id) - fav.includes(a[0].id)) || a[1] - b[1]).map((x) => x[0]);
  }
  function quitados(st) { const oc = new Set((st && st.hospOcultos) || []); return LISTA.filter((h) => oc.has(h.id)); }

  function svgSuelto(id, w = 400, h = 250, st) {
    const hsp = de(id, st || (window.ANTST && window.ANTST())) || LISTA[0];
    return `<svg viewBox="0 0 800 500" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${hsp.dibujar()}</svg>`;
  }

  window.HOSP = { LISTA, svgSuelto, de, todos, quitados, fachada, ESTILOS, COLORES, cielo, sol, nube, suelo, arbol, cruz, ventanas };
})();
