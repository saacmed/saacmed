// SAAC Med · registro con correo electrónico (código de 6 cifras, sin contraseña).
// Solo se guarda en el servidor el correo de la persona adulta que usa la app (Supabase Auth, proyecto propio de SAAC Med).
// Todo lo demás (personajes, fotos, historias, síntomas) sigue solo en el dispositivo.
// Apagado mientras URL y ANON estén vacíos: entonces la app funciona como antes, sin pedir registro.
(() => {
  const URL_SB = '';   // p. ej. 'https://xxxx.supabase.co' (proyecto de SAAC Med, región UE)
  const ANON = '';     // clave pública «anon» del proyecto (es pública por diseño; no es un secreto)
  const VERSION_POLITICA = '1 · 28-12-2026';
  const CLAVE = 'saac.registro';
  const activo = !!(URL_SB && ANON);
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } };
  const T = (s) => (typeof window.T === 'function' ? window.T(s) : s);

  const politica = () => `
    <h2>Política de privacidad</h2>
    <p class="reg-mini">Versión ${VERSION_POLITICA}</p>
    <h3>Quién es responsable</h3>
    <p>SAAC Med es una app gratuita creada por <b>Elena Jiménez</b> y <b>Santiago Díaz Fandiño</b>, responsables del tratamiento. Contacto: <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a>.</p>
    <h3>Qué datos guardamos</h3>
    <p>Solo el <b>correo electrónico</b> de la persona adulta que se registra, la fecha de registro, la fecha en que aceptó esta política y el idioma de la app.</p>
    <p><b>No guardamos nada de lo que creas en la app.</b> Los personajes, las fotos, las historias, los síntomas y los informes se quedan en tu dispositivo y nunca se envían a nuestros servidores. Por eso no tratamos datos de salud.</p>
    <h3>Para qué</h3>
    <p>Para darte acceso a la app, enviarte el código de entrada y, si hace falta, avisarte de cambios importantes (por ejemplo, de esta política). No enviamos publicidad y no vendemos ni cedemos tus datos a nadie. También nos sirve para saber cuántas familias y profesionales usan SAAC Med.</p>
    <h3>Base legal</h3>
    <p>Tu consentimiento, que das al registrarte (art. 6.1.a del RGPD), y la prestación del servicio que pides (art. 6.1.b).</p>
    <h3>Cuánto tiempo</h3>
    <p>Mientras tengas la cuenta. Si pides la baja, borramos tu correo en un plazo máximo de 30 días.</p>
    <h3>Quién nos ayuda</h3>
    <p>La app se publica en GitHub Pages (GitHub Inc.) y el registro funciona con Supabase, en servidores de la Unión Europea; el código de entrada se envía por un servicio de correo. Son encargados del tratamiento que solo usan los datos para prestarnos el servicio. Si alguno trata datos fuera del Espacio Económico Europeo, lo hace con las garantías del RGPD (Marco de Privacidad de Datos UE-EE. UU. o cláusulas contractuales tipo).</p>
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
  </style>`;

  let paso = 'correo', correo = '', error = '', enviando = false, verPol = false;
  function pinta() {
    let el = document.getElementById('reg');
    if (!el) { document.body.insertAdjacentHTML('beforeend', (document.getElementById('reg-css') ? '' : CSS) + '<div id="reg" role="dialog" aria-modal="true"></div>'); el = document.getElementById('reg'); }
    const cab = `<div class="reg-logo"><img src="img/marca/simbolo.png?v=2" alt=""><h1>SAAC <em>Med</em></h1></div>`;
    let h;
    if (verPol) h = `${cab}<div class="reg-pol">${politica()}</div><button class="reg-btn" onclick="REG._pol(false)">Volver</button>`;
    else if (paso === 'correo') h = `${cab}<p>Para usar SAAC Med, regístrate con tu correo electrónico. Es <b>gratis</b> y no hace falta contraseña: te enviamos un código.</p>
      <input type="email" id="reg-mail" autocomplete="email" placeholder="tu@correo.com" value="${correo.replace(/"/g, '&quot;')}">
      <label class="reg-chk"><input type="checkbox" id="reg-acepto"> <span>He leído y acepto la <button class="reg-link" onclick="REG._pol(true)">política de privacidad</button>.</span></label>
      <label class="reg-chk"><input type="checkbox" id="reg-edad"> <span>Soy una persona adulta (familia, tutor o profesional) o tengo más de 14 años.</span></label>
      ${error ? `<p class="reg-err">${error}</p>` : ''}
      <button class="reg-btn" ${enviando ? 'disabled' : ''} onclick="REG._enviar()">${enviando ? 'Enviando…' : 'Enviarme el código'}</button>
      <p class="reg-mini">Solo guardamos tu correo. Lo que creas en la app se queda en tu dispositivo.</p>`;
    else h = `${cab}<p>Te hemos enviado un código de 6 cifras a <b>${correo.replace(/</g, '&lt;')}</b>. Escríbelo aquí. Si no lo ves, mira en «Spam» o «Promociones».</p>
      <input inputmode="numeric" id="reg-cod" maxlength="6" autocomplete="one-time-code" placeholder="······">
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
        await pide('otp', { email: correo, create_user: true, data: { acepta_privacidad: new Date().toISOString(), version_politica: VERSION_POLITICA, idioma: localStorage.getItem('saac.lang') || 'es' } });
        paso = 'codigo';
      } catch (e) { error = T('No se ha podido enviar el código. Inténtalo de nuevo en unos minutos.') + ' (' + e.message + ')'; }
      enviando = false; pinta();
    },
    async _verificar() {
      const cod = (document.getElementById('reg-cod').value || '').replace(/\D/g, '');
      error = '';
      if (cod.length !== 6) { error = T('El código tiene 6 cifras.'); return pinta(); }
      enviando = true; pinta();
      try {
        const j = await pide('verify', { type: 'email', email: correo, token: cod });
        localStorage.setItem(CLAVE, JSON.stringify({ correo, id: j.user && j.user.id, desde: new Date().toISOString(), politica: VERSION_POLITICA }));
        const el = document.getElementById('reg'); if (el) el.remove();
        if (window.CUENTA) CUENTA.evento('registro');
      } catch (e) { error = T('El código no es correcto o ha caducado.'); enviando = false; pinta(); return; }
      enviando = false;
    },
  };
  if (activo && !leer()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pinta); else pinta();
  }
})();
