// SAAC Med · registro con correo electrónico (código de un solo uso, sin contraseña).
// Solo se guarda en el servidor el correo de la persona adulta que usa la app (Supabase Auth, proyecto propio de SAAC Med).
// Todo lo demás (personajes, fotos, historias, síntomas) sigue solo en el dispositivo.
// Apagado mientras URL y ANON estén vacíos: entonces la app funciona como antes, sin pedir registro.
(() => {
  const URL_SB = 'https://cythorbvvarqjnpzswfl.supabase.co';   // proyecto «saacmed» (Frankfurt, UE), cuenta propia de SAAC Med
  const ANON = 'sb_publishable_nuc7Whi9XuD0zPBRAdFy-w__76RJ2ZK';     // clave pública (publishable): es pública por diseño, no es un secreto
  // Interruptor: el registro solo se pide cuando haya SMTP propio (el correo de Supabase sin SMTP manda 2 por hora).
  const ENCENDIDO = true;
  const GOOGLE = true;  // «Entrar con Google»: se enciende cuando el proveedor Google esté configurado en Supabase
  const VERSION_POLITICA = '2 · 02-01-2027';
  const CLAVE = 'saac.registro';
  const activo = !!(URL_SB && ANON && ENCENDIDO);
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
  const T = (s) => (typeof window.T === 'function' ? window.T(s) : s);

  const politica = () => `
    <h2>Política de privacidad</h2>
    <p class="reg-mini">Versión ${VERSION_POLITICA}</p>
    <h3>Quién es responsable</h3>
    <p>SAAC Med es una app gratuita creada por <b>Elena Jiménez</b> y <b>Santiago Díaz Fandiño</b>, responsables del tratamiento. Contacto: <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a>.</p>
    <h3>Qué datos guardamos</h3>
    <p>Solo el <b>correo electrónico</b> de la persona adulta que se registra, la fecha de registro, la fecha en que aceptó esta política y el idioma de la app.</p>
    <p>Si entras con <b>Google</b>, Google nos facilita tu correo, tu nombre y tu foto de perfil; se guardan junto a tu cuenta, pero la app solo usa el correo. Google no recibe nada de lo que haces en SAAC Med.</p>
    <p><b>No guardamos nada de lo que creas en la app.</b> Los personajes, las fotos, las historias, los síntomas y los informes se quedan en tu dispositivo y nunca se envían a nuestros servidores. Por eso no tratamos datos de salud.</p>
    <h3>Para qué</h3>
    <p>Para darte acceso a la app, enviarte el código de entrada y, si hace falta, avisarte de cambios importantes (por ejemplo, de esta política). No enviamos publicidad y no vendemos ni cedemos tus datos a nadie. También nos sirve para saber cuántas familias y profesionales usan SAAC Med.</p>
    <h3>Base legal</h3>
    <p>Tu consentimiento, que das al registrarte (art. 6.1.a del RGPD), y la prestación del servicio que pides (art. 6.1.b).</p>
    <h3>Cuánto tiempo</h3>
    <p>Mientras tengas la cuenta. Si pides la baja, borramos tu correo en un plazo máximo de 30 días.</p>
    <h3>Quién nos ayuda</h3>
    <p>La app se publica en GitHub Pages (GitHub Inc.) y el registro funciona con Supabase, en servidores de la Unión Europea; el código de entrada se envía por un servicio de correo (Resend). Si eliges entrar con Google, Google (Google LLC) comprueba tu identidad. Son encargados del tratamiento que solo usan los datos para prestarnos el servicio. Si alguno trata datos fuera del Espacio Económico Europeo, lo hace con las garantías del RGPD (Marco de Privacidad de Datos UE-EE. UU. o cláusulas contractuales tipo).</p>
    <h3>Modo completo (opcional)</h3>
    <p>Por defecto la app funciona en <b>modo privado</b>: todo lo que creas se queda en tu dispositivo. Si tú activas el <b>modo completo</b> y das tu consentimiento expreso, guardamos además en nuestro servidor (Supabase, Unión Europea): tus personajes (con la foto de cara, si la pusiste), tus historias, la ficha para el médico y los informes de «¿Qué me pasa?»; tu nombre, el tipo de uso y tu centro de trabajo si eres profesional; tus vínculos con otras cuentas y las historias que os enviáis; y los códigos QR que crees, con los datos que tú elijas y el registro de quién los lee.</p>
    <p>Entre esos datos hay <b>datos de salud</b>. La base legal es tu consentimiento explícito (art. 9.2.a del RGPD), que puedes retirar cuando quieras: desde «Mi cuenta» vuelves al modo privado y borras todo lo guardado en el servidor. Cada cuenta solo puede leer lo suyo. Los datos no van cifrados de extremo a extremo: los dos responsables de SAAC Med tienen acceso técnico a la base de datos y solo la consultan para resolver una avería o a petición tuya.</p>
    <p>Un <b>código QR</b> solo lo pueden leer cuentas de profesionales que hemos habilitado una a una, del tipo que tú elijas, y mientras no caduque ni lo anules. Cada lectura queda registrada con el nombre y el centro de quien lee, y tú la ves. Para habilitar a un profesional guardamos su nombre, su centro, su puesto y su correo.</p>
    <h3>Vídeo con IA (opcional)</h3>
    <p>Si tú decides conectar tu propia cuenta de Google o de ElevenLabs para hacer vídeos, la imagen de los pasos que elijas se envía a ese servicio con tu clave, según sus propias condiciones. La app te lo pregunta siempre antes. Tu clave se guarda solo en tu dispositivo.</p>
    <h3>Menores</h3>
    <p>La cuenta es de una persona adulta (familia, tutor o profesional) o mayor de 14 años. Los niños y niñas usan la app con ella; no se les pide ningún dato.</p>
    <h3>Cookies</h3>
    <p>No usamos cookies de publicidad ni de seguimiento. La app guarda en el navegador (almacenamiento local) lo que necesitas para que funcione: tus personajes, tus historias y tu sesión.</p>
    <h3>Tus derechos</h3>
    <p>Puedes pedir el acceso, la rectificación, la supresión, la limitación, la portabilidad o la oposición, y retirar tu consentimiento cuando quieras, escribiendo a <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a>. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener">aepd.es</a>).</p>
    <h2>Aviso legal</h2>
    <p>SAAC Med es un apoyo para anticipar y comunicar; <b>no sustituye el consejo de profesionales sanitarios</b> ni sirve para diagnosticar. Es gratuita y se ofrece tal cual. © 2026 Elena Jiménez y Santiago Díaz.</p>`;

  const CSS = `<style id="reg-css">
    #reg{position:fixed;inset:0;z-index:100000;background:#eef7f6;overflow:auto;font-family:"Atkinson Hyperlegible",system-ui,sans-serif;color:#1A455E}
    #reg .reg-caja{max-width:460px;margin:6vh auto;background:#fff;border-radius:22px;padding:28px 24px;box-shadow:0 10px 40px rgba(26,69,94,.12)}
    #reg .reg-logo{display:flex;align-items:center;gap:12px;margin-bottom:8px}#reg .reg-logo img{width:56px;height:56px}
    #reg h1{font-size:26px;margin:0}#reg p{font-size:17px;line-height:1.45}#reg .reg-mini{font-size:14px;color:#5b7383}
    #reg input[type=email],#reg input[inputmode=numeric]{width:100%;box-sizing:border-box;font:inherit;font-size:20px;padding:14px;border:2px solid #b9d6d3;border-radius:14px;margin:8px 0}
    #reg input[inputmode=numeric]{letter-spacing:8px;text-align:center;font-size:28px}
    #reg label.reg-chk{display:flex;gap:10px;align-items:flex-start;font-size:16px;margin:10px 0}#reg label.reg-chk input{width:22px;height:22px;flex:none;margin-top:2px}
    #reg button.reg-btn{width:100%;font:inherit;font-size:19px;font-weight:700;border:0;border-radius:14px;padding:15px;background:#2C9697;color:#fff;margin-top:10px;cursor:pointer}
    #reg button.reg-btn[disabled]{opacity:.45}#reg button.reg-link{background:none;border:0;color:#2C9697;font:inherit;text-decoration:underline;cursor:pointer;padding:0}
    #reg .reg-err{color:#c0392b;font-weight:700}#reg .reg-pol{max-height:60vh;overflow:auto;border:1px solid #dbe8e7;border-radius:14px;padding:4px 16px;margin:10px 0}
    #reg .reg-pol h2{font-size:21px}#reg .reg-pol h3{font-size:17px;margin:14px 0 2px}#reg .reg-pol p{font-size:15px}
    #reg .reg-o{display:flex;align-items:center;gap:10px;margin:14px 0;color:#7a8b95;font-size:14px}
    #reg .reg-o:before,#reg .reg-o:after{content:"";flex:1;height:1px;background:#d6e2e6}
    #reg .reg-google{background:#fff!important;color:#1A455E!important;border:2px solid #d6e2e6!important;display:flex;align-items:center;justify-content:center;gap:10px}
  </style>`;

  let paso = 'correo', correo = '', error = '', enviando = false, verPol = false;
  function pinta() {
    let el = document.getElementById('reg');
    if (!el) { document.body.insertAdjacentHTML('beforeend', (document.getElementById('reg-css') ? '' : CSS) + '<div id="reg" role="dialog" aria-modal="true"></div>'); el = document.getElementById('reg'); }
    const cab = `<div class="reg-logo"><img src="img/marca/simbolo.png?v=2" alt=""><h1>SAAC <em>Med</em></h1></div>`;
    let h;
    if (verPol) h = `${cab}<div class="reg-pol">${politica()}</div><button class="reg-btn" onclick="REG._pol(false)">Volver</button>`;
    else if (paso === 'correo') h = `${cab}<p>Para usar SAAC Med, regístrate con tu correo electrónico. Es <b>gratis</b>. Te enviamos un código a tu correo para entrar.</p>
      <input type="email" id="reg-mail" autocomplete="email" placeholder="tu@correo.com" value="${correo.replace(/"/g, '&quot;')}">
      <label class="reg-chk"><input type="checkbox" id="reg-acepto"> <span>He leído y acepto la <button class="reg-link" onclick="REG._pol(true)">política de privacidad</button>.</span></label>
      <label class="reg-chk"><input type="checkbox" id="reg-edad"> <span>Soy una persona adulta (familia, tutor o profesional) o tengo más de 14 años.</span></label>
      ${error ? `<p class="reg-err">${error}</p>` : ''}
      <button class="reg-btn" ${enviando ? 'disabled' : ''} onclick="REG._enviar()">${enviando ? 'Enviando…' : 'Enviarme el código'}</button>
      ${GOOGLE ? `<div class="reg-o"><span>· · ·</span></div>
      <button class="reg-btn reg-google" onclick="REG._google()"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> Entrar con Google</button>` : ''}
      <p class="reg-mini">Solo guardamos tu correo. Lo que creas en la app se queda en tu dispositivo.</p>`;
    else h = `${cab}<p>Te hemos enviado un correo a:</p><p class="reg-mail-env" translate="no"><b>${correo.replace(/</g, '&lt;')}</b></p><p>Pulsa el enlace del correo o escribe aquí el código que trae. Si no lo ves, mira en «Spam» o «Promociones».</p>
      <input inputmode="numeric" id="reg-cod" maxlength="10" autocomplete="one-time-code" placeholder="······">
      ${error ? `<p class="reg-err">${error}</p>` : ''}
      <button class="reg-btn" ${enviando ? 'disabled' : ''} onclick="REG._verificar()">${enviando ? 'Comprobando…' : 'Entrar'}</button>
      <p class="reg-mini"><button class="reg-link" onclick="REG._volver()">Cambiar el correo o pedir otro código</button></p>`;
    el.innerHTML = `<div class="reg-caja">${h}</div>`;
    const f = el.querySelector('#reg-mail, #reg-cod'); if (f) f.focus();
  }
  async function pide(ruta, cuerpo) {
    const r = await fetch(URL_SB + '/auth/v1/' + ruta, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('Error ' + r.status));
    return j;
  }
  window.REG = {
    activo, politica, version: VERSION_POLITICA,
    sesion: () => leer(),
    // muestra la pantalla de registro (con prueba=true, aunque esté apagado: para ver cómo queda)
    mostrar(prueba) { if (activo || prueba) pinta(); },
    salir() { localStorage.removeItem(CLAVE); location.reload(); },
    _pol(v) { const m = document.getElementById('reg-mail'); if (m) correo = m.value.trim(); verPol = v; pinta(); },
    _google() {
      error = '';
      const m = document.getElementById('reg-mail'); if (m) correo = m.value.trim();
      if (!document.getElementById('reg-acepto').checked) error = T('Para seguir, acepta la política de privacidad.');
      else if (!document.getElementById('reg-edad').checked) error = T('La cuenta tiene que ser de una persona adulta o mayor de 14 años.');
      if (error || !activo) { if (!activo && !error) error = 'Registro sin configurar (modo de prueba).'; return pinta(); }
      localStorage.setItem('saac.consentimiento', JSON.stringify({ acepta_privacidad: new Date().toISOString(), version_politica: VERSION_POLITICA }));
      location.href = URL_SB + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + location.pathname);
    },
    _volver() { paso = 'correo'; error = ''; pinta(); },
    async _enviar() {
      correo = (document.getElementById('reg-mail').value || '').trim();
      error = '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) error = T('Escribe un correo válido.');
      else if (!document.getElementById('reg-acepto').checked) error = T('Para seguir, acepta la política de privacidad.');
      else if (!document.getElementById('reg-edad').checked) error = T('La cuenta tiene que ser de una persona adulta o mayor de 14 años.');
      if (error || !activo) { if (!activo && !error) error = 'Registro sin configurar (modo de prueba).'; return pinta(); }
      enviando = true; pinta();
      try {
        await pide('otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { email: correo, create_user: true, data: { acepta_privacidad: new Date().toISOString(), version_politica: VERSION_POLITICA, idioma: localStorage.getItem('saac.lang') || 'es' } });
        paso = 'codigo';
      } catch (e) { error = T('No se ha podido enviar el código. Inténtalo de nuevo en unos minutos.') + ' (' + e.message + ')'; }
      enviando = false; pinta();
    },
    async _verificar() {
      const cod = (document.getElementById('reg-cod').value || '').replace(/\D/g, '');
      error = '';
      if (cod.length < 6 || cod.length > 10) { error = T('Revisa el código: son las cifras que vienen en el correo.'); return pinta(); }
      enviando = true; pinta();
      try {
        const j = await pide('verify', { type: 'email', email: correo, token: cod });
        localStorage.setItem(CLAVE, JSON.stringify({ correo, id: j.user && j.user.id, desde: new Date().toISOString(), politica: VERSION_POLITICA }));
        if (j.access_token && j.refresh_token) localStorage.setItem('saac.sesion', JSON.stringify({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, id: j.user && j.user.id, correo })); // para el modo completo (opcional)
        const el = document.getElementById('reg'); if (el) el.remove();
        if (window.CUENTA) CUENTA.evento('registro');
      } catch (e) { error = T('El código no es correcto o ha caducado.'); enviando = false; pinta(); return; }
      enviando = false;
    },
  };
  // Si se entra por el enlace del correo, Supabase vuelve con #access_token=…: se comprueba y se guarda la sesión.
  async function desdeEnlace() {
    const h = new URLSearchParams(location.hash.slice(1));
    const tok = h.get('access_token');
    if (!tok || !URL_SB) return false;
    try {
      const r = await fetch(URL_SB + '/auth/v1/user', { headers: { apikey: ANON, Authorization: 'Bearer ' + tok } });
      const u = await r.json();
      if (r.ok && u.email) localStorage.setItem(CLAVE, JSON.stringify({ correo: u.email, id: u.id, desde: new Date().toISOString(), politica: VERSION_POLITICA }));
      if (r.ok && u.email && h.get('refresh_token')) localStorage.setItem('saac.sesion', JSON.stringify({ at: tok, rt: h.get('refresh_token'), exp: Date.now() + (+h.get('expires_in') || 3600) * 1000, id: u.id, correo: u.email }));
    } catch (e) { /* nada */ }
    history.replaceState(null, '', location.pathname + '#inicio');
    return !!leer();
  }
  desdeEnlace().then((ok) => { const el = document.getElementById('reg'); if (ok && el) el.remove(); });
  if (activo && !leer() && !/access_token=/.test(location.hash)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pinta); else pinta();
  }
})();
