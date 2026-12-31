// SAAC Med · pantalla para el paciente: deja a la vista solo lo que la persona tiene que tocar (sin menús ni ajustes)
// y a pantalla completa. Para salir hay que mantener pulsado el candado dos segundos: no se sale por error.
(function () {
  const K = 'saac.paciente';
  const base = () => sessionStorage.getItem(K) || '';
  const vistaDe = (h) => (h || location.hash).slice(1).split('/')[0] || 'inicio';
  let t = null;

  function candado() {
    if (document.getElementById('pac-candado')) return;
    const b = document.createElement('button');
    b.id = 'pac-candado'; b.type = 'button'; b.className = 'no-imprimir';
    b.setAttribute('aria-label', 'Mantén pulsado para salir de la pantalla del paciente');
    b.innerHTML = `${ICO.h('lock', 22)}<span>Mantén pulsado para salir</span><i></i>`;
    const suelta = () => { clearTimeout(t); b.classList.remove('pulsando'); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('pulsando'); clearTimeout(t); t = setTimeout(() => { suelta(); PAC.salir(); }, 2000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, suelta));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    document.body.appendChild(b);
  }

  window.PAC = {
    activo: () => !!base(),
    // botón para ponerlo en pantalla (lo pintan las vistas que lo admiten)
    boton: (texto = 'Pantalla para el paciente') => (base() ? '' : `<button class="btn pac-entrar no-imprimir" onclick="PAC.entrar()">${ICO.h('monitor', 22)}${texto}</button>`),
    entrar() {
      sessionStorage.setItem(K, vistaDe());
      document.body.classList.add('modo-paciente'); candado();
      document.documentElement.requestFullscreen?.().catch(() => {});
      window.ANTCORE && ANTCORE.pintar(); scrollTo(0, 0);
    },
    salir() {
      sessionStorage.removeItem(K);
      document.body.classList.remove('modo-paciente');
      const b = document.getElementById('pac-candado'); if (b) b.remove();
      if (document.fullscreenElement && !document.getElementById('rep').classList.contains('abierto')) document.exitFullscreen?.();
      window.ANTCORE && ANTCORE.pintar();
    },
    // después de pintar cada vista
    pintado(v) {
      if (base()) return;
      if (v === 'sintomas') { const app = document.getElementById('app'), h = app && app.querySelector('.sint-acc'); if (h && !h.querySelector('.pac-entrar')) h.insertAdjacentHTML('afterbegin', PAC.boton()); }
    },
  };
  // en la pantalla del paciente no se puede ir a otra parte de la app
  addEventListener('hashchange', () => { const b = base(); if (b && vistaDe() !== b) location.hash = '#' + b; });
  if (base()) { document.body.classList.add('modo-paciente'); candado(); if (vistaDe() !== base()) location.hash = '#' + base(); }
})();
