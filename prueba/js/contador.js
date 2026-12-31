// Contador de uso anónimo (GoatCounter: sin cookies ni datos personales).
// Solo cuenta qué pantallas se abren y tres acciones; nunca nombres, fotos ni nada de lo que la familia escribe.
// Apagado mientras CUENTA esté vacío. Para encenderlo: CUENTA = 'nombre-de-la-cuenta-en-goatcounter'.
(() => {
  const CUENTA = '';
  const local = /^(localhost|127\.|192\.168\.|100\.)/.test(location.hostname) || location.protocol === 'file:';
  const activo = !!CUENTA && !local;
  const cola = [];
  const enviar = (o) => { if (!activo) return; if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(o); else cola.push(o); };
  window.CUENTA = {
    pantalla() { enviar({ path: '/' + ((location.hash.slice(1) || 'inicio').split('/')[0]) }); },
    evento(nombre) { enviar({ path: nombre, title: nombre, event: true }); },
  };
  if (!activo) return;
  window.goatcounter = { no_onload: true };
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = `https://${CUENTA}.goatcounter.com/count`;
  s.onload = () => { CUENTA.pantalla(); while (cola.length) window.goatcounter.count(cola.shift()); };
  document.head.appendChild(s);
  addEventListener('hashchange', () => CUENTA.pantalla());
})();
