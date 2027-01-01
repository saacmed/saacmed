// SAAC Med · idiomas (español, inglés, francés, portugués, alemán).
// La app se escribe en español; este módulo traduce lo que sale en pantalla con un diccionario por idioma
// (i18n/<idioma>.json). Los nombres de las personas y de los hospitales no se traducen: se guardan como {0}, {1}…
// y se vuelven a poner en su sitio. Los números, igual. Lo que no esté en el diccionario se queda en español.
(function () {
  const LANGS = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português', de: 'Deutsch' };
  const Y = { es: ' y ', en: ' and ', fr: ' et ', pt: ' e ', de: ' und ' };
  let lang = localStorage.getItem('saac.lang') || 'es';
  if (!LANGS[lang]) lang = 'es';
  const recoger = localStorage.getItem('saac.recoger') === '1';
  let D = {}, NOM = {};
  if (lang !== 'es') {
    try {
      const x = new XMLHttpRequest(); x.open('GET', `i18n/${lang}.json?v=45`, false); x.send();
      if (x.status === 200) { const j = JSON.parse(x.responseText); D = j.textos || {}; NOM = j.nombres || {}; }
    } catch (e) { D = {}; }
  }
  document.documentElement.lang = lang;

  // Nombres por defecto que la app pone en las frases (se traducen aunque vayan como {n})
  const NOMBRES_ES = ['La médica', 'El médico', 'La enfermera', 'El enfermero', 'Mamá', 'Papá', 'Abuela', 'Abuelo', 'Peque', 'El niño', 'La niña', 'El chico', 'La chica', 'La persona joven', 'El paciente', 'La paciente', 'La persona', 'Mi historia', 'Centro de salud', 'La oculista', 'El oculista'];
  const INLINE = new Set(['B', 'I', 'EM', 'STRONG', 'SMALL', 'A', 'BR', 'U', 'SUP', 'SUB', 'MARK', 'CODE']);
  const SALTA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'NOSCRIPT']);
  const ATR = ['title', 'aria-label', 'placeholder', 'alt'];
  const LETRA = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]{2,}/;

  // valores que cambian (nombres de personas, hospitales, títulos de historias)
  let dinCache = null, dinT = 0;
  function dinamicos() {
    return base().concat(typeof window.I18N_NOMBRES === 'function' ? window.I18N_NOMBRES() : []).sort((a, b) => b.length - a.length); // nombres fijos de otros módulos (personajes del cuento): sin caché, cambian con la pantalla
  }
  function base() {
    if (dinCache && Date.now() - dinT < 1500) return dinCache;
    const v = new Set(NOMBRES_ES);
    try {
      const st = window.ANTST && window.ANTST();
      if (st) {
        (st.personas || []).forEach((p) => p.nombre && v.add(p.nombre.trim()));
        (st.historias || []).forEach((h) => h.titulo && v.add(h.titulo.trim()));
        if (window.HOSP) (HOSP.todos ? HOSP.todos(st) : HOSP.LISTA).forEach((h) => h.nombre && v.add(h.nombre));
        (st.hospPropios || []).forEach((h) => { if (h.nombre) v.add(h.nombre); if (h.ciudad) v.add(h.ciudad); });
      }
      if (window.HOSP) HOSP.LISTA.forEach((h) => { v.add(h.nombre); });
    } catch (e) { /* nada */ }
    dinCache = [...v].filter((s) => s && s.length > 1).sort((a, b) => b.length - a.length);
    dinT = Date.now();
    return dinCache;
  }
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // «Jesús y Mamá salen de casa.» → { clave: '{0} salen de casa.', vals: [{lista:['Jesús','Mamá']}] }
  function normalizar(s) {
    const vals = [];
    let t = s;
    const marca = (v) => { vals.push(v); return `\u0001${vals.length - 1}\u0002`; };
    t = t.replace(/\d+(?:[.,:]\d+)*/g, (m) => marca({ num: m })); // primero los números (luego las marcas llevan cifras)
    for (const d of dinamicos()) {
      if (t.indexOf(d) < 0) continue;
      t = t.replace(new RegExp(`(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])${escRe(d)}(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])`, 'g'), (m, pre) => pre + marca({ n: d }));
    }
    // listas de nombres: «A y B», «A, B y C» → un solo hueco
    t = t.replace(/\u0001(\d+)\u0002(?:(?:, | y )\u0001\d+\u0002)+/g, (m) => {
      const ids = [...m.matchAll(/\u0001(\d+)\u0002/g)].map((x) => +x[1]);
      if (!ids.every((i) => vals[i].n)) return m;
      return marca({ lista: ids.map((i) => vals[i].n) });
    });
    // numerar los huecos que quedan en orden de aparición
    const usados = [];
    const clave = t.replace(/\u0001(\d+)\u0002/g, (m, i) => { usados.push(vals[+i]); return `{${usados.length - 1}}`; });
    return { clave, vals: usados };
  }
  const nombre = (n) => NOM[n] || n;
  function rellenar(tr, vals) {
    return tr.replace(/\{(\d+)\}/g, (m, i) => {
      const v = vals[+i]; if (!v) return m;
      if (v.num) return lang === 'en' ? v.num.replace(',', '.') : v.num;
      if (v.lista) { const l = v.lista.map(nombre); return l.length > 1 ? l.slice(0, -1).join(', ') + (Y[lang] || ' y ') + l[l.length - 1] : l[0]; }
      return nombre(v.n);
    });
  }
  const vistas = new Map(); // claves vistas (modo recoger)
  function anota(clave, ctx) { if (recoger && clave && LETRA.test(clave) && !vistas.has(clave)) vistas.set(clave, ctx || ''); }
  function traduce(s, ctx) {
    if (!s || !LETRA.test(s)) return null;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const cuerpo = m[2].replace(/\s+/g, ' ');
    const { clave, vals } = normalizar(cuerpo);
    anota(clave, ctx);
    if (lang === 'es') return null;
    let tr = D[clave];
    if (tr == null && clave === '{0}' && vals[0] && vals[0].n && NOM[vals[0].n]) tr = '{0}'; // nombre por defecto suelto («Mamá»)
    if (tr == null) return null;
    return m[1] + rellenar(tr, vals) + m[3];
  }
  window.T = (s) => traduce(s) ?? s; // para textos que se montan en JS (alertas, títulos…)

  // ---------- recorrer el DOM ----------
  const hecho = new WeakSet();
  const soloInline = (el) => { for (const c of el.childNodes) { if (c.nodeType === 1 && (!INLINE.has(c.tagName) || !soloInline(c))) return false; } return true; };
  const tieneTexto = (el) => LETRA.test(el.textContent || '');
  function unidad(el) {
    // «✏️ Son <b>bocetos</b>: la fachada…» → se traduce entera, con sus etiquetas
    const abre = [];
    const html = el.innerHTML.replace(/<([a-z]+)(\s[^>]*)?>/gi, (m, tag) => { abre.push(m); return `<${tag.toLowerCase()}>`; }).replace(/<\/([a-z]+)>/gi, (m, tag) => `</${tag.toLowerCase()}>`).replace(/&nbsp;/g, ' ');
    const tr = traduce(html, el.tagName);
    if (tr == null) return;
    let k = 0;
    el.innerHTML = tr.replace(/<([a-z]+)>/g, (m) => abre[k++] || m);
  }
  function recorrer(nodo) {
    if (nodo.nodeType === 3) {
      if (hecho.has(nodo)) return;
      const tr = traduce(nodo.nodeValue, nodo.parentNode && nodo.parentNode.tagName);
      if (tr != null) nodo.nodeValue = tr;
      hecho.add(nodo);
      return;
    }
    if (nodo.nodeType !== 1 || SALTA.has(nodo.tagName)) return;
    if (nodo.closest && nodo.closest('[data-notr]')) return;
    for (const a of ATR) {
      const v = nodo.getAttribute && nodo.getAttribute(a);
      if (v && !(nodo.__trA && nodo.__trA[a] === v)) { const tr = traduce(v, '@' + a); if (tr != null) nodo.setAttribute(a, tr); (nodo.__trA = nodo.__trA || {})[a] = nodo.getAttribute(a); }
    }
    if (hecho.has(nodo)) return;
    const hijosEl = [...nodo.children];
    if (hijosEl.length && !INLINE.has(nodo.tagName) && nodo.namespaceURI === 'http://www.w3.org/1999/xhtml' && soloInline(nodo) && tieneTexto(nodo)) {
      unidad(nodo); hecho.add(nodo);
      nodo.querySelectorAll('*').forEach((x) => hecho.add(x));
      for (const t of nodo.childNodes) if (t.nodeType === 3) hecho.add(t);
      return;
    }
    for (const c of [...nodo.childNodes]) recorrer(c);
  }
  let obs = null;
  function pasar(raiz) {
    if (obs) obs.disconnect();
    try { recorrer(raiz); } finally { if (obs) obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR }); }
  }
  function arrancar() {
    if (lang === 'es' && !recoger) return;
    obs = new MutationObserver((ms) => {
      const raices = new Set();
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach((n) => raices.add(n));
        else if (m.type === 'characterData') { hecho.delete(m.target); raices.add(m.target); }
        else raices.add(m.target);
      }
      obs.disconnect();
      try { raices.forEach((n) => { if (n.isConnected) recorrer(n); }); } finally { obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR }); }
    });
    pasar(document.body);
    const t = traduce(document.title); if (t) document.title = t;
  }
  const marcaBoton = () => { const b = document.getElementById('bidioma-t'); if (b) b.textContent = lang.toUpperCase(); };
  document.addEventListener('DOMContentLoaded', marcaBoton);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();

  // ---------- elegir idioma ----------
  function elegir() {
    const ya = document.getElementById('idiomas'); if (ya) { ya.remove(); return; }
    const d = document.createElement('div');
    d.id = 'idiomas'; d.setAttribute('data-notr', '');
    d.innerHTML = `<div class="idi-caja" role="dialog" aria-label="Idioma · Language">${Object.entries(LANGS).map(([k, t]) => `<button class="${k === lang ? 'sel' : ''}" onclick="I18N.pon('${k}')"><b>${k.toUpperCase()}</b> ${t}</button>`).join('')}</div>`;
    d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
    document.body.appendChild(d);
  }
  function pon(k) { localStorage.setItem('saac.lang', k); location.reload(); }
  window.I18N = { lang: () => lang, LANGS, elegir, pon, claves: () => Object.fromEntries(vistas), traduce, normalizar,
    // con «recoger» encendido y un idioma puesto: lo que ha salido en pantalla y no está en el diccionario de ese idioma
    faltan: () => [...vistas.keys()].filter((k) => D[k] == null && k.replace(/\{\d+\}|<[^>]+>|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '').length > 1) };
})();
