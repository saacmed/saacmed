// SAAC Med · motor de «cuadernos»: secuencias de preguntas que se contestan señalando tarjetas.
// Lo usan SAAC Pol (js/pol.js) y los protocolos especiales (js/protege.js). Cada secuencia lleva una letra y cada
// tarjeta un número, como en los cuadernos de pictogramas en papel: así se puede citar «E-1» en un documento.
// Lo contestado vive solo en la memoria de esta pestaña mientras dura la entrevista; no se envía a ningún sitio.
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const K = 'saac.cuaderno';
  const DEFS = {};
  let RUN = null; // { id, i, r: {ref: [n…]}, col: {ref: {n|_: color}}, t0, pausa }
  try { const j = JSON.parse(sessionStorage.getItem(K) || 'null'); if (j && j.id) RUN = j; } catch (e) { }
  const guarda = () => { try { if (RUN) sessionStorage.setItem(K, JSON.stringify(RUN)); else sessionStorage.removeItem(K); } catch (e) { } };
  const def = () => RUN && DEFS[RUN.id];
  const pantallas = () => def().pantallas.filter((p) => RUN.todas || !p.si || p.si(RUN.r, RUN)); // RUN.todas: solo para revisar textos (enseña todas las pantallas)
  const actual = () => { const l = pantallas(); RUN.i = Math.max(0, Math.min(RUN.i, l.length - 1)); return l[RUN.i]; };
  const rp = () => { C().repintar(); scrollTo(0, 0); };
  const RAP = { nose: ['circle-help', 'No lo sé', '#5b6bbf'], nodigo: ['hand', 'No quiero decirlo', '#e08a1e'], si: ['check', 'Sí', '#2e8b57'], no: ['x', 'No', '#d64545'] };

  let PINTADA = null; // última página pintada: el fundido de entrada solo se hace al llegar, no al contestar
  const enPicto = () => !!localStorage.getItem('anticipa.picto');
  // ---------- Dibujo de una tarjeta ----------
  function dibujo(o, p, ctx) {
    const d = def();
    if (d.picto && enPicto()) { const u = d.picto(p.ref, o.n); if (u) return `<img class="cq-picto" src="${u}" alt="">`; }
    if (o.dib) return `<span class="vaiven">${o.dib(ctx, RUN.r, RUN)}</span>`;
    if (o.cara) { const quien = (d.figura && d.figura(RUN.r, RUN, ctx)) || ctx.prota; return `<span class="vaiven"><svg class="cq-carita" viewBox="-62 -64 124 126">${AV.cabeza(quien, { boca: o.cara, sinFoto: true })}</svg></span>`; } // estados de ánimo: solo la cara
    if (d.anim) { const s = d.anim(p.ref, o.n); if (s) return s; }
    if (o.hex) return `<span class="cq-color" style="background:${o.hex}"></span>`;
    return ICO.h(o.ico || 'circle', 64);
  }
  const elegidos = (ref) => (RUN.r[ref] || []);

  function pantalla(p, ctx) {
    const l = pantallas(), d = def(), sel = elegidos(p.ref);
    const cab = `<div class="cq-cab"><button class="btn" onclick="CUAD.atras()">${ICO.h('arrow-left', 22)}Atrás</button>
      <div class="cq-puntos" aria-hidden="true">${l.map((x, i) => `<i class="${i < RUN.i ? 'h' : i === RUN.i ? 'a' : ''}"></i>`).join('')}</div>
      ${d.salidaRapida ? `<button class="btn acento cq-salida" onclick="CUAD.salir(1)">${ICO.h('log-out', 22)}Salir rápido</button>` : `<button class="btn ico-btn" aria-label="Terminar sin acabar" onclick="CUAD.salir()">${ICO.h('x', 22)}</button>`}</div>`;
    const modo = d.picto && p.tipo !== 'cuerpo' ? `<div class="cq-modo no-paciente"><div class="segm" role="group" aria-label="Cómo se ven las tarjetas"><button class="${enPicto() ? '' : 'sel'}" onclick="CUAD.picto(false)">${ICO.h('user-round', 20)}Animaciones</button><button class="${enPicto() ? 'sel' : ''}" onclick="CUAD.picto(true)">${ICO.h('sticker', 20)}Pictogramas</button></div></div>` : '';
    const tit = p.cuento || (p.tipo === 'info' && !p.t) ? '' : `<div class="cq-tit">${p.letra ? `<span class="cq-letra">${p.letra}</span>` : ''}<div><h1>${esc(p.t)}</h1>${p.sub ? `<p class="sub">${typeof p.sub === 'function' ? p.sub(ctx, RUN.r, RUN) : p.sub}</p>` : ''}</div></div>`;
    let cuerpo = '';
    if (p.tipo === 'info') {
      cuerpo = `<div class="cq-info ${p.cls || ''}">${p.dib ? `<div class="cq-info-d">${p.dib(ctx, RUN.r, RUN)}</div>` : ''}<div class="cq-info-t">${p.html ? p.html(ctx, RUN.r, RUN) : ''}</div></div>`;
    } else if (p.tipo === 'cuerpo') {
      cuerpo = cuerpoHtml(p, ctx);
    } else {
      const ops = typeof p.ops === 'function' ? p.ops(RUN.r, RUN) : p.ops;
      const conColor = p.color && sel.some((n) => typeof n === 'number' && (!p.color.solo || p.color.solo.includes(n)));
      const admite = (n) => typeof n === 'number' && sel.includes(n) && (!p.color || !p.color.solo || p.color.solo.includes(n));
      const ult = RUN.ult && RUN.ult.ref === p.ref && admite(RUN.ult.n) ? RUN.ult.n : sel.filter(admite).slice(-1)[0];
      const cols = (RUN.col[p.ref] || {});
      const nueva = PINTADA !== p.ref; PINTADA = p.ref;
      cuerpo = `${p.cuento ? `<div class="cq-libro ${nueva ? 'cq-nueva' : ''}">` : ''}${p.escena ? `<div class="cq-escena">${p.escena(ctx, RUN.r, RUN)}</div>` : ''}${p.cuento ? `<div class="cq-texto"><p class="cq-cuento">${p.cuento(ctx)}</p><h2 class="cq-preg">${esc(typeof p.pregunta === 'function' ? p.pregunta(RUN.r, RUN) : p.pregunta)}</h2>` : ''}
        <div class="cq-zona ${p.lado ? 'con-lado' : ''}">${p.lado ? `<aside class="cq-lado">${p.lado(RUN.r, RUN, ctx)}</aside>` : ''}
        <div><div class="cq-rejilla ${p.cls || ''}">${ops.map((o) => `<button class="cq ${sel.includes(o.n) ? 'sel' : ''}" onclick="CUAD.toca(${JSON.stringify(o.n).replace(/"/g, '&quot;')})">${p.letra && typeof o.n === 'number' ? `<span class="cq-n">${p.letra}-${o.n}</span>` : ''}<span class="cq-d">${dibujo(o, p, ctx)}</span><b>${esc(o.t)}</b>${cols[o.n] != null && p.color ? `<span class="cq-chip" style="background:${p.color.paleta.find((y) => y[0] === cols[o.n])[1]}">${cols[o.n]}</span>` : ''}</button>`).join('')}</div>
        ${conColor ? `<div class="cq-colores"><h3>${esc(p.color.t)}${p.color.por === 'item' && ult != null ? ` <small>(${esc((ops.find((o) => o.n === ult) || {}).t || '')})</small>` : ''}</h3><div class="cq-paleta">${p.color.paleta.map(([n, hex, nom]) => `<button class="${(p.color.por === 'item' ? cols[ult] : cols._) === n ? 'sel' : ''}" style="background:${hex}" aria-label="${n} ${esc(nom)}" onclick="CUAD.color(${n})"><span>${n}</span></button>`).join('')}</div></div>` : ''}</div></div>${p.cuento ? '</div></div>' : ''}`;
    }
    const sig = p.tipo === 'info' || p.multi || p.color || p.tipo === 'cuerpo';
    const rapidas = (p.rapidas || (p.tipo === 'info' ? [] : ['nose', 'nodigo'])).map((k) => `<button style="--c:${RAP[k][2]}" class="${sel.includes(k) ? 'sel' : ''}" onclick="CUAD.rapida('${k}')"><span>${ICO.h(RAP[k][0], 30)}</span>${RAP[k][1]}</button>`).join('');
    const pie = `<div class="rapida cq-pie">${rapidas}<button style="--c:#e08a1e" onclick="CUAD.pausa()"><span>${ICO.h('pause', 30)}</span>Parar un rato</button>${sig ? `<button class="cq-sig" onclick="CUAD.sig()"><span>${ICO.h('chevron-right', 30)}</span>${RUN.i === l.length - 1 ? 'Terminar' : 'Siguiente'}</button>` : ''}</div>`;
    const pausa = RUN.pausa ? `<div class="cq-pausa"><div>${ICO.h('pause', 80)}<h2>Paramos un rato</h2><p>No pasa nada. Seguimos cuando quieras.</p><button class="btn pri gordo" onclick="CUAD.pausa()">${ICO.h('play', 26)}Seguir</button></div></div>` : '';
    return `<div class="cuad cuad-${d.marca || ''}">${cab}${modo}${tit}${p.aviso ? p.aviso(RUN.r, RUN) : ''}${cuerpo}${pie}${pausa}</div>`;
  }

  // ---------- Mapa del cuerpo: la persona señala sobre su propio personaje, por delante y por detrás ----------
  function zonasCuerpo(c, atras) {
    const g = AV.geometria(c, {}), P = AV.puntos(c, {});
    const z = [];
    const R = (id, t, x, y, w, h, rx = 10) => z.push({ id, t, x, y, w, h, rx });
    R('cabeza', 'La cabeza', -g.r, P.cabeza[1] - g.r * 1.05, g.r * 2, g.r * (atras ? 2.1 : 1.35), g.r);
    if (!atras) R('boca', 'La boca', -g.r * 0.5, P.boca[1] - g.r * 0.22, g.r, g.r * 0.5, 8);
    R(atras ? 'espalda' : 'pecho', atras ? 'La espalda' : 'El pecho', -g.tw, g.shY, g.tw * 2, g.torso * (atras ? 0.72 : 0.48));
    if (!atras) R('barriga', 'La barriga', -g.tw, g.shY + g.torso * 0.5, g.tw * 2, g.torso * 0.3);
    R(atras ? 'culo' : 'intima', atras ? 'El culo' : 'Las partes íntimas (lo que tapa el bañador)', -g.tw, g.shY + g.torso * (atras ? 0.74 : 0.82), g.tw * 2, g.torso * 0.26 + g.legF * 0.16);
    R('brazo_i', 'Un brazo o una mano', -g.tw - g.aw - 6, g.shY, g.aw + 8, g.armL + 12);
    R('brazo_d', 'El otro brazo o la otra mano', g.tw - 2, g.shY, g.aw + 8, g.armL + 12);
    R('piernas', 'Las piernas o los pies', -g.tw, g.shY + g.torso + g.legF * 0.2, g.tw * 2, g.legF * 0.8 + 4);
    return { z, alto: -P.altura, g };
  }
  function cuerpoHtml(p, ctx) {
    const base = (def().figura && def().figura(RUN.r, RUN, ctx)) || ctx.prota, c = Object.assign({}, base, { acc: {}, juguete: '', objeto: '', objetos: [], estampado: '' }), sel = elegidos(p.ref);
    const lado = (atras) => { const { z, alto } = zonasCuerpo(c, atras), W = 260, H = -alto + 40;
      return `<div class="cq-cuerpo"><small>${atras ? 'Por detrás' : 'Por delante'}</small><svg viewBox="${-W / 2} ${alto - 20} ${W} ${H}" role="group" aria-label="${atras ? 'Cuerpo por detrás' : 'Cuerpo por delante'}"><g>${AV.dibujar(c, { boca: 'tranquila', espalda: atras, sinAyudas: true })}</g>${z.map((q) => `<rect class="cq-zona-r ${sel.includes((atras ? 'd_' : '') + q.id) ? 'sel' : ''}" x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="${q.rx}" onclick="CUAD.toca('${(atras ? 'd_' : '') + q.id}')"><title>${q.t}</title></rect>`).join('')}</svg></div>`; };
    const nombres = sel.filter((k) => !RAP[k]).map((k) => nombreZona(c, k));
    return `<div class="cq-cuerpos">${lado(false)}${lado(true)}</div><p class="cq-dicho">${nombres.length ? '<span>Has señalado:</span> <b data-notr>' + esc(nombres.map((n) => window.T(n)).join(' · ')) + '</b>' : 'Toca en el dibujo. Puedes tocar varios sitios.'}</p>`;
  }
  const nombreZona = (c, k) => { const atras = k.startsWith('d_'), id = atras ? k.slice(2) : k; const q = zonasCuerpo(c, atras).z.find((y) => y.id === id); return q ? window.T(q.t) + (atras && !['espalda', 'culo'].includes(id) ? ' ' + window.T('(por detrás)') : '') : k; };

  // ---------- Lo contestado, para los documentos ----------
  // textos(ref): ['E-1 «Me han agredido»', …]   ·   claves(ref): [1, 3]
  function lector(run) {
    const d = DEFS[run.id], ctx = C().contexto();
    const pant = (ref) => d.pantallas.find((p) => p.ref === ref);
    const ops = (p) => (typeof p.ops === 'function' ? p.ops(run.r, run) : p.ops) || [];
    const col = (p, n) => { const cc = (run.col[p.ref] || {}), v = p.color ? (p.color.por === 'item' ? cc[n] : cc._) : null; const q = v != null && p.color.paleta.find((y) => y[0] === v); return q ? { n: q[0], nombre: q[2], hex: q[1] } : null; };
    return {
      claves: (ref) => (run.r[ref] || []),
      tiene: (ref, ...ns) => (run.r[ref] || []).some((n) => ns.includes(n)),
      rapida: (ref) => (run.r[ref] || []).find((n) => RAP[n]),
      items(ref) {
        const p = pant(ref); if (!p) return [];
        return (run.r[ref] || []).filter((n) => !RAP[n]).map((n) => {
          if (p.tipo === 'cuerpo') return { n, cod: '', t: nombreZona(ctx.prota, n) };
          const o = ops(p).find((y) => y.n === n) || { t: String(n) };
          return { n, cod: p.letra && typeof n === 'number' ? `${p.letra}-${n}` : '', t: o.t, acta: o.acta, color: col(p, n) };
        });
      },
      pant,
    };
  }

  // ---------- Vista ----------
  function vista(id) {
    if (!RUN || !DEFS[RUN.id]) return '';
    return pantalla(actual(), C().contexto());
  }
  function fin() {
    const d = def(), run = RUN;
    run.fin = new Date().toISOString();
    if (d.alTerminar) d.alTerminar(run, lector(run));
    guarda(); rp();
  }

  window.CUAD = {
    registrar(d) { DEFS[d.id] = d; },
    picto(v) { localStorage.setItem('anticipa.picto', v ? '1' : ''); const y = scrollY; C().pintar(); scrollTo(0, y); }, enPicto,
    activo: (id) => !!RUN && (!id || RUN.id === id) && !RUN.fin,
    terminado: (id) => !!RUN && RUN.id === id && !!RUN.fin,
    run: () => RUN, lector: () => lector(RUN), vista, esc, _def: (id) => DEFS[id],
    empezar(id, extra) { RUN = Object.assign({ id, i: 0, r: {}, col: {}, t0: new Date().toISOString() }, extra || {}); guarda(); rp(); },
    toca(n) {
      const p = actual(); let s = elegidos(p.ref).filter((k) => !RAP[k]);
      if (p.multi || p.tipo === 'cuerpo') s = s.includes(n) ? s.filter((k) => k !== n) : [...s, n];
      else s = [n];
      if (p.excl) { const ex = p.excl; if (ex.includes(n)) s = s.includes(n) ? [n] : []; else s = s.filter((k) => !ex.includes(k)); }
      RUN.r[p.ref] = s; RUN.ult = { ref: p.ref, n };
      if (p.color && !s.includes(n) && RUN.col[p.ref]) delete RUN.col[p.ref][n];
      guarda();
      if (!p.multi && !p.color && p.tipo !== 'cuerpo') { const y = scrollY; C().pintar(); scrollTo(0, y); setTimeout(() => { if (RUN && actual() === p) CUAD.sig(); }, p.cuento ? 1000 : 550); return; }
      const y = scrollY; C().pintar(); scrollTo(0, y);
    },
    color(n) { const p = actual(); RUN.col[p.ref] = RUN.col[p.ref] || {}; const adm = (m) => typeof m === 'number' && elegidos(p.ref).includes(m) && (!p.color.solo || p.color.solo.includes(m)); const k = p.color.por === 'item' ? (RUN.ult && RUN.ult.ref === p.ref && adm(RUN.ult.n) ? RUN.ult.n : elegidos(p.ref).filter(adm).slice(-1)[0]) : '_'; if (k == null) return; RUN.col[p.ref][k] = RUN.col[p.ref][k] === n ? undefined : n; guarda(); const y = scrollY; C().pintar(); scrollTo(0, y); },
    rapida(k) { const p = actual(); RUN.r[p.ref] = [k]; guarda(); CUAD.sig(); },
    sig() { const l = pantallas(); if (RUN.i >= l.length - 1) return fin(); RUN.i++; guarda(); rp(); },
    atras() { if (RUN.i === 0) return CUAD.salir(); RUN.i--; guarda(); rp(); },
    pausa() { RUN.pausa = !RUN.pausa; guarda(); const y = scrollY; C().pintar(); scrollTo(0, y); },
    // deja la entrevista. rapida = sale sin preguntar y vuelve al inicio (para quien no puede seguir delante de alguien)
    salir(rapida) {
      const marca = (def() || {}).vista || 'inicio';
      RUN = null; guarda(); window.DOC && DOC.cerrar();
      if (rapida) { if (window.PAC && PAC.activo()) PAC.salir(); location.replace('#inicio'); C().pintar(); scrollTo(0, 0); return; }
      location.hash = '#' + marca; rp();
    },
    volver(i) { if (RUN) { delete RUN.fin; RUN.i = i || 0; guarda(); rp(); } },
  };
})();
