// SAAC Med · ficha para el médico («pasaporte de salud»): la familia o la propia persona la rellena una vez
// y sale en todos los informes. Vale para cualquier edad. Se queda en este dispositivo (dentro del personaje: p.med).
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // Capa a pantalla completa para documentos que se enseñan e imprimen (ficha, denuncia, hojas de los protocolos).
  window.DOC = {
    abrir(html, cls = '') {
      let o = document.getElementById('capa-doc');
      if (!o) { o = document.createElement('div'); o.id = 'capa-doc'; document.body.appendChild(o); }
      o.className = 'abierta ' + cls; o.innerHTML = html; o.scrollTop = 0; document.body.classList.add('con-doc');
    },
    cerrar() { const o = document.getElementById('capa-doc'); if (o) { o.className = ''; o.innerHTML = ''; } document.body.classList.remove('con-doc'); },
    barra: (extra = '') => `<div class="doc-acc no-imprimir">${extra}<button class="btn" onclick="window.print()">${ICO.h('printer', 22)}Imprimir o guardar PDF</button><button class="btn" onclick="DOC.cerrar()">${ICO.h('x', 22)}Cerrar</button></div>`,
  };

  // [clave, título, ayuda, ¿área de texto?]
  const BLOQUES = [
    ['Quién soy', 'user-round', [
      ['nac', 'Fecha de nacimiento', '', 0],
      ['llamar', 'A quién llamar', 'Nombre, parentesco y teléfono', 0],
      ['decide', 'Quién me acompaña en las decisiones', 'Por ejemplo: decido yo con apoyo de mi hermana; tutela de mis padres…', 0],
    ]],
    ['Mi salud', 'heart-pulse', [
      ['diag', 'Diagnósticos', 'Por ejemplo: TEA, epilepsia, diabetes, demencia…', 1],
      ['alerg', 'Alergias', 'Medicamentos, alimentos, látex… o «ninguna conocida»', 0],
      ['medic', 'Medicación habitual', 'Nombre, dosis y hora', 1],
      ['imp', 'Importante que se sepa', 'Marcapasos, crisis, dificultad para tragar, dieta, riesgo de caídas…', 1],
      ['ayudas', 'Ayudas que uso', 'Gafas, audífonos, silla de ruedas, comunicador, prótesis…', 0],
    ]],
    ['Cómo me comunico', 'message-circle', [
      ['com', 'Cómo me comunico y qué entiendo', 'Por ejemplo: entiendo frases cortas; uso pictogramas, gestos, lengua de signos, tablet; leo; no hablo…', 1],
      ['sino', 'Cómo digo «sí» y «no»', 'Con la cabeza, con la mano, con la mirada, con una palabra…', 0],
      ['dolor', 'Cómo se nota que me duele', 'Lo digo, lo señalo, me quedo quieto, grito, me golpeo, dejo de comer…', 1],
    ]],
    ['Qué me ayuda', 'hand-heart', [
      ['calma', 'Qué me calma', 'Mi música, un objeto, que me expliquen antes, que esté mi acompañante, esperar fuera…', 1],
      ['altera', 'Qué me altera o me da miedo', 'Ruido, luces, esperar, que me toquen sin avisar, las agujas, las batas…', 1],
      ['explor', 'Cómo explorarme mejor', 'Avisar antes de tocar, enseñar el aparato, ir despacio, hablarme a mí, dejarme mirar…', 1],
    ]],
  ];
  const CAMPOS = BLOQUES.flatMap((b) => b[2]);
  const persona = (id) => { const c = C(); return (id && c.persona(id)) || c.persona(c.st.protaId) || c.st.personas[0]; };
  const nombreDe = (p) => (p.nombre || '').trim() || 'Sin nombre';
  const edadTxt = (m, p) => {
    if (m.nac) { const n = new Date(m.nac), h = new Date(); if (!isNaN(n)) { let a = h.getFullYear() - n.getFullYear(); if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) a--; return a >= 2 ? `${a} años` : `${Math.max(0, (h.getFullYear() - n.getFullYear()) * 12 + h.getMonth() - n.getMonth())} meses`; } }
    return ((AV.OPC.edad.find((y) => y[0] === p.edad) || [])[1] || '');
  };

  function vista(id) {
    const c = C(), p = persona(id), m = p.med || {};
    const protas = c.st.personas.filter((x) => x.papel === 'prota');
    const campo = ([k, t, ph, area]) => `<label class="med-campo"><span>${t}</span>${area ? `<textarea rows="2" placeholder="${esc(ph)}" oninput="FICHA.pon('${p.id}','${k}',this.value)">${esc(m[k] || '')}</textarea>` : `<input type="${k === 'nac' ? 'date' : 'text'}" placeholder="${esc(ph)}" value="${esc(m[k] || '')}" oninput="FICHA.pon('${p.id}','${k}',this.value)">`}</label>`;
    const llenos = CAMPOS.filter(([k]) => (m[k] || '').trim()).length;
    return `<div class="fila" style="justify-content:space-between;align-items:flex-start"><div><h1>Ficha para el médico</h1><p class="sub">Se rellena una vez, con calma y en casa. Después sale sola en el informe de «¿Qué me pasa?» y se puede enseñar o imprimir. Todo es opcional y se queda en este dispositivo.</p></div>
      <button class="btn pri" onclick="FICHA.ver('${p.id}')">${ICO.h('eye', 22)}Enseñar la ficha</button></div>
      ${protas.length > 1 ? `<div class="grupo"><h3>¿De quién?</h3><div class="opc">${protas.map((x) => `<button class="${x.id === p.id ? 'sel' : ''}" onclick="location.hash='#ficha/${x.id}'">${esc(nombreDe(x))}</button>`).join('')}</div></div>` : ''}
      <div class="ficha-cab"><span class="ficha-av">${AV.svgSuelto(p, { boca: 'sonrisa' }, 110, 140)}</span><div><b>${esc(nombreDe(p))}</b><small id="ficha-cuenta">${llenos} de ${CAMPOS.length} apartados rellenos</small><a href="#editar/${p.id}">Cambiar el nombre o el personaje</a></div></div>
      ${BLOQUES.map(([tt, ic, cs]) => `<div class="grupo"><h3>${ICO.h(ic, 20)} ${tt}</h3>${cs.map(campo).join('')}</div>`).join('')}
      ${window.DOCS ? DOCS.editor(p.id) : ''}`;
  }

  function documento(p) {
    const m = p.med || {}, ed = edadTxt(m, p);
    const fila = ([k, t]) => ((m[k] || '').trim() && k !== 'nac' ? `<div class="fd-item"><dt>${t}</dt><dd>${esc(m[k]).replace(/\n/g, '<br>')}</dd></div>` : '');
    const cuerpo = BLOQUES.map(([tt, ic, cs]) => { const f = cs.map(fila).join(''); return f ? `<section class="fd-sec"><h3>${ICO.h(ic, 20)} ${tt}</h3><dl>${f}</dl></section>` : ''; }).join('');
    return `<div class="hoja-doc ficha-doc">${DOC.barra()}
      <div class="fd-cab"><span class="fd-av">${AV.svgSuelto(p, { boca: 'sonrisa' }, 120, 150)}</span><div><div class="fd-eti">Ficha para el profesional sanitario</div><h2>${esc(nombreDe(p))}${ed ? ` <small>· ${esc(ed)}</small>` : ''}</h2>${m.nac ? `<p class="fd-nac">Nacimiento: ${esc(new Date(m.nac).toLocaleDateString((window.I18N && I18N.lang() !== 'es' ? I18N.lang() : 'es-ES')))}</p>` : ''}</div></div>
      ${cuerpo || '<p class="sub">La ficha está vacía todavía.</p>'}
      <p class="fd-pie">Escrita por la propia persona o por su familia. No sustituye a la historia clínica. Hecha con SAAC Med (saacmed.com). <span data-notr>${new Date().toLocaleDateString((window.I18N && I18N.lang() !== 'es' ? I18N.lang() : 'es-ES'))}</span></p></div>`;
  }

  window.FICHA = {
    BLOQUES, CAMPOS,
    pon(id, k, v) { const c = C(), p = c.persona(id); if (!p) return; p.med = p.med || {}; p.med[k] = String(v).slice(0, 600); c.guardar(); const n = document.getElementById('ficha-cuenta'); if (n) n.textContent = `${CAMPOS.filter(([q]) => (p.med[q] || '').trim()).length} de ${CAMPOS.length} apartados rellenos`; },
    ver(id) { DOC.abrir(documento(persona(id))); },
    // Lo que añade la ficha al informe de «¿Qué me pasa?»: [título, texto]
    paraInforme(m) { return [['Importante', m.imp], ['Ayudas que usa', m.ayudas], ['Cómo dice sí y no', m.sino], ['Cómo expresa el dolor', m.dolor], ['Qué le calma', m.calma], ['Qué le altera', m.altera], ['Cómo explorarle mejor', m.explor], ['A quién llamar', m.llamar], ['Decisiones', m.decide]].filter((y) => y[1] && y[1].trim()); },
  };
  window.ANT_VISTAS = Object.assign(window.ANT_VISTAS || {}, { ficha: vista });
})();
