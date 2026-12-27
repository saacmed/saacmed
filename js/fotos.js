// SAAC Med · fotos reales («Mi mundo»): caras de los personajes y fotos de los sitios (casa, coche, desayuno, hospital).
// Todo se queda en el dispositivo: las caras, recortadas y pequeñas, en el personaje (localStorage); los sitios en IndexedDB.
// Nada se sube a ningún sitio.
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => C().esc(t);
  let db = null;
  const cache = {};

  function abrirDB() {
    return new Promise((ok, mal) => {
      if (!window.indexedDB) return mal(new Error('sin IndexedDB'));
      const r = indexedDB.open('anticipa-fotos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('fotos');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => mal(r.error);
    });
  }
  const tx = (modo, fn) => new Promise((ok, mal) => {
    const t = db.transaction('fotos', modo); const s = t.objectStore('fotos');
    const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error);
  });

  async function cargar() {
    try {
      db = await abrirDB();
      await new Promise((ok) => {
        const t = db.transaction('fotos', 'readonly').objectStore('fotos').openCursor();
        t.onsuccess = () => { const c = t.result; if (c) { cache[c.key] = c.value; c.continue(); } else ok(); };
        t.onerror = () => ok();
      });
    } catch (e) { console.warn('SAAC Med fotos:', e); }
  }
  const get = (k) => cache[k] || null;
  async function poner(k, v) { cache[k] = v; if (db) await tx('readwrite', (s) => s.put(v, k)); }
  async function quitar(k) { delete cache[k]; if (db) await tx('readwrite', (s) => s.delete(k)); }

  // Lee un archivo de imagen y lo reduce (lado mayor = max) a JPEG.
  function leer(file, max = 1280, q = 0.82) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        ok({ data: cv.toDataURL('image/jpeg', q), img: cv });
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se puede leer la foto')); };
      img.src = url;
    });
  }

  // ---------- Sitios ----------
  function sitios(st) {
    const h = HOSP.de(st.hospId, st) || HOSP.LISTA[0];
    return [
      { g: 'Casa', items: [['casa', '🏠', 'La puerta de casa', 'Desde fuera, como la veis al salir'], ['salon', '🛋️', 'El salón', 'Donde descansa al volver']] },
      { g: 'Coche', items: [['coche', '🚗', 'Nuestro coche', 'De lado, entero']] },
      { g: 'Desayuno', items: [['desayuno', '🥐', 'Donde desayunamos', 'La cafetería o la mesa de siempre']] },
      { g: `Hospital · ${h.nombre}`, items: [[`${h.id}_entrada`, '🏥', 'La entrada', 'La puerta por la que entráis'], [`${h.id}_espera`, '🪑', 'La sala de espera', 'Si os dejan hacerla'], [`${h.id}_consulta`, '🩺', 'La consulta', 'Si os dejan hacerla']] },
    ];
  }

  function vista() {
    const st = C().st;
    let h = `<h1>Fotos de nuestro mundo</h1><p class="sub">Con fotos reales, las historias salen en vuestra casa, vuestro coche y vuestro hospital. Las fotos se quedan en esta tablet: no se suben a ningún sitio.</p>`;
    h += `<h2>Caras</h2><div class="rejilla">${st.personas.map((p) => `<button class="tarjeta" onclick="location.hash='#editar/${p.id}'"><div class="persona">${AV.svgSuelto(p, { boca: 'sonrisa' }, 160, 150)}</div><b>${esc(p.nombre)}</b><small>${p.foto ? '📷 Con su foto' : 'Toca para poner su foto'}</small></button>`).join('')}</div>`;
    for (const g of sitios(st)) {
      h += `<h2>${esc(g.g)}</h2><div class="rejilla">${g.items.map(([k, i, t, d]) => {
        const f = get(k);
        return `<div class="tarjeta foto-sitio">${f ? `<img src="${f}" alt="">` : `<div class="ico">${i}</div>`}<b>${t}</b><small>${d}</small>
          <div class="fila"><label class="btn peq pri">📷 ${f ? 'Cambiar' : 'Poner foto'}<input type="file" accept="image/*" hidden onchange="FOTOS.subirSitio('${k}', this)"></label>${f ? `<button class="btn peq" onclick="FOTOS.quitarSitio('${k}')">Quitar</button>` : ''}</div></div>`;
      }).join('')}</div>`;
    }
    h += `<p class="sub" style="margin-top:20px">Las escenas de exploración (fonendo, boca, oídos, tensión…) siguen siendo dibujos: así se ve con claridad qué va a pasar.</p>`;
    return h;
  }

  // ---------- Recorte de la cara ----------
  // modo 'avatar': la foto sale en las historias (p.foto). modo 'video': solo para el vídeo con IA (p.fotoVideo); el avatar no cambia.
  const R = { img: null, x: 0, y: 0, z: 1, rot: 0, id: null, modo: 'avatar' };
  function dibujar(ctx, W, escalaSalida) {
    const k = (W / Math.min(R.img.width, R.img.height)) * R.z;
    ctx.save(); ctx.translate(W / 2, W / 2);
    if (escalaSalida) ctx.scale(escalaSalida, escalaSalida);
    ctx.rotate(R.rot * Math.PI / 180);
    ctx.drawImage(R.img, -(R.img.width / 2 + R.x) * k, -(R.img.height / 2 + R.y) * k, R.img.width * k, R.img.height * k);
    ctx.restore();
  }
  function pintarRecorte() {
    const cv = document.getElementById('rec-cv'); if (!cv || !R.img) return;
    const ctx = cv.getContext('2d'), W = cv.width, rc = W * 0.42;
    ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, W);
    dibujar(ctx, W);
    // Lo que queda dentro del óvalo es exactamente la cara que se usa en el avatar (avatar.js recorta con el mismo óvalo).
    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.rect(0, 0, W, W); ctx.ellipse(W / 2, W / 2 + rc * 0.04, rc * 0.66, rc * 0.86, 0, 0, Math.PI * 2, true); ctx.fill('evenodd');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W / 2, W / 2 + rc * 0.04, rc * 0.66, rc * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
    // Guía: línea de los ojos y eje central.
    ctx.setLineDash([8, 7]); ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,209,102,0.95)';
    ctx.beginPath(); ctx.moveTo(W / 2 - rc * 0.55, W / 2 - rc * 0.08); ctx.lineTo(W / 2 + rc * 0.55, W / 2 - rc * 0.08); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(W / 2, W / 2 - rc * 0.8); ctx.lineTo(W / 2, W / 2 + rc * 0.85); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,209,102,0.95)'; ctx.font = `bold ${Math.round(W * 0.035)}px sans-serif`; ctx.textAlign = 'right';
    ctx.fillText(T('ojos'), W / 2 + rc * 0.92, W / 2 - rc * 0.08 + W * 0.012);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.textAlign = 'center';
    ctx.fillText(T('barbilla'), W / 2, W / 2 + rc * 0.98);
    vistaPrevia();
  }
  const T = (t) => (window.T ? window.T(t) : t);
  function recorteData(S = 400, q = 0.88) {
    const out = document.createElement('canvas'); out.width = out.height = S;
    const W = 400; // mismo lienzo que el editor
    const g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
    // el círculo (radio 0.42·W) llena la salida
    dibujar(g, S, S / (W * 0.84) * (W / S));
    return out.toDataURL('image/jpeg', q);
  }
  let pendiente = 0;
  function vistaPrevia() {
    if (R.modo !== 'avatar' || pendiente) return;
    pendiente = requestAnimationFrame(() => {
      pendiente = 0;
      const el = document.getElementById('rec-prev'); const p = C().persona(R.id); if (!el || !p) return;
      el.innerHTML = AV.svgSuelto(Object.assign({}, p, { foto: recorteData(160, 0.8) }), { boca: 'sonrisa' }, 150, 200);
    });
  }
  function capa(html) {
    let o = document.getElementById('capa-foto');
    if (!o) { o = document.createElement('div'); o.id = 'capa-foto'; document.body.appendChild(o); }
    o.innerHTML = html; o.className = html ? 'abierto' : '';
  }
  // Si el navegador sabe detectar caras, centra la cara sola; si no, se coloca a mano.
  async function autoCentrar() {
    try {
      if (!('FaceDetector' in window)) return false;
      const caras = await new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }).detect(R.img);
      if (!caras.length) return false;
      const b = caras[0].boundingBox, W = 400;
      R.x = b.x + b.width / 2 - R.img.width / 2;
      R.y = b.y + b.height * 0.42 - R.img.height / 2;
      // la cara detectada (ojos-boca) ocupa ~55 % del círculo
      R.z = Math.min(4, Math.max(1, (W * 0.84 * 0.55) / (b.width * (W / Math.min(R.img.width, R.img.height)))));
      return true;
    } catch (e) { return false; }
  }
  async function subirCara(id, input, modo) {
    const f = input.files && input.files[0]; if (!f) return;
    const { img } = await leer(f, 1600, 0.92);
    Object.assign(R, { img, x: 0, y: 0, z: 1.4, rot: 0, id, modo: modo === 'video' ? 'video' : 'avatar' });
    const p = C().persona(id) || {};
    const vid = R.modo === 'video';
    capa(`<div class="recorte ${vid ? '' : 'con-prev'}"><h2>${vid ? 'Cara para el vídeo' : 'Coloca la cara dentro del óvalo'}</h2>
      <p class="sub">${vid ? `Solo se usa al hacer el vídeo con IA. <b>El avatar de ${esc(p.nombre || 'esta persona')} no cambia.</b>` : 'Esta foto sustituye la cara dibujada en las historias.'}</p>
      <div class="rec-zona"><canvas id="rec-cv" width="400" height="400"></canvas>${vid ? '' : '<div class="rec-prev"><div id="rec-prev"></div><small>Así queda</small></div>'}</div>
      <p class="sub" id="rec-ayuda">Lo que queda dentro del óvalo es la cara que saldrá en el avatar. Los ojos en la línea amarilla y la barbilla abajo. Arrastra para mover; pellizca o usa la rueda para acercar.</p>
      <label class="zoom"><span>Tamaño</span><input id="rec-z" type="range" min="1" max="5" step="0.02" value="1.4" oninput="FOTOS.zoom(this.value)"></label>
      <label class="zoom"><span>Girar</span><input id="rec-r" type="range" min="-45" max="45" step="0.5" value="0" oninput="FOTOS.girar(this.value)"></label>
      <div class="fila"><button class="btn" onclick="FOTOS.girar(0, true)">Enderezar</button><button class="btn" onclick="FOTOS.cerrar()">Cancelar</button><button class="btn pri" onclick="FOTOS.usarCara()">${vid ? 'Usar para el vídeo' : 'Usar esta cara'}</button></div></div>`);
    const cv = document.getElementById('rec-cv');
    const dedos = new Map(); let ini = null, pin = null;
    const escala = () => (cv.width / Math.min(R.img.width, R.img.height)) * R.z * (cv.getBoundingClientRect().width / cv.width);
    const dist = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    cv.addEventListener('pointerdown', (e) => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId);
      if (dedos.size === 2) { pin = { d: dist(), z: R.z }; ini = null; } else ini = [e.clientX, e.clientY, R.x, R.y];
    });
    cv.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pin && dedos.size === 2) { FOTOS.zoom(Math.min(5, Math.max(1, pin.z * dist() / pin.d)), true); return; }
      if (!ini) return;
      const k = escala(), a = -R.rot * Math.PI / 180;
      const dx = (e.clientX - ini[0]) / k, dy = (e.clientY - ini[1]) / k;
      R.x = ini[2] - (dx * Math.cos(a) - dy * Math.sin(a)); R.y = ini[3] - (dx * Math.sin(a) + dy * Math.cos(a)); pintarRecorte();
    });
    const fin = (e) => { dedos.delete(e.pointerId); if (dedos.size < 2) pin = null; if (!dedos.size) ini = null; else { const [d] = [...dedos.values()]; ini = [d.x, d.y, R.x, R.y]; } };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); FOTOS.zoom(Math.min(5, Math.max(1, R.z * (e.deltaY < 0 ? 1.06 : 1 / 1.06))), true); }, { passive: false });
    if (await autoCentrar()) { const z = document.getElementById('rec-z'); if (z) z.value = R.z; const ay = document.getElementById('rec-ayuda'); if (ay) ay.insertAdjacentHTML('afterbegin', '<b>Cara encontrada y centrada.</b> '); }
    pintarRecorte();
    input.value = '';
  }
  function usarCara() {
    const p = C().persona(R.id);
    if (p) { if (R.modo === 'video') p.fotoVideo = recorteData(); else p.foto = recorteData(); C().guardar(); }
    capa(''); C().repintar();
  }

  window.FOTOS = {
    cargar, get, poner, quitar, leer, sitios,
    async subirSitio(k, input) {
      const f = input.files && input.files[0]; if (!f) return;
      try { const { data } = await leer(f); await poner(k, data); } catch (e) { alert(e.message); }
      input.value = ''; C().repintar();
    },
    async quitarSitio(k) { await quitar(k); C().repintar(); },
    subirCara,
    quitarCara(id, modo) { const p = C().persona(id); if (p) { if (modo === 'video') delete p.fotoVideo; else delete p.foto; C().guardar(); C().repintar(); } },
    zoom(v, mover) { R.z = +v; if (mover) { const z = document.getElementById('rec-z'); if (z) z.value = R.z; } pintarRecorte(); },
    girar(v, mover) { R.rot = +v; if (mover) { const r = document.getElementById('rec-r'); if (r) r.value = R.rot; } pintarRecorte(); },
    usarCara,
    cerrar() { capa(''); },
  };
  window.ANT_VISTAS = Object.assign(window.ANT_VISTAS || {}, { fotos: vista });
})();
