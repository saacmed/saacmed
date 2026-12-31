// Animaciones y dibujos de SAAC Med. Diseño y autoría: Santiago Díaz Fandiño (© 2026).
// SAAC Med · gestos: cada síntoma lo «hace» el propio personaje (se rasca, tose, estornuda…), animado con CSS.
// Todo en coordenadas del personaje (origen en el suelo, entre los pies). Las animaciones van en <g> sin atributo
// transform (el CSS lo pisaría): el sitio lo da un <g transform> exterior y el movimiento uno interior con clase.
(function () {
  const n = (v) => Math.round(v * 10) / 10;
  const PORDEF = { dolor: 'barriga_arriba', picor: 'brazo_d', pupa: 'rodilla_d', golpe: 'cabeza' };

  function centro(c, zona) {
    const z = (window.SINTZ ? [...window.SINTZ(c), ...window.SINTZB(c)] : []).find((x) => x.id === zona);
    if (z) return [z.e[0], z.e[1], z.e[2], z.e[3]];
    const g = AV.geometria(c, {});
    if (zona === 'espalda' || zona === 'todo') return [0, g.shY + g.torso * 0.45, g.tw * 0.8, g.torso * 0.3];
    if (zona === 'nuca') return [0, g.shY - 6, g.tw * 0.4, 8];
    if (zona === 'culete') return [0, g.hipY + g.leg * 0.07, g.tw * 0.55, g.leg * 0.07];
    return [0, g.hipY - g.torso * 0.2, g.tw * 0.7, g.torso * 0.15];
  }

  // Una mano suelta (del color de la piel) con tres dedos; cls = animación.
  // La mano la pone el propio brazo del personaje (AV.alcanza): se elige el brazo que llega mejor.
  let ARMS = {};
  const ANIM = { 'g-rasca': 'rasca', 'g-frota': 'frota', 'g-aprieta': 'aprieta', 'g-tiembla': 'tiembla' };
  function mano(c, x, y, cls = '') {
    const g = AV.geometria(c, {});
    let lado = x < -g.tw ? 1 : x > g.tw ? -1 : x < -1 ? -1 : 1;
    if (y < g.shY) lado = x < -1 ? -1 : 1; // a la cabeza se llega con la mano del mismo lado
    const clave = (l) => (l < 0 ? 'izq' : 'der');
    if (ARMS[clave(lado)]) lado = -lado;
    if (ARMS[clave(lado)]) return '';
    ARMS[clave(lado)] = { to: [x, y], anim: ANIM[cls.split(' ')[0]] };
    return '';
  }
  const rayos = (x, y, s) => `<g transform="translate(${n(x)},${n(y)})"><g class="g-late">${[0, 72, 144, 216, 288].map((a) => `<path d="M 0 ${n(-s * 0.9)} L ${n(s * 0.18)} ${n(-s * 1.5)} L ${n(-s * 0.05)} ${n(-s * 1.4)} L ${n(s * 0.1)} ${n(-s * 2)}" stroke="#eb5757" stroke-width="${n(s * 0.16)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a})"/>`).join('')}</g></g>`;
  const manchaRoja = (x, y, rx, ry) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * 1.1)}" ry="${n(ry * 1.05)}" fill="#ff5252" opacity="0.45"/>` +
    [[-0.4, -0.3], [0.3, -0.1], [-0.1, 0.35], [0.45, 0.4], [-0.5, 0.25], [0.05, -0.55]].map(([a, b]) => `<circle cx="${n(x + a * rx)}" cy="${n(y + b * ry)}" r="${n(Math.min(rx, ry) * 0.14 + 0.8)}" fill="#d32f2f"/>`).join('');
  const texto = (x, y, t, tam, col, cls) => `<g transform="translate(${n(x)},${n(y)})"><g class="${cls}"><text text-anchor="middle" font-size="${n(tam)}" font-weight="900" fill="${col}" stroke="#fff" stroke-width="${n(tam * 0.12)}" paint-order="stroke" font-family="system-ui">${t}</text></g></g>`;
  const nube = (x, y, s, cls, retraso = 0, col = '#e3eef5') => `<g transform="translate(${n(x)},${n(y)})"><g class="${cls}" style="animation-delay:${retraso}s"><circle r="${n(s)}" fill="${col}"/><circle cx="${n(s * 0.8)}" cy="${n(-s * 0.3)}" r="${n(s * 0.75)}" fill="${col}"/><circle cx="${n(s * 0.6)}" cy="${n(s * 0.45)}" r="${n(s * 0.6)}" fill="${col}"/></g></g>`;
  const gotas = (x, y, s, col, cls, nGotas = 3) => Array.from({ length: nGotas }, (_, i) => `<g transform="translate(${n(x + (i - (nGotas - 1) / 2) * s * 1.4)},${n(y + (i % 2) * s)})"><g class="${cls}" style="animation-delay:${i * 0.25}s"><path d="M 0 ${n(-s)} Q ${n(s * 0.7)} 0 0 ${n(s * 0.6)} Q ${n(-s * 0.7)} 0 0 ${n(-s)} Z" fill="${col}"/></g></g>`).join('');
  const espiral = (x, y, s) => `<g transform="translate(${n(x)},${n(y)})"><g class="g-gira"><path d="M 0 0 m ${n(-s)} 0 a ${n(s)} ${n(s)} 0 1 1 ${n(s * 2)} 0 a ${n(s * 0.75)} ${n(s * 0.75)} 0 1 1 ${n(-s * 1.5)} 0 a ${n(s * 0.45)} ${n(s * 0.45)} 0 1 1 ${n(s * 0.9)} 0" stroke="#7e57c2" stroke-width="${n(s * 0.2)}" fill="none" stroke-linecap="round"/></g></g>`;
  const tinte = (g, col, op) => `<circle cx="0" cy="${n(g.headY + g.cara.centro[1])}" r="${n(g.cara.radio)}" fill="${col}" opacity="${op}"/>`;
  const insignia = (x, y, ico, s) => `<g transform="translate(${n(x)},${n(y)})"><circle r="${n(s)}" fill="#fff" stroke="#d3dee7" stroke-width="1.5"/>${ICO.en(ICO.de(ico) || ico, 0, 0, s * 1.15, '#2C9697')}</g>`;
  const estrella = (r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + n(Math.cos(a) * rr) + ' ' + n(Math.sin(a) * rr); } return `<path d="${d}Z" fill="#f7c948" stroke="#e0a800" stroke-width="0.8" stroke-linejoin="round"/>`; };

  // Devuelve { boca, cuerpo (clase del cuerpo), ef (efectos encima), detras (efectos detrás) }
  function receta(id, c, zona) {
    const g = AV.geometria(c, {});
    g.cara = AV.cara(c);
    const { r, tw, shY, hipY, headY, torso, aw } = g;
    const F = g.cara, boca = [0, headY + F.boca[1]], nariz = [0, headY + F.nariz[1]];
    const ojoX = F.ojo[0], ojoY = headY + F.ojo[1], orX = F.oreja[0], orY = headY + F.oreja[1];
    const pecho = [0, shY + torso * 0.3], barriga = [0, shY + torso * 0.62];
    const z = centro(c, zona || PORDEF[id]);
    const s = r * 0.32;
    switch (id) {
      case 'dolor':
      { // En la barriga de abajo, la mano un poco más arriba: que se vea en la tripa, no más abajo.
        const y = (zona || PORDEF.dolor) === 'barriga_abajo' ? z[1] - torso * 0.14 : z[1];
        return { boca: 'mueca', ef: rayos(z[0], y, s * 0.8) + mano(c, z[0] + 2, y + 2, 'g-aprieta') };
      }
      case 'pupa':
        return { boca: 'triste', ef: `<g transform="translate(${n(z[0])},${n(z[1])}) rotate(-20)"><rect x="${n(-s * 1.4)}" y="${n(-s * 0.5)}" width="${n(s * 2.8)}" height="${n(s)}" rx="${n(s * 0.45)}" fill="#f3c89b" stroke="#d9a06a" stroke-width="1"/><rect x="${n(-s * 0.45)}" y="${n(-s * 0.4)}" width="${n(s * 0.9)}" height="${n(s * 0.8)}" rx="2" fill="#fbe3c9"/></g>` + `<circle cx="${n(z[0])}" cy="${n(z[1])}" r="${n(s * 1.7)}" fill="none" stroke="#eb5757" stroke-width="2" class="g-onda"/>` };
      case 'golpe':
        return { boca: 'mueca', ef: `<circle cx="${n(z[0] + r * 0.3)}" cy="${n(z[1] - 2)}" r="${n(s * 0.8)}" fill="#ff8a80"/>` + `<g transform="translate(${n(z[0])},${n(z[1] - s * 2.2)})"><g class="g-gira">${[0, 120, 240].map((a) => `<g transform="rotate(${a}) translate(${n(s * 2)},0)">${estrella(s * 0.75)}</g>`).join('')}</g></g>` };
      case 'picor':
        return { boca: 'mueca', capa: manchaRoja(z[0], z[1], Math.max(z[2], s * 1.4), Math.max(z[3] * 0.6, s * 1.4)), ef: mano(c, z[0] + (z[0] < 0 ? 4 : -4), z[1] - 2, 'g-rasca', z[0] < 0 ? 30 : -30) + texto(z[0] + (z[0] < 0 ? -s * 3 : s * 3), z[1] - s * 1.5, '〰', s * 2.2, '#eb5757', 'g-parpadea') };
      case 'respirar':
        return { boca: 'abierta', cuerpo: 'g-respira', ef: mano(c, pecho[0] - 4, pecho[1], '') + [0, 1, 2].map((i) => `<g transform="translate(${n(boca[0] + r * 0.6)},${n(boca[1] - 4 + i * 6)})"><g class="g-aire" style="animation-delay:${i * 0.15}s"><path d="M 0 0 h ${n(r * 0.7)}" stroke="#90caf9" stroke-width="3" stroke-linecap="round"/></g></g>`).join('') };
      case 'fatiga':
        return { boca: 'triste', cuerpo: 'g-balanceo', ef: mano(c, pecho[0] - 2, pecho[1] + 4, 'g-aprieta') + gotas(r * 0.9, headY - r * 0.4, s * 0.6, '#4fc3f7', 'g-cae', 1) + espiral(-r * 1.3, headY - r * 1.2, s * 0.9) };
      case 'tos':
        return { boca: 'abierta', cuerpo: 'g-tos', ef: nube(boca[0] + r * 0.55, boca[1], s * 0.9, 'g-puff') + nube(boca[0] + r * 0.8, boca[1] - s, s * 0.7, 'g-puff', 0.12) + texto(r * 1.15, headY - r * 0.85, 'cof', s * 1.8, '#546e7a', 'g-pop') + mano(c, boca[0] + r * 0.25, boca[1] + 3, '', -20, 0.85) };
      case 'estornudo':
        return { boca: 'abierta', cuerpo: 'g-achis', ef: texto(r * 0.75, headY - r * 1.25, '¡achís!', s * 1.6, '#e94f37', 'g-pop') + `<g transform="translate(${n(nariz[0] + r * 0.4)},${n(nariz[1] + 4)})"><g class="g-spray">${[[0, 0], [8, -5], [10, 4], [16, -1], [5, 8], [14, 9]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#4fc3f7"/>`).join('')}</g></g>` };
      case 'mocos':
        return { boca: 'triste', ef: `<g transform="translate(${n(nariz[0] - r * 0.08)},${n(nariz[1] + 2)})"><g class="g-gotea"><path d="M -3 0 Q -4 ${n(s * 1.5)} 0 ${n(s * 2)} Q 4 ${n(s * 1.5)} 3 0 Z" fill="#9ccc65" stroke="#7cb342" stroke-width="0.8"/></g></g>` + `<g transform="translate(${n(r * 1.35)},${n(nariz[1] + r * 0.3)})"><rect x="-9" y="-7" width="18" height="14" rx="3" fill="#fff" stroke="#cfd8dc"/><path d="M -6 -7 q 6 -7 12 0" fill="#fff" stroke="#cfd8dc"/></g>` };
      case 'nariz': case 'nariz_lado': {
        // Nariz taponada: tapones bien visibles en los orificios y respira por la boca.
        const k = F.radio / 58, ny = nariz[1] + 3 * k;
        const tapon = (sx) => `<g transform="translate(${n(sx * 7 * k)},${n(ny - 1 * k)}) rotate(${sx * -16})">` +
          `<rect x="${n(-4.6 * k)}" y="${n(-1 * k)}" width="${n(9.2 * k)}" height="${n(15 * k)}" rx="${n(4.2 * k)}" fill="#ffffff" stroke="#7d8fa3" stroke-width="${n(1.4 * k)}"/>` +
          `<path d="M ${n(-2.6 * k)} ${n(9 * k)} q ${n(2.6 * k)} ${n(2 * k)} ${n(5.2 * k)} 0 M ${n(-2.6 * k)} ${n(5 * k)} q ${n(2.6 * k)} ${n(2 * k)} ${n(5.2 * k)} 0" stroke="#c3cfdb" stroke-width="${n(1.1 * k)}" fill="none" stroke-linecap="round"/></g>`;
        const aire = [0, 1, 2].map((i) => `<g transform="translate(${n(boca[0] + r * 0.45)},${n(boca[1] - 3 + i * 6)})"><g class="g-aire" style="animation-delay:${i * 0.15}s"><path d="M 0 0 h ${n(r * 0.6)}" stroke="#90caf9" stroke-width="3" stroke-linecap="round"/></g></g>`).join('');
        if (id === 'nariz_lado') return { boca: 'tapada', ef: tapon(-1) + `<path d="M ${n(7 * k)} ${n(ny + 16 * k)} q ${n(4 * k)} ${n(6 * k)} 0 ${n(10 * k)}" stroke="#90caf9" stroke-width="2" fill="none" stroke-linecap="round" class="g-parpadea"/>` + aire };
        return { boca: 'tapada', ef: tapon(-1) + tapon(1) + aire };
      }
      case 'vomitar': {
        // Arcada y vómito de verdad en una palangana que sujeta con las dos manos.
        const bw = tw * 0.85, by = shY + torso * 0.72, my = boca[1] + r * 0.01;
        const col = '#a8c43a', col2 = '#7f9a1f';
        const ciclo = 2.2, kt = '0;0.18;0.22;0.7;0.78;1';
        const chorro = `M -${n(r * 0.16)} ${n(my)} C -${n(r * 0.3)} ${n(my + (by - my) * 0.4)} -${n(r * 0.05)} ${n(my + (by - my) * 0.7)} -${n(r * 0.12)} ${n(by - 2)} L ${n(r * 0.14)} ${n(by - 2)} C ${n(r * 0.12)} ${n(my + (by - my) * 0.6)} ${n(r * 0.26)} ${n(my + (by - my) * 0.35)} ${n(r * 0.16)} ${n(my)} Z`;
        let ef = `<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="${kt}" dur="${ciclo}s" repeatCount="indefinite"/>` +
          // al vomitar abre la boca (fuera del vómito, la cara de la lámina con la boca cerrada)
          `<ellipse cx="0" cy="${n(boca[1] - r * 0.03)}" rx="${n(r * 0.21)}" ry="${n(r * 0.15)}" fill="#6b1d24" stroke="#4a1218" stroke-width="1"/>` +
          `<ellipse cx="0" cy="${n(boca[1] + r * 0.02)}" rx="${n(r * 0.14)}" ry="${n(r * 0.08)}" fill="${col}"/>` +
          `<path d="${chorro}" fill="${col}" stroke="${col2}" stroke-width="0.8"/>` +
          [0, 1, 2, 3].map((k) => `<circle r="${n(r * (0.06 + (k % 2) * 0.03))}" fill="${col2}"><animateMotion path="M ${n((k - 1.5) * r * 0.06)} ${n(my + 2)} L ${n((k - 1.5) * r * 0.08)} ${n(by - 3)}" dur="0.45s" begin="${k * 0.11}s" repeatCount="indefinite"/></circle>`).join('') +
          [-1, 1].map((sx) => `<circle r="${n(r * 0.07)}" fill="${col}"><animate attributeName="cx" values="0;${n(sx * bw * 0.7)}" dur="0.5s" repeatCount="indefinite"/><animate attributeName="cy" values="${n(by - 3)};${n(by - r * 0.45)};${n(by - 1)}" dur="0.5s" repeatCount="indefinite"/></circle>`).join('') + `</g>`;
        // palangana
        ef += `<path d="M ${n(-bw)} ${n(by)} L ${n(-bw * 0.72)} ${n(by + r * 0.55)} Q 0 ${n(by + r * 0.7)} ${n(bw * 0.72)} ${n(by + r * 0.55)} L ${n(bw)} ${n(by)} Z" fill="#4fb3e8"/>` +
          `<ellipse cx="0" cy="${n(by)}" rx="${n(bw)}" ry="${n(r * 0.16)}" fill="#2c8fc4"/><ellipse cx="0" cy="${n(by + 1)}" rx="${n(bw * 0.78)}" ry="${n(r * 0.1)}" fill="${col}" opacity="0.9"/>`;
        ef += mano(c, -bw * 0.92, by + r * 0.1, '') + mano(c, bw * 0.92, by + r * 0.1, '');
        return { boca: 'vomito', cuerpo: 'g-arcada', ef };
      }
      case 'caca':
        return { boca: 'mueca', ef: mano(c, barriga[0] - 4, barriga[1], 'g-aprieta') + insignia(-r * 1.6, headY - r * 0.4, '🚽', s * 1.7) + `<g transform="translate(${n(barriga[0] + 6)},${n(barriga[1] - 6)})"><g class="g-gira"><path d="M -5 0 a 5 5 0 1 1 10 0 a 3 3 0 1 1 -6 0" stroke="#8d6e63" stroke-width="2" fill="none"/></g></g>` };
      case 'pis':
        return { boca: 'mueca', cuerpo: 'g-tiembla', ef: mano(c, 0, hipY + 4, '', 0, 0.9) + insignia(-r * 1.6, headY - r * 0.4, '🚽', s * 1.7) + gotas(r * 1.2, hipY - 4, s * 0.55, '#ffd54f', 'g-cae', 2) };
      case 'comer': case 'comer_poco': { // No quiere comer: plato con comida y cubiertos grandes, aparta el plato con la mano y dice que no con la cabeza.
        const u = s * 1.15, px = 0, py = shY + torso * 0.92, mesaY = shY + torso * 0.72;
        const tenedor = `<g transform="translate(${n(-u * 3.4)},0)"><rect x="${n(-u * 0.22)}" y="${n(-u * 0.6)}" width="${n(u * 0.44)}" height="${n(u * 3)}" rx="${n(u * 0.2)}" fill="#546e7a"/>` +
          `<path d="M ${n(-u * 0.65)} ${n(-u * 2.6)} V ${n(-u * 1.3)} Q ${n(-u * 0.65)} ${n(-u * 0.5)} 0 ${n(-u * 0.5)} Q ${n(u * 0.65)} ${n(-u * 0.5)} ${n(u * 0.65)} ${n(-u * 1.3)} V ${n(-u * 2.6)}" stroke="#546e7a" stroke-width="${n(u * 0.3)}" fill="none" stroke-linecap="round"/>` +
          `<path d="M 0 ${n(-u * 2.6)} V ${n(-u * 1.2)}" stroke="#546e7a" stroke-width="${n(u * 0.3)}" stroke-linecap="round"/></g>`;
        const cuchillo = `<g transform="translate(${n(u * 3.4)},0)"><rect x="${n(-u * 0.22)}" y="${n(-u * 0.3)}" width="${n(u * 0.44)}" height="${n(u * 2.7)}" rx="${n(u * 0.2)}" fill="#546e7a"/>` +
          `<path d="M ${n(-u * 0.25)} ${n(-u * 0.3)} V ${n(-u * 2.7)} Q ${n(u * 0.7)} ${n(-u * 2.2)} ${n(u * 0.45)} ${n(-u * 0.3)} Z" fill="#b0bec5" stroke="#546e7a" stroke-width="${n(u * 0.15)}"/></g>`;
        const plato = `<ellipse cx="0" cy="${n(u * 0.4)}" rx="${n(u * 2.6)}" ry="${n(u * 1.05)}" fill="#fff" stroke="#90a4ae" stroke-width="${n(u * 0.16)}"/><ellipse cx="0" cy="${n(u * 0.35)}" rx="${n(u * 1.7)}" ry="${n(u * 0.6)}" fill="none" stroke="#cfd8dc" stroke-width="${n(u * 0.1)}"/>` +
          (id === 'comer_poco' ? '' : `<ellipse cx="${n(-u * 0.6)}" cy="${n(u * 0.1)}" rx="${n(u * 0.75)}" ry="${n(u * 0.42)}" fill="#ffb74d" stroke="#e08a1e" stroke-width="1"/>`) +
          (id === 'comer_poco' ? [[0.2, 0.3]] : [[0.4, 0.05], [0.85, 0.3], [0.55, 0.45], [1.05, 0]]).map(([a, b]) => `<circle cx="${n(u * a)}" cy="${n(u * b)}" r="${n(u * 0.22)}" fill="#7cb342"/>`).join('');
        const cruz = `<g class="g-late"><path d="M ${n(-u * 2.2)} ${n(-u * 1.9)} L ${n(u * 2.2)} ${n(u * 1.7)} M ${n(u * 2.2)} ${n(-u * 1.9)} L ${n(-u * 2.2)} ${n(u * 1.7)}" stroke="#e53935" stroke-width="${n(u * 0.38)}" stroke-linecap="round" opacity="0.9"/></g>`;
        const mesa = `<rect x="${n(-u * 5.2)}" y="${n(mesaY)}" width="${n(u * 10.4)}" height="${n(torso + g.leg)}" fill="#d7b48a"/><rect x="${n(-u * 5.2)}" y="${n(mesaY)}" width="${n(u * 10.4)}" height="${n(u * 0.35)}" fill="#b9895a"/>`;
        return { boca: 'triste', cuerpo: 'g-no', ef: mesa + `<g transform="translate(${n(px)},${n(py)})">${tenedor}<g class="g-frota">${plato}</g>${cuchillo}${id === 'comer_poco' ? '' : cruz}</g>` };
      }
      case 'cansado':
        return { boca: 'dormido', cuerpo: 'g-balanceo', ef: texto(r * 1.1, headY - r * 0.9, 'z', s * 1.6, '#5c6bc0', 'g-sube') + texto(r * 1.5, headY - r * 1.3, 'Z', s * 2.2, '#5c6bc0', 'g-sube g-tarde') };
      case 'mareo':
        return { boca: 'mareo', cuerpo: 'g-balanceo', ef: espiral(-r * 0.6, headY - r * 1.35, s * 0.9) + espiral(r * 0.7, headY - r * 1.25, s * 0.75) + `<g transform="translate(0,${n(headY - r * 1.25)})"><g class="g-gira">${[0, 120, 240].map((a) => `<g transform="rotate(${a}) translate(${n(r * 1.2)},0)">${estrella(s * 0.6)}</g>`).join('')}</g></g>` };
      case 'fiebre':
        return { boca: 'triste', cara: tinte(g, '#ff5252', 0.25), ef: gotas(r * 1.1, headY - r * 0.2, s * 0.6, '#4fc3f7', 'g-cae', 2) + gotas(-r * 1.1, headY, s * 0.55, '#4fc3f7', 'g-cae', 1) + `<g transform="translate(${n(boca[0] + r * 0.2)},${n(boca[1])}) rotate(-25)"><rect x="0" y="-2.5" width="${n(r * 1.1)}" height="5" rx="2.5" fill="#fff" stroke="#90a4ae"/><rect x="${n(r * 0.3)}" y="-1.3" width="${n(r * 0.6)}" height="2.6" fill="#eb5757" class="g-llena"/><circle cx="${n(r * 1.1)}" r="4" fill="#eb5757"/></g>` };
      case 'dormir':
        return { boca: 'tranquila', ef: `<g transform="translate(${n(-r * 1.4)},${n(headY - r * 1.1)})"><g class="g-flota"><path d="M 8 -10 A 12 12 0 1 0 8 10 A 9 9 0 1 1 8 -10 Z" fill="#ffd54f"/></g></g>` + texto(r * 1.4, headY - r * 0.9, 'Z', s * 2, '#5c6bc0', 'g-parpadea') + `<path d="M ${n(r * 1.05)} ${n(headY - r * 1.4)} L ${n(r * 1.85)} ${n(headY - r * 0.55)}" stroke="#eb5757" stroke-width="3" stroke-linecap="round"/>` };
      case 'ojos':
        return { boca: 'triste', cara: `<ellipse cx="0" cy="${n(ojoY)}" rx="${n(ojoX * 1.7)}" ry="${n(r * 0.2)}" fill="#ff5252" opacity="0.3"/>`, ef: (ARMS.der = { to: [-ojoX * 0.9, ojoY + 3], anim: 'frota' }, '') };
      case 'oidos':
        return { boca: 'mueca', ef: mano(c, orX, orY + 2, 'g-aprieta', 0, 0.9) + [1, 2, 3].map((i) => `<path d="M ${n(r * 1.2 + i * 4)} ${n(headY - r * 0.2 - i * 2)} q ${n(4 + i * 2)} ${n(r * 0.25 + i * 2)} 0 ${n(r * 0.5 + i * 4)}" stroke="#eb5757" stroke-width="2" fill="none" class="g-parpadea" style="animation-delay:${i * 0.15}s"/>`).join('') };
      case 'miedo':
        return { boca: 'susto', cuerpo: 'g-tiembla', ef: gotas(r * 1.0, headY - r * 0.5, s * 0.6, '#4fc3f7', 'g-cae', 1) + `<g transform="translate(${n(-r * 1.4)},${n(headY - r * 0.7)})"><g class="g-parpadea">${[0, 1, 2].map((i) => `<path d="M ${-i * 4} ${i * 6} l -6 -3" stroke="#546e7a" stroke-width="2" stroke-linecap="round"/>`).join('')}</g></g>` };
      case 'ruido':
        return { boca: 'mueca', ef: mano(c, -orX, orY + 2, '', 0, 0.95) + mano(c, orX, orY + 2, '', 0, 0.95) + [-1, 1].map((sx) => [1, 2, 3].map((i) => `<path d="M ${n(sx * (r * 1.35 + i * 5))} ${n(headY - r * 0.35 - i * 2)} q ${n(sx * (4 + i * 2))} ${n(r * 0.35 + i * 2)} 0 ${n(r * 0.7 + i * 4)}" stroke="#ff7043" stroke-width="2.2" fill="none" class="g-parpadea" style="animation-delay:${i * 0.15}s"/>`).join('')).join('') };
      case 'enfadado':
        return { boca: 'enfado', cara: tinte(g, '#ff5252', 0.18), ef: nube(-r * 0.7, headY - r * 1.25, s * 0.8, 'g-sube', 0, '#90a4ae') + nube(r * 0.6, headY - r * 1.3, s * 0.8, 'g-sube g-tarde', 0, '#90a4ae') };
      case 'contento':
        return { boca: 'contento', cuerpo: 'g-salta', ef: [[-1.35, -1.0, 0.55, 0], [1.4, -0.7, 0.45, 0.3], [1.1, -1.35, 0.35, 0.6]].map(([a, b, t, d]) => `<g transform="translate(${n(r * a)},${n(headY + r * b)})"><g class="g-late" style="animation-delay:${d}s">${estrella(s * t * 2)}</g></g>`).join('') };
      case 'tranquilo':
        return { boca: 'calma', cuerpo: 'g-respira', ef: mano(c, -tw * 0.35, barriga[1], '') + mano(c, tw * 0.35, barriga[1], '') + `<g transform="translate(${n(r * 1.35)},${n(headY - r * 0.8)})"><g class="g-flota">${ICO.en('heart', 0, 0, s * 1.6, '#e36fa8')}</g></g>` };
      case 'triste':
        return { boca: 'pena', cuerpo: 'g-balanceo', ef: `<g transform="translate(${n(-ojoX)},${n(ojoY + r * 0.12)})"><g class="g-cae"><path d="M 0 ${n(-s * 0.35)} Q ${n(s * 0.3)} 0 0 ${n(s * 0.35)} Q ${n(-s * 0.3)} 0 0 ${n(-s * 0.35)} Z" fill="#4fc3f7" stroke="#2b9fd6" stroke-width="0.8"/></g></g>` + nube(r * 0.9, headY - r * 1.35, s * 0.7, 'g-flota', 0, '#b0bec5') };
      case 'nervioso':
        return { boca: 'nervios', cuerpo: 'g-tiembla', ef: mano(c, -2, barriga[1] - 2, 'g-frota') + gotas(r * 0.95, headY - r * 0.45, s * 0.55, '#4fc3f7', 'g-cae', 1) + [-1, 1].map((sx) => [0, 1, 2].map((i) => `<path d="M ${n(sx * (r * 1.25 + i * 4))} ${n(headY - r * 0.6 + i * 7)} l ${n(sx * 6)} -2" stroke="#90a4ae" stroke-width="2" stroke-linecap="round" class="g-parpadea" style="animation-delay:${i * 0.12}s"/>`).join('')).join('') };
      case 'sorprendido':
        return { boca: 'sorpresa', ef: texto(r * 1.25, headY - r * 0.75, '!', s * 3, '#f2994a', 'g-pop') + texto(-r * 1.2, headY - r * 0.9, '!', s * 2.2, '#f2994a', 'g-pop g-tarde') };
      case 'verguenza':
        return { boca: 'verguenza', ef: [-1, 1].map((sx) => `<ellipse cx="${n(sx * ojoX * 1.05)}" cy="${n(ojoY + r * 0.36)}" rx="${n(r * 0.2)}" ry="${n(r * 0.11)}" fill="#ff7aa2" opacity="0.6"/>`).join('') + mano(c, -ojoX * 1.1, ojoY + r * 0.3, '') };
      case 'aburrido':
        return { boca: 'aburre', cuerpo: 'g-balanceo', ef: mano(c, ojoX * 0.4, boca[1] + r * 0.32, '') + `<g transform="translate(${n(r * 1.4)},${n(headY - r * 0.8)})"><g class="g-flota">${ICO.en('clock', 0, 0, s * 1.8, '#5d7286')}</g></g>` + texto(-r * 1.3, headY - r * 0.9, '···', s * 2, '#90a4ae', 'g-parpadea') };
      case 'confundido':
        return { boca: 'duda', ef: mano(c, -r * 0.75, headY - r * 0.75, 'g-rasca') + texto(r * 1.3, headY - r * 0.8, '?', s * 2.8, '#2d9cdb', 'g-flota') };
      case 'goteo': { // Moco que cae por detrás de la nariz a la garganta: viñeta de perfil al lado.
        const gz = centro(c, 'garganta'), R = r * 0.8, cx = r * 1.55, cy = headY + r * 0.2, pl = AV.PIEL[c.piel] || AV.PIEL[2];
        const P = (x, y) => `${n(cx + x * R)} ${n(cy + y * R)}`;
        const perfil = `M ${P(-0.15, 0.95)} L ${P(-0.15, 0.35)} C ${P(-0.7, 0.2)} ${P(-0.7, -0.75)} ${P(0, -0.78)} C ${P(0.45, -0.78)} ${P(0.55, -0.4)} ${P(0.52, -0.2)} L ${P(0.72, 0)} L ${P(0.5, 0.08)} C ${P(0.5, 0.3)} ${P(0.35, 0.38)} ${P(0.2, 0.36)} L ${P(0.2, 0.95)} Z`;
        const via = `M ${P(0.55, 0.01)} C ${P(0.2, -0.05)} ${P(0.05, 0.02)} ${P(0.02, 0.3)} L ${P(0.02, 0.9)}`;
        return { boca: 'mueca', ef: `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 1.05)}" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>` +
          `<path d="${perfil}" fill="${pl}" stroke="${AV.osc(pl, 0.75)}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="${via}" stroke="#ef9a9a" stroke-width="${n(R * 0.14)}" fill="none" stroke-linecap="round"/>` +
          `<circle r="${n(R * 0.1)}" fill="#9ccc65" stroke="#7cb342" stroke-width="1"><animateMotion path="${via}" dur="1.8s" repeatCount="indefinite"/></circle>` +
          `<circle cx="${n(cx + R * 0.15)}" cy="${n(cy - R * 0.38)}" r="${n(R * 0.06)}" fill="#333"/>` +
          `<g transform="translate(${n(gz[0])},${n(gz[1])})"><g class="g-cae"><path d="M -4 -4 l 4 5 l 4 -5" stroke="#7cb342" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>` + mano(c, gz[0] - 3, gz[1] + 3, 'g-aprieta') };
      }
      case 'moco_lado': // Mocos solo por un orificio.
        return { boca: 'triste', ef: `<g transform="translate(${n(nariz[0] - r * 0.14)},${n(nariz[1] + 2)})"><g class="g-gotea"><path d="M -3 0 Q -4 ${n(s * 1.6)} 0 ${n(s * 2.1)} Q 4 ${n(s * 1.6)} 3 0 Z" fill="#9ccc65" stroke="#7cb342" stroke-width="0.8"/></g></g>` +
          `<path d="M ${n(-r * 0.3)} ${n(nariz[1] + 4)} L ${n(r * 1.05)} ${n(nariz[1] + r * 0.05)}" stroke="#2C9697" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${n(r * 1.35)}" cy="${n(nariz[1] + r * 0.05)}" r="${n(s * 0.9)}" fill="#fff" stroke="#2C9697" stroke-width="2"/><text x="${n(r * 1.35)}" y="${n(nariz[1] + r * 0.05 + s * 0.45)}" text-anchor="middle" font-size="${n(s * 1.3)}" font-weight="900" fill="#2C9697" font-family="system-ui">1</text>` };
      case 'sangra_nariz':
        return { boca: 'triste', ef: `<g transform="translate(${n(nariz[0] - r * 0.1)},${n(nariz[1] + 2)})"><g class="g-gotea"><path d="M -3 0 Q -4 ${n(s * 1.8)} 0 ${n(s * 2.3)} Q 4 ${n(s * 1.8)} 3 0 Z" fill="#d32f2f" stroke="#b71c1c" stroke-width="0.8"/></g></g>` +
          gotas(-r * 0.1, boca[1] + r * 0.55, s * 0.45, '#d32f2f', 'g-cae', 1) + `<g transform="translate(${n(r * 1.35)},${n(nariz[1] + r * 0.3)})"><rect x="-9" y="-7" width="18" height="14" rx="3" fill="#fff" stroke="#cfd8dc"/><circle cx="1" cy="1" r="3.5" fill="#e57373"/></g>` };
      case 'ronca':
        return { boca: 'dormido', cuerpo: 'g-respira', ef: texto(r * 1.2, headY - r * 0.95, 'z', s * 1.6, '#5c6bc0', 'g-sube') + texto(r * 1.55, headY - r * 1.35, 'Z', s * 2.1, '#5c6bc0', 'g-sube g-tarde') +
          [1, 2, 3].map((i) => `<path d="M ${n(r * 0.4 + i * 5)} ${n(boca[1] - 4 - i * 2)} q ${n(4 + i)} ${n(4 + i * 2)} 0 ${n(8 + i * 4)}" stroke="#7e57c2" stroke-width="2.2" fill="none" class="g-parpadea" style="animation-delay:${i * 0.15}s"/>`).join('') };
      case 'no_huele': {
        const fx = r * 1.25, fy = nariz[1];
        return { boca: 'duda', ef: `<g transform="translate(${n(fx)},${n(fy)})">${ICO.en('flower-2', 0, 0, s * 2.4, '#e36fa8')}<path d="M ${n(-s * 1.3)} ${n(-s * 1.3)} L ${n(s * 1.3)} ${n(s * 1.3)} M ${n(s * 1.3)} ${n(-s * 1.3)} L ${n(-s * 1.3)} ${n(s * 1.3)}" stroke="#eb5757" stroke-width="3" stroke-linecap="round"/></g>` +
          [0, 1, 2].map((i) => `<g transform="translate(${n(r * 0.75 - i * 0.1)},${n(fy - 4 + i * 4)})"><g class="g-aire" style="animation-delay:${i * 0.2}s"><path d="M 0 0 h ${n(-r * 0.3)}" stroke="#b0bec5" stroke-width="2" stroke-linecap="round"/></g></g>`).join('') + texto(-r * 1.25, headY - r * 0.6, '?', s * 2.4, '#2d9cdb', 'g-flota') };
      }
      case 'pica_nariz':
        ARMS.der = { to: [nariz[0] + 2, nariz[1] + 2], anim: 'frota' };
        return { boca: 'mueca', ef: texto(r * 1.2, nariz[1] - r * 0.1, '〰', s * 2, '#eb5757', 'g-parpadea') };
      case 'lagrimeo':
        return { boca: 'triste', cara: `<ellipse cx="0" cy="${n(ojoY)}" rx="${n(ojoX * 1.7)}" ry="${n(r * 0.2)}" fill="#ff5252" opacity="0.22"/>`, ef: [-1, 1].map((sx) => `<g transform="translate(${n(sx * ojoX)},${n(ojoY + r * 0.14)})"><g class="g-cae" style="animation-delay:${sx > 0 ? 0.5 : 0}s"><path d="M 0 ${n(-s * 0.4)} Q ${n(s * 0.32)} 0 0 ${n(s * 0.4)} Q ${n(-s * 0.32)} 0 0 ${n(-s * 0.4)} Z" fill="#4fc3f7" stroke="#2b9fd6" stroke-width="0.8"/></g></g>`).join('') };
      case 'pitos':
        return { boca: 'abierta', cuerpo: 'g-respira', ef: mano(c, pecho[0] - 4, pecho[1], '') + texto(r * 1.1, pecho[1] - r * 0.3, '♪', s * 2.2, '#7e57c2', 'g-sube') + texto(r * 1.5, pecho[1] - r * 0.7, '♫', s * 2, '#7e57c2', 'g-sube g-tarde') + texto(-r * 1.2, pecho[1] - r * 0.4, '♪', s * 1.8, '#7e57c2', 'g-sube') };
      case 'tiritona':
        return { boca: 'mueca', cuerpo: 'g-tiembla', cara: tinte(g, '#64b5f6', 0.25), ef: [[-1.4, -0.9, 0], [1.4, -0.6, 0.4], [1.1, -1.4, 0.8]].map(([a, b, d]) => `<g transform="translate(${n(r * a)},${n(headY + r * b)})"><g class="g-flota" style="animation-delay:${d}s">${ICO.en('snowflake', 0, 0, s * 1.8, '#42a5f5')}</g></g>`).join('') + mano(c, -tw * 0.35, pecho[1], 'g-frota') + mano(c, tw * 0.35, pecho[1], 'g-frota') };
      case 'suda':
        return { boca: 'triste', cara: tinte(g, '#ff8a65', 0.2), ef: gotas(r * 1.05, headY - r * 0.4, s * 0.6, '#4fc3f7', 'g-cae', 3) + gotas(-r * 1.05, headY - r * 0.2, s * 0.55, '#4fc3f7', 'g-cae', 2) + gotas(tw * 0.9, shY + torso * 0.3, s * 0.5, '#4fc3f7', 'g-cae', 2) };
      case 'nauseas':
        return { boca: 'mueca', cuerpo: 'g-balanceo', cara: tinte(g, '#8bc34a', 0.3), ef: mano(c, boca[0] + 2, boca[1] + 2, '') + mano(c, barriga[0] - 2, barriga[1], 'g-aprieta') + `<g transform="translate(${n(barriga[0] + 10)},${n(barriga[1] - 8)})"><g class="g-gira"><path d="M -5 0 a 5 5 0 1 1 10 0 a 3 3 0 1 1 -6 0" stroke="#7cb342" stroke-width="2" fill="none"/></g></g>` };
      case 'negro':
        return { boca: 'mareo', cuerpo: 'g-balanceo', cara: `<ellipse cx="0" cy="${n(ojoY)}" rx="${n(r * 0.85)}" ry="${n(r * 0.32)}" fill="#263238"><animate attributeName="opacity" values="0;0.85;0.85;0" dur="2.4s" repeatCount="indefinite"/></ellipse>`, ef: gotas(r * 1.0, headY - r * 0.4, s * 0.55, '#4fc3f7', 'g-cae', 1) };
      case 'luz': {
        const sx = r * 1.35, sy = headY - r * 1.15;
        ARMS.der = { to: [ojoX * 0.2, ojoY], anim: '' };
        return { boca: 'mueca', ef: `<g transform="translate(${n(sx)},${n(sy)})"><g class="g-late"><circle r="${n(s * 1.2)}" fill="#f7c948"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M 0 ${n(-s * 1.6)} v ${n(-s * 0.8)}" stroke="#f2b544" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g></g>` +
          `<path d="M ${n(sx - s * 1.6)} ${n(sy + s * 1.6)} L ${n(ojoX * 1.6)} ${n(ojoY - 2)}" stroke="#f7c948" stroke-width="3" stroke-dasharray="4 3" class="g-parpadea"/>` };
      }
      case 'garganta': {
        const gz = centro(c, 'garganta');
        return { boca: 'mueca', ef: rayos(gz[0] + r * 0.35, gz[1], s * 0.6) + mano(c, gz[0] - 3, gz[1] + 2, 'g-aprieta') };
      }
      case 'bebe': {
        const vx = boca[0] + r * 0.55, vy = boca[1] + r * 0.2;
        return { boca: 'tranquila', ef: `<g transform="translate(${n(vx)},${n(vy)}) rotate(-25)"><path d="M -7 -14 h 14 l -2 26 h -10 Z" fill="#e3f2fd" stroke="#64b5f6" stroke-width="1.5"/><rect x="-5.5" y="-4" width="11" height="15" fill="#4fc3f7"><animate attributeName="height" values="15;4;15" dur="2.4s" repeatCount="indefinite"/></rect></g>` + mano(c, vx + 2, vy + 6, '') };
      }
      case 'hinchado':
        return { boca: 'triste', cara: [-1, 1].map((sx) => `<ellipse cx="${n(sx * ojoX)}" cy="${n(ojoY + r * 0.2)}" rx="${n(r * 0.22)}" ry="${n(r * 0.11)}" fill="#e1a3a3" opacity="0.75"/>`).join(''), ef: `<circle cx="${n(-r * 1.3)}" cy="${n(headY - r * 0.5)}" r="${n(s * 1.6)}" fill="none" stroke="#eb5757" stroke-width="2" class="g-onda"/>` + texto(-r * 1.3, headY - r * 0.3, '!', s * 2, '#eb5757', 'g-pop') };
      case 'legañas':
        ARMS.der = { to: [-ojoX * 0.9, ojoY + 3], anim: 'frota' };
        return { boca: 'triste', cara: [-1, 1].map((sx) => `<circle cx="${n(sx * (ojoX - r * 0.15))}" cy="${n(ojoY + r * 0.06)}" r="${n(r * 0.06)}" fill="#fbc02d"/><circle cx="${n(sx * (ojoX + r * 0.16))}" cy="${n(ojoY + r * 0.02)}" r="${n(r * 0.045)}" fill="#fbc02d"/>`).join(''), ef: '' };
      case 'veo_mal':
        return { boca: 'duda', cara: `<ellipse cx="0" cy="${n(ojoY)}" rx="${n(r * 0.8)}" ry="${n(r * 0.3)}" fill="#fff"><animate attributeName="opacity" values="0.1;0.75;0.1" dur="2s" repeatCount="indefinite"/></ellipse>`, ef: texto(r * 1.3, headY - r * 0.8, '?', s * 2.6, '#2d9cdb', 'g-flota') };
      case 'oido_sale':
        return { boca: 'mueca', ef: `<g transform="translate(${n(orX + r * 0.05)},${n(orY + r * 0.15)})"><g class="g-gotea"><path d="M -3 0 Q -4 ${n(s * 1.5)} 0 ${n(s * 2)} Q 4 ${n(s * 1.5)} 3 0 Z" fill="#fbc02d" stroke="#e0a800" stroke-width="0.8"/></g></g>` + mano(c, -orX, orY + 2, 'g-aprieta') };
      case 'palido':
        return { boca: 'triste', cuerpo: 'g-balanceo', cara: tinte(g, '#ffffff', 0.45), ef: texto(r * 1.2, headY - r * 0.9, 'z', s * 1.5, '#90a4ae', 'g-sube') };
      case 'caida': // Se cae: el cuerpo se va hacia delante; polvo en el suelo y estrellas.
        return { boca: 'susto', cuerpo: 'g-caida', ef: `<path d="M ${n(-tw * 2.4)} 2 H ${n(tw * 2.4)}" stroke="#a1887f" stroke-width="3" stroke-linecap="round"/>` + nube(-tw * 1.3, -4, s * 0.9, 'g-puff', 0, '#d7ccc8') + nube(tw * 1.1, -4, s * 0.8, 'g-puff', 0.2, '#d7ccc8') + `<g transform="translate(0,${n(headY - r * 1.5)})"><g class="g-gira">${[0, 120, 240].map((a) => `<g transform="rotate(${a}) translate(${n(r * 0.9)},0)">${estrella(s * 0.6)}</g>`).join('')}</g></g>` };
      case 'choque': { // Se choca con una puerta: ¡pum!
        const px = r * 1.25;
        return { boca: 'mueca', cuerpo: 'g-choque', ef: `<rect x="${n(px)}" y="${n(headY - r * 1.8)}" width="${n(r * 0.5)}" height="${n(-headY + r * 1.8 + shY + torso)}" rx="3" fill="#bcaaa4" stroke="#8d6e63" stroke-width="2"/><circle cx="${n(px + r * 0.12)}" cy="${n(shY + torso * 0.4)}" r="3" fill="#6d4c41"/>` +
          `<g transform="translate(${n(r * 0.9)},${n(headY - r * 0.6)})"><g class="g-late">${estrella(s * 1.1)}</g></g>` + texto(-r * 1.2, headY - r * 1.1, '¡pum!', s * 1.6, '#e94f37', 'g-pop') };
      }
      case 'no_muevo': // No lo puede mover: señal de prohibido sobre la zona.
        return { boca: 'mueca', ef: rayos(z[0], z[1], s * 0.7) + `<g transform="translate(${n(z[0])},${n(z[1])})"><g class="g-late"><circle r="${n(s * 2)}" fill="none" stroke="#d64545" stroke-width="3"/><path d="M ${n(-s * 1.4)} ${n(-s * 1.4)} L ${n(s * 1.4)} ${n(s * 1.4)}" stroke="#d64545" stroke-width="3"/></g></g>` };
      case 'torcido': // Deformidad: línea quebrada sobre la zona.
        return { boca: 'susto', ef: `<g transform="translate(${n(z[0])},${n(z[1])})"><path d="M 0 ${n(-s * 2.2)} L ${n(s * 0.2)} ${n(-s * 0.3)} L ${n(s * 1.6)} ${n(s * 0.6)} L ${n(s * 1.2)} ${n(s * 2.2)}" stroke="#d64545" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" class="g-parpadea"/></g>` + texto(z[0] - s * 2.5, z[1] - s * 1.2, '!', s * 2.4, '#d64545', 'g-pop') };
      case 'abrazo': // Se abraza: brazos cruzados al pecho y corazones.
        return { boca: 'contento', cuerpo: 'g-respira', ef: mano(c, tw * 0.45, shY + torso * 0.12, '') + mano(c, -tw * 0.45, shY + torso * 0.12, '') + [[1.3, -0.9, 0], [-1.3, -0.6, 0.6]].map(([a, b, d]) => `<g transform="translate(${n(r * a)},${n(headY + r * b)})"><g class="g-flota" style="animation-delay:${d}s">${ICO.en('heart', 0, 0, s * 1.6, '#e36fa8')}</g></g>`).join('') };
      case 'cascos':
        return { boca: 'calma', acc: { cascos: true }, ef: `<g transform="translate(${n(r * 1.45)},${n(headY - r * 0.4)})"><g class="g-parpadea">${ICO.en('volume-x', 0, 0, s * 1.8, '#2C9697')}</g></g>` };
      case 'silencio':
        return { boca: 'tranquila', ef: mano(c, boca[0], boca[1] + 2, '') + texto(r * 1.6, headY - r * 0.9, 'shh', s * 1.7, '#2C9697', 'g-parpadea') };
      case 'musica':
        return { boca: 'contento', cuerpo: 'g-balanceo', acc: { cascos: true }, ef: texto(r * 1.3, headY - r * 0.7, '♪', s * 2.2, '#7e57c2', 'g-sube') + texto(-r * 1.3, headY - r * 0.5, '♫', s * 2, '#2C9697', 'g-sube g-tarde') };
      case 'tablet': {
        const tx = 0, ty = shY + torso * 0.42;
        return { boca: 'contento', ef: `<rect x="${n(tx - r * 0.8)}" y="${n(ty - r * 0.55)}" width="${n(r * 1.6)}" height="${n(r * 1.1)}" rx="5" fill="#37474f"/><rect x="${n(tx - r * 0.7)}" y="${n(ty - r * 0.45)}" width="${n(r * 1.4)}" height="${n(r * 0.9)}" rx="3" fill="#80deea"><animate attributeName="fill" values="#80deea;#ffe082;#a5d6a7;#80deea" dur="3s" repeatCount="indefinite"/></rect>` + mano(c, tx - r * 0.8, ty + 2, '') + mano(c, tx + r * 0.8, ty + 2, '') };
      }
      case 'tocar': { // Otra persona le aprieta con el dedo justo donde duele.
        const ox = z[0] + r * 1.9, oy = z[1] - r * 0.2;
        return { boca: 'mueca', ef: rayos(z[0], z[1], s * 0.7) + `<g><animateTransform attributeName="transform" type="translate" values="${n(r * 0.5)} 0;0 0;0 0;${n(r * 0.5)} 0" keyTimes="0;0.4;0.7;1" dur="1.4s" repeatCount="indefinite"/>` +
          `<path d="M ${n(ox + r * 2)} ${n(oy + r * 0.3)} L ${n(ox)} ${n(oy)}" stroke="#fff" stroke-width="${n(r * 0.55)}" stroke-linecap="round"/><path d="M ${n(ox + r * 2)} ${n(oy + r * 0.3)} L ${n(ox)} ${n(oy)}" stroke="#b0bec5" stroke-width="${n(r * 0.55)}" stroke-linecap="round" fill="none" opacity="0.25"/>` +
          `<circle cx="${n(ox - r * 0.15)}" cy="${n(oy)}" r="${n(r * 0.32)}" fill="#f1c9a5" stroke="#c99a72" stroke-width="1.5"/><path d="M ${n(ox - r * 0.3)} ${n(oy)} L ${n(z[0] + r * 0.12)} ${n(z[1])}" stroke="#f1c9a5" stroke-width="${n(r * 0.16)}" stroke-linecap="round"/></g>` };
      }
      case 'mueve': // Al moverse le duele: se balancea y salen arcos de movimiento.
        return { boca: 'mueca', cuerpo: 'g-balanceo', ef: rayos(z[0], z[1], s * 0.7) + [-1, 1].map((sx) => `<path d="M ${n(sx * r * 1.4)} ${n(headY - r * 0.4)} q ${n(sx * r * 0.5)} ${n(r * 0.8)} 0 ${n(r * 1.6)}" stroke="#90a4ae" stroke-width="3" fill="none" stroke-linecap="round" class="g-parpadea"/>`).join('') };
      case 'vater': case 'estrenido': { // Sentado en el váter (detrás); «estrenido»: aprieta, cara roja.
        const tx = 0, ty = hipY;
        const wc = `<g><rect x="${n(-tw * 1.9)}" y="${n(shY - r * 0.3)}" width="${n(tw * 3.8)}" height="${n(torso * 0.8)}" rx="${n(r * 0.25)}" fill="#eceff1" stroke="#b0bec5" stroke-width="2"/>` +
          `<path d="M ${n(-tw * 1.6)} ${n(ty - r * 0.2)} q ${n(tw * 0.2)} ${n(torso * 0.7)} ${n(tw * 0.9)} ${n(torso * 0.8)} h ${n(tw * 1.4)} q ${n(tw * 0.7)} ${n(-torso * 0.1)} ${n(tw * 0.9)} ${n(-torso * 0.8)} Z" fill="#fff" stroke="#b0bec5" stroke-width="2.5"/><ellipse cx="${n(tx)}" cy="${n(ty - r * 0.2)}" rx="${n(tw * 1.8)}" ry="${n(r * 0.38)}" fill="#fff" stroke="#90a4ae" stroke-width="2.5"/></g>`;
        if (id === 'vater') return { boca: 'tranquila', detras: wc, ef: '' };
        return { boca: 'mueca', cuerpo: 'g-tiembla', detras: wc, cara: tinte(g, '#ff5252', 0.28), ef: gotas(r * 1.05, headY - r * 0.3, s * 0.55, '#4fc3f7', 'g-cae', 2) + mano(c, -tw * 0.4, barriga[1], 'g-aprieta') + mano(c, tw * 0.4, barriga[1], 'g-aprieta') };
      }
      case 'lumbar': // Dolor de riñones: las dos manos atrás en la cintura y rayos a los lados.
        return { boca: 'mueca', ef: mano(c, -tw * 0.95, hipY - torso * 0.2, 'g-aprieta') + mano(c, tw * 0.95, hipY - torso * 0.2, 'g-aprieta') + rayos(-tw * 1.5, hipY - torso * 0.25, s * 0.6) + rayos(tw * 1.5, hipY - torso * 0.25, s * 0.6) };
      case 'nose':
      default:
        return { boca: 'tranquila', ef: texto(r * 1.3, headY - r * 0.7, '?', s * 3, '#2d9cdb', 'g-flota') + texto(-r * 1.3, headY - r * 0.4, '?', s * 2, '#9b51e0', 'g-flota g-tarde') };
    }
  }

  // SVG listo para una tarjeta. La cara siempre dibujada (aunque haya foto): el gesto se ve mejor.
  // Encuadre: de cintura para arriba salvo que el gesto esté en las piernas (entonces el cuerpo entero).
  const ABAJO = ['culete', 'muslo_d', 'muslo_i', 'corva_d', 'corva_i', 'gemelo_d', 'gemelo_i', 'talon_d', 'talon_i', 'pis', 'pierna_d', 'pierna_i', 'rodilla_d', 'rodilla_i', 'pie_d', 'pie_i', 'culete'];

  // ---------- Escenas: en vez de un icono pequeño, el sitio o el momento se dibuja alrededor ----------
  // Cada una devuelve { atras, delante, cuerpo? } en coordenadas del personaje. B = caja visible {x, y, w, h}.
  const ICO2F = { moon: 'noche', sunrise: 'manana', sunset: 'tarde', snowflake: 'frio', bed: 'cama', utensils: 'comer', car: 'coche', footprints: 'correr', volleyball: 'correr', 'flower-2': 'flores', cat: 'animal', sun: 'sol', users: 'gente', toilet: 'banio', stethoscope: 'medico', syringe: 'pinchazo', hospital: 'hospital', hourglass: 'espera', sofa: 'sofa', 'person-standing': 'andar', 'cup-soda': 'beber' };
  function fondo(f, B, g, s) {
    const { r, headY, shY, torso, tw } = g;
    const X = (k) => B.x + B.w * k, Y = (k) => B.y + B.h * k;
    const cielo = (col) => `<rect x="${n(B.x)}" y="${n(B.y)}" width="${n(B.w)}" height="${n(B.h)}" fill="${col}"/>`;
    const sol = (x, y, R, col = '#f7c948', cls = 'g-gira') => `<g transform="translate(${n(x)},${n(y)})"><g class="${cls}">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M 0 ${n(-R * 1.35)} v ${n(-R * 0.5)}" stroke="${col}" stroke-width="${n(R * 0.22)}" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g><circle r="${n(R)}" fill="${col}"/></g>`;
    const suelo = `<path d="M ${n(B.x)} 0 H ${n(B.x + B.w)}" stroke="#a1887f" stroke-width="3"/>`;
    switch (f) {
      case 'noche': { const R = s * 1.6, mx = X(0.13), my = Y(0.14);
        return { atras: cielo('#283593') + `<path d="M ${n(mx + R * 0.3)} ${n(my - R)} a ${n(R)} ${n(R)} 0 1 0 ${n(R * 0.7)} ${n(R * 1.6)} a ${n(R * 0.8)} ${n(R * 0.8)} 0 1 1 ${n(-R * 0.7)} ${n(-R * 1.6)} Z" fill="#ffe082"/>` + [[0.3, 0.1], [0.82, 0.14], [0.9, 0.42], [0.1, 0.5], [0.72, 0.3]].map(([a, b], i) => `<circle cx="${n(X(a))}" cy="${n(Y(b))}" r="${n(s * 0.25)}" fill="#fff" class="g-parpadea" style="animation-delay:${i * 0.3}s"/>`).join('') }; }
      case 'manana': return { atras: cielo('#fff3e0') + `<path d="M ${n(B.x)} ${n(Y(0.62))} H ${n(B.x + B.w)}" stroke="#ffcc80" stroke-width="2"/>` + `<g><animateTransform attributeName="transform" type="translate" values="0 ${n(s * 3)};0 0;0 0" dur="3s" repeatCount="indefinite"/>${sol(X(0.16), Y(0.32), s * 1.3, '#ffb300')}</g>` };
      case 'tarde': return { atras: cielo('#ffe0b2') + `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 ${n(s * 3)};0 ${n(s * 3)}" dur="3s" repeatCount="indefinite"/>${sol(X(0.16), Y(0.3), s * 1.3, '#fb8c00')}</g>` };
      case 'sol': return { atras: cielo('#fffde7') + sol(X(0.85), Y(0.18), s * 1.5) };
      case 'frio': return { atras: cielo('#e3f2fd'), delante: [[0.12, 0], [0.3, 0.7], [0.75, 0.3], [0.9, 1.1], [0.55, 1.5], [0.2, 1.9]].map(([a, d]) => `<g transform="translate(${n(X(a))},${n(Y(0.05))})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${n(s)} ${n(B.h * 0.9)}" dur="2.4s" begin="${d}s" repeatCount="indefinite"/>${ICO.en('snowflake', 0, 0, s * 1.6, '#64b5f6')}</g></g>`).join('') };
      case 'cama': return { atras: `<rect x="${n(-r * 1.9)}" y="${n(headY - r * 1.25)}" width="${n(r * 3.8)}" height="${n(B.y + B.h - headY + r * 1.25)}" rx="${n(r * 0.3)}" fill="#a1887f"/><ellipse cx="0" cy="${n(headY + r * 0.2)}" rx="${n(r * 1.5)}" ry="${n(r * 0.75)}" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`,
        delante: `<rect x="${n(-r * 2)}" y="${n(Math.min(shY + torso * 0.5, Y(0.8)))}" width="${n(r * 4)}" height="${n(B.y + B.h)}" rx="${n(r * 0.25)}" fill="#7986cb"/><path d="M ${n(-r * 2)} ${n(Math.min(shY + torso * 0.5, Y(0.8)) + r * 0.2)} H ${n(r * 2)}" stroke="#c5cae9" stroke-width="${n(r * 0.12)}"/>` };
      case 'comer': { const u = s * 1.1, y = Math.min(shY + torso * 0.72, Y(0.74)), py = y + u * 0.9;
        return { delante: `<rect x="${n(B.x)}" y="${n(y)}" width="${n(B.w)}" height="${n(B.y + B.h - y + 20)}" fill="#d7b48a"/><rect x="${n(B.x)}" y="${n(y)}" width="${n(B.w)}" height="${n(u * 0.35)}" fill="#b9895a"/>` +
          `<g transform="translate(0,${n(py)})"><ellipse cy="${n(u * 0.4)}" rx="${n(u * 2.4)}" ry="${n(u * 0.95)}" fill="#fff" stroke="#90a4ae" stroke-width="${n(u * 0.15)}"/><ellipse cx="${n(-u * 0.5)}" cy="${n(u * 0.2)}" rx="${n(u * 0.7)}" ry="${n(u * 0.4)}" fill="#ffb74d"/><circle cx="${n(u * 0.6)}" cy="${n(u * 0.25)}" r="${n(u * 0.25)}" fill="#7cb342"/>` +
          `<path d="M ${n(-u * 3.2)} ${n(-u * 1.8)} V ${n(u * 1.6)} M ${n(-u * 3.7)} ${n(-u * 1.8)} V ${n(-u * 0.8)} M ${n(-u * 2.7)} ${n(-u * 1.8)} V ${n(-u * 0.8)}" stroke="#546e7a" stroke-width="${n(u * 0.3)}" stroke-linecap="round"/><path d="M ${n(u * 3.2)} ${n(-u * 1.8)} V ${n(u * 1.6)}" stroke="#546e7a" stroke-width="${n(u * 0.42)}" stroke-linecap="round"/></g>` }; }
      case 'coche': return { atras: cielo('#eceff1') + `<rect x="${n(X(0.04))}" y="${n(Y(0.06))}" width="${n(B.w * 0.92)}" height="${n(B.h * 0.5)}" rx="${n(r * 0.4)}" fill="#b3e5fc" stroke="#546e7a" stroke-width="4"/>` +
          [0, 1, 2].map((i) => `<g><animateTransform attributeName="transform" type="translate" values="${n(B.w * 0.3)} 0;${n(-B.w * 0.5)} 0" dur="1.2s" begin="${i * 0.4}s" repeatCount="indefinite"/><circle cx="${n(X(0.5))}" cy="${n(Y(0.3))}" r="${n(s * 1.2)}" fill="#66bb6a"/><rect x="${n(X(0.5) - s * 0.2)}" y="${n(Y(0.3))}" width="${n(s * 0.4)}" height="${n(s * 2)}" fill="#795548"/></g>`).join('') +
          `<rect x="${n(-r * 1.5)}" y="${n(headY - r * 0.6)}" width="${n(r * 3)}" height="${n(B.y + B.h - headY + r)}" rx="${n(r * 0.5)}" fill="#455a64"/>`, cuerpo: 'g-tiembla' };
      case 'correr': return { atras: suelo + [0.1, 0.25, 0.4].map((k, i) => `<path d="M ${n(X(0.05))} ${n(Y(k + 0.25))} h ${n(B.w * 0.18)}" stroke="#90a4ae" stroke-width="3" stroke-linecap="round" class="g-parpadea" style="animation-delay:${i * 0.2}s"/>`).join(''), cuerpo: 'g-salta' };
      case 'andar': return { atras: suelo + [0, 1, 2].map((i) => `<ellipse cx="${n(X(0.15) + i * s * 2.5)}" cy="${n(-s * 0.4)}" rx="${n(s * 0.6)}" ry="${n(s * 0.3)}" fill="#bcaaa4" class="g-parpadea" style="animation-delay:${i * 0.3}s"/>`).join(''), cuerpo: 'g-balanceo' };
      case 'escaleras': { const k = r * 0.55; let d = `M ${n(X(0.62))} ${n(B.y + B.h)}`; for (let i = 0; i < 6; i++) d += ` v ${n(-k)} h ${n(k)}`;
        return { atras: `<path d="${d} V ${n(B.y + B.h)} Z" fill="#cfd8dc" stroke="#90a4ae" stroke-width="2"/>`, cuerpo: 'g-salta' }; }
      case 'sofa': return { atras: `<rect x="${n(-r * 2.1)}" y="${n(shY - r * 0.2)}" width="${n(r * 4.2)}" height="${n(torso * 1.4)}" rx="${n(r * 0.4)}" fill="#8d6e63"/>`, delante: `<rect x="${n(-r * 2.3)}" y="${n(shY + torso * 0.55)}" width="${n(r * 0.7)}" height="${n(torso)}" rx="${n(r * 0.25)}" fill="#6d4c41"/><rect x="${n(r * 1.6)}" y="${n(shY + torso * 0.55)}" width="${n(r * 0.7)}" height="${n(torso)}" rx="${n(r * 0.25)}" fill="#6d4c41"/>` };
      case 'flores': return { delante: [[0.1, 0.92], [0.88, 0.9], [0.2, 0.98], [0.78, 0.99]].map(([a, b]) => ICO.en('flower-2', X(a), Y(b) - s * 1.6, s * 2.6, '#e36fa8')).join('') + [[0.3, 0], [0.7, 0.6], [0.5, 1.2]].map(([a, d]) => `<circle cx="${n(X(a))}" cy="${n(Y(0.8))}" r="${n(s * 0.25)}" fill="#fbc02d"><animateTransform attributeName="transform" type="translate" values="0 0;${n(s)} ${n(-B.h * 0.5)}" dur="2.4s" begin="${d}s" repeatCount="indefinite"/></circle>`).join('') };
      case 'animal': return { delante: `<g transform="translate(${n(X(0.84))},${n(Y(0.8))})"><g class="g-flota">${ICO.en('cat', 0, 0, s * 4, '#6d4c41')}</g></g>` };
      case 'gente': return { atras: [[0.12, 0.9], [0.88, 0.85], [0.75, 1.1]].map(([a, k]) => `<g opacity="0.45"><circle cx="${n(X(a))}" cy="${n(headY + r * 0.4 * k)}" r="${n(r * 0.55 * k)}" fill="#90a4ae"/><rect x="${n(X(a) - r * 0.6 * k)}" y="${n(shY * 0.8)}" width="${n(r * 1.2 * k)}" height="${n(torso * 1.5)}" rx="${n(r * 0.4)}" fill="#90a4ae"/></g>`).join('') };
      case 'banio': return { atras: ICO.en('toilet', X(0.86), Y(0.72), s * 5, '#90a4ae') };
      case 'hospital': return { atras: cielo('#e0f2f1') + `<g transform="translate(${n(X(0.85))},${n(Y(0.4))})"><rect x="${n(-s * 2.5)}" y="${n(-s * 3)}" width="${n(s * 5)}" height="${n(s * 7)}" fill="#fff" stroke="#80cbc4" stroke-width="2"/><path d="M 0 ${n(-s * 2.2)} v ${n(s * 2.4)} M ${n(-s * 1.2)} ${n(-s)} h ${n(s * 2.4)}" stroke="#e53935" stroke-width="${n(s * 0.6)}"/></g>` };
      case 'medico': { const x = X(0.86), y0 = headY + r * 0.3;
        return { atras: `<g><circle cx="${n(x)}" cy="${n(y0)}" r="${n(r * 0.55)}" fill="#f1c9a5"/><rect x="${n(x - r * 0.75)}" y="${n(y0 + r * 0.6)}" width="${n(r * 1.5)}" height="${n(torso * 1.6)}" rx="${n(r * 0.4)}" fill="#fff" stroke="#b0bec5" stroke-width="2"/><path d="M ${n(x - r * 0.3)} ${n(y0 + r * 0.7)} q 0 ${n(r)} ${n(r * 0.3)} ${n(r * 1.1)} q ${n(r * 0.3)} ${n(-r * 0.1)} ${n(r * 0.3)} ${n(-r * 1.1)}" stroke="#455a64" stroke-width="2" fill="none"/><circle cx="${n(x)}" cy="${n(y0 + r * 1.85)}" r="${n(r * 0.12)}" fill="#455a64"/></g>` }; }
      case 'pinchazo': return { delante: `<g transform="translate(${n(X(0.82))},${n(shY + torso * 0.3)}) rotate(-35)"><g><animateTransform attributeName="transform" type="translate" values="0 0;${n(-s * 1.2)} 0;0 0" dur="1.4s" repeatCount="indefinite"/><rect x="0" y="${n(-s * 0.6)}" width="${n(s * 4)}" height="${n(s * 1.2)}" rx="2" fill="#e3f2fd" stroke="#64b5f6" stroke-width="1.5"/><path d="M 0 0 h ${n(-s * 2)}" stroke="#78909c" stroke-width="1.5"/><rect x="${n(s * 4)}" y="${n(-s * 0.3)}" width="${n(s * 1.3)}" height="${n(s * 0.6)}" fill="#90a4ae"/></g></g>` };
      case 'espera': return { atras: `<g transform="translate(${n(X(0.84))},${n(Y(0.2))})"><circle r="${n(s * 1.6)}" fill="#fff" stroke="#2C9697" stroke-width="2.5"/><path d="M 0 0 V ${n(-s * 1.1)}" stroke="#18324a" stroke-width="2" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" repeatCount="indefinite"/></path></g>` };
      default: return null;
    }
  }

  // ---------- Viñeta de perfil (corte de cabeza y cuello) que explica lo que pasa al tragar ----------
  // Mira a la derecha: detrás (izquierda) el esófago, delante (derecha) la tráquea con anillos.
  let PID = 0;
  function perfil(cx, cy, R, modo, piel) {
    const P = (x, y) => `${n(cx + x * R)} ${n(cy + y * R)}`, id = 'pf' + (++PID);
    const os2 = AV.osc(piel, 0.72);
    const cabeza = `M ${P(-0.38, 1.2)} L ${P(-0.38, 0.38)} C ${P(-0.85, 0.25)} ${P(-0.85, -0.82)} ${P(0, -0.84)} C ${P(0.42, -0.84)} ${P(0.55, -0.5)} ${P(0.56, -0.24)} L ${P(0.76, -0.02)} L ${P(0.54, 0.05)} C ${P(0.6, 0.1)} ${P(0.6, 0.15)} ${P(0.54, 0.17)} C ${P(0.6, 0.2)} ${P(0.6, 0.27)} ${P(0.52, 0.29)} C ${P(0.52, 0.45)} ${P(0.4, 0.5)} ${P(0.22, 0.5)} L ${P(0.22, 1.2)} Z`;
    const esof = `M ${P(0.02, -0.04)} C ${P(-0.06, 0.1)} ${P(-0.06, 0.35)} ${P(-0.1, 0.5)} L ${P(-0.16, 1.15)}`;
    const traq = `M ${P(0.1, 0.48)} L ${P(0.12, 1.15)}`;
    const base = `<defs><clipPath id="${id}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}"/></clipPath></defs>` +
      `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 1.04)}" fill="#fff" stroke="#2C9697" stroke-width="3"/><g clip-path="url(#${id})">` +
      `<path d="${cabeza}" fill="${piel}" stroke="${os2}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M ${P(0.55, 0.0)} C ${P(0.35, -0.08)} ${P(0.15, -0.1)} ${P(0.02, -0.04)}" stroke="#f8bbd0" stroke-width="${n(R * 0.1)}" fill="none" stroke-linecap="round"/>` + // nariz por dentro
      `<path d="M ${P(0.52, 0.22)} C ${P(0.35, 0.3)} ${P(0.12, 0.3)} ${P(0.0, 0.2)}" stroke="#e57373" stroke-width="${n(R * 0.16)}" fill="none" stroke-linecap="round"/>` + // boca
      `<path d="${esof}" stroke="#ef9a9a" stroke-width="${n(R * 0.17)}" fill="none" stroke-linecap="round"/>` +
      `<path d="M ${P(0.0, 0.25)} Q ${P(0.08, 0.38)} ${P(0.1, 0.48)} L ${P(0.12, 1.15)}" stroke="#90caf9" stroke-width="${n(R * 0.15)}" fill="none"/>` +
      [0.6, 0.72, 0.84, 0.96, 1.08].map((y) => `<path d="M ${P(0.04, y)} h ${n(R * 0.15)}" stroke="#5c9fd6" stroke-width="1.5"/>`).join('') +
      `<circle cx="${n(cx + 0.18 * R)}" cy="${n(cy - 0.42 * R)}" r="${n(R * 0.05)}" fill="#333"/>`;
    const bolo = (col, ruta, dur, extra = '', r2 = 0.11) => `<circle r="${n(R * r2)}" fill="${col}" stroke="${AV.osc(col, 0.7)}" stroke-width="1.2"><animateMotion path="${ruta}" dur="${dur}s" repeatCount="indefinite" ${extra}/></circle>`;
    const traga = `M ${P(0.42, 0.24)} C ${P(0.2, 0.3)} ${P(0.05, 0.28)} ${P(-0.02, 0.32)} C ${P(-0.06, 0.4)} ${P(-0.08, 0.45)} ${P(-0.1, 0.5)} L ${P(-0.16, 1.15)}`;
    const rayo = (x, y, kt, v, dur) => `<g opacity="0"><animate attributeName="opacity" keyTimes="${kt}" values="${v}" dur="${dur}s" repeatCount="indefinite"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M ${P(x, y)} m 0 ${n(-R * 0.16)} v ${n(-R * 0.12)}" stroke="#e53935" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a} ${P(x, y).replace(' ', ' ')})"/>`).join('')}</g>`;
    let ani = '';
    switch (modo) {
      case 'duele': ani = bolo('#ffb74d', traga, 2.2) + rayo(-0.08, 0.45, '0;0.3;0.38;0.55;1', '0;0;1;0;0', 2.2); break;
      case 'atasca': ani = bolo('#ffb74d', traga, 2.6, 'keyPoints="0;0.55;0.55" keyTimes="0;0.4;1" calcMode="linear"', 0.14) +
        `<text x="${n(cx + 0.4 * R)}" y="${n(cy + 0.85 * R)}" text-anchor="middle" font-size="${n(R * 0.42)}" font-weight="900" fill="#e53935" font-family="system-ui">!<animate attributeName="opacity" keyTimes="0;0.4;0.5;1" values="0;0;1;1" dur="2.6s" repeatCount="indefinite"/></text>`; break;
      case 'ardor': ani = [0, 0.5, 1].map((d) => `<path d="M 0 0 q ${n(-R * 0.08)} ${n(-R * 0.1)} 0 ${n(-R * 0.22)} q ${n(R * 0.08)} ${n(R * 0.12)} 0 ${n(R * 0.22)}Z" fill="#ff7043"><animateMotion path="M ${P(-0.16, 1.15)} L ${P(-0.1, 0.5)} C ${P(-0.08, 0.42)} ${P(-0.04, 0.35)} ${P(0, 0.3)}" dur="1.5s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.5s" begin="${d}s" repeatCount="indefinite"/></path>`).join('') +
        `<path d="M ${P(-0.13, 0.6)} L ${P(-0.16, 1.15)}" stroke="#ff7043" stroke-width="${n(R * 0.17)}" stroke-linecap="round" opacity="0.5"><animate attributeName="opacity" values="0.2;0.7;0.2" dur="1s" repeatCount="indefinite"/></path>`; break;
      case 'sube': ani = bolo('#e0c07a', `M ${P(-0.16, 1.15)} L ${P(-0.1, 0.5)} C ${P(-0.08, 0.45)} ${P(-0.06, 0.4)} ${P(-0.02, 0.32)} C ${P(0.05, 0.28)} ${P(0.2, 0.3)} ${P(0.45, 0.24)}`, 2.2) +
        `<path d="M ${P(-0.42, 0.95)} v ${n(-R * 0.35)} m ${n(-R * 0.1)} ${n(R * 0.12)} l ${n(R * 0.1)} ${n(-R * 0.12)} l ${n(R * 0.1)} ${n(R * 0.12)}" stroke="#e53935" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; break;
      case 'aspira': ani = bolo('#4fc3f7', `M ${P(0.42, 0.24)} C ${P(0.2, 0.3)} ${P(0.05, 0.3)} ${P(0.05, 0.36)} Q ${P(0.09, 0.42)} ${P(0.1, 0.5)} L ${P(0.12, 0.85)}`, 2) +
        `<g opacity="0"><animate attributeName="opacity" keyTimes="0;0.7;0.8;1" values="0;0;1;0" dur="2s" repeatCount="indefinite"/><text x="${n(cx + 0.55 * R)}" y="${n(cy + 0.75 * R)}" text-anchor="middle" font-size="${n(R * 0.3)}" font-weight="900" fill="#e53935" font-family="system-ui">¡cof!</text><path d="M ${P(0.12, 0.85)} l ${n(R * 0.15)} ${n(-R * 0.1)}" stroke="#e53935" stroke-width="2.5"/></g>`; break;
      case 'trago': ani = bolo('#9ccc65', `M ${P(0.12, 1.1)} L ${P(0.1, 0.5)} Q ${P(0.08, 0.38)} ${P(0.0, 0.3)} C ${P(-0.06, 0.4)} ${P(-0.08, 0.45)} ${P(-0.1, 0.5)} L ${P(-0.16, 1.15)}`, 2.8); break;
    }
    return base + ani + '</g>';
  }
  // Bocadillo de pensamiento junto a la cabeza con un icono grande (lo que no tiene escena propia).
  const bocadillo = (g, s, ico, col) => { const x = g.r * 1.55, y = g.headY - g.r * 0.95, R = g.r * 0.62;
    return `<circle cx="${n(g.r * 0.85)}" cy="${n(g.headY - g.r * 0.25)}" r="${n(R * 0.12)}" fill="#fff" stroke="#cfd8dc" stroke-width="1.5"/><circle cx="${n(g.r * 1.05)}" cy="${n(g.headY - g.r * 0.5)}" r="${n(R * 0.2)}" fill="#fff" stroke="#cfd8dc" stroke-width="1.5"/>` +
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R)}" fill="#fff" stroke="${col}" stroke-width="2.5"/>${ICO.en(ico, x, y, R * 1.25, col)}`; };
  const CERCA = ['nariz', 'nariz_lado', 'mocos', 'moco_lado', 'goteo', 'sangra_nariz', 'estornudo', 'pica_nariz', 'lagrimeo', 'no_huele', 'ojos', 'legañas', 'veo_mal', 'luz', 'oidos', 'oido_sale', 'hinchado', 'negro', 'garganta', 'bebe', 'ronca', 'palido', 'fiebre', 'tiritona', 'suda', 'mareo', 'tos'];
  // ins: insignia { i: icono o '#texto', c: color } en la esquina; cls: clase del <svg>.
  function svg(id, c, zona, W = 200, H = 230, ins = null, cls = 'gesto-svg') {
    ARMS = {};
    const re = receta(id, c, zona);
    const brazos = ARMS;
    const g = AV.geometria(c, {});
    const z = zona || PORDEF[id];
    const entero = ABAJO.includes(z) || id === 'pis' || id === 'caida';
    const top = g.headY - g.r * (W / H > 1.2 && /^comer/.test(id) ? 1.6 : 2.1);
    const mini = W / H > 1.2;
    const cerca = mini && CERCA.includes(id) && !entero;
    const mesa = mini && /^comer/.test(id);
    const bottom = entero ? 6 : cerca ? g.shY + g.torso * 0.55 : mesa ? g.shY + g.torso * 1.5 : g.hipY + g.leg * 0.3;
    const pmod = ins && ins.i && ins.i[0] === '%' ? ins.i.slice(1) : null;
    const h = bottom - top, w = Math.max(h * W / H, g.r * (pmod ? 5.8 : 4.6));
    const vx = pmod ? -g.r * 2.0 : -w / 2;
    const atras = !!(window.SINTZB && window.SINTZB(c).some((x) => x.id === z));
    const pc = { ...c, foto: null, acc: { ...(c.acc || {}), ...(re.acc || {}) } };
    let badge = '', fa = '', fd = '', fc = '';
    const B = { x: vx, y: top, w, h };
    const fnom = ins && ins.i ? (ins.i[0] === '@' ? ins.i.slice(1) : ICO2F[ins.i]) : null;
    const F = fnom && fondo(fnom, B, g, g.r * 0.32);
    if (pmod) { const R = Math.max(g.r * 0.9, Math.min(h * 0.44, (vx + w - g.r * 1.35) / 2.2)); fd = perfil(vx + w - R * 1.12, top + h * 0.5, R, pmod, AV.PIEL[c.piel] || AV.PIEL[2]); }
    else if (F) { fa = F.atras || ''; fd = F.delante || ''; fc = F.cuerpo || ''; }
    else if (ins && ins.i && ins.i[0] === '$') { const t = ins.i.slice(1), fs = Math.min(g.r * 0.55, B.w * 0.9 / (t.length * 0.58 + 1)), bw = Math.max(t.length * fs * 0.58, g.r) + fs, x = Math.min(g.r * 1.5, B.x + B.w - bw / 2 - 3), y = Math.max(g.headY - g.r * 1.05, B.y + fs * 1.2);
      fd = `<g class="g-flota"><rect x="${n(x - bw / 2)}" y="${n(y - fs)}" width="${n(bw)}" height="${n(fs * 1.7)}" rx="${n(fs * 0.6)}" fill="#fff" stroke="#2C9697" stroke-width="2"/><path d="M ${n(x - bw * 0.3)} ${n(y + fs * 0.7)} l ${n(-g.r * 0.25)} ${n(g.r * 0.3)} l ${n(g.r * 0.35)} ${n(-g.r * 0.3)}" fill="#fff" stroke="#2C9697" stroke-width="2" stroke-linejoin="round"/><text x="${n(x)}" y="${n(y + fs * 0.25)}" text-anchor="middle" font-size="${n(fs)}" font-weight="900" fill="#18324a" font-family="system-ui">${t}</text></g>`; }
    else if (ins && ins.i && ins.i[0] !== '#') fd = bocadillo(g, g.r * 0.32, ins.i, ins.c || '#2C9697');
    else if (ins && ins.i) {
      const R = h * 0.16, bx = w / 2 - R * 1.25, by = bottom - R * 1.25, col = ins.c || '#2C9697';
      badge = `<g transform="translate(${n(bx)},${n(by)})"><circle r="${n(R)}" fill="#fff" stroke="${col}" stroke-width="${n(R * 0.12)}"/>` +
        (ins.i[0] === '#' ? `<text y="${n(R * 0.36)}" text-anchor="middle" font-size="${n(R * (ins.i.length > 3 ? 0.8 : 1.05))}" font-weight="900" fill="${col}" font-family="system-ui">${ins.i.slice(1)}</text>` : ICO.en(ins.i, 0, 0, R * 1.2, col)) + '</g>';
    }
    return `<svg viewBox="${n(vx)} ${n(top)} ${n(w)} ${n(h)}" xmlns="http://www.w3.org/2000/svg" class="${cls}"><desc>Animación de SAAC Med · diseño de Santiago Díaz Fandiño (© 2026)</desc>` +
      fa + (entero ? `<ellipse cx="0" cy="0" rx="${n(w * 0.22)}" ry="4" fill="rgba(0,0,0,0.08)"/>` : '') +
      `<g class="${fc || re.cuerpo || ''}">${re.detras || ''}${AV.dibujar(pc, { boca: re.boca, espalda: atras, sinAyudas: true, alcanza: brazos, capa: re.capa || '', sobreCara: re.cara || '' })}${re.ef}</g>${fd}${badge}</svg>`;
  }

  window.GESTOS = { svg, PORDEF };
})();
