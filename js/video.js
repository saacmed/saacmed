// SAAC Med · vídeo con IA. Primera opción: Google (Gemini API, modelo Gemini Omni Flash); segunda: ElevenLabs.
// Cada familia conecta SU cuenta: la clave se guarda solo en este dispositivo y la app llama directamente
// al servicio (sin pasar por nadie más). Cada paso de la historia se convierte en una imagen (el dibujo, con
// las fotos reales si las hay) y el servicio la anima en un clip corto. Los clips se guardan en el dispositivo.
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => C().esc(t);
  const API = 'https://api.elevenlabs.io';
  const GAPI = 'https://generativelanguage.googleapis.com/v1beta';
  const GMOD = 'gemini-omni-1.2-flash';
  const GPRECIO = { '360p': 0.023, '720p': 0.07 }; // $ por segundo (precios oficiales de Google, dic-2026)
  const CFG_K = 'saac.eleven';
  const PROVS = [['google', 'Google · recomendado'], ['eleven', 'ElevenLabs']];
  const MODELOS = [
    ['veo-3.1-fast-generate-001', 'Veo 3.1 Fast (Google) · recomendado', [4, 6, 8]],
    ['veo-3.1-generate-001', 'Veo 3.1 (Google) · más calidad, más caro', [4, 6, 8]],
    ['bytedance-seedance-v2', 'Seedance 2.0 (ByteDance) · necesita aprobación de ElevenLabs', [4, 5, 6, 8]],
  ];
  const cfg = () => {
    let c; try { c = JSON.parse(localStorage.getItem(CFG_K)) || {}; } catch (e) { c = {}; }
    if (c.key && !c.keys) { c.keys = { eleven: c.key }; c.prov = c.prov || 'eleven'; delete c.key; localStorage.setItem(CFG_K, JSON.stringify(c)); }
    c.keys = c.keys || {}; c.prov = c.prov || 'google';
    return c;
  };
  const ponCfg = (o) => localStorage.setItem(CFG_K, JSON.stringify({ ...cfg(), ...o }));
  const prov = () => cfg().prov;
  const clavePara = (p) => cfg().keys[p] || '';
  const conectado = () => !!clavePara(prov());
  const DURS_G = [4, 6, 8];
  let cuenta = null; // respuesta de /v1/user/subscription
  let error = '';

  // ---------- Almacén de clips ----------
  let db = null;
  const clips = {}; // clave `${histId}|${i}|${escena}` → { gen, estado, blob, url, err, t }
  const urls = {};
  function abrirDB() {
    return new Promise((ok, mal) => {
      if (!window.indexedDB) return mal(new Error('sin IndexedDB'));
      const r = indexedDB.open('saac-videos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('clips');
      r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
    });
  }
  async function cargar() {
    try {
      db = await abrirDB();
      await new Promise((ok) => {
        const c = db.transaction('clips', 'readonly').objectStore('clips').openCursor();
        c.onsuccess = () => { const r = c.result; if (r) { clips[r.key] = r.value; r.continue(); } else ok(); };
        c.onerror = () => ok();
      });
    } catch (e) { console.warn('SAAC Med vídeo:', e); }
    // Un vídeo de Google que se estaba haciendo cuando se cerró la app ya no llega.
    for (const [k, v] of Object.entries(clips)) if ((v.prov === 'google' || ['realista', 'enviando'].includes(v.estado)) && v.estado !== 'completed' && v.estado !== 'failed') guardarClip(k, { ...v, estado: 'failed', err: 'Se cerró la app mientras se hacía. Vuelve a intentarlo (mira en AI Studio si se cobró).' });
    vigilar();
  }
  const guardarClip = (k, v) => { clips[k] = v; if (db) db.transaction('clips', 'readwrite').objectStore('clips').put(v, k); };
  const clave = (h, i) => `${h.id}|${i}|${h.pasos[i].e}`;

  // ---------- API ----------
  async function api(ruta, op = {}) {
    const r = await fetch(API + ruta, { ...op, headers: { 'xi-api-key': clavePara('eleven'), ...(op.body && !(op.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(op.headers || {}) } });
    let j = null; try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (!r.ok) {
      const d = j && j.detail;
      const msg = typeof d === 'string' ? d : d && d.message ? d.message : Array.isArray(d) ? d.map((x) => x.msg).join('; ') : `Error ${r.status}`;
      throw new Error(r.status === 401 ? 'La clave no es válida o no tiene permiso.' : msg);
    }
    return j;
  }
  async function gapi(ruta, op = {}) {
    const r = await fetch(GAPI + ruta, { ...op, headers: { 'x-goog-api-key': clavePara('google'), ...(op.body ? { 'Content-Type': 'application/json' } : {}) } });
    let j = null; try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (!r.ok) {
      const er = (j && j.error) || {};
      const m = er.message || `Error ${r.status}`;
      if (/API_KEY_INVALID|API key not valid/i.test(m) || r.status === 401) throw new Error('La clave no es válida.');
      if (r.status === 403) throw new Error('La clave no tiene permiso para este modelo.');
      if (r.status === 429) throw new Error((/billing|free.?tier|paid|limit: 0|quota/i.test(m) ? 'Google dice que tu proyecto no tiene cuota para este modelo: casi siempre es que falta activar la facturación.' : 'Google dice que hay demasiadas peticiones o que falta activar la facturación. Inténtalo en un rato o revisa tu proyecto en AI Studio.') + ' (Google: ' + m.slice(0, 180) + ')');
      if (/billing|paid tier|free tier/i.test(m)) throw new Error('Este modelo solo funciona con la facturación activada (nivel de pago) en Google AI Studio.');
      throw new Error(m);
    }
    return j;
  }
  async function probar() {
    error = ''; cuenta = null;
    try {
      if (prov() === 'google') { const m = await gapi('/models/' + GMOD); cuenta = { google: true, nombre: m.displayName || GMOD }; }
      else cuenta = await api('/v1/user/subscription');
    } catch (e) { error = e.message; }
    C().repintar();
  }

  // ---------- Imagen de partida: la escena del paso, a PNG 1280x720 ----------
  function escenaPNG(h, i, sinFotos) {
    return new Promise((ok, mal) => {
      const ctx = C().contexto(h);
      // Imagen fija del comienzo del paso: cada elemento animado se queda en su primer valor.
      let svgTxt; window.AV_MODO_VIDEO = true; window.AV_SIN_FOTO = !!sinFotos; try { svgTxt = ESC.svg(h.pasos[i].e, ctx); } finally { window.AV_MODO_VIDEO = false; window.AV_SIN_FOTO = false; }
      const doc = new DOMParser().parseFromString(svgTxt, 'image/svg+xml');
      doc.querySelectorAll('text').forEach((t) => t.remove());
      doc.querySelectorAll('animate').forEach((a) => { const v = (a.getAttribute('values') || '').split(';')[0]; if (v && a.parentNode) a.parentNode.setAttribute(a.getAttribute('attributeName'), v); a.remove(); });
      doc.querySelectorAll('animateTransform').forEach((a) => a.remove());
      doc.querySelectorAll('g.a-flota').forEach((g) => { if (!g.querySelector('path, circle, use, svg') && g.querySelector('rect')) g.remove(); });
      const raiz = doc.documentElement; raiz.setAttribute('width', '1280'); raiz.setAttribute('height', '800');
      const s = new XMLSerializer().serializeToString(raiz);
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720;
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 720);
        g.drawImage(img, 0, -40, 1280, 800);
        ok(cv.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => mal(new Error('No se pudo preparar la imagen del paso.'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  function textoPaso(h, i) {
    const p = h.pasos[i];
    return (p.txt || ESC.E[p.e].txt(C().contexto(h))).replace(/\s+/g, ' ').trim();
  }
  const PROMPT = (t) => `Photorealistic live-action video, like real camera footage: real people, real places, natural light. Never cartoon, illustration or animation style. Made to prepare a child with autism for a medical visit. Keep exactly the same people, faces, clothes and setting as the image. What happens (in Spanish): «${t}». Small, soft and natural movements; friendly, relaxed expressions; steady camera; no sudden changes, no new people, no text on screen, nothing scary.`;

  // ---------- Paso previo: la escena dibujada → foto realista (Google, modelo de imagen) ----------
  // Así el vídeo nunca sale en dibujos: quien tiene foto sale con su cara; quien no, como una persona realista parecida al personaje.
  const GIMG = ['gemini-3.1-flash-image', 'gemini-nano-banana-2.1', 'gemini-nano-banana-3', 'gemini-2.5-flash-image', 'gemini-3-pro-image-preview']; // Nano Banana (ai.google.dev, dic-2026); se usa el primero disponible
  const GIMG_PRECIO = 0.05; // $ aprox. por imagen (modelo «flash image»); orientativo
  let gimg = null;
  async function modeloImagen() {
    if (gimg) return gimg;
    for (const m of GIMG) { try { await gapi('/models/' + m); gimg = m; return m; } catch (e) { if (/no es válida/.test(e.message)) throw e; } }
    throw new Error('Tu clave de Google no tiene acceso a ningún modelo de imagen (necesario para que el vídeo salga realista).');
  }
  const EDAD = { pequeno: 'a small child of about 3-5', nino: 'a child of about 6-11', adolescente: 'a teenager', adulto: 'an adult', mayor: 'an older adult' };
  const PIELT = ['very fair', 'fair', 'light', 'light-medium', 'medium', 'tan', 'brown', 'dark brown'];
  const PAPELT = { prota: 'the main child of the story', acomp: 'the person who goes with them', med: 'the doctor', enf: 'the nurse' };
  function personasPaso(h) {
    const ctx = C().contexto(h);
    const ps = [ctx.prota, ...ctx.acomps, ctx.med, ctx.enf].filter(Boolean);
    return ps.filter((p, n) => ps.findIndex((q) => q.id === p.id) === n);
  }
  function describe(p) {
    const sexo = p.sexo === 'nina' ? (['adulto', 'mayor'].includes(p.edad) ? 'woman' : 'girl') : p.sexo === 'nino' ? (['adulto', 'mayor'].includes(p.edad) ? 'man' : 'boy') : 'person';
    return `${PAPELT[p.papel] || 'a person'} (${EDAD[p.edad] || 'a person'}, ${sexo}, ${PIELT[p.piel] || 'light'} skin, same hair style and hair colour as in the drawing)`;
  }
  async function escenaRealista(h, i) {
    const m = await modeloImagen();
    const dibujo = (await escenaPNG(h, i, true)).split(',')[1];
    const partes = [{ inline_data: { mime_type: 'image/jpeg', data: dibujo } }];
    const lineas = []; let n = 1;
    for (const p of personasPaso(h)) {
      const f = p.fotoVideo || p.foto;
      if (f) { n++; partes.push({ inline_data: { mime_type: 'image/jpeg', data: f.split(',')[1] } }); lineas.push(`- ${describe(p)}: use the REAL face from image ${n} (same identity, natural photo, not a cartoon).`); }
      else lineas.push(`- ${describe(p)}: there is no photo; turn the drawn character into a believable real person who matches the drawing (age, skin tone, hair, clothes). No cartoon features.`);
    }
    partes.push({ text: `Image 1 is an illustration of one scene of a social story for a child with autism. Recreate EXACTLY this scene as a photorealistic photograph: real people, real place, natural light, realistic skin and fabrics, like a still from a calm documentary. Keep the same composition, framing, poses, actions, objects, clothes and colours. Only the people that appear in image 1; do not add anyone. People who may appear:\n${lineas.join('\n')}\nFriendly, relaxed expressions. No text, no captions, no drawing or cartoon style. What happens (in Spanish): «${textoPaso(h, i)}».` });
    const r = await gapi(`/models/${m}:generateContent`, { method: 'POST', body: JSON.stringify({ contents: [{ role: 'user', parts: partes }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: '16:9' } } }) });
    const img = (((r.candidates || [])[0] || {}).content || {}).parts?.find((x) => ((x.inlineData || x.inline_data) && /^image\//.test((x.inlineData || x.inline_data).mimeType || (x.inlineData || x.inline_data).mime_type || 'image/')));
    const d = img && (img.inlineData || img.inline_data);
    if (!d) throw new Error((r.promptFeedback && r.promptFeedback.blockReason) ? 'Google no ha querido hacer la imagen realista (filtro de contenido; en Europa no permite imágenes con menores).' : 'Google no ha devuelto la imagen realista.');
    return { b64: d.data, mime: d.mimeType || d.mime_type || 'image/png' };
  }


  // Google: una sola llamada que devuelve el vídeo hecho (tarda uno o dos minutos).
  async function generarGoogle(h, idxs) {
    const c = cfg(); const dur = DURS_G.includes(+c.dur) ? +c.dur : DURS_G[0]; const res = c.res === '360p' ? '360p' : '720p';
    for (const i of idxs) {
      const k = clave(h, i);
      guardarClip(k, { prov: 'google', estado: 'generating', dur, t: Date.now() }); C().repintar();
      try {
        guardarClip(k, { prov: 'google', estado: 'realista', dur, t: Date.now() }); C().repintar();
        const real = await escenaRealista(h, i);
        guardarClip(k, { prov: 'google', estado: 'generating', dur, t: Date.now() }); C().repintar();
        const cuerpo = {
          model: GMOD,
          input: [{ type: 'image', data: real.b64, mime_type: real.mime }, { type: 'text', text: PROMPT(textoPaso(h, i)) + ' Silent: no speech, no music.' }],
          generation_config: { video_config: { task: 'image_to_video' } },
          response_format: { type: 'video', aspect_ratio: '16:9', resolution: res, duration: dur + 's' },
        };
        const r = await gapi('/interactions', { method: 'POST', body: JSON.stringify(cuerpo) });
        const vid = (r.steps || []).filter((st) => st.type === 'model_output').flatMap((st) => st.content || []).find((x) => x.type === 'video' && x.data);
        if (!vid) throw new Error(r.status && r.status !== 'completed' ? `Google no ha hecho el vídeo (${r.status}). Si la escena tiene un niño, en Europa Google no lo permite.` : 'Google no ha devuelto vídeo (posible filtro de contenido). En Europa no anima imágenes con menores.');
        const bin = atob(vid.data); const u8 = new Uint8Array(bin.length); for (let n = 0; n < bin.length; n++) u8[n] = bin.charCodeAt(n);
        guardarClip(k, { prov: 'google', gen: r.id, estado: 'completed', mime: vid.mime_type || 'video/mp4', blob: new Blob([u8], { type: vid.mime_type || 'video/mp4' }), dur, t: Date.now() });
      } catch (e) {
        const m = /minor|child|safety|blocked/i.test(e.message) ? 'Google no ha querido animar esta imagen (filtro de contenido; en Europa no permite imágenes con menores).' : e.message;
        guardarClip(k, { prov: 'google', estado: 'failed', err: m, t: Date.now() });
      }
      C().repintar();
    }
  }

  async function generar(h, idxs) {
    if (prov() === 'google') return generarGoogle(h, idxs);
    const c = cfg();
    const mod = MODELOS.find((m) => m[0] === c.modelo) || MODELOS[0];
    const dur = mod[2].includes(+c.dur) ? +c.dur : mod[2][0];
    for (const i of idxs) {
      const k = clave(h, i);
      guardarClip(k, { estado: 'enviando', t: Date.now() }); C().repintar();
      try {
        let b64, mime = 'image/jpeg';
        if (clavePara('google')) { guardarClip(k, { estado: 'realista', t: Date.now() }); C().repintar(); const real = await escenaRealista(h, i); b64 = real.b64; mime = real.mime; }
        else b64 = (await escenaPNG(h, i)).split(',')[1];
        const cuerpo = { model_id: mod[0], prompt: PROMPT(textoPaso(h, i)), duration_secs: dur, resolution: '720p', aspect_ratio: '16:9', generate_audio: false, start_frame: { type: 'inline_base64', content_base64: b64, mime_type: mime } };
        if (mod[0].startsWith('veo')) cuerpo.negative_prompt = 'cartoon, illustration, drawing, animation style, text, captions, subtitles, blood, crying, screaming, scary, fast motion, distorted faces, extra people';
        const r = await api('/v1/flows/video', { method: 'POST', body: JSON.stringify(cuerpo) });
        guardarClip(k, { prov: 'eleven', gen: r.id, estado: 'pending', modelo: mod[0], dur, t: Date.now() });
      } catch (e) { guardarClip(k, { estado: 'failed', err: e.message, t: Date.now() }); }
      C().repintar();
    }
    vigilar();
  }

  // Consulta los clips pendientes cada 10 s mientras la app esté abierta.
  let reloj = null;
  function vigilar() {
    clearTimeout(reloj);
    const pend = Object.entries(clips).filter(([, v]) => v.prov !== 'google' && v.gen && (v.estado === 'pending' || v.estado === 'generating'));
    if (!pend.length || !clavePara('eleven')) return;
    reloj = setTimeout(async () => {
      let cambio = false;
      for (const [k, v] of pend) {
        try {
          const r = await api('/v1/flows/video/' + v.gen);
          if (r.status !== v.estado) {
            cambio = true;
            if (r.status === 'completed') {
              const n = { ...v, estado: 'completed', mime: r.content_mime_type };
              try { const b = await fetch(r.content_url); if (b.ok) n.blob = await b.blob(); } catch (e) { /* se pedirá el enlace al verlo */ }
              guardarClip(k, n);
            } else if (r.status === 'failed') {
              guardarClip(k, { ...v, estado: 'failed', err: motivo(r) });
            } else guardarClip(k, { ...v, estado: r.status });
          }
        } catch (e) { /* sin red: se reintenta */ }
      }
      if (cambio && /^#(video|mis)/.test(location.hash)) C().repintar();
      vigilar();
    }, 10000);
  }
  const motivo = (r) => ({ moderated: 'El proveedor no ha querido animar esta imagen (filtro de contenido). Prueba sin la foto de la cara o con otra escena.', timeout: 'Ha tardado demasiado. Inténtalo otra vez.', invalid_parameters: 'Parámetros no válidos para este modelo.', charging_failed: 'No hay créditos suficientes o el plan no permite vídeo por API (hace falta Pro o superior).' })[r.failure_reason] || r.error_message || 'Ha fallado (no se cobra).';

  async function urlClip(v) {
    if (v.blob) { if (!urls[v.gen]) urls[v.gen] = URL.createObjectURL(v.blob); return urls[v.gen]; }
    if (v.prov === 'google' || !v.gen || !clavePara('eleven')) return null;
    try { const r = await api('/v1/flows/video/' + v.gen); return r.content_url || null; } catch (e) { return null; }
  }
  // Lo llama el reproductor: si el paso tiene clip, el dibujo se cambia por el vídeo.
  async function enEscena(h, i, el) {
    if (!h || !h.id || !el || cfg().usar === false) return;
    const v = clips[clave(h, i)];
    if (!v || v.estado !== 'completed') return;
    const u = await urlClip(v);
    if (!u || !el.isConnected) return;
    el.innerHTML = `<video class="clip" src="${u}" autoplay muted loop playsinline></video>`;
  }
  const tieneVideo = (h) => h.id && h.pasos.some((p, i) => (clips[clave(h, i)] || {}).estado === 'completed');

  // ---------- Fotos que hacen falta para esta historia ----------
  function fotosHistoria(h) {
    const ctx = C().contexto(h);
    const caras = [ctx.prota, ...ctx.acomps].filter(Boolean).map((p) => ({ tipo: 'cara', id: p.id, t: `La cara de ${p.nombre || 'esta persona'}`, d: 'De frente, con buena luz', ok: !!(p.fotoVideo || p.foto), fv: !!p.fotoVideo, fa: !!p.foto }));
    const nombres = {};
    for (const g of FOTOS.sitios({ ...C().st, hospId: ctx.hosp.id })) for (const [k, , t, d] of g.items) nombres[k] = [t, d];
    const sitios = [];
    for (const p of h.pasos) {
      const e = ESC.E[p.e]; const k = e && e.foto && e.foto(ctx);
      if (k && !sitios.some((s) => s.k === k)) sitios.push({ tipo: 'sitio', k, t: (nombres[k] || [e.t])[0], d: (nombres[k] || ['', ''])[1], ok: !!FOTOS.get(k) });
    }
    return [...caras, ...sitios];
  }

  // Mensaje de error con los enlaces para arreglarlo.
  const LINKS = {
    fact: ['https://aistudio.google.com/usage', 'Ver uso y límites en AI Studio'],
    claves: ['https://aistudio.google.com/apikey', 'Tus claves y su facturación en AI Studio'],
    ayuda: ['https://ai.google.dev/gemini-api/docs/billing', 'Cómo activar la facturación (Google)'],
    eleven: ['https://elevenlabs.io/app/subscription', 'Tu plan y créditos en ElevenLabs'],
  };
  function errHTML(m) {
    const t = String(m || ''); const ls = [];
    if (/facturaci|demasiadas peticiones|cuota|nivel de pago/i.test(t)) ls.push(LINKS.claves, LINKS.fact, LINKS.ayuda);
    else if (/clave no es válida|no tiene permiso/i.test(t)) ls.push(prov() === 'eleven' ? LINKS.eleven : LINKS.claves);
    else if (/créditos|plan no permite/i.test(t)) ls.push(LINKS.eleven);
    return esc(t) + (ls.length ? `<span class="err-enlaces">${ls.map(([u, x]) => `<a href="${u}" target="_blank" rel="noopener">${ICO.h('external-link', 16)}${x}</a>`).join('')}</span>` : '');
  }

  // ---------- Vistas ----------
  function vistaConexion() {
    const c = cfg(), pv = c.prov;
    let h = `<h1>Vídeo con IA</h1><p class="sub">Convierte cada paso de una historia en un vídeo corto, con vuestras fotos. Usa <b>vuestra propia cuenta</b>: SAAC Med sigue siendo gratis y cada familia paga lo que genere.</p>`;
    h += `<div class="grupo"><h3>Servicio</h3><div class="opc">${PROVS.map(([id, t]) => `<button class="${pv === id ? 'sel' : ''}" onclick="VIDEO.pon('prov','${id}')">${esc(t)}${clavePara(id) ? ' ✓' : ''}</button>`).join('')}</div></div>`;
    if (pv === 'google') {
      h += `<section class="q-bloque"><span class="q-ico">${ICO.h('circle-alert', 28)}</span><div><h2>Antes de conectar</h2>
        <p>• Usa el modelo de vídeo de Google (Gemini Omni Flash) con una clave de Google AI Studio. No hay cuota mensual: se paga por segundo de vídeo, unos <b>0,07 $ por segundo</b> en 720p o 0,023 $ en 360p (un paso de 4 s: unos 0,28 $ o 0,09 $).</p>
        <p>• Hace falta tener <b>la facturación activada</b> en el proyecto de la clave: el vídeo no está en el nivel gratuito.</p>
        <p>• <b>Importante en Europa</b>: Google no permite animar imágenes con menores en la UE, Suiza y Reino Unido. Si en la escena sale un niño (aunque sea dibujado), puede rechazarla. Si pasa, prueba con ElevenLabs.</p>
        <p>• <b>El vídeo sale siempre realista</b>, nunca en dibujos: primero cada paso se convierte en una foto realista (con su cara si hay foto; si no, una persona real parecida al personaje) y después se anima. La foto realista cuesta unos 0,05 $ por paso (orientativo).</p>
        <p>• Para hacer el vídeo, la imagen de cada paso y las fotos de las caras que hayáis puesto se envían a Google. Nada más sale del dispositivo.</p></div></section>`;
      if (!conectado()) {
        h += `<div class="grupo"><h3>Tu clave de Google</h3><ol class="guia">
            <li>Entra en <a href="https://aistudio.google.com" target="_blank" rel="noopener">Google AI Studio</a> con tu cuenta de Google.</li>
            <li>Ve a <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">«Get API key»</a> y crea una clave (por ejemplo, en un proyecto nuevo llamado «SAAC Med»).</li>
            <li>En ese proyecto, activa la facturación (cuenta de pago). Consejo: pon un presupuesto con aviso en Google Cloud para no llevarte sorpresas.</li>
            <li>Copia la clave y pégala aquí. Se guarda solo en este dispositivo: ni SAAC Med ni nadie más la ve. Puedes quitarla aquí o borrarla en AI Studio cuando quieras.</li>
          </ol>`;
      }
    } else {
      h += `<section class="q-bloque"><span class="q-ico">${ICO.h('circle-alert', 28)}</span><div><h2>Antes de conectar</h2>
        <p>• Hace falta un plan <b>Pro o superior</b> de ElevenLabs: los planes más baratos no permiten vídeo por API.</p>
        <p>• Cada clip gasta créditos. El coste depende del modelo y de los segundos; lo ves en tu cuenta de elevenlabs.io.</p>
        <p>• Para que el vídeo salga realista (no en dibujos), conviene añadir también una clave de Google: con ella cada paso se convierte antes en una foto realista. Sin ella, se le pide al modelo que lo haga realista, pero puede quedar con aire de dibujo.</p>
        <p>• Para hacer el vídeo, la imagen de cada paso (con las fotos y caras que hayáis puesto) se envía a ElevenLabs y al proveedor del modelo (Google o ByteDance). Nada más sale del dispositivo.</p>
        <p>• Consejo: crea en ElevenLabs una clave solo para esto, con permiso de imagen y vídeo y, si tu cuenta lo permite, con un límite de créditos.</p></div></section>`;
      if (!conectado()) {
        h += `<div class="grupo"><h3>Tu clave de ElevenLabs</h3><ol class="guia">
            <li>Crea tu cuenta en <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a> (o entra en la tuya) y elige un plan Pro o superior en <a href="https://elevenlabs.io/pricing" target="_blank" rel="noopener">Precios</a>.</li>
            <li>Ve a <a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener">Ajustes › API Keys</a> y pulsa «Crear clave». Ponle un nombre (por ejemplo «SAAC Med»), dale permiso de imagen y vídeo y, si te deja, un límite de créditos.</li>
            <li>Copia la clave y pégala aquí. Se guarda solo en este dispositivo: ni SAAC Med ni nadie más la ve. En otro dispositivo, se pega otra vez.</li>
            <li>Puedes quitarla aquí cuando quieras, o borrarla en ElevenLabs y deja de funcionar al momento.</li>
          </ol>`;
      }
    }
    if (!conectado()) {
      h += `<div class="fila"><input id="el-key" type="password" autocomplete="off" spellcheck="false" placeholder="${pv === 'google' ? 'AIza…' : 'sk_…'}" style="flex:1;min-width:220px"><button class="btn pri" onclick="VIDEO.conectar()">${ICO.h('check', 20)}Conectar</button></div>${error ? `<p class="aviso-err">${esc(error)}</p>` : ''}</div>`;
      return h;
    }
    const estado = !cuenta ? (error ? `<p class="aviso-err">${errHTML(error)}</p>` : '<p class="sub">Comprobando…</p>')
      : cuenta.google ? `<p>Clave válida · modelo <b>${esc(cuenta.nombre)}</b> disponible. Si la facturación no está activada, Google lo dirá al hacer el primer vídeo.</p>`
      : `<p>Plan: <b>${esc(cuenta.tier)}</b> (${esc(cuenta.status)}) · créditos usados este periodo: <b>${(cuenta.character_count || 0).toLocaleString('es')}</b> de ${(cuenta.character_limit || 0).toLocaleString('es')}</p>${/free|starter|creator/i.test(cuenta.tier) ? `<p class="aviso-err">Con el plan ${esc(cuenta.tier)} ElevenLabs no permite generar vídeo por API (hace falta Pro o superior).</p>` : ''}`;
    h += `<div class="grupo"><h3>Cuenta conectada</h3>${estado}
      <div class="fila"><button class="btn" onclick="VIDEO.probar()">${ICO.h('refresh-cw', 20)}Comprobar</button><button class="btn" onclick="VIDEO.desconectar()">${ICO.h('x', 20)}Quitar la clave</button></div></div>`;
    if (pv === 'google') {
      const dur = DURS_G.includes(+c.dur) ? +c.dur : DURS_G[0], res = c.res === '360p' ? '360p' : '720p';
      h += `<div class="grupo"><h3>Calidad</h3><div class="opc">${['720p', '360p'].map((r) => `<button class="${res === r ? 'sel' : ''}" onclick="VIDEO.pon('res','${r}')">${r === '720p' ? '720p · buena (0,07 $/s)' : '360p · para probar (0,023 $/s)'}</button>`).join('')}</div></div>
        <div class="grupo"><h3>Segundos por paso</h3><div class="opc">${DURS_G.map((d) => `<button class="${dur === d ? 'sel' : ''}" onclick="VIDEO.pon('dur',${d})">${d} s</button>`).join('')}</div><p class="sub">Menos segundos, menos coste.</p></div>`;
    } else {
      const mod = MODELOS.find((m) => m[0] === c.modelo) || MODELOS[0];
      h += `<div class="grupo"><h3>Modelo</h3><div class="opc">${MODELOS.map((m) => `<button class="${m === mod ? 'sel' : ''}" onclick="VIDEO.pon('modelo','${m[0]}')">${esc(m[1])}</button>`).join('')}</div></div>
        <div class="grupo"><h3>Segundos por paso</h3><div class="opc">${mod[2].map((d) => `<button class="${(+c.dur || mod[2][0]) === d ? 'sel' : ''}" onclick="VIDEO.pon('dur',${d})">${d} s</button>`).join('')}</div><p class="sub">Menos segundos, menos créditos.</p></div>`;
    }
    h += `<div class="grupo"><h3>En el reproductor</h3><div class="opc"><button class="${c.usar !== false ? 'sel' : ''}" onclick="VIDEO.pon('usar',true)">Ver los vídeos cuando existan</button><button class="${c.usar === false ? 'sel' : ''}" onclick="VIDEO.pon('usar',false)">Ver siempre los dibujos</button></div></div>
      <p class="sub">Para hacer un vídeo: <a href="#mis">Mis historias</a> › «Vídeo» en la historia que quieras.</p>`;
    // Lo siguiente, con la cuenta ya conectada: elegir la historia.
    if (conectado()) {
      const hs = (C().st.historias || []);
      const sig = `<section class="q-bloque sig-video"><span class="q-ico">${ICO.h('clapperboard', 28)}</span><div><h2>Ya está conectada. ¿Y ahora?</h2>
        <ol class="guia"><li>Elige abajo la historia que quieras convertir en vídeo (tiene que estar guardada).</li><li>Si queréis que salgáis vosotros, pon fotos de las caras, del coche y del hospital (opcional).</li><li>Marca los pasos, pulsa «Hacer el vídeo»: antes de gastar nada te dice lo que cuesta y te pide que confirmes.</li><li>Cada clip tarda uno o dos minutos. Cuando esté, al ver la historia sale el vídeo en lugar del dibujo.</li></ol>
        ${hs.length ? `<div class="opc">${hs.map((x) => `<button onclick="location.hash='#video/${x.id}'">${ICO.h('clapperboard', 18)} ${esc(x.titulo)}</button>`).join('')}</div>`
        : `<p><b>Aún no hay ninguna historia guardada.</b> Crea una y guárdala; después vuelve aquí.</p><button class="btn pri" onclick="location.hash='#crear'">${ICO.h('plus', 20)}Crear una historia</button>`}</div></section>`;
      const corte = h.indexOf('</p>') + 4; h = h.slice(0, corte) + sig + h.slice(corte);
    }
    return h;
  }

  // Cara para el vídeo: foto propia solo para el vídeo (no toca el avatar) o, si no hay, la del avatar.
  function caraVideo(f) {
    const p = C().persona(f.id) || {};
    const mini = (src) => `<img class="cara-mini" src="${src}" alt="">`;
    const subir = (t) => `<label class="btn peq ${f.fv ? '' : 'pri'}">${ICO.h('camera', 18)}${t}<input type="file" accept="image/*" hidden onchange="FOTOS.subirCara('${f.id}', this, 'video')"></label>`;
    if (f.fv) return `${mini(p.fotoVideo)}<small class="listo">Foto solo para el vídeo · el avatar no cambia</small><div class="fila">${subir('Cambiar')}<button class="btn peq" onclick="FOTOS.quitarCara('${f.id}','video')">${ICO.h('x', 18)}Quitar</button></div>`;
    if (f.fa) return `${mini(p.foto)}<small class="listo">Usa la foto de su avatar</small><div class="fila">${subir('Usar otra solo para el vídeo')}</div>`;
    return `<small>Sin foto: en el vídeo sale una persona realista parecida al personaje (no su cara).</small><div class="fila">${subir('Poner foto para el vídeo')}</div><small>No cambia su avatar.</small>`;
  }

  function vistaHistoria(id) {
    const h = C().st.historias.find((x) => x.id === id);
    if (!h) return `<h1>Vídeo</h1><p class="sub">No encuentro esa historia. Guárdala primero en <a href="#mis">Mis historias</a>.</p>`;
    const ctx = C().contexto(h);
    let s = `<div class="fila" style="justify-content:space-between"><h1>Vídeo · ${esc(h.titulo)}</h1><div class="fila"><button class="btn" onclick="location.hash='#mis'">${ICO.h('arrow-left', 20)}Volver</button>${tieneVideo(h) ? `<button class="btn pri" onclick="ANT.ver('${h.id}')">${ICO.h('play', 20)}Ver con vídeo</button>` : ''}</div></div>`;
    if (!conectado()) return s + `<div class="vacio"><div><b>Falta conectar tu cuenta de vídeo (Google o ElevenLabs)</b><p class="sub">Cada familia usa su propia cuenta.</p><button class="btn pri" onclick="location.hash='#eleven'">Conectar</button></div></div>`;
    const fs = fotosHistoria(h), faltan = fs.filter((f) => !f.ok).length;
    s += `<h2>1 · Fotos para que salga vuestro mundo</h2><p class="sub">${faltan ? `Faltan ${faltan}. Son opcionales: el vídeo sale siempre realista; sin foto, se crea una persona o un sitio real parecido al dibujo.` : 'Están todas.'}</p><div class="rejilla fotos-nec">${fs.map((f) => `<div class="tarjeta foto-nec ${f.ok ? 'ok' : ''}"><span class="q-ico">${ICO.h(f.ok ? 'check' : f.tipo === 'cara' ? 'user-round' : 'camera', 24)}</span><b>${esc(f.t)}</b><small>${esc(f.d)}</small>${f.tipo === 'cara' ? caraVideo(f) : f.ok ? '<small class="listo">Puesta</small>' : `<label class="btn peq pri">${ICO.h('camera', 18)}Poner foto<input type="file" accept="image/*" hidden onchange="FOTOS.subirSitio('${f.k}', this)"></label>`}</div>`).join('')}</div>`;
    s += `<h2>2 · Pasos</h2><div class="pasos-video">${h.pasos.map((p, i) => {
      const v = clips[clave(h, i)] || {};
      const est = { completed: ['ok', 'Vídeo listo'], pending: ['esp', 'En cola…'], generating: ['esp', 'Haciéndose…'], enviando: ['esp', 'Enviando…'], realista: ['esp', 'Haciendo la imagen realista…'], failed: ['mal', 'Falló'] }[v.estado] || ['', 'Sin vídeo'];
      return `<label class="pv"><input type="checkbox" class="pv-sel" data-i="${i}" ${v.estado === 'completed' || est[0] === 'esp' ? '' : 'checked'}><div class="mini">${ESC.svg(p.e, ctx)}</div><div><b>${i + 1}. ${esc(ESC.E[p.e].t)}</b><span class="est ${est[0]}">${est[1]}</span>${v.err ? `<small class="aviso-err">${errHTML(v.err)}</small>` : ''}</div></label>`;
    }).join('')}</div>`;
    s += `<div class="fila" style="margin-top:14px"><button class="btn pri" onclick="VIDEO.preparar('${h.id}')">${ICO.h('clapperboard', 20)}Hacer el vídeo de los pasos marcados</button></div><div id="pv-conf"></div>`;
    return s;
  }

  function preparar(id) {
    const h = C().st.historias.find((x) => x.id === id);
    const idxs = [...document.querySelectorAll('.pv-sel:checked')].map((x) => +x.dataset.i);
    const c = cfg(), g = c.prov === 'google';
    const mod = MODELOS.find((m) => m[0] === c.modelo) || MODELOS[0];
    const durs = g ? DURS_G : mod[2]; const dur = durs.includes(+c.dur) ? +c.dur : durs[0];
    const res = c.res === '360p' ? '360p' : '720p';
    const el = document.getElementById('pv-conf');
    if (!idxs.length) { el.innerHTML = '<p class="aviso-err">Marca al menos un paso.</p>'; return; }
    const conFotos = fotosHistoria(h).some((f) => f.ok);
    const seg = idxs.length * dur;
    const dol = (x) => x.toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const realista = `Antes de animar, cada paso se convierte en una <b>foto realista</b> (personas reales: con su cara si hay foto, o una persona parecida al personaje si no la hay).`;
    const coste = g ? `${realista} Se cobra en <b>tu</b> cuenta de Google: ${idxs.length} imagen${idxs.length > 1 ? 'es' : ''} realista${idxs.length > 1 ? 's' : ''} (unos ${dol(idxs.length * GIMG_PRECIO)} $) y ${seg} segundos de vídeo en ${res} (unos ${dol(seg * GPRECIO[res])} $): en total, unos <b>${dol(idxs.length * GIMG_PRECIO + seg * GPRECIO[res])} $</b>. Cada clip tarda uno o dos minutos; no cierres la app mientras se hace.`
      : clavePara('google') ? `${realista} La foto realista se hace con tu clave de Google (unos ${dol(idxs.length * GIMG_PRECIO)} $) y el vídeo gasta créditos de <b>tu</b> cuenta de ElevenLabs (unos ${seg} segundos). Si un clip falla, no se cobra el vídeo.`
      : `Gasta créditos de <b>tu</b> cuenta de ElevenLabs (unos ${seg} segundos de vídeo). <b>Ojo:</b> sin clave de Google no se puede hacer antes la foto realista; se le pide al modelo que lo haga realista, pero puede quedar con aire de dibujo. Para asegurarlo, añade también una clave de Google.`;
    el.innerHTML = `<div class="confirmar"><h3>¿Hacemos ${idxs.length} clip${idxs.length > 1 ? 's' : ''} de ${dur} s con ${g ? 'Google (Gemini Omni Flash)' : esc(mod[1].split(' ·')[0])}?</h3>
      <p>${coste}</p>
      <label class="fila"><input type="checkbox" id="pv-ok"> Entiendo que la imagen de cada paso${conFotos ? ', con nuestras fotos y caras,' : ''} se envía a ${g ? 'Google' : 'ElevenLabs y al proveedor del modelo'} para hacer el vídeo.</label>
      <div class="fila"><button class="btn" onclick="document.getElementById('pv-conf').innerHTML=''">Cancelar</button><button class="btn pri" onclick="VIDEO.lanzar('${h.id}','${idxs.join(',')}')">Sí, hacerlo</button></div></div>`;
  }
  function lanzar(id, lista) {
    if (!document.getElementById('pv-ok').checked) { document.getElementById('pv-ok').parentElement.classList.add('aviso-err'); return; }
    const h = C().st.historias.find((x) => x.id === id);
    generar(h, lista.split(',').map(Number));
  }

  C().V.eleven = vistaConexion;
  C().V.video = vistaHistoria;
  window.VIDEO = {
    cargar, enEscena, tieneVideo, conectado, probar, preparar, lanzar, png: escenaPNG,
    errHTML,
    estadoHistoria: (h) => { const e = h.pasos.map((p, i) => (clips[clave(h, i)] || {}).estado); return { listos: e.filter((x) => x === 'completed').length, haciendo: e.filter((x) => x && x !== 'completed' && x !== 'failed').length }; },
    async conectar() {
      const k = (document.getElementById('el-key').value || '').trim(); if (!k) return;
      const p = prov(); ponCfg({ keys: { ...cfg().keys, [p]: k } }); await probar();
      if (!cuenta) { const ks = { ...cfg().keys }; delete ks[p]; ponCfg({ keys: ks }); C().repintar(); } else vigilar();
    },
    desconectar() { const ks = { ...cfg().keys }; delete ks[prov()]; ponCfg({ keys: ks }); cuenta = null; error = ''; C().repintar(); },
    pon(k, v) { ponCfg({ [k]: v }); if (k === 'prov') { cuenta = null; error = ''; if (conectado()) probar(); } C().repintar(); },
  };
  cargar();
  if (conectado()) probar();
})();
