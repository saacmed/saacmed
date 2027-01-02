// SAAC Med · aplicación. Todo se guarda en este aparato (localStorage); no sale nada a internet.
(function () {
  const CLAVE = 'anticipa.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  function inicial() {
    return {
      personas: [
        { id: 'p1', papel: 'prota', nombre: '', edad: 'nino', sexo: 'nino', piel: 2, cara: 'redonda', pelo: 'corto', colorPelo: '#3b2414', ojos: '#5a3a1e', superior: 'camiseta', colorSup: '#2d9cdb', estampado: '🦖', inferior: 'largo', colorInf: '#2f3e5c', zapatos: '#e94f37', colorAcc: '#e94f37', acc: {} },
        { id: 'p2', papel: 'acomp', nombre: 'Mamá', edad: 'adulto', sexo: 'nina', piel: 2, cara: 'ovalada', pelo: 'largo', colorPelo: '#6a4125', ojos: '#5a3a1e', superior: 'sudadera', colorSup: '#9b51e0', estampado: '', inferior: 'largo', colorInf: '#2f3e5c', zapatos: '#ffffff', colorAcc: '#e36fa8', acc: { pendientes: true } },
        { id: 'p3', papel: 'acomp', nombre: 'Papá', edad: 'adulto', sexo: 'nino', piel: 2, cara: 'cuadrada', pelo: 'corto', colorPelo: '#1d1a1a', ojos: '#5a3a1e', superior: 'camisa', colorSup: '#27ae60', estampado: '', inferior: 'largo', colorInf: '#4f4f4f', zapatos: '#4f4f4f', colorAcc: '#2d9cdb', acc: { barba: true } },
        { id: 'med', papel: 'med', nombre: 'La médica', edad: 'adulto', sexo: 'nina', piel: 1, cara: 'ovalada', pelo: 'coleta', colorPelo: '#a8743c', ojos: '#3f7cc9', superior: 'bata', colorSup: '#4fc3f7', inferior: 'largo', colorInf: '#2f3e5c', zapatos: '#ffffff', colorAcc: '#2d9cdb', acc: { fonendo: true } },
        { id: 'enf', papel: 'enf', nombre: 'El enfermero', edad: 'adulto', sexo: 'nino', piel: 4, cara: 'redonda', pelo: 'corto', colorPelo: '#1d1a1a', ojos: '#5a3a1e', superior: 'pijama', colorSup: '#4db6ac', inferior: 'largo', colorInf: '#4db6ac', zapatos: '#ffffff', colorAcc: '#2d9cdb', acc: {} },
      ],
      protaId: 'p1', acompIds: ['p2'],
      coche: { tipo: 'turismo', color: '#2d9cdb' },
      hospId: 'puertoreal',
      historias: [],
      ajustes: { seg: 7, auto: true },
    };
  }
  let st;
  try { st = JSON.parse(localStorage.getItem(CLAVE)) || inicial(); } catch { st = inicial(); }
  // Migración: de un acompañante (acompId) a varios (acompIds).
  const aLista = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  if (!Array.isArray(st.acompIds)) { st.acompIds = 'acompId' in st ? aLista(st.acompId) : ['p2']; delete st.acompId; }
  (st.historias || []).forEach((h) => { if ('acompId' in h) { if (h.acompId === '') h.acompIds = []; else if (h.acompId) h.acompIds = [h.acompId]; delete h.acompId; } });
  // Migración: barba y bigote pasan de accesorio a estilo.
  st.personas.forEach((p) => { if (p.acc && p.acc.barba && !p.barba) p.barba = 'completa'; if (p.acc && p.acc.bigote && !p.bigote) p.bigote = 'grueso'; if (p.acc) { delete p.acc.barba; delete p.acc.bigote; } });
  const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(st));
  const persona = (id) => st.personas.find((p) => p.id === id);
  if (!Array.isArray(st.hospPropios)) st.hospPropios = [];
  if (!Array.isArray(st.hospOcultos)) st.hospOcultos = [];
  if (!Array.isArray(st.hospFav)) st.hospFav = [];
  window.ANTST = () => st;
  const hosp = (id) => HOSP.de(id, st) || HOSP.todos(st)[0] || HOSP.LISTA[0];
  let nh = { nombre: '', ciudad: '', estilo: 'bloque', color: '#f7f7f2' }; // hospital nuevo a medio escribir
  const PAPEL = { prota: 'Protagonista', acomp: 'Acompañante', med: 'Médico/a', enf: 'Enfermero/a' };

  // Protagonista sin nombre: se le nombra según su edad y sexo (nunca «Peque» a un adulto)
  const EXPS_PRUEBA = [['sonrisa', 'Sonrisa'], ['feliz', 'Feliz'], ['tranquila', 'Tranquilo'], ['abierta', 'Boca abierta'], ['sorpresa', 'Sorpresa'], ['duda', 'Duda'], ['triste', 'Triste'], ['llora', 'Llora'], ['dolor', 'Dolor'], ['susto', 'Susto'], ['nervios', 'Nervios'], ['enfado', 'Enfado'], ['verguenza', 'Vergüenza'], ['aburre', 'Aburrido'], ['cansado', 'Cansado'], ['dormido', 'Dormido'], ['mareo', 'Mareo'], ['nauseas', 'Náuseas'], ['vomito', 'Vómito'], ['tapada', 'Se tapa']];
  // Encuadra la vista de prueba en la cabeza (la cara se ve grande aunque el cuerpo sea pequeño).
  function encuadrarCara(cont) {
    const svg = cont && cont.querySelector('svg'); if (!svg) return;
    const im = [...svg.querySelectorAll('image')].find(x => /exp_/.test(x.getAttribute('href') || '')) || svg.querySelector('image');
    if (!im) return;
    try {
      const b = im.getBBox(), m = im.getCTM(), r = svg.getCTM().inverse().multiply(m);
      const p1 = new DOMPoint(b.x, b.y).matrixTransform(r), p2 = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(r);
      const w = Math.abs(p2.x - p1.x), h = Math.abs(p2.y - p1.y), x = Math.min(p1.x, p2.x), y = Math.min(p1.y, p2.y);
      const lado = Math.max(w, h) * 1.4;
      svg.setAttribute('viewBox', `${x + w / 2 - lado / 2} ${y + h / 2 - lado * 0.56} ${lado} ${lado}`);
    } catch (e) { }
  }
  function genericoProta(p) {
    const f = p.sexo === 'nina', o = p.sexo === 'otro';
    if (p.edad === 'pequeno' || p.edad === 'nino') return o ? 'Peque' : f ? 'La niña' : 'El niño';
    if (p.edad === 'adolescente') return o ? 'La persona joven' : f ? 'La chica' : 'El chico';
    return o ? 'La persona' : f ? 'La paciente' : 'El paciente';
  }
  function contexto(h) {
    const c = {
      prota: (() => { const p = persona(st.protaId) || st.personas[0]; return p && !(p.nombre || '').trim() ? Object.assign({}, p, { nombre: T(genericoProta(p)), sinNombre: true }) : p; })(),
      acomps: ((h && Array.isArray(h.acompIds)) ? h.acompIds : st.acompIds).map(persona).filter(Boolean),
      med: persona('med'), enf: persona('enf'),
      coche: st.coche,
      hosp: hosp((h && h.hospId) || st.hospId),
    };
    c.acomp = c.acomps[0] || null;
    return c;
  }

  // ---------------- Vistas ----------------
  const V = {};

  // ---------------- Perfiles: quién usa la app. Cambia el saludo, las indicaciones y lo que va delante; todo lo demás sigue a mano ----------------
  const PERFILES = {
    tutores: { marca: 'Fam', ico: 'users', t: 'Familias y tutores', d: 'Madres, padres, tutores y personas de apoyo', hola: '', sub: 'Prepara lo que va a pasar en el médico, paso a paso.', g: ['sintomas', 'crear'], p: ['mis', 'personajes', 'ficha', 'fotos'],
      pasos: ['Crea a tu protagonista en «Personajes»: su cara, su ropa y quién le acompaña.', 'Antes de una visita, haz una historia en «Crear una historia» y vedla juntos las veces que haga falta.', 'Si le duele algo, abre «¿Qué me pasa?» y deja que señale. Al final sale un informe para el médico.', 'Rellena una vez la «Ficha para el médico»: cómo comunica, qué le calma y qué le altera.'] },
    educadores: { marca: 'Edu', ico: 'school', t: 'Educadores', d: 'Colegios, institutos, centros de día y ocupacionales', hola: 'Hola, equipo educativo', sub: 'Anticipa lo que va a pasar y ayuda a contar lo que pasa.', g: ['crear', 'sintomas'], p: ['mis', 'protege', 'personajes', 'ficha'],
      pasos: ['Crea un personaje por alumno en «Personajes»: puedes tener varios protagonistas.', 'Prepara con una historia las revisiones médicas, las vacunas o una visita al dentista.', 'Si un alumno está raro o se queja, «¿Qué me pasa?» le deja señalar qué le duele y cuánto.', 'Si sospechas que algo va mal en casa o con otros compañeros, el cuento «Los secretos de Nube» ayuda a contarlo sin hablar. Lee antes la guía para quien acompaña.'] },
    sanitarios: { marca: 'Med', ico: 'stethoscope', t: 'Sanitarios', d: 'Medicina, enfermería, urgencias, odontología…', hola: 'Hola, equipo sanitario', sub: 'Para que el paciente te diga qué le pasa y sepa qué le vas a hacer.', g: ['sintomas', 'crear'], p: ['ficha', 'protege', 'mis', 'hospital'],
      pasos: ['En consulta o en triaje, abre «¿Qué me pasa?» y pon la «Pantalla para el paciente»: señala qué le pasa, dónde y cuánto.', 'Antes de una prueba, enséñale la historia de lo que le vas a hacer (dentista, escayola, anestesia…).', 'Pide a la familia la «Ficha para el médico»: cómo dice sí y no, cómo expresa el dolor y qué le calma.', 'Ante una posible agresión o maltrato, usa los «Protocolos especiales» y sigue el protocolo de tu centro.'] },
    seguridad: { marca: 'Pol', ico: 'shield', t: 'Fuerzas y cuerpos de seguridad', d: 'Policía, Guardia Civil, policías locales y autonómicas, emergencias', hola: 'Hola, agente', sub: 'Para atender y tomar declaración a quien le cuesta hablar.', g: ['pol', 'protege'], p: ['sintomas', 'ficha', 'personajes'],
      pasos: ['Abre «SAAC Pol» y enseña primero las «Frases del agente» para presentarte y tranquilizar.', 'Pulsa «Empezar» y deja que la persona señale. Nombra cada tarjeta en voz alta y dale tiempo.', 'Al terminar sale la denuncia, con la letra y el número de cada tarjeta para citarla en el atestado.', 'Con menores o en agresiones sexuales, usa los «Protocolos especiales» y avisa al grupo especializado.'] },
    psicosocial: { marca: 'Psico', ico: 'hand-heart', t: 'Atención psicosocial', d: 'Psicología, trabajo social, servicios sociales, atención a víctimas', hola: 'Hola, equipo de atención psicosocial', sub: 'Para escuchar sin obligar a hablar.', g: ['protege', 'sintomas'], p: ['pol', 'crear', 'ficha', 'mis'],
      pasos: ['Con niños, empieza por el cuento «Los secretos de Nube». Lee antes la guía para quien acompaña y pon la «Pantalla de cuento».', 'Con adolescentes y adultos, «Quiero contar algo que me ha pasado» les deja señalar a su ritmo y decidir a quién se lo enseñan.', 'La hoja final recoge lo señalado, tal cual. No es una declaración: sirve para la primera comunicación y la derivación.', '«¿Qué me pasa?» y «Crear una historia» sirven para preparar una exploración médica.'] },
  };
  const KP = 'saac.perfil';
  let eligiendoPerfil = false;
  const perfil = () => { const k = localStorage.getItem(KP); return k === 'todo' || PERFILES[k] ? k : ''; };
  // el menú de arriba (y la barra de abajo en el móvil) pone delante las dos secciones principales del perfil
  function navPerfil() {
    const nav = $('#nav'), P = PERFILES[perfil()] || PERFILES.tutores, ini = nav.querySelector('[data-v=inicio]'), sep = nav.querySelector('.sep');
    const antes = [...nav.querySelectorAll('a.fuerte')];
    const mt = document.querySelector('header .marca-txt'); if (mt) mt.innerHTML = `SAAC <em>${PERFILES[perfil()] ? P.marca : 'Med'}</em>`; // la app toma el nombre del perfil: SAAC Fam, Edu, Med, Pol o Psico
    if (antes.map((a) => a.dataset.v).join() === P.g.join()) return;
    antes.forEach((a) => { a.classList.remove('fuerte'); sep.after(a); });
    P.g.slice().reverse().forEach((k) => { const a = nav.querySelector(`[data-v=${k}]`); if (a) { a.classList.add('fuerte'); ini.after(a); } });
  }
  window.PERFIL = {
    actual: perfil, LISTA: PERFILES,
    elegir() { eligiendoPerfil = true; if (location.hash !== '#inicio') location.hash = '#inicio'; else { pintar(); scrollTo(0, 0); } },
    pon(k) { localStorage.setItem(KP, k); localStorage.removeItem(KP + '.visto'); eligiendoPerfil = false; navPerfil(); pintar(); scrollTo(0, 0); },
  };
  const elegirPerfil = () => `<section class="portada"><h1>¿Quién va a usar SAAC Med?</h1><p class="sub">Elige tu perfil y te ponemos delante lo que más te interesa. Todo lo demás sigue a mano, y puedes cambiarlo cuando quieras.</p></section>
    <div class="perfiles">${Object.entries(PERFILES).map(([k, P]) => `<button class="tile perfil ${perfil() === k ? 'sel' : ''}" onclick="PERFIL.pon('${k}')"><span class="lienzo icono">${ICO.h(P.ico, 56)}</span><b class="perfil-marca" data-notr>SAAC <em>${P.marca}</em></b><b>${P.t}</b><small>${P.d}</small></button>`).join('')}</div>
    <p class="perfil-todo"><button class="btn" onclick="PERFIL.pon('todo')">${ICO.h('layers', 22)}Verlo todo, sin elegir perfil</button></p>`;

  V.inicio = () => {
    if (eligiendoPerfil || !perfil()) return elegirPerfil();
    const c = contexto();
    const n = st.historias.length;
    const k = perfil(), P = PERFILES[k] || PERFILES.tutores, visto = localStorage.getItem(KP + '.visto') === '1';
    localStorage.setItem(KP + '.visto', '1');
    const grande = (id, tono) => ({
      sintomas: `<button class="tile grande" onclick="location.hash='#sintomas'"><span class="lienzo tono-a">${GESTOS.svg('contento', c.prota, null, 200, 230)}</span><span class="tx"><b>¿Qué me pasa?</b><small>${esc(c.prota.nombre)} señala qué le pasa, dónde y cuánto, y se lo enseña al médico.</small></span></button>`,
      crear: `<button class="tile grande" onclick="location.hash='#crear'"><span class="lienzo tono-b">${ESC.svg('consulta', c).replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"')}</span><span class="tx"><b>Crear una historia</b><small>Elige qué va a pasar y mírala animada, de casa a casa.</small></span></button>`,
      pol: `<button class="tile grande pol" onclick="location.hash='#pol'"><span class="lienzo tono-${tono} icono-g">${ICO.h('shield', 130)}</span><span class="tx"><b>SAAC Pol</b><small>Contar a la policía qué ha pasado, señalando. Al final sale la denuncia.</small></span></button>`,
      protege: `<button class="tile grande prot" onclick="location.hash='#protege'"><span class="lienzo tono-${tono} icono-g">${ICO.h('hand-heart', 130)}</span><span class="tx"><b>Protocolos especiales</b><small>Para contar una agresión o un maltrato sin tener que decirlo en voz alta.</small></span></button>`,
    }[id]).replace(/tono-[ab]/, 'tono-' + tono);
    const peq = {
      sintomas: `<button class="tile" onclick="location.hash='#sintomas'"><span class="lienzo icono">${ICO.h('hand', 44)}</span><b>¿Qué me pasa?</b><small>Señalar qué pasa, dónde y cuánto</small></button>`,
      crear: `<button class="tile" onclick="location.hash='#crear'"><span class="lienzo icono">${ICO.h('clapperboard', 44)}</span><b>Crear una historia</b><small>Lo que va a pasar, animado y paso a paso</small></button>`,
      mis: `<button class="tile" onclick="location.hash='#mis'"><span class="lienzo escena-mini">${n ? ESC.svg(st.historias[n - 1].pasos[Math.min(4, st.historias[n - 1].pasos.length - 1)].e, contexto(st.historias[n - 1])) : ESC.svg('casa_salir', c)}</span><b>Mis historias</b><small>${n ? n + (n === 1 ? ' guardada' : ' guardadas') : 'Aún ninguna'}</small></button>`,
      personajes: `<button class="tile" onclick="location.hash='#personajes'"><span class="lienzo">${AV.svgSuelto(c.prota, { boca: 'feliz' }, 160, 150)}</span><b>Personajes</b><small>Familia, médica y enfermero</small></button>`,
      coche: `<button class="tile" onclick="location.hash='#coche'"><span class="lienzo">${COCHE.svgSuelto(c.coche.tipo, c.coche.color, ESC.ocupantes(c), 260, 130)}</span><b>Nuestro coche</b><small>${esc(COCHE.TIPOS[c.coche.tipo].nombre)}</small></button>`,
      hospital: `<button class="tile" onclick="location.hash='#hospital'"><span class="lienzo">${HOSP.svgSuelto(c.hosp.id, '100%', '100%')}</span><b>Nuestro hospital</b><small>${esc(c.hosp.nombre)}</small></button>`,
      ficha: `<button class="tile" onclick="location.hash='#ficha'"><span class="lienzo icono">${ICO.h('clipboard', 44)}</span><b>Ficha para el médico</b><small>Se rellena una vez y sale en todos los informes</small></button>`,
      fotos: `<button class="tile" onclick="location.hash='#fotos'"><span class="lienzo icono">${ICO.h('camera', 44)}</span><b>Fotos de verdad</b><small>Casa, coche, desayuno y hospital</small></button>`,
      pol: `<button class="tile pol" onclick="location.hash='#pol'"><span class="lienzo icono">${ICO.h('shield', 44)}</span><b>SAAC Pol</b><small>Contar a la policía qué ha pasado, señalando. Al final sale la denuncia.</small></button>`,
      protege: `<button class="tile prot" onclick="location.hash='#protege'"><span class="lienzo icono">${ICO.h('hand-heart', 44)}</span><b>Protocolos especiales</b><small>Para contar una agresión o un maltrato sin tener que decirlo en voz alta.</small></button>`,
    };
    const resto = Object.keys(peq).filter((id) => !P.g.includes(id) && !P.p.includes(id));
    return `<section class="portada"><h1>${P.hola || (c.prota.sinNombre ? 'Hola' : `Hola, ${esc(c.prota.nombre)}`)}</h1><p class="sub">${P.sub}</p>
      <p class="perfil-linea">${k === 'todo' ? 'Sin perfil elegido' : `<b class="perfil-marca" data-notr>SAAC <em>${P.marca}</em></b><span>${P.t}</span>`} <button class="btn peq" onclick="PERFIL.elegir()">${ICO.h('repeat', 18)}Cambiar</button></p></section>
    ${k === 'todo' ? '' : `<details class="grupo perfil-guia"${visto ? '' : ' open'}><summary>Cómo empezar</summary><ol>${P.pasos.map((x) => `<li>${x}</li>`).join('')}</ol></details>`}
    <div class="principal">${grande(P.g[0], 'a')}${grande(P.g[1], 'b')}</div>
    <h2>${k === 'todo' ? 'Lo nuestro' : 'Lo que más vas a usar'}</h2>
    <div class="secundaria">${(k === 'todo' ? ['mis', 'personajes', 'coche', 'hospital', 'ficha', 'fotos'] : P.p).map((id) => peq[id]).join('')}</div>
    <h2>${k === 'todo' ? 'Más allá de la consulta' : 'Todo lo demás'}</h2>
    <div class="secundaria otros">${(k === 'todo' ? ['pol', 'protege'] : resto).map((id) => peq[id]).join('')}</div>
    <p class="creditos autoria">Caras, personajes y animaciones: diseño de Santiago Díaz Fandiño (© 2026).</p>
    <p class="creditos">Pictogramas de apoyo: autor Sergio Palao; origen ARASAAC (arasaac.org); licencia CC BY-NC-SA. Los pictogramas son propiedad del Gobierno de Aragón. Iconos: Lucide.</p>
    <p class="creditos contacto"><a href="#quienes">Quiénes somos</a> · <a href="#privacidad">Privacidad</a></p>
    <p class="creditos contacto">Contacto: <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a></p>`;
  };

  // ------- Quiénes somos -------
  V.quienes = () => `<div class="quienes">
    <div class="q-cab"><img class="q-sim" src="img/marca/simbolo.png?v=2" alt=""><div><h1>Quiénes somos</h1><p class="sub">SAAC Med es <b>gratuita</b>. Para siempre y para todo el mundo.</p></div></div>
    <section class="q-bloque"><span class="q-ico">${ICO.h('heart', 30)}</span><div>
      <p>Esta app nace de las inquietudes de la mamá y el papi de Jesús, un niño maravilloso autista. <b>Elena</b> es psicóloga y trabajadora social; <b>Santiago</b> es psicólogo y estudiante de Medicina. Los dos estudiaron psicología para entender y acompañar de la mejor manera la educación y el cuidado de Jesús, y más tarde, conforme Jesús crecía, Santiago empezó Medicina para que Jesús tuviera ese recurso en casa. En las prácticas, con su mirada de psicólogos, se dieron cuenta de lo necesaria que resulta una herramienta como esta para el buen desarrollo de la práctica médica con personas con necesidades especiales.</p>
      <p>Hoy en día las nuevas herramientas nos dotan de capacidad para generar este tipo de productos de apoyo.</p>
      <p>Con la intención de mejorar la vida de las personas que necesitan sistemas alternativos y aumentativos de la comunicación, se crea esta app y se pone a disposición de tod@s de manera gratuita.</p>
    </div></section>
    <section class="q-bloque"><span class="q-ico">${ICO.h('house', 30)}</span><div>
      <h2>Tus datos, en tu casa</h2>
      <p>Lo que creas aquí (personajes, historias, fotos) se queda en tu dispositivo: no se sube a ningún sitio. Para entrar solo te pedimos un correo electrónico, que es lo único que guardamos. Si conectas tu cuenta de Google o de ElevenLabs para hacer vídeos, la imagen de los pasos que elijas se envía a ese servicio, y siempre te lo pregunta antes.</p>
      <p><a href="#privacidad">Política de privacidad y aviso legal</a></p>
      ${window.REG && REG.sesion() ? `<p class="sub">Has entrado con <b>${esc(REG.sesion().correo || '')}</b>. <button class="btn peq" onclick="REG.salir()">Cerrar sesión</button></p>` : ''}
    </div></section>
    <section class="q-bloque"><span class="q-ico">${ICO.h('image', 30)}</span><div>
      <h2>Pictogramas de ARASAAC</h2>
      <p>Los pictogramas de apoyo son de <b>ARASAAC</b>, el Centro Aragonés para la Comunicación Aumentativa y Alternativa, que los ofrece gratis a todo el mundo. Gracias por hacer posible tantas herramientas como esta.</p>
      <p class="creditos" style="margin:6px 0 0">Autor de los pictogramas: Sergio Palao. Origen: ARASAAC (<a href="https://arasaac.org" target="_blank" rel="noopener">arasaac.org</a>). Licencia: CC BY-NC-SA. Propiedad: Gobierno de Aragón (España).</p>
    </div></section>
    <p class="creditos">Caras, personajes y animaciones: diseño de Santiago Díaz Fandiño (© 2026). Iconos: Lucide.</p>
    <p class="creditos contacto">Contacto: <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a></p>
    <p class="copy">© 2026 Elena Jiménez y Santiago Díaz. Todos los derechos reservados. Los pictogramas, las caras y los iconos mantienen las licencias de sus autores.</p>
  </div>`;

  // ------- Política de privacidad -------
  V.privacidad = () => `<div class="quienes privacidad">${window.REG ? REG.politica() : ''}<p class="creditos contacto">Contacto: <a href="mailto:contacto@saacmed.com">contacto@saacmed.com</a></p></div>`;

  V.personajes = () => {
    const tarj = (p) => `<button class="tarjeta persona" onclick="location.hash='#editar/${p.id}'">${AV.svgSuelto(p, { boca: 'sonrisa' }, 160, 210)}<b>${p.nombre ? esc(p.nombre) : 'Sin nombre'}</b><span class="etq ${p.id === st.protaId ? 'prota' : ''}">${p.id === st.protaId ? ICO.h('star', 15) + ' Protagonista' : PAPEL[p.papel]}</span></button>`;
    return `<h1>Personajes</h1><p class="sub">Toca uno para cambiarlo. El protagonista sale en todas las historias.</p>
      <div class="rejilla">${st.personas.map(tarj).join('')}
      <button class="tarjeta anadir" onclick="ANT.nuevo('acomp')"><div class="ico">${ICO.h('plus', 40)}</div><b>Nuevo acompañante</b><small>Madre, hijo, pareja, cuidadora, amiga…</small></button>
      <button class="tarjeta anadir" onclick="ANT.nuevo('prota')"><div class="ico">${ICO.h('baby', 40)}</div><b>Nuevo protagonista</b><small>Otra persona: niño, joven, adulto o mayor</small></button></div>`;
  };

  function grupoOpc(titulo, campo, lista, p) {
    return `<div class="grupo"><h3>${titulo}</h3><div class="opc">${lista.map(([v, t]) => `<button class="${(p[campo] ?? ({ cejas: 'normales', complexion: 'normal' }[campo] || '')) === v ? 'sel' : ''}" onclick="ANT.pon('${campo}','${v}')">${t}</button>`).join('')}</div></div>`;
  }
  function grupoColor(titulo, campo, lista, p) {
    return `<div class="grupo"><h3>${titulo}</h3><div class="opc">${lista.map((v, i) => {
      const val = campo === 'piel' ? i : v;
      return `<button class="muestra ${p[campo] === val ? 'sel' : ''}" style="background:${v}" aria-label="${v}" onclick="ANT.pon('${campo}',${campo === 'piel' ? i : `'${v}'`})"></button>`;
    }).join('')}</div></div>`;
  }

  V.editar = (id) => {
    const p = persona(id);
    if (!p) return V.personajes();
    const O = AV.OPC;
    return `<div class="fila" style="justify-content:space-between"><h1>${p.nombre ? esc(p.nombre) : 'Sin nombre'}</h1>
      <div class="fila"><button class="btn" onclick="ANT.azar()">${ICO.h('dices', 22)}Al azar</button><button class="btn pri" onclick="location.hash='#personajes'">Listo</button></div></div>
      <div class="editor"><div class="vista" id="vista">${AV.svgSuelto(p, { boca: 'sonrisa' }, 320, 420)}</div><div>
      <div class="grupo"><h3>Foto de la cara en el avatar</h3><p class="sub" style="margin:0 0 8px">Opcional. Con foto, en las historias sale su cara de verdad (sin expresiones). Se queda en este dispositivo.</p>
        <div class="fila">${p.foto ? `<img class="cara-mini" src="${p.foto}" alt="">` : ''}<label class="btn pri">${ICO.h('camera', 22)}${p.foto ? 'Cambiar la foto' : 'Hacer o elegir foto'}<input type="file" accept="image/*" hidden onchange="FOTOS.subirCara('${p.id}', this)"></label>${p.foto ? `<button class="btn" onclick="FOTOS.quitarCara('${p.id}')">Quitar foto (volver al dibujo)</button>` : ''}</div>
        <h3 style="margin-top:14px">Foto solo para el vídeo con IA</h3><p class="sub" style="margin:0 0 8px">${p.fotoVideo ? 'Puesta. Se usa al hacer vídeos; el avatar no cambia.' : p.foto ? 'Sin foto propia: el vídeo usa la del avatar. Puedes poner otra que no cambie el avatar.' : 'Opcional. Se usa solo al hacer vídeos; el avatar sigue siendo el dibujo.'}</p>
        <div class="fila">${p.fotoVideo ? `<img class="cara-mini" src="${p.fotoVideo}" alt="">` : ''}<label class="btn">${ICO.h('clapperboard', 22)}${p.fotoVideo ? 'Cambiar' : 'Poner foto para el vídeo'}<input type="file" accept="image/*" hidden onchange="FOTOS.subirCara('${p.id}', this, 'video')"></label>${p.fotoVideo ? `<button class="btn" onclick="FOTOS.quitarCara('${p.id}','video')">Quitar</button>` : ''}</div></div>
      <div class="grupo"><h3>Nombre</h3><input type="text" value="${esc(p.nombre)}" placeholder="Escribe su nombre" oninput="ANT.pon('nombre',this.value,true)" maxlength="24">
        <div class="opc" style="margin-top:10px">${Object.entries(PAPEL).map(([k, t]) => `<button class="${p.papel === k ? 'sel' : ''}" onclick="ANT.pon('papel','${k}')">${t}</button>`).join('')}</div>
        ${p.papel === 'prota' ? `<p style="margin:10px 0 0">${st.protaId === p.id ? 'Es el protagonista de las historias.' : `<button class="btn peq acento" onclick="ANT.hazProta('${p.id}')">Hacer protagonista</button>`}</p>` : ''}
        ${p.papel === 'acomp' ? `<p style="margin:10px 0 0"><button class="btn peq ${st.acompIds.includes(p.id) ? 'sel' : ''}" onclick="ANT.hazAcomp('${p.id}')">${st.acompIds.includes(p.id) ? '👍 Acompaña por defecto (toca para quitar)' : 'Que acompañe por defecto'}</button></p>` : ''}
      </div>
      ${p.papel === 'prota' ? (() => { const m = p.med || {}; const campo = (k, t, ph, area) => `<label class="med-campo"><span>${t}</span>${area ? `<textarea rows="2" placeholder="${ph}" oninput="ANT.ponMed('${k}',this.value)">${esc(m[k] || '')}</textarea>` : `<input type="${k === 'nac' ? 'date' : 'text'}" placeholder="${ph}" value="${esc(m[k] || '')}" oninput="ANT.ponMed('${k}',this.value)">`}</label>`;
        return `<div class="grupo"><h3>Para el médico</h3><p class="sub" style="margin:0 0 8px">Opcional. Sale en el informe que se enseña en la consulta. Se queda en este dispositivo. <a href="#ficha/${p.id}">Ficha completa: cómo comunica, qué le calma, a quién llamar…</a></p>
        ${campo('nac', 'Fecha de nacimiento', '')}${campo('diag', 'Diagnósticos', 'Por ejemplo: TEA, epilepsia…')}${campo('alerg', 'Alergias', 'Ninguna conocida')}${campo('medic', 'Medicación habitual', 'Nombre y dosis')}${campo('com', 'Cómo comunica y qué le ayuda', 'Por ejemplo: entiende frases cortas, usa pictogramas; le calma su juguete…', true)}</div>` + (window.DOCS ? DOCS.editor(p.id) : ''); })() : ''}
      ${grupoOpc('Edad', 'edad', O.edad, p)}
      ${grupoOpc('Chico o chica', 'sexo', O.sexo, p)}
      ${grupoColor('Color de piel', 'piel', AV.PIEL, p)}
      ${grupoOpc('Forma de la cara', 'cara', O.cara, p)}
      ${grupoColor('Color de ojos', 'ojos', O.ojos, p)}
      ${grupoOpc('Pelo', 'pelo', O.pelo, p)}
      ${grupoColor(p.pelo === 'hiyab' ? 'Color del pañuelo' : 'Color del pelo', 'colorPelo', p.pelo === 'hiyab' ? O.colores : O.colorPelo, p)}
      ${grupoOpc('Cejas', 'cejas', O.cejas, p)}
      ${grupoOpc('Cuerpo', 'complexion', O.complexion, p)}
      ${p.edad === 'adulto' || p.edad === 'mayor' ? grupoOpc('Arrugas', 'arrugas', O.arrugas, p) : ''}
      ${p.edad === 'adulto' || p.edad === 'mayor' || p.edad === 'adolescente' ? `${grupoOpc('Barba', 'barba', O.barba, p)}${grupoOpc('Bigote', 'bigote', O.bigote, p)}${p.barba || p.bigote ? grupoColor('Color de la barba', 'colorBarba', O.colorPelo, p) : ''}` : ''}
      ${grupoOpc('Ropa de arriba', 'superior', p.papel === 'prota' ? O.superior : O.superior.filter((o) => o[0] !== 'sin'), p)}
      ${grupoColor('Color de la ropa de arriba', 'colorSup', O.colores, p)}
      <div class="grupo"><h3>Dibujo de la camiseta</h3><div class="opc">${O.estampado.map((e) => `<button class="emo ${(p.estampado || '') === e ? 'sel' : ''}" onclick="ANT.pon('estampado','${e}')" aria-label="${e ? ICO.de(e) : 'Sin dibujo'}">${e ? ICO.t(e, 26) : ICO.h('ban', 22)}</button>`).join('')}</div></div>
      ${grupoOpc('Ropa de abajo', 'inferior', O.inferior, p)}
      ${grupoColor('Color de la ropa de abajo', 'colorInf', O.colores, p)}
      ${grupoColor('Zapatos', 'zapatos', O.colores, p)}
      <div class="grupo"><h3>Brazos y piernas</h3><p class="sub" style="margin:0 0 8px;font-size:15px">Toca para quitar o volver a poner una extremidad.</p><div class="opc">${[['bd', 'Brazo derecho'], ['bi', 'Brazo izquierdo'], ['pd', 'Pierna derecha'], ['pi', 'Pierna izquierda']].map(([k, t]) => `<button class="${p.falta && p.falta[k] ? '' : 'sel'}" onclick="ANT.falta('${k}')">${t}</button>`).join('')}</div></div>
      <div class="grupo"><h3>Accesorios</h3><div class="opc">${O.acc.map(([k, t]) => `<button class="${p.acc && p.acc[k] ? 'sel' : ''}" onclick="ANT.acc('${k}')">${t}</button>`).join('')}${p.papel === 'med' || p.papel === 'enf' ? `<button class="${p.acc && p.acc.fonendo ? 'sel' : ''}" onclick="ANT.acc('fonendo')">Fonendo</button>` : ''}</div></div>
      ${grupoColor('Color de los accesorios', 'colorAcc', O.colores, p)}
      <div class="grupo"><h3>Probar expresiones</h3><div class="prueba-exp"><div class="prueba-cara" id="pruebaCara">${AV.svgSuelto(p, { boca: 'sonrisa' }, 160, 210)}</div><div class="opc">${EXPS_PRUEBA.map(([b, t], i) => `<button class="${i ? '' : 'sel'}" data-exp="${b}" onclick="ANT.cara('${b}')">${t}</button>`).join('')}</div></div></div>
      ${st.personas.length > 2 && !['med', 'enf'].includes(p.id) && p.id !== st.protaId ? `<div class="grupo"><h3>Quitar</h3><button class="btn peq" id="borrarP" onclick="ANT.borrarPersona('${p.id}')">Quitar este personaje</button></div>` : ''}
      </div></div>`;
  };

  V.coche = () => {
    const c = contexto();
    return `<h1>Nuestro coche</h1><p class="sub">Así sale en las historias, con ${esc(c.prota.nombre)} dentro.</p>
      <div class="vista" style="position:static;max-width:560px;margin-bottom:16px">${COCHE.svgSuelto(st.coche.tipo, st.coche.color, ESC.ocupantes(c), 540, 260)}</div>
      <div class="grupo"><h3>Tipo</h3><div class="opc">${Object.entries(COCHE.TIPOS).map(([k, t]) => `<button class="${st.coche.tipo === k ? 'sel' : ''}" onclick="ANT.coche('tipo','${k}')">${t.nombre}</button>`).join('')}</div></div>
      <div class="grupo"><h3>Color</h3><div class="opc">${COCHE.COLORES.map((v) => `<button class="muestra ${st.coche.color === v ? 'sel' : ''}" style="background:${v}" onclick="ANT.coche('color','${v}')"></button>`).join('')}</div></div>`;
  };

  V.hospital = () => {
    const l = HOSP.todos(st), q = HOSP.quitados(st);
    const tarj = (h) => { const fav = st.hospFav.includes(h.id);
      return `<div class="tarjeta hosp ${st.hospId === h.id ? 'sel' : ''}"><button class="hosp-usar" onclick="ANT.hosp('${h.id}')"><div class="mini">${HOSP.svgSuelto(h.id, '100%', '100%', st)}</div><b>${esc(h.nombre)}</b><small>${esc(h.ciudad || '')}${st.hospId === h.id ? ' · el vuestro' : ''}</small></button>
        <div class="hosp-acc"><button class="btn peq ${fav ? 'acento' : ''}" onclick="ANT.hospFav('${h.id}')" aria-label="Preferido">${ICO.h('star', 20)}${fav ? 'Preferido' : 'Preferir'}</button><button class="btn peq" id="hq-${h.id}" onclick="ANT.hospQuitar('${h.id}')" aria-label="Quitar">${ICO.h('trash-2', 20)}Quitar</button></div></div>`; };
    return `<h1>Hospitales</h1><p class="sub">Elige el vuestro; cada historia puede usar otro. Los preferidos salen primero. Quita los que no uséis y añade los que falten.</p>
    <div class="rejilla">${l.map(tarj).join('')}</div>
    <h2 style="margin-top:28px">Añadir un hospital</h2>
    <div class="grupo"><h3>Nombre</h3><input type="text" id="nh-nombre" maxlength="60" placeholder="Hospital…" value="${esc(nh.nombre)}" oninput="ANT.nh('nombre',this.value)"></div>
    <div class="grupo"><h3>Ciudad</h3><input type="text" id="nh-ciudad" maxlength="40" placeholder="Ciudad o pueblo" value="${esc(nh.ciudad)}" oninput="ANT.nh('ciudad',this.value)"></div>
    <div class="grupo"><h3>Cómo es el edificio</h3><div class="opc">${Object.entries(HOSP.ESTILOS).map(([k, t]) => `<button class="${nh.estilo === k ? 'sel' : ''}" onclick="ANT.nh('estilo','${k}',1)">${t}</button>`).join('')}</div>
      <div class="opc" style="margin-top:10px">${HOSP.COLORES.map((v) => `<button class="muestra ${nh.color === v ? 'sel' : ''}" style="background:${v}" onclick="ANT.nh('color','${v}',1)" aria-label="Color"></button>`).join('')}</div>
      <div class="mini" style="max-width:420px;margin-top:12px">${`<svg viewBox="0 0 800 500" width="100%" xmlns="http://www.w3.org/2000/svg">${HOSP.fachada({ ...nh, id: 'nuevo', nombre: nh.nombre || 'Hospital' })}</svg>`}</div>
      <p style="margin:12px 0 0"><button class="btn pri" onclick="ANT.hospNuevo()">${ICO.h('plus', 20)}Guardar hospital</button></p>
      <p class="sub" style="margin:8px 0 0">Con «Fotos de verdad» puedes poner la foto real de su entrada, la sala de espera y la consulta.</p></div>
    ${q.length ? `<h2 style="margin-top:28px">Quitados</h2><div class="opc">${q.map((h) => `<button onclick="ANT.hospRecuperar('${h.id}')">${ICO.h('rotate-ccw', 18)} ${esc(h.nombre)}</button>`).join('')}</div>` : ''}`;
  };

  // ------- Crear / editar historia -------
  const OTRAS = ['peluqueria', 'podologo'];
  let borrador = null;
  V.crear = (id) => {
    if (id) borrador = JSON.parse(JSON.stringify(st.historias.find((h) => h.id === id) || null));
    if (!borrador) {
      return `<h1>¿Qué va a pasar?</h1><p class="sub">Elige un modelo. Después puedes quitar, añadir y cambiar pasos.</p>
        ${[['Visitas completas', 'De casa al hospital y vuelta.', ESC.PLANTILLAS.filter((p) => !p.proc && !p.pol && !OTRAS.includes(p.id))], ['Cuidados y otras visitas', 'Peluquería, podólogo… de casa al sitio y vuelta.', ESC.PLANTILLAS.filter((p) => OTRAS.includes(p.id))], ['Policía y trámites', 'Ir a comisaría a contar lo que ha pasado, o a sacar el DNI o el pasaporte.', ESC.PLANTILLAS.filter((p) => p.pol)], ['Procedimientos paso a paso', 'Qué pasa exactamente en cada prueba: la ropa, respirar, el palito, la goma…', ESC.PLANTILLAS.filter((p) => p.proc)]].map(([tt, sub, ps]) => `<h2 class="sec-modelos">${tt}</h2><p class="sub">${sub}</p>
        <div class="rejilla modelos">${ps.map((p) => {
          const comunes = ['casa_salir', 'coche_ida', 'llegada', 'espera', 'coche_vuelta', 'casa_llegar', 'desayuno', 'consulta'];
          const clave = p.pasos.find((k) => !comunes.includes(k)) || 'casa_salir';
          return `<button class="tarjeta modelo" onclick="ANT.plantilla('${p.id}')"><div class="mini">${ESC.svg(clave, contexto())}</div><span class="modelo-tx"><span class="modelo-ico">${ICO.t(p.i, 22)}</span><b>${p.t}</b></span><small>${p.pasos.length} pasos</small></button>`;
        }).join('')}</div>`).join('')}`;
    }
    const b = borrador;
    const ctx = contexto(b);
    const acomps = st.personas.filter((p) => p.papel === 'acomp');
    return `<div class="fila" style="justify-content:space-between"><h1>Historia</h1><div class="fila">
        <button class="btn" onclick="ANT.descartar()">Descartar</button>
        <button class="btn" onclick="ANT.guardarHistoria()">${ICO.h('save', 22)}Guardar</button>
        <button class="btn pri" onclick="ANT.ver()">▶ Ver la historia</button></div></div>
      <div class="grupo"><h3>Título</h3><input type="text" value="${esc(b.titulo)}" oninput="ANT.bpon('titulo',this.value)" maxlength="60"></div>
      <div class="grupo"><h3>¿Dónde?</h3><div class="opc">${HOSP.todos(st).map((h) => `<button class="${ctx.hosp.id === h.id ? 'sel' : ''}" onclick="ANT.bpon('hospId','${h.id}',1)">${st.hospFav.includes(h.id) ? ICO.h('star', 16) + ' ' : ''}${esc(h.nombre)}</button>`).join('')}<button onclick="location.hash='#hospital'">${ICO.h('plus', 16)} Otro hospital</button></div></div>
      <div class="grupo"><h3>¿Quién acompaña? <small>(puedes elegir varios)</small></h3><div class="opc">${acomps.map((p) => `<button class="${ctx.acomps.some((a) => a.id === p.id) ? 'sel' : ''}" onclick="ANT.bacomp('${p.id}')">${ctx.acomps.some((a) => a.id === p.id) ? '✓ ' : ''}${esc(p.nombre)}</button>`).join('')}<button class="${!ctx.acomps.length ? 'sel' : ''}" onclick="ANT.bacomp('')">Nadie</button></div></div>
      <h2>Pasos</h2>
      <div class="pasos">${b.pasos.map((p, i) => {
        const e = ESC.E[p.e];
        return `<div class="paso"><div class="num">${i + 1}</div><div class="mini">${ESC.svg(p.e, ctx)}</div>
          <div><div class="tit">${ICO.t(e.i, 20)} ${esc(e.t)}</div><input type="text" value="${esc(p.txt ?? '')}" placeholder="${esc(e.txt(ctx))}" oninput="ANT.ptxt(${i},this.value)"></div>
          <div class="acc"><button class="btn peq" ${i === 0 ? 'disabled' : ''} onclick="ANT.mover(${i},-1)" aria-label="Subir">${ICO.h('arrow-up', 20)}</button><button class="btn peq" ${i === b.pasos.length - 1 ? 'disabled' : ''} onclick="ANT.mover(${i},1)" aria-label="Bajar">${ICO.h('arrow-down', 20)}</button><button class="btn peq" onclick="ANT.quitar(${i})">✕</button></div></div>`;
      }).join('')}</div>
      <h2>¿Y después?</h2><p class="sub">Lo que viene cuando se acaba. Saberlo ayuda mucho. Puedes elegir varias cosas: salen al final de la historia.</p>
      <div class="anadir despues">${ESC.DESP.map((d) => `<button class="${b.pasos.some((q) => q.e === d.id) ? 'sel' : ''}" onclick="ANT.despues('${d.id}')"><div>${ICO.h(d.ico, 30)}</div>${d.t}</button>`).join('')}${st.personas.filter((q) => q.papel === 'acomp').map((q) => `<button class="${b.pasos.some((x) => x.e === 'desp_p_' + q.id) ? 'sel' : ''}" onclick="ANT.despues('desp_p_${q.id}')"><div class="desp-cara">${AV.svgSuelto(q, { boca: 'feliz' }, 60, 78)}</div>Con ${esc(q.nombre || 'alguien')}</button>`).join('')}</div>
      <div class="fila desp-otro"><input type="text" id="desp-otro" maxlength="80" placeholder="Otra cosa: escribe qué viene después"><button class="btn" onclick="ANT.despuesOtro()">${ICO.h('plus', 20)}Añadir</button></div>
      <h2>Añadir un paso</h2>
      ${ESC.GRUPOS.map(([tt, ks]) => `<h3 class="anadir-gr">${tt}</h3><div class="anadir">${ks.map((k) => { const e = ESC.E[k]; return `<button onclick="ANT.anadir('${k}')"><div>${ICO.t(e.i, 30)}</div>${esc(e.t)}</button>`; }).join('')}</div>`).join('')}`;
  };

  V.mis = () => {
    const infs = window.SINT && SINT.listaInformes ? SINT.listaInformes() : '';
    if (!st.historias.length) return `<h1>Mis historias</h1><div class="vacio"><div class="mini">${ESC.svg('casa_salir', contexto())}</div><div><b>Aún no hay ninguna historia guardada</b><p class="sub">Crea la primera: eliges qué va a pasar en el médico y ${esc(contexto().prota.nombre)} lo ve paso a paso, de casa a casa.</p><button class="btn pri gordo" onclick="location.hash='#crear'">${ICO.h('plus', 22)}Crear la primera</button></div></div>${infs}`;
    return `<h1>Mis historias</h1><div class="rejilla">${st.historias.map((h) => {
      const ctx = contexto(h);
      return `<div class="tarjeta"><div class="mini">${ESC.svg(h.pasos[Math.min(4, h.pasos.length - 1)].e, ctx)}</div><b>${esc(h.titulo)}</b><small>${h.sinHosp ? '' : esc(ctx.hosp.nombre) + ' · '}${h.pasos.length} pasos</small>
        <div class="fila" style="margin-top:10px"><button class="btn pri peq" onclick="ANT.ver('${h.id}')">${ICO.h('play', 20)}Ver</button><button class="btn peq" onclick="location.hash='#crear/${h.id}'">${ICO.h('pencil', 20)}Cambiar</button>${window.VIDEO ? (() => { const e = VIDEO.estadoHistoria(h); return `<button class="btn peq" onclick="location.hash='#video/${h.id}'">${ICO.h('clapperboard', 20)}Vídeo${e.listos ? ` · ${e.listos}/${h.pasos.length}` : e.haciendo ? ' · haciéndose' : ''}</button>`; })() : ''}<button class="btn peq" id="bc-${h.id}" onclick="ANT.compartir('${h.id}')">${ICO.h('share-2', 20)}Compartir</button><button class="btn peq" id="bh-${h.id}" onclick="ANT.borrarHistoria('${h.id}')" aria-label="Borrar">${ICO.h('trash-2', 20)}</button></div></div>`;
    }).join('')}</div>${infs}`;
  };

  // ---------------- Compartir historias ----------------
  // La historia viaja dentro del propio enlace (tras la #): no pasa por ningún servidor. Van el título, los pasos y los textos cambiados;
  // no van personajes, fotos ni datos de nadie: quien la recibe la ve con su propio protagonista.
  const b64 = { a: (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    de: (t) => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))) };
  const empaquetar = (h) => b64.a(JSON.stringify({ v: 1, t: h.titulo, p: h.pasos.filter((q) => !/^desp_p_/.test(q.e)).map((q) => (q.txt ? [q.e, q.txt] : q.e)) }));
  function desempaquetar(arg) {
    try {
      const o = JSON.parse(b64.de(arg)); if (!o || o.v !== 1 || !Array.isArray(o.p)) return null;
      const pasos = o.p.slice(0, 60).map((q) => (Array.isArray(q) ? { e: String(q[0]), txt: String(q[1] || '').slice(0, 400) || null } : { e: String(q), txt: null })).filter((q) => /^[a-z0-9_]+$/.test(q.e) && ESC.E[q.e]);
      return pasos.length ? { titulo: String(o.t || T('Historia compartida')).slice(0, 120), pasos, faltan: o.p.length - pasos.length } : null;
    } catch (e) { return null; }
  }
  let recibida = null;
  V.h = (arg) => {
    recibida = desempaquetar(arg || '');
    if (!recibida) return `<h1>Historia compartida</h1><div class="vacio"><div><b>Este enlace no se puede abrir</b><p class="sub">Puede que esté cortado o incompleto. Pide a quien te lo mandó que lo envíe otra vez.</p><button class="btn pri" onclick="location.hash='#inicio'">${ICO.h('house', 22)}Ir al inicio</button></div></div>`;
    const ctx = contexto(), r = recibida;
    return `<h1>Te han enviado una historia</h1><p class="sub">Se verá con tu protagonista y tus acompañantes. Si la guardas, después puedes cambiar los pasos y los textos.</p>
      <div class="tarjeta recibida"><h2>${esc(r.titulo)}</h2><small>${r.pasos.length} pasos</small>
        <div class="tira-rec">${r.pasos.map((q, i) => `<figure><div class="mini">${ESC.svg(q.e, ctx)}</div><figcaption>${i + 1}. ${esc(ESC.E[q.e].t)}</figcaption></figure>`).join('')}</div>
        ${r.faltan ? `<p class="sub">${r.faltan === 1 ? 'Un paso no se ha podido cargar.' : 'Algunos pasos no se han podido cargar.'}</p>` : ''}
        <div class="fila" style="margin-top:14px"><button class="btn pri gordo" onclick="ANT.recibir(true)">${ICO.h('save', 22)}Guardar en mis historias</button><button class="btn gordo" onclick="ANT.recibir(false)">${ICO.h('play', 22)}Solo verla ahora</button></div></div>`;
  };

  // ---------------- Router ----------------
  let editando = null;
  function pintar() {
    const [v, arg] = (location.hash.slice(1) || 'inicio').split('/');
    editando = v === 'editar' ? arg : null;
    if (v !== 'crear') borrador = v === 'crear' ? borrador : borrador;
    $('#app').innerHTML = (V[v] || V.inicio)(arg);
    if (v === 'editar') encuadrarCara($('#pruebaCara'));
    altoCab();
    window.PAC && PAC.pintado(v);
    navPerfil();
    document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('activo', a.dataset.v === v || (v === 'editar' && a.dataset.v === 'personajes')));
    const nav = $('#nav'); nav.classList.remove('mas-abierto');
    window.MASMENU && MASMENU.cierra();
    nav.querySelector('.mas').classList.toggle('activo', ['personajes', 'editar', 'coche', 'hospital', 'fotos', 'quienes', 'eleven', 'privacidad', 'ficha', 'pol', 'protege', 'cuenta', 'qr'].includes(v));
  }
  // Alto de la cabecera fija: el avatar del editor se pega justo debajo.
  function altoCab() { const h = document.querySelector('header'); if (h) document.documentElement.style.setProperty('--alto-cab', (getComputedStyle(h).position === 'sticky' ? h.offsetHeight : 0) + 'px'); }
  addEventListener('resize', altoCab);
  function repintar() { const y = scrollY; pintar(); scrollTo(0, y); }
  addEventListener('hashchange', () => { pintar(); scrollTo(0, 0); });
  document.querySelectorAll('#nav [data-i]').forEach((a) => a.insertAdjacentHTML('afterbegin', ICO.h(a.dataset.i, 20)));
  // Menú «Más»: en pantalla grande, un panel con el nombre y para qué sirve cada sección (antes eran iconos sueltos sin nombre).
  const MASMENU = {
    G: [['Herramientas', ['sintomas', 'crear', 'ficha', 'pol', 'protege']], ['Para preparar las historias', ['personajes', 'coche', 'hospital', 'fotos', 'eleven']], ['Tu cuenta y la app', ['cuenta', 'quienes']]],
    D: { sintomas: 'Señalar qué pasa, dónde y cuánto.', crear: 'Hacer una historia nueva, paso a paso.', ficha: 'Cómo comunica, qué le calma y qué le altera.', pol: 'Contar a la policía qué ha pasado, señalando.', protege: 'Contar una agresión o un maltrato sin decirlo en voz alta.',
      personajes: 'Quién sale en las historias: cara, ropa y ayudas.', coche: 'El coche o el transporte del viaje.', hospital: 'El hospital o el centro al que vais.', fotos: 'Fotos reales de vuestra casa, el coche o la consulta.', eleven: 'Convertir una historia en vídeo. Es opcional.', quienes: 'Quién hace SAAC Med y cómo escribirnos.', cuenta: 'Modo privado o completo, tus vínculos y tus códigos QR.' },
    movil: () => matchMedia('(max-width:640px)').matches,
    cierra() { const m = $('#masmenu'); if (m) m.remove(); const b = $('#nav .mas'); if (b) b.setAttribute('aria-expanded', 'false'); },
    alterna() {
      const nav = $('#nav');
      if (MASMENU.movil()) { nav.classList.toggle('mas-abierto'); return; }
      if ($('#masmenu')) { MASMENU.cierra(); return; }
      const v = (location.hash.slice(1) || 'inicio').split('/')[0];
      const fuera = (k) => { const a = nav.querySelector(`[data-v=${k}]`); return a && !a.classList.contains('fuerte'); };
      const fila = (k) => { const a = nav.querySelector(`[data-v=${k}]`); return `<a href="#${k}" class="${v === k ? 'activo' : ''}"><span class="mm-i">${ICO.h(a.dataset.i, 22)}</span><span><b>${esc(a.title)}</b><small>${MASMENU.D[k] || ''}</small></span></a>`; };
      const h = MASMENU.G.map(([t, ks]) => { const l = ks.filter(fuera); return l.length ? `<div><h3>${t}</h3><div class="mm-gr">${l.map(fila).join('')}</div></div>` : ''; }).join('');
      document.querySelector('header').insertAdjacentHTML('beforeend', `<div id="masmenu" role="menu">${h}<div class="mm-pie"><button type="button" class="btn" onclick="MASMENU.cierra();PERFIL.elegir()">${ICO.h('users', 20)}Cambiar de perfil</button></div></div>`);
      $('#nav .mas').setAttribute('aria-expanded', 'true');
    },
  };
  window.MASMENU = MASMENU;
  addEventListener('click', (e) => { if ($('#masmenu') && !e.target.closest('#masmenu') && !e.target.closest('#nav .mas')) MASMENU.cierra(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') MASMENU.cierra(); });

  // ---------------- Reproductor ----------------
  const R = { h: null, i: 0, t: null, inicio: 0, pausa: false };
  function abrir(h) {
    window.CUENTA && CUENTA.evento('historia-vista');
    R.h = h; R.i = 0; R.pausa = !st.ajustes.auto;
    $('#rep').classList.add('abierto');
    document.documentElement.requestFullscreen?.().catch(() => {});
    paso();
  }
  function cerrar() {
    clearInterval(R.t); $('#rep').classList.remove('abierto'); $('#rep').innerHTML = '';
    if (document.fullscreenElement) document.exitFullscreen?.();
  }
  // si se sale de pantalla completa (Esc, gesto del sistema) con el reproductor abierto, se cierra: nunca queda pillado
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('#rep').classList.contains('abierto')) cerrar(); });
  function paso() {
    clearInterval(R.t);
    const h = R.h, ctx = contexto(h);
    const rep = $('#rep');
    if (R.i >= h.pasos.length) {
      rep.innerHTML = `<button class="cerrar" aria-label="Cerrar" onclick="ANT.cerrar()">${ICO.h('x', 28)}</button><div class="escenario fin"><div class="estrella">${ICO.h('star', 150)}</div>${ctx.prota.sinNombre ? '¡Muy bien!' : `¡Muy bien, ${esc(ctx.prota.nombre)}!`}<div class="mandos"><button onclick="ANT.ir(0)" aria-label="Otra vez">${ICO.h('rotate-ccw', 34)}</button><button class="grande" onclick="ANT.cerrar()" aria-label="Terminar">${ICO.h('check', 38)}</button></div></div>`;
      return;
    }
    const p = h.pasos[R.i], e = ESC.E[p.e];
    rep.innerHTML = `<button class="cerrar" aria-label="Cerrar" onclick="ANT.cerrar()">${ICO.h('x', 28)}</button>
      <div class="escenario">${ESC.svg(p.e, ctx)}</div>
      <div class="rotulo">${localStorage.getItem('anticipa.picto') ? `<img class="picto-rot" src="img/arasaac/${p.e === 'oidos' ? 'oidos_exp' : p.e}.png" alt="" onerror="this.remove()">` : ''}${esc(p.txt || e.txt(ctx))}</div>
      <div class="pie"><div class="tira">${h.pasos.map((q, j) => `<div class="${j < R.i ? 'hecho' : j === R.i ? 'ahora' : ''}" onclick="ANT.ir(${j})">${localStorage.getItem('anticipa.picto') ? `<img class="picto" src="img/arasaac/${q.e === 'oidos' ? 'oidos_exp' : q.e}.png" alt="" onerror="this.outerHTML=ICO.t('${ESC.E[q.e].i}',30)">` : ICO.t(ESC.E[q.e].i, 30)}</div>`).join('')}</div>
      <div class="mandos"><button onclick="ANT.ir(${R.i - 1})" ${R.i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICO.h('chevron-left', 34)}</button><button class="grande" id="bpausa" onclick="ANT.pausa()">${ICO.h(R.pausa ? 'play' : 'pause', 34)}</button><button onclick="ANT.ir(${R.i + 1})" aria-label="Siguiente">${ICO.h('chevron-right', 34)}</button></div></div>
      <div class="barra"><i id="progreso"></i></div>`;
    if (window.VIDEO) VIDEO.enEscena(h, R.i, rep.querySelector('.escenario'));
    R.inicio = Date.now(); R.trans = 0;
    R.t = setInterval(() => {
      if (R.pausa) { R.inicio = Date.now() - R.trans; return; }
      R.trans = Date.now() - R.inicio;
      const f = Math.min(1, R.trans / (st.ajustes.seg * 1000));
      const b = $('#progreso'); if (b) b.style.width = f * 100 + '%';
      if (f >= 1) { R.i++; paso(); }
    }, 100);
  }

  // ---------------- Acciones ----------------
  window.ANT = {
    pon(campo, v, sinRepintar) {
      const p = persona(editando); if (!p) return;
      p[campo] = v;
      // al pasar a «Mayor»: unas arruguitas y canas (se pueden cambiar después)
      const CANAS = ['#77736e', '#9a9a9a', '#c7c4bd', '#ececec'];
      if (campo === 'colorPelo') delete p.colorAntes; // lo eligió a mano: se respeta
      if (campo === 'edad' && v === 'mayor') { if (!p.arrugas) p.arrugas = 'pocas'; if (!CANAS.includes(p.colorPelo) && p.pelo !== 'hiyab') { p.colorAntes = p.colorPelo; p.colorPelo = '#c7c4bd'; } }
      // al volver a una edad más joven: fuera arrugas (solo adultos y mayores) y vuelve el color de pelo de antes
      if (campo === 'edad' && v !== 'mayor') { if (v !== 'adulto') p.arrugas = ''; if (p.colorAntes && CANAS.includes(p.colorPelo)) p.colorPelo = p.colorAntes; delete p.colorAntes; if (v === 'pequeno' || v === 'nino') { p.barba = ''; p.bigote = ''; } }
      guardar();
      if (sinRepintar) { $('#vista').innerHTML = AV.svgSuelto(p, { boca: 'sonrisa' }, 320, 420); return; }
      repintar();
    },
    ponMed(k, v) { const p = persona(editando); if (!p) return; p.med = p.med || {}; p.med[k] = v.slice(0, 400); guardar(); },
    falta(k) { const p = persona(editando); p.falta = p.falta || {}; p.falta[k] = !p.falta[k]; guardar(); repintar(); },
    acc(k) { const p = persona(editando); p.acc = p.acc || {}; p.acc[k] = !p.acc[k]; guardar(); repintar(); },
    cara(b) { const p = persona(editando); $('#vista').innerHTML = AV.svgSuelto(p, { boca: b }, 320, 420); const pc = $('#pruebaCara'); if (pc) { pc.innerHTML = AV.svgSuelto(p, { boca: b }, 160, 210); encuadrarCara(pc); } document.querySelectorAll('[data-exp]').forEach(x => x.classList.toggle('sel', x.dataset.exp === b)); },
    azar() { const p = persona(editando); Object.assign(p, AV.azar({ edad: p.edad, sexo: p.sexo, nombre: p.nombre, papel: p.papel, id: p.id })); if (p.papel === 'med') { p.superior = 'bata'; p.acc.fonendo = true; } if (p.papel === 'enf') p.superior = 'pijama'; guardar(); repintar(); },
    nuevo(papel) {
      const p = { ...AV.azar({ edad: papel === 'prota' ? 'nino' : 'mayor' }), id: uid(), papel, nombre: papel === 'prota' ? '' : 'Abuela' };
      st.personas.push(p); guardar(); location.hash = '#editar/' + p.id;
    },
    hazProta(id) { st.protaId = id; guardar(); repintar(); },
    hazAcomp(id) { st.acompIds = st.acompIds.includes(id) ? st.acompIds.filter((x) => x !== id) : [...st.acompIds, id]; guardar(); repintar(); },
    borrarPersona(id) {
      const b = $('#borrarP');
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro? Toca otra vez'; b.classList.add('acento'); return; }
      st.personas = st.personas.filter((p) => p.id !== id);
      st.acompIds = st.acompIds.filter((x) => x !== id);
      st.historias.forEach((h) => { if (Array.isArray(h.acompIds)) h.acompIds = h.acompIds.filter((x) => x !== id); });
      guardar(); location.hash = '#personajes';
    },
    coche(k, v) { st.coche[k] = v; if (k === 'tipo' && v === 'taxi') st.coche.color = '#ffffff'; guardar(); repintar(); },
    hosp(id) { st.hospId = id; guardar(); repintar(); },
    hospFav(id) { st.hospFav = st.hospFav.includes(id) ? st.hospFav.filter((x) => x !== id) : [...st.hospFav, id]; guardar(); repintar(); },
    hospQuitar(id) {
      const b = $('#hq-' + id), propio = st.hospPropios.some((x) => x.id === id);
      if (propio && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro? Toca otra vez'; b.classList.add('acento'); return; }
      if (propio) st.hospPropios = st.hospPropios.filter((x) => x.id !== id); // los suyos se borran
      else if (!st.hospOcultos.includes(id)) st.hospOcultos.push(id); // los de la app solo se esconden: se pueden recuperar
      st.hospFav = st.hospFav.filter((x) => x !== id);
      if (st.hospId === id) { const l = HOSP.todos(st); st.hospId = l.length ? l[0].id : 'centrosalud'; }
      guardar(); repintar();
    },
    hospRecuperar(id) { st.hospOcultos = st.hospOcultos.filter((x) => x !== id); guardar(); repintar(); },
    nh(k, v, rp) { nh[k] = v; if (rp) repintar(); },
    hospNuevo() {
      const nombre = (nh.nombre || '').trim();
      if (!nombre) { const i = $('#nh-nombre'); i.focus(); i.placeholder = 'Escribe el nombre del hospital'; i.style.borderColor = '#e94f37'; return; }
      const h = { id: 'h' + uid(), nombre, ciudad: (nh.ciudad || '').trim(), estilo: nh.estilo, color: nh.color };
      st.hospPropios.push(h); st.hospId = h.id; guardar();
      nh = { nombre: '', ciudad: '', estilo: 'bloque', color: '#f7f7f2' }; repintar(); scrollTo(0, 0);
    },
    plantilla(id) {
      const p = ESC.PLANTILLAS.find((x) => x.id === id);
      const sinH = !!p.pol || OTRAS.includes(p.id);
      borrador = { id: null, sinHosp: sinH || undefined, titulo: p.id === 'libre' ? T('Mi historia') : sinH ? T(p.t) : (window.I18N && I18N.lang() !== 'es' ? `${T(p.t)} · ${hosp(st.hospId).nombre}` : `${p.t} en el ${hosp(st.hospId).nombre}`), hospId: st.hospId, acompIds: [...st.acompIds], pasos: p.pasos.map((e) => ({ e, txt: null })) };
      repintar();
    },
    bacomp(id) {
      const ids = contexto(borrador).acomps.map((a) => a.id);
      borrador.acompIds = id === '' ? [] : ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      repintar();
    },
    bpon(k, v, rp) { borrador[k] = v; if (rp) repintar(); },
    ptxt(i, v) { borrador.pasos[i].txt = v || null; },
    mover(i, d) { const a = borrador.pasos; [a[i], a[i + d]] = [a[i + d], a[i]]; repintar(); },
    quitar(i) { borrador.pasos.splice(i, 1); repintar(); },
    anadir(e) { borrador.pasos.push({ e, txt: null }); repintar(); setTimeout(() => scrollTo(0, document.body.scrollHeight), 50); },
    despues(e) { const i = borrador.pasos.findIndex((q) => q.e === e); if (i >= 0) borrador.pasos.splice(i, 1); else borrador.pasos.push({ e, txt: null }); repintar(); },
    despuesOtro() { const c = $('#desp-otro'), v = (c.value || '').trim(); if (!v) { c.focus(); return; } borrador.pasos.push({ e: 'desp_premio', txt: /^despu[eé]s/i.test(v) ? v : 'Después, ' + v.charAt(0).toLowerCase() + v.slice(1) + (/[.!?]$/.test(v) ? '' : '.') }); repintar(); },
    descartar() { borrador = null; location.hash = '#crear'; repintar(); },
    guardarHistoria() {
      window.CUENTA && CUENTA.evento('historia-guardada');
      if (!borrador.id) { borrador.id = uid(); st.historias.unshift(borrador); }
      else st.historias = st.historias.map((h) => (h.id === borrador.id ? borrador : h));
      guardar(); const id = borrador.id; borrador = null; location.hash = '#mis';
      return id;
    },
    async compartir(id, soloEnlace) {
      const h = st.historias.find((x) => x.id === id), b = $('#bc-' + id); if (!h) return;
      const url = location.origin + location.pathname + '#h/' + empaquetar(h);
      if (!soloEnlace && window.NUBE && NUBE.compartir(h, JSON.parse(b64.de(empaquetar(h))), () => ANT.compartir(id, true))) return;
      const dicho = (t) => { if (!b) return; const antes = b.innerHTML; b.textContent = t; setTimeout(() => { b.innerHTML = antes; }, 2600); };
      window.CUENTA && CUENTA.evento('historia-compartida');
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: h.titulo, text: T('Una historia de SAAC Med') + ': ' + h.titulo, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(url); dicho(T('Enlace copiado')); }
      catch (e) { const ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); dicho(T(ok ? 'Enlace copiado' : 'No se pudo copiar')); }
    },
    recibir(guardarla) {
      if (!recibida) return;
      const h = { id: uid(), titulo: recibida.titulo, hospId: st.hospId, acompIds: [...st.acompIds], pasos: recibida.pasos.map((q) => ({ e: q.e, txt: q.txt })) };
      if (guardarla) { st.historias.unshift(h); guardar(); recibida = null; location.hash = '#mis'; return; }
      abrir(h);
    },
    borrarHistoria(id) {
      const b = $('#bh-' + id);
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; b.classList.add('acento'); return; }
      st.historias = st.historias.filter((h) => h.id !== id); guardar(); repintar();
    },
    ver(id) {
      const h = id ? st.historias.find((x) => x.id === id) : borrador;
      if (!h || !h.pasos.length) return;
      abrir(JSON.parse(JSON.stringify(h)));
    },
    ir(i) { R.i = Math.max(0, i); paso(); },
    pausa() { R.pausa = !R.pausa; const b = $('#bpausa'); if (b) b.innerHTML = ICO.h(R.pausa ? 'play' : 'pause', 34); },
    cerrar,
  };
  addEventListener('keydown', (e) => {
    if (!$('#rep').classList.contains('abierto')) return;
    if (e.key === 'ArrowRight') ANT.ir(R.i + 1);
    if (e.key === 'ArrowLeft') ANT.ir(R.i - 1);
    if (e.key === ' ') { e.preventDefault(); ANT.pausa(); }
    if (e.key === 'Escape') cerrar();
  });
  Object.assign(V, window.ANT_VISTAS || {});
  window.ANTCORE = { V, st, guardar, persona, contexto, esc, repintar: () => repintar(), pintar: () => pintar() };
  pintar();
  if (window.FOTOS) FOTOS.cargar().then(() => repintar());
})();
