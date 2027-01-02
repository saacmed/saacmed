// SAAC Med · modo completo (opcional): la cuenta guarda en el servidor de SAAC Med (Supabase, UE) los personajes, las historias,
// la ficha y los informes, para recuperarlos en otro dispositivo; vincula familias y profesionales; y crea códigos QR con los datos
// que la persona elige compartir. En modo privado (el de siempre) este archivo no envía nada.
(() => {
  const URL_SB = 'https://cythorbvvarqjnpzswfl.supabase.co';
  const ANON = 'sb_publishable_nuc7Whi9XuD0zPBRAdFy-w__76RJ2ZK'; // clave pública (publishable), la misma del registro
  const KS = 'saac.sesion', KM = 'saac.modo', KN = 'saac.nube', KB = 'saac.bienvenida';
  const CLAVES = ['anticipa.v1'];
  const POLITICA = '2 · 02-01-2027';
  const C = () => window.ANTCORE;
  const T = (s) => (typeof window.T === 'function' ? window.T(s) : s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const $ = (s) => document.querySelector(s);
  const lee = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const nativoPon = Storage.prototype.setItem;
  const pon = (k, v) => nativoPon.call(localStorage, k, typeof v === 'string' ? v : JSON.stringify(v));
  const modo = () => (localStorage.getItem(KM) === 'completo' ? 'completo' : 'privado');
  const vista = () => (location.hash.slice(1) || 'inicio').split('/')[0];
  const fecha = (x) => { try { return new Date(x).toLocaleString((window.I18N && I18N.lang()) || 'es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const azar = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => abc[b % abc.length]).join('');
  const LECT = { policia: 'Policía y Guardia Civil', bomberos: 'Bomberos', proteccion_civil: 'Protección Civil y emergencias', sanitarios: 'Sanitarios', discapacidad: 'Centros y entidades para personas con discapacidad', educacion: 'Centros educativos', social: 'Servicios sociales y atención psicosocial' };
  const TIPOS = { tutores: 'Familia, tutor o la propia persona', educadores: 'Educación', sanitarios: 'Sanidad', seguridad: 'Fuerzas y cuerpos de seguridad', psicosocial: 'Atención psicosocial' };

  // ---------- Sesión ----------
  let ses = lee(KS);
  const correoReg = () => ((lee('saac.registro') || {}).correo || '').trim();
  function guardaSes(j) {
    ses = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, id: (j.user && j.user.id) || (ses && ses.id), correo: (j.user && j.user.email) || (ses && ses.correo) || correoReg() };
    pon(KS, ses);
  }
  async function auth(ruta, cuerpo) {
    const r = await fetch(URL_SB + '/auth/v1/' + ruta, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('Error ' + r.status));
    return j;
  }
  let refrescando = null;
  async function token() {
    if (!ses || !ses.rt) throw new Error('sin_sesion');
    if (ses.exp - Date.now() > 60000) return ses.at;
    if (!refrescando) refrescando = auth('token?grant_type=refresh_token', { refresh_token: ses.rt }).then(guardaSes)
      .catch((e) => { if (/invalid|not found|revoked|expired/i.test(e.message)) { ses = null; localStorage.removeItem(KS); throw new Error('sin_sesion'); } throw e; }).finally(() => { refrescando = null; });
    await refrescando; return ses.at;
  }
  async function api(ruta, o = {}) {
    const at = await token();
    const r = await fetch(URL_SB + '/rest/v1/' + ruta, { method: o.method || 'GET', keepalive: !!o.keepalive,
      headers: Object.assign({ apikey: ANON, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, o.prefer ? { Prefer: o.prefer } : {}), body: o.body !== undefined ? JSON.stringify(o.body) : undefined });
    if (r.status === 204) return null;
    const j = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error((j && (j.message || j.msg)) || ('Error ' + r.status)), { estado: r.status });
    return j;
  }
  const rpc = (f, args = {}) => api('rpc/' + f, { method: 'POST', body: args });
  const dentro = () => modo() === 'completo' && !!(ses && ses.rt);

  // ---------- Copia en la cuenta (sincronización) ----------
  let aplicando = false, tSub = null, conflicto = false;
  const meta = () => lee(KN) || { base: null, sucio: false };
  const contenido = () => ({ v: 1, claves: Object.fromEntries(CLAVES.map((k) => [k, lee(k)])) });
  const GENERICOS = ['', 'Mamá', 'Papá', 'La médica', 'El enfermero'];
  function localVacio() {
    const s = lee('anticipa.v1'); if (!s) return true;
    return !(s.historias || []).length && !(s.diario || []).length && !(s.personas || []).some((p) => !GENERICOS.includes((p.nombre || '').trim()) || p.foto || p.med);
  }
  async function subir(o = {}) {
    if (!dentro() || (conflicto && !o.forzar)) return;
    const f = await api('datos?on_conflict=usuario', { method: 'POST', prefer: 'resolution=merge-duplicates,return=representation', keepalive: o.keepalive,
      body: { usuario: ses.id, contenido: contenido(), actualizado: new Date().toISOString() } });
    conflicto = false; pon(KN, { base: f[0].actualizado, sucio: false, cuando: Date.now() }); quitaAviso(); repinta();
  }
  async function bajar() {
    const f = await api('datos?select=contenido,actualizado&usuario=eq.' + ses.id);
    if (!f[0]) return;
    aplicando = true;
    Object.entries((f[0].contenido || {}).claves || {}).forEach(([k, v]) => { if (CLAVES.includes(k) && v) pon(k, v); });
    pon(KN, { base: f[0].actualizado, sucio: false, cuando: Date.now() });
    location.reload();
  }
  async function sincroniza() {
    if (!dentro()) return;
    const f = await api('datos?select=actualizado&usuario=eq.' + ses.id), srv = f[0] && f[0].actualizado, m = meta();
    if (!srv) return subir();
    if (srv === m.base) return m.sucio ? subir() : null;
    if (!m.sucio && (m.base || localVacio())) return bajar();
    conflicto = true; aviso();
  }
  function aviso() {
    quitaAviso();
    document.body.insertAdjacentHTML('beforeend', `<div id="nube-aviso" role="alertdialog"><div class="na-caja"><h2>${T('Hay dos copias distintas')}</h2>
      <p>${T('Lo guardado en tu cuenta y lo que hay en este dispositivo no coinciden. ¿Con cuál te quedas? La otra se pierde.')}</p>
      <div class="fila"><button class="btn pri" onclick="NUBE._resuelve('cuenta')">${ICO.h('cloud-download', 22)}${T('Lo guardado en mi cuenta')}</button><button class="btn" onclick="NUBE._resuelve('local')">${ICO.h('tablet-smartphone', 22)}${T('Lo de este dispositivo')}</button></div></div></div>`);
  }
  const quitaAviso = () => { const a = $('#nube-aviso'); if (a) a.remove(); };
  Storage.prototype.setItem = function (k, v) {
    nativoPon.call(this, k, v);
    if (this === localStorage && CLAVES.includes(k) && !aplicando && modo() === 'completo') {
      const m = meta(); if (!m.sucio) { m.sucio = true; pon(KN, m); }
      clearTimeout(tSub); tSub = setTimeout(() => subir().catch(() => {}), 4000);
    }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dentro() && meta().sucio) { clearTimeout(tSub); subir({ keepalive: true }).catch(() => {}); } });

  // ---------- Estado de la pantalla «Mi cuenta» ----------
  const E = { act: null, login: { paso: '', correo: '', error: '', ocupado: false }, perfil: null, vinc: null, envios: null, qrs: null, lect: {}, lector: undefined, admin: null, esAdmin: false,
    error: '', ocupado: '', inv: null, codigo: '', qrNuevo: null, cargado: false };
  const repinta = () => { if (['cuenta', 'qr', 'inicio'].includes(vista()) && C()) C().repintar(); };
  const fallo = (e) => { E.ocupado = ''; E.error = MENS[Object.keys(MENS).find((k) => (e.message || '').includes(k))] || (T('No se ha podido hacer. Comprueba la conexión e inténtalo otra vez.') + ' (' + (e.message || '') + ')'); repinta(); };
  const MENS = { sin_sesion: 'Tu sesión ha caducado. Entra otra vez con tu correo.', codigo_no_valido: 'Ese código de invitación no existe o ya se ha usado.', ya_vinculado: 'Ya estás vinculado con esa persona.', es_tuyo: 'Ese código lo has creado tú: es para dárselo a otra persona.',
    faltan_datos: 'Escribe tu nombre y tu centro de trabajo.', falta_tipo: 'Elige tu tipo de profesional.', no_admin: 'Solo lo pueden hacer los administradores.' };
  async function hacer(nombre, fn) { E.ocupado = nombre; E.error = ''; repinta(); try { await fn(); E.ocupado = ''; repinta(); } catch (e) { fallo(e); } }
  async function carga() {
    if (!dentro()) return;
    try {
      const [p, v, en, q, l, adm] = await Promise.all([api('perfiles?select=*&id=eq.' + ses.id), rpc('mis_vinculos'), api('envios?select=id,de,para,de_nombre,historia,nota,creado,recibido&order=creado.desc&limit=60'),
        api('qr?select=id,token,titulo,datos,para,caduca,anulado,creado&order=creado.desc'), api('lectores?select=*&usuario=eq.' + ses.id), rpc('es_admin')]);
      E.perfil = p[0] || null; E.vinc = v || []; E.envios = en || []; E.qrs = q || []; E.lector = l[0] || null; E.esAdmin = !!adm; E.cargado = true;
      if (E.qrs.length) { const ls = await api('qr_lecturas?select=qr,lector_nombre,lector_centro,lector_tipo,cuando&order=cuando.desc&limit=200'); E.lect = {}; ls.forEach((x) => (E.lect[x.qr] = E.lect[x.qr] || []).push(x)); }
      if (E.esAdmin) E.admin = await api('lectores?select=*&order=pedido.desc&limit=200');
      if (!E.perfil && E.act !== 'datos') E.act = 'datos';
      marca(); repinta();
    } catch (e) { fallo(e); }
  }
  const nuevas = () => (E.envios || []).filter((x) => ses && x.para === ses.id && !x.recibido).length;
  function marca() { const a = document.querySelector('#nav .mas'); if (a) a.classList.toggle('con-aviso', nuevas() > 0); }
  const aceptados = () => (E.vinc || []).filter((v) => v.estado === 'aceptado');
  const soyPro = () => !!(E.perfil && E.perfil.tipo !== 'tutores');

  // ---------- Piezas de la pantalla ----------
  const campo = (id, rot, val, ayuda = '', tipo = 'text') => `<label class="cta-campo"><span>${rot}</span><input type="${tipo}" id="${id}" value="${esc(val || '')}" placeholder="${esc(ayuda)}" maxlength="160"></label>`;
  const err = () => (E.error ? `<p class="cta-err" role="alert">${esc(T(E.error))}</p>` : '');
  const ocup = (n, t) => (E.ocupado === n ? 'disabled' : '') + '>' + (E.ocupado === n ? T('Un momento…') : t);

  function vPrivado() {
    return `<div class="tarjeta cta"><div class="cta-modo"><span class="cta-ico">${ICO.h('lock', 30)}</span><div><h2>Estás en modo privado</h2><p class="sub">Todo lo que creas se queda en este dispositivo. No se envía nada a ningún sitio.</p></div></div>
      <h3>Qué añade el modo completo</h3>
      <ul class="cta-lista"><li>${ICO.h('cloud', 22)}<span>Tus personajes, historias, ficha e informes se guardan también en tu cuenta. Al entrar desde otro dispositivo, aparecen.</span></li>
        <li>${ICO.h('users', 22)}<span>Te puedes vincular con profesionales (o con las familias, si eres profesional) y enviaros historias directamente.</span></li>
        <li>${ICO.h('qr-code', 22)}<span>Puedes crear un código QR con los datos que tú elijas (teléfono de contacto, alergias…). Solo lo pueden leer profesionales habilitados.</span></li></ul>
      <button class="btn pri gordo" onclick="NUBE._act('consiente')">${ICO.h('cloud', 22)}Activar el modo completo</button></div>`;
  }
  function vConsiente() {
    return `<div class="tarjeta cta"><h2>Antes de activar el modo completo</h2>
      <p>En el modo completo, lo que creas en SAAC Med se guarda <b>en este dispositivo y también en el servidor de SAAC Med</b> (Supabase, en la Unión Europea):</p>
      <ul class="cta-puntos"><li>Los personajes (con su foto de cara, si la pusiste), las historias, la ficha para el médico y los informes de «¿Qué me pasa?».</li>
        <li>Son <b>datos de salud</b>, a menudo de un menor o de una persona a tu cargo. Solo se guardan si tú das permiso aquí.</li>
        <li>Cada cuenta solo puede leer lo suyo. Autorizas a SAAC Med a tener acceso técnico a la base de datos, solo para resolver una avería o si tú lo pides.</li>
        <li>No se venden ni se ceden a nadie. No se usan para publicidad.</li>
        <li>Puedes volver al modo privado y borrar todo lo guardado en el servidor cuando quieras, desde esta misma pantalla.</li>
        <li>Las fotos de lugares, los documentos adjuntos y los vídeos siguen solo en este dispositivo.</li></ul>
      <label class="cta-check"><input type="checkbox" id="cta-ok1"><span>Doy mi consentimiento expreso para que estos datos, incluidos los de salud, se guarden en el servidor de SAAC Med.</span></label>
      <label class="cta-check"><input type="checkbox" id="cta-ok2"><span>Soy la persona a la que se refieren los datos, o su madre, padre, tutor o representante, o un profesional que usa datos inventados o con permiso de la persona.</span></label>
      <p class="sub"><a href="#privacidad">Leer la política de privacidad</a></p>${err()}
      <div class="fila"><button class="btn pri gordo" onclick="NUBE._consiente()">${ICO.h('check', 22)}Acepto y sigo</button><button class="btn gordo" onclick="NUBE._act(null)">${ICO.h('x', 22)}Ahora no</button></div></div>`;
  }
  function vEntra() {
    const L = E.login;
    if (L.paso !== 'codigo') return `<div class="tarjeta cta"><h2>Confirma tu correo</h2><p class="sub">Para proteger tus datos, te enviamos un código de un solo uso.</p>
      ${campo('cta-mail', 'Tu correo', L.correo || correoReg(), 'nombre@correo.com', 'email')}${L.error ? `<p class="cta-err">${esc(L.error)}</p>` : ''}
      <div class="fila"><button class="btn pri gordo" ${L.ocupado ? 'disabled' : ''} onclick="NUBE._codigo()">${ICO.h('mail', 22)}${L.ocupado ? 'Enviando…' : 'Enviarme el código'}</button><button class="btn gordo" onclick="NUBE._act(null)">${ICO.h('x', 22)}Cancelar</button></div></div>`;
    return `<div class="tarjeta cta"><h2>Escribe el código</h2><p class="sub">Te lo hemos enviado a <b translate="no">${esc(L.correo)}</b>. Si no lo ves, mira en «Spam» o «Promociones».</p>
      <label class="cta-campo"><span>Código</span><input inputmode="numeric" id="cta-cod" maxlength="10" autocomplete="one-time-code" placeholder="······"></label>${L.error ? `<p class="cta-err">${esc(L.error)}</p>` : ''}
      <div class="fila"><button class="btn pri gordo" ${L.ocupado ? 'disabled' : ''} onclick="NUBE._verifica()">${ICO.h('check', 22)}${L.ocupado ? 'Comprobando…' : 'Entrar'}</button><button class="btn gordo" onclick="NUBE._otro()">Pedir otro código</button></div></div>`;
  }
  function vDatos(primera) {
    const p = E.perfil || {}, k = window.PERFIL && PERFIL.actual(), tipo = p.tipo || (TIPOS[k] ? k : 'tutores');
    return `<div class="tarjeta cta"><h2>${primera ? 'Tus datos en SAAC Med' : 'Mis datos'}</h2><p class="sub">Es lo que ven de ti las personas con las que te vinculas.</p>
      ${campo('cta-nombre', 'Tu nombre', p.nombre, 'Por ejemplo: Ana Pérez, o «Mamá de Leo»')}
      <label class="cta-campo"><span>Uso SAAC Med como</span><select id="cta-tipo">${Object.entries(TIPOS).map(([v, t]) => `<option value="${v}" ${v === tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${campo('cta-centro', 'Centro de trabajo (solo profesionales)', p.centro, 'Colegio, centro de salud, comisaría…')}${err()}
      <div class="fila"><button class="btn pri" onclick="NUBE._guardaPerfil()" ${ocup('perfil', ICO.h('save', 22) + T('Guardar'))}</button></div></div>`;
  }
  function vEstado() {
    const m = meta();
    return `<div class="tarjeta cta"><div class="cta-modo"><span class="cta-ico ok">${ICO.h('cloud', 30)}</span><div><h2>Modo completo activado</h2>
      <p class="sub">Cuenta: <b translate="no">${esc(ses.correo || '')}</b></p><p class="sub">${m.sucio ? 'Hay cambios sin guardar en la cuenta.' : m.cuando ? 'Copia en la cuenta al día.' : 'Aún no se ha hecho la primera copia.'} ${m.cuando ? `<span class="cta-fecha">${esc(fecha(m.cuando))}</span>` : ''}</p></div></div>
      <div class="fila"><button class="btn" onclick="NUBE._ahora()" ${ocup('copia', ICO.h('refresh-cw', 20) + T('Guardar copia ahora'))}</button><button class="btn" onclick="NUBE._act('salir')">${ICO.h('lock', 20)}Volver al modo privado</button></div>${E.act ? '' : err()}</div>`;
  }
  function vSalir() {
    return `<div class="tarjeta cta"><h2>Volver al modo privado</h2><p>Lo que tienes en este dispositivo no se toca. Elige qué hacer con lo guardado en tu cuenta:</p>${err()}
      <div class="fila"><button class="btn" onclick="NUBE._privado(false)">${ICO.h('lock', 22)}Dejarlo guardado y no enviar nada más</button><button class="btn acento" onclick="NUBE._privado(true)" ${ocup('borrar', ICO.h('trash-2', 22) + T('Borrar todo lo guardado en el servidor'))}</button><button class="btn" onclick="NUBE._act(null)">${ICO.h('x', 22)}Cancelar</button></div>
      <p class="sub">Al borrar se eliminan también tus vínculos, las historias enviadas y recibidas y tus códigos QR. No se puede deshacer.</p></div>`;
  }
  function vVinculos() {
    const v = E.vinc || [], mios = v.filter((x) => x.soy === 'profesional'), pros = v.filter((x) => x.soy === 'usuario');
    const fila = (x) => `<li><span class="cta-av">${ICO.h(x.soy === 'profesional' ? 'user-round' : 'stethoscope', 22)}</span><div><b>${esc(x.soy === 'profesional' ? (x.etiqueta || x.nombre || T('Sin nombre')) : (x.nombre || T('Profesional')))}</b>
      <small>${x.estado === 'pendiente' ? `${T('Invitación sin usar. Código:')} <b class="cta-cod" translate="no">${esc(x.codigo)}</b>` : x.soy === 'profesional' ? esc(x.nombre || '') : esc([T(TIPOS[x.tipo] || ''), x.centro].filter(Boolean).join(' · '))}</small></div>
      <span class="cta-bots">${x.soy === 'profesional' && x.estado === 'pendiente' ? `<button class="btn peq" onclick="NUBE._verInv('${x.codigo}')">${ICO.h('qr-code', 18)}Enseñar</button>` : ''}<button class="btn peq" onclick="NUBE._quitaVinc('${x.id}', this)" aria-label="Quitar">${ICO.h('trash-2', 18)}</button></span></li>`;
    // las familias ven «Mis profesionales», los profesionales «Mis usuarios»; sin perfil elegido en la app, las dos.
    // Nunca se esconde una lista que ya tiene a alguien ni una invitación a medias.
    const pk = window.PERFIL ? PERFIL.actual() : '', ambas = !TIPOS[pk];
    const verMios = ambas || soyPro() || mios.length, verPros = ambas || !soyPro() || pros.length || E.inv || E.codigo;
    let h = '';
    if (verMios) h += `<div class="tarjeta cta"><h2>Mis usuarios</h2><p class="sub">Las personas o familias que atiendes. Invítalas con un código: cuando lo aceptan, puedes enviarles historias.</p>
      ${mios.length ? `<ul class="cta-gente">${mios.map(fila).join('')}</ul>` : '<p class="cta-nada">Aún no tienes a nadie en la lista.</p>'}
      <div class="cta-linea"><input type="text" id="cta-etq" maxlength="120" placeholder="Nombre para tu lista (solo lo ves tú)"><button class="btn pri" onclick="NUBE._invita()" ${ocup('invita', ICO.h('user-plus', 20) + T('Invitar'))}</button></div></div>`;
    if (verPros) h += `<div class="tarjeta cta"><h2>Mis profesionales</h2><p class="sub">Profesionales que te atienden y pueden enviarte historias. Ellos no ven tus datos: solo tu nombre.</p>
      ${pros.length ? `<ul class="cta-gente">${pros.map(fila).join('')}</ul>` : '<p class="cta-nada">No estás vinculado con ningún profesional.</p>'}
      ${E.inv ? `<div class="cta-inv"><p>Este código es de:</p><p><b>${esc(E.inv.nombre || T('Profesional'))}</b>${E.inv.centro ? ' · ' + esc(E.inv.centro) : ''} <small>${esc(T(TIPOS[E.inv.tipo] || ''))}</small></p>
          ${campo('cta-minombre', 'Cómo quieres que te vea', (E.perfil || {}).nombre, 'Por ejemplo: familia de Leo')}
          <div class="fila"><button class="btn pri" onclick="NUBE._aceptaInv()" ${ocup('acepta', ICO.h('check', 20) + T('Aceptar el vínculo'))}</button><button class="btn" onclick="NUBE._noInv()">${ICO.h('x', 20)}No</button></div></div>`
        : `<div class="cta-linea"><input type="text" id="cta-codigo" maxlength="16" value="${esc(E.codigo)}" placeholder="Código de invitación" autocapitalize="characters"><button class="btn" onclick="NUBE._miraInv()" ${ocup('mira', ICO.h('link', 20) + T('Usar código'))}</button></div>`}</div>`;
    return h;
  }
  function vEnvios() {
    const rec = (E.envios || []).filter((x) => x.para === ses.id), env = (E.envios || []).filter((x) => x.de === ses.id);
    if (!rec.length && !env.length) return '';
    const nomb = (id) => { const v = (E.vinc || []).find((x) => x.otro === id); return v ? (v.etiqueta || v.nombre) : ''; };
    return `<div class="tarjeta cta"><h2>Historias recibidas</h2>${rec.length ? `<ul class="cta-gente">${rec.map((x) => `<li class="${x.recibido ? '' : 'nueva'}"><span class="cta-av">${ICO.h('clapperboard', 22)}</span><div><b>${esc((x.historia || {}).t || '')}</b>
        <small>${esc(x.de_nombre || nomb(x.de) || '')} · ${esc(fecha(x.creado))}</small>${x.nota ? `<small>«${esc(x.nota)}»</small>` : ''}</div>
        <span class="cta-bots"><button class="btn pri peq" onclick="NUBE._abre('${x.id}')">${ICO.h('play', 18)}Abrir</button><button class="btn peq" onclick="NUBE._quitaEnvio('${x.id}')" aria-label="Quitar">${ICO.h('trash-2', 18)}</button></span></li>`).join('')}</ul>` : '<p class="cta-nada">No has recibido ninguna.</p>'}
      ${env.length ? `<h3>Enviadas</h3><ul class="cta-gente">${env.map((x) => `<li><span class="cta-av">${ICO.h('send', 22)}</span><div><b>${esc((x.historia || {}).t || '')}</b><small>${esc(nomb(x.para))} · ${esc(fecha(x.creado))} · ${x.recibido ? T('abierta') : T('sin abrir')}</small></div>
        <span class="cta-bots"><button class="btn peq" onclick="NUBE._quitaEnvio('${x.id}')" aria-label="Quitar">${ICO.h('trash-2', 18)}</button></span></li>`).join('')}</ul>` : ''}</div>`;
  }
  // campos que se pueden poner en un QR: [clave, rótulo, de dónde sale el valor inicial]
  function camposQR() {
    const s = window.ANTST && ANTST(), p = s && (s.personas.find((x) => x.id === s.protaId) || s.personas[0]) || {}, m = p.med || {};
    return [['nombre', 'Nombre', p.nombre], ['nac', 'Fecha de nacimiento', m.nac], ['llamar', 'A quién llamar (nombre y teléfono)', m.llamar], ['dir', 'Dirección', ''], ['doc', 'DNI o documento', ''],
      ['alerg', 'Alergias', m.alerg], ['diag', 'Diagnósticos', m.diag], ['medic', 'Medicación habitual', m.medic], ['imp', 'Importante que se sepa', m.imp], ['com', 'Cómo me comunico', m.com], ['calma', 'Qué me calma', m.calma], ['altera', 'Qué me altera', m.altera]];
  }
  const DURA = [['10', '10 minutos'], ['60', '1 hora'], ['1440', '24 horas'], ['0', 'Hasta que lo anule (para una tarjeta o una pulsera)']];
  const estadoQR = (q) => (q.anulado ? 'anulado' : q.caduca && new Date(q.caduca) < new Date() ? 'caducado' : 'activo');
  const urlQR = (tok) => location.origin + location.pathname + '#qr/' + tok;
  function vQR() {
    const qs = E.qrs || [];
    let h = `<div class="tarjeta cta" id="cta-qr"><h2>Mis códigos QR</h2><p class="sub">Un código QR enseña los datos que tú elijas a un profesional habilitado (sanitario, policía, educador…) que lo lea con su móvil. Tú ves quién lo ha leído y cuándo, y lo puedes anular.</p>`;
    if (E.qrNuevo) h += `<div class="cta-qrform"><h3>Qué quieres compartir</h3><p class="sub">Marca solo lo necesario y revisa cada dato. Lo que no marques no se comparte.</p>
        ${camposQR().map(([k, t, v]) => `<div class="cta-qrcampo"><label class="cta-check"><input type="checkbox" data-qk="${k}" ${['nombre', 'llamar', 'alerg'].includes(k) && v ? 'checked' : ''}><span>${t}</span></label><input type="text" data-qv="${k}" value="${esc(v || '')}" maxlength="400"></div>`).join('')}
        <h3>Quién lo puede leer</h3><p class="sub">Solo profesionales habilitados por SAAC Med. Elige de qué tipo.</p>
        <label class="cta-check"><input type="checkbox" id="cta-todos" checked onchange="document.querySelectorAll('[data-qp]').forEach((c)=>{c.checked=false;c.disabled=this.checked})"><span>Todos los profesionales habilitados</span></label>
        <div class="cta-tipos">${Object.entries(LECT).map(([k, t]) => `<label class="cta-check"><input type="checkbox" data-qp="${k}" disabled><span>${t}</span></label>`).join('')}</div>
        <label class="cta-campo"><span>Cuánto tiempo vale</span><select id="cta-dura">${DURA.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>${err()}
        <div class="fila"><button class="btn pri" onclick="NUBE._creaQR()" ${ocup('qr', ICO.h('qr-code', 20) + T('Crear el código'))}</button><button class="btn" onclick="NUBE._qrNuevo(false)">${ICO.h('x', 20)}Cancelar</button></div></div>`;
    else h += `<button class="btn pri" onclick="NUBE._qrNuevo(true)">${ICO.h('plus', 20)}Crear un código QR</button>`;
    if (qs.length) h += `<ul class="cta-gente cta-qrs">${qs.map((q) => { const e = estadoQR(q), ls = E.lect[q.id] || [];
      return `<li class="${e}"><span class="cta-av">${ICO.h('qr-code', 22)}</span><div><b>${esc(q.titulo || T('Código QR'))}</b> <span class="cta-chip ${e}">${T(e === 'activo' ? 'Activo' : e === 'caducado' ? 'Caducado' : 'Anulado')}</span>
        <small>${esc(((q.datos || {}).campos || []).map((c) => T(c.t)).join(', '))}</small><small>${T('Lo pueden leer:')} ${esc((q.para || []).length ? q.para.map((k) => T(LECT[k] || k)).join(', ') : T('Todos los profesionales habilitados'))}</small><small>${T('Creado:')} ${esc(fecha(q.creado))}${q.caduca ? ` · ${T('Vale hasta:')} ${esc(fecha(q.caduca))}` : ''}</small>
        ${ls.length ? `<details><summary>${ls.length === 1 ? T('Leído 1 vez') : T('Leído varias veces')} (${ls.length})</summary><ul class="cta-lect">${ls.map((l) => `<li>${esc(fecha(l.cuando))} · <b>${esc(l.lector_nombre)}</b> · ${esc(l.lector_centro)}${l.lector_tipo ? ' · ' + esc(T(LECT[l.lector_tipo] || '')) : ''}</li>`).join('')}</ul></details>` : `<small>${T('Nadie lo ha leído todavía.')}</small>`}</div>
        <span class="cta-bots">${e === 'activo' ? `<button class="btn pri peq" onclick="NUBE._verQR('${q.id}')">${ICO.h('eye', 18)}Enseñar</button><button class="btn peq" onclick="NUBE._anulaQR('${q.id}')">${ICO.h('ban', 18)}Anular</button>` : ''}<button class="btn peq" onclick="NUBE._borraQR('${q.id}', this)" aria-label="Borrar">${ICO.h('trash-2', 18)}</button></span></li>`; }).join('')}</ul>`;
    return h + '</div>';
  }
  // ---------- Leer un código QR desde la app: con la cámara o cargando una foto ----------
  // Si el navegador no trae lector de códigos (iPhone, iPad), se carga jsQR solo cuando hace falta.
  const nativo = () => 'BarcodeDetector' in window && !window.NUBE_SIN_NATIVO;
  const cargaLector = () => (nativo() || typeof window.jsQR === 'function' ? Promise.resolve(true) : new Promise((ok) => { const sc = document.createElement('script'); sc.src = 'js/jsqr.js?v=1'; sc.onload = () => ok(typeof window.jsQR === 'function'); sc.onerror = () => ok(false); document.head.appendChild(sc); }));
  async function descifra(fuente, an, al) {
    if (nativo()) { try { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(fuente); return r.length ? r[0].rawValue : ''; } catch (e) { /* se prueba el otro lector */ } }
    if (typeof window.jsQR === 'function') {
      const k = Math.min(1, 1400 / Math.max(an, al)), c = document.createElement('canvas'); c.width = Math.round(an * k); c.height = Math.round(al * k);
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(fuente, 0, 0, c.width, c.height);
      const r = window.jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r ? r.data : '';
    }
    return null;
  }
  // de lo leído se saca el código (QR de datos) o la invitación; no se abre ninguna otra dirección
  function abreLeido(t) {
    const m = /#(qr|inv)\/([A-Za-z0-9_-]{6,64})\s*$/.exec(t || '');
    if (!m) return false;
    location.hash = '#' + m[1] + '/' + m[2]; return true;
  }
  let cam = null;
  function cierraCam() { if (cam) { clearInterval(cam.t); cam.flujo.getTracks().forEach((x) => x.stop()); cam = null; } const o = $('#nube-cam'); if (o) o.remove(); }
  function vLeer() {
    return `<div class="tarjeta cta"><h2>Leer un código QR</h2><p class="sub">Sirve para los códigos de SAAC Med: el de una persona (si tu cuenta está habilitada) o una invitación para vincularte.</p>${E.leeErr ? `<p class="cta-err" role="alert">${esc(T(E.leeErr))}</p>` : ''}
      <div class="fila"><button class="btn pri" onclick="NUBE._camara()">${ICO.h('camera', 22)}Abrir la cámara</button><label class="btn">${ICO.h('image', 22)}Cargar una foto<input type="file" accept="image/*" hidden onchange="NUBE._foto(this)"></label></div></div>`;
  }

  function vLector() {
    const l = E.lector;
    let h = `<div class="tarjeta cta"><h2>Leer códigos QR de otras personas</h2>`;
    if (l && l.estado === 'si') return h + `<p><span class="cta-chip activo">Habilitado</span> <b>${esc(T(LECT[l.tipo] || ''))}</b></p><p class="sub">Lee el código QR de la persona con «Leer un código QR», aquí arriba, o con la cámara de tu móvil: verás los datos que ha querido compartir. Cada lectura queda apuntada con tu nombre y la persona lo ve.</p></div>`;
    if (l && l.estado === 'pedido') return h + `<p><span class="cta-chip pend">Solicitud enviada</span></p><p class="sub">Los administradores de SAAC Med la revisarán. Cuando esté aprobada, lo verás aquí.</p></div>`;
    return h + `<p class="sub">Solo para profesionales (sanidad, educación, seguridad, atención psicosocial). Los administradores de SAAC Med comprueban cada solicitud antes de aprobarla.</p>${l && l.estado === 'no' ? '<p><span class="cta-chip anulado">Solicitud no aprobada</span></p>' : ''}
      <label class="cta-campo"><span>Tipo de profesional</span><select id="cta-ltipo"><option value="">Elige…</option>${Object.entries(LECT).map(([k, t]) => `<option value="${k}" ${(l || {}).tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${campo('cta-lnombre', 'Nombre y apellidos', (l || {}).nombre || (E.perfil || {}).nombre)}${campo('cta-lcentro', 'Centro de trabajo', (l || {}).centro || (E.perfil || {}).centro, 'Hospital, colegio, comisaría…')}
      ${campo('cta-lcargo', 'Puesto y número profesional', (l || {}).cargo, 'Enfermera, n.º de colegiada…; policía, n.º de carné profesional…')}${campo('cta-lmotivo', 'Para qué lo necesitas', (l || {}).motivo)}${err()}
      <button class="btn pri" onclick="NUBE._pideLector()" ${ocup('lector', ICO.h('send', 20) + T('Enviar la solicitud'))}</button></div>`;
  }
  function vAdmin() {
    if (!E.esAdmin) return '';
    const a = E.admin || [], pend = a.filter((x) => x.estado === 'pedido'), res = a.filter((x) => x.estado !== 'pedido');
    const fila = (x) => `<li><span class="cta-av">${ICO.h('user-round', 22)}</span><div><b>${esc(x.nombre)}</b> <span class="cta-chip ${x.estado === 'si' ? 'activo' : x.estado === 'no' ? 'anulado' : 'pend'}">${x.estado === 'si' ? 'Habilitado' : x.estado === 'no' ? 'Denegado' : 'Pendiente'}</span>
      <small><b>${esc(LECT[x.tipo] || 'Sin tipo')}</b> · ${esc(x.centro)} · ${esc(x.cargo)}</small><small translate="no">${esc(x.correo)}</small>${x.motivo ? `<small>«${esc(x.motivo)}»</small>` : ''}<small>${esc(fecha(x.pedido))}</small></div>
      <span class="cta-bots">${x.estado !== 'si' ? `<button class="btn pri peq" onclick="NUBE._resuelveLector('${x.usuario}', true)">${ICO.h('check', 18)}Habilitar</button>` : ''}${x.estado !== 'no' ? `<button class="btn peq" onclick="NUBE._resuelveLector('${x.usuario}', false)">${ICO.h('ban', 18)}${x.estado === 'si' ? 'Retirar' : 'Denegar'}</button>` : ''}</span></li>`;
    return `<div class="tarjeta cta cta-admin"><h2>Administración · lectores de QR</h2><p class="sub">Solo lo veis Elena y Santi. Comprobad quién es antes de habilitar.</p>
      <h3>Pendientes</h3>${pend.length ? `<ul class="cta-gente">${pend.map(fila).join('')}</ul>` : '<p class="cta-nada">No hay solicitudes pendientes.</p>'}
      ${res.length ? `<details><summary>Resueltas (${res.length})</summary><ul class="cta-gente">${res.map(fila).join('')}</ul></details>` : ''}</div>`;
  }

  function vCuenta() {
    let h = '<h1>Mi cuenta</h1>';
    if (modo() !== 'completo') {
      if (E.act === 'consiente') return h + vConsiente();
      if (E.act === 'entra') return h + vEntra();
      return h + vPrivado();
    }
    if (!ses || !ses.rt) return h + `<p class="sub">Tu sesión ha caducado. Confirma tu correo para seguir usando el modo completo.</p>` + vEntra() + `<p class="sub"><button class="btn" onclick="NUBE._privado(false)">${ICO.h('lock', 20)}Volver al modo privado</button></p>`;
    if (!E.cargado) { carga(); return h + `<p class="sub">Cargando tu cuenta…</p>${err()}`; }
    if (E.act === 'datos' || !E.perfil) return h + vDatos(true);
    if (E.act === 'salir') return h + vSalir();
    return h + vEstado() + vEnvios() + vLeer() + vVinculos() + vQR() + (soyPro() || E.lector ? vLector() : '') + vAdmin() + vDatos(false);
  }

  // ---------- Pantalla de un QR leído ----------
  const Q = { tok: '', est: '', dat: null, err: '' };
  function vLeeQR(tok) {
    let h = '<h1>Código QR de SAAC Med</h1>';
    if (!dentro()) return h + `<div class="tarjeta cta"><p>Este código guarda datos que una persona ha querido compartir. Solo lo pueden leer <b>profesionales habilitados</b> que entren con su cuenta en modo completo.</p>
      <button class="btn pri" onclick="location.hash='#cuenta'">${ICO.h('user-round', 22)}Ir a mi cuenta</button></div>`;
    if (Q.tok !== tok) { Q.tok = tok; Q.est = 'carga'; Q.dat = null; rpc('leer_qr', { p_token: tok }).then((d) => { Q.dat = d; Q.est = 'ok'; repinta(); }).catch((e) => { Q.est = 'error'; Q.err = e.message || ''; repinta(); }); }
    if (Q.est === 'carga') return h + '<p class="sub">Leyendo el código…</p>';
    if (Q.est === 'error') return h + `<div class="tarjeta cta">${/no_habilitado/.test(Q.err) ? `<p>Tu cuenta no está habilitada para leer códigos QR. Puedes pedirlo desde «Mi cuenta».</p><button class="btn pri" onclick="location.hash='#cuenta'">${ICO.h('user-round', 22)}Ir a mi cuenta</button>`
      : /qr_otro_tipo/.test(Q.err) ? '<p>La persona ha elegido que este código solo lo lean otros tipos de profesionales. No puedes verlo con tu cuenta.</p>' : /qr_no_valido/.test(Q.err) ? '<p>Este código ya no vale: ha caducado o la persona lo ha anulado.</p>' : `<p>No se ha podido leer el código. Comprueba la conexión e inténtalo otra vez.</p>`}</div>`;
    const d = Q.dat || {};
    return h + `<div class="tarjeta cta cta-ficha">${d.propio ? '<p class="sub">Este código es tuyo. Así lo ve quien lo lee.</p>' : ''}<h2>${esc(d.titulo || '')}</h2>
      <dl>${((d.datos || {}).campos || []).map((c) => `<dt>${T(c.t)}</dt><dd>${esc(c.v)}</dd>`).join('')}</dl>
      <p class="sub">${T('Datos compartidos por la persona o su familia el')} ${esc(fecha(d.creado))}. ${d.propio ? '' : T('Esta lectura ha quedado apuntada con tu nombre.')}</p></div>`;
  }

  // ---------- Bienvenida (primera vez) ----------
  let bPaso = 1;
  function vBienvenida() {
    if (bPaso === 1) return `<section class="bv"><h1>Bienvenida a SAAC Med</h1><p class="sub">Una app gratuita para comunicarse con imágenes cuando hablar cuesta. Esto es lo que hace:</p>
      <div class="bv-tres"><div class="bv-t">${ICO.h('clapperboard', 44)}<b>Anticipar</b><span>Historias paso a paso de lo que va a pasar: el médico, el dentista, la peluquería, la comisaría…</span></div>
        <div class="bv-t">${ICO.h('hand', 44)}<b>Contar qué me pasa</b><span>La persona señala qué le pasa, dónde y cuánto. Sale un informe para el profesional.</span></div>
        <div class="bv-t">${ICO.h('hand-heart', 44)}<b>Acompañar</b><span>Ficha para el médico, SAAC Pol para hablar con la policía y protocolos para contar algo difícil.</span></div></div>
      <div class="fila bv-bot"><button class="btn pri gordo" onclick="NUBE._bv(2)">${ICO.h('arrow-right', 22)}Siguiente</button></div></section>`;
    return `<section class="bv"><h1>¿Cómo quieres usarla?</h1><p class="sub">Tú decides dónde se guardan tus datos. Lo puedes cambiar cuando quieras en «Más» › «Mi cuenta».</p>
      <div class="bv-dos"><div class="bv-m"><span class="cta-ico">${ICO.h('lock', 34)}</span><h2>Modo privado</h2>
          <ul><li>Todo se queda en este dispositivo.</li><li>Nadie más lo ve. Nosotros tampoco.</li><li>Si cambias de dispositivo o borras los datos del navegador, se pierde.</li><li>Puedes enviar protocolos con un enlace.</li></ul>
          <button class="btn pri gordo" onclick="NUBE._bvFin('privado')">${ICO.h('lock', 22)}Usar el modo privado</button></div>
        <div class="bv-m"><span class="cta-ico ok">${ICO.h('cloud', 34)}</span><h2>Modo completo</h2>
          <ul><li>Tus datos se guardan también en tu cuenta de SAAC Med (servidores en la Unión Europea).</li><li>Los recuperas al entrar desde otro dispositivo.</li><li>Te vinculas con profesionales o con familias y os enviáis protocolos.</li><li>Creas códigos QR con los datos que tú elijas.</li><li>Son datos de salud: te pediremos permiso expreso. Puedes borrarlos cuando quieras.</li></ul>
          <button class="btn gordo" onclick="NUBE._bvFin('completo')">${ICO.h('cloud', 22)}Usar el modo completo</button></div></div>
      <div class="fila bv-bot"><button class="btn" onclick="NUBE._bv(1)">${ICO.h('arrow-left', 20)}Atrás</button></div></section>`;
  }

  // ---------- Enviar una historia a un vínculo ----------
  function dialogoEnvio(h, paquete, enlace) {
    const ac = aceptados();
    DOC.abrir(`<div class="doc cta-env"><h1>${T('Compartir')} «${esc(h.titulo)}»</h1>
      <h2>${T('Enviar a')}</h2><ul class="cta-gente">${ac.map((v) => `<li><span class="cta-av">${ICO.h(v.soy === 'profesional' ? 'user-round' : 'stethoscope', 22)}</span><div><b>${esc(v.etiqueta || v.nombre || '')}</b><small>${esc(v.soy === 'profesional' ? v.nombre : v.centro)}</small></div>
        <span class="cta-bots"><button class="btn pri peq" data-para="${v.otro}" onclick="NUBE._envia(this)">${ICO.h('send', 18)}${T('Enviar')}</button></span></li>`).join('')}</ul>
      <label class="cta-campo"><span>${T('Nota (opcional)')}</span><input type="text" id="cta-nota" maxlength="400"></label>
      <div class="doc-acc no-imprimir"><button class="btn" onclick="DOC.cerrar();NUBE._enlace()">${ICO.h('link', 22)}${T('Copiar un enlace')}</button><button class="btn" onclick="DOC.cerrar()">${ICO.h('x', 22)}${T('Cerrar')}</button></div></div>`);
    envio = { paquete, enlace };
  }
  let envio = null;

  // ---------- Acciones ----------
  window.NUBE = {
    modo, dentro, sincroniza,
    _act(a) { E.act = a; E.error = ''; E.login.error = ''; if (a === 'entra') E.login.paso = ''; repinta(); scrollTo(0, 0); },
    _consiente() {
      if (!$('#cta-ok1').checked || !$('#cta-ok2').checked) { E.error = 'Para activar el modo completo tienes que marcar las dos casillas.'; return repinta(); }
      pon('saac.consentimiento.completo', { cuando: new Date().toISOString(), politica: POLITICA });
      if (ses && ses.rt) return NUBE._activa();
      NUBE._act('entra');
    },
    async _codigo() {
      const L = E.login; L.correo = ($('#cta-mail').value || '').trim(); L.error = '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(L.correo)) { L.error = T('Escribe un correo válido.'); return repinta(); }
      L.ocupado = true; repinta();
      try { await auth('otp', { email: L.correo, create_user: true, data: { idioma: localStorage.getItem('saac.lang') || 'es' } }); L.paso = 'codigo'; }
      catch (e) { L.error = T('No se ha podido enviar el código. Inténtalo de nuevo en unos minutos.') + ' (' + e.message + ')'; }
      L.ocupado = false; repinta();
    },
    _otro() { E.login.paso = ''; E.login.error = ''; repinta(); },
    async _verifica() {
      const L = E.login, cod = ($('#cta-cod').value || '').replace(/\D/g, ''); L.error = '';
      if (cod.length < 6) { L.error = T('Revisa el código: son las cifras que vienen en el correo.'); return repinta(); }
      L.ocupado = true; repinta();
      try { guardaSes(await auth('verify', { type: 'email', email: L.correo, token: cod })); L.ocupado = false; L.paso = ''; await NUBE._activa(); }
      catch (e) { L.ocupado = false; L.error = T('El código no es correcto o ha caducado.'); repinta(); }
    },
    async _activa() {
      localStorage.setItem(KM, 'completo'); E.act = null; E.cargado = false; E.error = ''; repinta();
      try { await carga(); await sincroniza(); } catch (e) { fallo(e); }
    },
    async _guardaPerfil() {
      const nombre = ($('#cta-nombre').value || '').trim(), tipo = $('#cta-tipo').value, centro = ($('#cta-centro').value || '').trim();
      if (!nombre) { E.error = 'Escribe tu nombre.'; return repinta(); }
      await hacer('perfil', async () => {
        const c = lee('saac.consentimiento.completo') || {};
        const f = await api('perfiles?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=representation', body: { id: ses.id, nombre, tipo, centro, politica: (E.perfil && E.perfil.politica) || `${c.politica || POLITICA} · ${c.cuando || new Date().toISOString()}`, actualizado: new Date().toISOString() } });
        E.perfil = f[0]; if (E.act === 'datos') E.act = null;
      });
    },
    _ahora() { hacer('copia', () => subir({ forzar: true })); },
    _resuelve(cual) { quitaAviso(); (cual === 'cuenta' ? bajar() : subir({ forzar: true })).catch(fallo); },
    async _privado(borrar) {
      if (borrar) { try { E.ocupado = 'borrar'; repinta(); await rpc('borrar_mis_datos'); } catch (e) { return fallo(e); } }
      localStorage.setItem(KM, 'privado'); localStorage.removeItem(KN); E.act = null; E.ocupado = ''; E.cargado = false; E.perfil = null; E.vinc = E.envios = E.qrs = null; marca(); repinta(); scrollTo(0, 0);
    },
    // vínculos
    _invita() { const etiqueta = ($('#cta-etq').value || '').trim(); hacer('invita', async () => { const codigo = azar(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); await api('vinculos', { method: 'POST', body: { profesional: ses.id, codigo, etiqueta } }); E.vinc = await rpc('mis_vinculos'); NUBE._verInv(codigo); }); },
    _verInv(codigo) {
      const url = location.origin + location.pathname + '#inv/' + codigo;
      DOC.abrir(`<div class="doc cta-tarj"><h1>${T('Invitación de SAAC Med')}</h1><p>${T('Para vincularte conmigo en SAAC Med, lee este código con la cámara del móvil o escribe el código en «Mi cuenta».')}</p>
        <div class="cta-qrg">${QR.svg(url, 300)}</div><p class="cta-codg" translate="no">${esc(codigo)}</p><p class="sub">${esc((E.perfil || {}).nombre || '')}${(E.perfil || {}).centro ? ' · ' + esc(E.perfil.centro) : ''}</p>${DOC.barra()}</div>`);
    },
    _quitaVinc(id, b) { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = T('¿Seguro?'); b.classList.add('acento'); return; } hacer('vinc', async () => { await api('vinculos?id=eq.' + id, { method: 'DELETE' }); E.vinc = await rpc('mis_vinculos'); }); },
    _miraInv() { E.codigo = ($('#cta-codigo').value || '').trim().toUpperCase(); if (!E.codigo) return; hacer('mira', async () => { const d = await rpc('ver_invitacion', { p_codigo: E.codigo }); if (!d) throw new Error('codigo_no_valido'); E.inv = d; }); },
    _noInv() { E.inv = null; E.codigo = ''; repinta(); },
    _aceptaInv() { const n = ($('#cta-minombre').value || '').trim(); hacer('acepta', async () => { await rpc('aceptar_invitacion', { p_codigo: E.codigo, p_nombre: n }); E.inv = null; E.codigo = ''; E.vinc = await rpc('mis_vinculos'); }); },
    // historias
    compartir(h, paquete, enlace) { if (dentro() && aceptados().length) { dialogoEnvio(h, paquete, enlace); return true; } return false; },
    _enlace() { if (envio) envio.enlace(); },
    async _envia(b) {
      b.disabled = true; const nota = ($('#cta-nota').value || '').trim();
      try { await api('envios', { method: 'POST', body: { de: ses.id, para: b.dataset.para, historia: envio.paquete, nota } }); b.innerHTML = ICO.h('check', 18) + T('Enviada'); api('envios?select=id,de,para,de_nombre,historia,nota,creado,recibido&order=creado.desc&limit=60').then((e) => { E.envios = e; }).catch(() => {}); }
      catch (e) { b.disabled = false; b.textContent = T('No se pudo enviar'); }
    },
    _abre(id) { const x = (E.envios || []).find((e) => e.id === id); if (!x) return; if (!x.recibido) { x.recibido = new Date().toISOString(); api('envios?id=eq.' + id, { method: 'PATCH', body: { recibido: x.recibido } }).catch(() => {}); marca(); } location.hash = '#h/' + b64(JSON.stringify(x.historia)); },
    _quitaEnvio(id) { hacer('envio', async () => { await api('envios?id=eq.' + id, { method: 'DELETE' }); E.envios = E.envios.filter((e) => e.id !== id); marca(); }); },
    // QR
    _irQR(nuevo) { E.qrNuevo = !!nuevo; E.error = ''; location.hash = '#cuenta'; setTimeout(() => { const c = $('#cta-qr'); if (c) c.scrollIntoView({ block: 'start' }); }, 350); },
    _qrNuevo(v) { E.qrNuevo = v; E.error = ''; repinta(); },
    _creaQR() {
      const campos = camposQR().filter(([k]) => { const c = document.querySelector(`[data-qk="${k}"]`); return c && c.checked; }).map(([k, t]) => ({ k, t, v: (document.querySelector(`[data-qv="${k}"]`).value || '').trim() })).filter((c) => c.v);
      if (!campos.length) { E.error = 'Marca al menos un dato y comprueba que no está vacío.'; return repinta(); }
      const para = $('#cta-todos').checked ? [] : [...document.querySelectorAll('[data-qp]:checked')].map((c) => c.dataset.qp);
      if (!$('#cta-todos').checked && !para.length) { E.error = 'Elige al menos un tipo de profesional, o marca «Todos».'; return repinta(); }
      const min = +$('#cta-dura').value, titulo = (campos.find((c) => c.k === 'nombre') || {}).v || '';
      hacer('qr', async () => { const f = await api('qr', { method: 'POST', prefer: 'return=representation', body: { usuario: ses.id, token: azar(26, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), titulo, datos: { campos }, para, caduca: min ? new Date(Date.now() + min * 60000).toISOString() : null } });
        E.qrs.unshift(f[0]); E.qrNuevo = false; NUBE._verQR(f[0].id); });
    },
    _verQR(id) {
      const q = (E.qrs || []).find((x) => x.id === id); if (!q) return;
      DOC.abrir(`<div class="doc cta-tarj"><h1>${esc(q.titulo || 'SAAC Med')}</h1><div class="cta-qrg">${QR.svg(urlQR(q.token), 320)}</div>
        <p><b>${T('Código QR de SAAC Med')}</b></p><p class="sub">${T('Solo lo pueden leer profesionales habilitados, con la cámara del móvil.')} ${q.caduca ? `${T('Vale hasta:')} ${esc(fecha(q.caduca))}` : ''}</p>${DOC.barra()}</div>`);
    },
    _anulaQR(id) { hacer('qr', async () => { await api('qr?id=eq.' + id, { method: 'PATCH', body: { anulado: true } }); E.qrs.find((x) => x.id === id).anulado = true; }); },
    _borraQR(id, b) { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = T('¿Seguro?'); b.classList.add('acento'); return; } hacer('qr', async () => { await api('qr?id=eq.' + id, { method: 'DELETE' }); E.qrs = E.qrs.filter((x) => x.id !== id); }); },
    // leer un QR con la cámara o desde una foto
    async _lee(blob) { await cargaLector(); const b = await createImageBitmap(blob); return descifra(b, b.width, b.height); },
    async _foto(inp) {
      const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; E.leeErr = '';
      try { const t = await NUBE._lee(f);
        if (t === null) E.leeErr = 'Este navegador no puede leer códigos desde la app. Lee el código con la cámara normal del móvil.';
        else if (!t) E.leeErr = 'No se ve ningún código QR en esa foto. Prueba con otra más cerca y bien enfocada.';
        else if (!abreLeido(t)) E.leeErr = 'Ese código QR no es de SAAC Med.';
      } catch (e) { E.leeErr = 'No se ha podido abrir esa foto.'; }
      repinta();
    },
    async _camara() {
      E.leeErr = '';
      if (!(await cargaLector())) { E.leeErr = 'Este navegador no puede leer códigos desde la app. Lee el código con la cámara normal del móvil.'; return repinta(); }
      let flujo; try { flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); }
      catch (e) { E.leeErr = 'No se ha podido abrir la cámara. Da permiso a la cámara en el navegador o carga una foto del código.'; return repinta(); }
      document.body.insertAdjacentHTML('beforeend', `<div id="nube-cam"><video playsinline muted autoplay></video><div class="nc-marco"></div><p>${T('Pon el código QR dentro del recuadro')}</p><button class="btn gordo" onclick="NUBE._cierraCam()">${ICO.h('x', 22)}${T('Cerrar')}</button></div>`);
      const v = $('#nube-cam video'); v.srcObject = flujo; let ocupado = false;
      cam = { flujo, t: setInterval(async () => {
        if (ocupado || !v.videoWidth) return; ocupado = true;
        try { const t = await descifra(v, v.videoWidth, v.videoHeight); if (t) { if (abreLeido(t)) cierraCam(); else { const p = $('#nube-cam p'); if (p) p.textContent = T('Ese código QR no es de SAAC Med.'); } } } catch (e) { /* siguiente fotograma */ }
        ocupado = false; }, 300) };
    },
    _cierraCam() { cierraCam(); },
    // lectores
    _pideLector() { const a = { p_nombre: $('#cta-lnombre').value, p_centro: $('#cta-lcentro').value, p_cargo: $('#cta-lcargo').value, p_motivo: $('#cta-lmotivo').value, p_tipo: $('#cta-ltipo').value }; hacer('lector', async () => { await rpc('pedir_lector', a); E.lector = (await api('lectores?select=*&usuario=eq.' + ses.id))[0] || null; }); },
    _resuelveLector(u, si) { hacer('admin', async () => { await rpc('resolver_lector', { p_usuario: u, p_si: si }); E.admin = await api('lectores?select=*&order=pedido.desc&limit=200'); if (u === ses.id) E.lector = E.admin.find((x) => x.usuario === u) || E.lector; }); },
    // bienvenida
    _bv(n) { bPaso = n; C().pintar(); scrollTo(0, 0); },
    _bvFin(m) { localStorage.setItem(KB, '1'); if (m === 'completo') { E.act = 'consiente'; location.hash = '#cuenta'; } else C().pintar(); scrollTo(0, 0); },
  };
  const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  // ---------- Todas las pantallas con datos de ejemplo: para el recolector de traducciones y para probar que pintan ----------
  NUBE._todas = () => {
    const g = { ses, E: JSON.parse(JSON.stringify(E)), Q: Object.assign({}, Q), b: bPaso }, out = [];
    const nota = (t) => `<p class="cta-var" data-notr>▼ ${t}</p>`;
    const id = '00000000-0000-0000-0000-000000000001', otro = '00000000-0000-0000-0000-000000000002', hoy = new Date().toISOString();
    try {
      ses = { id, rt: 'x', at: 'x', exp: Date.now() + 9e6, correo: 'ejemplo@saacmed.com' };
      out.push(nota('En modo privado'), vPrivado(), nota('Al pulsar «Activar el modo completo»'), vConsiente()); E.login = { paso: '', correo: 'ejemplo@saacmed.com', error: '', ocupado: false }; out.push(nota('Pide el correo'), vEntra()); E.login.paso = 'codigo'; out.push(nota('Pide el código'), vEntra());
      E.perfil = { nombre: 'Ana', tipo: 'sanitarios', centro: 'Centro de salud', politica: '' }; out.push(nota('La primera vez: tus datos'), vDatos(true), nota('Ya dentro: cambiar tus datos'), vDatos(false), nota('Ya dentro: estado de la copia'), vEstado(), nota('Al pulsar «Volver al modo privado»'), vSalir());
      E.vinc = [{ id: '1', soy: 'profesional', otro, codigo: 'ABCD2345', etiqueta: 'Familia de Leo', estado: 'aceptado', nombre: 'Mamá de Leo' }, { id: '2', soy: 'profesional', otro: null, codigo: 'WXYZ6789', etiqueta: '', estado: 'pendiente', nombre: '' },
        { id: '3', soy: 'usuario', otro, estado: 'aceptado', nombre: 'Luis', centro: 'Colegio', tipo: 'educadores' }];
      out.push(nota('Vínculos: con personas ya vinculadas'), vVinculos()); E.inv = { nombre: 'Luis', centro: 'Colegio', tipo: 'educadores' }; out.push(nota('Vínculos: al escribir el código de una invitación'), vVinculos()); E.inv = null; E.vinc = []; out.push(nota('Vínculos: cuando todavía no hay ninguno'), vVinculos());
      E.envios = [{ id: 'a', de: otro, para: id, de_nombre: 'Luis · Colegio', historia: { t: 'Vacuna' }, nota: 'Para el lunes', creado: hoy, recibido: null }, { id: 'b', de: id, para: otro, historia: { t: 'Dentista' }, nota: '', creado: hoy, recibido: hoy }, { id: 'c', de: id, para: otro, historia: { t: 'Dentista' }, nota: '', creado: hoy, recibido: null }];
      out.push(nota('Historias recibidas y enviadas'), vEnvios());
      const campos = camposQR().map(([k, t]) => ({ k, t, v: 'x' }));
      E.qrs = [{ id: 'q1', token: 't', titulo: 'Leo', datos: { campos }, para: [], caduca: null, anulado: false, creado: hoy }, { id: 'q2', token: 't', titulo: '', datos: { campos: [] }, para: Object.keys(LECT), caduca: '2020-01-01', anulado: false, creado: hoy }, { id: 'q3', token: 't', titulo: 'Leo', datos: { campos: [] }, para: [], caduca: hoy, anulado: true, creado: hoy }];
      E.lect = { q1: [{ lector_nombre: 'Luis', lector_centro: 'Comisaría', lector_tipo: 'policia', cuando: hoy }], q2: [{ lector_nombre: 'a', lector_centro: 'b', lector_tipo: '', cuando: hoy }, { lector_nombre: 'a', lector_centro: 'b', lector_tipo: '', cuando: hoy }] };
      out.push(nota('Leer un código'), vLeer(), nota('Tarjetas del inicio, según el perfil y la situación')); { const pa = window.PERFIL && PERFIL.actual, kk = ses; E.cargado = true; for (const k of ['tutores', 'sanitarios', 'todo']) { PERFIL.actual = () => k; E.qrs = []; out.push(atajoQR()); E.qrs = [{ id: 'q', caduca: null, anulado: false }]; E.lector = { estado: 'si' }; out.push(atajoQR()); E.qrs.push({ id: 'r', caduca: null, anulado: false }); E.lector = null; out.push(atajoQR()); ses = null; out.push(atajoQR()); ses = kk; } PERFIL.actual = pa; }
      ['Tienes {0} códigos activos.', 'Tú eliges qué datos enseña y quién lo puede leer.', 'Cargando…'].forEach(T); E.qrNuevo = false; out.push(nota('Códigos QR: la lista'), vQR()); E.qrNuevo = true; out.push(nota('Códigos QR: al crear uno'), vQR()); DURA.forEach((d) => T(d[1]));
      for (const l of [null, { estado: 'pedido', tipo: 'policia' }, { estado: 'si', tipo: 'bomberos' }, { estado: 'no', tipo: 'social' }]) { E.lector = l; out.push(nota('Profesional que quiere leer códigos: ' + (l ? ({ pedido: 'solicitud enviada', si: 'habilitado', no: 'denegada' })[l.estado] : 'sin solicitud')), vLector()); }
      E.esAdmin = true; E.admin = ['pedido', 'si', 'no'].map((estado, i) => ({ usuario: String(i), estado, nombre: 'Luis', centro: 'Comisaría', cargo: 'Agente', motivo: 'Atención al ciudadano', tipo: 'policia', correo: 'ejemplo@saacmed.com', pedido: hoy })); out.push(nota('Administración (solo Santi y Elena)'), vAdmin(), nota('Al leer un código: cargando, errores y resultado'));
      Q.tok = 'z'; for (const [est, e2, dat] of [['carga', '', null], ['error', 'no_habilitado', null], ['error', 'qr_otro_tipo', null], ['error', 'qr_no_valido', null], ['error', 'otro', null], ['ok', '', { titulo: 'Leo', datos: { campos }, creado: hoy }], ['ok', '', { titulo: 'Leo', datos: { campos }, creado: hoy, propio: true }]]) { Q.est = est; Q.err = e2; Q.dat = dat; out.push(localStorage.getItem(KM) === 'completo' ? vLeeQR('z') : ''); }
      bPaso = 1; out.push(nota('Bienvenida, pantalla 1'), vBienvenida()); bPaso = 2; out.push(nota('Bienvenida, pantalla 2'), vBienvenida(), nota('Avisos y nombres sueltos'));
      Object.values(MENS).forEach((m) => out.push(`<p>${m}</p>`)); Object.values(TIPOS).concat(Object.values(LECT)).forEach((m) => out.push(`<p>${m}</p>`));
      ['Hay dos copias distintas', 'Lo guardado en tu cuenta y lo que hay en este dispositivo no coinciden. ¿Con cuál te quedas? La otra se pierde.', 'Lo guardado en mi cuenta', 'Lo de este dispositivo', 'No se ha podido hacer. Comprueba la conexión e inténtalo otra vez.', 'Un momento…',
        'Invitación de SAAC Med', 'Para vincularte conmigo en SAAC Med, lee este código con la cámara del móvil o escribe el código en «Mi cuenta».', 'Código QR de SAAC Med', 'Solo lo pueden leer profesionales habilitados, con la cámara del móvil.', 'Compartir', 'Enviar a', 'Enviar', 'Enviada', 'No se pudo enviar', 'Nota (opcional)', 'Copiar un enlace', 'Cerrar', '¿Seguro?',
        'Este navegador no puede leer códigos desde la app. Lee el código con la cámara normal del móvil.', 'No se ve ningún código QR en esa foto. Prueba con otra más cerca y bien enfocada.', 'Ese código QR no es de SAAC Med.', 'No se ha podido abrir esa foto.', 'No se ha podido abrir la cámara. Da permiso a la cámara en el navegador o carga una foto del código.', 'Pon el código QR dentro del recuadro',
        'Para activar el modo completo tienes que marcar las dos casillas.', 'Escribe tu nombre.', 'Marca al menos un dato y comprueba que no está vacío.', 'Elige al menos un tipo de profesional, o marca «Todos».'].forEach(T);
    } finally { ses = g.ses; Object.keys(E).forEach((k) => delete E[k]); Object.assign(E, g.E); Object.assign(Q, g.Q); bPaso = g.b; }
    return out.join('');
  };

  // ---------- Enganche con la app ----------
  const V = C().V, inicio = V.inicio;
  // #cuenta/todas: todas las pantallas de la cuenta seguidas, con datos de ejemplo, para repasar los textos sin entrar
  V.cuenta = (a) => (a === 'todas' ? `<h1>Mi cuenta · todas las pantallas</h1><p class="sub" data-notr>Vista de repaso con datos de ejemplo. Los botones no hacen nada útil aquí.</p>` + NUBE._todas() : vCuenta());
  V.qr = vLeeQR;
  V.inv = (cod) => { E.codigo = (cod || '').toUpperCase(); E.inv = null; setTimeout(() => { location.hash = '#cuenta'; if (modo() !== 'completo') E.act = E.act || null; else if (E.cargado) NUBE._miraInvDirecto(); }, 0); return '<p class="sub">Abriendo la invitación…</p>'; };
  NUBE._miraInvDirecto = () => { if (E.codigo && dentro()) hacer('mira', async () => { const d = await rpc('ver_invitacion', { p_codigo: E.codigo }); if (!d) throw new Error('codigo_no_valido'); E.inv = d; }); };
  // En el inicio, lo del QR a mano: las familias crean, enseñan y gestionan su código; los profesionales lo leen.
  const botLeer = () => `<button class="btn pri" onclick="NUBE._camara()">${ICO.h('camera', 22)}Abrir la cámara</button><label class="btn">${ICO.h('image', 22)}Cargar una foto<input type="file" accept="image/*" hidden onchange="NUBE._foto(this)"></label>`;
  const errLeer = () => (E.leeErr ? `<p class="cta-err" role="alert">${esc(T(E.leeErr))}</p>` : '');
  function atajoQR() {
    const k = window.PERFIL ? PERFIL.actual() : '', fam = k === 'tutores', pro = ['educadores', 'sanitarios', 'seguridad', 'psicosocial'].includes(k);
    if (!dentro()) return `<div class="tarjeta cta cta-atajo"><span class="cta-av">${ICO.h('qr-code', 24)}</span><div class="cta-at"><b>${fam ? 'Mi código QR' : pro ? 'Leer un código QR' : 'Códigos QR'}</b><small>${fam ? 'Un código con los datos que tú elijas (teléfono, alergias, a quién llamar…) para que lo lea un profesional. Hace falta el modo completo.' : 'Para leer el código QR de una persona hace falta el modo completo y que tu cuenta esté habilitada.'}</small></div>
      <div class="fila"><button class="btn" onclick="location.hash='#cuenta'">${ICO.h('cloud', 22)}Activar el modo completo</button></div></div>`;
    if (!E.cargado) carga();
    const mio = () => { const act = (E.qrs || []).filter((q) => estadoQR(q) === 'activo'), n = act.length;
      return `<div class="tarjeta cta cta-atajo"><span class="cta-av">${ICO.h('qr-code', 24)}</span><div class="cta-at"><b>Mi código QR</b><small>${!E.cargado ? 'Cargando…' : n ? (n === 1 ? 'Tienes 1 código activo.' : T('Tienes {0} códigos activos.').replace('{0}', n)) + ' ' + T('Tú eliges qué datos enseña y quién lo puede leer.') : 'Un código con los datos que tú elijas (teléfono, alergias, a quién llamar…) para que lo lea un profesional.'}</small></div>
        <div class="fila">${n ? `<button class="btn pri" onclick="NUBE._verQR('${act[0].id}')">${ICO.h('eye', 22)}Enseñar mi código</button>` : ''}<button class="btn${n ? '' : ' pri'}" onclick="NUBE._irQR(true)">${ICO.h('plus', 22)}Crear un código</button><button class="btn" onclick="NUBE._irQR(false)">${ICO.h('pencil', 22)}Gestionar mis códigos</button></div></div>`; };
    const leer = () => `<div class="tarjeta cta cta-atajo"><span class="cta-av">${ICO.h('qr-code', 24)}</span><div class="cta-at"><b>Leer un código QR</b><small>${E.cargado && !(E.lector && E.lector.estado === 'si') ? 'Tu cuenta todavía no está habilitada para leer códigos de personas. Pídelo en «Mi cuenta».' : 'El código de una persona o una invitación de SAAC Med.'}</small>${errLeer()}</div><div class="fila">${botLeer()}${E.cargado && !(E.lector && E.lector.estado === 'si') ? `<button class="btn" onclick="location.hash='#cuenta'">${ICO.h('user-round', 22)}Ir a mi cuenta</button>` : ''}</div></div>`;
    return fam ? mio() : pro ? leer() : mio() + leer();
  }
  V.inicio = (a) => (!localStorage.getItem(KB) ? vBienvenida() : ((h) => { const i = h.indexOf('<div class="principal">'); return i < 0 ? h + atajoQR() : h.slice(0, i) + atajoQR() + h.slice(i); })(inicio(a)));
  if (['cuenta', 'qr', 'inv', 'inicio'].includes(vista())) C().pintar();
  if (dentro()) { carga().then(() => { if (E.codigo) NUBE._miraInvDirecto(); }); sincroniza().catch(() => {}); }
})();
