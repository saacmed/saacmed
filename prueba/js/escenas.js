// Animaciones y dibujos de SAAC Med. Diseño y autoría: Santiago Díaz Fandiño (© 2026).
// SAAC Med · escenas (800x500, suelo en y=440) y plantillas de anticipación.
(function () {
  const S = 440;
  const per = (c, x, k, o = {}, espejo = false) => `<g class="pj" transform="translate(${x},${S}) scale(${espejo ? -k : k},${k})">${AV.dibujar(c, o)}</g>`;
  const pt = (c, o, x, k, clave, espejo = false) => { const p = AV.puntos(c, o)[clave]; return [x + (espejo ? -1 : 1) * p[0] * k, S + p[1] * k]; };
  const nom = (c, def) => (c && c.nombre) || def;
  const quien = (ctx) => nom(ctx.prota, 'Yo');
  const acs = (ctx) => ctx.acomps || (ctx.acomp ? [ctx.acomp] : []);
  const lista = (n) => n.length < 2 ? (n[0] || '') : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1];
  const nombresAcomp = (ctx) => lista(acs(ctx).map((a) => nom(a, 'mamá')));
  const conAcomp = (ctx, verbo1, verbo2) => acs(ctx).length ? `${lista([quien(ctx), ...acs(ctx).map((a) => nom(a, 'mamá'))])} ${verbo2}` : `${quien(ctx)} ${verbo1}`;
  // Varios acompañantes: cada uno en su sitio (xs); con más de dos, un poco más pequeños.
  const MAXA = 4;
  const grupo = (ctx, xs, k, o = {}, extra = () => '') => acs(ctx).slice(0, Math.min(MAXA, xs.length)).map((a, i) => {
    const kk = acs(ctx).length > 2 ? k * 0.88 : k;
    return extra(a, xs[i], kk) + per(a, xs[i], kk, o);
  }).join('');
  // ---------- Con foto real de fondo ----------
  const fondoFoto = (src) => `<rect width="800" height="500" fill="#222"/><g class="a-kb"><image href="${src}" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/></g>` +
    `<rect y="400" width="800" height="100" fill="rgba(0,0,0,0.18)"/>`;
  const sombra = (x, k) => `<ellipse cx="${x}" cy="${S + 2}" rx="${46 * k}" ry="${9 * k}" fill="rgba(0,0,0,0.35)"/>`;
  // La familia de pie, en fila: el protagonista en x y los acompañantes alrededor.
  function familia(ctx, x, k, o = {}, oProta = {}) {
    const a = acs(ctx).slice(0, MAXA);
    const kk = a.length > 2 ? k * 0.88 : k;
    const paso = 92 * kk;
    let xs = [x - paso, x + paso, x - 2 * paso, x + 2 * paso].slice(0, a.length);
    const todos = [x, ...xs], mn = Math.min(...todos), mx = Math.max(...todos);
    const d = mn < 70 ? 70 - mn : mx > 730 ? 730 - mx : 0;
    x += d; xs = xs.map((v) => v + d);
    let s = '';
    a.forEach((p, i) => { s += sombra(xs[i], kk) + per(p, xs[i], kk, { boca: 'sonrisa', ...o }); });
    return s + sombra(x, k) + per(ctx.prota, x, k * 1.05, { boca: 'sonrisa', ...oProta });
  }
  const ocupantes = (ctx) => { const a = acs(ctx); return [a[0] || null, ctx.prota, ...a.slice(1)]; };

  const pared = (c1 = '#e8f4f0', c2 = '#d7c4a8') => `<rect width="800" height="${S}" fill="${c1}"/><rect y="${S}" width="800" height="60" fill="${c2}"/><rect y="${S - 8}" width="800" height="10" fill="${AV.osc(c1, 0.82)}"/>`;
  const ventana = (x, y, w = 140, h = 110) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#bfe8ff" stroke="#fff" stroke-width="8"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#fff" stroke-width="6"/><circle cx="${x + w * 0.75}" cy="${y + h * 0.3}" r="12" fill="#ffd93b"/>`;
  const reloj = (x, y) => `<circle cx="${x}" cy="${y}" r="26" fill="#fff" stroke="#546e7a" stroke-width="5"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y - 16}" stroke="#333" stroke-width="3"/><line class="a-aguja" style="transform-origin:${x}px ${y}px" x1="${x}" y1="${y}" x2="${x + 12}" y2="${y}" stroke="#e94f37" stroke-width="3"/>`;
  const planta = (x) => `<rect x="${x - 18}" y="${S - 40}" width="36" height="40" rx="5" fill="#c0703f"/><g fill="#43a047"><ellipse cx="${x - 14}" cy="${S - 62}" rx="10" ry="26" transform="rotate(-25 ${x - 14} ${S - 62})"/><ellipse cx="${x + 14}" cy="${S - 62}" rx="10" ry="26" transform="rotate(25 ${x + 14} ${S - 62})"/><ellipse cx="${x}" cy="${S - 72}" rx="10" ry="30"/></g>`;
  const asientoY = (c, k) => S + AV.geometria(c, { pose: 'sentado' }).hipY * k;
  const silla = (x, y, col = '#2d9cdb', w = 90) => `<rect x="${x - w / 2 + 6}" y="${y - 95}" width="${w - 12}" height="90" rx="12" fill="${AV.osc(col, 0.85)}"/><rect x="${x - w / 2}" y="${y - 6}" width="${w}" height="16" rx="6" fill="${col}"/><rect x="${x - w / 2 + 8}" y="${y + 8}" width="7" height="${S - y - 8}" fill="#78909c"/><rect x="${x + w / 2 - 15}" y="${y + 8}" width="7" height="${S - y - 8}" fill="#78909c"/>`;
  const taburete = (x, y) => `<rect x="${x - 34}" y="${y - 4}" width="68" height="14" rx="7" fill="#37474f"/><rect x="${x - 4}" y="${y + 8}" width="8" height="${S - y - 18}" fill="#90a4ae"/><rect x="${x - 30}" y="${S - 10}" width="60" height="6" rx="3" fill="#90a4ae"/>`;
  const camilla = (x, y, w = 230) => `<rect x="${x - w / 2}" y="${y - 6}" width="${w}" height="20" rx="8" fill="#80cbc4"/><rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="8" rx="4" fill="#f5f5f5"/><rect x="${x - w / 2 + 14}" y="${y + 12}" width="8" height="${S - y - 12}" fill="#90a4ae"/><rect x="${x + w / 2 - 22}" y="${y + 12}" width="8" height="${S - y - 12}" fill="#90a4ae"/>`;
  // Formas dibujadas (sin emojis)
  const estrellaD = (x, y, r, col = '#f7c948') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="${col}" stroke="#e0a800" stroke-width="1.5" stroke-linejoin="round"/>`; };
  const corazonD = (x, y, r, col = '#e94f6b') => `<path d="M ${x} ${y + r * 0.9} C ${x - r * 1.6} ${y - r * 0.2} ${x - r * 0.7} ${y - r * 1.3} ${x} ${y - r * 0.45} C ${x + r * 0.7} ${y - r * 1.3} ${x + r * 1.6} ${y - r * 0.2} ${x} ${y + r * 0.9} Z" fill="${col}"/>`;
  const corazones = (x, y) => `<g class="a-late" style="transform-origin:${x}px ${y}px">${corazonD(x + 6, y - 36, 12)}</g><g class="a-ondas"><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="#e94f37" stroke-width="3" opacity="0.6"/></g>`;
  const brillo = (x, y, r = 16) => `<circle class="a-luz" cx="${x}" cy="${y}" r="${r}" fill="#fff59d" opacity="0.7"/>`;
  const estrellas = () => [[120, 90], [690, 80], [600, 180], [200, 200], [400, 60]].map(([x, y], i) => `<g class="a-chispa" style="animation-delay:${i * 0.3}s">${estrellaD(x + 16, y - 12, 16)}</g>`).join('');

  // ---------- Animación SMIL (va dentro del SVG; arranca al pintar la escena) ----------
  const mueve = (vals, kt, dur, tipo = 'translate') => `<animateTransform attributeName="transform" type="${tipo}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>`;
  const opac = (vals, kt, dur) => `<animate attributeName="opacity" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite" calcMode="discrete"/>`;
  const entra = (dx = 110) => `<animateTransform attributeName="transform" type="translate" values="${dx} 0;0 0" keyTimes="0;1" dur="1.3s" fill="freeze" calcMode="spline" keySplines="0.25 0.1 0.25 1"/>`;
  const rot = (x, y) => `<text x="${x}" y="${y}"`;

  // Escena de exploración: el paciente sentado (o en la camilla) y el sanitario, en un taburete, que entra
  // y llega con su propio brazo (cinemática inversa) al sitio que explora.
  function exploracion(ctx, op) {
    const san = op.sanitario === 'enf' ? ctx.enf : ctx.med;
    const kp = 1.3, ks = 1.15, px = 300;
    const oP = { pose: 'sentado', boca: op.boca || 'tranquila', brazo: op.brazoP || 'normal', ...(op.oP || {}) };
    const o = pt(ctx.prota, oP, px, kp, op.objetivo);
    const gS = AV.geometria(san, { pose: 'sentado' });
    const hombro = (gS.tw + gS.aw / 2 - 3) * ks;
    const agarre = op.agarre || [24, 4];
    const destino = [o[0] + agarre[0], o[1] + agarre[1]];
    const sx = Math.max(destino[0] + hombro + 30, Math.min(720, destino[0] + hombro + gS.armL * ks * 0.75));
    const lt = [(destino[0] - sx) / -ks, (destino[1] - S) / ks];
    const al = AV.alcance(san, 1, lt, { pose: 'sentado' });
    const m = [sx - al.T[0] * ks, S + al.T[1] * ks];
    let s = pared(op.pared || '#e3f2fd', '#cfd8dc') + (op.fondo || '');
    if (op.asiento) s += op.asiento(ctx);
    else if (op.camilla) s += camilla(px, asientoY(ctx.prota, kp));
    else s += silla(px, asientoY(ctx.prota, kp), '#4fc3f7', 100);
    if (op.acomp !== false) s += grupo(ctx, acs(ctx).length > 1 ? [165, 85, 20, 225] : [110], 1.15, { boca: 'sonrisa' });
    s += op.envuelve ? op.envuelve(per(ctx.prota, px, kp, oP), o, ctx) : per(ctx.prota, px, kp, oP);
    s += op.paciente ? op.paciente(o, ctx) : '';
    const oS = { pose: 'sentado', boca: 'sonrisa', alcanza: { der: { to: lt, anim: op.animMano } } };
    s += `<g>${taburete(sx, asientoY(san, ks))}${per(san, sx, ks, oS, true)}${op.instrumento(o, m, ctx)}${entra()}</g>`;
    return s + (op.encima ? op.encima(o, m, ctx) : '');
  }
  const gotitas = () => [0, 1, 2].map((i) => `<circle cx="${i * 7 - 7}" cy="0" r="3" fill="#4fc3f7" opacity="0"><animate attributeName="cy" values="0;22" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/></circle>`).join('');
  const tubo = (a, b, col = '#37474f', w = 5) => `<path d="M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + 40} ${b[0]} ${b[1]}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  // Linterna de exploración en la mano (m) apuntando a un punto (o): cuerpo, punta encendida, haz que se abre hasta o y brillo.
  let nLuz = 0;
  function linterna(m, o, op = {}) {
    const dx = o[0] - m[0], dy = o[1] - m[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
    const ang = Math.atan2(dy, dx) * 180 / Math.PI, larg = op.largo || 34, sep = op.sep || 0;
    const bx = m[0] + px * sep, by = m[1] + py * sep; // base (en la mano)
    const tx = bx + ux * larg, ty = by + uy * larg; // punta encendida
    const ex = o[0], ey = o[1], a0 = 4, a1 = op.ancho || 13;
    const id = 'luz' + (++nLuz);
    const haz = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${ex}" y2="${ey}"><stop offset="0" stop-color="#fff8c4" stop-opacity="0.85"/><stop offset="1" stop-color="#fff59d" stop-opacity="0.25"/></linearGradient></defs>` +
      `<path d="M ${(tx + px * a0).toFixed(1)} ${(ty + py * a0).toFixed(1)} L ${(ex + px * a1).toFixed(1)} ${(ey + py * a1).toFixed(1)} Q ${(ex + ux * 6).toFixed(1)} ${(ey + uy * 6).toFixed(1)} ${(ex - px * a1).toFixed(1)} ${(ey - py * a1).toFixed(1)} L ${(tx - px * a0).toFixed(1)} ${(ty - py * a0).toFixed(1)} Z" fill="url(#${id})"><animate attributeName="opacity" values="0.55;1;0.55" dur="1.6s" repeatCount="indefinite"/></path>` +
      `<ellipse cx="${ex}" cy="${ey}" rx="${a1 * 0.8}" ry="${a1 * 0.55}" fill="#fffde7" opacity="0.5"><animate attributeName="opacity" values="0.25;0.6;0.25" dur="1.6s" repeatCount="indefinite"/></ellipse>`;
    const cuerpo = `<g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-6" y="-5" width="${larg + 2}" height="10" rx="4" fill="#455a64"/><rect x="${larg - 6}" y="-6" width="8" height="12" rx="2" fill="#90a4ae"/><circle cx="${larg + 2}" cy="0" r="4" fill="#fff59d"/><rect x="2" y="-5" width="6" height="10" fill="#37474f"/></g>`;
    return { haz, cuerpo };
  }

  const E = {
    casa_salir: {
      foto: () => 'casa', conFoto: (c) => familia(c, 560, 1.15, {}, { brazo: 'saluda' }),
      t: 'Salimos de casa', i: '🏠',
      txt: (c) => conAcomp(c, 'sale de casa.', 'salen de casa.'),
      d: (c) => HOSP.cielo('cc1') + HOSP.sol(700, 70) + HOSP.nube(200, 80) +
        `<rect x="90" y="200" width="380" height="230" fill="#fff3e0" stroke="#e0c9a6" stroke-width="3"/><path d="M 70 205 L 280 80 L 490 205 Z" fill="#d84315"/>` +
        `<rect x="250" y="300" width="70" height="130" fill="#5d4037"/><rect x="250" y="300" width="40" height="130" fill="#8d6e63" transform="skewY(-8)" style="transform-origin:250px 300px"/><circle cx="282" cy="370" r="4" fill="#ffd54f"/>` +
        `<rect x="130" y="260" width="80" height="70" fill="#bfe8ff" stroke="#fff" stroke-width="6"/><rect x="360" y="260" width="80" height="70" fill="#bfe8ff" stroke="#fff" stroke-width="6"/>` +
        HOSP.suelo('#a5d6a7') + `<rect x="250" y="430" width="70" height="70" fill="#d7ccc8"/>` +
        grupo(c, [660, 745, 470, 395], 1.15, { boca: 'sonrisa' }) + `<g class="a-bota">${per(c.prota, 560, 1.25, { boca: 'sonrisa', brazo: 'saluda' })}</g>`,
    },
    coche_ida: {
      foto: () => 'coche', conFoto: (c) => `<g class="a-bota">${familia(c, 640, 0.95, {}, { brazo: 'saluda' })}</g>`,
      t: 'En el coche', i: '🚗',
      txt: (c) => { const f = COCHE.FRASE[c.coche.tipo]; return f ? f[1].replace('{0}', c.hosp.nombre) : `Vamos en el coche al ${c.hosp.nombre}.`; },
      d: (c) => carretera(c, false),
    },
    llegada: {
      foto: (c) => c.hosp.id + '_entrada', conFoto: (c) => `<g class="a-camina">${familia(c, 420, 1.0)}</g>`,
      t: 'Llegamos al hospital', i: '🏥',
      txt: (c) => `Llegamos al ${c.hosp.nombre}.`,
      d: (c) => {
        const t = COCHE.TIPOS[c.coche.tipo] || COCHE.TIPOS.turismo;
        const x = Math.max(160, c.hosp.puertaX - 150);
        return c.hosp.dibujar() + `<g transform="translate(-40,${S + 40}) scale(${(0.62 * Math.min(1, 340 / t.ancho)).toFixed(3)})">${COCHE.dibujar(c.coche.tipo, c.coche.color, [])}</g>` +
          `<g class="a-camina">` + grupo(c, [x - 50, x + 95, x + 160, x - 115], 0.95) + per(c.prota, x + 20, 1.0, { boca: 'sonrisa' }) + `</g>`;
      },
    },
    espera: {
      foto: (c) => c.hosp.id + '_espera', conFoto: (c) => familia(c, 400, 1.05, {}, { boca: 'tranquila' }) + `<rect x="610" y="30" width="160" height="80" rx="8" fill="#263238" opacity="0.9"/><text class="a-parpadea" x="690" y="86" text-anchor="middle" font-size="42" font-weight="800" fill="#7CFC9A" font-family="system-ui">A 23</text>`,
      t: 'Sala de espera', i: '🪑',
      txt: () => 'Esperamos en la sala de espera. Hay que esperar un ratito.',
      d: (c) => {
        let s = pared('#e8f4f0', '#cfd8dc') + reloj(130, 110) + planta(740) +
          `<rect x="520" y="60" width="180" height="90" rx="8" fill="#263238"/><text class="a-parpadea" x="610" y="122" text-anchor="middle" font-size="46" font-weight="800" fill="#7CFC9A" font-family="system-ui">A 23</text>`;
        const kp = 1.25, ka = 1.1;
        for (const x of [180, 290, 400, 510, 620]) s += silla(x, asientoY(c.prota, kp), '#4fc3f7', 96);
        s += grupo(c, [400, 180, 510, 620], ka, { pose: 'sentado', boca: 'sonrisa' });
        s += per(c.prota, 290, kp, { pose: 'sentado', boca: 'tranquila' });
        return s;
      },
    },
    consulta: {
      foto: (c) => c.hosp.id + '_consulta', conFoto: (c) => familia(c, 300, 1.1) + sombra(640, 1.1) + per(c.med, 640, 1.1, { boca: 'sonrisa', brazo: 'saluda' }),
      t: 'Entramos en la consulta', i: '🩺',
      txt: (c) => `Entramos en la consulta. ${nom(c.med, 'El médico')} nos saluda.`,
      d: (c) => {
        const kp = 1.25;
        return pared('#fff8e1', '#cfd8dc') + ventana(80, 80) +
          `<rect x="560" y="70" width="110" height="140" rx="6" fill="#ffffff" stroke="#90a4ae" stroke-width="4"/><path d="M 580 110 h 70 M 580 135 h 70 M 580 160 h 50" stroke="#b0bec5" stroke-width="5"/>` +
          per(c.med, 640, 1.15, { boca: 'sonrisa', brazo: 'saluda' }) +
          `<rect x="470" y="300" width="300" height="20" rx="4" fill="#8d6e63"/><rect x="490" y="320" width="14" height="120" fill="#6d4c41"/><rect x="735" y="320" width="14" height="120" fill="#6d4c41"/><rect x="560" y="236" width="90" height="62" rx="4" fill="#37474f"/><rect x="566" y="242" width="78" height="48" fill="#81d4fa"/><rect x="598" y="290" width="14" height="12" fill="#37474f"/>` +
          silla(320, asientoY(c.prota, kp), '#ef9a9a', 100) + per(c.prota, 320, kp, { pose: 'sentado', boca: 'sonrisa' }) +
          grupo(c, acs(c).length > 1 ? [175, 95, 25, 240] : [160], 1.12, { boca: 'sonrisa' });
      },
    },
    peso: {
      t: 'Me peso y me miden', i: '⚖️',
      txt: (c) => `${quien(c)} se sube a la báscula. Le pesan y le miden.`,
      d: (c) => {
        let s = pared('#f3e5f5', '#cfd8dc') + `<rect x="430" y="60" width="26" height="380" fill="#fff" stroke="#90a4ae" stroke-width="3"/>`;
        for (let y = 80; y < 430; y += 20) s += `<line x1="430" y1="${y}" x2="${y % 100 === 0 ? 450 : 442}" y2="${y}" stroke="#78909c" stroke-width="2"/>`;
        s += `<rect x="290" y="420" width="140" height="20" rx="5" fill="#eceff1" stroke="#90a4ae" stroke-width="3"/><rect x="326" y="423" width="68" height="14" rx="2" fill="#263238"/>`;
        s += [['0,0', '1;0;0;0'], ['12,8', '0;1;0;0'], ['25,4', '0;0;1;1']].map(([t, v]) => `<text x="360" y="434" text-anchor="middle" font-size="11" fill="#7CFC9A" font-family="monospace" opacity="0">${t}${opac(v, '0;0.2;0.45;1', 5)}</text>`).join('');
        s += `<g>${per(c.prota, 360, 1.25, { boca: 'sonrisa' })}${mueve('0 -60;0 -20;0 -20', '0;0.15;1', 5)}</g>`;
        const tope = S - 20 + AV.puntos(c.prota).frente[1] * 1.25 - AV.puntos(c.prota).r * 0.9;
        s += `<g><rect x="380" y="${tope - 8}" width="80" height="10" rx="3" fill="#ff7043"/>${mueve('0 -90;0 -90;0 0;0 0', '0;0.35;0.6;1', 5)}</g>`;
        s += per(c.enf, 620, 1.15, { boca: 'sonrisa', brazo: 'saluda' });
        s += `<text x="560" y="120" font-size="30" font-weight="800" fill="#7e57c2" font-family="system-ui" opacity="0">¡qué alto!${opac('0;0;1;1', '0;0.6;0.65;1', 5)}</text>`;
        return s;
      },
    },
    auscultacion: {
      t: 'Escuchar el corazón', i: '💗',
      txt: (c) => `${nom(c.med, 'El médico')} escucha el corazón con el fonendo. Está frío, pero no duele.`,
      d: (c) => exploracion(c, {
        objetivo: 'pecho', agarre: [16, 6],
        instrumento: (o, m) => tubo([o[0] + 6, o[1]], m) + `<circle cx="${o[0]}" cy="${o[1]}" r="13" fill="#b0bec5" stroke="#37474f" stroke-width="4"/><circle cx="${o[0]}" cy="${o[1]}" r="6" fill="#eceff1"/>`,
        encima: (o) => corazones(o[0] - 34, o[1] - 6) +
          `<text x="450" y="110" font-size="30" font-weight="900" fill="#e94f37" font-family="system-ui" opacity="0">pum${opac('0;1;0;1;0', '0;0.15;0.35;0.5;0.7', 1.6)}</text>` +
          `<text x="540" y="90" font-size="30" font-weight="900" fill="#e94f37" font-family="system-ui" opacity="0">pum${opac('0;0;1;0;1', '0;0.2;0.35;0.55;0.7', 1.6)}</text>` +
          `<g opacity="0">${ICO.en('snowflake', o[0] + 44, o[1] - 70, 26, '#4fa3e0', '#fff')}<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.3;0.4;1" dur="1.8s" fill="freeze"/></g>`,
      }),
    },
    boca: {
      t: 'Mirar la boca', i: '👄',
      txt: (c) => `${quien(c)} abre la boca y dice «aaaa». ${nom(c.med, 'El médico')} mira con una luz.`,
      d: (c) => exploracion(c, {
        objetivo: 'boca', boca: 'abierta', agarre: [34, 8],
        instrumento: (o, m) => linterna(m, [o[0] + 4, o[1] + 2]).cuerpo,
        encima: (o, m) => linterna(m, [o[0] + 4, o[1] + 2]).haz +
          ['a', 'a', 'a', 'a'].map((l, i) => `<text x="${430 + i * 34}" y="${120 - i * 10}" font-size="${30 + i * 6}" font-weight="900" fill="#e94f37" font-family="system-ui" opacity="0">${l}${opac(i === 0 ? '1;1;0' : '0;1;0', i === 0 ? '0;0.8;1' : `0;${0.15 * i};0.95`, 3)}</text>`).join(''),
      }),
    },
    oidos: {
      t: 'Mirar los oídos', i: '👂',
      txt: (c) => `${nom(c.med, 'El médico')} mira los oídos con una lucecita. Hay que estar quieto un momento.`,
      d: (c) => exploracion(c, {
        objetivo: 'oreja', agarre: [40, 26],
        instrumento: (o, m) => `<line x1="${m[0]}" y1="${m[1]}" x2="${o[0] + 34}" y2="${o[1] + 26}" stroke="#263238" stroke-width="12" stroke-linecap="round"/><path d="M ${o[0] + 34} ${o[1] + 18} L ${o[0] + 4} ${o[1] + 2} L ${o[0] + 4} ${o[1] - 4} L ${o[0] + 38} ${o[1] + 4} Z" fill="#455a64"/>`,
        encima: (o) => `<circle cx="${o[0]}" cy="${o[1]}" r="12" fill="#fff59d"><animate attributeName="r" values="8;16;8" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.4;0.9;0.4" dur="1s" repeatCount="indefinite"/></circle>` +
          `<g transform="translate(${o[0] - 150},${o[1] - 120})"><g class="a-flota"><rect width="120" height="46" rx="23" fill="#fff" stroke="#90a4ae" stroke-width="3"/><text x="60" y="31" text-anchor="middle" font-size="22" font-weight="800" fill="#37474f" font-family="system-ui">quieto</text></g></g>`,
      }),
    },
    tension: {
      t: 'La tensión', i: '💪',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone un brazalete en el brazo. Se hincha y aprieta un poco. Luego se suelta.`,
      d: (c) => exploracion(c, {
        objetivo: 'brazo', brazoP: 'extendido', sanitario: 'enf', agarre: [80, 40], animMano: 'aprieta',
        paciente: (o) => `<g transform="translate(${o[0]},${o[1]})"><g><rect x="-24" y="-17" width="48" height="34" rx="8" fill="#1565c0"/><rect x="-24" y="-4" width="48" height="5" fill="#0d47a1"/>${mueve('1 1;1.22 1.3;1.22 1.3;1 1;1 1', '0;0.35;0.6;0.75;1', 5, 'scale')}</g></g>`,
        instrumento: (o, m) => tubo([o[0], o[1] + 16], m, '#263238', 4) + `<circle cx="${m[0]}" cy="${m[1]}" r="11" fill="#263238"/>` +
          `<g transform="translate(${m[0] + 30},${m[1] - 60})"><circle r="24" fill="#fff" stroke="#263238" stroke-width="4"/><g><line x1="0" y1="0" x2="0" y2="-17" stroke="#e94f37" stroke-width="3" stroke-linecap="round"/>${mueve('-100;60;60;-100;-100', '0;0.35;0.6;0.75;1', 5, 'rotate')}</g><circle r="3" fill="#263238"/></g>`,
        encima: (o) => `<text x="440" y="100" font-size="26" font-weight="800" fill="#1565c0" font-family="system-ui" opacity="0">aprieta un poco…${opac('0;1;1;0;0', '0;0.2;0.6;0.65;1', 5)}</text><text x="470" y="100" font-size="26" font-weight="800" fill="#27ae60" font-family="system-ui" opacity="0">¡ya está!${opac('0;0;1;1', '0;0.75;0.78;1', 5)}</text>`,
      }),
    },
    temperatura: {
      t: 'La temperatura', i: '🌡️',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone el termómetro en la frente. No duele nada.`,
      d: (c) => exploracion(c, {
        objetivo: 'frente', sanitario: 'enf', agarre: [60, -6],
        instrumento: (o, m) => `<g transform="translate(${m[0]},${m[1]})"><rect x="-14" y="-14" width="28" height="56" rx="8" fill="#eceff1" stroke="#455a64" stroke-width="3"/><rect x="-11" y="-6" width="22" height="14" fill="#263238"/>` +
          [['· ·', '1;0;0;0'], ['35,9', '0;1;0;0'], ['36,5', '0;0;1;1']].map(([t, v]) => `<text x="0" y="5" text-anchor="middle" font-size="9" fill="#7CFC9A" font-family="monospace" opacity="0">${t}${opac(v, '0;0.3;0.55;1', 4)}</text>`).join('') + `</g>`,
        encima: (o, m) => `<line x1="${m[0] - 14}" y1="${m[1] - 8}" x2="${o[0] + 8}" y2="${o[1]}" stroke="#ff5252" stroke-width="3" stroke-dasharray="6 6"><animate attributeName="stroke-dashoffset" values="24;0" dur="0.6s" repeatCount="indefinite"/></line>` +
          `<g opacity="0">${ICO.en('circle-check', m[0] - 28, m[1] - 60, 28, '#fff', '#2e8b57')}${opac('0;0;1', '0;0.55;1', 4)}</g>`,
      }),
    },
    sangre: {
      t: 'Sacar sangre', i: '🩸',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone una goma en el brazo. Pincha un poquito y saca sangre. Después, una tirita.`,
      d: (c) => exploracion(c, {
        objetivo: 'codo', brazoP: 'extendido', sanitario: 'enf', pared: '#fce4ec', agarre: [48, -12],
        fondo: `<rect x="560" y="150" width="200" height="16" rx="4" fill="#b0bec5"/>` + [0, 1, 2, 3].map((i) => `<rect x="${590 + i * 36}" y="112" width="14" height="40" rx="5" fill="${['#e53935', '#8e24aa', '#43a047', '#1e88e5'][i]}"/>`).join(''),
        paciente: (o, cx) => {
          const b = pt(cx.prota, { pose: 'sentado', brazo: 'extendido' }, 300, 1.3, 'brazo');
          return `<rect x="${b[0] - 7}" y="${b[1] - 17}" width="14" height="34" rx="4" fill="#42a5f5" opacity="0">${opac('1;1;0;0', '0;0.05;0.62;1', 8).replace('values="1;1;0;0"', 'values="0;1;0;0"')}</rect>` +
            `<g transform="translate(${o[0] - 4},${o[1] - 2})" opacity="0"><rect x="-16" y="-7" width="32" height="14" rx="6" fill="#f3c89b" stroke="#d9a06a"/><rect x="-6" y="-5" width="12" height="10" rx="2" fill="#fbe3c9"/>${opac('0;0;1;1', '0;0.78;0.8;1', 8)}</g>`;
        },
        instrumento: (o) => `<g>${mueve('44 -16;44 -16;0 0;0 0;44 -16;44 -16', '0;0.15;0.3;0.62;0.75;1', 8)}` +
          `<line x1="${o[0] + 4}" y1="${o[1]}" x2="${o[0] + 44}" y2="${o[1] - 14}" stroke="#90a4ae" stroke-width="3"/>` +
          `<g transform="translate(${o[0] + 50},${o[1] - 60})"><rect x="-8" y="0" width="16" height="44" rx="5" fill="#fff" stroke="#90a4ae" stroke-width="2"/>` +
          `<g transform="translate(0,42)"><g><rect x="-6" y="-40" width="12" height="40" rx="4" fill="#d32f2f"/>${mueve('1 0;1 0;1 1;1 1;1 0', '0;0.32;0.6;0.97;1', 8, 'scale')}</g></g></g></g>`,
        encima: (o) => `<text x="440" y="100" font-size="28" font-weight="800" fill="#e94f37" font-family="system-ui" opacity="0">¡pinchacito!${opac('0;0;1;0;0', '0;0.28;0.3;0.45;1', 8)}</text>` +
          `<text x="470" y="100" font-size="30" font-weight="800" fill="#27ae60" font-family="system-ui" opacity="0">¡ya está!${opac('0;0;1;1', '0;0.8;0.82;1', 8)}</text>`,
      }),
    },
    vacuna: {
      t: 'La vacuna', i: '💉',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone la vacuna en el brazo. Pincha un poquito, muy rápido. Después, una tirita.`,
      d: (c) => exploracion(c, {
        objetivo: 'brazo', brazoP: 'extendido', sanitario: 'enf', agarre: [66, -22],
        paciente: (o) => `<g transform="translate(${o[0]},${o[1] - 4})" opacity="0"><rect x="-16" y="-7" width="32" height="14" rx="6" fill="#f3c89b" stroke="#d9a06a"/><rect x="-6" y="-5" width="12" height="10" rx="2" fill="#fbe3c9"/>${opac('0;0;1;1', '0;0.74;0.76;1', 6)}</g>`,
        instrumento: (o) => `<g>${mueve('50 -24;50 -24;0 0;0 0;50 -24;50 -24', '0;0.15;0.3;0.58;0.7;1', 6)}<g transform="translate(${o[0] + 6},${o[1] - 4}) rotate(-25)"><rect x="0" y="-6" width="60" height="12" rx="3" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/><rect x="2" y="-4" width="40" height="8" fill="#ffcc80" opacity="0.8"/><line x1="-14" y1="0" x2="0" y2="0" stroke="#78909c" stroke-width="2"/>` +
          `<g><rect x="60" y="-3" width="20" height="6" fill="#90a4ae"/><rect x="78" y="-8" width="5" height="16" fill="#90a4ae"/>${mueve('0 0;0 0;-22 0;-22 0;0 0', '0;0.32;0.5;0.85;1', 6)}</g></g></g>`,
        encima: (o) => `<text x="440" y="100" font-size="28" font-weight="800" fill="#e94f37" font-family="system-ui" opacity="0">¡muy rápido!${opac('0;0;1;0;0', '0;0.28;0.3;0.55;1', 6)}</text>` +
          `<text x="460" y="100" font-size="30" font-weight="800" fill="#27ae60" font-family="system-ui" opacity="0">¡valiente!${opac('0;0;1;1', '0;0.76;0.78;1', 6)}</text>`,
      }),
    },
    curas: {
      t: 'Sala de curas', i: '🩹',
      txt: (c) => `En la sala de curas, ${nom(c.enf, 'la enfermera').replace(/^./, (x) => x.toLowerCase())} limpia la herida y pone una gasa nueva.`,
      d: (c) => exploracion(c, {
        objetivo: 'codo', brazoP: 'extendido', sanitario: 'enf', camilla: true, pared: '#e0f2f1', agarre: [26, -10], animMano: 'frota',
        fondo: `<rect x="600" y="120" width="150" height="110" rx="8" fill="#fff" stroke="#b0bec5" stroke-width="3"/><path d="M 615 150 h 120 M 615 180 h 120 M 615 210 h 120" stroke="#cfd8dc" stroke-width="4"/>`,
        paciente: (o) => `<ellipse cx="${o[0]}" cy="${o[1]}" rx="14" ry="8" fill="#e57373" opacity="0.8">${opac('0.8;0.8;0.3;0', '0;0.3;0.55;1', 6)}</ellipse>` +
          `<rect x="${o[0] - 16}" y="${o[1] - 14}" width="32" height="28" rx="3" fill="#ffffff" stroke="#b0bec5" stroke-width="2" opacity="0">${opac('0;0;1;1', '0;0.6;0.62;1', 6)}</rect>`,
        instrumento: (o, m) => `<circle cx="${m[0] - 8}" cy="${m[1] + 4}" r="10" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>` + `<g transform="translate(${m[0] - 8},${m[1] - 20})">${gotitas()}</g>`,
        encima: (o) => `<text x="440" y="100" font-size="26" font-weight="800" fill="#00897b" font-family="system-ui" opacity="0">limpiamos…${opac('1;1;0;0', '0;0.55;0.58;1', 6)}</text><text x="440" y="100" font-size="26" font-weight="800" fill="#27ae60" font-family="system-ui" opacity="0">gasa nueva ✓${opac('0;0;1;1', '0;0.62;0.64;1', 6)}</text>`,
      }),
    },
    radiografia: {
      t: 'Radiografía', i: '🦴',
      txt: (c) => `Le hacen a ${quien(c)} una foto de los huesos. Hay que quedarse quieto como una estatua. No duele.`,
      d: (c) => {
        const g = AV.geometria(c.prota, {}), k = 1.25, x = 325;
        const yy = (v) => S + v * k;
        const huesos = `<g opacity="0">${opac('0;0;1;0', '0;0.62;0.66;0.9', 4)}<rect x="${x - 4}" y="${yy(g.shY)}" width="8" height="${g.torso * k}" rx="3" fill="#e3f2fd"/>` +
          [0.12, 0.26, 0.4, 0.54].map((f) => `<path d="M ${x - g.tw * k * 0.85} ${yy(g.shY + g.torso * f) + 6} Q ${x} ${yy(g.shY + g.torso * f) - 6} ${x + g.tw * k * 0.85} ${yy(g.shY + g.torso * f) + 6}" stroke="#e3f2fd" stroke-width="5" fill="none"/>`).join('') +
          `<circle cx="${x}" cy="${yy(g.headY)}" r="${g.r * k * 0.8}" fill="none" stroke="#e3f2fd" stroke-width="5"/></g>`;
        const cuenta = ['3', '2', '1'].map((t, i) => `<text x="640" y="250" text-anchor="middle" font-size="90" font-weight="900" fill="#37474f" font-family="system-ui" opacity="0">${t}${opac(i === 0 ? '1;0;0' : i === 1 ? '0;1;0;0' : '0;1;0', i === 0 ? '0;0.2;1' : i === 1 ? '0;0.2;0.4;1' : '0;0.4;0.6', 4)}</text>`).join('');
        return pared('#eceff1', '#b0bec5') +
          `<rect x="250" y="70" width="150" height="360" rx="8" fill="#cfd8dc" stroke="#78909c" stroke-width="4"/><rect x="560" y="40" width="20" height="120" fill="#78909c"/><rect x="470" y="160" width="130" height="80" rx="10" fill="#eceff1" stroke="#546e7a" stroke-width="4"/><circle cx="480" cy="200" r="14" fill="#ffeb3b"/>` +
          per(c.prota, x, k, { boca: 'tranquila' }) + `<rect x="250" y="70" width="150" height="360" rx="8" fill="#263238" opacity="0">${opac('0;0;0.85;0', '0;0.62;0.66;0.9', 4)}</rect>` + huesos +
          `<path d="M 470 190 L 330 140 L 330 290 L 470 212 Z" fill="#fff59d" opacity="0">${opac('0;0;0.5;0', '0;0.6;0.64;0.75', 4)}</path>` + cuenta +
          `<text x="400" y="50" text-anchor="middle" font-size="30" font-weight="800" fill="#37474f" font-family="system-ui">¡quieto como una estatua!</text>`;
      },
    },
    desayuno: {
      foto: () => 'desayuno', conFoto: (c) => familia(c, 400, 1.1, {}, { boca: 'feliz' }) + `<g class="a-flota">${ICO.en('croissant', 440, 290, 40, '#b5651d', '#fff8e1')}</g>${ICO.en('milk', 380, 290, 40, '#5d7286', '#fff')}`,
      t: 'Desayuno', i: '🥐',
      txt: (c) => `¡Ya está! Ahora ${quien(c)} desayuna${acs(c).length ? ' con ' + nombresAcomp(c) : ''}.`,
      d: (c) => {
        const kp = 1.25;
        let s = pared('#fff3e0', '#bcaaa4') + ventana(560, 70, 170, 120) + reloj(120, 100);
        s += silla(300, asientoY(c.prota, kp), '#ffb74d', 96);
        s += grupo(c, [510, 195, 615, 720], 1.1, { pose: 'sentado', boca: 'sonrisa' }, (a, x, k) => silla(x, asientoY(a, k), '#ffb74d', 96));
        s += per(c.prota, 300, kp, { pose: 'sentado', boca: 'feliz' });
        s += `<rect x="220" y="340" width="380" height="18" rx="4" fill="#a1887f"/><rect x="390" y="358" width="16" height="82" fill="#8d6e63"/>`;
        s += `${ICO.en('milk', 318, 318, 36, '#5d7286', '#fff')}${ICO.en('croissant', 372, 320, 36, '#b5651d', '#fff8e1')}<g class="a-humo"><path d="M 312 296 q 6 -8 0 -16 q -6 -8 0 -16" stroke="#b0bec5" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
        return s;
      },
    },
    coche_vuelta: {
      foto: () => 'coche', conFoto: (c) => `<g class="a-bota">${familia(c, 640, 0.95, { boca: 'feliz' }, { boca: 'feliz' })}</g>`,
      t: 'Volvemos en coche', i: '🚙',
      txt: (c) => { const f = c && c.coche && COCHE.FRASE[c.coche.tipo]; return f ? f[3] : 'Volvemos a casa en el coche.'; },
      d: (c) => carretera(c, true),
    },
    casa_llegar: {
      foto: () => 'salon', conFoto: (c) => `<g class="a-bota">${familia(c, 400, 1.1, { boca: 'feliz' }, { boca: 'feliz' })}</g>` + estrellas(),
      t: '¡En casa!', i: '⭐',
      txt: (c) => `¡Ya estamos en casa! ${quien(c)} lo ha hecho muy bien.`,
      d: (c) => {
        const kp = 1.25;
        let s = pared('#ede7f6', '#bcaaa4') + ventana(90, 80) + `<rect x="560" y="140" width="170" height="110" rx="6" fill="#263238"/><rect x="568" y="148" width="154" height="94" fill="#4fc3f7"/><rect x="636" y="250" width="14" height="40" fill="#263238"/>`;
        const y = asientoY(c.prota, kp);
        s += `<rect x="180" y="${y - 90}" width="330" height="90" rx="22" fill="#7e57c2"/><rect x="160" y="${y - 10}" width="370" height="50" rx="16" fill="#9575cd"/><rect x="150" y="${y - 60}" width="40" height="100" rx="14" fill="#7e57c2"/><rect x="500" y="${y - 60}" width="40" height="100" rx="14" fill="#7e57c2"/><rect x="180" y="${y + 40}" width="12" height="${S - y - 40}" fill="#4527a0"/><rect x="498" y="${y + 40}" width="12" height="${S - y - 40}" fill="#4527a0"/>`;
        s += grupo({ acomps: acs(c).slice(0, 2) }, [430, 190], 1.1, { pose: 'sentado', boca: 'feliz' });
        s += grupo({ acomps: acs(c).slice(2) }, [80, 640], 1.0, { boca: 'feliz' });
        s += `<g class="a-bota">${per(c.prota, 280, kp, { pose: 'sentado', boca: 'feliz' })}</g>` + estrellas();
        return s;
      },
    },
  };

  function carretera(c, vuelta) {
    let fondo = '';
    for (let i = 0; i < 2; i++) {
      const o = i * 800;
      fondo += `<path d="M ${o} 330 Q ${o + 120} 240 ${o + 260} 320 Q ${o + 400} 230 ${o + 560} 320 Q ${o + 680} 250 ${o + 800} 330 L ${o + 800} 400 L ${o} 400 Z" fill="#a5d6a7"/>`;
      fondo += `<g transform="translate(0,-35)">${HOSP.arbol(o + 120, 0.8)}${HOSP.arbol(o + 520, 0.7)}</g>`;
      for (let x = 0; x < 800; x += 100) fondo += `<rect x="${o + x}" y="455" width="55" height="8" rx="3" fill="#fff"/>`;
    }
    const t = COCHE.TIPOS[c.coche.tipo] || COCHE.TIPOS.turismo;
    const ocup = ocupantes(c);
    const k = Math.min(1.25, 700 / t.ancho);
    const x0 = 400 - (t.ancho * k) / 2;
    const coche = `<g class="a-traqueteo"><g transform="translate(${vuelta ? x0 + t.ancho * k : x0},${S + 40}) scale(${vuelta ? -k : k},${k})">${COCHE.dibujar(c.coche.tipo, c.coche.color, ocup, { vel: 800 / 4 / k })}</g></g>`;
    return HOSP.cielo('ccar') + HOSP.sol(690, 70) + HOSP.nube(150, 80) + HOSP.nube(480, 60, 0.7) +
      `<rect y="395" width="800" height="105" fill="#546e7a"/><g class="${vuelta ? 'a-fondo-der' : 'a-fondo'}">${fondo}</g>` + coche;
  }

  // ---------- Procedimientos paso a paso (anticipación fina de cada exploración) ----------
  const fonendo = (o, m) => tubo([o[0] + 6, o[1]], m) + `<circle cx="${o[0]}" cy="${o[1]}" r="13" fill="#b0bec5" stroke="#37474f" stroke-width="4"/><circle cx="${o[0]}" cy="${o[1]}" r="6" fill="#eceff1"/>`;
  const rotulo = (x, y, t, col, vals, kt, dur, tam = 28) => `<text x="${x}" y="${y}" font-size="${tam}" font-weight="800" fill="${col}" font-family="system-ui" opacity="0">${t}${opac(vals, kt, dur)}</text>`;
  const bocadillo = (x, y, t, w = 130) => `<g transform="translate(${x},${y})"><g class="a-flota"><rect x="${-w / 2}" width="${w}" height="46" rx="23" fill="#fff" stroke="#90a4ae" stroke-width="3"/><text y="31" text-anchor="middle" font-size="22" font-weight="800" fill="#37474f" font-family="system-ui">${t}</text></g></g>`;
  // El paciente que respira: el tronco se hincha y se deshincha.
  const respira = (dur) => (svg, o) => `<g transform="translate(${o[0]},${o[1]})"><g>${mueve('1 1;1.045 1.05;1 1', '0;0.5;1', dur, 'scale')}<g transform="translate(${-o[0]},${-o[1]})">${svg}</g></g></g>`;
  const aire = (b, dur) => [0, 1, 2].map((i) => `<path d="M ${b[0] - 70} ${b[1] - 10 + i * 12} q 22 -8 44 0 t 18 0" stroke="#4fa3e0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0">` +
    `<animateTransform attributeName="transform" type="translate" values="-40 0;20 0;20 0;-50 0" keyTimes="0;0.45;0.55;1" dur="${dur}s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="0;0.9;0;0.9;0" keyTimes="0;0.3;0.5;0.75;1" dur="${dur}s" repeatCount="indefinite"/></path>`).join('');
  // Consulta con camilla: el paciente sentado y el médico de pie (para vestirse y desvestirse).
  const consultaCamilla = (c, k, oA, oB, extra = '') => {
    const kp = 1.3, y = asientoY(c.prota, kp);
    return pared('#e3f2fd', '#cfd8dc') + `<rect x="560" y="70" width="110" height="140" rx="6" fill="#ffffff" stroke="#90a4ae" stroke-width="4"/><path d="M 580 110 h 70 M 580 135 h 70 M 580 160 h 50" stroke="#b0bec5" stroke-width="5"/>` +
      camilla(320, y) + grupo(c, acs(c).length > 1 ? [110, 40, 180, 760] : [110], 1.12, { boca: 'sonrisa' }) +
      `<g opacity="0">${per(c.prota, 320, kp, { pose: 'sentado', ...oA })}${opac('1;0;0', '0;' + k + ';1', 4)}</g>` +
      `<g opacity="0">${per(c.prota, 320, kp, { pose: 'sentado', ...oB })}${opac('0;1;1', '0;' + k + ';1', 4)}</g>` +
      per(c.med, 640, 1.15, { boca: 'sonrisa' }) + extra;
  };
  const flecha = (x, y, arriba, col = '#2C9697') => `<g class="a-flota">${ICO.en(arriba ? 'arrow-up' : 'arrow-down', x, y, 44, col, '#fff')}</g>`;
  const brazoP = (c) => pt(c.prota, { pose: 'sentado', brazo: 'extendido' }, 300, 1.3, 'brazo');
  const goma = (c, anim = true) => { const b = brazoP(c); return `<g transform="translate(${b[0]},${b[1]})"><g><rect x="-8" y="-18" width="16" height="36" rx="4" fill="#42a5f5"/><rect x="-8" y="-4" width="16" height="6" fill="#1e88e5"/>${anim ? mueve('1 1;1 0.86;1 1', '0;0.5;1', 2, 'scale') : ''}</g></g>`; };
  const tirita = (o) => `<g transform="translate(${o[0] - 4},${o[1] - 2})"><rect x="-16" y="-7" width="32" height="14" rx="6" fill="#f3c89b" stroke="#d9a06a"/><rect x="-6" y="-5" width="12" height="10" rx="2" fill="#fbe3c9"/></g>`;
  const algodon = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  const mesaTubos = `<rect x="560" y="150" width="200" height="16" rx="4" fill="#b0bec5"/>` + [0, 1, 2, 3].map((i) => `<rect x="${590 + i * 36}" y="112" width="14" height="40" rx="5" fill="${['#e53935', '#8e24aa', '#43a047', '#1e88e5'][i]}"/>`).join('');
  const termo = (o) => `<line x1="${o[0] + 4}" y1="${o[1] + 2}" x2="${o[0] + 40}" y2="${o[1] + 26}" stroke="#eceff1" stroke-width="10" stroke-linecap="round"/><line x1="${o[0] + 4}" y1="${o[1] + 2}" x2="${o[0] + 40}" y2="${o[1] + 26}" stroke="#90a4ae" stroke-width="2"/><rect x="${o[0] + 28}" y="${o[1] + 12}" width="16" height="12" rx="2" fill="#263238" transform="rotate(34 ${o[0] + 36} ${o[1] + 18})"/>`;
  const SANG = { objetivo: 'codo', brazoP: 'extendido', sanitario: 'enf', pared: '#fce4ec', agarre: [48, -12], fondo: mesaTubos };

  Object.assign(E, {
    // ----- Auscultación -----
    aus_ropa: {
      t: 'Me subo la camiseta', i: '👕',
      txt: (c) => `${quien(c)} se sienta en la camilla y se sube la camiseta. Así ${nom(c.med, 'el médico').replace(/^./, (x) => x.toLowerCase())} puede escuchar.`,
      d: (c) => consultaCamilla(c, 0.45, { boca: 'tranquila' }, { boca: 'sonrisa', camiseta: 'subida' }, flecha(410, 250, true)),
    },
    aus_pecho: {
      t: 'El fonendo en el pecho', i: '🩺',
      txt: (c) => `${nom(c.med, 'El médico')} pone el fonendo en el pecho. Está frío y hace cosquillas, pero no duele. Estamos callados para que pueda oír.`,
      d: (c) => exploracion(c, {
        objetivo: 'pecho', agarre: [16, 6], oP: { camiseta: 'subida' }, instrumento: fonendo,
        encima: (o) => corazones(o[0] - 34, o[1] - 6) +
          `<g opacity="0">${ICO.en('snowflake', o[0] + 44, o[1] - 70, 26, '#4fa3e0', '#fff')}<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.2;0.6;1" dur="2.4s" repeatCount="indefinite"/></g>` +
          bocadillo(560, 80, 'en silencio', 150),
      }),
    },
    aus_respira: {
      t: 'Respiro hondo', i: '🫁',
      txt: (c) => `${nom(c.med, 'El médico')} dice: «respira hondo». ${quien(c)} coge mucho aire por la boca y lo suelta despacio.`,
      d: (c) => exploracion(c, {
        objetivo: 'pecho', agarre: [16, 6], boca: 'abierta', oP: { camiseta: 'subida' }, instrumento: fonendo, envuelve: respira(4),
        encima: (o, m, cx) => { const b = pt(cx.prota, { pose: 'sentado' }, 300, 1.3, 'boca');
          return aire(b, 4) + rotulo(470, 100, 'coge aire…', '#1e88e5', '1;0;0', '0;0.5;1', 4, 34) + rotulo(470, 100, 'suelta…', '#2C9697', '0;1;1', '0;0.5;1', 4, 34); },
      }),
    },
    aus_aguanta: {
      t: 'Aguanto sin respirar', i: '⏸',
      txt: (c) => `Ahora dice: «no respires». ${quien(c)} aguanta el aire un momento: 1, 2, 3. Luego respira normal.`,
      d: (c) => exploracion(c, {
        objetivo: 'pecho', agarre: [16, 6], boca: 'tapada', oP: { camiseta: 'subida' }, instrumento: fonendo,
        encima: (o, m, cx) => { const b = pt(cx.prota, { pose: 'sentado' }, 300, 1.3, 'boca');
          return `<g opacity="0">${ICO.en('pause', 450, 90, 44, '#2C9697', '#fff')}${opac('1;0;0', '0;0.75;1', 5)}</g>` +
            ['1', '2', '3'].map((t, i) => `<text x="${510 + i * 50}" y="106" font-size="44" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;0;0', `0;${0.15 + i * 0.2};0.75;1`, 5)}</text>`).join('') +
            rotulo(470, 106, '¡ya, respira!', '#27ae60', '0;1;0', '0;0.75;1', 5, 34); },
      }),
    },
    aus_espalda: {
      t: 'El fonendo en la espalda', i: '🩺',
      txt: (c) => `Ahora escucha por la espalda. ${quien(c)} respira hondo otra vez.`,
      d: (c) => exploracion(c, {
        objetivo: 'pecho', agarre: [10, 4], oP: { espalda: true, camiseta: 'subida' }, instrumento: fonendo, envuelve: respira(4),
        encima: (o) => rotulo(470, 100, 'coge aire…', '#1e88e5', '1;0;0', '0;0.5;1', 4, 34) + rotulo(470, 100, 'suelta…', '#2C9697', '0;1;1', '0;0.5;1', 4, 34),
      }),
    },
    aus_vestir: {
      t: 'Me bajo la camiseta', i: '👕',
      txt: (c) => `¡Ya está! ${quien(c)} se baja la camiseta. Lo ha hecho muy bien.`,
      d: (c) => consultaCamilla(c, 0.45, { boca: 'sonrisa', camiseta: 'subida' }, { boca: 'feliz' }, flecha(410, 300, false) + `<g class="a-chispa">${estrellaD(470, 120, 22)}</g>`),
    },
    // ----- Boca -----
    boca_abre: {
      t: 'Abro la boca', i: '👄',
      txt: (c) => `${nom(c.med, 'El médico')} dice: «abre la boca». ${quien(c)} la abre grande y dice «aaaa».`,
      d: (c) => E.boca.d(c),
    },
    boca_palito: {
      t: 'El palito en la lengua', i: '🔦',
      txt: (c) => `${nom(c.med, 'El médico')} pone un palito de madera en la lengua y mira con una luz. Da un poco de cosquilla y dura muy poco.`,
      d: (c) => exploracion(c, {
        objetivo: 'boca', boca: 'abierta', agarre: [40, 4],
        instrumento: (o, m) => `<g>${mueve('20 0;0 0;0 0;20 0', '0;0.2;0.8;1', 4)}<line x1="${m[0]}" y1="${m[1]}" x2="${o[0] + 2}" y2="${o[1] + 4}" stroke="#e2c48f" stroke-width="9" stroke-linecap="round"/></g>` +
          linterna(m, [o[0] + 2, o[1] - 1], { sep: 16, largo: 26 }).cuerpo,
        encima: (o, m) => linterna(m, [o[0] + 2, o[1] - 1], { sep: 16, largo: 26 }).haz +
          rotulo(460, 100, 'un momentito…', '#e94f37', '1;0;0', '0;0.8;1', 4, 32) + rotulo(480, 100, '¡ya está!', '#27ae60', '0;1;1', '0;0.8;1', 4, 34),
      }),
    },
    // ----- Oídos -----
    oido_oreja: {
      t: 'Me tocan la oreja', i: '👂',
      txt: (c) => `${nom(c.med, 'El médico')} tira suave de la oreja y mete la punta de la lucecita. No duele. Hay que estar quieto.`,
      d: (c) => exploracion(c, {
        objetivo: 'oreja', agarre: [40, 26],
        instrumento: (o, m) => `<line x1="${m[0]}" y1="${m[1]}" x2="${o[0] + 34}" y2="${o[1] + 26}" stroke="#263238" stroke-width="12" stroke-linecap="round"/><path d="M ${o[0] + 34} ${o[1] + 18} L ${o[0] + 4} ${o[1] + 2} L ${o[0] + 4} ${o[1] - 4} L ${o[0] + 38} ${o[1] + 4} Z" fill="#455a64"/>`,
        encima: (o) => `<circle cx="${o[0]}" cy="${o[1]}" r="12" fill="#fff59d"><animate attributeName="r" values="8;16;8" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.4;0.9;0.4" dur="1s" repeatCount="indefinite"/></circle>` +
          `<g><path d="M ${o[0] + 4} ${o[1] - 26} q 10 -14 22 -6" stroke="#e94f37" stroke-width="4" fill="none" stroke-linecap="round"/>${ICO.en('arrow-up', o[0] + 30, o[1] - 52, 24, '#e94f37', '#fff')}${mueve('0 0;6 -6;0 0', '0;0.5;1', 1.6)}</g>` +
          bocadillo(560, 80, 'quieto', 120),
      }),
    },
    oido_otro: {
      t: 'Ahora el otro oído', i: '👂',
      txt: (c) => `Ahora el otro oído. Es igual: un momentito quieto y ya está.`,
      d: (c) => `<g transform="translate(800,0) scale(-1,1)">${E.oidos.d(c).replace(/<g transform="translate\([^)]*\)"><g class="a-flota">[\s\S]*?quieto<\/text><\/g><\/g>/, '')}</g>` +
        `<g transform="translate(40,30)"><rect width="190" height="60" rx="30" fill="#fff" stroke="#90a4ae" stroke-width="3"/>${ICO.en('circle-check', 40, 30, 30, '#fff', '#2e8b57')}<text x="70" y="40" font-size="26" font-weight="800" fill="#37474f" font-family="system-ui">1</text><text x="120" y="40" font-size="26" font-weight="900" fill="#2C9697" font-family="system-ui">2</text></g>`,
    },
    // ----- Termómetro -----
    term_axila: {
      t: 'Termómetro en el brazo', i: '🌡️',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone el termómetro debajo del brazo. ${quien(c)} aprieta el brazo para que no se caiga. No duele.`,
      d: (c) => exploracion(c, {
        objetivo: 'axila', sanitario: 'enf', agarre: [44, 30], oP: { camiseta: 'subida' },
        instrumento: (o) => termo(o),
        encima: (o) => bocadillo(560, 80, 'aprieta el brazo', 200),
      }),
    },
    term_pitido: {
      t: 'Espero el pitido', i: '🔔',
      txt: (c) => `Esperamos quietos un ratito hasta que el termómetro pita: «pi, pi». ¡Ya está!`,
      d: (c) => exploracion(c, {
        objetivo: 'axila', sanitario: 'enf', agarre: [44, 30], oP: { camiseta: 'subida' },
        instrumento: (o) => termo(o) +
          `<g transform="translate(640,80)"><rect x="-38" y="-20" width="76" height="40" rx="8" fill="#263238"/>` +
          [['· · ·', '1;0;0'], ['36,5', '0;1;1']].map(([t, v]) => `<text y="9" text-anchor="middle" font-size="22" fill="#7CFC9A" font-family="monospace" opacity="0">${t}${opac(v, '0;0.7;1', 5)}</text>`).join('') + `</g>`,
        encima: () => reloj(470, 90) + rotulo(520, 100, 'pi, pi', '#e94f37', '0;1;1', '0;0.7;1', 5, 36) +
          `<g opacity="0">${ICO.en('circle-check', 720, 80, 34, '#fff', '#2e8b57')}${opac('0;1;1', '0;0.72;1', 5)}</g>`,
      }),
    },
    term_oido: {
      t: 'Termómetro en el oído', i: '🌡️',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone un termómetro pequeño en la oreja. Hace «pi» enseguida. No duele nada.`,
      d: (c) => exploracion(c, {
        objetivo: 'oreja', sanitario: 'enf', agarre: [40, 22],
        instrumento: (o, m) => `<g transform="translate(${m[0]},${m[1]}) rotate(-30)"><rect x="-12" y="-14" width="56" height="28" rx="12" fill="#eceff1" stroke="#455a64" stroke-width="3"/><rect x="4" y="-8" width="26" height="16" rx="3" fill="#263238"/>` +
          [['· ·', '1;0;0'], ['36,6', '0;1;1']].map(([t, v]) => `<text x="17" y="4" text-anchor="middle" font-size="9" fill="#7CFC9A" font-family="monospace" opacity="0">${t}${opac(v, '0;0.5;1', 3)}</text>`).join('') + `</g>` +
          `<line x1="${m[0] - 6}" y1="${m[1] - 4}" x2="${o[0] + 4}" y2="${o[1] + 2}" stroke="#eceff1" stroke-width="10" stroke-linecap="round"/>`,
        encima: (o) => rotulo(520, 100, 'pi', '#e94f37', '0;1;1', '0;0.5;1', 3, 40),
      }),
    },
    // ----- Sacar sangre -----
    san_sienta: {
      t: 'Estiro el brazo', i: '💪',
      txt: (c) => `${quien(c)} se sienta y estira el brazo encima de la mesa. ${nom(c.enf, 'La enfermera')} lo mira con cuidado.`,
      d: (c) => exploracion(c, { ...SANG, agarre: [10, 10], instrumento: () => '', encima: (o) => bocadillo(440, 80, 'brazo estirado', 190) }),
    },
    san_goma: {
      t: 'La goma que aprieta', i: '✊',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pone una goma en el brazo. Aprieta un poco. ${quien(c)} cierra la mano fuerte.`,
      d: (c) => exploracion(c, { ...SANG, paciente: (o, cx) => goma(cx), instrumento: () => '', agarre: [-30, -30],
        encima: (o) => rotulo(330, 60, 'aprieta un poco…', '#1565c0', '1;1', '0;1', 4, 30) + bocadillo(440, 100, 'cierra la mano', 180) }),
    },
    san_limpia: {
      t: 'Limpian con algodón', i: '❄️',
      txt: (c) => `Limpia el brazo con un algodón mojado. Está frío, pero no duele.`,
      d: (c) => exploracion(c, { ...SANG, animMano: 'frota', paciente: (o, cx) => goma(cx, false),
        instrumento: (o, m) => algodon(m[0] - 8, m[1] + 4) + `<g transform="translate(${m[0] - 8},${m[1] - 20})">${gotitas()}</g>`,
        encima: (o) => `<g class="a-flota">${ICO.en('snowflake', 380, 90, 38, '#4fa3e0', '#fff')}</g>` + rotulo(410, 102, 'fresquito', '#1e88e5', '1;1', '0;1', 4, 32) }),
    },
    san_pincha: {
      t: 'Un pinchacito', i: '💉',
      txt: (c) => `Ahora un pinchacito pequeño. ${quien(c)} puede mirar a otro lado y contar 1, 2, 3. Hay que estar quieto.`,
      d: (c) => exploracion(c, { ...SANG, paciente: (o, cx) => goma(cx, false),
        instrumento: (o) => `<g>${mueve('40 -14;40 -14;0 0;0 0', '0;0.3;0.45;1', 5)}<g transform="translate(${o[0] + 4},${o[1]}) rotate(-20)"><rect x="0" y="-3" width="26" height="6" fill="#90a4ae"/><rect x="22" y="-9" width="30" height="18" rx="4" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/></g></g>`,
        encima: (o) => `<g class="a-chispa">${estrellaD(210, 90, 30)}</g>` + rotulo(150, 46, 'mira aquí', '#1A455E', '1;1', '0;1', 5, 28) +
          ['1', '2', '3'].map((t, i) => `<text x="${380 + i * 56}" y="100" font-size="46" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;1;0', `0;${0.2 + i * 0.2};0.85;1`, 5)}</text>`).join(''),
      }),
    },
    san_tubos: {
      t: 'Los tubitos de colores', i: '🩸',
      txt: (c) => `La sangre va a unos tubitos de colores. Sale solo un poquito. ${quien(c)} sigue quieto.`,
      d: (c) => E.sangre.d(c).replace(/<text[^>]*>¡pinchacito![\s\S]*?<\/text>/, '').replace(/<text[^>]*>¡ya está![\s\S]*?<\/text>/, '') + bocadillo(440, 70, 'quieto, quieto', 190),
    },
    san_algodon: {
      t: 'Aprieto el algodón', i: '✋',
      txt: (c) => `Quita la aguja. Pone un algodón y aprieta un ratito. Ya casi está.`,
      d: (c) => exploracion(c, { ...SANG, agarre: [14, -6], animMano: 'aprieta',
        instrumento: (o) => algodon(o[0] + 2, o[1] - 2), encima: (o) => bocadillo(440, 80, 'aprieta', 130) }),
    },
    san_tirita: {
      t: 'La tirita', i: '🩹',
      txt: (c) => `Pone una tirita en el brazo. ¡${quien(c)} ha sido muy valiente!`,
      d: (c) => exploracion(c, { ...SANG, boca: 'sonrisa', agarre: [30, -30], instrumento: () => '',
        paciente: (o) => tirita(o), encima: () => rotulo(350, 110, '¡valiente!', '#27ae60', '1;1', '0;1', 4, 44) + estrellas() }),
    },
  });


  // ---------- Tumbado en la camilla (ecografía, electro) ----------
  // La camilla en 3/4; el paciente visto desde arriba, con la cabeza a la derecha (en la almohada).
  const CY = 350, BX0 = 130, BX1 = 560;
  const camillaT = () => `<rect x="${BX0 + 8}" y="${CY + 16}" width="10" height="${S - CY - 16}" fill="#90a4ae"/><rect x="${BX1 - 18}" y="${CY + 16}" width="10" height="${S - CY - 16}" fill="#90a4ae"/>` +
    `<path d="M ${BX0} ${CY} L ${BX0 + 40} ${CY - 110} L ${BX1 + 40} ${CY - 110} L ${BX1} ${CY} Z" fill="#f5f5f5" stroke="#b0bec5" stroke-width="3"/>` +
    `<rect x="${BX0}" y="${CY}" width="${BX1 - BX0}" height="18" rx="5" fill="#80cbc4"/>` +
    `<path d="M ${BX1 - 70} ${CY - 18} L ${BX1 - 44} ${CY - 92} L ${BX1 + 18} ${CY - 92} L ${BX1 - 8} ${CY - 18} Z" fill="#ffffff" stroke="#cfd8dc" stroke-width="3"/>`;
  const PX = 215, KT = 1.35;
  const yT = (c) => CY - 55;
  const tumbadoP = (c, o = {}) => `<g class="pj" transform="translate(${PX},${yT(c)}) rotate(90) scale(${KT})">${AV.dibujar(c.prota, { boca: 'tranquila', ...o })}</g>`;
  const ptT = (c, o, clave) => { const p = AV.puntos(c.prota, o)[clave] || clave; return [PX - p[1] * KT, yT(c) + p[0] * KT]; };
  const barrigaT = (c, o) => { const g = AV.geometria(c.prota, o); return ptT(c, o, [g.tw * 0.1, g.shY + g.torso * 0.72]); };
  const pechoT = (c, o, dx = 0) => { const g = AV.geometria(c.prota, o); return ptT(c, o, [g.tw * (0.1 + dx), g.shY + g.torso * 0.3]); };
  // Sala con el paciente tumbado y el sanitario de pie a la cabecera, que llega con la mano al punto `to`.
  let nClip = 0;
  function salaTumbado(c, op) {
    const san = op.sanitario === 'enf' ? c.enf : c.med;
    const ks = 1.05, oP = { camiseta: 'subida', boca: op.boca || 'tranquila', ...(op.oP || {}) };
    const to = op.to(c, oP);
    const gS = AV.geometria(san, {});
    const hombro = (gS.tw + gS.aw / 2 - 3) * ks;
    const sx = Math.min(700, to[0] + hombro + 26);
    const S2 = S - 70; // más al fondo: detrás de la camilla
    const lt = [(to[0] - sx) / -ks, (to[1] - S2) / ks];
    const al = AV.alcance(san, 1, lt, {});
    const G = (q) => [sx - q[0] * ks, S2 + q[1] * ks];
    const m = G(al.T), sh = G(al.S), el = G(al.E);
    // El sanitario está detrás de la camilla: se ve de cintura para arriba y el brazo que llega al paciente.
    const w = gS.aw * ks * 0.75 + 8;
    const seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
      return `<path d="M ${a[0] + nx} ${a[1] + ny} L ${b[0] + nx} ${b[1] + ny} L ${b[0] - nx} ${b[1] - ny} L ${a[0] - nx} ${a[1] - ny} Z"/>`; };
    const id = 'ct' + (++nClip);
    const clip = `<clipPath id="${id}"><rect x="0" y="0" width="800" height="${CY - 108}"/>${seg(sh, el)}${seg(el, m)}<circle cx="${el[0]}" cy="${el[1]}" r="${w}"/><circle cx="${m[0]}" cy="${m[1]}" r="${w * 1.6}"/></clipPath>`;
    let s = pared(op.pared || '#e3f2fd', '#cfd8dc') + (op.fondo || '');
    s += grupo(c, [60, 140, 220, 300], 0.95, { boca: 'sonrisa' });
    s += camillaT() + tumbadoP(c, oP) + (op.paciente ? op.paciente(c, oP) : '');
    s += `<defs>${clip}</defs><g clip-path="url(#${id})"><g class="pj" transform="translate(${sx},${S2}) scale(${-ks},${ks})">${AV.dibujar(san, { boca: 'sonrisa', alcanza: { der: { to: lt, anim: op.animMano } } })}</g></g>${op.instrumento ? op.instrumento(to, m, c) : ''}`;
    return s + (op.encima ? op.encima(to, m, c) : '');
  }
  // Monitor en la pared (ecografía: imagen gris en abanico; electro: la línea del corazón)
  const monitor = (x, y, dentro) => `<rect x="${x - 90}" y="${y}" width="180" height="110" rx="10" fill="#263238"/><rect x="${x - 80}" y="${y + 10}" width="160" height="90" rx="4" fill="#111"/>${dentro}`;
  const abanico = (x, y) => `<path d="M ${x} ${y + 14} L ${x - 60} ${y + 92} A 96 96 0 0 0 ${x + 60} ${y + 92} Z" fill="#555"/>` +
    `<g opacity="0.8"><ellipse cx="${x - 8}" cy="${y + 62}" rx="20" ry="12" fill="#222"><animate attributeName="cx" values="${x - 14};${x + 6};${x - 14}" dur="3s" repeatCount="indefinite"/></ellipse>` +
    `<path d="M ${x - 40} ${y + 80} q 20 -10 40 0 t 40 0" stroke="#999" stroke-width="3" fill="none"><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3s" repeatCount="indefinite"/></path></g>`;
  const latido = (x, y, w = 150) => { const d = `M ${x - w / 2} ${y} h 30 l 8 -6 l 8 6 h 8 l 6 -34 l 8 54 l 6 -20 h 14 l 10 -8 l 10 8 h ${w - 116}`;
    return `<path d="${d}" stroke="#7CFC9A" stroke-width="3" fill="none" stroke-dasharray="${w * 2}" stroke-dashoffset="${w * 2}"><animate attributeName="stroke-dashoffset" values="${w * 2};0" dur="1.6s" repeatCount="indefinite"/></path>`; };
  const gelBote = (x, y) => `<g transform="translate(${x},${y}) rotate(-140)"><rect x="-10" y="-30" width="20" height="40" rx="6" fill="#4fc3f7" stroke="#0288d1" stroke-width="2"/><path d="M -4 10 L 0 22 L 4 10 Z" fill="#0288d1"/></g>`;
  const sonda = (to, m) => `<line x1="${m[0]}" y1="${m[1]}" x2="${to[0]}" y2="${to[1] - 4}" stroke="#eceff1" stroke-width="12" stroke-linecap="round"/><rect x="${to[0] - 12}" y="${to[1] - 10}" width="24" height="12" rx="5" fill="#455a64"/>` + tubo([to[0], to[1] - 10], [150, 152], '#455a64', 3);
  const pegatinas = (c, o, vals) => [[-0.25, 0.2], [0.25, 0.2], [-0.35, 0.45], [0, 0.5], [0.3, 0.55], [0.45, 0.75]].map(([fx, fy], i) => {
    const g = AV.geometria(c.prota, o); const p = ptT(c, o, [g.tw * fx, g.shY + g.torso * fy]);
    return `<g opacity="${vals ? 0 : 1}"><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#fff" stroke="#90a4ae" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#b0bec5"/>${vals ? opac(vals(i), `0;${(0.1 + i * 0.12).toFixed(2)};1`, 5) : ''}</g>`; }).join('');
  const cablesEcg = (c, o) => [[-0.25, 0.2], [0.25, 0.2], [-0.35, 0.45], [0, 0.5], [0.3, 0.55], [0.45, 0.75]].map(([fx, fy], i) => {
    const g = AV.geometria(c.prota, o); const p = ptT(c, o, [g.tw * fx, g.shY + g.torso * fy]);
    return tubo(p, [150, 152], ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#212121'][i], 2.5); }).join('');
  const pinzas = (c, o) => { const g = AV.geometria(c.prota, o);
    return [[g.tw + g.aw * 0.5, g.shY + g.armL], [-(g.tw + g.aw * 0.5), g.shY + g.armL], [g.tw * 0.4, -12], [-g.tw * 0.4, -12]].map((q) => { const p = ptT(c, o, q); return `<rect x="${p[0] - 9}" y="${p[1] - 7}" width="18" height="14" rx="4" fill="#ef5350" stroke="#b71c1c" stroke-width="2"/>`; }).join(''); };

  Object.assign(E, {
    // ----- Radiografía -----
    rx_sala: {
      t: 'La sala de rayos', i: '🦴',
      txt: (c) => `Entramos en la sala de la radiografía. Hay una máquina grande que hace fotos de los huesos. No toca y no duele.`,
      d: (c) => pared('#eceff1', '#b0bec5') + `<rect x="430" y="70" width="150" height="360" rx="8" fill="#cfd8dc" stroke="#78909c" stroke-width="4"/><rect x="660" y="40" width="20" height="120" fill="#78909c"/><rect x="600" y="160" width="130" height="80" rx="10" fill="#eceff1" stroke="#546e7a" stroke-width="4"/><circle cx="612" cy="200" r="14" fill="#ffeb3b"/>` +
        `<g class="a-flota">${ICO.en('bone', 505, 150, 60, '#78909c', '#fff')}</g>` + familia(c, 260, 1.1, {}, { boca: 'sonrisa' }),
    },
    rx_metal: {
      t: 'Fuera cosas de metal', i: '🦴',
      txt: (c) => `${quien(c)} se quita lo que tenga metal: el cinturón, las cadenas o las horquillas. Se dejan en una cajita y luego se recogen.`,
      d: (c) => pared('#eceff1', '#b0bec5') + `<rect x="470" y="330" width="170" height="18" rx="4" fill="#b0bec5"/><rect x="490" y="348" width="10" height="92" fill="#90a4ae"/><rect x="610" y="348" width="10" height="92" fill="#90a4ae"/>` +
        `<rect x="500" y="300" width="110" height="30" rx="6" fill="#fff" stroke="#90a4ae" stroke-width="3"/>` +
        `<g>${mueve('-160 -60;0 0;0 0', '0;0.5;1', 3)}<rect x="520" y="306" width="40" height="8" rx="3" fill="#8d6e63"/><rect x="552" y="302" width="12" height="16" rx="2" fill="none" stroke="#bdbdbd" stroke-width="3"/></g>` +
        `<g>${mueve('-150 -90;-150 -90;0 0;0 0', '0;0.4;0.8;1', 3)}<circle cx="590" cy="312" r="7" fill="none" stroke="#ffd54f" stroke-width="3"/></g>` +
        familia(c, 300, 1.15, {}, { boca: 'tranquila', brazo: 'extendido' }) + bocadillo(560, 80, 'a la cajita', 160),
    },
    rx_placa: {
      t: 'Junto a la placa', i: '🦴',
      txt: (c) => `${nom(c.enf, 'La técnica')} le pone junto a la placa y le dice cómo colocarse. ${acs(c).length ? nombresAcomp(c) + ' puede quedarse con un delantal especial que pesa.' : ''}`,
      d: (c) => pared('#eceff1', '#b0bec5') + `<rect x="250" y="70" width="150" height="360" rx="8" fill="#cfd8dc" stroke="#78909c" stroke-width="4"/>` +
        per(c.prota, 325, 1.25, { boca: 'tranquila' }) +
        (acs(c)[0] ? per(acs(c)[0], 110, 1.1, { boca: 'sonrisa' }) + (() => { const g = AV.geometria(acs(c)[0], {}); return `<rect x="${110 - g.tw * 1.25}" y="${S + g.shY * 1.1}" width="${g.tw * 2.5}" height="${(g.torso + g.legF * 0.45) * 1.1}" rx="12" fill="#5c6bc0" opacity="0.92"/>`; })() : '') +
        per(c.enf, 520, 1.15, { boca: 'sonrisa', brazo: 'saluda' }, true) + bocadillo(600, 80, 'pegado a la placa', 220),
    },
    rx_quieto: {
      t: 'Quieto como una estatua', i: '🦴',
      txt: (c) => `${nom(c.enf, 'La técnica')} sale un momento. Cuenta 3, 2, 1 y la máquina hace la foto. ${quien(c)} se queda quieto como una estatua. No duele.`,
      d: (c) => E.radiografia.d(c),
    },
    rx_foto: {
      t: 'La foto de los huesos', i: '🦴',
      txt: (c) => `¡Ya está! En el ordenador sale la foto de los huesos de ${quien(c)}.`,
      d: (c) => { const g = AV.geometria(c.prota, {});
        return pared('#eceff1', '#b0bec5') + `<rect x="430" y="110" width="260" height="190" rx="12" fill="#263238"/><rect x="444" y="124" width="232" height="162" fill="#0d1b24"/><rect x="545" y="300" width="30" height="40" fill="#455a64"/><rect x="500" y="340" width="120" height="12" rx="4" fill="#455a64"/>` +
          `<g transform="translate(560,282) scale(0.42)" fill="none" stroke="#e3f2fd" stroke-width="7"><circle cx="0" cy="${g.headY}" r="${g.r * 0.8}"/><line x1="0" y1="${g.shY}" x2="0" y2="${g.hipY}"/>${[0.15, 0.3, 0.45, 0.6].map((f) => `<path d="M ${-g.tw} ${g.shY + g.torso * f + 8} Q 0 ${g.shY + g.torso * f - 8} ${g.tw} ${g.shY + g.torso * f + 8}"/>`).join('')}<line x1="${-g.tw * 0.4}" y1="${g.hipY}" x2="${-g.tw * 0.4}" y2="0"/><line x1="${g.tw * 0.4}" y1="${g.hipY}" x2="${g.tw * 0.4}" y2="0"/></g>` +
          familia(c, 240, 1.15, { boca: 'feliz' }, { boca: 'feliz' }) + `<g class="a-chispa">${estrellaD(720, 90, 22)}</g>`; },
    },
    // ----- Ecografía -----
    eco_tumba: {
      t: 'Me tumbo en la camilla', i: '🛏️',
      txt: (c) => `La sala de la ecografía tiene poca luz. ${quien(c)} se tumba en la camilla boca arriba y se sube la camiseta.`,
      d: (c) => salaTumbado(c, { pared: '#c5cae9', to: (cx, o) => barrigaT(cx, o), fondo: monitor(150, 40, ''), encima: () => bocadillo(560, 80, 'boca arriba', 170) }),
    },
    eco_gel: {
      t: 'El gel frío', i: '💧',
      txt: (c) => `${nom(c.med, 'La doctora')} pone un gel en la barriga. Está frío y pringoso, pero no duele.`,
      d: (c) => salaTumbado(c, { pared: '#c5cae9', to: (cx, o) => { const b = barrigaT(cx, o); return [b[0] + 6, b[1] - 34]; }, fondo: monitor(150, 40, ''),
        paciente: (cx, o) => { const b = barrigaT(cx, o); return `<ellipse cx="${b[0]}" cy="${b[1]}" rx="18" ry="10" fill="#b3e5fc" opacity="0"><animate attributeName="opacity" values="0;0.95;0.95" keyTimes="0;0.4;1" dur="3s" repeatCount="indefinite"/></ellipse>`; },
        instrumento: (to) => gelBote(to[0] - 2, to[1] + 4),
        encima: () => `<g class="a-flota">${ICO.en('snowflake', 560, 92, 36, '#4fa3e0', '#fff')}</g>` + rotulo(590, 104, 'fresquito', '#1e88e5', '1;1', '0;1', 3, 32) }),
    },
    eco_sonda: {
      t: 'La sonda en la barriga', i: '🩻',
      txt: (c) => `Pasa la sonda por la barriga, apretando un poco. En la pantalla salen fotos de dentro, en gris. ${quien(c)} puede mirarlas.`,
      d: (c) => salaTumbado(c, { pared: '#c5cae9', to: (cx, o) => barrigaT(cx, o), animMano: undefined, fondo: monitor(150, 40, abanico(150, 40)),
        paciente: (cx, o) => { const b = barrigaT(cx, o); return `<ellipse cx="${b[0]}" cy="${b[1]}" rx="20" ry="11" fill="#b3e5fc" opacity="0.9"/>`; },
        instrumento: sonda, encima: () => bocadillo(570, 80, 'mira la pantalla', 210) }),
    },
    eco_aguanta: {
      t: 'Cojo aire y aguanto', i: '⏸',
      txt: (c) => `A veces dice: «coge aire y aguanta». ${quien(c)} aguanta un momento: 1, 2, 3. Luego respira normal.`,
      d: (c) => salaTumbado(c, { pared: '#c5cae9', boca: 'tapada', to: (cx, o) => barrigaT(cx, o), fondo: monitor(150, 40, abanico(150, 40)), instrumento: sonda,
        encima: () => ['1', '2', '3'].map((t, i) => `<text x="${450 + i * 50}" y="106" font-size="44" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;0;0', `0;${0.15 + i * 0.2};0.75;1`, 5)}</text>`).join('') + rotulo(450, 106, '¡ya, respira!', '#27ae60', '0;1;0', '0;0.75;1', 5, 34) }),
    },
    eco_limpia: {
      t: 'Me limpio el gel', i: '⭐',
      txt: (c) => `¡Ya está! Le dan un papel para limpiar el gel de la barriga. ${quien(c)} lo ha hecho muy bien.`,
      d: (c) => salaTumbado(c, { pared: '#c5cae9', boca: 'sonrisa', to: (cx, o) => barrigaT(cx, o), animMano: 'frota', fondo: monitor(150, 40, ''),
        instrumento: (to) => `<rect x="${to[0] - 18}" y="${to[1] - 14}" width="36" height="26" rx="4" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`,
        encima: () => `<g class="a-chispa">${estrellaD(560, 90, 24)}</g>` + rotulo(600, 104, '¡muy bien!', '#27ae60', '1;1', '0;1', 3, 34) }),
    },
    // ----- Electrocardiograma -----
    ecg_tumba: {
      t: 'Me tumbo para el electro', i: '🛏️',
      txt: (c) => `Para el electro, ${quien(c)} se tumba en la camilla y se quita o se sube la camiseta. También se suben un poco los pantalones.`,
      d: (c) => salaTumbado(c, { sanitario: 'enf', to: (cx, o) => pechoT(cx, o), fondo: monitor(150, 40, ''), encima: () => bocadillo(560, 80, 'boca arriba', 170) }),
    },
    ecg_pegatinas: {
      t: 'Las pegatinas', i: '💓',
      txt: (c) => `${nom(c.enf, 'La enfermera')} pega unas pegatinas frías en el pecho y pone unas pinzas en los brazos y las piernas. No duele.`,
      d: (c) => salaTumbado(c, { sanitario: 'enf', to: (cx, o) => pechoT(cx, o, 0.3), fondo: monitor(150, 40, ''),
        paciente: (cx, o) => pegatinas(cx, o, () => '0;1;1') + pinzas(cx, o),
        encima: () => `<g class="a-flota">${ICO.en('snowflake', 490, 92, 34, '#4fa3e0', '#fff')}</g>` + rotulo(520, 104, 'pegatinas frías', '#1e88e5', '1;1', '0;1', 3, 30) }),
    },
    ecg_quieto: {
      t: 'Quieto y callado', i: '💓',
      txt: (c) => `Se ponen los cables. ${quien(c)} se queda quieto y sin hablar un ratito. La máquina dibuja cómo late su corazón.`,
      d: (c) => salaTumbado(c, { sanitario: 'enf', to: (cx, o) => pechoT(cx, o, 0.5), fondo: monitor(150, 40, latido(150, 95)),
        paciente: (cx, o) => cablesEcg(cx, o) + pegatinas(cx, o) + pinzas(cx, o),
        encima: () => `<g>${corazonD(745, 100, 18)}<animate attributeName="opacity" values="1;0.35;1" dur="0.9s" repeatCount="indefinite"/></g>` + bocadillo(590, 80, 'quieto y callado', 210) }),
    },
    ecg_quitar: {
      t: 'Quitan las pegatinas', i: '⭐',
      txt: (c) => `Quita las pegatinas. Tira un poquito, como una tirita. ¡Ya está! ${quien(c)} lo ha hecho muy bien.`,
      d: (c) => salaTumbado(c, { sanitario: 'enf', boca: 'sonrisa', to: (cx, o) => pechoT(cx, o, 0.3), fondo: monitor(150, 40, ''),
        paciente: (cx, o) => pegatinas(cx, o, (i) => '1;0;0'),
        encima: () => `<g class="a-chispa">${estrellaD(560, 90, 24)}</g>` + rotulo(600, 104, '¡ya está!', '#27ae60', '1;1', '0;1', 3, 34) }),
    },
  });


  // ---------- Espirometría ----------
  const espirometro = `<rect x="600" y="300" width="150" height="16" rx="4" fill="#b0bec5"/><rect x="615" y="316" width="10" height="124" fill="#90a4ae"/><rect x="725" y="316" width="10" height="124" fill="#90a4ae"/>` +
    `<rect x="610" y="190" width="130" height="100" rx="10" fill="#263238"/><rect x="620" y="200" width="110" height="80" rx="4" fill="#0d1b24"/><path d="M628 270 L628 270" stroke="#7CFC9A"/>`;
  const curvaFlujo = `<path d="M630 272 L642 212 Q 650 206 660 222 L 720 270" stroke="#7CFC9A" stroke-width="3" fill="none" stroke-dasharray="220" stroke-dashoffset="220"><animate attributeName="stroke-dashoffset" values="220;220;0;0" keyTimes="0;0.35;0.75;1" dur="5s" repeatCount="indefinite"/></path>`;
  const narizP = (o, cx) => [o[0], o[1] - AV.puntos(cx.prota, { pose: 'sentado' }).r * 1.3 * 0.31];
  // Pinza de nariz pequeña y suave: dos almohadillas a los lados de la punta de la nariz y un arco fino por arriba
  // (antes era una barra naranja entre los ojos que parecía un ceño fruncido).
  const pinzaNariz = (n) => `<g transform="translate(${n[0]},${n[1]})"><path d="M -7 2 Q 0 -9 7 2" stroke="#5c9fd6" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="-7" cy="3" rx="3" ry="4" fill="#bbdefb" stroke="#5c9fd6" stroke-width="1.5"/><ellipse cx="7" cy="3" rx="3" ry="4" fill="#bbdefb" stroke="#5c9fd6" stroke-width="1.5"/></g>`;
  const boquilla = (o) => `<rect x="${o[0] - 2}" y="${o[1] - 6}" width="30" height="12" rx="5" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/>` + tubo([o[0] + 28, o[1]], [612, 250], '#90a4ae', 7);
  const ESPI = { objetivo: 'boca', sanitario: 'enf', pared: '#e8f5e9', fondo: espirometro };

  // ---------- TAC y resonancia: el paciente tumbado en una mesa que entra en la máquina ----------
  const mesaEsc = () => `<path d="M ${BX0} ${CY} L ${BX0 + 40} ${CY - 110} L ${BX1 + 40} ${CY - 110} L ${BX1} ${CY} Z" fill="#f5f5f5" stroke="#b0bec5" stroke-width="3"/>` +
    `<rect x="${BX0}" y="${CY}" width="${BX1 - BX0}" height="16" rx="5" fill="#90a4ae"/>` +
    `<path d="M ${BX1 - 70} ${CY - 18} L ${BX1 - 44} ${CY - 92} L ${BX1 + 18} ${CY - 92} L ${BX1 - 8} ${CY - 18} Z" fill="#ffffff" stroke="#cfd8dc" stroke-width="3"/>`;
  const cascos = (c, o) => { const h = ptT(c, o, 'cabeza'), r = AV.puntos(c.prota, o).r * KT;
    return `<path d="M ${h[0] - r * 1.02} ${h[1]} A ${r * 1.05} ${r * 1.1} 0 0 1 ${h[0] + r * 1.02} ${h[1]}" stroke="#37474f" stroke-width="7" fill="none"/><rect x="${h[0] - r * 1.18}" y="${h[1] - 12}" width="16" height="28" rx="6" fill="#455a64"/><rect x="${h[0] + r * 1.18 - 16}" y="${h[1] - 12}" width="16" height="28" rx="6" fill="#455a64"/>`; };
  function escaner(c, op) {
    const rm = op.tipo === 'rm';
    const oP = { boca: op.boca || 'tranquila', ...(op.oP || {}) };
    let s = pared(rm ? '#e8eaf6' : '#eceff1', '#cfd8dc');
    s += grupo(c, [60, 140, 220, 300], 0.95, { boca: 'sonrisa' });
    s += `<rect x="${BX0 + 60}" y="${CY + 16}" width="${BX1 - BX0 - 60}" height="${S - CY - 16}" rx="8" fill="#cfd8dc" stroke="#b0bec5" stroke-width="3"/>`;
    if (rm) s += `<ellipse cx="600" cy="${CY - 70}" rx="34" ry="130" fill="#37474f"/>`;
    const dx = op.dentro === undefined ? 0 : op.dentro;
    const anim = op.mueve ? `<animateTransform attributeName="transform" type="translate" values="0 0;${op.mueve} 0;${op.mueve} 0;0 0" keyTimes="0;0.35;0.75;1" dur="9s" repeatCount="indefinite"/>` : '';
    s += `<g transform="translate(${dx},0)">${anim}${mesaEsc()}${tumbadoP(c, oP)}${op.cascos ? cascos(c, oP) : ''}${op.paciente ? op.paciente(c, oP) : ''}</g>`;
    s += rm
      ? `<rect x="600" y="${CY - 210}" width="200" height="${S - CY + 210}" fill="#eceff1" stroke="#90a4ae" stroke-width="4"/><path d="M600 ${CY - 210} h200" stroke="#5c6bc0" stroke-width="14"/><text x="700" y="${CY - 120}" text-anchor="middle" font-size="22" font-weight="800" fill="#5c6bc0" font-family="system-ui">RM</text>`
      : `<rect x="610" y="${CY - 230}" width="90" height="${S - CY + 230}" rx="40" fill="#eceff1" stroke="#90a4ae" stroke-width="4"/><circle cx="655" cy="${CY - 160}" r="14" fill="#4fc3f7"><animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite"/></circle><text x="655" y="${CY - 110}" text-anchor="middle" font-size="22" font-weight="800" fill="#546e7a" font-family="system-ui">TAC</text>`;
    return s + (op.encima ? op.encima(c, oP) : '');
  }
  const ruido = (t, col, x0 = 330, dur = 1.2, y0 = 80) => [0, 1, 2].map((i) => `<text x="${x0 + i * 90}" y="${y0 + (i % 2) * 34}" font-size="30" font-weight="900" fill="${col}" font-family="system-ui" opacity="0">${t}<animate attributeName="opacity" values="0;1;0" dur="${dur}s" begin="${(i * dur / 3).toFixed(2)}s" repeatCount="indefinite"/></text>`).join('');

  Object.assign(E, {
    // ----- Espirometría -----
    espi_sienta: {
      t: 'La prueba de soplar', i: '🫁',
      txt: (c) => `${quien(c)} se sienta delante de una máquina para soplar. ${nom(c.enf, 'La enfermera')} le explica qué hay que hacer. No duele.`,
      d: (c) => exploracion(c, { ...ESPI, agarre: [60, 30], instrumento: () => '', encima: () => bocadillo(470, 80, 'es soplar', 150) }),
    },
    espi_pinza: {
      t: 'La pinza en la nariz', i: '👃',
      txt: (c) => `Pone una pinza blandita en la nariz para que el aire no se escape por ahí. Aprieta un poco, pero no duele.`,
      d: (c) => exploracion(c, { ...ESPI, boca: 'feliz', agarre: [20, -10], paciente: (o, cx) => pinzaNariz(narizP(o, cx)), instrumento: () => '', encima: () => bocadillo(470, 80, 'aire por la boca', 210) }),
    },
    espi_boquilla: {
      t: 'La boquilla', i: '👄',
      txt: (c) => `${quien(c)} mete la boquilla en la boca y aprieta bien los labios, como con una pajita.`,
      d: (c) => exploracion(c, { ...ESPI, boca: 'abierta', agarre: [44, 6], paciente: (o, cx) => pinzaNariz(narizP(o, cx)) + boquilla(o), instrumento: () => '', encima: () => bocadillo(470, 80, 'labios apretados', 210) }),
    },
    espi_sopla: {
      t: 'Cojo aire y soplo fuerte', i: '💨',
      txt: (c) => `Coge todo el aire que pueda y sopla muy fuerte y muy largo, hasta vaciarse. ${nom(c.enf, 'La enfermera')} anima: «¡más, más, más!».`,
      d: (c) => exploracion(c, { ...ESPI, boca: 'abierta', agarre: [60, 30], envuelve: respira(5), paciente: (o, cx) => pinzaNariz(narizP(o, cx)) + boquilla(o), instrumento: () => '',
        encima: () => curvaFlujo + rotulo(380, 100, 'coge mucho aire…', '#1e88e5', '1;0;0', '0;0.35;1', 5, 32) + rotulo(380, 100, '¡sopla fuerte! ¡más, más!', '#e94f37', '0;1;0', '0;0.35;0.9', 5, 32) }),
    },
    espi_repite: {
      t: 'Otra vez (3 veces)', i: '🔁',
      txt: (c) => `Se repite unas 3 veces para que salga bien. Entre una y otra se descansa. ¡${quien(c)} lo ha hecho genial!`,
      d: (c) => exploracion(c, { ...ESPI, boca: 'feliz', agarre: [60, 30], paciente: (o, cx) => pinzaNariz(narizP(o, cx)), instrumento: () => '',
        encima: () => [0, 1, 2].map((i) => `<g opacity="0">${ICO.en('circle-check', 420 + i * 70, 96, 46, '#fff', '#2e8b57')}${opac('0;1;1', `0;${0.2 + i * 0.25};1`, 4)}</g>`).join('') + `<g class="a-chispa">${estrellaD(660, 96, 24)}</g>` }),
    },
    // ----- TAC -----
    tac_sala: {
      t: 'La máquina del TAC', i: '🩻',
      txt: (c) => `El TAC es una máquina con un aro grande. ${quien(c)} se tumba en una camilla que entra y sale del aro. No toca y no duele.`,
      d: (c) => escaner(c, { tipo: 'tac', boca: 'sonrisa', encima: () => bocadillo(420, 80, 'un aro grande', 180) }),
    },
    tac_via: {
      t: 'A veces, un líquido por el brazo', i: '💉',
      txt: (c) => `A veces ponen un líquido especial por una vía en el brazo para que la foto salga mejor. Se nota un calorcito por el cuerpo y se pasa enseguida.`,
      d: (c) => exploracion(c, { ...SANG, paciente: (o) => tirita(o), instrumento: (o) => tubo([o[0], o[1]], [700, 120], '#90caf9', 4) + `<rect x="680" y="70" width="40" height="56" rx="8" fill="#e3f2fd" stroke="#64b5f6" stroke-width="3"/>`,
        encima: () => `<g class="a-flota">${ICO.en('flame', 420, 92, 36, '#f2994a', '#fff')}</g>` + rotulo(450, 104, 'calorcito', '#f2994a', '1;1', '0;1', 4, 32) }),
    },
    tac_dentro: {
      t: 'Entro en el aro', i: '🩻',
      txt: (c) => `La camilla entra despacio en el aro y vuelve a salir. Hace un ruido suave, «zummm». ${quien(c)} se queda muy quieto. Dura poquito.`,
      d: (c) => escaner(c, { tipo: 'tac', mueve: 150, encima: () => ruido('zummm', '#78909c') + bocadillo(300, 160, 'quieto', 120) }),
    },
    tac_aguanta: {
      t: 'Cojo aire y aguanto', i: '⏸',
      txt: (c) => `Una voz dice: «coge aire y no respires». ${quien(c)} aguanta un momento: 1, 2, 3. Luego respira normal.`,
      d: (c) => escaner(c, { tipo: 'tac', boca: 'tapada', dentro: 150, encima: () => ['1', '2', '3'].map((t, i) => `<text x="${300 + i * 50}" y="106" font-size="44" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;0;0', `0;${0.15 + i * 0.2};0.75;1`, 5)}</text>`).join('') + rotulo(300, 106, '¡ya, respira!', '#27ae60', '0;1;0', '0;0.75;1', 5, 34) }),
    },
    tac_fin: {
      t: '¡Ya está!', i: '⭐',
      txt: (c) => `La camilla sale del aro. ¡Ya está! ${quien(c)} se levanta. Lo ha hecho muy bien.`,
      d: (c) => escaner(c, { tipo: 'tac', boca: 'feliz', encima: () => `<g class="a-chispa">${estrellaD(330, 90, 26)}</g>` + rotulo(370, 104, '¡muy bien!', '#27ae60', '1;1', '0;1', 3, 36) }),
    },
    // ----- Resonancia -----
    rm_metal: {
      t: 'Fuera todo el metal', i: '🧲',
      txt: (c) => `La resonancia es un imán muy grande: no puede entrar nada de metal. ${quien(c)} se quita el cinturón, las horquillas, los pendientes… y se deja fuera el móvil y la tablet.`,
      d: (c) => E.rx_metal.d(c),
    },
    rm_cascos: {
      t: 'Me pongo los cascos', i: '🎧',
      txt: (c) => `${quien(c)} se tumba en la camilla. Le ponen unos cascos porque la máquina hace mucho ruido. Le dan una pera: si la aprieta, vienen enseguida.`,
      d: (c) => escaner(c, { tipo: 'rm', cascos: true, boca: 'sonrisa', encima: () => bocadillo(360, 80, 'cascos para el ruido', 240) }),
    },
    rm_dentro: {
      t: 'Dentro del túnel', i: '🧲',
      txt: (c) => `La camilla entra en un túnel. La máquina hace mucho ruido: «tac, tac, tac», «bum, bum». Es normal. ${quien(c)} se queda muy quieto, como dormido.`,
      d: (c) => escaner(c, { tipo: 'rm', cascos: true, dentro: 190, encima: () => ruido('tac tac', '#5c6bc0', 280, 0.9, 60) + ruido('bum', '#e94f37', 300, 1.6, 150) }),
    },
    rm_espera: {
      t: 'Dura un ratito largo', i: '⏳',
      txt: (c) => `Dura un rato largo, como un capítulo de dibujos. ${acs(c).length ? nombresAcomp(c) + ' está cerca.' : ''} La técnica habla por un altavoz y dice cuánto falta.`,
      d: (c) => escaner(c, { tipo: 'rm', cascos: true, dentro: 190, encima: () => reloj(330, 96) + bocadillo(470, 80, '¡ya falta poco!', 200) }),
    },
    rm_fin: {
      t: '¡Ya está!', i: '⭐',
      txt: (c) => `La camilla sale del túnel y le quitan los cascos. ¡Ya está! ${quien(c)} ha sido muy valiente.`,
      d: (c) => escaner(c, { tipo: 'rm', boca: 'feliz', encima: () => `<g class="a-chispa">${estrellaD(330, 90, 26)}</g>` + rotulo(370, 104, '¡valiente!', '#27ae60', '1;1', '0;1', 3, 36) }),
    },
  });

  // ---------- Dentista (limpieza y empaste) ----------
  // El paciente en el sillón del dentista; la dentista (el personaje «médico», con mascarilla) en su taburete.
  const conMascarilla = (c) => Object.assign({}, c, { med: Object.assign({}, c.med, { acc: Object.assign({}, (c.med && c.med.acc) || {}, { mascarilla: true, fonendo: false }) }) });
  const dentistaN = 'la dentista';
  const sillonDental = (c) => {
    const kp = 1.3, x = 300, y = asientoY(c.prota, kp), g = AV.geometria(c.prota, { pose: 'sentado' });
    const yHom = S + g.shY * kp, yCab = S + g.headY * kp, col = '#26a69a', colO = '#1f8a80';
    return `<rect x="${x - 10}" y="${y + 10}" width="20" height="${S - y - 14}" fill="#b0bec5"/><rect x="${x - 70}" y="${S - 10}" width="140" height="10" rx="5" fill="#90a4ae"/>` +
      `<rect x="${x - 60}" y="${yHom - 26}" width="120" height="${y - yHom + 30}" rx="22" fill="${colO}"/>` +
      `<rect x="${x - 34}" y="${yCab - 16}" width="68" height="${Math.max(30, yHom - yCab - 6)}" rx="18" fill="${col}"/>` +
      `<rect x="${x - 82}" y="${y - 8}" width="164" height="22" rx="11" fill="${col}"/>` +
      // escupidera y vaso
      `<rect x="200" y="${y - 6}" width="8" height="${S - y + 6}" fill="#b0bec5"/><ellipse cx="204" cy="${y - 12}" rx="26" ry="10" fill="#eceff1" stroke="#b0bec5" stroke-width="3"/><ellipse cx="204" cy="${y - 14}" rx="15" ry="5" fill="#b3e5fc"/>` +
      // lámpara del techo
      `<path d="M 520 0 L 520 40 Q 520 70 470 76" stroke="#90a4ae" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(450,84) rotate(20)"><rect x="-34" y="-14" width="68" height="28" rx="12" fill="#eceff1" stroke="#90a4ae" stroke-width="3"/><rect x="-24" y="6" width="48" height="8" rx="4" fill="#fff59d"/></g>`;
  };
  const DENT = { objetivo: 'boca', boca: 'abierta', agarre: [34, 8], pared: '#e0f7fa' };
  const dentista = (c, op) => exploracion(conMascarilla(c), Object.assign({}, DENT, { fondo: '', asiento: sillonDental }, op));
  const mango = (m, p, col = '#cfd8dc', w = 6) => `<line x1="${m[0]}" y1="${m[1]}" x2="${p[0]}" y2="${p[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const espejito = (m, o) => mango(m, [o[0] + 9, o[1] + 1]) + `<circle cx="${o[0] + 6}" cy="${o[1]}" r="6" fill="#e3f2fd" stroke="#90a4ae" stroke-width="2"/>`;
  const luzLampara = (o) => `<path d="M 436 96 L ${o[0] - 10} ${o[1] - 8} L ${o[0] + 12} ${o[1] + 8} L 462 98 Z" fill="#fff59d" opacity="0.35"><animate attributeName="opacity" values="0.25;0.45;0.25" dur="2s" repeatCount="indefinite"/></path>`;
  const ruidito = (x, y, t, col) => `<text x="${x}" y="${y}" font-size="30" font-weight="900" fill="${col}" font-family="system-ui" opacity="0">${t}<animate attributeName="opacity" values="0;1;0" dur="1s" repeatCount="indefinite"/></text>`;

  Object.assign(E, {
    den_sillon: {
      t: 'El sillón del dentista', i: '🦷',
      txt: (c) => `${quien(c)} se sienta en el sillón del dentista. El sillón se mueve despacio hacia atrás. Arriba hay una luz.`,
      d: (c) => dentista(c, { boca: 'sonrisa', agarre: [70, 40], instrumento: () => '', encima: () => bocadillo(640, 170, 'el sillón se mueve', 230) }),
    },
    den_espejo: {
      t: 'La luz y el espejito', i: '🔦',
      txt: (c) => `${quien(c)} abre la boca grande. ${dentistaN.replace(/^./, (x) => x.toUpperCase())} mira los dientes con un espejito pequeño. No duele.`,
      d: (c) => dentista(c, { instrumento: (o, m) => espejito(m, o), encima: (o) => luzLampara(o) + bocadillo(650, 170, 'boca grande', 170) }),
    },
    den_limpia: {
      t: 'Limpian los dientes', i: '🪥',
      txt: (c) => `Limpian los dientes con un cepillito que da vueltas. Hace «zzzz» y hace cosquillas. Sale un poco de agua.`,
      d: (c) => dentista(c, { animMano: 'frota',
        instrumento: (o, m) => mango(m, [o[0] + 8, o[1] + 2], '#eceff1', 7) + `<g transform="translate(${o[0] + 6},${o[1] + 2})"><circle r="5" fill="#4fc3f7"/><path d="M -5 0 L 5 0 M 0 -5 L 0 5" stroke="#fff" stroke-width="2">${mueve('0;360', '0;1', 0.6, 'rotate')}</path></g>`,
        encima: (o) => luzLampara(o) + ruidito(560, 70, 'zzzz', '#0288d1') + rotulo(560, 120, 'cosquillas', '#26a69a', '1;1', '0;1', 4, 28) }),
    },
    den_aspira: {
      t: 'El tubito que sorbe el agua', i: '💧',
      txt: (c) => `Ponen un tubito en la boca que sorbe el agua, como una pajita. Hace un ruido: «sssss». ${quien(c)} sigue con la boca abierta.`,
      d: (c) => dentista(c, { agarre: [30, 10],
        instrumento: (o, m) => mango(m, [o[0] + 8, o[1] + 2]) + tubo([o[0] - 6, o[1] + 4], [230, 330], '#eceff1', 7) + `<circle cx="${o[0] - 6}" cy="${o[1] + 4}" r="4" fill="#90a4ae"/>`,
        encima: (o) => luzLampara(o) + ruidito(560, 80, 'sssss', '#546e7a') }),
    },
    den_enjuaga: {
      t: 'Me enjuago', i: '🥤',
      txt: (c) => `${quien(c)} coge un vasito de agua, se enjuaga la boca y escupe en la pila. ¡Muy bien!`,
      d: (c) => dentista(c, { boca: 'sonrisa', agarre: [70, 40], instrumento: () => '',
        paciente: (o) => `<g>${mueve('0 0;0 0;-60 40;-60 40', '0;0.5;0.6;1', 4)}<g transform="translate(${o[0] - 30},${o[1] + 12})"><path d="M -10 -14 L 10 -14 L 7 14 L -7 14 Z" fill="#e1f5fe" stroke="#81d4fa" stroke-width="2"/><rect x="-8" y="-4" width="16" height="16" fill="#81d4fa" opacity="0.7"/></g></g>`,
        encima: () => bocadillo(640, 170, 'enjuaga y escupe', 220) }),
    },
    den_anestesia: {
      t: 'Dormir el diente', i: '💉',
      txt: (c) => `Para que no duela, ${dentistaN} duerme el diente. Primero pone una crema y luego un pinchacito pequeño. Después la boca se nota rara, como gorda. Es normal.`,
      d: (c) => dentista(c, {
        instrumento: (o) => `<g>${mueve('40 -14;40 -14;0 0;0 0', '0;0.3;0.45;1', 5)}<g transform="translate(${o[0] + 6},${o[1] + 2}) rotate(-15)"><rect x="0" y="-2" width="22" height="4" fill="#90a4ae"/><rect x="20" y="-8" width="36" height="16" rx="4" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/></g></g>`,
        encima: (o) => luzLampara(o) + `<g class="a-chispa">${estrellaD(560, 70, 26)}</g>` + ['1', '2', '3'].map((t, i) => `<text x="${600 + i * 50}" y="90" font-size="42" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;1;0', `0;${0.2 + i * 0.2};0.85;1`, 5)}</text>`).join('') }),
    },
    den_torno: {
      t: 'El cepillo que hace ruido', i: '🦷',
      txt: (c) => `${dentistaN.replace(/^./, (x) => x.toUpperCase())} quita lo malo del diente con un cepillo que hace mucho ruido: «iiiiii». Sale agua y el tubito la sorbe. No duele porque el diente está dormido.`,
      d: (c) => dentista(c, { agarre: [36, 6],
        instrumento: (o, m) => mango(m, [o[0] + 8, o[1] + 1], '#b0bec5', 9) + `<g transform="translate(${o[0] + 2},${o[1]})">${gotitas()}</g>` + tubo([o[0] - 6, o[1] + 6], [230, 330], '#eceff1', 7),
        encima: (o) => luzLampara(o) + ruidito(560, 80, 'iiiiii', '#e94f37') + rotulo(560, 130, 'no duele', '#27ae60', '1;1', '0;1', 4, 28) }),
    },
    den_empaste: {
      t: 'Rellenan el agujerito', i: '⭐',
      txt: (c) => `Ahora rellenan el agujerito del diente con una pasta blanca, como plastilina. Así el diente queda arreglado.`,
      d: (c) => dentista(c, {
        instrumento: (o, m) => mango(m, [o[0] + 8, o[1] + 1]) + `<ellipse cx="${o[0] + 5}" cy="${o[1] + 1}" rx="5" ry="3" fill="#fff" stroke="#cfd8dc"/>`,
        encima: (o) => luzLampara(o) + bocadillo(650, 170, 'pasta blanca', 180) }),
    },
    den_luz: {
      t: 'La luz azul', i: '💡',
      txt: (c) => `Con una luz azul la pasta se pone dura. ${quien(c)} se pone unas gafas de colores o cierra los ojos. Dura muy poco.`,
      d: (c) => dentista(Object.assign({}, c, { prota: Object.assign({}, c.prota, { acc: Object.assign({}, c.prota.acc || {}, { gafasSol: true }) }) }), { agarre: [36, 6],
        instrumento: (o, m) => mango(m, [o[0] + 10, o[1]], '#eceff1', 8) + `<circle cx="${o[0] + 4}" cy="${o[1]}" r="9" fill="#4fc3f7" opacity="0.8"><animate attributeName="r" values="6;12;6" dur="1s" repeatCount="indefinite"/></circle>`,
        encima: () => ['1', '2', '3'].map((t, i) => `<text x="${560 + i * 50}" y="90" font-size="42" font-weight="900" fill="#0288d1" font-family="system-ui" opacity="0">${t}${opac('0;1;1;0', `0;${0.2 + i * 0.2};0.85;1`, 5)}</text>`).join('') }),
    },
    den_muerde: {
      t: 'Muerdo el papel de colores', i: '😬',
      txt: (c) => `${quien(c)} muerde un papelito de colores para ver si el diente está bien. Luego aprieta los dientes y los mueve un poco.`,
      d: (c) => dentista(c, { boca: 'sonrisa',
        instrumento: (o, m) => mango(m, [o[0] + 12, o[1] + 2]) + `<rect x="${o[0] - 4}" y="${o[1] - 2}" width="18" height="6" rx="1" fill="#1e88e5"/><rect x="${o[0] - 4}" y="${o[1] - 2}" width="18" height="3" fill="#e53935"/>`,
        encima: () => bocadillo(660, 170, 'muerde', 130) }),
    },
    den_fin: {
      t: '¡Dientes limpios y fuertes!', i: '⭐',
      txt: (c) => `¡Ya está! ${quien(c)} se baja del sillón con los dientes limpios. Lo ha hecho muy bien.`,
      d: (c) => dentista(c, { boca: 'feliz', agarre: [70, 40], instrumento: () => '', encima: () => estrellas() + rotulo(520, 110, '¡muy bien!', '#27ae60', '1;1', '0;1', 3, 40) }),
    },
    den_dormida: {
      t: 'La boca sigue dormida un rato', i: '⏳',
      txt: (c) => `La boca sigue dormida un rato. Hay que tener cuidado de no morderse el labio ni la lengua, y esperar para comer hasta que se pase.`,
      d: (c) => pared('#fff8e1', '#d7c4a8') + ventana(560, 80) + reloj(400, 110) + per(c.prota, 260, 1.3, { boca: 'sonrisa' }) + grupo(c, [120, 60, 470, 540], 1.15, { boca: 'sonrisa' }) + bocadillo(520, 250, 'esperar para comer', 240),
    },
  });

  // ---------- Curar una herida (con o sin puntos) ----------
  const HER = { objetivo: 'codo', brazoP: 'extendido', sanitario: 'enf', camilla: true, pared: '#e0f2f1', agarre: [26, -10],
    fondo: `<rect x="600" y="120" width="150" height="110" rx="8" fill="#fff" stroke="#b0bec5" stroke-width="3"/><path d="M 615 150 h 120 M 615 180 h 120 M 615 210 h 120" stroke="#cfd8dc" stroke-width="4"/>` };
  const herida = (o, e) => {
    const x = o[0], y = o[1];
    const raja = `<path d="M ${x - 14} ${y + 2} Q ${x} ${y - 3} ${x + 14} ${y - 2}" stroke="${e === 'cosida' ? '#c97a6d' : '#c62828'}" stroke-width="${e === 'cosida' ? 2.5 : 4}" fill="none" stroke-linecap="round"/>`;
    if (e === 'tapada') return `<rect x="${x - 18}" y="${y - 12}" width="36" height="24" rx="3" fill="#fff" stroke="#b0bec5" stroke-width="2"/><rect x="${x - 24}" y="${y - 4}" width="48" height="8" fill="#f5f5f5" stroke="#cfd8dc" opacity="0.9"/>`;
    let s = e === 'abierta' ? `<ellipse cx="${x}" cy="${y}" rx="18" ry="9" fill="#ef9a9a" opacity="0.6"/>` : '';
    s += raja;
    if (e === 'cosida') s += [-9, -3, 3, 9].map((d) => `<path d="M ${x + d - 2} ${y - 6} L ${x + d + 2} ${y + 5}" stroke="#1a237e" stroke-width="2" stroke-linecap="round"/>`).join('');
    return s;
  };
  const her = (c, op) => exploracion(c, Object.assign({}, HER, op));
  Object.assign(E, {
    her_mira: {
      t: 'Miran la herida', i: '👀',
      txt: (c) => `${quien(c)} se sienta en la camilla y enseña la herida. ${nom(c.enf, 'La enfermera')} la mira con cuidado, sin tocar.`,
      d: (c) => her(c, { boca: 'sonrisa', agarre: [40, -30], instrumento: () => '', paciente: (o) => herida(o, 'abierta'), encima: () => bocadillo(470, 80, 'la miramos', 160) }),
    },
    her_lava: {
      t: 'Lavan con agua', i: '💧',
      txt: (c) => `Lavan la herida con agua limpia (suero). Está fresquita. Así sale la suciedad.`,
      d: (c) => her(c, { paciente: (o) => herida(o, 'abierta'),
        instrumento: (o, m) => `<rect x="${m[0] - 10}" y="${m[1] - 34}" width="20" height="34" rx="6" fill="#e1f5fe" stroke="#81d4fa" stroke-width="2"/><g transform="translate(${m[0] - 2},${m[1] + 2})">${gotitas()}</g>`,
        encima: () => `<g class="a-flota">${ICO.en('snowflake', 440, 90, 36, '#4fa3e0', '#fff')}</g>` + rotulo(470, 102, 'fresquito', '#1e88e5', '1;1', '0;1', 4, 30) }),
    },
    her_desinf: {
      t: 'Un líquido que limpia', i: '🧴',
      txt: (c) => `Ponen un líquido que mata los bichitos con una gasa. A veces pica un poquito y se pasa enseguida.`,
      d: (c) => her(c, { animMano: 'frota', paciente: (o) => herida(o, 'limpia'),
        instrumento: (o, m) => `<rect x="${m[0] - 16}" y="${m[1] - 2}" width="18" height="14" rx="3" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`,
        encima: () => rotulo(450, 100, 'pica un poquito', '#e67e22', '1;1', '0;1', 4, 30) }),
    },
    her_anest: {
      t: 'Dormir la piel (si hay que coser)', i: '💉',
      txt: (c) => `Si hay que coser, primero duermen la piel con un pinchacito. ${quien(c)} puede mirar a otro lado y contar 1, 2, 3. Después ya no duele.`,
      d: (c) => her(c, { paciente: (o) => herida(o, 'limpia'),
        instrumento: (o) => `<g>${mueve('40 -14;40 -14;0 0;0 0', '0;0.3;0.45;1', 5)}<g transform="translate(${o[0] + 8},${o[1]}) rotate(-20)"><rect x="0" y="-2" width="22" height="4" fill="#90a4ae"/><rect x="20" y="-8" width="30" height="16" rx="4" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/></g></g>`,
        encima: () => `<g class="a-chispa">${estrellaD(210, 90, 30)}</g>` + rotulo(150, 46, 'mira aquí', '#1A455E', '1;1', '0;1', 5, 28) +
          ['1', '2', '3'].map((t, i) => `<text x="${420 + i * 56}" y="100" font-size="46" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;1;0', `0;${0.2 + i * 0.2};0.85;1`, 5)}</text>`).join('') }),
    },
    her_cose: {
      t: 'Unos puntos para cerrar', i: '🧵',
      txt: (c) => `Con unos puntos pequeños cierran la herida, para que se cure antes. Se nota que tocan, pero no duele. En unos días se quitan.`,
      d: (c) => her(c, { paciente: (o) => `<g opacity="0">${herida(o, 'limpia')}${opac('1;0;0', '0;0.55;1', 6)}</g><g opacity="0">${herida(o, 'cosida')}${opac('0;1;1', '0;0.55;1', 6)}</g>`,
        instrumento: (o, m) => mango(m, [o[0] + 6, o[1] - 2], '#90a4ae', 4) + `<path d="M ${o[0] + 6} ${o[1] - 2} q -4 6 -10 4" stroke="#1a237e" stroke-width="1.5" fill="none"/>`,
        encima: () => rotulo(440, 100, 'no duele', '#27ae60', '1;1', '0;1', 6, 32) + bocadillo(430, 165, 'quieto un ratito', 200) }),
    },
    her_gasa: {
      t: 'Gasa y esparadrapo', i: '🩹',
      txt: (c) => `Tapan la herida con una gasa y esparadrapo para que esté limpia. Hay que dejarla seca y no tocarla.`,
      d: (c) => her(c, { boca: 'sonrisa', paciente: (o) => herida(o, 'tapada'), agarre: [30, -24], instrumento: () => '', encima: () => rotulo(450, 100, 'gasa nueva ✓', '#27ae60', '1;1', '0;1', 4, 32) }),
    },
    her_fin: {
      t: '¡Herida curada!', i: '⭐',
      txt: (c) => `¡Ya está! ${quien(c)} ha sido muy valiente. Otro día vuelven para mirar la herida y, si tiene puntos, quitarlos.`,
      d: (c) => her(c, { boca: 'feliz', paciente: (o) => herida(o, 'tapada'), agarre: [40, -30], instrumento: () => '', encima: () => rotulo(420, 110, '¡valiente!', '#27ae60', '1;1', '0;1', 4, 44) + estrellas() }),
    },
  });

  // =====================================================================================
  // Escenas del 31-12-2026: oftalmólogo, escayola, anestesia y despertar, y «después».
  // Los textos tienen dos registros: para niños y para adolescentes y adultos (sin infantilizar).
  // =====================================================================================
  const peque = (c) => ['pequeno', 'nino'].includes((c.prota || {}).edad);
  const dos = (c, nino, adulto) => (peque(c) ? nino : adulto);
  const OPS = { pose: 'sentado' };
  const ojoDe = (c) => { const f = pt(c.prota, OPS, 300, 1.3, 'frente'), b = pt(c.prota, OPS, 300, 1.3, 'boca'), r = AV.puntos(c.prota, OPS).r * 1.3; return [f[0] + r * 0.34, f[1] + (b[1] - f[1]) * 0.52]; };
  const cartelLetras = (x, y) => `<rect x="${x}" y="${y}" width="130" height="210" rx="8" fill="#fff" stroke="#90a4ae" stroke-width="4"/>` +
    [['E', 46, 52], ['F P', 32, 96], ['T O Z', 24, 132], ['L P E D', 17, 162], ['P E C F D', 12, 186]].map(([t, tam, dy]) => `<text x="${x + 65}" y="${y + dy}" text-anchor="middle" font-size="${tam}" font-weight="900" fill="#263238" font-family="system-ui">${t}</text>`).join('');
  const sentadoP = (c, o = {}) => silla(300, asientoY(c.prota, 1.3), '#4fc3f7', 100) + per(c.prota, 300, 1.3, { pose: 'sentado', boca: 'sonrisa', ...o });
  const OFT = { objetivo: 'frente', agarre: [58, 34], pared: '#e8eaf6' };
  // Lámpara de hendidura: la máquina con apoyo para la barbilla, entre el paciente y el oculista.
  const lampara = (c, extra = '') => { const o = ojoDe(c), b = pt(c.prota, OPS, 300, 1.3, 'boca');
    return `<rect x="352" y="${b[1] + 38}" width="150" height="12" rx="5" fill="#90a4ae"/><rect x="420" y="${b[1] + 48}" width="14" height="${S - b[1] - 48}" fill="#78909c"/><rect x="380" y="${S - 10}" width="96" height="10" rx="4" fill="#78909c"/>` +
      `<rect x="${o[0] + 18}" y="${b[1] + 22}" width="34" height="8" rx="4" fill="#455a64"/><rect x="${o[0] + 44}" y="${o[1] - 70}" width="8" height="${b[1] + 100 - o[1]}" rx="3" fill="#607d8b"/>` +
      `<rect x="${o[0] + 62}" y="${o[1] - 20}" width="74" height="40" rx="10" fill="#37474f"/><circle cx="${o[0] + 66}" cy="${o[1]}" r="9" fill="#fff59d"/>${extra}`; };
  const salaLampara = (c, o = {}, extra = '', encima = '') => pared('#e8eaf6', '#cfd8dc') + grupo(c, [150, 80], 1.05, { boca: 'sonrisa' }) + sentadoP(c, { boca: 'tranquila', ...o }) + lampara(c, extra) +
    taburete(610, asientoY(c.med, 1.15)) + per(c.med, 610, 1.15, { pose: 'sentado', boca: 'sonrisa' }, true) + encima;

  // ---------- Escayola (en el brazo) ----------
  const ESY = { objetivo: 'codo', brazoP: 'extendido', sanitario: 'enf', camilla: true, pared: '#fff3e0', agarre: [40, -14] };
  const OPE = { pose: 'sentado', brazo: 'extendido' };
  const antebrazo = (c) => [pt(c.prota, OPE, 300, 1.3, 'brazo'), pt(c.prota, OPE, 300, 1.3, 'mano')];
  const grosor = (c) => AV.geometria(c.prota, OPE).aw * 1.3;
  // capa sobre el antebrazo: tipo = 'media' | 'algodon' | 'yeso'; crece = se va enrollando
  const capaBrazo = (c, tipo, crece) => { const [a, b] = antebrazo(c), w = grosor(c), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const col = tipo === 'media' ? '#fafafa' : tipo === 'algodon' ? '#fffde7' : '#4fc3f7', ww = w * (tipo === 'media' ? 1.12 : tipo === 'algodon' ? 1.4 : 1.5);
    const x2 = b[0] - (b[0] - a[0]) * 0.14, y2 = b[1] - (b[1] - a[1]) * 0.14;
    let s = `<line x1="${a[0]}" y1="${a[1]}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${ww}" stroke-linecap="round"${tipo === 'media' ? ' stroke-opacity="0.95"' : ''}${crece ? ` stroke-dasharray="${L}" stroke-dashoffset="${L}"` : ''}>${crece ? `<animate attributeName="stroke-dashoffset" values="${L};0;0" keyTimes="0;0.7;1" dur="5s" repeatCount="indefinite"/>` : ''}</line>`;
    if (tipo === 'yeso' && !crece) s += [0.2, 0.4, 0.6, 0.8].map((f) => { const x = a[0] + (x2 - a[0]) * f, y = a[1] + (y2 - a[1]) * f; return `<line x1="${x}" y1="${y - ww / 2 + 2}" x2="${x + 6}" y2="${y + ww / 2 - 2}" stroke="#0288d1" stroke-width="2" opacity="0.5"/>`; }).join('');
    return s; };
  const esy = (c, op) => exploracion(c, Object.assign({}, ESY, op));

  // ---------- Anestesia: el paciente con el pijama del hospital ----------
  const conPijama = (c) => Object.assign({}, c, { prota: Object.assign({}, c.prota, { superior: 'pijama', colorSup: '#b3e5fc', estampado: '', inferior: 'largo', colorInf: '#b3e5fc' }) });
  const zzz = (x, y) => ['z', 'z', 'Z'].map((l, i) => `<text x="${x + i * 26}" y="${y - i * 22}" font-size="${26 + i * 10}" font-weight="900" fill="#5c6bc0" font-family="system-ui" opacity="0">${l}${opac('0;1;1;0', `0;${(0.15 + i * 0.2).toFixed(2)};0.85;1`, 4)}</text>`).join('');
  const gotero = (x, y) => `<rect x="${x - 3}" y="${y}" width="6" height="${S - y}" fill="#90a4ae"/><rect x="${x - 26}" y="${S - 8}" width="52" height="8" rx="3" fill="#90a4ae"/><rect x="${x - 20}" y="${y - 4}" width="40" height="6" rx="3" fill="#90a4ae"/><rect x="${x - 34}" y="${y + 8}" width="28" height="44" rx="8" fill="#e3f2fd" stroke="#64b5f6" stroke-width="3"/>`;
  // En la cama, sin sanitario: sala de antes o de después (despertar)
  const enCama = (c, o = {}, op = {}) => { const cc = conPijama(c);
    return pared(op.pared || '#e3f2fd', '#cfd8dc') + (op.fondo || '') + camillaT() + tumbadoP(cc, { boca: 'tranquila', ...o }) + (op.sobre ? op.sobre(cc) : '') +
      grupo(c, [660, 740], 1.05, { boca: 'sonrisa' }) + (op.encima || ''); };
  const mantaT = () => `<path d="M ${BX0 + 6} ${CY - 2} L ${BX0 + 44} ${CY - 104} L ${BX0 + 250} ${CY - 104} L ${BX0 + 212} ${CY - 2} Z" fill="#b2dfdb" opacity="0.96" stroke="#80cbc4" stroke-width="3"/>`;
  const caraT = (c, o) => ptT(c, o, 'boca');

  // ---------- «Después»: lo que viene cuando se acaba la visita ----------
  const fuera = (id, sueloCol = '#a5d6a7') => HOSP.cielo(id) + HOSP.sol(700, 70) + HOSP.nube(180, 80) + HOSP.nube(430, 60, 0.7) + HOSP.suelo(sueloCol);
  const edificio = (x, col, techo, rotuloT) => `<rect x="${x}" y="210" width="300" height="220" fill="${col}" stroke="${AV.osc(col, 0.8)}" stroke-width="3"/><path d="M ${x - 16} 214 L ${x + 150} 130 L ${x + 316} 214 Z" fill="${techo}"/>` +
    `<rect x="${x + 122}" y="330" width="56" height="100" fill="#5d4037"/>` + [28, 216].map((d) => `<rect x="${x + d}" y="262" width="56" height="52" fill="#bfe8ff" stroke="#fff" stroke-width="6"/>`).join('') +
    (rotuloT ? `<rect x="${x + 80}" y="222" width="140" height="34" rx="6" fill="#fff"/><text x="${x + 150}" y="247" text-anchor="middle" font-size="22" font-weight="900" fill="#1A455E" font-family="system-ui">${rotuloT}</text>` : '');
  const arbol = (x, k = 1) => `<rect x="${x - 9 * k}" y="${430 - 110 * k}" width="${18 * k}" height="${110 * k}" fill="#8d6e63"/><circle cx="${x}" cy="${430 - 150 * k}" r="${62 * k}" fill="#43a047"/><circle cx="${x - 34 * k}" cy="${430 - 120 * k}" r="${40 * k}" fill="#4caf50"/><circle cx="${x + 36 * k}" cy="${430 - 122 * k}" r="${42 * k}" fill="#388e3c"/>`;
  const columpio = (x) => `<path d="M ${x - 70} 430 L ${x - 40} 230 L ${x + 40} 230 L ${x + 70} 430" fill="none" stroke="#e53935" stroke-width="9" stroke-linejoin="round"/><g style="transform-origin:${x}px 232px" class="a-pendulo"><line x1="${x - 18}" y1="232" x2="${x - 18}" y2="360" stroke="#607d8b" stroke-width="3"/><line x1="${x + 18}" y1="232" x2="${x + 18}" y2="360" stroke="#607d8b" stroke-width="3"/><rect x="${x - 26}" y="358" width="52" height="9" rx="4" fill="#ffb300"/></g>`;
  const mesaD = (x) => `<rect x="${x - 120}" y="330" width="240" height="14" rx="6" fill="#a1887f"/><rect x="${x - 100}" y="344" width="10" height="96" fill="#8d6e63"/><rect x="${x + 90}" y="344" width="10" height="96" fill="#8d6e63"/>`;
  const insignia = (ic, x = 610, y = 170, col = '#2C9697') => `<g class="a-flota">${ICO.en(ic, x, y, 110, col, '#ffffff')}</g>`;
  const felices = (c, x = 300) => familia(c, x, 1.15, { boca: 'feliz' }, { boca: 'feliz', brazo: 'saluda' });
  // id, título, icono, verbo (para «Después, X …»), fondo
  const DESPUES = [
    ['cole', 'Al cole', 'school', 'va al cole', (c) => fuera('dcole', '#cfd8dc') + edificio(430, '#fff8e1', '#ef6c00', 'COLE') + felices(c, 230)],
    ['instituto', 'Al instituto', 'school', 'va al instituto', (c) => fuera('dins', '#cfd8dc') + edificio(430, '#e3f2fd', '#1565c0', '') + felices(c, 230)],
    ['trabajo', 'Al trabajo', 'briefcase', 'va al trabajo', (c) => fuera('dtra', '#cfd8dc') + `<rect x="450" y="110" width="260" height="320" fill="#eceff1" stroke="#b0bec5" stroke-width="3"/>${[0, 1, 2, 3].map((r) => [0, 1, 2].map((q) => `<rect x="${474 + q * 76}" y="${134 + r * 62}" width="52" height="40" fill="#bfe8ff"/>`).join('')).join('')}<rect x="552" y="372" width="56" height="58" fill="#546e7a"/>` + felices(c, 230)],
    ['centro', 'Al centro de día', 'users', 'va al centro de día', (c) => fuera('dcen', '#cfd8dc') + edificio(430, '#e8f5e9', '#2e7d32', '') + felices(c, 230)],
    ['casa', 'A casa a descansar', 'sofa', 'descansa en casa', (c) => pared('#fff8e1', '#d7c4a8') + ventana(560, 80) + `<rect x="430" y="330" width="300" height="80" rx="18" fill="#7986cb"/><rect x="430" y="290" width="300" height="60" rx="18" fill="#5c6bc0"/><rect x="420" y="320" width="34" height="100" rx="12" fill="#5c6bc0"/><rect x="706" y="320" width="34" height="100" rx="12" fill="#5c6bc0"/>` + felices(c, 240)],
    ['abuelos', 'Con los abuelos', 'heart', 'va a casa de los abuelos', (c) => fuera('dabu') + edificio(440, '#fce4ec', '#ad1457', '') + `<g class="a-late" style="transform-origin:590px 110px">${corazonD(590, 104, 20)}</g>` + felices(c, 230)],
    ['parque', 'Al parque', 'trees', 'va al parque', (c) => fuera('dpar') + arbol(690, 1) + arbol(90, 0.8) + columpio(540) + felices(c, 300)],
    ['comer', 'A comer', 'utensils', 'va a comer', (c) => pared('#fff3e0', '#d7c4a8') + ventana(80, 80) + mesaD(570) + `<ellipse cx="570" cy="324" rx="46" ry="10" fill="#fff" stroke="#cfd8dc" stroke-width="3"/>` + insignia('utensils', 570, 200, '#ef6c00') + felices(c, 280)],
    ['merendar', 'A merendar', 'croissant', 'va a merendar', (c) => pared('#fff3e0', '#d7c4a8') + ventana(80, 80) + mesaD(570) + insignia('croissant', 570, 220, '#ef6c00') + felices(c, 280)],
    ['paseo', 'A dar un paseo', 'footprints', 'da un paseo', (c) => fuera('dpas') + arbol(660, 0.9) + arbol(120, 0.7) + `<g class="a-camina">${felices(c, 380)}</g>`],
    ['jugar', 'A jugar', 'toy-brick', 'juega', (c) => pared('#e8f5e9', '#d7c4a8') + ventana(80, 80) + insignia('toy-brick', 600, 200, '#8e24aa') + felices(c, 300)],
    ['pantalla', 'Tele o tablet', 'tv', 've la tele o la tablet', (c) => pared('#ede7f6', '#d7c4a8') + `<rect x="470" y="150" width="250" height="160" rx="12" fill="#263238"/><rect x="484" y="164" width="222" height="132" fill="#4fc3f7"/><rect x="580" y="310" width="30" height="40" fill="#455a64"/><rect x="540" y="350" width="110" height="12" rx="4" fill="#455a64"/>` + felices(c, 260)],
    ['amigos', 'Con los amigos', 'users', 'está con sus amigos', (c) => fuera('dami') + arbol(700, 0.9) + insignia('users', 600, 190, '#1e88e5') + felices(c, 300)],
    ['piscina', 'A la piscina o a la playa', 'waves', 'va a la piscina o a la playa', (c) => HOSP.cielo('dpis') + HOSP.sol(700, 70) + HOSP.nube(200, 80) + `<rect y="330" width="800" height="170" fill="#4fc3f7"/><path d="M 0 340 q 50 -22 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0" stroke="#fff" stroke-width="6" fill="none" opacity="0.8"/><rect y="430" width="800" height="70" fill="#ffe0b2"/>` + felices(c, 300)],
    ['mascota', 'Con mi mascota', 'paw-print', 'está con su mascota', (c) => fuera('dmas') + arbol(700, 0.9) + insignia('paw-print', 590, 300, '#8d6e63') + felices(c, 300)],
    ['musica', 'A escuchar música', 'music', 'escucha música', (c) => pared('#e1f5fe', '#d7c4a8') + ventana(80, 80) + insignia('music', 600, 190, '#d81b60') + felices(c, 300)],
    ['tienda', 'A la tienda', 'shopping-bag', 'va a la tienda', (c) => fuera('dtie', '#cfd8dc') + edificio(430, '#fffde7', '#00897b', '') + insignia('shopping-bag', 580, 120, '#00897b') + felices(c, 230)],
    ['siesta', 'A dormir un rato', 'bed', 'duerme un rato', (c) => pared('#e8eaf6', '#d7c4a8') + `<circle cx="640" cy="110" r="34" fill="#fff59d"/><circle cx="656" cy="100" r="30" fill="#e8eaf6"/>` + insignia('bed', 590, 300, '#5c6bc0') + zzz(640, 190) + felices(c, 280)],
    ['premio', 'Una sorpresa', 'gift', 'tiene una sorpresa', (c) => pared('#fff8e1', '#d7c4a8') + estrellas() + insignia('gift', 600, 250, '#e53935') + felices(c, 300)],
  ];
  DESPUES.forEach(([id, t, ic, verbo, fondo]) => { E['desp_' + id] = { t: 'Después: ' + t.replace(/^./, (x) => x.toLowerCase()), i: '', ico: ic, desp: true, txt: (c) => `Después, ${quien(c)} ${verbo}.`, d: fondo }; });
  // «Después, con…» una persona concreta: desp_p_<id del personaje>
  const despPersona = (id) => {
    const p = () => (window.ANTST ? window.ANTST().personas.find((x) => x.id === id) : null);
    return { t: 'Después: con ' + ((p() || {}).nombre || 'alguien'), i: '', ico: 'heart', desp: true,
      txt: (c) => `Después, ${quien(c)} está con ${nom(p(), 'alguien de la familia')}.`,
      d: (c) => pared('#fce4ec', '#d7c4a8') + ventana(80, 80) + `<g class="a-late" style="transform-origin:400px 120px">${corazonD(400, 112, 26)}</g>` +
        (p() ? sombra(470, 1.2) + per(p(), 470, 1.2, { boca: 'feliz' }) : '') + sombra(330, 1.2) + per(c.prota, 330, 1.25, { boca: 'feliz', brazo: 'saluda' }) };
  };

  Object.assign(E, {
    // ----- Oftalmólogo -----
    of_letras: {
      t: 'Leo las letras', i: '', ico: 'eye',
      txt: (c) => `${nom(c.med, 'La oculista')} señala unas letras en la pared, cada vez más pequeñas. ${quien(c)} dice las que ve. Si no conoce las letras, hay dibujos. No pasa nada si alguna no se ve.`,
      d: (c) => pared('#e8eaf6', '#cfd8dc') + cartelLetras(620, 70) + grupo(c, [150, 80], 1.05, { boca: 'sonrisa' }) + sentadoP(c) + per(c.med, 500, 1.15, { boca: 'sonrisa', brazo: 'extendido' }) + bocadillo(430, 60, '¿qué letra es?', 200),
    },
    of_tapa: {
      t: 'Me tapo un ojo', i: '', ico: 'eye-off',
      txt: (c) => `Primero se tapa un ojo y lee con el otro. Luego, al revés. Así se sabe cómo ve cada ojo.`,
      d: (c) => { const o = ojoDe(c); return pared('#e8eaf6', '#cfd8dc') + cartelLetras(620, 70) + grupo(c, [150, 80], 1.05, { boca: 'sonrisa' }) + sentadoP(c) +
        `<g>${mueve('0 0;0 0;' + (-(o[0] - 300) * 2) + ' 0;' + (-(o[0] - 300) * 2) + ' 0', '0;0.45;0.55;1', 6)}<circle cx="${o[0]}" cy="${o[1]}" r="17" fill="#263238"/><rect x="${o[0] - 4}" y="${o[1] + 12}" width="8" height="46" rx="4" fill="#263238"/></g>` +
        per(c.med, 500, 1.15, { boca: 'sonrisa', brazo: 'extendido' }) + bocadillo(430, 60, 'un ojo y luego el otro', 270); },
    },
    of_gotas: {
      t: 'Unas gotas en los ojos', i: '', ico: 'droplets',
      txt: (c) => `Le ponen unas gotas en cada ojo, mirando hacia arriba. Escuecen un momento y se pasa. Sirven para ver el ojo por dentro.`,
      d: (c) => exploracion(c, { ...OFT, sanitario: 'enf', boca: 'tranquila',
        instrumento: (o, m) => { const e = ojoDe(c); return `<g transform="translate(${e[0] + 4},${e[1] - 46})"><rect x="-8" y="-30" width="16" height="30" rx="6" fill="#e1f5fe" stroke="#4fc3f7" stroke-width="2"/><path d="M -4 0 L 0 10 L 4 0 Z" fill="#4fc3f7"/><g transform="translate(0,12)">${[0, 1].map((i) => `<circle cx="0" cy="0" r="3.5" fill="#4fc3f7" opacity="0"><animate attributeName="cy" values="0;26" dur="1.2s" begin="${i * 0.6}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.2s" begin="${i * 0.6}s" repeatCount="indefinite"/></circle>`).join('')}</g></g>`; },
        encima: () => bocadillo(470, 70, 'mira arriba', 170) + rotulo(420, 150, 'escuece un momento', '#e67e22', '1;1', '0;1', 4, 28) }),
    },
    of_espera: {
      t: 'Espero a que hagan efecto', i: '', ico: 'hourglass',
      txt: (c) => `Hay que esperar un rato a que las gotas hagan efecto. Mientras, se ve borroso de cerca y la luz molesta. Es normal y se pasa en unas horas.`,
      d: (c) => E.espera.d(c) + rotulo(250, 60, 'se ve borroso · es normal', '#5c6bc0', '1;1', '0;1', 4, 30),
    },
    of_maquina: {
      t: 'Apoyo la barbilla en la máquina', i: '', ico: 'eye',
      txt: (c) => `${quien(c)} apoya la barbilla y la frente en una máquina. ${nom(c.med, 'La oculista')} mira el ojo desde el otro lado con una luz. No toca el ojo y no duele. Hay que mirar al frente sin moverse.`,
      d: (c) => { const o = ojoDe(c); return salaLampara(c, {}, `<path d="M ${o[0] + 64} ${o[1] - 5} L ${o[0] + 6} ${o[1] - 2} L ${o[0] + 6} ${o[1] + 2} L ${o[0] + 64} ${o[1] + 5} Z" fill="#fff59d" opacity="0.7"><animate attributeName="opacity" values="0.3;0.85;0.3" dur="1.6s" repeatCount="indefinite"/></path>`, bocadillo(560, 60, 'mira al frente', 190)); },
    },
    of_aire: {
      t: 'Un soplo de aire en el ojo', i: '', ico: 'wind',
      txt: (c) => `Otra máquina echa un soplo de aire en cada ojo para medir la presión. Asusta un poco porque es de repente, pero no duele.`,
      d: (c) => { const o = ojoDe(c); return salaLampara(c, { boca: 'sorpresa' }, [0, 1, 2].map((i) => `<path d="M ${o[0] + 60} ${o[1] - 8 + i * 8} h -40" stroke="#4fc3f7" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.4;0.45;0.6;1" dur="3s" repeatCount="indefinite"/></path>`).join(''), rotulo(520, 80, '¡puf!', '#1e88e5', '0;0;1;0', '0;0.4;0.45;1', 3, 44)); },
    },
    of_luz: {
      t: 'Una luz para ver el fondo del ojo', i: '', ico: 'flashlight',
      txt: (c) => `${nom(c.med, 'La oculista')} se acerca mucho y mira dentro del ojo con una luz fuerte. Molesta un poco, pero no duele. Dura poco.`,
      d: (c) => exploracion(c, { ...OFT, agarre: [70, 40], boca: 'tranquila',
        instrumento: (o, m) => linterna(m, ojoDe(c)).cuerpo, encima: (o, m) => linterna(m, ojoDe(c)).haz + bocadillo(470, 70, 'mira a mi oreja', 210) }),
    },
    of_fin: {
      t: '¡Ya está! Veo borroso un rato', i: '', ico: 'glasses',
      txt: (c) => `¡Ya está! Durante unas horas se ve borroso y la luz molesta: van bien unas gafas de sol. ${dos(c, 'Mejor no leer ni mirar pantallas hasta que se pase.', 'Mejor no conducir, no leer ni mirar pantallas hasta que se pase.')}`,
      d: (c) => fuera('dof', '#cfd8dc') + insignia('glasses', 610, 200, '#37474f') + felices(c, 300),
    },
    // ----- Escayola -----
    esy_mira: {
      t: 'Miran el brazo', i: '', ico: 'bone',
      txt: (c) => `${quien(c)} enseña el brazo que duele. ${nom(c.enf, 'La enfermera')} lo mira y lo toca con cuidado. Antes le han hecho una radiografía para ver el hueso.`,
      d: (c) => esy(c, { boca: 'triste', agarre: [46, -34], instrumento: () => '', paciente: (o) => `<ellipse cx="${o[0] + 20}" cy="${o[1]}" rx="24" ry="13" fill="#ef9a9a" opacity="0.65"><animate attributeName="opacity" values="0.35;0.75;0.35" dur="1.6s" repeatCount="indefinite"/></ellipse>`, encima: () => bocadillo(470, 80, 'con cuidado', 170) }),
    },
    esy_media: {
      t: 'Una media de tela', i: '', ico: 'shirt',
      txt: (c) => `Primero le ponen en el brazo una media de tela suave, como un calcetín largo. No duele.`,
      d: (c) => esy(c, { instrumento: () => '', paciente: (o, cx) => capaBrazo(cx, 'media', true), encima: () => rotulo(440, 100, 'suave', '#27ae60', '1;1', '0;1', 4, 32) }),
    },
    esy_algodon: {
      t: 'Algodón blando', i: '', ico: 'cloud-rain',
      txt: (c) => `Encima enrollan una venda de algodón blando, para que la escayola no roce la piel.`,
      d: (c) => esy(c, { animMano: 'frota', instrumento: () => '', paciente: (o, cx) => capaBrazo(cx, 'media') + capaBrazo(cx, 'algodon', true), encima: () => rotulo(440, 100, 'blando', '#27ae60', '1;1', '0;1', 4, 32) }),
    },
    esy_venda: {
      t: 'La venda mojada', i: '', ico: 'droplets',
      txt: (c) => `Luego enrollan una venda mojada. Al principio está fresca y después se nota calor: es que se está poniendo dura. No quema.`,
      d: (c) => esy(c, { animMano: 'frota', instrumento: () => '', paciente: (o, cx) => capaBrazo(cx, 'algodon') + capaBrazo(cx, 'yeso', true),
        encima: () => `<g class="a-flota">${ICO.en('flame', 420, 92, 36, '#f2994a', '#fff')}</g>` + rotulo(450, 104, 'se nota calor', '#f2994a', '1;1', '0;1', 4, 30) }),
    },
    esy_seca: {
      t: 'Quieto mientras se seca', i: '', ico: 'hourglass',
      txt: (c) => `Hay que tener el brazo quieto unos minutos, sin apretar, hasta que la escayola se pone dura.`,
      d: (c) => esy(c, { agarre: [46, -40], instrumento: () => '', paciente: (o, cx) => capaBrazo(cx, 'yeso'), fondo: reloj(650, 110), encima: () => bocadillo(450, 80, 'quieto unos minutos', 240) }),
    },
    esy_fin: {
      t: '¡Escayola puesta!', i: '⭐',
      txt: (c) => `¡Ya está! El brazo queda sujeto para que el hueso se cure. A veces se lleva colgado de un pañuelo. ${dos(c, 'Los amigos pueden firmar y dibujar en ella.', 'Pesa un poco; uno se acostumbra en un par de días.')}`,
      d: (c) => esy(c, { boca: 'feliz', agarre: [46, -40], instrumento: () => '', paciente: (o, cx) => capaBrazo(cx, 'yeso'), encima: () => estrellas() + rotulo(440, 110, dos(c, '¡muy bien!', '¡hecho!'), '#27ae60', '1;1', '0;1', 4, 40) }),
    },
    esy_cuidar: {
      t: 'Cuidar la escayola', i: '', ico: 'droplet-off',
      txt: (c) => `La escayola no se moja: para ducharse se tapa con una bolsa. No se mete nada dentro para rascarse. Hay que mover los dedos. Si duele mucho, pica muchísimo o los dedos se ponen fríos, morados o dormidos, hay que avisar.`,
      d: (c) => pared('#fff8e1', '#d7c4a8') + ventana(560, 80) + ICO.en('droplet-off', 150, 130, 70, '#1e88e5', '#fff') + ICO.en('ban', 290, 130, 70, '#e53935', '#fff') + ICO.en('hand', 430, 130, 70, '#27ae60', '#fff') +
        per(c.prota, 300, 1.3, { boca: 'sonrisa', brazo: 'extendido' }) + (() => { const a = pt(c.prota, { brazo: 'extendido' }, 300, 1.3, 'brazo'), b = pt(c.prota, { brazo: 'extendido' }, 300, 1.3, 'mano'), w = AV.geometria(c.prota, {}).aw * 1.3 * 1.5; return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0] - (b[0] - a[0]) * 0.14}" y2="${b[1] - (b[1] - a[1]) * 0.14}" stroke="#4fc3f7" stroke-width="${w}" stroke-linecap="round"/>`; })() + grupo(c, [620, 700], 1.1, { boca: 'sonrisa' }),
    },
    esy_sierra: {
      t: 'Quitar la escayola: la sierra que hace ruido', i: '', ico: 'volume-2',
      txt: (c) => `Para quitarla usan una sierra redonda que vibra y hace mucho ruido. Corta la escayola pero no corta la piel: solo hace cosquillas y da un poco de calor. Se pueden llevar cascos.`,
      d: (c) => esy(c, { boca: 'tranquila', paciente: (o, cx) => capaBrazo(cx, 'yeso'),
        instrumento: (o, m) => `<line x1="${m[0]}" y1="${m[1]}" x2="${o[0] + 22}" y2="${o[1] - 18}" stroke="#455a64" stroke-width="12" stroke-linecap="round"/><g><circle cx="${o[0] + 18}" cy="${o[1] - 12}" r="13" fill="#cfd8dc" stroke="#78909c" stroke-width="3" stroke-dasharray="4 3"><animateTransform attributeName="transform" type="rotate" values="0 ${o[0] + 18} ${o[1] - 12};30 ${o[0] + 18} ${o[1] - 12};0 ${o[0] + 18} ${o[1] - 12}" dur="0.2s" repeatCount="indefinite"/></circle></g>`,
        encima: () => ruido('brrrr', '#78909c', 400) + bocadillo(200, 60, 'no corta la piel', 200) }),
    },
    esy_sin: {
      t: 'El brazo sin escayola', i: '⭐',
      txt: (c) => `¡Fuera la escayola! El brazo está más delgado, con la piel seca y poca fuerza. Es normal: poco a poco vuelve a estar como antes.`,
      d: (c) => esy(c, { boca: 'feliz', agarre: [46, -40], instrumento: () => '', encima: () => estrellas() + rotulo(430, 110, 'como antes, poco a poco', '#27ae60', '1;1', '0;1', 4, 30) }),
    },
    // ----- Anestesia: dormir y despertar -----
    an_ayuno: {
      t: 'Antes: sin comer ni beber', i: '', ico: 'ban',
      txt: (c) => `Antes de la anestesia hay que estar unas horas sin comer ni beber: el médico dice cuántas. Es para que el estómago esté vacío y todo vaya bien.`,
      d: (c) => pared('#fff8e1', '#d7c4a8') + ventana(80, 80) + mesaD(570) + ICO.en('utensils', 520, 220, 80, '#90a4ae', '#fff') + ICO.en('cup-soda', 640, 220, 80, '#90a4ae', '#fff') +
        `<g stroke="#e53935" stroke-width="10" stroke-linecap="round"><line x1="470" y1="170" x2="690" y2="270"/></g>` + reloj(400, 100) + familia(c, 260, 1.15, {}, { boca: 'tranquila' }),
    },
    an_pijama: {
      t: 'El pijama del hospital y la pulsera', i: '', ico: 'shirt',
      txt: (c) => `En el hospital le dan un pijama o una bata, y una pulsera con su nombre. ${acs(c).length ? nombresAcomp(c) + ' se queda a su lado.' : ''}`,
      d: (c) => { const cc = conPijama(c), m = pt(cc.prota, {}, 300, 1.3, 'mano'); return pared('#e3f2fd', '#cfd8dc') + ventana(560, 80) + grupo(c, [470, 560], 1.15, { boca: 'sonrisa' }) + per(cc.prota, 300, 1.3, { boca: 'sonrisa' }) +
        `<rect x="${m[0] - 9}" y="${m[1] - 20}" width="18" height="8" rx="3" fill="#fff" stroke="#e53935" stroke-width="2"/>` + bocadillo(300, 60, 'pulsera con mi nombre', 260); },
    },
    an_cama: {
      t: 'Espero en la cama', i: '', ico: 'bed',
      txt: (c) => `${quien(c)} espera tumbado en una cama con ruedas. ${nom(c.enf, 'La enfermera')} le pregunta el nombre y si tiene alergias. ${dos(c, 'Puede tener su muñeco o su manta.', 'Puede tener algo que le tranquilice: música, un objeto suyo.')}`,
      d: (c) => enCama(c, { boca: 'sonrisa' }, { sobre: () => mantaT(), encima: per(c.enf, 520, 1.1, { boca: 'sonrisa', brazo: 'saluda' }, true) + bocadillo(470, 60, '¿cómo te llamas?', 230) }),
    },
    an_via: {
      t: 'Un tubito en el brazo (la vía)', i: '', ico: 'syringe',
      txt: (c) => `Le ponen una vía: un pinchazo en el brazo o en la mano y queda un tubito blando sujeto con esparadrapo. ${dos(c, 'A veces antes ponen una crema que duerme la piel.', 'A veces antes ponen una crema anestésica.')} Por ahí va la medicina, sin más pinchazos.`,
      d: (c) => exploracion(conPijama(c), { ...SANG, pared: '#e3f2fd', fondo: gotero(700, 90), paciente: (o) => tirita(o), instrumento: (o) => tubo([o[0], o[1]], [680, 150], '#90caf9', 4),
        encima: () => `<g class="a-chispa">${estrellaD(210, 90, 28)}</g>` + rotulo(150, 46, 'mira aquí', '#1A455E', '1;1', '0;1', 5, 28) + rotulo(430, 100, 'un pinchazo y ya', '#e67e22', '1;1', '0;1', 5, 30) }),
    },
    an_sala: {
      t: 'Voy en la cama a otra sala', i: '', ico: 'bed',
      txt: (c) => `Le llevan en la cama a otra sala. Hay luces grandes, máquinas que pitan y personas con gorro y mascarilla: son los que le cuidan. ${acs(c).length ? nombresAcomp(c) + ' le acompaña hasta la puerta y le espera fuera.' : ''}`,
      d: (c) => { const cc = conPijama(c); return pared('#e0f7fa', '#b0bec5') + [240, 400, 560].map((x) => `<ellipse cx="${x}" cy="46" rx="56" ry="18" fill="#fffde7" stroke="#fdd835" stroke-width="3"/>`).join('') + monitor(690, 110, latido(690, 160, 130)) +
        `<g>${mueve('-120 0;0 0;0 0', '0;0.6;1', 5)}${camillaT()}${tumbadoP(cc, { boca: 'tranquila' })}${mantaT()}</g>` + per(conMascarilla(c).med, 680, 1.05, { boca: 'sonrisa', brazo: 'saluda' }, true) + ruido('pip', '#43a047', 520, 1.4, 250); },
    },
    an_pegatinas: {
      t: 'Pegatinas y una pinza en el dedo', i: '', ico: 'heart-pulse',
      txt: (c) => `Le ponen unas pegatinas en el pecho, una pinza con luz en el dedo y un manguito que aprieta el brazo. Sirven para vigilar el corazón y la respiración. No duelen.`,
      d: (c) => { const cc = conMascarilla(conPijama(c)); return salaTumbado(cc, { pared: '#e0f7fa', to: (cx, o) => pechoT(cx, o), fondo: monitor(150, 40, latido(150, 90)), paciente: (cx, o) => pegatinas(cx, o, (i) => '0;1;1'), instrumento: () => '', encima: () => ruido('pip', '#43a047', 420, 1.4) }); },
    },
    an_mascarilla: {
      t: 'La mascarilla para dormir', i: '', ico: 'wind',
      txt: (c) => `Para dormirse, le ponen una mascarilla en la nariz y la boca, o la medicina por la vía. La mascarilla huele raro. ${quien(c)} respira hondo y cuenta: 10, 9, 8…`,
      d: (c) => { const cc = conMascarilla(conPijama(c)); return salaTumbado(cc, { pared: '#e0f7fa', to: (cx, o) => { const f = caraT(cx, o); return [f[0] + 4, f[1] - 26]; }, fondo: monitor(150, 40, latido(150, 90)), paciente: (cx, o) => pegatinas(cx, o),
        instrumento: (to, m, cx) => { const f = caraT(cx, { camiseta: 'subida' }); return `<ellipse cx="${f[0]}" cy="${f[1] - 4}" rx="20" ry="24" fill="#b2ebf2" opacity="0.85" stroke="#4dd0e1" stroke-width="3"/>` + tubo([f[0], f[1] - 26], [690, 200], '#4dd0e1', 5); },
        encima: () => ['10', '9', '8'].map((t, i) => `<text x="${420 + i * 70}" y="106" font-size="44" font-weight="900" fill="#1A455E" font-family="system-ui" opacity="0">${t}${opac('0;1;1;0', `0;${0.15 + i * 0.2};0.85;1`, 5)}</text>`).join('') }); },
    },
    an_duermo: {
      t: 'Me duermo', i: '', ico: 'moon',
      txt: (c) => `${quien(c)} se queda dormido muy rápido. Mientras duerme no nota nada, no le duele y no se entera de nada. Los médicos están con él todo el rato y le vigilan.`,
      d: (c) => { const cc = conMascarilla(conPijama(c)); return pared('#c5cae9', '#b0bec5') + monitor(150, 40, latido(150, 90)) + camillaT() + tumbadoP(cc, { boca: 'dormido' }) + mantaT() + per(cc.med, 680, 1.05, { boca: 'sonrisa' }, true) + zzz(600, 200) + rotulo(330, 190, 'no noto nada', '#3949ab', '1;1', '0;1', 4, 30); },
    },
    an_despierto: {
      t: 'Me despierto en otra sala', i: '', ico: 'sunrise',
      txt: (c) => `${quien(c)} se despierta en otra sala, en la cama. Ya ha pasado todo. ${acs(c).length ? nombresAcomp(c) + ' viene enseguida.' : 'Hay una enfermera a su lado.'} Sigue con el tubito en el brazo y las pegatinas un rato más.`,
      d: (c) => enCama(c, { boca: 'cansado' }, { pared: '#fff8e1', fondo: ventana(60, 60) + gotero(110, 150), sobre: () => mantaT(), encima: rotulo(330, 190, 'ya ha pasado', '#27ae60', '1;1', '0;1', 4, 32) }),
    },
    an_raro: {
      t: 'Al despertar me noto raro', i: '', ico: 'circle-help',
      txt: (c) => `Al despertar es normal tener sueño, frío, sed, la garganta rasposa, mareo o ganas de vomitar. También estar confuso, llorar o enfadarse sin saber por qué. Se pasa poco a poco.`,
      d: (c) => enCama(c, { boca: 'mareo' }, { pared: '#fff8e1', fondo: gotero(110, 150), sobre: () => mantaT(), encima: ICO.en('snowflake', 250, 90, 54, '#4fa3e0', '#fff') + ICO.en('moon', 350, 90, 54, '#5c6bc0', '#fff') + ICO.en('cup-soda', 450, 90, 54, '#00897b', '#fff') + ICO.en('tornado', 550, 90, 54, '#8d6e63', '#fff') + rotulo(300, 190, 'es normal · se pasa', '#5c6bc0', '1;1', '0;1', 4, 30) }),
    },
    an_avisar: {
      t: 'Si algo me duele, lo digo', i: '', ico: 'hand',
      txt: (c) => `Si algo duele o molesta, ${quien(c)} lo dice o lo señala y le dan medicina. No hay que aguantarse.`,
      d: (c) => enCama(c, { boca: 'triste' }, { pared: '#fff8e1', fondo: gotero(110, 150), sobre: () => mantaT(), encima: per(c.enf, 520, 1.1, { boca: 'sonrisa', brazo: 'saluda' }, true) + bocadillo(470, 60, '¿te duele algo?', 210) }),
    },
    an_beber: {
      t: 'Primero agua, después comer', i: '', ico: 'cup-soda',
      txt: (c) => `Cuando está bien despierto, prueba a beber un poco de agua. Si le sienta bien, más tarde puede comer algo suave.`,
      d: (c) => enCama(c, { boca: 'sonrisa' }, { pared: '#fff8e1', sobre: () => mantaT(), encima: insignia('cup-soda', 400, 120, '#00897b') }),
    },
    an_fin: {
      t: '¡Ya está! A descansar', i: '⭐',
      txt: (c) => `¡Ya está! Cuando ${quien(c)} está despierto del todo, le quitan el tubito y vuelve a su habitación o a casa. Ese día toca descansar${dos(c, '.', ': no conducir ni estar solo.')}`,
      d: (c) => pared('#fff8e1', '#d7c4a8') + ventana(560, 80) + estrellas() + familia(c, 320, 1.15, { boca: 'feliz' }, { boca: 'feliz', brazo: 'saluda' }) + rotulo(240, 110, dos(c, '¡muy bien!', '¡hecho!'), '#27ae60', '1;1', '0;1', 4, 44),
    },
  });

  const PLANTILLAS = [
    { id: 'analitica', t: 'Análisis de sangre', i: '🩸', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'sangre', 'desayuno', 'coche_vuelta', 'casa_llegar'] },
    { id: 'revision', t: 'Revisión con el médico', i: '🩺', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'consulta', 'peso', 'auscultacion', 'boca', 'oidos', 'coche_vuelta', 'casa_llegar'] },
    { id: 'vacuna', t: 'Vacuna', i: '💉', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'consulta', 'vacuna', 'coche_vuelta', 'casa_llegar'] },
    { id: 'curas', t: 'Curas', i: '🩹', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'curas', 'coche_vuelta', 'casa_llegar'] },
    { id: 'dentista', t: 'Dentista: limpieza', i: '🦷', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'den_sillon', 'den_espejo', 'den_limpia', 'den_aspira', 'den_enjuaga', 'den_fin', 'coche_vuelta', 'casa_llegar'] },
    { id: 'empaste', t: 'Dentista: empaste', i: '🦷', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'den_sillon', 'den_espejo', 'den_anestesia', 'den_torno', 'den_empaste', 'den_luz', 'den_muerde', 'den_enjuaga', 'den_fin', 'coche_vuelta', 'den_dormida', 'casa_llegar'] },
    { id: 'herida', t: 'Curar una herida', i: '🩹', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'her_mira', 'her_lava', 'her_desinf', 'her_anest', 'her_cose', 'her_gasa', 'her_fin', 'coche_vuelta', 'casa_llegar'] },
    { id: 'radiografia', t: 'Radiografía', i: '🦴', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'radiografia', 'coche_vuelta', 'casa_llegar'] },
    { id: 'oftalmologo', t: 'Oculista (oftalmólogo)', i: '', ico: 'eye', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'of_letras', 'of_tapa', 'of_gotas', 'of_espera', 'of_maquina', 'of_luz', 'of_fin', 'coche_vuelta', 'casa_llegar'] },
    { id: 'escayola', t: 'Poner una escayola', i: '', ico: 'bone', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'radiografia', 'esy_mira', 'esy_media', 'esy_algodon', 'esy_venda', 'esy_seca', 'esy_fin', 'esy_cuidar', 'coche_vuelta', 'casa_llegar'] },
    { id: 'anestesia', t: 'Anestesia: dormir y despertar', i: '', ico: 'moon', pasos: ['an_ayuno', 'casa_salir', 'coche_ida', 'llegada', 'an_pijama', 'an_cama', 'an_via', 'an_sala', 'an_pegatinas', 'an_mascarilla', 'an_duermo', 'an_despierto', 'an_raro', 'an_avisar', 'an_beber', 'an_fin', 'coche_vuelta', 'casa_llegar'] },
    { id: 'urgencias', t: 'Urgencias', i: '🚑', pasos: ['casa_salir', 'coche_ida', 'llegada', 'espera', 'consulta', 'temperatura', 'tension', 'auscultacion', 'oidos', 'coche_vuelta', 'casa_llegar'] },
    { id: 'p_ausc', proc: true, t: 'Auscultación', i: '🩺', pasos: ['consulta', 'aus_ropa', 'aus_pecho', 'aus_respira', 'aus_aguanta', 'aus_espalda', 'aus_vestir'] },
    { id: 'p_boca', proc: true, t: 'Mirar la boca', i: '👄', pasos: ['consulta', 'boca_abre', 'boca_palito'] },
    { id: 'p_oidos', proc: true, t: 'Mirar los oídos', i: '👂', pasos: ['consulta', 'oido_oreja', 'oidos', 'oido_otro'] },
    { id: 'p_term', proc: true, t: 'El termómetro', i: '🌡️', pasos: ['consulta', 'term_axila', 'term_pitido'] },
    { id: 'p_sangre', proc: true, t: 'Sacar sangre', i: '🩸', pasos: ['espera', 'san_sienta', 'san_goma', 'san_limpia', 'san_pincha', 'san_tubos', 'san_algodon', 'san_tirita', 'desayuno'] },
    { id: 'p_rx', proc: true, t: 'Radiografía', i: '🦴', pasos: ['espera', 'rx_sala', 'rx_metal', 'rx_placa', 'rx_quieto', 'rx_foto'] },
    { id: 'p_eco', proc: true, t: 'Ecografía', i: '🩻', pasos: ['espera', 'eco_tumba', 'eco_gel', 'eco_sonda', 'eco_aguanta', 'eco_limpia'] },
    { id: 'p_ecg', proc: true, t: 'Electrocardiograma', i: '💓', pasos: ['espera', 'ecg_tumba', 'ecg_pegatinas', 'ecg_quieto', 'ecg_quitar'] },
    { id: 'p_espi', proc: true, t: 'Espirometría', i: '💨', pasos: ['espera', 'espi_sienta', 'espi_pinza', 'espi_boquilla', 'espi_sopla', 'espi_repite'] },
    { id: 'p_tac', proc: true, t: 'TAC', i: '🩻', pasos: ['espera', 'tac_sala', 'tac_via', 'tac_dentro', 'tac_aguanta', 'tac_fin'] },
    { id: 'p_rm', proc: true, t: 'Resonancia', i: '🧲', pasos: ['espera', 'rm_metal', 'rm_cascos', 'rm_dentro', 'rm_espera', 'rm_fin'] },
    { id: 'p_dlimp', proc: true, t: 'Limpieza de dientes', i: '🪥', pasos: ['espera', 'den_sillon', 'den_espejo', 'den_limpia', 'den_aspira', 'den_enjuaga', 'den_fin'] },
    { id: 'p_empaste', proc: true, t: 'Empaste', i: '🦷', pasos: ['espera', 'den_sillon', 'den_espejo', 'den_anestesia', 'den_torno', 'den_empaste', 'den_luz', 'den_muerde', 'den_enjuaga', 'den_fin', 'den_dormida'] },
    { id: 'p_herida', proc: true, t: 'Cura de una herida (con puntos)', i: '🧵', pasos: ['espera', 'her_mira', 'her_lava', 'her_desinf', 'her_anest', 'her_cose', 'her_gasa', 'her_fin'] },
    { id: 'p_ojos', proc: true, t: 'Revisión de la vista', i: '', ico: 'eye', pasos: ['espera', 'of_letras', 'of_tapa', 'of_gotas', 'of_espera', 'of_maquina', 'of_aire', 'of_luz', 'of_fin'] },
    { id: 'p_escayola', proc: true, t: 'Poner la escayola', i: '', ico: 'bone', pasos: ['espera', 'esy_mira', 'esy_media', 'esy_algodon', 'esy_venda', 'esy_seca', 'esy_fin', 'esy_cuidar'] },
    { id: 'p_quitaesc', proc: true, t: 'Quitar la escayola', i: '', ico: 'volume-2', pasos: ['espera', 'esy_sierra', 'esy_sin'] },
    { id: 'p_anestesia', proc: true, t: 'Anestesia: dormir y despertar', i: '', ico: 'moon', pasos: ['an_ayuno', 'an_pijama', 'an_cama', 'an_via', 'an_sala', 'an_pegatinas', 'an_mascarilla', 'an_duermo', 'an_despierto', 'an_raro', 'an_avisar', 'an_beber', 'an_fin'] },
    { id: 'libre', t: 'Empezar de cero', i: '✏️', pasos: ['casa_salir', 'coche_ida', 'llegada'] },
  ];

  function svg(id, ctx, extra = '') {
    const e = EP[id];
    if (!e) return '';
    // En las historias el protagonista siempre sale contento, también en las exploraciones y los pinchazos:
    // no se asocia la consulta a una cara de miedo o de molestia (criterio de Santi, 27-12-2026).
    if (ctx && ctx.prota && !ctx.prota.positivo) ctx = Object.assign({}, ctx, { prota: Object.assign({}, ctx.prota, { positivo: true }) });
    const clave = e.foto && e.foto(ctx);
    const src = clave && window.FOTOS && FOTOS.get(clave);
    const dentro = src ? fondoFoto(src) + e.conFoto(ctx) : e.d(ctx);
    return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" class="escena ${extra}" preserveAspectRatio="xMidYMid meet">${dentro}</svg>`;
  }

  // Grupos para la lista de «Añadir un paso».
  const GRUPOS = [
    ['El viaje', ['casa_salir', 'coche_ida', 'llegada', 'espera', 'coche_vuelta', 'desayuno', 'casa_llegar']],
    ['En la consulta', ['consulta', 'peso', 'tension', 'temperatura', 'vacuna', 'curas', 'radiografia', 'auscultacion', 'boca', 'oidos', 'sangre']],
    ['Auscultación paso a paso', ['aus_ropa', 'aus_pecho', 'aus_respira', 'aus_aguanta', 'aus_espalda', 'aus_vestir']],
    ['Boca y oídos paso a paso', ['boca_abre', 'boca_palito', 'oido_oreja', 'oido_otro']],
    ['Termómetro', ['term_axila', 'term_pitido', 'term_oido']],
    ['Radiografía paso a paso', ['rx_sala', 'rx_metal', 'rx_placa', 'rx_quieto', 'rx_foto']],
    ['Ecografía paso a paso', ['eco_tumba', 'eco_gel', 'eco_sonda', 'eco_aguanta', 'eco_limpia']],
    ['Electrocardiograma paso a paso', ['ecg_tumba', 'ecg_pegatinas', 'ecg_quieto', 'ecg_quitar']],
    ['Espirometría paso a paso', ['espi_sienta', 'espi_pinza', 'espi_boquilla', 'espi_sopla', 'espi_repite']],
    ['TAC paso a paso', ['tac_sala', 'tac_via', 'tac_dentro', 'tac_aguanta', 'tac_fin']],
    ['Resonancia paso a paso', ['rm_metal', 'rm_cascos', 'rm_dentro', 'rm_espera', 'rm_fin']],
    ['Dentista paso a paso', ['den_sillon', 'den_espejo', 'den_limpia', 'den_aspira', 'den_enjuaga', 'den_anestesia', 'den_torno', 'den_empaste', 'den_luz', 'den_muerde', 'den_fin', 'den_dormida']],
    ['Curar una herida paso a paso', ['her_mira', 'her_lava', 'her_desinf', 'her_anest', 'her_cose', 'her_gasa', 'her_fin']],
    ['Oculista paso a paso', ['of_letras', 'of_tapa', 'of_gotas', 'of_espera', 'of_maquina', 'of_aire', 'of_luz', 'of_fin']],
    ['Escayola paso a paso', ['esy_mira', 'esy_media', 'esy_algodon', 'esy_venda', 'esy_seca', 'esy_fin', 'esy_cuidar', 'esy_sierra', 'esy_sin']],
    ['Anestesia: dormir y despertar', ['an_ayuno', 'an_pijama', 'an_cama', 'an_via', 'an_sala', 'an_pegatinas', 'an_mascarilla', 'an_duermo', 'an_despierto', 'an_raro', 'an_avisar', 'an_beber', 'an_fin']],
    ['Sacar sangre paso a paso', ['san_sienta', 'san_goma', 'san_limpia', 'san_pincha', 'san_tubos', 'san_algodon', 'san_tirita']],
  ];
  const dentro = new Set(GRUPOS.flatMap((g) => g[1]));
  const resto = Object.keys(E).filter((k) => !dentro.has(k) && !E[k].desp);
  if (resto.length) GRUPOS.push(['Otros', resto]);
  // Iconos por nombre (escenas nuevas): i = '@nombre'
  Object.values(E).forEach((e) => { if (e.ico && !e.i) e.i = '@' + e.ico; });
  PLANTILLAS.forEach((p) => { if (p.ico && !p.i) p.i = '@' + p.ico; });
  // Registro adulto: si el protagonista no es un niño, fuera diminutivos (solo en español; las traducciones van por frase entera).
  const ADUL = [[/pinchacito/g, 'pinchazo'], [/un ratito/g, 'un rato'], [/ratito/g, 'rato'], [/momentito/g, 'momento'], [/un poquito/g, 'un poco'], [/poquito/g, 'poco'], [/tubitos/g, 'tubos'], [/tubito/g, 'tubo fino'],
    [/lucecita/g, 'luz pequeña'], [/palito/g, 'depresor'], [/bichitos/g, 'gérmenes'], [/calorcito/g, 'calor'], [/fresquit([oa])/g, 'fresc$1'], [/blandit([oa])/g, 'bland$1'], [/ruidito/g, 'ruido'], [/espejito/g, 'espejo pequeño'],
    [/cepillito/g, 'cepillo pequeño'], [/agujerito/g, 'agujero pequeño'], [/papelito/g, 'papel'], [/vasito/g, 'vaso'], [/cajita/g, 'caja'], [/Tengo pupa/g, 'Tengo una herida'], [/ha sido muy valiente/g, 'lo ha hecho muy bien']];
  const esAdulto = () => { try { const s = window.ANTST && window.ANTST(); const pr = s && (s.personas.find((x) => x.id === s.protaId) || s.personas[0]); return !!pr && !['pequeno', 'nino'].includes(pr.edad); } catch (e) { return false; } };
  const registro = (s) => (typeof s === 'string' && esAdulto() && (!window.I18N || I18N.lang() === 'es') ? ADUL.reduce((x, [r, y]) => x.replace(r, y), s) : s);
  Object.values(E).forEach((e) => { const f = e.txt, tt = e.t; e.txt = (c) => registro(f(c)); Object.defineProperty(e, 't', { get: () => registro(tt), enumerable: true }); });
  const EP = new Proxy(E, { get: (o, k) => (k in o || typeof k !== 'string' || !k.startsWith('desp_p_') ? o[k] : (o[k] = despPersona(k.slice(7)))) });
  const DESP = DESPUES.map(([id, tt, ic]) => ({ id: 'desp_' + id, t: tt, ico: ic }));
  window.ESC = { E: EP, DESP, registro, esAdulto, PLANTILLAS, GRUPOS: GRUPOS.map(([t, ks]) => [t, ks.filter((k) => E[k])]), svg, ocupantes };
})();
