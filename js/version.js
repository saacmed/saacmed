// SAAC Med · dos versiones en la misma web: la consolidada (raíz) y la de prueba (carpeta prueba/).
// Solo las personas de la lista de abajo ven la elección al abrir; el resto entra siempre a la consolidada.
// La lista guarda la huella (SHA-256) del correo, no el correo. Ojo: esto esconde la puerta, no la cierra con llave.
(() => {
  const PROBADORES = ['48d4aca1b8a3a32a52e41f1edb4645d4e9201bc36eb69e7dee5cbcb62cc54fe4', '1c4d8552eadac93506e2fba6bf7bad1967413964e2ac17197a1fa1bc9baf1f47'];
  const K = 'saac.version';
  const enPrueba = /\/prueba\//.test(location.pathname);
  const enWeb = /(^|\.)saacmed\.com$/.test(location.hostname) || localStorage.getItem('saac.version.local') === '1';
  if (!enWeb || !(window.crypto && crypto.subtle)) return;
  const correo = () => { try { return ((JSON.parse(localStorage.getItem('saac.registro') || 'null') || {}).correo || '').trim().toLowerCase(); } catch (e) { return ''; } };
  const huella = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const probador = async () => { const c = correo(); return !!c && PROBADORES.includes(await huella(c)); };
  const css = () => { if (document.getElementById('ver-css')) return; const s = document.createElement('style'); s.id = 'ver-css';
    s.textContent = `#ver-capa{position:fixed;inset:0;z-index:5000;background:#eef4f6;display:flex;align-items:center;justify-content:center;padding:20px;font-family:inherit}
#ver-capa .ver-caja{background:#fff;border-radius:26px;padding:28px;max-width:640px;width:100%;box-shadow:0 12px 40px #0002;text-align:center}
#ver-capa h1{margin:0 0 6px;font-size:28px;color:#12305c}#ver-capa p{margin:0 0 18px;color:#51606e;font-size:17px}
#ver-capa .ver-ops{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media (max-width:520px){#ver-capa .ver-ops{grid-template-columns:1fr}}
#ver-capa button{font:inherit;font-size:20px;font-weight:800;border-radius:20px;padding:22px 14px;border:3px solid #2c9697;background:#2c9697;color:#fff;cursor:pointer}
#ver-capa button small{display:block;font-size:14px;font-weight:500;margin-top:6px;opacity:.9}
#ver-capa button.ver-p{background:#fff7e6;border-color:#e0a030;color:#7a4b00}
#ver-aviso{position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:95;display:flex;gap:10px;align-items:center;background:#fff7e6;border:2px solid #e0a030;color:#7a4b00;border-radius:999px;padding:4px 12px;font-size:14px;font-weight:700;box-shadow:0 2px 8px #0002;white-space:nowrap}
#ver-aviso a{color:#7a4b00;font-weight:600}body.modo-paciente #ver-aviso{display:none}@media print{#ver-aviso,#ver-capa{display:none}}`;
    document.head.appendChild(s); };
  const raiz = () => location.pathname.replace(/prueba\/.*$/, '');

  async function mira() {
    const es = await probador();
    if (enPrueba) {
      if (!es) { if (!correo()) return false; location.replace(raiz()); return true; } // sin sesión todavía se espera; con sesión y fuera de la lista, a la consolidada
      sessionStorage.setItem(K, 'prueba');
      if (!/^PRUEBA/.test(document.title)) document.title = 'PRUEBA · ' + document.title;
      if (!document.getElementById('ver-aviso')) { css(); const a = document.createElement('div'); a.id = 'ver-aviso';
        a.innerHTML = `<b>VERSIÓN DE PRUEBA</b> <a href="${raiz()}?t=${Date.now()}" onclick="sessionStorage.setItem('${K}','consolidada')">Ir a la consolidada</a>`; document.body.appendChild(a); }
      return true;
    }
    if (!es) return !!correo();                                     // con sesión y fuera de la lista: nada que hacer
    if (sessionStorage.getItem(K) === 'consolidada') return true;
    if (!document.getElementById('ver-capa')) { css(); const d = document.createElement('div'); d.id = 'ver-capa';
      d.innerHTML = `<div class="ver-caja"><h1>SAAC Med</h1><p>¿Qué versión quieres abrir?</p><div class="ver-ops">
        <button type="button" id="ver-c">Versión consolidada<small>La que usa todo el mundo</small></button>
        <button type="button" id="ver-p" class="ver-p">Versión de prueba<small>Lo nuevo, sin revisar</small></button></div></div>`;
      document.body.appendChild(d);
      d.querySelector('#ver-c').onclick = () => { sessionStorage.setItem(K, 'consolidada'); d.remove(); };
      // la dirección lleva la hora para que el navegador no enseñe una copia guardada
      d.querySelector('#ver-p').onclick = () => { sessionStorage.setItem(K, 'prueba'); location.href = location.pathname.replace(/[^/]*$/, '') + 'prueba/?t=' + Date.now() + '#inicio'; }; }
    return true;
  }
  // el registro puede terminar después de cargar la página: se mira cada poco hasta que haya sesión
  const t = setInterval(async () => { if (await mira()) clearInterval(t); }, 1500);
  mira().then((ok) => { if (ok) clearInterval(t); });
})();
