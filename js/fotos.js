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
  const R = { img: null, x: 0, y: 0, z: 1, id: null };
  function pintarRecorte() {
    const cv = document.getElementById('rec-cv'); if (!cv || !R.img) return;
    const ctx = cv.getContext('2d'), W = cv.width;
    const base = W / Math.min(R.img.width, R.img.height);
    const k = base * R.z;
    ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, W);
    ctx.drawImage(R.img, W / 2 - (R.img.width / 2 + R.x) * k, W / 2 - (R.img.height / 2 + R.y) * k, R.img.width * k, R.img.height * k);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.rect(0, 0, W, W); ctx.arc(W / 2, W / 2, W * 0.42, 0, Math.PI * 2, true); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, W / 2, W * 0.42, 0, Math.PI * 2); ctx.stroke();
  }
  function capa(html) {
    let o = document.getElementById('capa-foto');
    if (!o) { o = document.createElement('div'); o.id = 'capa-foto'; document.body.appendChild(o); }
    o.innerHTML = html; o.className = html ? 'abierto' : '';
  }
  async function subirCara(id, input) {
    const f = input.files && input.files[0]; if (!f) return;
    const { img } = await leer(f, 1400, 0.9);
    Object.assign(R, { img, x: 0, y: 0, z: 1.4, id });
    capa(`<div class="recorte"><h2>Coloca la cara dentro del círculo</h2><canvas id="rec-cv" width="340" height="340"></canvas>
      <label class="zoom">➖ <input type="range" min="1" max="4" step="0.02" value="1.4" oninput="FOTOS.zoom(this.value)"> ➕</label>
      <p class="sub">Arrastra la foto con el dedo para centrarla.</p>
      <div class="fila"><button class="btn" onclick="FOTOS.cerrar()">Cancelar</button><button class="btn pri" onclick="FOTOS.usarCara()">✓ Usar esta cara</button></div></div>`);
    const cv = document.getElementById('rec-cv');
    let ini = null;
    cv.addEventListener('pointerdown', (e) => { ini = [e.clientX, e.clientY, R.x, R.y]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      if (!ini) return;
      const k = (cv.width / Math.min(R.img.width, R.img.height)) * R.z * (cv.getBoundingClientRect().width / cv.width);
      R.x = ini[2] - (e.clientX - ini[0]) / k; R.y = ini[3] - (e.clientY - ini[1]) / k; pintarRecorte();
    });
    cv.addEventListener('pointerup', () => { ini = null; });
    pintarRecorte();
    input.value = '';
  }
  function usarCara() {
    const S = 320, out = document.createElement('canvas'); out.width = out.height = S;
    const W = 340, base = W / Math.min(R.img.width, R.img.height), k = base * R.z, f = S / (W * 0.84);
    const ctx = out.getContext('2d');
    ctx.translate(S / 2, S / 2); ctx.scale(f, f);
    ctx.drawImage(R.img, -(R.img.width / 2 + R.x) * k, -(R.img.height / 2 + R.y) * k, R.img.width * k, R.img.height * k);
    const p = C().persona(R.id);
    if (p) { p.foto = out.toDataURL('image/jpeg', 0.85); C().guardar(); }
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
    quitarCara(id) { const p = C().persona(id); if (p) { delete p.foto; C().guardar(); C().repintar(); } },
    zoom(v) { R.z = +v; pintarRecorte(); },
    usarCara,
    cerrar() { capa(''); },
  };
  window.ANT_VISTAS = Object.assign(window.ANT_VISTAS || {}, { fotos: vista });
})();
