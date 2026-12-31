// SAAC Med · Informes, analíticas y pruebas del protagonista (fotos o PDF), guardados solo en este dispositivo (IndexedDB).
// Cada documento puede marcarse para que vaya en el informe que se enseña o se envía al médico.
// Diseño: Santiago Díaz Fandiño (© 2026).
(function () {
  const C = () => window.ANTCORE;
  const T = (s) => (window.T ? window.T(s) : s);
  const esc = (s) => C().esc(s);
  const TIPOS = [['informe', 'Informe médico'], ['analitica', 'Analítica'], ['imagen', 'Prueba de imagen'], ['receta', 'Receta o tratamiento'], ['otro', 'Otro']];
  const MAX_PDF = 25 * 1024 * 1024;
  let db = null;
  const abrir = () => db || (db = new Promise((ok, mal) => {
    if (!window.indexedDB) return mal(new Error('sin IndexedDB'));
    const r = indexedDB.open('saacmed-docs', 1);
    r.onupgradeneeded = () => { const s = r.result.createObjectStore('docs', { keyPath: 'id' }); s.createIndex('prota', 'protaId'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  }));
  const tx = async (modo, fn) => { const d = await abrir(); return new Promise((ok, mal) => { const t = d.transaction('docs', modo); const s = t.objectStore('docs'); const res = fn(s); t.oncomplete = () => ok(res && res.result !== undefined ? res.result : res); t.onerror = () => mal(t.error); }); };
  // metadatos en memoria (sin el archivo) para pintar sin esperar
  const META = {}; let cargado = false;
  async function cargar() {
    try {
      const todos = await tx('readonly', (s) => s.getAll());
      for (const k of Object.keys(META)) delete META[k];
      for (const d of todos) { const { blob, ...m } = d; (META[d.protaId] = META[d.protaId] || []).push(m); }
      for (const l of Object.values(META)) l.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || b.t - a.t);
    } catch (e) { console.warn('SAAC Med docs:', e); }
    cargado = true;
  }
  const lista = (protaId) => META[protaId] || [];
  const uid = () => 'd' + Math.random().toString(36).slice(2, 9);

  // foto → JPEG reducido (máx. 2000 px) y miniatura
  async function aJpeg(file, max) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return { c, blob: await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)), w: c.width, h: c.height };
    } finally { URL.revokeObjectURL(url); }
  }
  async function anadir(protaId, files, aviso) {
    const hoy = new Date().toISOString().slice(0, 10);
    let n = 0, malos = 0;
    for (const f of files) {
      try {
        const base = (f.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const doc = { id: uid(), protaId, t: Date.now(), fecha: hoy, tipo: /anal/i.test(base) ? 'analitica' : 'informe', incluir: true, nombre: base && !/^(img|image|photo|foto|dsc|pxl)[\s\d]*$/i.test(base) ? base.slice(0, 80) : '' };
        if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')) {
          if (f.size > MAX_PDF) { malos++; continue; }
          Object.assign(doc, { mime: 'application/pdf', blob: f, tam: f.size });
        } else if (/^image\//.test(f.type) || /\.(jpe?g|png|heic|webp)$/i.test(f.name || '')) {
          const g = await aJpeg(f, 2000), m = await aJpeg(g.blob, 180);
          Object.assign(doc, { mime: 'image/jpeg', blob: g.blob, w: g.w, h: g.h, tam: g.blob.size, mini: m.c.toDataURL('image/jpeg', 0.7) });
        } else { malos++; continue; }
        if (!doc.nombre) doc.nombre = T(TIPOS.find((y) => y[0] === doc.tipo)[1]);
        await tx('readwrite', (s) => s.put(doc));
        n++;
      } catch (e) { console.warn('SAAC Med docs:', e); malos++; }
    }
    await cargar(); C().repintar();
    if (aviso) { const el = document.getElementById('docs-aviso'); if (el) { el.hidden = false; el.textContent = malos ? `${T('No se ha podido añadir')}: ${malos}. ${T('Solo fotos o PDF de hasta 25 MB.')}` : `${T('Añadidos')}: ${n}`; } }
  }
  async function poner(id, campos) {
    const d = await tx('readonly', (s) => s.get(id)); if (!d) return;
    Object.assign(d, campos); await tx('readwrite', (s) => s.put(d));
    const m = Object.values(META).flat().find((y) => y.id === id); if (m) Object.assign(m, campos);
  }
  async function obtener(id) { return tx('readonly', (s) => s.get(id)); }
  async function borrar(id) { await tx('readwrite', (s) => s.delete(id)); await cargar(); C().repintar(); }

  // ---------- Editor (en Personajes › protagonista › Para el médico) ----------
  function editor(protaId) {
    if (!cargado) { cargar().then(() => C().repintar()); }
    const l = lista(protaId);
    const ICO = window.ICO;
    return `<div class="grupo docs"><h3>Informes, analíticas y pruebas</h3><p class="sub" style="margin:0 0 10px">Sube informes en PDF o fotos, o haz una foto ahora a un papel. Marca los que quieras que vayan en el informe para el médico. Se quedan en este dispositivo.</p>
      <div class="fila"><label class="btn pri">${ICO.h('camera', 22)}Hacer foto<input type="file" accept="image/*" capture="environment" hidden onchange="DOCS.subir('${protaId}', this)"></label>
      <label class="btn">${ICO.h('upload', 22)}Añadir foto o PDF<input type="file" accept="image/*,application/pdf" multiple hidden onchange="DOCS.subir('${protaId}', this)"></label></div>
      <p class="sub" id="docs-aviso" hidden></p>
      ${l.length ? `<div class="docs-lista">${l.map((d) => `<div class="doc ${d.incluir ? 'on' : ''}">
        <button class="doc-mini" onclick="DOCS.ver('${d.id}')" aria-label="Ver">${d.mini ? `<img src="${d.mini}" alt="">` : `<span class="doc-pdf">${ICO.h('file-text', 34)}<b>PDF</b></span>`}</button>
        <div class="doc-datos"><input type="text" value="${esc(d.nombre || '')}" placeholder="Nombre del documento" onchange="DOCS.pon('${d.id}','nombre',this.value)" data-notr>
          <div class="fila"><select onchange="DOCS.pon('${d.id}','tipo',this.value)">${TIPOS.map(([k, t]) => `<option value="${k}" ${d.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <input type="date" value="${esc(d.fecha || '')}" onchange="DOCS.pon('${d.id}','fecha',this.value)"></div>
          <label class="doc-incl"><input type="checkbox" ${d.incluir ? 'checked' : ''} onchange="DOCS.pon('${d.id}','incluir',this.checked)"> Incluir en el informe para el médico</label></div>
        <button class="btn peq" id="db-${d.id}" onclick="DOCS.quitar('${d.id}', this)" aria-label="Borrar">${ICO.h('trash-2', 20)}</button></div>`).join('')}</div>` : ''}</div>`;
  }

  // ---------- Visor ----------
  async function ver(id) {
    const d = await obtener(id); if (!d) return;
    const u = URL.createObjectURL(d.blob);
    let o = document.getElementById('capa-doc');
    if (!o) { o = document.createElement('div'); o.id = 'capa-doc'; document.body.appendChild(o); }
    o.className = 'abierto';
    o.innerHTML = `<div class="doc-visor"><div class="doc-barra"><b data-notr>${esc(d.nombre || '')}</b><span class="sub" data-notr>${esc(d.fecha || '')}</span><a class="btn peq" href="${u}" download="${esc((d.nombre || 'documento').replace(/[\\/:*?"<>|]+/g, '-'))}${d.mime === 'application/pdf' ? '.pdf' : '.jpg'}">${window.ICO.h('download', 20)}Descargar</a><button class="btn peq" onclick="DOCS.cerrar()">${window.ICO.h('x', 20)}Cerrar</button></div>
      ${d.mime === 'application/pdf' ? `<iframe src="${u}" title="PDF"></iframe>` : `<img src="${u}" alt="">`}</div>`;
    o.dataset.url = u;
  }
  function cerrar() { const o = document.getElementById('capa-doc'); if (!o) return; if (o.dataset.url) URL.revokeObjectURL(o.dataset.url); o.className = ''; o.innerHTML = ''; }

  // ---------- Para el informe ----------
  const incluidos = (protaId) => lista(protaId).filter((d) => d.incluir).map((d) => ({ id: d.id, nombre: d.nombre, tipo: T(TIPOS.find((y) => y[0] === d.tipo)?.[1] || 'Otro'), fecha: d.fecha ? new Date(d.fecha + 'T12:00').toLocaleDateString(window.I18N ? I18N.lang() : 'es', { day: 'numeric', month: 'short', year: 'numeric' }) : '', mime: d.mime, mini: d.mini }));
  function htmlInforme(docs) {
    if (!docs || !docs.length) return '';
    return `<h4 class="mi-sec">${esc(T('Documentos que aporta la familia'))}</h4><div class="mi-docs">${docs.map((d) => `<button class="mi-doc" onclick="DOCS.ver('${d.id}')">${d.mini ? `<img src="${d.mini}" alt="">` : `<span class="doc-pdf">${window.ICO.h('file-text', 28)}<b>PDF</b></span>`}<span><b data-notr>${esc(d.nombre)}</b><small>${esc(d.tipo)}${d.fecha ? ' · <span data-notr>' + esc(d.fecha) + '</span>' : ''}</small></span></button>`).join('')}</div>`;
  }
  // archivos completos para el PDF y para compartir
  async function archivos(docs) {
    const out = [];
    for (const m of docs || []) { const d = await obtener(m.id); if (d && d.blob) out.push({ ...m, blob: d.blob, w: d.w, h: d.h }); }
    return out;
  }

  window.DOCS = {
    cargar, lista, editor, ver, cerrar, incluidos, htmlInforme, archivos, TIPOS,
    subir(protaId, input) { const fs = [...(input.files || [])]; input.value = ''; if (fs.length) anadir(protaId, fs, true); },
    pon(id, k, v) { poner(id, { [k]: k === 'nombre' ? String(v).slice(0, 80) : v }).then(() => { if (k === 'incluir') C().repintar(); }); },
    quitar(id, b) { if (b && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = T('¿Seguro?'); b.classList.add('acento'); return; } borrar(id); },
  };
  cargar();
})();
