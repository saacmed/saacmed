// Animaciones y dibujos de SAAC Med. Diseño y autoría: Santiago Díaz Fandiño (© 2026).
// SAAC Med · motor de personajes (SVG). Cada personaje se dibuja con el origen en el suelo, entre los pies.
(function () {
  // Foto de la cara: la del avatar; al preparar un vídeo con IA, la foto propia para el vídeo si la hay (no cambia el avatar).
  const fotoDe = (c, o) => ((o && o.sinFoto) || window.AV_SIN_FOTO) ? null : ((window.AV_MODO_VIDEO && c.fotoVideo) || c.foto || null);
  const PIEL = ['#FFE3CD', '#F8CFAF', '#EBB68A', '#D9A069', '#C48550', '#9D673B', '#7E4C2B', '#5F351D']; // tonos de la lámina de caras de Santi (27-12-2026)
  const MED = {
    pequeno: { H: 150, r: 34, tw: 22 },
    nino: { H: 190, r: 36, tw: 25 },
    adolescente: { H: 235, r: 34, tw: 29 },
    adulto: { H: 262, r: 33, tw: 33 },
    mayor: { H: 254, r: 33, tw: 33 },
  };
  const n = (v) => Math.round(v * 10) / 10;
  let fotoId = 0;

  function osc(hex, f) {
    const h = (hex || '#888888').replace('#', '');
    const v = [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * f))));
    return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  // ---------- Pelo ----------
  function capa(r) {
    return `M ${n(-r * 1.02)} ${n(-r * 0.05)} Q ${n(-r * 1.06)} ${n(-r * 1.22)} 0 ${n(-r * 1.16)} Q ${n(r * 1.06)} ${n(-r * 1.22)} ${n(r * 1.02)} ${n(-r * 0.05)} Q ${n(r * 0.86)} ${n(-r * 0.62)} 0 ${n(-r * 0.6)} Q ${n(-r * 0.86)} ${n(-r * 0.62)} ${n(-r * 1.02)} ${n(-r * 0.05)} Z`;
  }
  function peloDetras(est, r, col) {
    switch (est) {
      case 'largo':
        return `<path d="M ${n(-r * 1.06)} ${n(-r * 0.2)} Q ${n(-r * 1.16)} ${n(-r * 1.22)} 0 ${n(-r * 1.2)} Q ${n(r * 1.16)} ${n(-r * 1.22)} ${n(r * 1.06)} ${n(-r * 0.2)} L ${n(r * 1.12)} ${n(r * 1.55)} Q 0 ${n(r * 1.75)} ${n(-r * 1.12)} ${n(r * 1.55)} Z" fill="${col}"/>`;
      case 'media':
        return `<path d="M ${n(-r * 1.06)} ${n(-r * 0.2)} Q ${n(-r * 1.16)} ${n(-r * 1.22)} 0 ${n(-r * 1.2)} Q ${n(r * 1.16)} ${n(-r * 1.22)} ${n(r * 1.06)} ${n(-r * 0.2)} L ${n(r * 1.1)} ${n(r * 0.75)} Q 0 ${n(r * 0.9)} ${n(-r * 1.1)} ${n(r * 0.75)} Z" fill="${col}"/>`;
      case 'coleta':
        return `<ellipse cx="${n(r * 1.12)}" cy="${n(r * 0.25)}" rx="${n(r * 0.3)}" ry="${n(r * 0.62)}" fill="${col}" transform="rotate(-18 ${n(r * 1.12)} ${n(r * 0.25)})"/>`;
      case 'mono':
        return `<circle cx="0" cy="${n(-r * 1.22)}" r="${n(r * 0.42)}" fill="${col}"/>`;
      case 'afro':
        return `<circle cx="0" cy="${n(-r * 0.3)}" r="${n(r * 1.45)}" fill="${col}"/>` + [0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => { const t = (a * Math.PI) / 180; return `<circle cx="${n(Math.cos(t) * r * 1.35)}" cy="${n(-r * 0.3 + Math.sin(t) * r * 1.35)}" r="${n(r * 0.28)}" fill="${col}"/>`; }).join('');
      case 'ondulado':
        return `<path d="M ${n(-r * 1.08)} ${n(-r * 0.2)} Q ${n(-r * 1.18)} ${n(-r * 1.22)} 0 ${n(-r * 1.2)} Q ${n(r * 1.18)} ${n(-r * 1.22)} ${n(r * 1.08)} ${n(-r * 0.2)} Q ${n(r * 1.35)} ${n(r * 0.4)} ${n(r * 1.1)} ${n(r * 0.8)} Q ${n(r * 1.4)} ${n(r * 1.2)} ${n(r * 1.05)} ${n(r * 1.6)} Q 0 ${n(r * 1.8)} ${n(-r * 1.05)} ${n(r * 1.6)} Q ${n(-r * 1.4)} ${n(r * 1.2)} ${n(-r * 1.1)} ${n(r * 0.8)} Q ${n(-r * 1.35)} ${n(r * 0.4)} ${n(-r * 1.08)} ${n(-r * 0.2)} Z" fill="${col}"/>`;
      case 'coletas':
        return [-1, 1].map((sx) => `<ellipse cx="${n(sx * r * 1.2)}" cy="${n(r * 0.2)}" rx="${n(r * 0.28)}" ry="${n(r * 0.6)}" fill="${col}" transform="rotate(${sx * 18} ${n(sx * r * 1.2)} ${n(r * 0.2)})"/><circle cx="${n(sx * r * 1.05)}" cy="${n(-r * 0.3)}" r="${n(r * 0.1)}" fill="#e36fa8"/>`).join('');
      case 'hiyab':
        return `<path d="M ${n(-r * 1.25)} ${n(-r * 0.1)} Q ${n(-r * 1.3)} ${n(-r * 1.35)} 0 ${n(-r * 1.3)} Q ${n(r * 1.3)} ${n(-r * 1.35)} ${n(r * 1.25)} ${n(-r * 0.1)} L ${n(r * 1.5)} ${n(r * 2.0)} L ${n(-r * 1.5)} ${n(r * 2.0)} Z" fill="${col}"/>`;
      default:
        return '';
    }
  }
  function peloDelante(est, r, col) {
    let s = '';
    switch (est) {
      case 'calvo':
        return '';
      case 'rapado':
        return `<path d="${capa(r)}" fill="${col}" opacity="0.55"/>`;
      case 'rizado': {
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        for (let a = 195; a <= 345; a += 18) {
          const t = (a * Math.PI) / 180;
          s += `<circle cx="${n(Math.cos(t) * r * 0.98)}" cy="${n(Math.sin(t) * r * 0.98 - r * 0.08)}" r="${n(r * 0.3)}" fill="${col}"/>`;
        }
        return s;
      }
      case 'flequillo':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        s += `<path d="M ${n(-r * 0.86)} ${n(-r * 0.62)} L ${n(-r * 0.8)} ${n(-r * 0.3)} L ${n(-r * 0.5)} ${n(-r * 0.46)} L ${n(-r * 0.22)} ${n(-r * 0.27)} L 0 ${n(-r * 0.46)} L ${n(r * 0.25)} ${n(-r * 0.28)} L ${n(r * 0.52)} ${n(-r * 0.47)} L ${n(r * 0.8)} ${n(-r * 0.3)} L ${n(r * 0.86)} ${n(-r * 0.62)} Z" fill="${col}"/>`;
        return s;
      case 'largo':
      case 'media':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        s += `<path d="M ${n(-r * 1.03)} ${n(-r * 0.1)} L ${n(-r * 0.98)} ${n(r * 0.85)} L ${n(-r * 0.78)} ${n(r * 0.55)} L ${n(-r * 0.82)} ${n(-r * 0.35)} Z" fill="${col}"/>`;
        s += `<path d="M ${n(r * 1.03)} ${n(-r * 0.1)} L ${n(r * 0.98)} ${n(r * 0.85)} L ${n(r * 0.78)} ${n(r * 0.55)} L ${n(r * 0.82)} ${n(-r * 0.35)} Z" fill="${col}"/>`;
        return s;
      case 'trenzas':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) s += `<circle cx="${n(sx * r * 0.98)}" cy="${n(r * (0.1 + i * 0.3))}" r="${n(r * 0.17)}" fill="${col}" stroke="${osc(col, 0.75)}" stroke-width="1"/>`;
        return s;
      case 'cresta':
        s += `<path d="${capa(r)}" fill="${col}" opacity="0.45"/>`;
        s += `<path d="M ${n(-r * 0.22)} ${n(-r * 0.75)} L ${n(-r * 0.3)} ${n(-r * 1.55)} L 0 ${n(-r * 1.3)} L ${n(r * 0.2)} ${n(-r * 1.6)} L ${n(r * 0.25)} ${n(-r * 0.75)} Z" fill="${col}"/>`;
        return s;
      case 'afro':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        for (let a = 190; a <= 350; a += 20) { const t = (a * Math.PI) / 180; s += `<circle cx="${n(Math.cos(t) * r * 1.02)}" cy="${n(Math.sin(t) * r * 1.02 - r * 0.12)}" r="${n(r * 0.3)}" fill="${col}"/>`; }
        return s;
      case 'pinchos':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        for (let i = -3; i <= 3; i++) s += `<path d="M ${n(i * r * 0.28 - r * 0.2)} ${n(-r * 0.92 + Math.abs(i) * r * 0.06)} L ${n(i * r * 0.32)} ${n(-r * 1.5 + Math.abs(i) * r * 0.12)} L ${n(i * r * 0.28 + r * 0.2)} ${n(-r * 0.92 + Math.abs(i) * r * 0.06)} Z" fill="${col}"/>`;
        return s;
      case 'raya':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        s += `<path d="M ${n(-r * 0.98)} ${n(-r * 0.25)} Q ${n(-r * 0.6)} ${n(-r * 0.95)} ${n(r * 0.3)} ${n(-r * 0.72)} Q ${n(r * 0.75)} ${n(-r * 0.6)} ${n(r * 0.95)} ${n(-r * 0.3)} Q ${n(r * 0.6)} ${n(-r * 0.5)} ${n(-r * 0.1)} ${n(-r * 0.5)} Q ${n(-r * 0.7)} ${n(-r * 0.5)} ${n(-r * 0.98)} ${n(-r * 0.25)} Z" fill="${col}"/>`;
        s += `<path d="M ${n(-r * 0.45)} ${n(-r * 1.12)} Q ${n(-r * 0.4)} ${n(-r * 0.9)} ${n(-r * 0.35)} ${n(-r * 0.7)}" stroke="${osc(col, 1.4)}" stroke-width="${n(r * 0.05)}" fill="none" opacity="0.6"/>`;
        return s;
      case 'tupe':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        s += `<ellipse cx="${n(r * 0.1)}" cy="${n(-r * 1.08)}" rx="${n(r * 0.62)}" ry="${n(r * 0.32)}" fill="${col}" transform="rotate(-10 ${n(r * 0.1)} ${n(-r * 1.08)})"/>`;
        return s;
      case 'ondulado':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        for (const sx of [-1, 1]) s += `<path d="M ${n(sx * r * 1.04)} ${n(-r * 0.15)} Q ${n(sx * r * 0.8)} ${n(r * 0.3)} ${n(sx * r * 1.0)} ${n(r * 0.7)} Q ${n(sx * r * 0.85)} ${n(r * 0.95)} ${n(sx * r * 0.95)} ${n(r * 1.2)} L ${n(sx * r * 1.15)} ${n(r * 0.9)} L ${n(sx * r * 1.12)} ${n(-r * 0.1)} Z" fill="${col}"/>`;
        return s;
      case 'coletas':
        s += `<path d="${capa(r)}" fill="${col}"/>`;
        s += `<path d="M 0 ${n(-r * 1.15)} L 0 ${n(-r * 0.62)}" stroke="${osc(col, 1.35)}" stroke-width="${n(r * 0.05)}" opacity="0.6"/>`;
        return s;
      case 'entradas':
        s += `<path d="${capa(r)}" fill="${col}" opacity="0.28"/>`;
        for (const sx of [-1, 1]) s += `<path d="M ${n(sx * r * 1.03)} ${n(r * 0.05)} Q ${n(sx * r * 1.05)} ${n(-r * 0.75)} ${n(sx * r * 0.55)} ${n(-r * 0.92)} Q ${n(sx * r * 0.75)} ${n(-r * 0.5)} ${n(sx * r * 0.82)} ${n(r * 0.05)} Z" fill="${col}"/>`;
        return s;
      case 'hiyab':
        return `<path fill-rule="evenodd" d="M ${n(-r * 1.2)} ${n(r * 0.2)} Q ${n(-r * 1.3)} ${n(-r * 1.32)} 0 ${n(-r * 1.28)} Q ${n(r * 1.3)} ${n(-r * 1.32)} ${n(r * 1.2)} ${n(r * 0.2)} Q ${n(r * 1.1)} ${n(r * 1.25)} 0 ${n(r * 1.3)} Q ${n(-r * 1.1)} ${n(r * 1.25)} ${n(-r * 1.2)} ${n(r * 0.2)} Z M ${n(-r * 0.86)} 0 Q ${n(-r * 0.86)} ${n(-r * 0.95)} 0 ${n(-r * 0.95)} Q ${n(r * 0.86)} ${n(-r * 0.95)} ${n(r * 0.86)} 0 Q ${n(r * 0.82)} ${n(r * 1.0)} 0 ${n(r * 1.02)} Q ${n(-r * 0.82)} ${n(r * 1.0)} ${n(-r * 0.86)} 0 Z" fill="${col}"/>`;
      default: // corto, coleta, mono
        return `<path d="${capa(r)}" fill="${col}"/>`;
    }
  }

  // ---------- Barba y bigote ----------
  function barba(est, r, col) {
    const completa = (fondo, op = 1) => `<path d="M ${n(-r * 0.88)} ${n(r * 0.05)} Q ${n(-r * 0.82)} ${n(r * fondo)} 0 ${n(r * (fondo - 0.03))} Q ${n(r * 0.82)} ${n(r * fondo)} ${n(r * 0.88)} ${n(r * 0.05)} Q ${n(r * 0.62)} ${n(r * 0.76)} 0 ${n(r * 0.8)} Q ${n(-r * 0.62)} ${n(r * 0.76)} ${n(-r * 0.88)} ${n(r * 0.05)} Z" fill="${col}" opacity="${op}"/>`;
    switch (est) {
      case 'sombra': return completa(1.08, 0.3);
      case 'corta': return completa(1.06, 0.85);
      case 'completa': return completa(1.18);
      case 'larga': return `<path d="M ${n(-r * 0.9)} ${n(r * 0.05)} Q ${n(-r * 0.95)} ${n(r * 1.3)} 0 ${n(r * 1.75)} Q ${n(r * 0.95)} ${n(r * 1.3)} ${n(r * 0.9)} ${n(r * 0.05)} Q ${n(r * 0.62)} ${n(r * 0.76)} 0 ${n(r * 0.8)} Q ${n(-r * 0.62)} ${n(r * 0.76)} ${n(-r * 0.9)} ${n(r * 0.05)} Z" fill="${col}"/>`;
      case 'perilla': return `<path fill-rule="evenodd" d="M ${n(-r * 0.36)} ${n(r * 0.42)} Q ${n(-r * 0.42)} ${n(r * 1.08)} 0 ${n(r * 1.1)} Q ${n(r * 0.42)} ${n(r * 1.08)} ${n(r * 0.36)} ${n(r * 0.42)} Q 0 ${n(r * 0.36)} ${n(-r * 0.36)} ${n(r * 0.42)} Z M ${n(-r * 0.22)} ${n(r * 0.52)} Q 0 ${n(r * 0.74)} ${n(r * 0.22)} ${n(r * 0.52)} Q 0 ${n(r * 0.62)} ${n(-r * 0.22)} ${n(r * 0.52)} Z" fill="${col}"/>`;
      case 'chivo': return `<path d="M ${n(-r * 0.2)} ${n(r * 0.8)} Q 0 ${n(r * 0.74)} ${n(r * 0.2)} ${n(r * 0.8)} L 0 ${n(r * 1.25)} Z" fill="${col}"/>`;
      default: return '';
    }
  }
  function bigote(est, r, col) {
    switch (est) {
      case 'fino': return `<path d="M ${n(-r * 0.3)} ${n(r * 0.42)} Q 0 ${n(r * 0.32)} ${n(r * 0.3)} ${n(r * 0.42)}" stroke="${col}" stroke-width="${n(r * 0.06)}" fill="none" stroke-linecap="round"/>`;
      case 'grueso': return `<path d="M ${n(-r * 0.35)} ${n(r * 0.42)} Q ${n(-r * 0.15)} ${n(r * 0.25)} 0 ${n(r * 0.36)} Q ${n(r * 0.15)} ${n(r * 0.25)} ${n(r * 0.35)} ${n(r * 0.42)} Q 0 ${n(r * 0.42)} ${n(-r * 0.35)} ${n(r * 0.42)} Z" fill="${col}"/>`;
      case 'manubrio': return `<path d="M ${n(-r * 0.3)} ${n(r * 0.42)} Q ${n(-r * 0.15)} ${n(r * 0.27)} 0 ${n(r * 0.36)} Q ${n(r * 0.15)} ${n(r * 0.27)} ${n(r * 0.3)} ${n(r * 0.42)} Q 0 ${n(r * 0.43)} ${n(-r * 0.3)} ${n(r * 0.42)} Z" fill="${col}"/>` +
        [-1, 1].map((sx) => `<path d="M ${n(sx * r * 0.28)} ${n(r * 0.41)} Q ${n(sx * r * 0.5)} ${n(r * 0.42)} ${n(sx * r * 0.52)} ${n(r * 0.26)}" stroke="${col}" stroke-width="${n(r * 0.06)}" fill="none" stroke-linecap="round"/>`).join('');
      default: return '';
    }
  }

  // ---------- Cabeza vista por detrás (nuca y pelo; sin cara) ----------
  function cabezaDetras(c, r, piel, hp, acc) {
    let s = `<circle cx="${n(-r * 0.98)}" cy="${n(r * 0.05)}" r="${n(r * 0.2)}" fill="${osc(piel, 0.9)}"/><circle cx="${n(r * 0.98)}" cy="${n(r * 0.05)}" r="${n(r * 0.2)}" fill="${osc(piel, 0.9)}"/>`;
    if (c.cara === 'ovalada') s += `<ellipse rx="${n(r * 0.9)}" ry="${n(r * 1.06)}" fill="${piel}"/>`;
    else if (c.cara === 'cuadrada') s += `<rect x="${n(-r * 0.95)}" y="${n(-r)}" width="${n(r * 1.9)}" height="${n(r * 1.95)}" rx="${n(r * 0.45)}" fill="${piel}"/>`;
    else s += `<circle r="${r}" fill="${piel}"/>`;
    const p = c.pelo;
    const casquete = (op = 1) => `<path d="M ${n(-r * 1.04)} ${n(r * 0.35)} Q ${n(-r * 1.12)} ${n(-r * 1.22)} 0 ${n(-r * 1.18)} Q ${n(r * 1.12)} ${n(-r * 1.22)} ${n(r * 1.04)} ${n(r * 0.35)} Q 0 ${n(r * 0.62)} ${n(-r * 1.04)} ${n(r * 0.35)} Z" fill="${hp}" opacity="${op}"/>`;
    if (p === 'hiyab') s += `<path d="M ${n(-r * 1.25)} ${n(r * 0.4)} Q ${n(-r * 1.3)} ${n(-r * 1.35)} 0 ${n(-r * 1.3)} Q ${n(r * 1.3)} ${n(-r * 1.35)} ${n(r * 1.25)} ${n(r * 0.4)} L ${n(r * 1.5)} ${n(r * 2.0)} L ${n(-r * 1.5)} ${n(r * 2.0)} Z" fill="${hp}"/>`;
    else if (p === 'rapado') s += casquete(0.55);
    else if (p === 'entradas') s += casquete(0.85);
    else if (p !== 'calvo') s += casquete();
    if (!['calvo', 'rapado', 'hiyab'].includes(p)) s += peloDetras(p, r, hp);
    if (p === 'trenzas') for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) s += `<circle cx="${n(sx * r * 0.6)}" cy="${n(r * (0.4 + i * 0.3))}" r="${n(r * 0.17)}" fill="${hp}" stroke="${osc(hp, 0.75)}" stroke-width="1"/>`;
    const ca = c.colorAcc || '#e94f37';
    if (acc.gorra) s += `<path d="M ${n(-r * 1.06)} ${n(-r * 0.3)} Q ${n(-r * 1.06)} ${n(-r * 1.32)} 0 ${n(-r * 1.3)} Q ${n(r * 1.06)} ${n(-r * 1.32)} ${n(r * 1.06)} ${n(-r * 0.3)} Z" fill="${ca}"/><rect x="${n(-r * 0.3)}" y="${n(-r * 0.42)}" width="${n(r * 0.6)}" height="${n(r * 0.14)}" rx="3" fill="${osc(ca, 0.7)}"/>`;
    if (acc.gorro) s += `<path d="M ${n(-r * 1.05)} ${n(-r * 0.3)} Q ${n(-r * 1.0)} ${n(-r * 1.45)} 0 ${n(-r * 1.42)} Q ${n(r * 1.0)} ${n(-r * 1.45)} ${n(r * 1.05)} ${n(-r * 0.3)} Z" fill="${ca}"/><rect x="${n(-r * 1.1)}" y="${n(-r * 0.5)}" width="${n(r * 2.2)}" height="${n(r * 0.3)}" rx="${n(r * 0.12)}" fill="${osc(ca, 0.78)}"/><circle cx="0" cy="${n(-r * 1.5)}" r="${n(r * 0.24)}" fill="#fff"/>`;
    if (acc.cascos) s += `<path d="M ${n(-r * 1.1)} 0 Q ${n(-r * 1.22)} ${n(-r * 1.6)} 0 ${n(-r * 1.42)} Q ${n(r * 1.22)} ${n(-r * 1.6)} ${n(r * 1.1)} 0" stroke="${ca}" stroke-width="${n(r * 0.17)}" fill="none" stroke-linecap="round"/>`;
    if (acc.lazo) s += `<circle cx="0" cy="${n(-r * 0.2)}" r="${n(r * 0.14)}" fill="${ca}"/>`;
    return s;
  }

  // ---------- Cabeza ----------

  // ---------- Cara de calidad (Avataaars de Pablo Stanley, vía DiceBear; local, sin red) ----------
  // Se dibuja en coordenadas de Avataaars (280×280) y se encaja: centro (140,120) → (0,0), escala r/76.
  const TOPS = { corto: 'shortFlat', raya: 'theCaesarAndSidePart', tupe: 'shortWaved', pinchos: 'shortCurly', rapado: 'theCaesar', flequillo: 'shortRound', rizado: 'curly', afro: 'fro', media: 'bob', largo: 'straight01', ondulado: 'curvy', coleta: 'longButNotTooLong', coletas: 'bigHair', mono: 'bun', trenzas: 'frida', cresta: 'shavedSides', entradas: 'sides', hiyab: 'hijab' };
  const CARAS = {
    sonrisa: ['smile', 'default', 'defaultNatural'], feliz: ['smile', 'happy', 'raisedExcitedNatural'],
    abierta: ['screamOpen', 'default', 'defaultNatural'], tranquila: ['default', 'default', 'defaultNatural'],
    dormido: ['serious', 'closed', 'defaultNatural'], triste: ['sad', 'default', 'sadConcernedNatural'],
    mueca: ['concerned', 'squint', 'sadConcerned'], llora: ['sad', 'cry', 'sadConcernedNatural'],
    vomito: ['vomit', 'closed', 'sadConcerned'], tapada: ['disbelief', 'default', 'sadConcernedNatural'], mareo: ['disbelief', 'xDizzy', 'sadConcerned'],
    susto: ['screamOpen', 'surprised', 'raisedExcited'], enfado: ['grimace', 'squint', 'angry'],
    contento: ['smile', 'happy', 'raisedExcitedNatural'], pena: ['sad', 'default', 'sadConcernedNatural'], nervios: ['grimace', 'side', 'upDownNatural'],
    aburre: ['serious', 'eyeRoll', 'flatNatural'], sorpresa: ['disbelief', 'surprised', 'raisedExcitedNatural'], verguenza: ['twinkle', 'side', 'sadConcernedNatural'],
    calma: ['twinkle', 'closed', 'defaultNatural'], duda: ['disbelief', 'default', 'upDownNatural'],
    dolor: ['concerned', 'squint', 'sadConcerned'], cansado: ['serious', 'closed', 'flatNatural'],
  };
  const hx = (h) => (h || '#000000').replace('#', '').slice(0, 6);
  const NECK_IN = 'v18.4h-4a72 72 0 0 0-72 72v9h200v-9a72 72 0 0 0-72-72h-4v-18.39';
  function sinGrupo(svg, abre) {
    const i = svg.indexOf(abre); if (i < 0) return svg;
    let d = 0, j = i;
    const re = /<g\b|<\/g>/g; re.lastIndex = i;
    let m;
    while ((m = re.exec(svg))) { d += m[0] === '</g>' ? -1 : 1; if (d === 0) { j = m.index + 4; break; } }
    return svg.slice(0, i) + svg.slice(j);
  }
  const cachePro = new Map();
  const FPRO = { pequeno: 1.22, nino: 1.12, adolescente: 1.04, adulto: 1, mayor: 1 };
  // Punto de la cara de Avataaars (x,y en sus coordenadas) → coordenadas de la cabeza.
  const ptPro = (c, r, x, y) => { const k = (r / 76) * (FPRO[c.edad] || 1); return [(x - 140) * k, r * 83 / 76 + (y - 203) * k]; };
  // Forma de la cara y color de ojos sobre la cara de Avataaars (que por sí sola no los trae).
  const OJO_PUPILA = /(<g transform="translate\(76 90\)">[\s\S]*?)<path d="(M3[26][^"]*)" fill="#000" fill-opacity="\.[67]"\/>/;
  function formaYojos(g, c, piel, hp) {
    const f = c.cara === 'redonda' ? `<ellipse cx="132" cy="128" rx="64" ry="58" fill="${piel}"/>`
      : c.cara === 'cuadrada' ? `<rect x="75" y="98" width="114" height="86" rx="15" fill="${piel}"/>` : '';
    if (f) g = g.replace(/(<path d="M132 36a56[^"]*" fill="[^"]*"\/>)/, `$1${f}`);
    const col = c.ojos;
    if (col) g = g.replace(OJO_PUPILA, (m, pre, d) => {
      const redonda = d.startsWith('M36 22a6');
      return `${pre}<path d="${d}" fill="${col}"/>` + (redonda
        ? '<circle cx="30" cy="22" r="3" fill="#15110e"/><circle cx="82" cy="22" r="3" fill="#15110e"/><circle cx="32" cy="20" r="1.5" fill="#fff"/><circle cx="84" cy="20" r="1.5" fill="#fff"/>'
        : '<circle cx="30" cy="25" r="2.2" fill="#15110e"/><circle cx="82" cy="25" r="2.2" fill="#15110e"/>');
    });
    // Cejas: color del pelo (oscurecido) y grosor según la opción.
    if (hp) {
      const fantasia = ['#3a6fd8', '#e36fa8', '#58b368'].includes(hp);
      const cc = fantasia ? '#4a3423' : osc(hp, ['#e2bc6b', '#f3e0a0', '#ececec', '#9a9a9a', '#c7c4bd'].includes(hp) ? 0.62 : 0.78);
      const gr = { finas: [piel, 2.6], gruesas: [cc, 3], pobladas: [cc, 5.2] }[c.cejas];
      const st = gr ? ` stroke="${gr[0]}" stroke-width="${gr[1]}" stroke-linejoin="round"` : '';
      g = g.replace(/(<g transform="translate\(76 82\)">)([\s\S]*?)(<\/g>)/, (m, a, b, z) => a + b.replace(/fill="#000" fill-opacity="\.6"/g, `fill="${cc}" fill-opacity="0.92"${st}`) + z);
    }
    return g;
  }
  function cabezaPro(c, r, piel, hp, acc, boca) {
    if (!window.AVATAAARS) return null;
    const ca = c.colorAcc || '#e94f37', colB = c.colorBarba || hp;
    const cara = CARAS[boca] || CARAS.sonrisa;
    const o = { seed: 'anticipa', skinColor: [hx(piel)], hairColor: [hx(hp)], facialHairColor: [hx(colB)], hatColor: [hx(c.pelo === 'hiyab' ? hp : ca)], clothing: ['shirtCrewNeck'], nose: ['default'], mouth: [cara[0]], eyes: [cara[1]], eyebrows: [cara[2]] };
    let top = TOPS[c.pelo] || 'shortFlat';
    if (acc.gorro) { top = 'winterHat02'; o.hatColor = [hx(ca)]; }
    if (c.pelo === 'calvo' && !acc.gorro) o.topProbability = 0; else { o.top = [top]; o.topProbability = 100; }
    const ba = c.barba || (acc.barba ? 'completa' : ''), bi = c.bigote || (acc.bigote ? 'grueso' : '');
    let fh = '';
    if (ba === 'larga') fh = 'beardMajestic';
    else if (ba === 'completa' || (ba && bi)) fh = 'beardMedium';
    else if (ba) fh = 'beardLight';
    else if (bi) fh = bi === 'grueso' ? 'moustacheMagnum' : 'moustacheFancy';
    if (fh) { o.facialHair = [fh]; o.facialHairProbability = 100; } else o.facialHairProbability = 0;
    const ga = acc.gafasSol ? 'sunglasses' : acc.gafas ? 'prescription02' : '';
    if (ga) { o.accessories = [ga]; o.accessoriesProbability = 100; o.accessoriesColor = ['262e33']; } else o.accessoriesProbability = 0;
    const key = JSON.stringify(o);
    let g = cachePro.get(key);
    if (!g) {
      let sv = window.AVATAAARS(o);
      sv = sv.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<metadata[\s\S]*?<\/metadata>/, '').replace(/<mask id="viewboxMask">[\s\S]*?<\/mask>/, '').replace(' mask="url(#viewboxMask)"', '');
      sv = sinGrupo(sv, '<g transform="translate(0 170)">');
      sv = sv.replace(NECK_IN, 'V203h48V180.61');
      g = sv; cachePro.set(key, g);
    }
    g = formaYojos(g, c, piel, hp);
    // Complementos que Avataaars no trae (en sus coordenadas)
    let x = '';
    if (acc.pendientes) x += '<circle cx="76" cy="134" r="4.5" fill="#f2c94c"/><circle cx="204" cy="134" r="4.5" fill="#f2c94c"/>';
    if (acc.pecas) for (const [a, b] of [[106, 132], [114, 138], [100, 140], [174, 132], [166, 138], [180, 140]]) x += `<circle cx="${a}" cy="${b}" r="1.8" fill="${osc(piel, 0.6)}"/>`;
    if (acc.mascarilla) x += '<path d="M96 128 Q140 118 184 128 L178 170 Q140 196 102 170 Z" fill="#9fd3f0" stroke="#6fb3d9" stroke-width="2"/><path d="M104 146h72M106 160h68" stroke="#6fb3d9" stroke-width="1.6"/><path d="M96 130 L72 116M184 130 L208 116" stroke="#fff" stroke-width="2.5"/>';
    if (acc.audifono) x += '<path d="M204 100 q12 6 6 26" stroke="#d9b38c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="200" cy="122" r="4" fill="#c49a6c"/>';
    if (acc.diadema && c.pelo !== 'hiyab') x += `<path d="M82 98 Q140 -6 198 98" stroke="${ca}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    if (acc.gorra && !acc.gorro) x += `<path d="M78 88 Q78 14 140 14 Q202 14 202 88 Z" fill="${ca}"/><path d="M140 14 v74" stroke="${osc(ca, 0.85)}" stroke-width="2"/><ellipse cx="178" cy="88" rx="58" ry="10" fill="${osc(ca, 0.75)}"/>`;
    if (acc.cascos) x += `<path d="M68 112 Q62 2 140 4 Q218 2 212 112" stroke="${ca}" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="52" y="88" width="26" height="50" rx="11" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="3"/><rect x="202" y="88" width="26" height="50" rx="11" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="3"/>`;
    if (acc.lazo && !acc.gorro) x += `<g transform="translate(186 44)"><path d="M0 0 L-16 -11 L-16 11 Z M0 0 L16 -11 L16 11 Z" fill="${ca}"/><circle r="5" fill="${osc(ca, 0.75)}"/></g>`;
    const k = (r / 76) * (FPRO[c.edad] || 1);
    return `<g transform="translate(0 ${n(r * 83 / 76)}) scale(${n(k * 1000) / 1000}) translate(-140 -203)">${g}${x}</g>`;
  }


  let cqId = 0;
  function cabezaProDetras(c, r, piel, hp, acc) {
    if (!window.AVATAAARS) return null;
    const ca = c.colorAcc || '#e94f37';
    const o = { seed: 'anticipa', skinColor: [hx(piel)], hairColor: [hx(hp)], hatColor: [hx(c.pelo === 'hiyab' ? hp : ca)], clothing: ['shirtCrewNeck'], facialHairProbability: 0, accessoriesProbability: 0 };
    let top = TOPS[c.pelo] || 'shortFlat';
    if (acc.gorro) { top = 'winterHat02'; o.hatColor = [hx(ca)]; }
    const calvo = c.pelo === 'calvo' && !acc.gorro;
    if (calvo) o.topProbability = 0; else { o.top = [top]; o.topProbability = 100; }
    let sv = window.AVATAAARS(o);
    sv = sv.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<metadata[\s\S]*?<\/metadata>/, '').replace(/<mask id="viewboxMask">[\s\S]*?<\/mask>/, '').replace(' mask="url(#viewboxMask)"', '');
    for (const t of ['<g transform="translate(0 170)">', '<g transform="translate(78 134)">', '<g transform="translate(104 122)">', '<g transform="translate(76 90)">', '<g transform="translate(76 82)">']) sv = sinGrupo(sv, t);
    sv = sv.replace(NECK_IN, 'V203h48V180.61');
    sv = formaYojos(sv, c, piel, hp);
    // Casquete de pelo por detrás (cubre donde estaría la cara), del color del pelo o del pañuelo.
    if (!calvo) {
      const largo = ['largo', 'ondulado', 'media', 'coleta', 'coletas', 'trenzas', 'afro', 'rizado', 'hiyab', 'mono'].includes(c.pelo) || acc.gorro;
      const yc = c.pelo === 'hiyab' ? 215 : largo ? 196 : c.pelo === 'entradas' ? 124 : 142;
      const id = 'cq' + (++cqId);
      const op = c.pelo === 'rapado' ? 0.6 : 1;
      const head = 'M132 36a56 56 0 0 0-56 56v6.17A12 12 0 0 0 66 110v14a12 12 0 0 0 10.3 11.88 56.04 56.04 0 0 0 31.7 44.73V203h48V180.61a56.04 56.04 0 0 0 31.7-44.73A12 12 0 0 0 198 124v-14a12 12 0 0 0-10-11.83V92a56 56 0 0 0-56-56Z';
      const cq = `<clipPath id="${id}"><rect x="0" y="0" width="280" height="${yc}"/></clipPath><ellipse cx="140" cy="${largo ? 112 : 100}" rx="58" ry="${largo ? 80 : 64}" fill="${acc.gorro ? ca : hp}" opacity="${op}" clip-path="url(#${id})"/>`;
      sv = sv.replace('<g transform="translate(-1)">', cq + '<g transform="translate(-1)">');
    }
    let x = '';
    if (acc.pendientes) x += '<circle cx="76" cy="134" r="4.5" fill="#f2c94c"/><circle cx="204" cy="134" r="4.5" fill="#f2c94c"/>';
    if (acc.gorra && !acc.gorro) x += `<path d="M78 92 Q78 14 140 14 Q202 14 202 92 Z" fill="${ca}"/><rect x="128" y="80" width="24" height="10" rx="4" fill="${osc(ca, 0.7)}"/>`;
    if (acc.cascos) x += `<path d="M68 112 Q62 2 140 4 Q218 2 212 112" stroke="${ca}" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="52" y="88" width="26" height="50" rx="11" fill="${ca}"/><rect x="202" y="88" width="26" height="50" rx="11" fill="${ca}"/>`;
    if (acc.lazo && !acc.gorro) x += `<g transform="translate(94 44)"><path d="M0 0 L-16 -11 L-16 11 Z M0 0 L16 -11 L16 11 Z" fill="${ca}"/><circle r="5" fill="${osc(ca, 0.75)}"/></g>`;
    if (acc.mascarilla) x += '<path d="M72 116 L96 132M208 116 L184 132" stroke="#fff" stroke-width="3"/>';
    const k = (r / 76) * (FPRO[c.edad] || 1);
    return `<g transform="translate(0 ${n(r * 83 / 76)}) scale(${n(k * 1000) / 1000}) translate(-140 -203)">${sv}${x}</g>`;
  }

  // ---------- Cara propia de SAAC Med (láminas de Santi, 27-12-2026; js/cara.js y js/cara-pelo.js) ----------
  // Ocupa la misma caja que ocupaba la cara anterior, para que cuerpos, gestos y escenas no cambien.
  function geoSAAC(c, r) {
    const k = (r / 76) * (FPRO[c.edad] || 1);
    const R = 71.7 * k;
    // con las imágenes de Santi la barbilla queda más alta (0,8 R): se baja la cabeza para que el cuello sea corto
    const cy = r * 83 / 76 - 96.7 * k + (window.CARAIMG ? R * 0.42 : 0);
    return { R, cy, k };
  }
  function opcSAAC(c, piel, hp, acc, boca) {
    return { forma: c.cara || 'redonda', piel, ojos: c.ojos, exp: boca, cejas: c.cejas, arrugas: c.edad === 'mayor' || c.edad === 'adulto' ? c.arrugas || '' : '', colorCejas: c.pelo === 'calvo' || !hp ? undefined : ['#77736e', '#9a9a9a', '#c7c4bd', '#ececec'].includes(hp) ? osc(hp, 0.7) : (['#e2bc6b', '#f3e0a0', '#3a6fd8', '#e36fa8', '#58b368'].includes(hp) ? undefined : osc(hp, 0.85)),
      pelo: c.pelo === 'calvo' ? '' : (c.pelo || 'corto'), colorPelo: hp, barba: c.barba || (acc.barba ? 'completa' : ''), bigote: c.bigote || (acc.bigote ? 'grueso' : ''), colorBarba: c.colorBarba || hp, acc, colorAcc: c.colorAcc || '#e94f37', tapones: acc.tapones };
  }
  function cabezaSAAC(c, r, piel, hp, acc, boca, detras) {
    if (!window.CARA) return null;
    const { R, cy } = geoSAAC(c, r);
    const o = opcSAAC(c, piel, hp, acc, boca);
    const borde = osc(piel, 0.72);
    // cuello (lo tapa el cuerpo por abajo)
    // cuello: solo los lados perfilados (sin raya arriba ni abajo) y un escote curvo sobre la camiseta
    const yb = r * 83 / 76 + 2, y0 = cy + R * 0.6, xc = R * 0.255;
    const cuello = (detras || !window.CARAIMG
      ? `<rect x="${n(-R * 0.26)}" y="${n(y0)}" width="${n(R * 0.52)}" height="${n(yb - y0)}" fill="${piel}" stroke="${borde}" stroke-width="${n(R * 0.02)}"/>`
      : '') + (detras || window.CARAIMG ? '' : `<path d="M ${n(-R * 0.26)} ${n(cy + R * 0.95)} Q 0 ${n(cy + R * 1.1)} ${n(R * 0.26)} ${n(cy + R * 0.95)}" stroke="${osc(piel, 0.88)}" stroke-width="${n(R * 0.08)}" fill="none"/>`);
    // De frente: las imágenes de Santi (CARAIMG); de espaldas, el dibujo vectorial.
    if (!detras && window.CARAIMG) o.cuello = { y0: (y0 - cy) / R, yb: (yb - cy) / R, borde };
    const cab = detras ? window.CARA.espalda(o, R) : (window.CARAIMG ? window.CARAIMG.cabeza(o, R) : window.CARA.cabeza(o, R));
    return `${window.CARA.DEFS}${cuello}<g transform="translate(0 ${n(cy)})">${cab}</g>`;
  }

  function cabeza(c, o = {}) {
    const M = MED[c.edad] || MED.nino;
    const r = M.r;
    const piel = PIEL[c.piel] || PIEL[2];
    const hp = c.colorPelo || '#3b2414';
    const acc = c.acc || {};
    let boca = o.boca || c.expresion || 'sonrisa';
    // protagonista en las escenas: boca abierta → risa abierta; el resto de caras serias o de molestia → sonrisa
    if (c.positivo) boca = boca === 'abierta' ? 'feliz' : ['sonrisa', 'feliz', 'contento', 'dormido'].includes(boca) ? boca : 'sonrisa';
    if (o.espalda) { const pd = o.dibujoSimple ? null : (cabezaSAAC(c, r, piel, hp, acc, boca, true) ?? cabezaProDetras(c, r, piel, hp, acc)); return pd !== null ? pd : cabezaDetras(c, r, piel, hp, acc); }
    const fotoC = fotoDe(c, o);
    if (fotoC) {
      // Cara con foto real: exactamente lo que quedó dentro del óvalo del recortador (fotos.js: centro +0,04, semiejes 0,66 × 0,86
      // del radio del círculo). El óvalo se escala a la altura de la cabeza dibujada (la expresión no cambia).
      const id = 'cf' + (++fotoId), K = r * 1.28, ex = K * 0.66, ey = K * 0.86, ecy = K * 0.04;
      return `<defs><clipPath id="${id}"><ellipse cy="${n(ecy)}" rx="${n(ex)}" ry="${n(ey)}"/></clipPath></defs><ellipse cy="${n(ecy)}" rx="${n(ex + 2.5)}" ry="${n(ey + 2.5)}" fill="#fff"/>` +
        `<image href="${fotoC}" x="${n(-K)}" y="${n(-K)}" width="${n(K * 2)}" height="${n(K * 2)}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` +
        `<ellipse cy="${n(ecy)}" rx="${n(ex + 1)}" ry="${n(ey + 1)}" fill="none" stroke="${osc(PIEL[c.piel] || PIEL[2], 0.8)}" stroke-width="1.5"/>`;
    }
    if (!o.dibujoSimple) { const pr = cabezaSAAC(c, r, piel, hp, acc, boca) ?? cabezaPro(c, r, piel, hp, acc, boca); if (pr !== null) return pr; }
    let s = o.sinDetras ? '' : peloDetras(c.pelo, r, hp);
    s += `<circle cx="${n(-r * 0.98)}" cy="${n(r * 0.05)}" r="${n(r * 0.2)}" fill="${osc(piel, 0.95)}"/><circle cx="${n(r * 0.98)}" cy="${n(r * 0.05)}" r="${n(r * 0.2)}" fill="${osc(piel, 0.95)}"/>`;
    if (acc.pendientes) s += `<circle cx="${n(-r * 0.98)}" cy="${n(r * 0.3)}" r="${n(r * 0.07)}" fill="#f2c94c"/><circle cx="${n(r * 0.98)}" cy="${n(r * 0.3)}" r="${n(r * 0.07)}" fill="#f2c94c"/>`;
    if (c.cara === 'ovalada') s += `<ellipse rx="${n(r * 0.9)}" ry="${n(r * 1.06)}" fill="${piel}"/>`;
    else if (c.cara === 'cuadrada') s += `<rect x="${n(-r * 0.95)}" y="${n(-r)}" width="${n(r * 1.9)}" height="${n(r * 1.95)}" rx="${n(r * 0.45)}" fill="${piel}"/>`;
    else s += `<circle r="${r}" fill="${piel}"/>`;
    s += `<circle cx="${n(-r * 0.55)}" cy="${n(r * 0.32)}" r="${n(r * 0.16)}" fill="#ff7a7a" opacity="0.25"/><circle cx="${n(r * 0.55)}" cy="${n(r * 0.32)}" r="${n(r * 0.16)}" fill="#ff7a7a" opacity="0.25"/>`;
    if (acc.pecas) for (const [x, y] of [[-0.6, 0.15], [-0.48, 0.25], [-0.66, 0.3], [0.6, 0.15], [0.48, 0.25], [0.66, 0.3]]) s += `<circle cx="${n(r * x)}" cy="${n(r * y)}" r="${n(r * 0.035)}" fill="${osc(piel, 0.6)}"/>`;
    // ojos
    for (const sx of [-1, 1]) {
      const x = sx * r * 0.36, y = -r * 0.02;
      if (boca === 'dormido') {
        s += `<path d="M ${n(x - r * 0.15)} ${n(y)} Q ${n(x)} ${n(y + r * 0.12)} ${n(x + r * 0.15)} ${n(y)}" stroke="#2a2a2a" stroke-width="${n(r * 0.06)}" fill="none" stroke-linecap="round"/>`;
      } else {
        s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.16)}" ry="${n(r * 0.19)}" fill="#fff"/>`;
        s += `<circle cx="${n(x)}" cy="${n(y + r * 0.02)}" r="${n(r * 0.11)}" fill="${c.ojos || '#5a3a1e'}"/>`;
        s += `<circle cx="${n(x)}" cy="${n(y + r * 0.02)}" r="${n(r * 0.055)}" fill="#111"/>`;
        s += `<circle cx="${n(x + r * 0.04)}" cy="${n(y - r * 0.03)}" r="${n(r * 0.028)}" fill="#fff"/>`;
      }
      const bc = c.pelo === 'calvo' ? osc(piel, 0.55) : hp;
      const cg = { finas: 0.045, normales: 0.07, gruesas: 0.11, pobladas: 0.14 }[c.cejas] || 0.07;
      s += `<path d="M ${n(x - r * 0.17)} ${n(y - r * 0.3)} Q ${n(x)} ${n(y - r * 0.4)} ${n(x + r * 0.17)} ${n(y - r * 0.3)}" stroke="${bc}" stroke-width="${n(r * cg)}" fill="none" stroke-linecap="round"/>`;
    }
    s += `<path d="M ${n(-r * 0.06)} ${n(r * 0.2)} Q 0 ${n(r * 0.3)} ${n(r * 0.06)} ${n(r * 0.2)}" stroke="${osc(piel, 0.7)}" stroke-width="${n(r * 0.05)}" fill="none" stroke-linecap="round"/>`;
    const colB = c.colorBarba || hp;
    s += barba(c.barba || (acc.barba ? 'completa' : ''), r, colB);
    if (false) s += `<path d="M ${n(-r * 0.88)} ${n(r * 0.05)} Q ${n(-r * 0.82)} ${n(r * 1.18)} 0 ${n(r * 1.15)} Q ${n(r * 0.82)} ${n(r * 1.18)} ${n(r * 0.88)} ${n(r * 0.05)} Q ${n(r * 0.62)} ${n(r * 0.76)} 0 ${n(r * 0.8)} Q ${n(-r * 0.62)} ${n(r * 0.76)} ${n(-r * 0.88)} ${n(r * 0.05)} Z" fill="${hp}"/>`;
    // boca
    if (boca === 'abierta') {
      s += `<ellipse cx="0" cy="${n(r * 0.56)}" rx="${n(r * 0.2)}" ry="${n(r * 0.18)}" fill="#7a2230"/><ellipse cx="0" cy="${n(r * 0.65)}" rx="${n(r * 0.12)}" ry="${n(r * 0.07)}" fill="#e46b78"/>`;
    } else if (boca === 'tranquila' || boca === 'dormido') {
      s += `<path d="M ${n(-r * 0.15)} ${n(r * 0.53)} Q 0 ${n(r * 0.6)} ${n(r * 0.15)} ${n(r * 0.53)}" stroke="#8a3b2b" stroke-width="${n(r * 0.06)}" fill="none" stroke-linecap="round"/>`;
    } else if (boca === 'triste' || boca === 'mueca' || boca === 'llora') {
      s += `<path d="M ${n(-r * 0.24)} ${n(r * 0.62)} Q 0 ${n(r * (boca === 'triste' ? 0.44 : 0.38))} ${n(r * 0.24)} ${n(r * 0.62)}" stroke="#8a3b2b" stroke-width="${n(r * 0.07)}" fill="none" stroke-linecap="round"/>`;
      if (boca !== 'triste') for (const sx of [-1, 1]) s += `<path d="M ${n(sx * r * 0.18)} ${n(-r * 0.4)} L ${n(sx * r * 0.52)} ${n(-r * 0.3)}" stroke="${c.pelo === 'calvo' ? osc(piel, 0.55) : hp}" stroke-width="${n(r * 0.08)}" stroke-linecap="round"/>`;
      if (boca === 'llora') for (const sx of [-1, 1]) s += `<path d="M ${n(sx * r * 0.42)} ${n(r * 0.16)} q ${n(-r * 0.08)} ${n(r * 0.22)} 0 ${n(r * 0.3)} q ${n(r * 0.08)} ${n(-r * 0.08)} 0 ${n(-r * 0.3)} Z" fill="#4fc3f7"/>`;
    } else if (boca === 'feliz') {
      s += `<path d="M ${n(-r * 0.3)} ${n(r * 0.42)} Q 0 ${n(r * 0.85)} ${n(r * 0.3)} ${n(r * 0.42)} Z" fill="#7a2230"/><path d="M ${n(-r * 0.22)} ${n(r * 0.46)} L ${n(r * 0.22)} ${n(r * 0.46)} L ${n(r * 0.18)} ${n(r * 0.53)} L ${n(-r * 0.18)} ${n(r * 0.53)} Z" fill="#fff"/>`;
    } else {
      s += `<path d="M ${n(-r * 0.25)} ${n(r * 0.45)} Q 0 ${n(r * 0.68)} ${n(r * 0.25)} ${n(r * 0.45)}" stroke="#8a3b2b" stroke-width="${n(r * 0.07)}" fill="none" stroke-linecap="round"/>`;
    }
    s += bigote(c.bigote || (acc.bigote ? 'grueso' : ''), r, colB);
    if (false) s += `<path d="M ${n(-r * 0.35)} ${n(r * 0.42)} Q ${n(-r * 0.15)} ${n(r * 0.25)} 0 ${n(r * 0.36)} Q ${n(r * 0.15)} ${n(r * 0.25)} ${n(r * 0.35)} ${n(r * 0.42)} Q 0 ${n(r * 0.42)} ${n(-r * 0.35)} ${n(r * 0.42)} Z" fill="${hp}"/>`;
    s += peloDelante(c.pelo, r, hp);
    const ca = c.colorAcc || '#e94f37';
    if (acc.gorra) {
      s += `<path d="M ${n(-r * 1.06)} ${n(-r * 0.35)} Q ${n(-r * 1.06)} ${n(-r * 1.32)} 0 ${n(-r * 1.3)} Q ${n(r * 1.06)} ${n(-r * 1.32)} ${n(r * 1.06)} ${n(-r * 0.35)} Z" fill="${ca}"/>`;
      s += `<ellipse cx="${n(r * 0.55)}" cy="${n(-r * 0.36)}" rx="${n(r * 0.78)}" ry="${n(r * 0.15)}" fill="${osc(ca, 0.75)}"/>`;
    }
    if (acc.gafas) {
      for (const sx of [-1, 1]) s += `<circle cx="${n(sx * r * 0.36)}" cy="${n(-r * 0.02)}" r="${n(r * 0.26)}" fill="rgba(255,255,255,0.15)" stroke="#2b2b2b" stroke-width="${n(r * 0.06)}"/>`;
      s += `<path d="M ${n(-r * 0.1)} ${n(-r * 0.04)} Q 0 ${n(-r * 0.12)} ${n(r * 0.1)} ${n(-r * 0.04)}" stroke="#2b2b2b" stroke-width="${n(r * 0.06)}" fill="none"/>`;
    }
    if (acc.cascos) {
      s += `<path d="M ${n(-r * 1.1)} 0 Q ${n(-r * 1.22)} ${n(-r * 1.6)} 0 ${n(-r * 1.42)} Q ${n(r * 1.22)} ${n(-r * 1.6)} ${n(r * 1.1)} 0" stroke="${ca}" stroke-width="${n(r * 0.17)}" fill="none" stroke-linecap="round"/>`;
      for (const sx of [-1, 1]) s += `<rect x="${n(sx > 0 ? r * 0.88 : -r * 1.3)}" y="${n(-r * 0.38)}" width="${n(r * 0.42)}" height="${n(r * 0.78)}" rx="${n(r * 0.18)}" fill="${ca}" stroke="${osc(ca, 0.7)}" stroke-width="2"/>`;
    }
    if (acc.mascarilla) {
      s += `<path d="M ${n(-r * 0.62)} ${n(r * 0.12)} Q 0 ${n(r * 0.02)} ${n(r * 0.62)} ${n(r * 0.12)} L ${n(r * 0.55)} ${n(r * 0.72)} Q 0 ${n(r * 0.95)} ${n(-r * 0.55)} ${n(r * 0.72)} Z" fill="#9fd3f0" stroke="#6fb3d9" stroke-width="1.5"/>`;
      s += `<path d="M ${n(-r * 0.5)} ${n(r * 0.35)} h ${n(r)} M ${n(-r * 0.5)} ${n(r * 0.52)} h ${n(r)}" stroke="#6fb3d9" stroke-width="1.2"/><path d="M ${n(-r * 0.62)} ${n(r * 0.15)} L ${n(-r * 0.95)} 0 M ${n(r * 0.62)} ${n(r * 0.15)} L ${n(r * 0.95)} 0" stroke="#fff" stroke-width="1.5"/>`;
    }
    if (acc.gafasSol) {
      for (const sx of [-1, 1]) s += `<rect x="${n(sx * r * 0.36 - r * 0.27)}" y="${n(-r * 0.2)}" width="${n(r * 0.54)}" height="${n(r * 0.36)}" rx="${n(r * 0.12)}" fill="#263238" stroke="#111" stroke-width="${n(r * 0.05)}"/>`;
      s += `<path d="M ${n(-r * 0.09)} ${n(-r * 0.08)} h ${n(r * 0.18)}" stroke="#111" stroke-width="${n(r * 0.06)}"/>`;
    }
    if (acc.audifono) s += `<path d="M ${n(r * 0.98)} ${n(-r * 0.22)} q ${n(r * 0.32)} ${n(r * 0.1)} ${n(r * 0.12)} ${n(r * 0.48)}" stroke="#d9b38c" stroke-width="${n(r * 0.14)}" fill="none" stroke-linecap="round"/><circle cx="${n(r * 0.9)}" cy="${n(r * 0.12)}" r="${n(r * 0.07)}" fill="#c49a6c"/>`;
    if (acc.diadema) s += `<path d="M ${n(-r * 0.98)} ${n(-r * 0.25)} Q 0 ${n(-r * 1.45)} ${n(r * 0.98)} ${n(-r * 0.25)}" stroke="${ca}" stroke-width="${n(r * 0.13)}" fill="none" stroke-linecap="round"/>`;
    if (acc.gorro) {
      s += `<path d="M ${n(-r * 1.05)} ${n(-r * 0.3)} Q ${n(-r * 1.0)} ${n(-r * 1.45)} 0 ${n(-r * 1.42)} Q ${n(r * 1.0)} ${n(-r * 1.45)} ${n(r * 1.05)} ${n(-r * 0.3)} Z" fill="${ca}"/>`;
      s += `<rect x="${n(-r * 1.1)}" y="${n(-r * 0.5)}" width="${n(r * 2.2)}" height="${n(r * 0.3)}" rx="${n(r * 0.12)}" fill="${osc(ca, 0.78)}"/><circle cx="0" cy="${n(-r * 1.5)}" r="${n(r * 0.24)}" fill="#fff"/>`;
    }
    if (acc.lazo) {
      const x = r * 0.72, y = -r * 0.85;
      s += `<path d="M ${n(x)} ${n(y)} L ${n(x - r * 0.3)} ${n(y - r * 0.2)} L ${n(x - r * 0.3)} ${n(y + r * 0.2)} Z M ${n(x)} ${n(y)} L ${n(x + r * 0.3)} ${n(y - r * 0.2)} L ${n(x + r * 0.3)} ${n(y + r * 0.2)} Z" fill="${ca}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.09)}" fill="${osc(ca, 0.75)}"/>`;
    }
    return s;
  }

  // Dibujo de la camiseta: icono (sin emojis), claro u oscuro según el color de la ropa.
  function estampa(c, y, tam) {
    if (!window.ICO) return '';
    const k = ICO.de(c.estampado) || c.estampado;
    const h = (c.colorSup || '#2d9cdb').replace('#', '');
    const lum = (0.299 * parseInt(h.substr(0, 2), 16) + 0.587 * parseInt(h.substr(2, 2), 16) + 0.114 * parseInt(h.substr(4, 2), 16)) / 255;
    return ICO.en(k, 0, y, tam, lum > 0.6 ? '#1f2d3a' : '#ffffff');
  }

  // ---------- Cuerpo ----------
  function geometria(c, o = {}) {
    const M = MED[c.edad] || MED.nino;
    let pose = o.pose || 'pie';
    if (pose === 'pie' && (c.acc || {}).silla && !o.sinAyudas && !o.espalda) pose = 'sentado';
    const legF = M.H * 0.4, torso = M.H * 0.3;
    const leg = pose === 'sentado' ? legF * 0.55 : pose === 'tumbado' ? legF : legF;
    const hipY = -leg, shY = hipY - torso, headY = shY - 4 - M.r * 0.92;
    const tw = M.tw * ({ delgado: 0.86, normal: 1, fuerte: 1.2, grande: 1.38 }[c.complexion] || 1);
    const aw = tw * 0.42, armL = torso * 0.95;
    return { M, r: M.r, tw, leg, legF, torso, hipY, shY, headY, aw, armL, pose };
  }

  function dibujar(c, o = {}) {
    const g = geometria(c, o);
    const { r, tw, leg, torso, hipY, shY, headY, aw, armL } = g;
    const piel = PIEL[c.piel] || PIEL[2];
    const sup = c.superior || 'camiseta', inf = c.inferior || 'largo';
    let cs = c.colorSup || '#3a7bd5', ci = c.colorInf || '#2f3e5c';
    if (sup === 'pijama') ci = cs;
    const acc = c.acc || {};
    const ca = c.colorAcc || '#e94f37';
    const brazo = o.brazo || 'normal';
    const sentado = g.pose === 'sentado';
    const atras = !!o.espalda;
    // extremidades que faltan (c.falta: bd/bi brazo derecho/izquierdo, pd/pi pierna); de frente, la derecha de la persona queda a la izquierda de la pantalla
    const F = c.falta || {};
    const faltaB = (lado) => !!F[(lado < 0) !== atras ? 'bd' : 'bi'], faltaP = (lado) => !!F[(lado < 0) !== atras ? 'pd' : 'pi'];
    let s = fotoDe(c, o) || atras || ((window.CARA || window.AVATAAARS) && !o.dibujoSimple) ? '' : `<g transform="translate(0,${n(headY)})">${peloDetras(c.pelo, r, c.colorPelo || '#3b2414')}</g>`;
    if (acc.mochila && !atras) s += `<rect x="${n(-tw * 1.12)}" y="${n(shY - 2)}" width="${n(tw * 2.24)}" height="${n(torso * 0.85)}" rx="${n(tw * 0.4)}" fill="${osc(ca, 0.8)}"/>`;
    if (sup === 'capa' && !atras) s += `<path d="M ${n(-tw * 0.9)} ${n(shY)} L ${n(tw * 0.9)} ${n(shY)} L ${n(tw * 1.5)} ${n(hipY + leg * 0.6)} L ${n(-tw * 1.5)} ${n(hipY + leg * 0.6)} Z" fill="${osc(cs, 0.8)}"/>`;
    const ayudas = !o.sinAyudas && !atras;
    // silla de ruedas (detrás del cuerpo): respaldo, asiento, ruedas grandes a los lados, ruedecitas y reposapiés
    // silla de ruedas, vista de frente: empuñaduras sobre los hombros, respaldo, ruedas grandes por fuera de los brazos
    // con su aro, reposapiernas con cincha y reposapiés; las ruedecitas delanteras van delante de las piernas (más abajo)
    // silla de ruedas, vista de frente, en gris y azul oscuro. La persona va subida (L) sobre el asiento y los reposapiés;
    // las ruedas y las ruedecitas tocan el suelo; las manos se apoyan en los aros de las ruedas.
    const silla = ayudas && acc.silla && sentado ? (() => { const Rw = Math.max(leg * 1.0, torso * 0.66), Rc = Math.max(8, Rw * 0.2);
      return { Rw, Rc, L: Rc * 1.5, rx: Rw * 0.4, xw: tw + aw + Rw * 0.1, met: '#9aa6b2', metO: '#6b7785', neu: '#2b3138', tela: '#33414f' }; })() : null;
    if (silla) {
      const { Rw, rx, xw, met, metO, neu, tela, L } = silla, hY = hipY - L, yTop = shY - L - torso * 0.2;
      // respaldo tapizado y empuñaduras
      s += `<rect x="${n(-tw * 0.98)}" y="${n(yTop + 6)}" width="${n(tw * 1.96)}" height="${n(hY - yTop)}" rx="${n(tw * 0.18)}" fill="${tela}"/>`;
      s += [-1, 1].map((k) => `<path d="M ${n(k * tw * 0.98)} ${n(hY + 4)} L ${n(k * tw * 0.98)} ${n(yTop)}" stroke="${met}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M ${n(k * tw * 0.98)} ${n(yTop)} L ${n(k * tw * 1.18)} ${n(yTop - 6)}" stroke="${neu}" stroke-width="7" stroke-linecap="round"/>`).join('');
      // ruedas grandes con radios y aro para empujar
      s += [-1, 1].map((k) => { const cx = k * xw, cy = -Rw;
        return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(Rw)}" fill="${neu}"/>` +
          `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.8)}" ry="${n(Rw * 0.87)}" fill="#e9eef2"/>` +
          [0, 30, 60, 90, 120, 150].map((a) => { const t = a * Math.PI / 180; return `<path d="M ${n(cx - Math.cos(t) * rx * 0.78)} ${n(cy - Math.sin(t) * Rw * 0.85)} L ${n(cx + Math.cos(t) * rx * 0.78)} ${n(cy + Math.sin(t) * Rw * 0.85)}" stroke="${met}" stroke-width="1.2"/>`; }).join('') +
          `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.22)}" ry="${n(Rw * 0.16)}" fill="${metO}"/>` +
          `<ellipse cx="${n(cx + k * rx * 0.28)}" cy="${n(cy)}" rx="${n(rx * 0.74)}" ry="${n(Rw * 0.8)}" fill="none" stroke="${metO}" stroke-width="2.5"/>`; }).join('');
      // asiento (cojín y travesaño) y reposabrazos
      s += `<rect x="${n(-xw)}" y="${n(hY + 4)}" width="${n(xw * 2)}" height="6" rx="3" fill="${met}"/><rect x="${n(-tw * 1.12)}" y="${n(hY - 6)}" width="${n(tw * 2.24)}" height="12" rx="5" fill="${tela}"/>`;
      s += [-1, 1].map((k) => `<path d="M ${n(k * tw * 0.98)} ${n(hY - torso * 0.3)} L ${n(k * (xw - rx * 0.2))} ${n(hY - torso * 0.3)} L ${n(k * (xw - rx * 0.2))} ${n(hY + 4)}" stroke="${met}" stroke-width="4" fill="none" stroke-linejoin="round"/>` +
        `<path d="M ${n(k * tw * 1.0)} ${n(hY - torso * 0.3)} L ${n(k * (xw - rx * 0.25))} ${n(hY - torso * 0.3)}" stroke="${neu}" stroke-width="7" stroke-linecap="round"/>`).join('');
      // reposapiernas: tubos, cincha y reposapiés a la altura de los pies (subidos L)
      s += [-1, 1].map((k) => `<path d="M ${n(k * tw * 0.95)} ${n(hY + 8)} L ${n(k * tw * 1.02)} ${n(-L + 2)}" stroke="${met}" stroke-width="4" stroke-linecap="round"/>`).join('');
      s += `<rect x="${n(-tw * 0.95)}" y="${n(hY + leg * 0.45)}" width="${n(tw * 1.9)}" height="${n(Math.max(6, leg * 0.16))}" rx="3" fill="${tela}"/>`;
      s += [-1, 1].map((k) => { const fx = k * (tw * 0.49 + 3), fw = tw * 0.95; return `<path d="M ${n(fx - fw / 2)} ${n(-L - 1)} L ${n(fx + fw / 2)} ${n(-L - 1)} L ${n(fx + fw / 2 + 3)} ${n(-L + 6)} L ${n(fx - fw / 2 - 3)} ${n(-L + 6)} Z" fill="${metO}"/>`; }).join('');
    }
    const iCuerpo = s.length;
    // piernas
    const lw = tw * 0.78;
    const pantalon = inf === 'falda' || sup === 'vestido' ? piel : ci;
    const lapH = leg * 0.5;
    const lapCol = sup === 'vestido' ? cs : inf === 'falda' ? ci : ci;
    const protP = (x0, yIni) => { const yR = yIni, met = '#9aa6b2', enc = '#4a5562', ws = lw * 0.86;
      return `<rect x="${n(x0 + (lw - ws) / 2)}" y="${n(yR)}" width="${n(ws)}" height="${n(Math.max(8, -yR * 0.32))}" rx="${n(ws * 0.35)}" fill="${enc}"/>` +
        `<rect x="${n(x0 + lw * 0.37)}" y="${n(yR + Math.max(8, -yR * 0.32) - 2)}" width="${n(lw * 0.26)}" height="${n(-yR - Math.max(8, -yR * 0.32) - 4)}" rx="2" fill="${met}"/>` +
        `<rect x="${n(x0 + lw * 0.3)}" y="${n(yR + Math.max(8, -yR * 0.32) + 1)}" width="${n(lw * 0.4)}" height="4" rx="2" fill="${osc(met, 0.8)}"/>`; };
    for (const x0 of [-tw * 0.88, tw * 0.1]) {
      const conProt = acc.protesisPierna && x0 > 0;
      if (faltaP(x0 < 0 ? -1 : 1)) {
        // muñón: el pantalón cerrado justo bajo la cadera (sentado lo tapa el regazo); con prótesis, la prótesis desde ahí
        const yM = hipY + leg * (sentado ? 0.3 : 0.2);
        if (!sentado) s += `<rect x="${n(x0)}" y="${n(hipY)}" width="${n(lw)}" height="${n(yM - hipY)}" rx="${n(lw * 0.45)}" fill="${inf === 'corto' && sup !== 'vestido' ? ci : pantalon}"/>`;
        if (conProt) { s += protP(x0, yM - 2); s += `<ellipse cx="${n(x0 + lw / 2 + 3)}" cy="-4" rx="${n(lw * 0.64)}" ry="7" fill="${c.zapatos || '#e94f37'}"/>`; }
        continue;
      }
      if (sentado && conProt) {
        const y0 = hipY + lapH * 0.6;
        s += protP(x0, y0);
      } else if (conProt) {
        const rod = hipY + leg * 0.52;
        s += `<rect x="${n(x0)}" y="${n(hipY)}" width="${n(lw)}" height="${n(rod - hipY)}" rx="5" fill="${inf === 'corto' && sup !== 'vestido' ? piel : pantalon}"/>`;
        if (inf === 'corto' && sup !== 'vestido') s += `<rect x="${n(x0 - 1)}" y="${n(hipY)}" width="${n(lw + 2)}" height="${n(leg * 0.45)}" rx="4" fill="${ci}"/>`;
        s += protP(x0, rod - 2);
      } else if (sentado) {
        const piernaCol = inf === 'largo' || inf === 'chandal' ? (sup === 'vestido' ? piel : ci) : piel;
        s += `<rect x="${n(x0 + lw * 0.1)}" y="${n(hipY + lapH * 0.6)}" width="${n(lw * 0.8)}" height="${n(leg - lapH * 0.6)}" rx="5" fill="${piernaCol}"/>`;
      } else if (inf === 'corto' && sup !== 'vestido') {
        s += `<rect x="${n(x0)}" y="${n(hipY)}" width="${n(lw)}" height="${n(leg)}" rx="5" fill="${piel}"/>`;
        s += `<rect x="${n(x0 - 1)}" y="${n(hipY)}" width="${n(lw + 2)}" height="${n(leg * (sentado ? 0.3 : 0.45))}" rx="4" fill="${ci}"/>`;
      } else {
        s += `<rect x="${n(x0)}" y="${n(hipY)}" width="${n(lw)}" height="${n(leg)}" rx="5" fill="${pantalon}"/>`;
        if (inf === 'chandal' && sup !== 'vestido') s += `<rect x="${n(x0 + (x0 < 0 ? lw * 0.08 : lw * 0.8))}" y="${n(hipY + 4)}" width="${n(lw * 0.12)}" height="${n(leg - 10)}" fill="#fff"/>`;
      }
      s += `<ellipse cx="${n(x0 + lw / 2 + (x0 < 0 ? -3 : 3))}" cy="-4" rx="${n(lw * 0.64)}" ry="7" fill="${c.zapatos || '#e94f37'}"/>`;
      s += `<rect x="${n(x0 + lw / 2 + (x0 < 0 ? -3 : 3) - lw * 0.64)}" y="-3" width="${n(lw * 1.28)}" height="3" fill="#fff" opacity="0.7"/>`;
    }
    if (sentado) {
      s += `<rect x="${n(-tw * 1.02)}" y="${n(hipY - 6)}" width="${n(tw * 2.04)}" height="${n(lapH)}" rx="${n(tw * 0.35)}" fill="${lapCol}"/>`;
      s += `<path d="M 0 ${n(hipY)} L 0 ${n(hipY + lapH - 8)}" stroke="${osc(lapCol, 0.8)}" stroke-width="2"/>`;
      s += `<ellipse cx="${n(-tw * 0.5)}" cy="${n(hipY + lapH - 8)}" rx="${n(tw * 0.42)}" ry="${n(lapH * 0.22)}" fill="${osc(lapCol, 1.08)}"/><ellipse cx="${n(tw * 0.5)}" cy="${n(hipY + lapH - 8)}" rx="${n(tw * 0.42)}" ry="${n(lapH * 0.22)}" fill="${osc(lapCol, 1.08)}"/>`;
    }

    const falda = (col, largo) => `<path d="M ${n(-tw * 0.92)} ${n(hipY - 3)} L ${n(tw * 0.92)} ${n(hipY - 3)} L ${n(tw * 1.28)} ${n(hipY + leg * largo)} L ${n(-tw * 1.28)} ${n(hipY + leg * largo)} Z" fill="${col}"/>`;
    if (inf === 'falda' && sup !== 'vestido' && !sentado) s += falda(ci, 0.42);
    // sujetador sencillo (tipo deportivo, color de la ropa de arriba); con pecho pequeño solo desde adolescente
    const sujetador = (espalda) => {
      const yB = shY + torso * 0.24, yI = shY + torso * 0.46, mayor = ['adolescente', 'adulto', 'mayor'].includes(c.edad), col = cs, cO = osc(cs, 0.78);
      let b = '';
      if (espalda) return `<rect x="${n(-tw * 0.98)}" y="${n(yI - torso * 0.12)}" width="${n(tw * 1.96)}" height="${n(torso * 0.12)}" rx="3" fill="${col}"/>` +
        `<path d="M ${n(-tw * 0.45)} ${n(shY)} L ${n(-tw * 0.55)} ${n(yI - torso * 0.1)} M ${n(tw * 0.45)} ${n(shY)} L ${n(tw * 0.55)} ${n(yI - torso * 0.1)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      if (mayor) b += [-1, 1].map((k) => `<ellipse cx="${n(k * tw * 0.4)}" cy="${n(yI - torso * 0.06)}" rx="${n(tw * 0.38)}" ry="${n(torso * 0.1)}" fill="${osc(piel, 0.9)}"/>`).join('');
      b += `<path d="M ${n(-tw * 0.96)} ${n(yB + 4)} Q ${n(-tw * 0.5)} ${n(yB - 3)} ${n(-tw * 0.08)} ${n(yB + 5)} Q 0 ${n(yB + 7)} ${n(tw * 0.08)} ${n(yB + 5)} Q ${n(tw * 0.5)} ${n(yB - 3)} ${n(tw * 0.96)} ${n(yB + 4)} L ${n(tw * 0.97)} ${n(yI)} L ${n(-tw * 0.97)} ${n(yI)} Z" fill="${col}"/>`;
      if (mayor) b += `<path d="M ${n(-tw * 0.78)} ${n(yI - 1)} Q ${n(-tw * 0.4)} ${n(yI + torso * 0.05)} ${n(-tw * 0.04)} ${n(yI - 1)} M ${n(tw * 0.04)} ${n(yI - 1)} Q ${n(tw * 0.4)} ${n(yI + torso * 0.05)} ${n(tw * 0.78)} ${n(yI - 1)}" stroke="${cO}" stroke-width="2" fill="none"/>`;
      b += `<rect x="${n(-tw * 0.97)}" y="${n(yI - 4)}" width="${n(tw * 1.94)}" height="5" fill="${cO}"/>`;
      b += `<path d="M ${n(-tw * 0.62)} ${n(shY)} L ${n(-tw * 0.66)} ${n(yB + 3)} M ${n(tw * 0.62)} ${n(shY)} L ${n(tw * 0.66)} ${n(yB + 3)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      return b;
    };
    // tronco
    const torsoPath = (yFin, ensancha = 0.92) => `M ${n(-tw)} ${n(shY + 7)} Q ${n(-tw)} ${n(shY)} ${n(-tw + 7)} ${n(shY)} L ${n(tw - 7)} ${n(shY)} Q ${n(tw)} ${n(shY)} ${n(tw)} ${n(shY + 7)} L ${n(tw * ensancha)} ${n(yFin)} L ${n(-tw * ensancha)} ${n(yFin)} Z`;
    let manga = cs, mangaCorta = false;
    if (atras) {
      mangaCorta = ['pijama', 'vestido', 'camiseta'].includes(sup);
      if (sup === 'bata') manga = '#f5f7fa';
      if (sup === 'sin') manga = piel;
      const col = sup === 'bata' ? '#f5f7fa' : sup === 'sin' ? piel : cs;
      const fin = sup === 'bata' ? (sentado ? hipY + 4 : hipY + leg * 0.48) : sup === 'chubasquero' ? (sentado ? hipY + 4 : hipY + leg * 0.22) : sup === 'vestido' ? hipY : hipY + 4;
      s += `<path d="${torsoPath(fin, sup === 'bata' ? 1.12 : 0.92)}" fill="${col}"${sup === 'bata' ? ' stroke="#d5dbe3" stroke-width="2"' : ''}/>`;
      if (sup === 'vestido') s += falda(cs, sentado ? 0.3 : 0.55);
      s += `<path d="M ${n(-tw * 0.3)} ${n(shY + 1)} Q 0 ${n(shY + 5)} ${n(tw * 0.3)} ${n(shY + 1)}" stroke="${osc(col, 0.8)}" stroke-width="2.5" fill="none"/>`;
      s += `<path d="M 0 ${n(shY + torso * 0.15)} L 0 ${n(shY + torso * 0.85)}" stroke="${osc(col, 0.88)}" stroke-width="1.5" opacity="0.6"/>`;
      if (sup === 'sudadera' || sup === 'chubasquero') s += `<path d="M ${n(-tw * 0.62)} ${n(shY + 2)} Q 0 ${n(shY + torso * 0.42)} ${n(tw * 0.62)} ${n(shY + 2)} Z" fill="${osc(cs, 0.82)}"/>`;
      if (sup === 'sin' && c.sexo === 'nina') s += sujetador(true);
      if (sup === 'capa') s += `<path d="M ${n(-tw * 0.95)} ${n(shY)} L ${n(tw * 0.95)} ${n(shY)} L ${n(tw * 1.5)} ${n(hipY + leg * 0.6)} L ${n(-tw * 1.5)} ${n(hipY + leg * 0.6)} Z" fill="${osc(cs, 0.85)}"/><text x="0" y="${n(shY + torso * 0.6)}" text-anchor="middle" font-size="${n(tw * 0.9)}" font-weight="900" fill="#f2c94c">★</text>`;
      if (acc.mochila) s += `<rect x="${n(-tw * 0.8)}" y="${n(shY + torso * 0.1)}" width="${n(tw * 1.6)}" height="${n(torso * 0.75)}" rx="${n(tw * 0.35)}" fill="${osc(ca, 0.85)}"/><rect x="${n(-tw * 0.55)}" y="${n(shY + torso * 0.5)}" width="${n(tw * 1.1)}" height="${n(torso * 0.25)}" rx="6" fill="${ca}"/>`;
    } else if (sup === 'sin') {
      // sin ropa de arriba (para la exploración): piel, ombligo; en chica, sujetador sencillo y poco pecho
      manga = piel;
      s += `<path d="${torsoPath(hipY + 4)}" fill="${piel}"/>`;
      s += `<path d="M ${n(-tw * 0.28)} ${n(shY + 1)} Q 0 ${n(shY + 7)} ${n(tw * 0.28)} ${n(shY + 1)}" stroke="${osc(piel, 0.88)}" stroke-width="1.6" fill="none"/>`;
      s += `<circle cx="0" cy="${n(hipY - torso * 0.16)}" r="2.4" fill="${osc(piel, 0.72)}"/>`;
      if (c.sexo === 'nina') s += sujetador(false);
      else s += `<path d="M ${n(-tw * 0.62)} ${n(shY + torso * 0.36)} q ${n(tw * 0.26)} 5 ${n(tw * 0.5)} 0 M ${n(tw * 0.12)} ${n(shY + torso * 0.36)} q ${n(tw * 0.25)} 5 ${n(tw * 0.5)} 0" stroke="${osc(piel, 0.86)}" stroke-width="1.8" fill="none"/>` +
        `<circle cx="${n(-tw * 0.4)}" cy="${n(shY + torso * 0.4)}" r="1.8" fill="${osc(piel, 0.7)}"/><circle cx="${n(tw * 0.4)}" cy="${n(shY + torso * 0.4)}" r="1.8" fill="${osc(piel, 0.7)}"/>`;
    } else if (sup === 'bata') {
      manga = '#f5f7fa';
      const fin = sentado ? hipY + 4 : hipY + leg * 0.48;
      s += `<path d="${torsoPath(fin, 1.12)}" fill="#f5f7fa" stroke="#d5dbe3" stroke-width="2"/>`;
      s += `<path d="M ${n(-tw * 0.3)} ${n(shY)} L 0 ${n(shY + torso * 0.45)} L ${n(tw * 0.3)} ${n(shY)} Z" fill="${cs}"/>`;
      s += `<path d="M 0 ${n(shY + torso * 0.45)} L 0 ${n(fin)}" stroke="#d5dbe3" stroke-width="2"/>`;
      s += `<rect x="${n(tw * 0.35)}" y="${n(shY + torso * 0.3)}" width="${n(tw * 0.4)}" height="${n(torso * 0.18)}" fill="none" stroke="#d5dbe3" stroke-width="2"/>`;
      s += `<rect x="${n(tw * 0.42)}" y="${n(shY + torso * 0.24)}" width="3" height="${n(torso * 0.12)}" fill="#3a7bd5"/>`;
    } else if (sup === 'pijama') {
      s += `<path d="${torsoPath(hipY + 4)}" fill="${cs}"/>`;
      s += `<path d="M ${n(-tw * 0.32)} ${n(shY)} L 0 ${n(shY + torso * 0.3)} L ${n(tw * 0.32)} ${n(shY)} Z" fill="${piel}"/>`;
      s += `<rect x="${n(-tw * 0.7)}" y="${n(shY + torso * 0.42)}" width="${n(tw * 0.45)}" height="${n(torso * 0.2)}" fill="${osc(cs, 0.85)}"/>`;
      mangaCorta = true;
    } else if (sup === 'vestido') {
      s += `<path d="${torsoPath(hipY)}" fill="${cs}"/>`;
      s += falda(cs, sentado ? 0.3 : 0.55);
      s += `<path d="M ${n(-tw * 0.3)} ${n(shY)} Q 0 ${n(shY + torso * 0.22)} ${n(tw * 0.3)} ${n(shY)} Z" fill="${piel}"/>`;
      mangaCorta = true;
    } else if (sup === 'chubasquero') {
      const fin = sentado ? hipY + 4 : hipY + leg * 0.22;
      s += `<path d="${torsoPath(fin, 1.05)}" fill="${cs}"/>`;
      s += `<path d="M 0 ${n(shY + 4)} L 0 ${n(fin)}" stroke="${osc(cs, 0.7)}" stroke-width="3"/>`;
      s += `<path d="M ${n(-tw * 0.55)} ${n(shY)} Q 0 ${n(shY + 14)} ${n(tw * 0.55)} ${n(shY)}" stroke="${osc(cs, 0.75)}" stroke-width="6" fill="none"/>`;
    } else {
      s += `<path d="${torsoPath(hipY + 4)}" fill="${cs}"/>`;
      if (sup === 'camiseta') {
        mangaCorta = true;
        s += `<path d="M ${n(-tw * 0.32)} ${n(shY)} Q 0 ${n(shY + 12)} ${n(tw * 0.32)} ${n(shY)}" fill="${piel}"/>`;
        if (c.estampado) s += estampa(c, shY + torso * 0.5, tw * 0.85);
      } else if (sup === 'sudadera') {
        s += `<path d="M ${n(-tw * 0.55)} ${n(shY)} Q 0 ${n(shY + 16)} ${n(tw * 0.55)} ${n(shY)}" stroke="${osc(cs, 0.75)}" stroke-width="7" fill="none"/>`;
        s += `<rect x="${n(-tw * 0.55)}" y="${n(hipY - torso * 0.35)}" width="${n(tw * 1.1)}" height="${n(torso * 0.25)}" rx="6" fill="${osc(cs, 0.88)}"/>`;
        s += `<path d="M ${n(-tw * 0.15)} ${n(shY + 6)} l 0 ${n(torso * 0.3)} M ${n(tw * 0.15)} ${n(shY + 6)} l 0 ${n(torso * 0.3)}" stroke="#fff" stroke-width="2"/>`;
        if (c.estampado) s += estampa(c, shY + torso * 0.4, tw * 0.75);
      } else if (sup === 'camisa') {
        s += `<path d="M ${n(-tw * 0.4)} ${n(shY)} L 0 ${n(shY + 14)} L ${n(-tw * 0.05)} ${n(shY + 18)} Z M ${n(tw * 0.4)} ${n(shY)} L 0 ${n(shY + 14)} L ${n(tw * 0.05)} ${n(shY + 18)} Z" fill="#fff"/>`;
        for (let i = 1; i < 4; i++) s += `<circle cx="0" cy="${n(shY + 14 + i * torso * 0.2)}" r="2" fill="${osc(cs, 0.6)}"/>`;
      } else if (sup === 'capa') {
        s += `<path d="M ${n(-tw * 0.5)} ${n(shY)} L 0 ${n(shY + 10)} L ${n(tw * 0.5)} ${n(shY)}" stroke="#f2c94c" stroke-width="4" fill="none"/>`;
        s += `<circle cx="0" cy="${n(shY + torso * 0.45)}" r="${n(tw * 0.35)}" fill="#f2c94c"/><text x="0" y="${n(shY + torso * 0.45 + tw * 0.15)}" text-anchor="middle" font-size="${n(tw * 0.42)}" font-weight="900" fill="${cs}">★</text>`;
      }
    }
    // Camiseta subida (para auscultar): se ve la piel del tronco y la ropa enrollada arriba.
    if (o.camiseta === 'subida' && sup !== 'sin') {
      const yTop = shY + torso * 0.3, yFin = hipY + 3, colR = sup === 'bata' ? '#f5f7fa' : cs;
      s += `<path d="M ${n(-tw * 0.97)} ${n(yTop)} L ${n(tw * 0.97)} ${n(yTop)} L ${n(tw * 0.92)} ${n(yFin)} L ${n(-tw * 0.92)} ${n(yFin)} Z" fill="${piel}"/>`;
      if (atras) s += `<path d="M 0 ${n(yTop + 6)} L 0 ${n(yFin - 6)}" stroke="${osc(piel, 0.85)}" stroke-width="2.5" stroke-linecap="round"/>`;
      else s += `<circle cx="0" cy="${n(yFin - torso * 0.18)}" r="2.6" fill="${osc(piel, 0.72)}"/><path d="M ${n(-tw * 0.55)} ${n(yTop + torso * 0.16)} q ${n(tw * 0.25)} 6 ${n(tw * 0.5)} 0 M ${n(tw * 0.05)} ${n(yTop + torso * 0.16)} q ${n(tw * 0.25)} 6 ${n(tw * 0.5)} 0" stroke="${osc(piel, 0.85)}" stroke-width="2" fill="none"/>`;
      s += `<rect x="${n(-tw * 1.04)}" y="${n(yTop - torso * 0.13)}" width="${n(tw * 2.08)}" height="${n(torso * 0.16)}" rx="${n(torso * 0.08)}" fill="${osc(colR, 0.88)}"/>` +
        `<path d="M ${n(-tw * 0.9)} ${n(yTop - torso * 0.05)} q ${n(tw * 0.45)} 5 ${n(tw * 0.9)} 0 q ${n(tw * 0.45)} -5 ${n(tw * 0.9)} 0" stroke="${osc(colR, 0.7)}" stroke-width="2" fill="none"/>`;
    }
    // brazos
    const brazoV = (x, conPeluche) => {
      let b = `<rect x="${n(x)}" y="${n(shY + 3)}" width="${n(aw)}" height="${n(armL)}" rx="${n(aw / 2)}" fill="${mangaCorta ? piel : manga}"${sup === 'sin' ? ` stroke="${osc(piel, 0.86)}" stroke-width="1.3"` : ''}/>`;
      if (mangaCorta) b += `<rect x="${n(x - 1)}" y="${n(shY + 1)}" width="${n(aw + 2)}" height="${n(armL * 0.33)}" rx="${n(aw / 2)}" fill="${sup === 'vestido' ? cs : cs}"/>`;
      b += `<circle cx="${n(x + aw / 2)}" cy="${n(shY + 3 + armL)}" r="${n(aw * 0.62)}" fill="${piel}"/>`;
      if (conPeluche) {
        const px = x + aw / 2, py = shY + armL - 4, k = r * 0.012;
        b += `<g transform="translate(${n(px)},${n(py)}) scale(${n(k)})"><circle cx="-14" cy="-26" r="8" fill="#a0703f"/><circle cx="14" cy="-26" r="8" fill="#a0703f"/><circle cx="0" cy="-12" r="18" fill="#b8844f"/><ellipse cx="0" cy="18" rx="17" ry="20" fill="#b8844f"/><circle cx="-6" cy="-15" r="2.5" fill="#222"/><circle cx="6" cy="-15" r="2.5" fill="#222"/><ellipse cx="0" cy="-7" rx="5" ry="4" fill="#e9cfa8"/></g>`;
      }
      return b;
    };
    const al = Object.assign({}, o.alcanza || {});
    if (silla && brazo === 'normal') {
      const yR = -silla.Rw * 0.95 + silla.L;
      if (!al.izq) al.izq = { to: [-(silla.xw - silla.rx * 0.3), yR] };
      if (!al.der) al.der = { to: [silla.xw - silla.rx * 0.3, yR] };
    }
    const ik = (lado, spec) => brazoIK(g, lado, spec, mangaCorta ? piel : manga, cs, piel, mangaCorta);
    // Primero los brazos normales, luego la capa (manchas, tiritas) y encima los brazos que alcanzan algo.
    const munon = (X) => `<rect x="${n(X)}" y="${n(shY + 1)}" width="${n(aw + 2)}" height="${n(armL * 0.3)}" rx="${n(aw / 2)}" fill="${cs}"/>`;
    if (faltaB(-1)) s += munon(-tw - aw + 2);
    else if (!al.izq) s += brazoV(-tw - aw + 3, acc.peluche);
    if (faltaB(1)) s += munon(tw - 4);
    else if (al.der) { /* va después */ }
    else if (brazo === 'extendido') {
      const x = tw - 3, y = shY + 5;
      s += `<rect x="${n(x)}" y="${n(y)}" width="${n(armL)}" height="${n(aw)}" rx="${n(aw / 2)}" fill="${mangaCorta ? piel : manga}"${sup === 'sin' ? ` stroke="${osc(piel, 0.86)}" stroke-width="1.3"` : ''}/>`;
      if (mangaCorta) s += `<rect x="${n(x)}" y="${n(y - 1)}" width="${n(armL * 0.33)}" height="${n(aw + 2)}" rx="${n(aw / 2)}" fill="${cs}"/>`;
      s += `<circle cx="${n(x + armL)}" cy="${n(y + aw / 2)}" r="${n(aw * 0.62)}" fill="${piel}"/>`;
    } else if (brazo === 'saluda') {
      const x = tw - 3, y = shY + 3;
      s += `<g transform="rotate(-150 ${n(x + aw / 2)} ${n(y + aw / 2)})">${brazoV(x, false)}</g>`;
    } else {
      s += brazoV(tw - 3, false);
    }
    s += o.capa || '';
    let ikS = '';
    if (al.izq && !faltaB(-1)) ikS += ik(-1, al.izq);
    if (al.der && !faltaB(1)) ikS += ik(1, al.der);
    // ayudas en las manos: muletas (las dos), bastón (derecha) y prótesis de brazo (izquierda); solo con los brazos colgando
    const manoY = shY + 3 + armL, mIz = -tw - aw / 2 + 3, mDe = tw + aw / 2 - 3, libreDe = !al.der && brazo === 'normal' && !faltaB(1), libreIz = !al.izq && !faltaB(-1);
    if (ayudas && acc.muletas) {
      const met = '#8a96a3', gom = '#2f3640';
      [[-1, mIz, libreIz], [1, mDe, libreDe]].forEach(([k, hx, libre]) => { if (!libre) return; const x = hx + k * aw * 0.75, yC = manoY - armL * 0.42;
        s += `<path d="M ${n(x)} -2 L ${n(x)} ${n(yC)}" stroke="${met}" stroke-width="${n(Math.max(3, aw * 0.28))}" stroke-linecap="round"/>` +
          `<path d="M ${n(x)} ${n(manoY)} L ${n(hx)} ${n(manoY)}" stroke="${gom}" stroke-width="${n(Math.max(3, aw * 0.32))}" stroke-linecap="round"/>` +
          `<path d="M ${n(x)} ${n(yC + 2)} Q ${n(x - k * aw * 0.9)} ${n(yC + 6)} ${n(hx - k * aw * 0.55)} ${n(yC - 2)}" stroke="${met}" stroke-width="${n(Math.max(3, aw * 0.26))}" fill="none" stroke-linecap="round"/>` +
          `<rect x="${n(x - 3)}" y="-6" width="6" height="6" rx="2" fill="${gom}"/>`; });
    }
    // andador con ruedas delante: dos bastidores a los lados, travesaño delante de las rodillas, empuñaduras en las manos
    if (ayudas && acc.andador && !sentado) {
      const fr = ca, neu = '#2b3138', yB = hipY + leg * 0.35, w = Math.max(3.5, aw * 0.3);
      s += [-1, 1].map((k) => { const hx = k > 0 ? mDe : mIz, xa = hx + k * aw * 0.35, xd = hx - k * aw * 0.15;
        return `<path d="M ${n(xa)} ${n(manoY)} L ${n(xa + k * aw * 0.6)} -3" stroke="${osc(fr, 0.8)}" stroke-width="${n(w)}" stroke-linecap="round"/>` +
          `<path d="M ${n(hx)} ${n(manoY)} L ${n(xd)} ${n(-9)}" stroke="${fr}" stroke-width="${n(w)}" stroke-linecap="round"/>` +
          `<circle cx="${n(xd)}" cy="-7" r="${n(Math.max(6, aw * 0.55))}" fill="${neu}"/><circle cx="${n(xd)}" cy="-7" r="${n(Math.max(2, aw * 0.18))}" fill="#aab4be"/>` +
          `<rect x="${n(xa + k * aw * 0.6 - 3)}" y="-6" width="6" height="6" rx="2" fill="${neu}"/>` +
          `<path d="M ${n(hx - aw * 0.55)} ${n(manoY)} L ${n(hx + aw * 0.55)} ${n(manoY)}" stroke="${neu}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/>`; }).join('');
      s += `<path d="M ${n(mIz - aw * 0.05)} ${n(yB)} L ${n(mDe + aw * 0.05)} ${n(yB)}" stroke="${fr}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
      s += (faltaB(-1) ? '' : `<circle cx="${n(mIz)}" cy="${n(manoY)}" r="${n(aw * 0.62)}" fill="${piel}"/>`) + (faltaB(1) ? '' : `<circle cx="${n(mDe)}" cy="${n(manoY)}" r="${n(aw * 0.62)}" fill="${piel}"/>`);
    }
    if (ayudas && acc.baston && libreDe) {
      const x = mDe + aw * 0.55, col = '#7a4a2c';
      s += `<path d="M ${n(x)} -2 L ${n(x)} ${n(manoY)} Q ${n(x)} ${n(manoY - aw * 1.4)} ${n(x - aw * 1.1)} ${n(manoY - aw * 1.2)}" stroke="${col}" stroke-width="${n(Math.max(3, aw * 0.3))}" fill="none" stroke-linecap="round"/>` +
        `<rect x="${n(x - 3)}" y="-6" width="6" height="6" rx="2" fill="#2f3640"/><circle cx="${n(mDe)}" cy="${n(manoY)}" r="${n(aw * 0.62)}" fill="${piel}"/>`;
    }
    if (acc.protesisBrazo && !al.izq) {
      const x = -tw - aw + 3, y0 = shY + 3 + armL * (faltaB(-1) ? 0.27 : 0.5), enc = '#4a5562', met = '#9aa6b2';
      s += `<rect x="${n(x - 1)}" y="${n(y0)}" width="${n(aw + 2)}" height="${n(manoY - y0)}" rx="${n(aw * 0.4)}" fill="${enc}"/>` +
        `<rect x="${n(x - 1)}" y="${n(y0)}" width="${n(aw + 2)}" height="4" rx="2" fill="${met}"/>` +
        `<rect x="${n(mIz - aw * 0.55)}" y="${n(manoY - 2)}" width="${n(aw * 1.1)}" height="${n(aw * 0.9)}" rx="${n(aw * 0.3)}" fill="${met}"/>` +
        [-0.3, 0, 0.3].map((d) => `<rect x="${n(mIz + d * aw - aw * 0.11)}" y="${n(manoY + aw * 0.6)}" width="${n(aw * 0.22)}" height="${n(aw * 0.55)}" rx="${n(aw * 0.11)}" fill="${osc(met, 0.85)}"/>`).join('') +
        `<circle cx="${n(mIz)}" cy="${n(manoY + aw * 0.25)}" r="${n(aw * 0.16)}" fill="#3a7bd5"/>`;
    }
    // objetos en la mano: tablet (con pictogramas), teléfono y karaoke de juguete naranja con micrófono
    if (!atras && (acc.tablet || acc.telefono || acc.karaoke)) {
      const conAnd = ayudas && acc.andador && !sentado, izq = libreIz && !acc.peluche && !conAnd, der = libreDe && !acc.baston && !acc.muletas && !(ayudas && acc.muletas) && !conAnd;
      const libres = { izq: izq && !(ayudas && acc.muletas), der };
      const pon = (pref) => { for (const l of pref) if (libres[l]) { libres[l] = false; return l; } return 'suelo'; };
      const sitio = { tablet: acc.tablet && pon(['izq', 'der']), telefono: acc.telefono && pon(['der', 'izq']), karaoke: acc.karaoke && pon(['der', 'izq']) };
      let suelo = 0;
      const xy = (l) => l === 'izq' ? [mIz, manoY] : l === 'der' ? [mDe, manoY] : [tw * (1.5 + 1.1 * suelo++) * (suelo % 2 ? 1 : -1), 0];
      const mano = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(aw * 0.62)}" fill="${piel}"/>`;
      const u = aw;
      if (sitio.tablet) { const [x, y] = xy(sitio.tablet), w = u * 2.3, h = u * 3.1, enSuelo = sitio.tablet === 'suelo', cx = x, cy = enSuelo ? -h / 2 - 2 : y + h * 0.28;
        const cols = ['#e94f37', '#f2c94c', '#27ae60', '#2d9cdb', '#9b51e0', '#f2994a'];
        let g = `<rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(u * 0.3)}" fill="#263238"/><rect x="${n(-w / 2 + u * 0.18)}" y="${n(-h / 2 + u * 0.22)}" width="${n(w - u * 0.36)}" height="${n(h - u * 0.44)}" rx="${n(u * 0.1)}" fill="#eef6fb"/>`;
        for (let i = 0; i < 6; i++) { const cw = (w - u * 0.7) / 2, ch = (h - u * 0.9) / 3; g += `<rect x="${n(-w / 2 + u * 0.3 + (i % 2) * (cw + u * 0.1))}" y="${n(-h / 2 + u * 0.35 + Math.floor(i / 2) * (ch + u * 0.1))}" width="${n(cw)}" height="${n(ch)}" rx="${n(u * 0.08)}" fill="${cols[i]}" opacity="0.85"/>`; }
        s += `<g transform="translate(${n(cx)},${n(cy)}) rotate(${enSuelo ? 0 : sitio.tablet === 'izq' ? -8 : 8})">${g}</g>` + (enSuelo ? '' : mano(x, y)); }
      if (sitio.telefono) { const [x, y] = xy(sitio.telefono), w = u * 1.05, h = u * 1.9, enSuelo = sitio.telefono === 'suelo', cy = enSuelo ? -h / 2 - 2 : y - h * 0.15;
        s += `<g transform="translate(${n(x)},${n(cy)}) rotate(${enSuelo ? 0 : sitio.telefono === 'der' ? 12 : -12})"><rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(u * 0.18)}" fill="#1f2933"/><rect x="${n(-w / 2 + u * 0.1)}" y="${n(-h / 2 + u * 0.2)}" width="${n(w - u * 0.2)}" height="${n(h - u * 0.4)}" rx="${n(u * 0.06)}" fill="#7cc4ef"/><circle cy="${n(h / 2 - u * 0.1)}" r="${n(u * 0.05)}" fill="#55606b"/></g>` + (enSuelo ? '' : `<circle cx="${n(x)}" cy="${n(y + u * 0.25)}" r="${n(aw * 0.62)}" fill="${piel}"/>`); }
      if (sitio.karaoke) { const [x, y] = xy(sitio.karaoke), w = u * 2.6, h = u * 2.2, enSuelo = sitio.karaoke === 'suelo', cy = enSuelo ? -h / 2 - 2 : y + h * 0.62, k = sitio.karaoke === 'izq' ? -1 : 1;
        const naranja = '#f2994a', osc2 = '#d9772a';
        let g = `<path d="M ${n(-w * 0.28)} ${n(-h / 2)} Q 0 ${n(-h / 2 - u * 0.9)} ${n(w * 0.28)} ${n(-h / 2)}" stroke="${osc2}" stroke-width="${n(u * 0.22)}" fill="none" stroke-linecap="round"/>` +
          `<rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(u * 0.35)}" fill="${naranja}" stroke="${osc2}" stroke-width="1.5"/>` +
          `<circle cy="${n(u * 0.12)}" r="${n(h * 0.3)}" fill="#3b4652"/><circle cy="${n(u * 0.12)}" r="${n(h * 0.17)}" fill="#596673"/><circle cy="${n(u * 0.12)}" r="${n(h * 0.06)}" fill="#2a323a"/>` +
          [-0.32, 0, 0.32].map((d) => `<circle cx="${n(d * w)}" cy="${n(-h * 0.36)}" r="${n(u * 0.09)}" fill="${['#f2c94c', '#27ae60', '#e94f37'][Math.round(d / 0.32) + 1]}"/>`).join('');
        // micrófono pequeño con su cable
        const mx = k * w * 0.78, my = -h * 0.95;
        g += `<path d="M ${n(k * w * 0.45)} ${n(h * 0.25)} Q ${n(k * w * 0.95)} ${n(h * 0.4)} ${n(mx)} ${n(my + u * 0.7)}" stroke="#3b4652" stroke-width="1.4" fill="none"/>` +
          `<rect x="${n(mx - u * 0.13)}" y="${n(my)}" width="${n(u * 0.26)}" height="${n(u * 0.95)}" rx="${n(u * 0.1)}" fill="${osc2}"/><circle cx="${n(mx)}" cy="${n(my)}" r="${n(u * 0.36)}" fill="#c9d1d9" stroke="#8a96a3" stroke-width="1"/>`;
        s += `<g transform="translate(${n(x)},${n(cy)})">${g}</g>` + (enSuelo ? '' : mano(x, y + u * 0.15)); }
    }
    // bolsa de ostomía (abajo, a la derecha de la persona: izquierda de la pantalla)
    if (acc.ostomia && !atras) {
      const bx = -tw * 0.42, by = hipY - torso * 0.32, bw = tw * 0.62, bh = torso * 0.42;
      s += `<path d="M ${n(bx - bw / 2)} ${n(by)} Q ${n(bx - bw / 2)} ${n(by + bh)} ${n(bx)} ${n(by + bh)} Q ${n(bx + bw / 2)} ${n(by + bh)} ${n(bx + bw / 2)} ${n(by)} Q ${n(bx)} ${n(by - bh * 0.25)} ${n(bx - bw / 2)} ${n(by)} Z" fill="#efe3cf" stroke="#c9b48f" stroke-width="1.5" opacity="0.95"/>` +
        `<circle cx="${n(bx)}" cy="${n(by + bh * 0.08)}" r="${n(bw * 0.2)}" fill="#fff" stroke="#c9b48f" stroke-width="1.5"/><circle cx="${n(bx)}" cy="${n(by + bh * 0.08)}" r="${n(bw * 0.09)}" fill="#e8b4a0"/>` +
        `<rect x="${n(bx - bw * 0.18)}" y="${n(by + bh - 4)}" width="${n(bw * 0.36)}" height="5" rx="2" fill="#c9b48f"/>`;
    }
    // reservorio (portacath): apósito transparente con el puerto bajo la piel, arriba del pecho (derecha de la persona)
    const port = acc.portacath && !atras ? [-tw * 0.45, shY + torso * 0.2] : null;
    if (port) {
      const [px, py] = port, d = tw * 0.42;
      s += `<rect x="${n(px - d / 2)}" y="${n(py - d / 2)}" width="${n(d)}" height="${n(d)}" rx="${n(d * 0.15)}" fill="#ffffff" opacity="0.75" stroke="#b8c4cf" stroke-width="1.2"/>` +
        `<circle cx="${n(px)}" cy="${n(py)}" r="${n(d * 0.22)}" fill="${osc(piel, 0.88)}" stroke="${osc(piel, 0.7)}" stroke-width="1.2"/><circle cx="${n(px)}" cy="${n(py)}" r="${n(d * 0.08)}" fill="#7a8a99"/>`;
    }
    // gotero: palo con ruedas, bolsa de suero, cámara de goteo y el tubo hasta el reservorio o hasta el antebrazo
    if (ayudas && acc.gotero) {
      const gx = silla ? silla.xw + silla.rx + tw * 0.22 : tw * 1.75, top = headY - r * 0.55, met = '#9aa6b2', yS = silla ? silla.L : 0;
      const bw = tw * 0.55, bh = torso * 0.42, cy = top + 10 + bh / 2;
      let g = `<path d="M ${n(gx)} ${n(-6 + yS)} L ${n(gx)} ${n(top)}" stroke="${met}" stroke-width="4" stroke-linecap="round"/><path d="M ${n(gx - tw * 0.3)} ${n(top + 2)} L ${n(gx + tw * 0.3)} ${n(top + 2)}" stroke="${met}" stroke-width="3" stroke-linecap="round"/>` +
        [-1, 0, 1].map((k) => `<path d="M ${n(gx)} ${n(-8 + yS)} L ${n(gx + k * tw * 0.4)} ${n(-3 + yS)}" stroke="${met}" stroke-width="3"/><circle cx="${n(gx + k * tw * 0.4)}" cy="${n(-3 + yS)}" r="3.5" fill="#2b3138"/>`).join('');
      g += `<path d="M ${n(gx - bw * 0.3)} ${n(top + 2)} L ${n(gx - bw * 0.2)} ${n(top + 10)} M ${n(gx + bw * 0.3)} ${n(top + 2)} L ${n(gx + bw * 0.2)} ${n(top + 10)}" stroke="${met}" stroke-width="1.5"/>` +
        `<rect x="${n(gx - bw / 2)}" y="${n(top + 10)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bw * 0.25)}" fill="#e8f4fb" stroke="#9cc3d8" stroke-width="1.5"/>` +
        `<rect x="${n(gx - bw / 2 + 2)}" y="${n(top + 10 + bh * 0.35)}" width="${n(bw - 4)}" height="${n(bh * 0.6)}" rx="${n(bw * 0.2)}" fill="#bfe3f2"/>` +
        `<rect x="${n(gx - 3)}" y="${n(top + 10 + bh)}" width="6" height="12" rx="2" fill="#e8f4fb" stroke="#9cc3d8" stroke-width="1.2"/><circle cx="${n(gx)}" cy="${n(top + 10 + bh + 7)}" r="1.6" fill="#5aa9d6"/>`;
      const desde = [gx, top + 10 + bh + 12];
      const hasta = port || [mDe - aw * 0.1, shY + 3 + armL * 0.62];
      g += `<path d="M ${n(desde[0])} ${n(desde[1])} C ${n(desde[0])} ${n(desde[1] + torso * 0.5)} ${n(hasta[0] + (port ? tw * 0.9 : aw * 1.5))} ${n(hasta[1] + torso * 0.25)} ${n(hasta[0])} ${n(hasta[1])}" stroke="#9cc3d8" stroke-width="2" fill="none"/>`;
      if (!port) g += `<rect x="${n(hasta[0] - aw * 0.45)}" y="${n(hasta[1] - aw * 0.3)}" width="${n(aw * 0.9)}" height="${n(aw * 0.6)}" rx="2" fill="#ffffff" stroke="#b8c4cf" stroke-width="1"/>`;
      s += g;
    }
    if (acc.pulsera && !faltaB(-1)) s += `<rect x="${n(-tw - aw + 1)}" y="${n(shY + armL - 6)}" width="${n(aw + 4)}" height="5" rx="2" fill="${ca}"/>`;
    if (acc.mochila && !atras) s += `<path d="M ${n(-tw * 0.65)} ${n(shY)} L ${n(-tw * 0.6)} ${n(shY + torso * 0.8)} M ${n(tw * 0.65)} ${n(shY)} L ${n(tw * 0.6)} ${n(shY + torso * 0.8)}" stroke="${ca}" stroke-width="5" stroke-linecap="round"/>`;
    // cuello y cabeza
    if (atras || !window.CARAIMG || fotoDe(c, o) || o.dibujoSimple) s += `<rect x="${n(-tw * 0.26)}" y="${n(shY - 8)}" width="${n(tw * 0.52)}" height="12" fill="${osc(piel, 0.93)}"/>`;
    if (!atras && (acc.fonendo || sup === 'bata')) {
      if (acc.fonendo !== false) s += `<path d="M ${n(-tw * 0.35)} ${n(shY)} Q ${n(-tw * 0.55)} ${n(shY + torso * 0.5)} ${n(-tw * 0.1)} ${n(shY + torso * 0.62)} M ${n(tw * 0.35)} ${n(shY)} Q ${n(tw * 0.5)} ${n(shY + torso * 0.3)} ${n(tw * 0.2)} ${n(shY + torso * 0.42)}" stroke="#333" stroke-width="3.5" fill="none"/><circle cx="${n(-tw * 0.1)}" cy="${n(shY + torso * 0.65)}" r="6" fill="#9aa5b1" stroke="#333" stroke-width="2"/>`;
    }
    s += `<g transform="translate(0,${n(headY)})">${cabeza(c, { ...o, sinDetras: true })}</g>`;
    // respirador (oxígeno): gafas nasales por detrás de las orejas, el tubo baja por el costado hasta la bombona del suelo
    if (acc.respirador && !atras) {
      const q = geoSAAC(c, r), Y = (v) => n(headY + q.cy + q.R * v), X = (v) => n(q.R * v), tubo = '#bfe3f2', bd = '#7fb9d1', sw = n(Math.max(1.6, q.R * 0.05));
      const bx = silla ? -silla.xw - silla.rx - tw * 0.6 : -tw * 1.75, bw = tw * 0.5, bh = torso * 0.62, yS = silla ? silla.L : 0;
      let t = [-1, 1].map((k) => `<path d="M ${X(k * 0.86)} ${Y(0.1)} Q ${X(k * 0.55)} ${Y(0.5)} ${X(k * 0.08)} ${Y(0.36)}" stroke="${bd}" stroke-width="${n(+sw + 1.2)}" fill="none" stroke-linecap="round"/><path d="M ${X(k * 0.86)} ${Y(0.1)} Q ${X(k * 0.55)} ${Y(0.5)} ${X(k * 0.08)} ${Y(0.36)}" stroke="${tubo}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`).join('');
      t += `<path d="M ${X(-0.86)} ${Y(0.1)} Q ${X(-0.95)} ${Y(0.9)} ${n(-tw * 0.95)} ${n(shY + 6)} Q ${n(-tw * 1.45)} ${n(shY + torso)} ${n(bx + bw / 2)} ${n(-bh - 10 + yS)}" stroke="${bd}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
      t += `<g transform="translate(0,${n(yS)})">` + `<rect x="${n(bx)}" y="${n(-bh - 6)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bw * 0.45)}" fill="#f4f6f8" stroke="#9aa6b2" stroke-width="1.5"/><rect x="${n(bx)}" y="${n(-bh - 6)}" width="${n(bw)}" height="${n(bh * 0.22)}" rx="${n(bw * 0.45)}" fill="#3aa76d"/><rect x="${n(bx + bw * 0.3)}" y="${n(-bh - 12)}" width="${n(bw * 0.4)}" height="7" rx="2" fill="#8a96a3"/><circle cx="${n(bx + bw * 0.2)}" cy="-4" r="4" fill="#2f3640"/><circle cx="${n(bx + bw * 0.8)}" cy="-4" r="4" fill="#2f3640"/></g>`;
      s += t;
    }
    s += (o.sobreCara || '') + ikS;
    if (silla) {
      // la persona, subida sobre el asiento; delante, las ruedecitas con su horquilla en el suelo
      const { Rc, L, met, neu, metO } = silla;
      s = s.slice(0, iCuerpo) + `<g transform="translate(0,${n(-L)})">` + s.slice(iCuerpo) + '</g>' +
        [-1, 1].map((k) => { const x = k * tw * 1.4; return `<path d="M ${n(k * tw * 1.02)} ${n(-L + 1)} L ${n(x)} ${n(-Rc * 2.1)} L ${n(x)} ${n(-Rc)}" stroke="${met}" stroke-width="3.5" fill="none" stroke-linejoin="round"/><ellipse cx="${n(x)}" cy="${n(-Rc)}" rx="${n(Rc * 0.45)}" ry="${n(Rc)}" fill="${neu}"/><ellipse cx="${n(x)}" cy="${n(-Rc)}" rx="${n(Rc * 0.18)}" ry="${n(Rc * 0.38)}" fill="${metO}"/>`; }).join('');
    }
    // perro de asistencia: labrador sentado de perfil, mirando a la persona, con arnés de asistencia (chaleco, asa) y correa a la mano
    if (ayudas && acc.perro) {
      const lado = acc.respirador && !acc.gotero ? 1 : -1, f = -lado, K = 1.12;
      let x = silla ? lado * (silla.xw + silla.rx + 62) : lado * (tw + aw + 64);
      if (acc.respirador && lado < 0) x -= tw * 1.0 + 10;
      if (acc.gotero && lado > 0) x += tw * 0.8;
      const pe = '#dcae6a', peO = '#bf8a45', peS = '#c99752', peC = '#f1d7a8', ch = '#2d6fb5', chO = '#1f5594', met = '#9aa6b2';
      const d =
        // cola apoyada en el suelo
        `<path d="M -30 -10 Q -46 -6 -56 -9" stroke="${peO}" stroke-width="8" fill="none" stroke-linecap="round"/>` +
        // anca y pata trasera
        `<ellipse cx="-14" cy="-24" rx="23" ry="22" fill="${peS}"/><ellipse cx="-4" cy="-4.5" rx="16" ry="5.5" fill="${peO}"/>` +
        // cuerpo erguido y pecho
        `<path d="M -32 -18 Q -30 -58 0 -70 Q 22 -76 26 -58 Q 30 -36 22 -14 Q 4 -6 -20 -8 Z" fill="${pe}"/>` +
        `<path d="M 20 -64 Q 31 -48 24 -24" stroke="${peC}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>` +
        // patas delanteras (la del fondo más oscura)
        `<rect x="7" y="-46" width="9" height="44" rx="4.5" fill="${peO}"/><ellipse cx="14" cy="-3.5" rx="8" ry="4" fill="${peO}"/>` +
        `<rect x="14" y="-44" width="10" height="42" rx="5" fill="${pe}"/><ellipse cx="22" cy="-3.5" rx="9" ry="4.5" fill="${peC}"/>` +
        // chaleco de asistencia con la huella, cinchas y asa rígida
        `<path d="M -27 -50 Q -8 -66 16 -66 L 22 -44 Q 0 -36 -26 -34 Z" fill="${ch}"/>` +
        `<path d="M 16 -66 L 22 -44" stroke="${chO}" stroke-width="5" stroke-linecap="round"/><path d="M -2 -40 L 0 -36" stroke="${chO}" stroke-width="5"/>` +
        `<rect x="-14" y="-57" width="18" height="12" rx="3" fill="#fff"/>` +
        `<ellipse cx="-5" cy="-49" rx="3.4" ry="2.8" fill="${ch}"/>` + [-9.4, -6.6, -3.4, -0.6].map((dx, k) => `<circle cx="${dx}" cy="${k % 3 ? -54.2 : -52.6}" r="1.4" fill="${ch}"/>`).join('') +
        `<path d="M -16 -60 L -22 -86 L -6 -90 L 0 -64" stroke="${met}" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M -23 -86 L -5 -90" stroke="#2b3138" stroke-width="5.5" stroke-linecap="round"/>` +
        // cuello y cabeza de perfil
        `<path d="M 8 -66 Q 16 -86 26 -90 Q 32 -78 26 -62 Z" fill="${pe}"/>` +
        `<path d="M 10 -72 Q 20 -66 28 -72" stroke="${ca}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="26" cy="-94" rx="15" ry="13" fill="${pe}"/>` +
        `<path d="M 33 -101 Q 50 -100 54 -92 Q 55 -84 44 -83 L 32 -83 Z" fill="${pe}"/>` +
        `<path d="M 36 -86 Q 46 -84 52 -88" stroke="${peC}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="53.5" cy="-95" rx="4.2" ry="3.4" fill="#2b2b2b"/><path d="M 52 -86 Q 46 -84 40 -85" stroke="#2b2b2b" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
        `<circle cx="34" cy="-99" r="2.6" fill="#2b2b2b"/><circle cx="34.8" cy="-99.8" r="0.8" fill="#fff"/><path d="M 30 -104 Q 34 -106 38 -104" stroke="${peO}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
        `<path d="M 16 -102 Q 10 -98 12 -84 Q 14 -76 20 -80 Q 24 -90 22 -100 Z" fill="${peO}"/>`;
      s += `<g transform="translate(${n(x)},0) scale(${n(K * f)},${n(K)})">${d}</g>`;
      // correa: del collar a la mano de ese lado (si hay brazo)
      if (!faltaB(lado)) {
        const hx = silla ? lado * (silla.xw - silla.rx * 0.3) : (lado > 0 ? tw + aw / 2 - 3 : -tw - aw / 2 + 3);
        const hy = silla ? -silla.Rw * 0.95 : shY + 3 + armL;
        const cx = x + f * 18 * K, cy = -70 * K;
        s += `<path d="M ${n(cx)} ${n(cy)} Q ${n((cx + hx) / 2)} ${n(Math.max(cy, hy) + 16)} ${n(hx)} ${n(hy)}" stroke="${chO}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${n(hx)}" cy="${n(hy)}" r="${n(aw * 0.62)}" fill="${piel}"/>`;
      }
    }
    return s;
  }

  // ---------- Brazo que alcanza un punto (cinemática inversa de dos segmentos) ----------
  // lado -1 = brazo de la izquierda de la pantalla, 1 = de la derecha. Coordenadas del personaje.
  function alcance(g, lado, to) {
    const sx = lado * (g.tw + g.aw / 2 - 3), sy = g.shY + 3 + g.aw / 2;
    let dx = to[0] - sx, dy = to[1] - sy, d = Math.hypot(dx, dy) || 0.01;
    // Si el punto queda un poco lejos (cabezas grandes de los niños), el brazo se estira hasta un 20 %.
    let L1 = Math.max(g.armL * 0.52, Math.min(d / 1.9, g.armL * 0.62));
    // Hacia la cara el codo va hacia delante (escorzo): el brazo se ve más corto y casi recto.
    if (to[1] < sy) L1 = Math.min(L1, Math.max(d / 1.8, g.armL * 0.3));
    const L2 = L1;
    const max = (L1 + L2) * 0.985;
    if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const mn = Math.abs(L1 - L2) + 2; if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
    const tx = sx + dx, ty = sy + dy;
    const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const base = Math.atan2(dy, dx);
    const e1 = [sx + Math.cos(base + a) * L1, sy + Math.sin(base + a) * L1];
    const e2 = [sx + Math.cos(base - a) * L1, sy + Math.sin(base - a) * L1];
    // El codo hacia fuera del cuerpo (y, si empata, hacia abajo).
    const fuera = (e) => lado * e[0] + e[1] * 0.7;
    const E = fuera(e1) >= fuera(e2) ? e1 : e2;
    return { S: [sx, sy], E, T: [tx, ty] };
  }
  // Mano de dibujo (los dedos apuntan hacia +y): palma, cuatro dedos con silueta ondulada, pulgar y pliegues.
  function manoDibujo(w, lado, piel) {
    const u = (v) => n(v * w), ln = osc(piel, 0.68), sw = n(Math.max(0.8, w * 0.07));
    const dedos = [-0.5, -0.25, 0, 0.25].map((x) => `a ${u(0.125)} ${u(0.3)} 0 0 0 ${u(0.25)} 0`).join(' ');
    const palma = `M ${u(-0.5)} ${u(-0.2)} L ${u(-0.5)} ${u(0.72)} ${dedos} L ${u(0.5)} ${u(-0.2)} Q ${u(0.5)} ${u(-0.45)} 0 ${u(-0.45)} Q ${u(-0.5)} ${u(-0.45)} ${u(-0.5)} ${u(-0.2)} Z`;
    const px = -lado * 0.48;
    const pulgar = `<ellipse cx="${u(px)}" cy="${u(0.28)}" rx="${u(0.17)}" ry="${u(0.36)}" fill="${piel}" stroke="${ln}" stroke-width="${sw}" transform="rotate(${-lado * 32} ${u(px)} ${u(0.28)})"/>`;
    const pliegues = [-0.25, 0, 0.25].map((x) => `<line x1="${u(x)}" y1="${u(0.62)}" x2="${u(x)}" y2="${u(0.86)}" stroke="${ln}" stroke-width="${sw}" stroke-linecap="round"/>`).join('');
    return pulgar + `<path d="${palma}" fill="${piel}" stroke="${ln}" stroke-width="${sw}" stroke-linejoin="round"/>` + pliegues;
  }
  // Movimientos de la mano: recorrido alrededor del punto (en radios de mano), duración y suavidad.
  const MOV = {
    rasca: { d: 0.42, f: (t) => [Math.sin(t * 2 * Math.PI) * 1.1, Math.cos(t * 4 * Math.PI) * 0.25] },
    frota: { d: 0.7, f: (t) => [Math.cos(t * 2 * Math.PI) * 0.7, Math.sin(t * 2 * Math.PI) * 0.45] },
    aprieta: { d: 1.4, f: (t) => [0, Math.sin(t * 2 * Math.PI) * 0.35] },
    tiembla: { d: 0.22, f: (t) => [Math.sin(t * 2 * Math.PI) * 0.3, 0] },
    saluda: { d: 0.9, f: (t) => [Math.sin(t * 2 * Math.PI) * 1.6, -Math.abs(Math.cos(t * 2 * Math.PI)) * 0.3] },
  };
  function brazoIK(g, lado, spec, colBrazo, cs, piel, mangaCorta) {
    const w = g.aw, hr = w * 0.62;
    const mov = MOV[spec.anim];
    const N = mov ? 12 : 1;
    const fr = [];
    for (let i = 0; i <= (mov ? N : 0); i++) {
      const o = mov ? mov.f(i / N) : [0, 0];
      fr.push(alcance(g, lado, [spec.to[0] + o[0] * hr, spec.to[1] + o[1] * hr]));
    }
    const P = (p) => `${n(p[0])} ${n(p[1])}`;
    const dBrazo = fr.map((f) => `M ${P(f.S)} L ${P(f.E)} L ${P(f.T)}`);
    const dManga = fr.map((f) => `M ${P(f.S)} L ${P([f.S[0] + (f.E[0] - f.S[0]) * 0.6, f.S[1] + (f.E[1] - f.S[1]) * 0.6])}`);
    const an = (attr, vals) => (mov ? `<animate attributeName="${attr}" values="${vals.join(';')}" dur="${mov.d}s" repeatCount="indefinite"/>` : '');
    let b = `<path d="${dBrazo[0]}" stroke="${colBrazo}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none">${an('d', dBrazo)}</path>`;
    if (mangaCorta) b += `<path d="${dManga[0]}" stroke="${cs}" stroke-width="${n(w + 2)}" stroke-linecap="round" fill="none">${an('d', dManga)}</path>`;
    // Mano: redonda, como las de los brazos quietos, con un pulgar pequeño hacia dentro.
    const T0 = fr[0].T, E0 = fr[0].E;
    const ang = (Math.atan2(T0[1] - E0[1], T0[0] - E0[0]) * 180) / Math.PI;
    let mano = `<circle r="${n(hr)}" fill="${piel}"/><ellipse cx="${n(hr * 0.15)}" cy="${n(-lado * hr * 0.72)}" rx="${n(hr * 0.42)}" ry="${n(hr * 0.26)}" fill="${piel}" stroke="${osc(piel, 0.82)}" stroke-width="0.6" transform="rotate(${n(-lado * 25)} ${n(hr * 0.15)} ${n(-lado * hr * 0.72)})"/>`;
    mano = `<g transform="rotate(${n(ang)})">${mano}${spec.objeto ? `<g transform="rotate(-90)">${spec.objeto}</g>` : ''}</g>`;
    const tr = fr.map((f) => `${n(f.T[0])} ${n(f.T[1])}`);
    const animT = mov ? `<animateTransform attributeName="transform" type="translate" values="${tr.join(';')}" dur="${mov.d}s" repeatCount="indefinite"/>` : '';
    return b + `<g transform="translate(${tr[0]})">${mano}${animT}</g>`;
  }

  // Puntos útiles (en coordenadas del personaje, sin escalar)
  function puntos(c, o = {}) {
    const g = geometria(c, o);
    return {
      cabeza: [0, g.headY], r: g.r,
      boca: [0, g.headY + (window.CARA ? geoSAAC(c, g.r).cy + geoSAAC(c, g.r).R * 0.55 : ptPro(c, g.r, 140, 154)[1])],
      // oreja y frente siguen a la cabeza dibujada (con las caras de Santi la cabeza va más baja)
      oreja: window.CARA ? (() => { const q = geoSAAC(c, g.r); return [q.R * 0.88, g.headY + q.cy + q.R * 0.08]; })() : [ptPro(c, g.r, 204, 117)[0], g.headY + ptPro(c, g.r, 204, 117)[1]],
      frente: window.CARA ? (() => { const q = geoSAAC(c, g.r); return [0, g.headY + q.cy - q.R * 0.42]; })() : [0, g.headY + ptPro(c, g.r, 140, 70)[1]],
      pecho: [g.tw * 0.25, g.shY + g.torso * 0.35],
      brazo: [g.tw + g.armL * 0.4, g.shY + 5 + g.aw / 2],
      codo: [g.tw + g.armL * 0.62, g.shY + 5 + g.aw / 2],
      mano: [g.tw + g.armL, g.shY + 5 + g.aw / 2],
      axila: [g.tw, g.shY + g.torso * 0.25],
      altura: -g.headY - ptPro(c, g.r, 140, 6)[1],
    };
  }

  function svgSuelto(c, o = {}, ancho = 220, alto = 340) {
    const p = puntos(c, o);
    const h = p.altura + 20;
    let k = Math.min(1.25, (alto - 20) / h);
    // que quepan a lo ancho la silla de ruedas, la bombona y el gotero
    const a = c.acc || {};
    if (a.silla || a.respirador || a.gotero || a.perro) {
      const g = geometria(c, o), en = a.silla && g.pose === 'sentado', Rw = Math.max(g.leg * 1.0, g.torso * 0.66), xw = g.tw + g.aw + Rw * 0.14;
      const lado = en ? xw + Rw * 0.4 : g.tw * 1.3;
      const izq = a.respirador ? (en ? lado + g.tw * 1.1 : g.tw * 2.0) : lado, der = a.gotero ? (en ? lado + g.tw * 0.55 : g.tw * 2.1) : lado;
      let iz = izq, de = der;
      if (a.perro) { const base = (en ? xw + Rw * 0.4 : g.tw + g.aw) + 64 + 64; if (a.respirador && !a.gotero) de = Math.max(de, base + (a.gotero ? g.tw * 0.8 : 0)); else iz = Math.max(iz, base + (a.respirador ? g.tw + 10 : 0)); }
      k = Math.min(k, (ancho / 2 - 6) / Math.max(iz, de));
    }
    return `<svg viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${ancho / 2}" cy="${alto - 12}" rx="${ancho * 0.28}" ry="8" fill="rgba(0,0,0,0.08)"/><g transform="translate(${ancho / 2},${alto - 12}) scale(${n(k)})">${dibujar(c, o)}</g></svg>`;
  }

  const OPC = {
    edad: [['pequeno', 'Peque (2-5)'], ['nino', 'Niño/a (6-11)'], ['adolescente', 'Adolescente'], ['adulto', 'Adulto/a'], ['mayor', 'Mayor']],
    arrugas: [['', 'Sin arrugas'], ['pocas', 'Unas arruguitas'], ['muchas', 'Muchas arrugas']],
    sexo: [['nino', 'Chico'], ['nina', 'Chica'], ['otro', 'Prefiero no decir']],
    cara: [['redonda', 'Redonda'], ['ovalada', 'Ovalada'], ['cuadrada', 'Cuadrada']],
    pelo: [['corto', 'Corto'], ['raya', 'Con raya'], ['tupe', 'Tupé'], ['pinchos', 'De punta'], ['rapado', 'Rapado'], ['flequillo', 'Flequillo'], ['rizado', 'Rizado'], ['afro', 'Afro'], ['media', 'Media melena'], ['largo', 'Largo liso'], ['ondulado', 'Largo ondulado'], ['coleta', 'Coleta'], ['coletas', 'Dos coletas'], ['mono', 'Moño'], ['trenzas', 'Trenzas'], ['cresta', 'Cresta'], ['entradas', 'Con entradas'], ['calvo', 'Sin pelo'], ['hiyab', 'Pañuelo (hiyab)']],
    barba: [['', 'Sin barba'], ['sombra', 'De tres días'], ['corta', 'Corta'], ['completa', 'Completa'], ['larga', 'Larga'], ['perilla', 'Perilla'], ['chivo', 'De chivo']],
    bigote: [['', 'Sin bigote'], ['fino', 'Fino'], ['grueso', 'Grueso'], ['manubrio', 'Manillar']],
    cejas: [['finas', 'Finas'], ['normales', 'Normales'], ['gruesas', 'Gruesas'], ['pobladas', 'Muy pobladas']],
    complexion: [['delgado', 'Delgado/a'], ['normal', 'Normal'], ['fuerte', 'Fuerte'], ['grande', 'Grande']],
    colorPelo: ['#1d1a1a', '#3b2414', '#6a4125', '#a8743c', '#e2bc6b', '#f3e0a0', '#b5532a', '#77736e', '#9a9a9a', '#c7c4bd', '#ececec', '#3a6fd8', '#e36fa8', '#58b368'],
    ojos: ['#5a3a1e', '#1f1410', '#3f7cc9', '#4f9a5a', '#b5873a', '#7a8a99'],
    superior: [['camiseta', 'Camiseta'], ['sudadera', 'Sudadera'], ['camisa', 'Camisa'], ['vestido', 'Vestido'], ['chubasquero', 'Abrigo'], ['capa', 'Superhéroe'], ['pijama', 'Pijama sanitario'], ['bata', 'Bata'], ['sin', 'Sin camiseta']],
    inferior: [['largo', 'Pantalón largo'], ['corto', 'Pantalón corto'], ['chandal', 'Chándal'], ['falda', 'Falda']],
    colores: ['#e94f37', '#f2994a', '#f2c94c', '#6fcf97', '#27ae60', '#2d9cdb', '#3a7bd5', '#2f3e5c', '#9b51e0', '#e36fa8', '#ffffff', '#bdbdbd', '#4f4f4f', '#1d1d1d', '#8d6e4f', '#a7d8f0'],
    estampado: ['', '⭐', '🦖', '🚗', '🐶', '⚽', '🌈', '🚀', '❤️', '🦄', '🐾', '🎵'],
    acc: [['gafas', 'Gafas'], ['gorra', 'Gorra'], ['cascos', 'Cascos antirruido'], ['mochila', 'Mochila'], ['peluche', 'Peluche'], ['lazo', 'Lazo'], ['pendientes', 'Pendientes'], ['pulsera', 'Pulsera'], ['pecas', 'Pecas'], ['mascarilla', 'Mascarilla'], ['gafasSol', 'Gafas de sol'], ['audifono', 'Audífono'], ['diadema', 'Diadema'], ['gorro', 'Gorro de lana'], ['silla', 'Silla de ruedas'], ['andador', 'Andador'], ['muletas', 'Muletas'], ['baston', 'Bastón'], ['protesisPierna', 'Prótesis de pierna'], ['protesisBrazo', 'Prótesis de brazo'], ['respirador', 'Respirador (oxígeno)'], ['tablet', 'Tablet'], ['telefono', 'Teléfono'], ['karaoke', 'Karaoke de juguete'], ['ostomia', 'Bolsa de ostomía'], ['portacath', 'Reservorio (portacath)'], ['gotero', 'Gotero'], ['perro', 'Perro de asistencia']],
  };

  function azar(base = {}) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const edad = base.edad || pick(OPC.edad)[0];
    const adulto = edad === 'adulto' || edad === 'mayor', mayor = edad === 'mayor';
    return {
      ...base,
      edad,
      sexo: base.sexo || pick(OPC.sexo)[0],
      piel: Math.floor(Math.random() * 8),
      cara: pick(OPC.cara)[0],
      pelo: pick(OPC.pelo.filter((p) => p[0] !== 'calvo' || adulto))[0],
      colorPelo: mayor ? pick(['#77736e', '#9a9a9a', '#c7c4bd', '#ececec']) : pick(adulto ? OPC.colorPelo.slice(0, 7) : [...OPC.colorPelo.slice(0, 7), ...OPC.colorPelo.slice(11)]),
      arrugas: mayor ? pick(['pocas', 'muchas']) : '',
      ojos: pick(OPC.ojos),
      superior: pick(OPC.superior.slice(0, 6))[0],
      colorSup: pick(OPC.colores),
      inferior: pick(OPC.inferior)[0],
      colorInf: pick(OPC.colores),
      zapatos: pick(OPC.colores),
      colorAcc: pick(OPC.colores),
      estampado: pick(OPC.estampado),
      cejas: pick(OPC.cejas)[0],
      complexion: pick(OPC.complexion.slice(0, 3))[0],
      barba: adulto && Math.random() < 0.3 ? pick(OPC.barba.slice(1))[0] : '',
      bigote: adulto && Math.random() < 0.15 ? pick(OPC.bigote.slice(1))[0] : '',
      acc: { gafas: Math.random() < 0.25, gorra: Math.random() < 0.15, peluche: !adulto && Math.random() < 0.3 },
    };
  }

  // Puntos de la cara relativos al centro de la cabeza (boca, nariz, ojo derecho de la pantalla, oreja derecha, centro y radio de la cara).
  function cara(c) {
    const r = (MED[c.edad] || MED.nino).r, k = (r / 76) * (FPRO[c.edad] || 1);
    const P = (x, y) => ptPro(c, r, x, y);
    if (window.CARA) { const { R, cy } = geoSAAC(c, r); return { boca: [0, cy + R * 0.55], nariz: [0, cy + R * 0.3], ojo: [R * 0.34, cy + R * 0.03], oreja: [R * 1.0, cy + R * 0.1], centro: [0, cy + R * 0.05], radio: R * 0.92 }; }
    return { boca: P(140, 154), nariz: P(140, 134), ojo: P(166, 112), oreja: P(204, 117), centro: P(140, 118), radio: 58 * k };
  }
  window.AV = { cara, PIEL, MED, OPC, osc, cabeza, dibujar, puntos, svgSuelto, azar, geometria, alcance: (c, lado, to, o = {}) => alcance(geometria(c, o), lado, to) };
})();
