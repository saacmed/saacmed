// SAAC Med · «¿Qué me pasa?»: el niño dice qué le pasa siguiendo la anamnesis de propedéutica
// (qué → dónde → cuánto → cómo → desde cuándo) sobre el cuerpo de su propio personaje, y sale un resumen para el médico.
(function () {
  const C = () => window.ANTCORE;
  const esc = (t) => C().esc(t);

  // ---------- Catálogo ----------
  const GRUPOS = [
    { t: 'Me duele o me he hecho daño', ids: ['dolor', 'pupa', 'golpe', 'picor'] },
    { t: 'Respirar, nariz y garganta', ids: ['respirar', 'fatiga', 'tos', 'estornudo', 'mocos', 'nariz'] },
    { t: 'Barriga', ids: ['vomitar', 'caca', 'pis', 'comer'] },
    { t: 'Todo el cuerpo', ids: ['cansado', 'mareo', 'fiebre', 'dormir'] },
    { t: 'Ojos y oídos', ids: ['ojos', 'oidos'] },
    { t: 'Cómo me siento', ids: ['contento', 'tranquilo', 'triste', 'miedo', 'nervioso', 'enfadado', 'sorprendido', 'verguenza', 'aburrido', 'confundido', 'ruido', 'nose'] },
  ];
  const CAT = {
    dolor: { t: 'Me duele', i: '🤕', frase: 'Dolor', zona: 1, cuanto: 1, tipo: [['pincha', '📍 Pincha', 'punzante'], ['aprieta', '✊ Aprieta', 'opresivo'], ['quema', '🔥 Quema / escuece', 'urente (quemazón)'], ['late', '💓 Late (pum, pum)', 'pulsátil'], ['tira', '↔️ Tira', 'tirante'], ['corriente', '⚡ Corriente', 'eléctrico (lancinante)'], ['va_viene', 'Va y viene', 'intermitente'], ['fijo', 'No se quita', 'continuo']] },
    pupa: { t: 'Tengo pupa', i: '🩹', frase: 'Pupa / herida', zona: 1, cuanto: 1, tipo: [['sangra', '🩸 Sangra'], ['hinchado', '🎈 Está hinchado'], ['rojo', '🔴 Está rojo'], ['granos', '🔴 Granitos'], ['costra', '🟤 Costra']] },
    golpe: { t: 'Me he dado un golpe', i: '💥', frase: 'Golpe / caída', zona: 1, cuanto: 1, tipo: [['caido', '🧎 Me he caído'], ['chocado', '🚪 Me he chocado'], ['hinchado', '🎈 Se ha hinchado'], ['no_muevo', '🚫 No lo puedo mover']] },
    picor: { t: 'Me pica', i: '🐜', frase: 'Picor', zona: 1, cuanto: 1, tipo: [['granos', '🔴 Granitos'], ['rojo', '🔴 Está rojo'], ['bicho', '🦟 Picadura'], ['seca', '🏜️ Piel seca']] },
    respirar: { t: 'Me cuesta respirar', i: '🫁', frase: 'Dificultad para respirar', cuanto: 1, tipo: [['ahogo', '😮‍💨 Me ahogo'], ['pitos', '🎵 Pitos en el pecho'], ['rapido', '💨 Respiro muy rápido'], ['al_correr', '🏃 Cuando corro'], ['tumbado', '🛏️ Tumbado']] },
    fatiga: { t: 'Tengo fatiga', i: '😣', frase: 'Fatiga (malestar, angustia)', cuanto: 1, tipo: [['pecho', '🫁 En el pecho, como ahogo'], ['estomago', '🤢 En el estómago, como ganas de vomitar'], ['flojera', '🫠 Flojera, sin fuerzas'], ['sudor', '💦 Sudor frío']] },
    tos: { t: 'Tengo tos', i: '😷', frase: 'Tos', cuanto: 1, tipo: [['seca', '🏜️ Seca'], ['mocos', '🟢 Con mocos'], ['perro', '🐶 Como un perro (ronca)'], ['noche', '🌙 Por la noche'], ['vomito', '🤮 Toso hasta vomitar']] },
    estornudo: { t: 'Estornudo', i: '🤧', frase: 'Estornudos', tipo: [['muchos', '🔁 Muchos seguidos'], ['pica_nariz', '👃 Me pica la nariz'], ['lloran', '💧 Me lloran los ojos'], ['polvo', '🌼 Con el polvo o las flores']] },
    nariz: { t: 'Nariz taponada', i: '👃', frase: 'Nariz taponada', tipo: [['un_lado', 'Un lado'], ['dos', 'Los dos lados'], ['noche', 'Peor por la noche'], ['boca', 'Respiro por la boca']] },
    mocos: { t: 'Tengo mocos', i: '🤧', frase: 'Mocos / nariz', tipo: [['tapada', '👃 Nariz tapada'], ['claros', '💧 Mocos claros'], ['verdes', '🟢 Mocos verdes o amarillos'], ['estornudos', '🤧 Estornudos'], ['sangre', '🩸 Sangre de la nariz']] },
    vomitar: { t: 'Ganas de vomitar', i: '🤢', frase: 'Náuseas / vómitos', cuanto: 1, tipo: [['ganas', '🤢 Solo ganas'], ['vomitado', '🤮 He vomitado'], ['varias', '🔁 Varias veces'], ['al_comer', '🍽️ Al comer'], ['coche', '🚗 En el coche']] },
    caca: { t: 'Caca', i: '💩', frase: 'Caca', tipo: [['liquida', '💧 Caca líquida (diarrea)'], ['no_puedo', '🚫 No puedo hacer caca'], ['duele', '🤕 Me duele al hacer caca'], ['sangre', '🩸 Sangre en la caca'], ['muchas', '🔁 Muchas veces']] },
    pis: { t: 'Pis', i: '🚽', frase: 'Pis', tipo: [['escuece', '🔥 Escuece al hacer pis'], ['mucho', '🔁 Hago pis muchas veces'], ['no_puedo', '🚫 No puedo hacer pis'], ['color', '🟤 Pis de otro color'], ['escapa', '💧 Se me escapa']] },
    comer: { t: 'No quiero comer', i: '🍽️', frase: 'Falta de apetito', tipo: [['nada', '🙅 No como nada'], ['poco', '🤏 Como poco'], ['sed', '🥤 Mucha sed'], ['tragar', '😖 Me duele al tragar']] },
    cansado: { t: 'Estoy cansado', i: '😴', frase: 'Cansancio', cuanto: 1, tipo: [['sueno', '😪 Mucho sueño'], ['sin_fuerzas', '🫠 Sin fuerzas'], ['no_jugar', '🧸 No quiero jugar']] },
    mareo: { t: 'Estoy mareado', i: '😵‍💫', frase: 'Mareo', cuanto: 1, tipo: [['vueltas', '🌀 Todo da vueltas'], ['caer', '⬇️ Me voy a caer'], ['negro', '⚫ Se pone negro'], ['levantar', '🧍 Al levantarme']] },
    fiebre: { t: 'Calor o frío', i: '🥵', frase: 'Fiebre / temperatura', tipo: [['calor', '🥵 Mucho calor'], ['tiritona', '🥶 Frío y tiritona'], ['sudor', '💦 Sudo mucho'], ['medido', '🌡️ Fiebre medida con termómetro']] },
    dormir: { t: 'No puedo dormir', i: '🌙', frase: 'Problemas para dormir', tipo: [['dormirme', '🛏️ No me duermo'], ['despierto', '⏰ Me despierto'], ['pesadillas', '👻 Pesadillas'], ['dolor', '🤕 Me despierta un dolor']] },
    ojos: { t: 'Los ojos', i: '👁️', frase: 'Ojos', tipo: [['pican', '🐜 Me pican'], ['rojos', '🔴 Están rojos'], ['legañas', '🟡 Legañas'], ['veo_mal', '👓 Veo mal'], ['luz', '☀️ Me molesta la luz']] },
    oidos: { t: 'Los oídos', i: '👂', frase: 'Oídos', cuanto: 1, tipo: [['duele', '🤕 Me duele'], ['oigo_mal', '🔇 Oigo mal'], ['sale', '💧 Me sale algo'], ['pitido', '🔔 Pitido']] },
    miedo: { t: 'Tengo miedo', i: '😰', frase: 'Miedo / nervios', cuanto: 1, sinCuando: 1, tipo: [['medico', '🩺 Del médico'], ['pinchazo', '💉 Del pinchazo'], ['sitio', '🏥 De este sitio'], ['solo', '🙋 De quedarme solo']] },
    ruido: { t: 'Me molesta', i: '🔊', frase: 'Molestia sensorial', cuanto: 1, sinCuando: 1, tipo: [['ruido', '🔊 Mucho ruido'], ['luz', '💡 Mucha luz'], ['gente', '👥 Mucha gente'], ['tocar', '✋ Que me toquen'], ['olor', '👃 Un olor']] },
    enfadado: { t: 'Estoy enfadado', i: '😠', frase: 'Enfado', cuanto: 1, sinCuando: 1, tipo: [['esperar', '⏳ Esperar'], ['no_entiendo', '❓ No entiendo qué pasa'], ['casa', '🏠 Quiero ir a casa']] },
    contento: { t: 'Estoy contento', i: '🙂', frase: 'Contento', cuanto: 1, sinCuando: 1 },
    tranquilo: { t: 'Estoy tranquilo', i: '😌', frase: 'Tranquilo', cuanto: 1, sinCuando: 1 },
    triste: { t: 'Estoy triste', i: '😰', frase: 'Triste', cuanto: 1, sinCuando: 1, tipo: [['casa', 'Quiero ir a casa'], ['mama', 'Quiero a mamá o a papá'], ['duele', 'Porque me duele'], ['nose', 'No sé por qué']] },
    nervioso: { t: 'Estoy nervioso', i: '⚡', frase: 'Nervios', cuanto: 1, sinCuando: 1, tipo: [['esperar', 'Por esperar'], ['que_pasa', 'Por lo que me van a hacer'], ['sitio', 'Por este sitio'], ['nose', 'No sé por qué']] },
    sorprendido: { t: 'Me he sorprendido', i: '😮', frase: 'Sorpresa / susto pequeño', cuanto: 1, sinCuando: 1 },
    verguenza: { t: 'Me da vergüenza', i: '🙂', frase: 'Vergüenza', cuanto: 1, sinCuando: 1, tipo: [['desnudar', 'Quitarme la ropa'], ['mirar', 'Que me miren'], ['hablar', 'Hablar'], ['nose', 'No sé por qué']] },
    aburrido: { t: 'Estoy aburrido', i: '⏳', frase: 'Aburrimiento', cuanto: 1, sinCuando: 1 },
    confundido: { t: 'No entiendo', i: '❓', frase: 'No entiende lo que pasa', cuanto: 1, sinCuando: 1 },
    nose: { t: 'Otra cosa / no sé', i: '❓', frase: 'Algo le pasa (sin concretar)', zona: 1, cuanto: 1 },
  };

  // ---------- Preguntas de anamnesis por síntoma (semiología de IMI: temas 2, 12, 13 y 14) ----------
  // Cada opción: [clave, lo que ve el niño, lo que lee el médico, dibujo]. «uno»: una sola respuesta. «si»: solo si…
  const V = (f, c, x) => ({ f, c, x });
  const PREGS = {
    dolor: [
      { k: 'tipo', t: '¿Cómo es el dolor?' },
      { k: 'mas', t: '¿Cuándo duele más?', ops: [['respirar', 'Al respirar hondo', 'aumenta con la inspiración profunda (¿pleurítico?)'], ['toser', 'Al toser', 'aumenta con la tos'], ['mover', 'Al moverme', 'aumenta con los movimientos'], ['tocar', 'Si me tocan ahí', 'se reproduce a la palpación'], ['comer', 'Al comer', 'relación con la comida'], ['caca', 'Al hacer caca o pis', 'con la defecación o la micción'], ['luz', 'Con la luz o el ruido', 'empeora con la luz o el ruido'], ['correr', 'Al correr o jugar', 'con el esfuerzo'], ['noche', 'Por la noche', 'nocturno, le despierta'], ['igual', 'Siempre igual', 'sin factores que lo modifiquen']] },
    ],
    tos: [
      { k: 'clase', t: '¿Cómo es la tos?', uno: 1, ops: [['seca', 'Seca, sin flemas', 'tos seca (no productiva)', V('pan', '#ffffff', 'vacio')], ['flemas', 'Con flemas que escupo', 'tos productiva con expectoración', V('pan', '#e3f2c1')], ['trago', 'Noto flemas, pero me las trago', 'productiva: nota secreciones pero las deglute', V('trago')]] },
      { k: 'esputo', t: '¿Cómo son las flemas?', si: (a) => /flemas|trago/.test((a.r.clase || []).join()), ops: [['mucoso', 'Transparentes, pegajosas', 'esputo mucoso (claro, transparente, viscoso)', V('pan', '#e8f4f8')], ['purulento', 'Amarillas o verdes', 'esputo purulento (amarillo-verdoso)', V('pan', '#b5c94a')], ['seroso', 'Líquidas, con espuma', 'esputo seroso, espumoso', V('pan', '#f5f9ff', 'espuma')], ['hemoptoico', 'Con hilitos de sangre', 'esputo hemoptoico (estrías de sangre)', V('pan', '#e8f4f8', 'hilos')], ['hemoptisis', 'Mucha sangre al toser', 'hemoptisis (sangre al toser)', V('pan', '#c62828')], ['fetido', 'Huelen o saben mal', 'esputo fétido / mal sabor', V('pan', '#b5c94a', 'olor')]] },
      { k: 'cantidad', t: '¿Cuántas flemas cada vez?', uno: 1, si: (a) => /flemas/.test((a.r.clase || []).join()), ops: [['poquito', 'Un poquito', 'muy escasa', V('nivel', '#e3f2c1', { n: 0.15, de: 'esputo' })], ['poco', 'Poco', 'escasa', V('nivel', '#e3f2c1', { n: 0.38, de: 'esputo' })], ['bastante', 'Bastante', 'moderada', V('nivel', '#e3f2c1', { n: 0.62, de: 'esputo' })], ['mucho', 'Mucho', 'abundante', V('nivel', '#e3f2c1', { n: 0.92, de: 'esputo' })]] },
      { k: 'momento', t: '¿Cuándo toses más?', ops: [['manana', 'Al levantarme', 'matutina'], ['noche', 'Por la noche', 'nocturna'], ['tumbado', 'Al tumbarme', 'en decúbito'], ['correr', 'Al correr o jugar', 'con el esfuerzo'], ['comer', 'Al comer o beber', 'con la ingesta (¿aspiración?)'], ['frio', 'Con el frío o el polvo', 'con aire frío / irritantes'], ['siempre', 'Todo el rato', 'continua']] },
      { k: 'como', t: '¿Cómo suena o qué pasa?', ops: [['perro', 'Ronca, como un perro', 'tos perruna (laríngea)'], ['pitos', 'Con pitos al respirar', 'con sibilancias'], ['seguidas', 'Muchas seguidas y luego un ruido al coger aire', 'en accesos (quintosa) con gallo inspiratorio'], ['vomito', 'Toso hasta vomitar', 'emetizante'], ['duele', 'Me duele el pecho al toser', 'dolor torácico con la tos'], ['voz', 'Se me cambia la voz', 'con disfonía']] },
    ],
    vomitar: [
      { k: 'clase', t: '¿Qué te pasa?', uno: 1, ops: [['nauseas', 'Solo tengo ganas', 'náuseas sin vómito', V('cuenco', null, 'vacio')], ['vomito', 'He vomitado', 'vómitos', V('cuenco', '#e0c07a', 'comida')], ['sube', 'Me sube la comida a la boca sin querer', 'regurgitación (sin esfuerzo de vómito)', V('sube')]] },
      { k: 'veces', t: '¿Cuántas veces has vomitado?', uno: 1, si: (a) => /vomito/.test((a.r.clase || []).join()), ops: [['una', 'Una vez', '1 vez'], ['pocas', '2 o 3 veces', '2-3 veces'], ['muchas', 'Muchas veces', 'más de 4 veces']] },
      { k: 'aspecto', t: '¿Cómo era el vómito?', si: (a) => /vomito|sube/.test((a.r.clase || []).join()), ops: [['comida', 'Comida', 'alimentario', V('cuenco', '#e0c07a', 'comida')], ['vieja', 'Comida de hace mucho', 'alimentos de horas o días antes (¿de retención?)', V('cuenco', '#b39a5f', 'comida')], ['claro', 'Líquido claro', 'líquido claro / mucoso', V('cuenco', '#e8f4f8')], ['bilis', 'Amarillo o verde', 'bilioso', V('cuenco', '#9ccc65')], ['sangre', 'Con sangre roja', 'hematemesis (sangre roja)', V('cuenco', '#c62828')], ['cafe', 'Oscuro, como posos de café', 'en posos de café (hematemesis)', V('cuenco', '#4e342e', 'posos')], ['olor', 'Huele a caca', 'fecaloide', V('cuenco', '#795548', 'olor')]] },
      { k: 'cantidad', t: '¿Cuánto vomitas cada vez?', uno: 1, si: (a) => /vomito|sube/.test((a.r.clase || []).join()), ops: [['poquito', 'Un poquito', 'muy escaso', V('nivel', '#e0c07a', { n: 0.15, de: 'aspecto' })], ['poco', 'Poco', 'escaso', V('nivel', '#e0c07a', { n: 0.38, de: 'aspecto' })], ['bastante', 'Bastante', 'moderado', V('nivel', '#e0c07a', { n: 0.62, de: 'aspecto' })], ['mucho', 'Mucho', 'abundante (copioso)', V('nivel', '#e0c07a', { n: 0.92, de: 'aspecto' })]] },
      { k: 'cuando', t: '¿Cuándo vomitas?', ops: [['comer', 'Justo al comer', 'inmediatamente tras la ingesta'], ['despues', 'Un rato después de comer', 'horas después de comer'], ['manana', 'Al levantarme', 'matutino, en ayunas'], ['coche', 'En el coche', 'con el movimiento (cinetosis)'], ['toser', 'Después de toser', 'tras accesos de tos'], ['cabeza', 'Con dolor de cabeza', 'con cefalea'], ['barriga', 'Con dolor de barriga', 'con dolor abdominal'], ['nervios', 'Cuando estoy nervioso', 'con ansiedad']] },
      { k: 'beber', t: '¿Puedes beber agua sin vomitar?', uno: 1, ops: [['si', 'Sí', 'tolera líquidos'], ['poco', 'Solo poquito', 'tolera poca cantidad'], ['no', 'No, lo vomito', 'no tolera líquidos']] },
    ],
    caca: [
      { k: 'aspecto', t: '¿Cómo es la caca?', ops: [['bolitas', 'Bolitas duras', 'heces duras en bolas (estreñimiento)', V('caca', '#6d4c41', 'bolitas')], ['normal', 'Normal', 'heces formadas', V('caca', '#8d6e63', 'normal')], ['blanda', 'Blanda', 'heces blandas', V('caca', '#a1887f', 'blanda')], ['liquida', 'Líquida', 'heces líquidas (diarrea)', V('caca', '#bcaaa4', 'liquida')], ['roja', 'Con sangre roja', 'rectorragia (sangre roja)', V('caca', '#8d6e63', 'sangre')], ['negra', 'Negra y pegajosa', 'heces negras, pegajosas (¿melena?)', V('caca', '#212121', 'normal')], ['moco', 'Con mocos', 'con moco', V('caca', '#a1887f', 'moco')], ['clara', 'Muy clara, casi blanca', 'heces claras (¿acolia?)', V('caca', '#e6dcc3', 'normal')]] },
      { k: 'veces', t: '¿Cuántas veces?', uno: 1, ops: [['dias', 'Hace días que no hago', 'sin deposición desde hace días'], ['normal', 'Como siempre', 'ritmo habitual'], ['muchas', 'Muchas veces', 'aumento del número de deposiciones']] },
      { k: 'pasa', t: '¿Qué más pasa?', ops: [['duele', 'Me duele al hacer caca', 'defecación dolorosa'], ['ganas', 'Sigo con ganas después', 'tenesmo rectal'], ['escapa', 'Se me escapa', 'incontinencia'], ['hierro', 'Tomo hierro', 'toma hierro oral (heces negras no pegajosas)']] },
    ],
    pis: [
      { k: 'que', t: '¿Qué te pasa al hacer pis?', ops: [['escuece', 'Escuece o quema', 'disuria (escozor al orinar)', V('pisv', '#f2994a', 'flame')], ['mucho', 'Voy muchas veces y sale poco', 'polaquiuria', V('pisv', '#2f7fb8', 'repeat')], ['urgencia', 'Me entran ganas de repente y no aguanto', 'urgencia miccional', V('pisv', '#e0a800', 'zap')], ['escapa', 'Se me escapa de día', 'incontinencia', V('pisv', '#2f7fb8', 'droplets')], ['noche', 'Me levanto por la noche a hacer pis', 'nicturia', V('pisv', '#5c6bc0', 'moon')], ['cama', 'Me hago pis en la cama', 'enuresis nocturna', V('pisv', '#5c6bc0', 'bed')], ['cuesta', 'Me cuesta empezar o sale flojito', 'dificultad para iniciar la micción / chorro débil', V('pisv', '#78909c', 'hourglass')], ['gotas', 'Sale a gotas o se corta', 'micción entrecortada / goteo', V('pisv', '#2f7fb8', 'droplet')], ['no_puedo', 'Quiero y no puedo', 'retención urinaria', V('pisv', '#d64545', 'x')], ['ganas', 'Sigo con ganas después', 'tenesmo vesical', V('pisv', '#e08a1e', 'circle-help')], ['mucho_vol', 'Hago muchísimo pis y tengo mucha sed', 'poliuria con polidipsia', V('pisv', '#1f9fb8', 'cup-soda')], ['poco_vol', 'Hago muy poquito pis en todo el día', 'oliguria', V('pisv', '#d64545', 'minus')]] },
      { k: 'color', t: '¿Cómo es el pis?', ops: [['claro', 'Clarito, normal', 'orina clara', V('vaso', '#fff59d')], ['oscuro', 'Amarillo oscuro', 'orina concentrada', V('vaso', '#f9a825')], ['cola', 'Muy oscuro, como refresco de cola', 'orina muy oscura (¿coluria?)', V('vaso', '#6d4c41')], ['rojo', 'Rojo o con sangre', 'hematuria', V('vaso', '#e57373')], ['turbio', 'Turbio, con grumitos', 'orina turbia', V('vaso', '#e6ee9c', 'turbio')], ['espuma', 'Con mucha espuma', 'orina espumosa (¿proteinuria?)', V('vaso', '#fff59d', 'espuma')], ['olor', 'Huele muy mal', 'orina maloliente', V('vaso', '#fff176', 'olor')]] },
      { k: 'cantidad', t: '¿Cuánto pis haces cada vez?', uno: 1, ops: [['poquito', 'Un poquito', 'muy poca cantidad por micción', V('nivel', '#fff59d', { n: 0.15, de: 'color' })], ['poco', 'Poco', 'poca cantidad por micción', V('nivel', '#fff59d', { n: 0.38, de: 'color' })], ['bastante', 'Bastante', 'cantidad normal por micción', V('nivel', '#fff59d', { n: 0.62, de: 'color' })], ['mucho', 'Mucho', 'mucha cantidad por micción', V('nivel', '#fff59d', { n: 0.92, de: 'color' })]] },
      { k: 'sangre', t: '¿Cuándo sale la sangre?', uno: 1, si: (a) => (a.r.color || []).includes('rojo'), ops: [['inicio', 'Al empezar', 'hematuria inicial (¿uretral?)', V('chorro', null, 'inicio')], ['total', 'Todo el rato', 'hematuria total', V('chorro', null, 'total')], ['final', 'Al final', 'hematuria terminal (¿vesical?)', V('chorro', null, 'final')]] },
      { k: 'dolor', t: '¿Te duele en algún sitio?', ops: [['abajo', 'Abajo de la barriga', 'dolor hipogástrico (vesical)'], ['lado', 'En un lado de la espalda', 'dolor lumbar (¿renal?)'], ['ingle', 'Desde la espalda hasta la ingle', 'dolor lumbar irradiado a la ingle (¿cólico renal?)'], ['genital', 'En el pito o la vulva', 'dolor genital / uretral'], ['no', 'No me duele', 'sin dolor']] },
      { k: 'mas', t: '¿Algo más?', ops: [['fiebre', 'Fiebre o tiritona', 'con fiebre / escalofríos (¿pielonefritis?)'], ['hinchado', 'Ojos o piernas hinchados', 'edemas'], ['vomito', 'Ganas de vomitar', 'con náuseas o vómitos'], ['sed', 'Mucha sed', 'polidipsia']] },
    ],
    respirar: [
      { k: 'cuando', t: '¿Cuándo te falta el aire?', uno: 1, ops: [['mucho', 'Solo corriendo mucho', 'con grandes esfuerzos (NYHA I)'], ['escaleras', 'Al subir escaleras o correr un poco', 'con esfuerzos moderados (NYHA II)'], ['andar', 'Al andar o vestirme', 'con esfuerzos ligeros (NYHA III)'], ['quieto', 'Estando quieto', 'en reposo (NYHA IV)']] },
      { k: 'mas', t: '¿Qué más pasa?', ops: [['tumbado', 'Tumbado me ahogo, tengo que sentarme', 'ortopnea'], ['despierta', 'Me despierta por la noche', 'disnea paroxística nocturna'], ['pitos', 'Pitos en el pecho', 'sibilancias'], ['rapido', 'Respiro muy rápido', 'taquipnea'], ['derepente', 'Empezó de repente', 'inicio brusco'], ['duele', 'Me duele al coger aire', 'dolor con la inspiración'], ['nervios', 'Con nervios o miedo', 'en relación con ansiedad']] },
    ],
    fiebre: [
      { k: 'grados', t: '¿Cuánto marcó el termómetro?', uno: 1, ops: [['nomedido', 'No lo hemos medido', 'temperatura no medida', V('termo', null, '?')], ['37', 'Entre 37 y 37,9', 'febrícula (37-37,9 °C)', V('termo', null, '37,5')], ['38', 'Entre 38 y 38,9', 'fiebre 38-38,9 °C', V('termo', null, '38,5')], ['39', '39 o más', 'fiebre ≥ 39 °C', V('termo', null, '39,5')]] },
      { k: 'como', t: '¿Cómo es?', ops: [['tiritona', 'Frío y tiritona', 'escalofríos / tiritona'], ['sudor', 'Sudo mucho', 'sudoración'], ['va_viene', 'Va y viene', 'intermitente'], ['tarde', 'Sube por la tarde o la noche', 'vespertina / nocturna'], ['baja', 'Baja con la medicina', 'cede con antitérmicos'], ['no_baja', 'No baja con la medicina', 'no cede con antitérmicos']] },
    ],
    mocos: [
      { k: 'color', t: '¿Cómo son los mocos?', ops: [['claros', 'Claros, como agua', 'rinorrea acuosa', V('pan', '#e8f4f8')], ['blancos', 'Blancos y espesos', 'mucosa espesa', V('pan', '#f1f1e6')], ['verdes', 'Amarillos o verdes', 'mucopurulenta', V('pan', '#b5c94a')], ['sangre', 'Con sangre', 'con sangre / epistaxis', V('pan', '#e8f4f8', 'hilos')]] },
      { k: 'mas', t: '¿Qué más pasa?', ops: [['tapada', 'Nariz tapada', 'obstrucción nasal'], ['estornudos', 'Estornudos', 'estornudos'], ['garganta', 'Me caen a la garganta', 'goteo posnasal'], ['un_lado', 'Solo por un lado', 'unilateral']] },
    ],
    mareo: [{ k: 'tipo', t: '¿Cómo es el mareo?', ops: [['vueltas', 'Todo da vueltas', 'vértigo (sensación de giro)'], ['caer', 'Me voy a caer', 'inestabilidad'], ['negro', 'Se me pone todo negro', 'presíncope (visión oscura)'], ['levantar', 'Al levantarme', 'al incorporarse (¿ortostático?)'], ['pitido', 'Me pitan los oídos', 'con acúfenos'], ['vomito', 'Con ganas de vomitar', 'con náuseas']] }],
    ojos: [{ k: 'tipo', t: '¿Qué les pasa a los ojos?', ops: [['pican', 'Me pican', 'prurito ocular'], ['rojos', 'Están rojos', 'ojo rojo'], ['legañas', 'Tienen legañas', 'secreción conjuntival'], ['veo_mal', 'Veo mal', 'disminución de la visión'], ['doble', 'Veo doble', 'diplopía'], ['luz', 'Me molesta la luz', 'fotofobia'], ['duele', 'Me duelen', 'dolor ocular']] }],
    oidos: [{ k: 'tipo', t: '¿Qué les pasa a los oídos?', ops: [['duele', 'Me duele', 'otalgia'], ['oigo_mal', 'Oigo mal', 'hipoacusia'], ['sale', 'Me sale algo', 'otorrea'], ['pitido', 'Me pitan', 'acúfenos'], ['tapado', 'Lo noto tapado', 'sensación de taponamiento']] }],
    comer: [{ k: 'tipo', t: '¿Qué te pasa con la comida?', ops: [['nada', 'No como nada', 'anorexia (no come)'], ['poco', 'Como poco', 'hiporexia'], ['sed', 'Tengo mucha sed', 'polidipsia'], ['tragar', 'Me duele al tragar', 'odinofagia'], ['atasca', 'Se me atasca al tragar', 'disfagia'], ['ardor', 'Me arde aquí arriba', 'pirosis (ardor retroesternal)']] }],
    pupa: [
      { k: 'tipo', t: '¿Cómo es la pupa?', ops: [['sangra', 'Sangra', 'sangra', V('ic', '#d64545', 'droplet')], ['hinchado', 'Está hinchada', 'tumefacción', V('ic', '#2C9697', 'circle')], ['rojo', 'Roja y caliente', 'eritema y calor local', V('ic', '#f2994a', 'flame')], ['pus', 'Tiene pus (amarillo)', 'supuración', V('ic', '#e0a800', 'droplet')], ['granos', 'Granitos', 'pápulas', V('ic', '#2C9697', 'circle-dot')], ['ampolla', 'Ampollas con agua', 'vesículas / ampollas', V('ic', '#2C9697', 'circle')], ['costra', 'Costra', 'costra', V('ic', '#2C9697', 'circle-dot')], ['abierta', 'Herida abierta', 'herida abierta', V('ic', '#2C9697', 'bandage')]] },
      { k: 'como', t: '¿Cómo te la hiciste?', ops: [['corte', 'Me corté', 'herida incisa', V('ic', '#2C9697', 'scissors')], ['rasco', 'Me rasqué', 'excoriación por rascado', V('ic', '#2C9697', 'hand')], ['quema', 'Me quemé', 'quemadura', V('ic', '#d64545', 'flame')], ['caida', 'Me caí', 'abrasión por caída', V('ic', '#2C9697', 'arrow-big-down')], ['animal', 'Un animal me mordió o arañó', 'mordedura / arañazo de animal', V('ic', '#d64545', 'dog')], ['sola', 'Salió sola', 'apareció sin causa conocida', V('ic', '#2C9697', 'sparkles')]] }
    ],
    golpe: [
      { k: 'tipo', t: '¿Cómo fue el golpe?', ops: [['caido', 'Me caí', 'caída', V('ic', '#2C9697', 'arrow-big-down')], ['chocado', 'Me choqué', 'choque contra un objeto', V('ic', '#2C9697', 'door-open')], ['hinchado', 'Se ha hinchado', 'tumefacción', V('ic', '#2C9697', 'circle')], ['morado', 'Se ha puesto morado', 'hematoma', V('ic', '#7e57c2', 'circle-dot')], ['no_muevo', 'No lo puedo mover', 'impotencia funcional', V('ic', '#d64545', 'ban')], ['torcido', 'Se ve torcido', 'deformidad', V('ic', '#d64545', 'arrow-right')], ['herida', 'Tiene herida', 'herida', V('ic', '#2C9697', 'bandage')]] },
      { k: 'despues', t: '¿Y después del golpe…?', ops: [['vomito', 'Vomité', 'vómitos tras el golpe', V('ic', '#d64545', 'circle-alert')], ['dormido', 'Me dormí o me desmayé', 'pérdida de conciencia / somnolencia', V('ic', '#d64545', 'bed')], ['cabeza', 'Me duele la cabeza', 'cefalea', V('ic', '#2C9697', 'brain')], ['raro', 'Veo raro', 'alteración visual', V('ic', '#d64545', 'eye')], ['normal', 'Nada más', 'sin otros síntomas', V('ic', '#2C9697', 'smile')]] }
    ],
    picor: [
      { k: 'tipo', t: '¿Cómo es el picor?', ops: [['granos', 'Granitos', 'pápulas', V('ic', '#2C9697', 'circle-dot')], ['ronchas', 'Ronchas que van y vienen', 'habones (¿urticaria?)', V('ic', '#2C9697', 'circle')], ['rojo', 'Está rojo', 'eritema', V('ic', '#f2994a', 'flame')], ['bicho', 'Picadura', 'picadura de insecto', V('ic', '#2C9697', 'bug')], ['seca', 'Piel seca', 'xerosis (piel seca)', V('ic', '#2C9697', 'leaf')], ['noche', 'Pica más por la noche', 'prurito nocturno', V('ic', '#2C9697', 'moon')]] },
      { k: 'mas', t: '¿Empezó después de…?', ops: [['comer', 'Comer algo', 'tras un alimento (¿alergia?)', V('ic', '#2C9697', 'utensils')], ['jabon', 'Un jabón o una crema', 'tras un jabón o crema (¿contacto?)', V('ic', '#2C9697', 'spray-can')], ['animal', 'Tocar un animal', 'tras contacto con animales', V('ic', '#2C9697', 'cat')], ['medicina', 'Una medicina', 'tras un medicamento', V('ic', '#d64545', 'pill')], ['casa', 'A otros de casa también les pica', 'convivientes con prurito (¿escabiosis?)', V('ic', '#2C9697', 'users')]] }
    ],
    fatiga: [
      { k: 'tipo', t: '¿Cómo es la fatiga?', ops: [['pecho', 'En el pecho, como ahogo', 'disnea', V('ic', '#2C9697', 'wind')], ['estomago', 'En el estómago, ganas de vomitar', 'náusea', V('ic', '#2C9697', 'circle-alert')], ['flojera', 'Flojera, sin fuerzas', 'astenia', V('ic', '#2C9697', 'battery-low')], ['sudor', 'Sudor frío', 'sudoración fría', V('ic', '#d64545', 'droplets')]] }
    ],
    estornudo: [
      { k: 'tipo', t: '¿Cómo estornudas?', ops: [['muchos', 'Muchos seguidos', 'en salvas', V('ic', '#2C9697', 'repeat')], ['pica_nariz', 'Me pica la nariz', 'prurito nasal', V('ic', '#2C9697', 'hand')], ['lloran', 'Me lloran los ojos', 'lagrimeo', V('ic', '#2C9697', 'droplets')], ['polvo', 'Con el polvo o las flores', 'con polvo o pólenes', V('ic', '#2C9697', 'flower-2')], ['animal', 'Con animales', 'con animales', V('ic', '#2C9697', 'cat')], ['manana', 'Al levantarme', 'matutinos', V('ic', '#2C9697', 'sunrise')]] }
    ],
    nariz: [
      { k: 'tipo', t: '¿Cómo está la nariz?', ops: [['un_lado', 'Tapada de un lado', 'obstrucción unilateral', V('ic', '#2C9697', 'arrow-left')], ['dos', 'Tapada de los dos lados', 'obstrucción bilateral', V('ic', '#2C9697', 'circle-off')], ['noche', 'Peor por la noche', 'empeora por la noche', V('ic', '#2C9697', 'moon')], ['boca', 'Respiro por la boca', 'respiración oral', V('ic', '#2C9697', 'wind')], ['ronca', 'Ronco', 'ronquido', V('ic', '#2C9697', 'volume-2')], ['sangra', 'Me sale sangre', 'epistaxis', V('ic', '#d64545', 'droplet')], ['olor', 'No huelo', 'hiposmia', V('ic', '#2C9697', 'ban')]] }
    ],
    cansado: [
      { k: 'tipo', t: '¿Cómo es el cansancio?', ops: [['sueno', 'Mucho sueño', 'somnolencia', V('ic', '#2C9697', 'bed')], ['sin_fuerzas', 'Sin fuerzas', 'astenia', V('ic', '#2C9697', 'battery-low')], ['no_jugar', 'No quiero jugar', 'apatía', V('ic', '#2C9697', 'toy-brick')], ['manana', 'Desde que me levanto', 'desde que se levanta', V('ic', '#2C9697', 'sunrise')], ['tarde', 'Peor por la tarde', 'empeora a lo largo del día', V('ic', '#2C9697', 'sunset')], ['peso', 'He adelgazado', 'pérdida de peso', V('ic', '#d64545', 'weight')], ['palido', 'Estoy pálido', 'palidez', V('ic', '#2C9697', 'user-round')]] }
    ],
    dormir: [
      { k: 'tipo', t: '¿Qué te pasa al dormir?', ops: [['dormirme', 'Me cuesta dormirme', 'insomnio de conciliación', V('ic', '#2C9697', 'bed')], ['despierto', 'Me despierto por la noche', 'despertares nocturnos', V('ic', '#2C9697', 'alarm-clock')], ['temprano', 'Me despierto muy pronto', 'despertar precoz', V('ic', '#2C9697', 'sunrise')], ['pesadillas', 'Pesadillas', 'pesadillas', V('ic', '#2C9697', 'ghost')], ['dolor', 'Me despierta un dolor', 'le despierta el dolor', V('ic', '#d64545', 'zap')], ['ronca', 'Ronco o paro de respirar', 'ronquido / pausas respiratorias', V('ic', '#d64545', 'volume-2')], ['sudor', 'Sudo por la noche', 'sudoración nocturna', V('ic', '#2C9697', 'droplets')]] }
    ],
    miedo: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    ruido: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    enfadado: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    triste: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    nervioso: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    verguenza: [{ k: 'tipo', t: '¿Por qué?' }, { k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
    confundido: [{ k: 'ayuda', t: '¿Qué te ayuda?', pre: 'le ayuda: ', ops: [['abrazo', 'Un abrazo', 'un abrazo', V('ic', '#2C9697', 'hand-heart')], ['silencio', 'Silencio', 'silencio', V('ic', '#2C9697', 'volume-x')], ['cascos', 'Mis cascos', 'cascos para el ruido', V('ic', '#2C9697', 'headphones')], ['salir', 'Salir un rato', 'salir un rato', V('ic', '#2C9697', 'door-open')], ['juguete', 'Mi juguete', 'su juguete', V('ic', '#2C9697', 'toy-brick')], ['musica', 'Música', 'música', V('ic', '#2C9697', 'music')], ['tablet', 'La tablet', 'la tablet', V('ic', '#2C9697', 'smartphone')], ['luz', 'Menos luz', 'menos luz', V('ic', '#2C9697', 'lightbulb-off')], ['explicar', 'Que me expliquen qué va a pasar', 'que le expliquen qué va a pasar', V('ic', '#2C9697', 'circle-help')], ['agua', 'Beber agua', 'beber agua', V('ic', '#2C9697', 'cup-soda')], ['solo', 'Estar solo un momento', 'estar solo un momento', V('ic', '#2C9697', 'user-round')]] }],
  };
  // Los síntomas sin preguntas propias usan su lista «tipo» como una sola pregunta.
  // Siempre que sale algo del cuerpo (vómito, flemas, mocos, caca, pis, sangre, lo que sale del oído o las legañas)
  // se pregunta cómo es y cuánto (criterio de Santi, 27-12-2026).
  const CANT = (col, de, txt) => [['poquito', 'Un poquito', `muy escasa${txt}`, V('nivel', col, { n: 0.15, de })], ['poco', 'Poco', `escasa${txt}`, V('nivel', col, { n: 0.38, de })], ['bastante', 'Bastante', `moderada${txt}`, V('nivel', col, { n: 0.62, de })], ['mucho', 'Mucho', `abundante${txt}`, V('nivel', col, { n: 0.9, de })]];
  const tiene = (k, re) => (a) => re.test(((a.r || {})[k] || []).join());
  const VOM_ASP = PREGS.vomitar.find((q) => q.k === 'aspecto');
  const vomito = (si) => [
    { k: 'vaspecto', t: '¿Cómo era el vómito?', si, ops: VOM_ASP.ops },
    { k: 'vcantidad', t: '¿Cuánto vomitaste?', uno: 1, si, ops: PREGS.vomitar.find((q) => q.k === 'cantidad').ops.map((o) => [o[0], o[1], o[2], V('nivel', o[3].c, { ...o[3].x, de: 'vaspecto' })]) },
  ];
  // Tos: la cantidad también si se traga las flemas; y si tose hasta vomitar, cómo y cuánto vomita.
  PREGS.tos.find((q) => q.k === 'cantidad').si = tiene('clase', /flemas|trago/);
  PREGS.tos.push(...vomito(tiene('como', /vomito/)));
  // Golpe, mareo y pis: si ha vomitado, cómo y cuánto.
  PREGS.golpe.push(...vomito(tiene('despues', /vomito/)));
  PREGS.mareo.push(...vomito(tiene('tipo', /vomito/)));
  PREGS.pis.push(...vomito(tiene('mas', /vomito/)));
  // Mocos: cuántos.
  PREGS.mocos.splice(1, 0, { k: 'cantidad', t: '¿Cuántos mocos?', uno: 1, ops: CANT('#e8f4f8', 'color', ' (rinorrea)') });
  // Caca: cuánta cada vez.
  PREGS.caca.splice(1, 0, { k: 'cantidad', t: '¿Cuánta caca cada vez?', uno: 1, ops: CANT('#8d6e63', 'aspecto', ' por deposición') });
  // Pupa que sangra o tiene pus: cuánto.
  PREGS.pupa.splice(1, 0, { k: 'cantidad', t: '¿Cuánto sale?', uno: 1, si: tiene('tipo', /sangra|pus/), ops: CANT('#d64545', 'tipo', '') });
  // Oídos: qué sale y cuánto.
  PREGS.oidos.push(
    { k: 'sale', t: '¿Qué te sale del oído?', si: tiene('tipo', /sale/), ops: [['agua', 'Líquido claro', 'otorrea serosa (clara)', V('vaso', '#e8f4f8')], ['pus', 'Amarillo o verde', 'otorrea purulenta', V('vaso', '#b5c94a')], ['sangre', 'Sangre', 'otorragia', V('vaso', '#e57373')], ['cera', 'Cera marrón', 'cerumen', V('vaso', '#a1887f')]] },
    { k: 'cantidad', t: '¿Cuánto sale?', uno: 1, si: tiene('tipo', /sale/), ops: CANT('#b5c94a', 'sale', '') });
  // Ojos con legañas: cómo son y cuántas.
  PREGS.ojos.push(
    { k: 'legana', t: '¿Cómo son las legañas?', si: tiene('tipo', /legañas/), ops: [['blancas', 'Blancas o claras', 'secreción mucosa', V('pan', '#f1f1e6')], ['amarillas', 'Amarillas o verdes', 'secreción purulenta', V('pan', '#b5c94a')], ['pegados', 'Me pegan los ojos al despertar', 'ojos pegados al despertar', V('pan', '#e0c07a')]] },
    { k: 'cantidad', t: '¿Cuántas legañas?', uno: 1, si: tiene('tipo', /legañas/), ops: CANT('#e0c07a', 'legana', '') });

  for (const [id, d] of Object.entries(CAT)) d.pregs = PREGS[id] || (d.tipo ? [{ k: 'tipo', t: '¿Cómo es?' }] : []);
  for (const d of Object.values(CAT)) { for (const q of d.pregs) if (!q.ops) q.ops = d.tipo || []; d.pregs = d.pregs.filter((q) => q.ops.length); }
  // Un dibujo (icono) para cada opción que aún no lo tenga.
  const ICOS = {
    'dolor.mas': { respirar: 'wind', toser: 'activity', mover: 'arrow-right', tocar: 'hand', comer: 'utensils', caca: 'toilet', luz: 'sun', correr: 'footprints', noche: 'moon', igual: 'minus' },
    'tos.momento': { manana: 'sunrise', noche: 'moon', tumbado: 'bed', correr: 'footprints', comer: 'utensils', frio: 'snowflake', siempre: 'repeat' },
    'tos.como': { perro: 'dog', pitos: 'music', seguidas: 'repeat', vomito: 'circle-alert', duele: 'zap', voz: 'volume-2' },
    'vomitar.cuando': { comer: 'utensils', despues: 'clock', manana: 'sunrise', coche: 'car', toser: 'wind', cabeza: 'brain', barriga: 'circle-dot', nervios: 'heart-pulse' },
    'vomitar.beber': { si: 'cup-soda', poco: 'droplet', no: 'droplet-off' },
    'caca.veces': { dias: 'calendar', normal: 'check', muchas: 'repeat' },
    'caca.pasa': { duele: 'zap', ganas: 'circle-help', escapa: 'droplets', hierro: 'pill' },
    'pis.dolor': { abajo: 'arrow-down', lado: 'arrow-left', ingle: 'arrow-right', genital: 'map-pin', no: 'smile' },
    'pis.mas': { fiebre: 'thermometer-sun', hinchado: 'circle', vomito: 'circle-alert', sed: 'cup-soda' },
    'respirar.cuando': { mucho: 'volleyball', escaleras: 'footprints', andar: 'person-standing', quieto: 'sofa' },
    'respirar.mas': { tumbado: 'bed', despierta: 'moon', pitos: 'music', rapido: 'wind', derepente: 'zap', duele: 'activity', nervios: 'heart-pulse' },
    'fiebre.como': { tiritona: 'thermometer-snowflake', sudor: 'droplets', va_viene: 'repeat', tarde: 'sunset', baja: 'pill', no_baja: 'pill' },
    'mocos.mas': { tapada: 'circle-off', estornudos: 'wind', garganta: 'arrow-down', un_lado: 'arrow-left' },
    'mareo.tipo': { vueltas: 'tornado', caer: 'arrow-big-down', negro: 'eye-closed', levantar: 'arrow-up', pitido: 'bell', vomito: 'circle-alert' },
    'ojos.tipo': { pican: 'bug', rojos: 'eye', legañas: 'droplet', veo_mal: 'glasses', doble: 'images', luz: 'sun', duele: 'zap' },
    'oidos.tipo': { duele: 'zap', oigo_mal: 'ear-off', sale: 'droplet', pitido: 'bell', tapado: 'circle-off' },
    'comer.tipo': { nada: 'ban', poco: 'minus', sed: 'cup-soda', tragar: 'zap', atasca: 'circle-alert', ardor: 'flame' },
    'miedo.tipo': { medico: 'stethoscope', pinchazo: 'syringe', sitio: 'hospital', solo: 'user-round' },
    'ruido.tipo': { ruido: 'volume-2', luz: 'sun', gente: 'users', tocar: 'hand', olor: 'wind' },
    'enfadado.tipo': { esperar: 'hourglass', no_entiendo: 'circle-help', casa: 'house' },
    'triste.tipo': { casa: 'house', mama: 'heart', duele: 'zap', nose: 'circle-help' },
    'nervioso.tipo': { esperar: 'hourglass', que_pasa: 'circle-help', sitio: 'hospital', nose: 'circle-help' },
    'verguenza.tipo': { desnudar: 'shirt', mirar: 'eye', hablar: 'volume-2', nose: 'circle-help' },
    'caca.aspecto': {}, 'nose.tipo': {},
  };
  ICOS['vomitar.veces'] = { una: 'circle', pocas: 'circle-dot', muchas: 'repeat' };
  const ROJAS = new Set(['tos.como.vomito', 'vomitar.beber.no', 'fiebre.como.no_baja', 'respirar.mas.derepente', 'mareo.tipo.negro']);
  for (const [id, d] of Object.entries(CAT)) for (const q of d.pregs) for (const o of q.ops) {
    const ic = (ICOS[id + '.' + q.k] || {})[o[0]];
    if (!o[3] && ic) o[3] = V('ic', ROJAS.has(`${id}.${q.k}.${o[0]}`) ? '#d64545' : '#2C9697', ic);
  }
  // Cada respuesta la «hace» el propio personaje, animado (gestos.js), con su icono en una insignia.
  // Valor: 'gesto' · 'gesto|icono' · 'gesto|icono|zona' ('' = el icono que ya tenía; '-' = sin insignia; '#2-3' = texto).
  const GES = {
    'dolor.mas': { tocar: 'tocar|-', mover: 'mueve|-', comer: 'dolor|@comer', respirar: 'respirar', toser: 'tos', caca: 'caca|-', luz: 'luz|-', correr: 'respirar|@correr', noche: 'dormir|-' },
    'tos.momento': { comer: 'tos|%aspira' }, 'tos.como': { perro: 'tos|$¡guau, guau!', seguidas: 'tos|$cof cof cof', pitos: 'pitos|-', vomito: 'vomitar', duele: 'dolor||pecho', voz: 'tos|volume-x' },
    'vomitar.veces': { una: 'vomitar|#1', pocas: 'vomitar|#2-3', muchas: 'vomitar|#+4' },
    'vomitar.cuando': { toser: 'tos', cabeza: 'dolor||cabeza', barriga: 'dolor||barriga_arriba', nervios: 'nervioso' },
    'vomitar.beber': { si: 'bebe|check', poco: 'bebe|#poco', no: 'vomitar' },
    'caca.veces': { dias: 'estrenido|$¡no sale!', normal: 'vater|$bien', muchas: 'vater|$¡otra vez!' },
    'caca.pasa': { duele: 'estrenido|$¡ay, ay!', ganas: 'vater|$¿más?', escapa: 'caca|droplets', hierro: 'caca|pill' },
    'pis.dolor': { abajo: 'dolor|-|barriga_abajo', lado: 'lumbar|-', ingle: 'lumbar|$hasta la ingle', genital: 'dolor|-|pis', no: 'tranquilo|-' },
    'pis.mas': { fiebre: 'fiebre|-', hinchado: 'hinchado|-', vomito: 'nauseas|-', sed: 'bebe|-' },
    'respirar.cuando': { mucho: 'respirar|@correr', escaleras: 'respirar|@escaleras', andar: 'respirar|@andar', quieto: 'respirar|@sofa' },
    'respirar.mas': { rapido: 'respirar|$uf uf uf', pitos: 'pitos|-', duele: 'dolor|-|pecho', nervios: 'nervioso', despierta: 'dormir' },
    'fiebre.como': { tiritona: 'tiritona|-', sudor: 'suda|-' },
    'mocos.mas': { tapada: 'nariz|-', estornudos: 'estornudo|-', garganta: 'goteo|-', un_lado: 'moco_lado|-' },
    'mareo.tipo': { vueltas: 'mareo|-', negro: 'negro|-', pitido: 'oidos', vomito: 'nauseas|-' },
    'ojos.tipo': { pican: 'ojos', rojos: 'ojos|-', legañas: 'legañas|-', veo_mal: 'veo_mal|-', doble: 'veo_mal', luz: 'luz|-', duele: 'ojos' },
    'oidos.tipo': { duele: 'oidos|-', sale: 'oido_sale|-' },
    'comer.tipo': { nada: 'comer|-', poco: 'comer_poco|-', sed: 'bebe|-', tragar: 'garganta|%duele', atasca: 'garganta|%atasca', ardor: 'dolor|%ardor|pecho' },
    'golpe.tipo': { caido: 'caida|-', chocado: 'choque|-', no_muevo: 'no_muevo|-', torcido: 'torcido|-' },
    'golpe.despues': { vomito: 'vomitar', dormido: 'cansado', cabeza: 'dolor||cabeza', raro: 'veo_mal', normal: 'tranquilo|-' },
    'fatiga.tipo': { pecho: 'respirar', estomago: 'nauseas|-', flojera: 'cansado', sudor: 'suda|-' },
    'estornudo.tipo': { muchos: 'estornudo|$¡achís, achís!', pica_nariz: 'pica_nariz|-', lloran: 'lagrimeo|-' },
    'nariz.tipo': { un_lado: 'nariz_lado|-', dos: 'nariz|-', noche: 'nariz', boca: 'nariz|wind', ronca: 'ronca|-', sangra: 'sangra_nariz|-', olor: 'no_huele|-' },
    'cansado.tipo': { sueno: 'cansado|-', no_jugar: 'triste', palido: 'palido|-' },
    'dormir.tipo': { pesadillas: 'miedo', dolor: 'dolor', ronca: 'ronca|-', sudor: 'suda|-' },
  };
  const AYUDA = { abrazo: 'abrazo|-', silencio: 'silencio|-', cascos: 'cascos|-', musica: 'musica|-', tablet: 'tablet|-', agua: 'bebe|-' };
  for (const e of ['miedo', 'ruido', 'enfadado', 'triste', 'nervioso', 'verguenza', 'confundido']) GES[e + '.ayuda'] = AYUDA;
  // Gesto por defecto de cada síntoma (para las opciones sin entrada propia). «ayuda» → tranquilo.
  const GESDEF = { dolor: 'dolor', tos: 'tos', vomitar: 'vomitar', caca: 'caca', pis: 'pis', respirar: 'respirar', fiebre: 'fiebre', mareo: 'mareo', ojos: 'ojos', oidos: 'oidos', comer: 'comer', pupa: 'pupa', golpe: 'golpe', picor: 'picor', fatiga: 'fatiga', estornudo: 'estornudo', nariz: 'nariz', cansado: 'cansado', dormir: 'dormir', miedo: 'miedo', ruido: 'ruido', enfadado: 'enfadado', triste: 'triste', nervioso: 'nervioso', verguenza: 'verguenza', confundido: 'confundido', mocos: 'mocos' };
  // Lo que se ve en la piel: primer plano animado (como con una lupa).
  const PIEL = { 'pupa.tipo': { sangra: 'sangra', hinchado: 'hinchado', rojo: 'rojo', pus: 'pus', granos: 'granos', ampolla: 'ampolla', costra: 'costra', abierta: 'abierta' },
    'pupa.como': { corte: 'corte', rasco: 'rasco', quema: 'quema', animal: 'mordedura' },
    'golpe.tipo': { hinchado: 'hinchado', morado: 'morado', herida: 'abierta' },
    'picor.tipo': { granos: 'granos', ronchas: 'ronchas', rojo: 'rojo', bicho: 'bicho', seca: 'seca' } };
  for (const [id, d] of Object.entries(CAT)) for (const q of d.pregs) for (const o of q.ops) {
    const pv = (PIEL[id + '.' + q.k] || {})[o[0]];
    if (pv) o[3] = { f: 'piel', x: pv };
    if (id === 'tos' && q.k === 'clase' && o[0] === 'trago') o[3] = { f: 'g', c: 'tos', x: { i: '%trago', col: '#2C9697' } };
    if (id === 'vomitar' && q.k === 'clase' && o[0] === 'sube') o[3] = { f: 'g', c: 'nauseas', x: { i: '%sube', col: '#2C9697' } };
    if (id === 'vomitar' && q.k === 'clase' && o[0] === 'nauseas') o[3] = { f: 'g', c: 'nauseas', x: { i: '', col: '#2C9697' } };
    if (o[3] && o[3].f !== 'ic') continue; // vasos, pañuelos, cuencos, termómetros… se quedan
    if (id === 'dolor' && q.k === 'tipo') continue; // el dolor tiene sus propias animaciones
    const v = (GES[id + '.' + q.k] || {})[o[0]] || (q.k === 'ayuda' ? 'tranquilo' : GESDEF[id]);
    if (!v) continue;
    const [g, i = '', z = ''] = v.split('|'), prev = o[3];
    o[3] = { f: 'g', c: g, x: { i: i === '-' ? '' : i || (prev && prev.x) || '', col: prev && prev.c === '#d64545' ? '#d64545' : '#2C9697', z } };
  }

  const CUANTO = [
    { n: 1, t: 'Un poquito', boca: 'sonrisa', col: '#6fcf97' },
    { n: 2, t: 'Algo', boca: 'tranquila', col: '#c5e17a' },
    { n: 3, t: 'Bastante', boca: 'triste', col: '#f2c94c' },
    { n: 4, t: 'Mucho', boca: 'mueca', col: '#f2994a' },
    { n: 5, t: 'Muchísimo', boca: 'llora', col: '#eb5757' },
  ];
  const CUANDO = [['ahora', '⚡', 'Ahora mismo'], ['hoy', '☀️', 'Desde hoy'], ['ayer', '🌙', 'Desde ayer'], ['dias', '📅', 'Desde hace días'], ['semana', '📅', 'Desde hace una semana o más'], ['siempre', '🔁', 'Me pasa muchas veces'], ['nose', '🤷', 'No sé']];

  // ---------- Mapa del cuerpo ----------
  // Lado: «derecho» es el del niño (a la izquierda de quien mira la pantalla).
  function zonas(c) {
    const g = AV.geometria(c, {});
    const { r, tw, shY, hipY, headY, leg, torso, aw, armL } = g;
    const lw = tw * 0.78, pX = (s) => (s > 0 ? tw * 0.1 + lw / 2 : -tw * 0.88 + lw / 2);
    const brX = (s) => s * (tw + aw / 2 - 3);
    const F = AV.cara(c), R = F.radio;
    return [
      { id: 'cabeza', t: 'la cabeza', e: [0, headY + F.centro[1] - R * 0.72, R * 0.85, R * 0.32] },
      { id: 'ojos', t: 'los ojos', e: [0, headY + F.ojo[1], F.ojo[0] * 1.75, R * 0.2] },
      { id: 'oido_d', t: 'el oído derecho', e: [-F.oreja[0], headY + F.oreja[1], R * 0.2, R * 0.28] },
      { id: 'oido_i', t: 'el oído izquierdo', e: [F.oreja[0], headY + F.oreja[1], R * 0.2, R * 0.28] },
      { id: 'nariz', t: 'la nariz', e: [0, headY + F.nariz[1], R * 0.16, R * 0.12] },
      { id: 'boca', t: 'la boca o los dientes', e: [0, headY + F.boca[1] + R * 0.04, R * 0.36, R * 0.16] },
      { id: 'garganta', t: 'la garganta', e: [0, shY - 3, tw * 0.32, 9] },
      { id: 'pecho', t: 'el pecho', e: [0, shY + torso * 0.27, tw * 0.85, torso * 0.2] },
      { id: 'barriga_arriba', t: 'la barriga (arriba)', e: [0, shY + torso * 0.6, tw * 0.8, torso * 0.13] },
      { id: 'barriga_abajo', t: 'la barriga (abajo)', e: [0, hipY - torso * 0.13, tw * 0.8, torso * 0.13] },
      { id: 'pis', t: 'el pis o el culete', e: [0, hipY + leg * 0.07, tw * 0.55, leg * 0.07] },
      { id: 'brazo_d', t: 'el brazo derecho', e: [brX(-1), shY + armL * 0.42, aw * 0.8, armL * 0.45] },
      { id: 'brazo_i', t: 'el brazo izquierdo', e: [brX(1), shY + armL * 0.42, aw * 0.8, armL * 0.45] },
      { id: 'mano_d', t: 'la mano derecha', e: [brX(-1), shY + 3 + armL, aw * 0.85, aw * 0.85] },
      { id: 'mano_i', t: 'la mano izquierda', e: [brX(1), shY + 3 + armL, aw * 0.85, aw * 0.85] },
      { id: 'pierna_d', t: 'la pierna derecha', e: [pX(-1), hipY + leg * 0.3, lw * 0.55, leg * 0.16] },
      { id: 'pierna_i', t: 'la pierna izquierda', e: [pX(1), hipY + leg * 0.3, lw * 0.55, leg * 0.16] },
      { id: 'rodilla_d', t: 'la rodilla derecha', e: [pX(-1), hipY + leg * 0.58, lw * 0.55, leg * 0.08] },
      { id: 'rodilla_i', t: 'la rodilla izquierda', e: [pX(1), hipY + leg * 0.58, lw * 0.55, leg * 0.08] },
      { id: 'pie_d', t: 'el pie derecho', e: [pX(-1) - 3, -6, lw * 0.65, 9] },
      { id: 'pie_i', t: 'el pie izquierdo', e: [pX(1) + 3, -6, lw * 0.65, 9] },
    ];
  }
  // Por detrás: el lado derecho del niño queda a la DERECHA de quien mira.
  function zonasEspalda(c) {
    const g = AV.geometria(c, {});
    const { r, tw, shY, hipY, headY, leg, torso, aw, armL } = g;
    const lw = tw * 0.78, pX = (s) => (s > 0 ? tw * 0.1 + lw / 2 : -tw * 0.88 + lw / 2);
    const brX = (s) => s * (tw + aw / 2 - 3);
    return [
      { id: 'cabeza_detras', t: 'la cabeza (por detrás)', e: [0, headY + AV.cara(c).centro[1] - AV.cara(c).radio * 0.3, AV.cara(c).radio * 0.85, AV.cara(c).radio * 0.6] },
      { id: 'nuca', t: 'la nuca', e: [0, shY - 4, tw * 0.4, 9] },
      { id: 'hombro_d', t: 'el hombro derecho', e: [tw * 0.62, shY + torso * 0.1, tw * 0.36, torso * 0.1] },
      { id: 'hombro_i', t: 'el hombro izquierdo', e: [-tw * 0.62, shY + torso * 0.1, tw * 0.36, torso * 0.1] },
      { id: 'espalda_arriba', t: 'la espalda (arriba)', e: [0, shY + torso * 0.38, tw * 0.78, torso * 0.16] },
      { id: 'espalda_abajo', t: 'la espalda (abajo, los riñones)', e: [0, hipY - torso * 0.16, tw * 0.78, torso * 0.14] },
      { id: 'culete', t: 'el culete', e: [0, hipY + leg * 0.1, tw * 0.85, leg * 0.1] },
      { id: 'codo_d', t: 'el codo derecho', e: [brX(1), shY + armL * 0.55, aw * 0.8, armL * 0.16] },
      { id: 'codo_i', t: 'el codo izquierdo', e: [brX(-1), shY + armL * 0.55, aw * 0.8, armL * 0.16] },
      { id: 'muslo_d', t: 'el muslo derecho (por detrás)', e: [pX(1), hipY + leg * 0.33, lw * 0.55, leg * 0.12] },
      { id: 'muslo_i', t: 'el muslo izquierdo (por detrás)', e: [pX(-1), hipY + leg * 0.33, lw * 0.55, leg * 0.12] },
      { id: 'corva_d', t: 'detrás de la rodilla derecha', e: [pX(1), hipY + leg * 0.55, lw * 0.55, leg * 0.07] },
      { id: 'corva_i', t: 'detrás de la rodilla izquierda', e: [pX(-1), hipY + leg * 0.55, lw * 0.55, leg * 0.07] },
      { id: 'gemelo_d', t: 'el gemelo derecho', e: [pX(1), hipY + leg * 0.75, lw * 0.55, leg * 0.1] },
      { id: 'gemelo_i', t: 'el gemelo izquierdo', e: [pX(-1), hipY + leg * 0.75, lw * 0.55, leg * 0.1] },
      { id: 'talon_d', t: 'el talón derecho', e: [pX(1) + 3, -6, lw * 0.6, 8] },
      { id: 'talon_i', t: 'el talón izquierdo', e: [pX(-1) - 3, -6, lw * 0.6, 8] },
    ];
  }
  window.SINTZ = zonas;
  window.SINTZB = zonasEspalda;
  const esDetras = (c, id) => zonasEspalda(c).some((z) => z.id === id);
  const DETRAS = [{ id: 'espalda', t: 'la espalda', i: '🔙' }, { id: 'nuca', t: 'la nuca', i: '🧠' }, { id: 'culete', t: 'el culete', i: '🍑' }, { id: 'todo', t: 'todo el cuerpo', i: '🧍' }];
  const nombreZona = (c, id) => (zonas(c).find((z) => z.id === id) || zonasEspalda(c).find((z) => z.id === id) || DETRAS.find((z) => z.id === id) || { t: id }).t;

  function cuerpo(c, sel = [], boca = 'tranquila', clic = true, W = 360, H = 520, atras = false) {
    const p = AV.puntos(c);
    const k = Math.min((H - 30) / (p.altura + 10), 2.3);
    const zs = atras ? zonasEspalda(c) : zonas(c);
    let z = '';
    for (const x of zs) {
      const on = sel.includes(x.id);
      if (!clic && !on) continue;
      z += `<ellipse ${clic ? `onclick="SINT.zona('${x.id}')"` : ''} class="zona ${on ? 'on' : ''}" cx="${x.e[0]}" cy="${x.e[1]}" rx="${x.e[2]}" ry="${x.e[3]}"/>`;
      if (on) z += `<g pointer-events="none"><circle cx="${x.e[0]}" cy="${x.e[1]}" r="${n2(7 / k)}" fill="#e0533d" stroke="#fff" stroke-width="${n2(1.5 / k)}"/><text x="${x.e[0]}" y="${x.e[1] + 3.6 / k}" text-anchor="middle" font-size="${n2(10.5 / k)}" font-weight="700" fill="#fff" font-family="Atkinson Hyperlegible, system-ui">!</text></g>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="cuerpo" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${W / 2}" cy="${H - 12}" rx="${W * 0.25}" ry="8" fill="rgba(0,0,0,0.08)"/><g transform="translate(${W / 2},${H - 12}) scale(${k})">${AV.dibujar(c, { boca, espalda: atras, sinAyudas: true })}${z}</g></svg>`;
  }
  const carita = (c, boca, w = 110) => `<svg viewBox="-60 -60 120 120" width="${w}" height="${w}">${AV.cabeza(c, { boca, sinFoto: true })}</svg>`;

  // ---------- Estado de la sesión ----------
  const S = { lista: [], actual: null, paso: 0, atras: false };
  const pasosDe = (d, a) => [d.zona && 'zona', d.cuanto && 'cuanto', ...d.pregs.map((q, i) => (!q.si || (a && q.si(a))) && 'p' + i), !d.sinCuando && 'cuando'].filter(Boolean);
  const sinEmoji = (t) => t.replace(/^[\p{Extended_Pictographic}\u2190-\u21FF\u2600-\u27BF][\uFE0F\u200d\p{Extended_Pictographic}]*\s/u, '');
  const respuestas = (x) => x.r || (x.tipo && x.tipo.length ? { tipo: x.tipo } : {});

  function frase(c, x) {
    // cada pieza se traduce suelta (window.T) antes de juntarla; en alemán no se pasa a minúsculas
    const t = window.T || ((s) => s);
    const min = (s) => (window.I18N && I18N.lang() === 'de' ? s : s.toLowerCase());
    const d = CAT[x.id];
    let f = t(d.frase);
    if (x.zona && x.zona.length) { let en = t('en (lugar)'); if (en === 'en (lugar)') en = 'en'; f += (en === ':' ? ': ' : ' ' + en + ' ') + x.zona.map((z) => t(nombreZona(c, z))).join(', '); }
    const r = respuestas(x);
    for (const q of d.pregs) {
      const v = r[q.k]; if (!v || !v.length) continue;
      f += ' · ' + (q.pre ? t(q.pre.trim()) + ' ' : '') + v.map((k) => { const o = q.ops.find((y) => y[0] === k) || [k, k]; return o[2] ? t(o[2]) : min(t(sinEmoji(o[1]))); }).join(', ');
    }
    if (x.cuanto) f += ` · ${t('intensidad')} ${x.cuanto}/5 (${min(t(CUANTO[x.cuanto - 1].t))})`;
    if (x.cuando) f += ' · ' + min(t(CUANDO.find((y) => y[0] === x.cuando)[2]));
    return f;
  }

  // ---------- Pictogramas ARASAAC (apoyo) ----------
  // Autor: Sergio Palao. Origen: ARASAAC (https://arasaac.org). Licencia CC BY-NC-SA. Propiedad: Gobierno de Aragón.
  const picto = () => !!localStorage.getItem('anticipa.picto');
  const pic = (k, cls = '') => `<img class="picto ${cls}" src="img/arasaac/${k}.png" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
  const PR = { nose: 'nose_r' };
  const RAPIDAS = [['si', 'check', 'Sí', '#2e8b57'], ['no', 'x', 'No', '#d64545'], ['para', 'hand', 'Para', '#e08a1e'], ['nose', 'circle-help', 'No sé', '#5b6bbf'], ['bano', 'toilet', 'Baño', '#2f7fb8'], ['agua', 'droplet', 'Agua', '#1f9fb8']];
  const n2 = (v) => Math.round(v * 10) / 10;

  // ---------- Vistas ----------
  function vista() {
    const ctx = C().contexto();
    const c = ctx.prota;
    if (S.actual) return pantallaPaso(c);
    if (S.hecho) return pantallaHecho(c);
    const st = C().st;
    const pm = picto();
    let h = `<div class="sint-top"><div><h1>${c.sinNombre ? '¿Qué te pasa?' : `¿Qué te pasa, ${esc(c.nombre)}?`}</h1>
      <p class="sub">Toca lo que te pasa. Puedes tocar varias cosas, una detrás de otra.</p></div>
      <div class="sint-acc"><div class="segm" role="group" aria-label="Cómo se ven las tarjetas"><button class="${pm ? '' : 'sel'}" onclick="SINT.picto(false)">${ICO.h('user-round', 20)}Animaciones</button><button class="${pm ? 'sel' : ''}" onclick="SINT.picto(true)">${ICO.h('sticker', 20)}Pictogramas</button></div>
      ${S.lista.length ? `<button class="btn pri" onclick="SINT.resumen()">${ICO.h('stethoscope', 22)}Enseñar al médico <span class="cuenta">${S.lista.length}</span></button>` : ''}</div></div>`;
    if (S.lista.length) {
      h += `<div class="grupo sint-resumen"><h3>Lo que ha dicho ${esc(c.sinNombre && (!window.I18N || I18N.lang() === 'es') ? c.nombre.charAt(0).toLowerCase() + c.nombre.slice(1) : c.nombre)}</h3>${S.lista.map((x, i) => `<div class="sint-linea"><span class="ico">${pm ? pic(x.id, 'mini') : ICO.t(CAT[x.id].i, 26)}</span><span>${esc(frase(c, x))}</span><button class="btn peq ico-btn" aria-label="Quitar" onclick="SINT.quitar(${i})">${ICO.h('x', 20)}</button></div>`).join('')}</div>`;
    }
    for (const g of GRUPOS) {
      h += `<h2>${g.t}</h2><div class="sint-rejilla">${g.ids.map((id) => {
        const d = CAT[id];
        const hecho = S.lista.some((x) => x.id === id);
        return `<button class="sint gesto ${hecho ? 'hecho' : ''}" onclick="SINT.empezar('${id}')"><span class="ilus">${pm ? pic(id) : GESTOS.svg(id, c)}</span><b>${esc(window.ESC && ESC.registro ? ESC.registro(d.t) : d.t)}</b></button>`;
      }).join('')}</div>`;
    }
    const diario = (st.diario || []).slice(0, 8);
    if (diario.length) {
      h += `<h2>Diario</h2><div class="grupo">${diario.map((e) => `<div class="sint-linea"><span class="fecha">${new Date(e.t).toLocaleString((window.I18N ? I18N.lang() : 'es'), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span><span>${e.items.map((x) => esc(frase(c, x))).join('<br>')}</span></div>`).join('')}</div>`;
    }
    return h + barraRapida();
  }

  function cabecera(d, pasos, c) {
    const a = S.actual;
    return `<div class="sint-cab"><button class="btn" onclick="SINT.atras()">${ICO.h('arrow-left', 22)}Atrás</button>
      <div class="sint-tit"><span class="mini-gesto">${picto() ? pic(a.id, 'mini') : GESTOS.svg(a.id, c, a.zona[0], 120, 140)}</span>${esc(window.ESC && ESC.registro ? ESC.registro(d.t) : d.t)}</div>
      <div class="puntos">${pasos.map((p, i) => `<i class="${i < S.paso ? 'h' : i === S.paso ? 'a' : ''}"></i>`).join('')}</div>
      <button class="btn ico-btn" aria-label="Cancelar" onclick="SINT.cancelar()">${ICO.h('x', 22)}</button></div>`;
  }

  // ---------- Dibujos animados para «¿Cómo es?» y «¿Desde cuándo?» (160×110) ----------
  const ani = (attr, vals, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
  const giro = (vals, dur) => `<animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" repeatCount="indefinite"/>`;
  const piel = (c) => AV.PIEL[c.piel] || AV.PIEL[2];
  const parche = (c) => `<rect x="18" y="46" width="124" height="46" rx="23" fill="${piel(c)}" stroke="${AV.osc(piel(c), 0.8)}" stroke-width="2"/>`;
  // Cómo es el dolor: cada tipo con algo de verdad que lo hace sobre un trozo de brazo.
  const brazo = (c, extra = '') => `<rect x="6" y="58" width="148" height="36" rx="18" fill="${piel(c)}" stroke="${AV.osc(piel(c), 0.8)}" stroke-width="2.5"${extra}/>`;
  const KT = (t, v) => `keyTimes="${t}" values="${v}"`;
  const anim = (attr, kt, v, dur, extra = '') => `<animate attributeName="${attr}" ${KT(kt, v)} dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
  const mov = (kt, v, dur) => `<animateTransform attributeName="transform" type="translate" ${KT(kt, v)} dur="${dur}s" repeatCount="indefinite"/>`;
  const ay = (x, y, kt, v, dur) => `<g opacity="0">${anim('opacity', kt, v, dur)}${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${x} ${y - 12} v-9" stroke="#e53935" stroke-width="3.5" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
  const TIPOV = {
    // Una chincheta grande que baja y se clava: la piel se hunde y sale el «¡ay!».
    pincha: (c) => brazo(c) + `<ellipse cx="80" cy="60" rx="10" ry="3" fill="${AV.osc(piel(c), 0.7)}" opacity="0">${anim('opacity', '0;0.38;0.55;1', '0;0;1;0', 1.2)}</ellipse>` +
      `<g>${mov('0;0.38;0.55;1', '0 -26;0 0;0 0;0 -26', 1.2)}<path d="M80 60 L76 30 H84 Z" fill="#cfd8dc" stroke="#78909c" stroke-width="1.5"/><rect x="66" y="22" width="28" height="10" rx="4" fill="#e53935"/><ellipse cx="80" cy="16" rx="11" ry="8" fill="#e53935" stroke="#b71c1c" stroke-width="1.5"/><ellipse cx="76" cy="13" rx="3" ry="2" fill="#fff" opacity=".6"/></g>` +
      ay(80, 60, '0;0.38;0.45;0.75;1', '0;0;1;0;0', 1.2) + `<text x="128" y="30" text-anchor="middle" font-size="20" font-weight="900" fill="#e53935" opacity="0" font-family="system-ui">¡ay!${anim('opacity', '0;0.4;0.5;0.8;1', '0;0;1;0;0', 1.2)}</text>`,
    // Un tornillo de banco que aprieta el brazo: la mordaza baja, el brazo se estrecha y se pone rojo.
    aprieta: (c) => `<rect x="6" y="58" width="148" height="36" rx="18" fill="${piel(c)}" stroke="${AV.osc(piel(c), 0.8)}" stroke-width="2.5"/>` +
      `<rect x="54" y="58" width="52" height="36" fill="#ef5350" opacity="0">${anim('opacity', '0;0.5;0.8;1', '0;0.45;0.45;0', 1.6)}${anim('y', '0;0.5;0.8;1', '58;66;66;58', 1.6)}${anim('height', '0;0.5;0.8;1', '36;22;22;36', 1.6)}</rect>` +
      `<rect x="48" y="94" width="64" height="12" rx="3" fill="#607d8b"/><rect x="48" y="${94}" width="64" height="4" fill="#90a4ae"/>` +
      `<g>${mov('0;0.5;0.8;1', '0 0;0 9;0 9;0 0', 1.6)}<rect x="48" y="44" width="64" height="14" rx="3" fill="#607d8b"/><rect x="76" y="14" width="8" height="30" fill="#90a4ae"/><rect x="58" y="10" width="44" height="7" rx="3.5" fill="#455a64"><animateTransform attributeName="transform" type="rotate" ${KT('0;0.5;0.8;1', '0 80 13;25 80 13;25 80 13;0 80 13')} dur="1.6s" repeatCount="indefinite" additive="sum"/></rect></g>` +
      [[40, 76, -1], [120, 76, 1]].map(([x, y, sx]) => `<path d="M${x} ${y - 10} l${sx * 8} -6 M${x} ${y} h${sx * 10} M${x} ${y + 10} l${sx * 8} 6" stroke="#e53935" stroke-width="3" stroke-linecap="round" opacity="0">${anim('opacity', '0;0.45;0.8;1', '0;1;1;0', 1.6)}</path>`).join(''),
    // Fuego debajo del brazo: llamas que suben, la piel se pone roja y sale humo.
    quema: (c) => brazo(c) + `<rect x="30" y="58" width="100" height="36" rx="18" fill="#ff5252">${anim('opacity', '0;0.5;1', '0.25;0.6;0.25', 1.2)}</rect>` +
      [[44, 0], [66, 0.3], [88, 0.15], [110, 0.45]].map(([x, d]) => `<g transform="translate(${x} 108)"><path d="M0 0 q-14 -16 -2 -34 q2 12 9 14 q5 -9 0 -18 q16 18 4 38 Z" fill="#ff9800" stroke="#e65100" stroke-width="1.5"><animateTransform attributeName="transform" type="scale" values="1 1;1.1 1.3;0.95 0.9;1 1" dur="0.8s" begin="${d}s" repeatCount="indefinite"/></path><path d="M2 0 q-6 -8 0 -16 q6 8 0 16Z" fill="#ffeb3b"/></g>`).join('') +
      [60, 82, 104].map((x, i) => `<path d="M${x} 52 q-6 -7 0 -14 q6 -7 0 -14" stroke="#b0bec5" stroke-width="3" fill="none" stroke-linecap="round" opacity="0">${anim('opacity', '0;0.5;1', '0;0.9;0', 1.6, `begin="${i * 0.4}s"`)}</path>`).join(''),
    // Un corazón rojo en el sitio que late: pum, pum.
    late: (c) => brazo(c) + `<g transform="translate(80 74)"><path d="M0 12 C -22 -2 -14 -20 0 -10 C 14 -20 22 -2 0 12 Z" fill="#e53935" stroke="#b71c1c" stroke-width="1.5"><animateTransform attributeName="transform" type="scale" ${KT('0;0.12;0.24;0.36;1', '1;1.5;1.1;1.4;1')} dur="1s" repeatCount="indefinite"/></path></g>` +
      `<circle cx="80" cy="74" r="14" fill="none" stroke="#e53935" stroke-width="3">${anim('r', '0;1', '14;42', 1)}${anim('opacity', '0;1', '0.8;0', 1)}</circle>` +
      `<text x="80" y="34" text-anchor="middle" font-size="20" font-weight="900" fill="#e53935" font-family="system-ui">pum, pum${anim('opacity', '0;0.12;0.5;1', '0.3;1;0.6;0.3', 1)}</text>`,
    // Dos manos cogen el brazo por los lados y tiran: el brazo se estira.
    tira: (c) => { const pl = piel(c), os2 = AV.osc(pl, 0.8);
      // Puño que agarra el extremo del brazo; la manga sale hacia fuera. sx: hacia dónde tira.
      const manoT = (x, sx) => `<g>${mov('0;0.5;1', `0 0;${sx * 12} 0;0 0`, 1.4)}` +
        `<rect x="${sx > 0 ? x + 8 : x - 48}" y="62" width="40" height="28" fill="#5c6bc0"/>` +
        `<rect x="${x - 15}" y="52" width="30" height="48" rx="13" fill="${AV.osc(pl, 0.95)}" stroke="${os2}" stroke-width="2"/>` +
        [0, 1, 2, 3].map((k) => `<ellipse cx="${x - sx * 13}" cy="${58 + k * 11}" rx="7" ry="5.5" fill="${AV.osc(pl, 0.95)}" stroke="${os2}" stroke-width="1.8"/>`).join('') +
        `<path d="M${x + sx * 6} 54 q${-sx * 14} -6 ${-sx * 20} 4" stroke="${os2}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x + sx * 6} 54 q${-sx * 14} -6 ${-sx * 20} 4" stroke="${AV.osc(pl, 0.95)}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<path d="M${80 + sx * 8} 34 h${sx * 30} m${-sx * 9} -8 l${sx * 9} 8 l${-sx * 9} 8" stroke="#2C9697" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      return `<rect x="30" y="58" width="100" height="36" rx="10" fill="${pl}" stroke="${os2}" stroke-width="2.5">${anim('x', '0;0.5;1', '30;16;30', 1.4)}${anim('width', '0;0.5;1', '100;128;100', 1.4)}</rect>` +
        `<path d="M58 76 h44" stroke="#e53935" stroke-width="3" stroke-dasharray="5 4" opacity="0">${anim('opacity', '0;0.5;1', '0;1;0', 1.4)}</path>` + manoT(30, -1) + manoT(130, 1); },
    // Un rayo que recorre el brazo de punta a punta, con chispas: «bzz».
    corriente: (c) => brazo(c) + `<path d="M14 76 L40 66 L54 84 L80 64 L94 84 L120 66 L146 76" stroke="#fdd835" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round">${anim('opacity', '0;0.25;0.5;0.75;1', '1;0.1;1;0.1;1', 0.6)}</path>` +
      `<g><path d="M0 -14 L-7 2 H0 L-4 14 L8 -4 H1 Z" fill="#fdd835" stroke="#f57f17" stroke-width="1.5"/><animateMotion path="M10 76 H150" dur="0.9s" repeatCount="indefinite"/></g>` +
      `<text x="80" y="38" text-anchor="middle" font-size="20" font-weight="900" fill="#f9a825" font-family="system-ui">bzz bzz${anim('opacity', '0;0.5;1', '1;0.3;1', 0.6)}</text>`,
    // El dolor (rayos rojos) aparece y se va, y vuelve.
    va_viene: (c) => brazo(c) + ay(80, 76, '0;0.15;0.4;0.55;1', '0;1;1;0;0', 2.4) + `<circle cx="80" cy="76" r="10" fill="#e53935" opacity="0">${anim('opacity', '0;0.15;0.4;0.55;1', '0;0.8;0.8;0;0', 2.4)}</circle>` +
      `<text x="40" y="34" text-anchor="middle" font-size="18" font-weight="900" fill="#e53935" font-family="system-ui" opacity="0">viene${anim('opacity', '0;0.15;0.4;0.55;1', '0;1;1;0;0', 2.4)}</text><text x="120" y="34" text-anchor="middle" font-size="18" font-weight="900" fill="#56697c" font-family="system-ui" opacity="0">se va${anim('opacity', '0;0.5;0.6;0.95;1', '0;0;1;1;0', 2.4)}</text>`,
    // El dolor siempre encendido mientras el reloj da vueltas: no se quita.
    fijo: (c) => brazo(c) + ay(70, 76, '0;1', '1;1', 1) + `<circle cx="70" cy="76" r="10" fill="#e53935"/>` +
      `<g transform="translate(124 32)"><circle r="20" fill="#fff" stroke="#2C9697" stroke-width="4"/><path d="M0 0 V-14" stroke="#18324a" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.6s" repeatCount="indefinite"/></path><path d="M0 0 H9" stroke="#18324a" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="12s" repeatCount="indefinite"/></path></g>`,
  };
  // El tiempo en noches dormidas (como se cuenta en casa): lunas y soles.
  const sol = (x, y, r = 12) => `<g transform="translate(${x},${y})"><circle r="${r}" fill="#f2b544"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 ${-r - 4} v-6" stroke="#f2b544" stroke-width="3" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>`;
  const luna = (x, y, r = 11) => `<path d="M${x + r * 0.3} ${y - r} a${r} ${r} 0 1 0 ${r * 0.7} ${r * 1.6} a${r * 0.8} ${r * 0.8} 0 1 1 ${-r * 0.7} ${-r * 1.6} Z" fill="#5c6bc0"/>`;
  // ---------- «¿Qué te pasa al hacer pis?»: un váter de lado y el chorro haciendo lo que pasa (160×110) ----------
  const PIS = '#f2c94c', PIS_O = '#d9a520';
  const ARCO = 'M20 30 Q58 4 100 60';
  const vater = (x = 0) => `<g transform="translate(${x} 0)"><rect x="118" y="18" width="30" height="34" rx="5" fill="#eef4f8" stroke="#5d7286" stroke-width="2.5"/>` +
    `<path d="M84 58 H152 Q150 82 130 86 L134 102 H104 L108 86 Q86 82 84 58 Z" fill="#eef4f8" stroke="#5d7286" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<rect x="80" y="52" width="76" height="7" rx="3.5" fill="#cfd8dc" stroke="#5d7286" stroke-width="2"/><ellipse cx="108" cy="62" rx="16" ry="3" fill="${PIS}" opacity="0.55"/></g>`;
  // chorro que fluye: w grosor, dash patrón, op opacidad (puede ser una animación)
  const chorro = (o = {}) => `<path d="${o.d || ARCO}" stroke="${o.col || PIS}" stroke-width="${o.w || 5}" fill="none" stroke-linecap="round" stroke-dasharray="${o.dash || '8 5'}"${o.op != null ? ` opacity="${o.op}"` : ''}>` +
    `<animate attributeName="stroke-dashoffset" values="26;0" dur="${o.dur || 0.45}s" repeatCount="indefinite"/>${o.extra || ''}</path>`;
  const gota = (x, y, r = 3.4, col = PIS) => `<path d="M${x} ${y - r * 1.7} Q${x + r} ${y - r * 0.2} ${x + r} ${y + r * 0.3} A${r} ${r} 0 1 1 ${x - r} ${y + r * 0.3} Q${x - r} ${y - r * 0.2} ${x} ${y - r * 1.7} Z" fill="${col}" stroke="${PIS_O}" stroke-width="1"/>`;
  const llama = (x, y, k = 1, d = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 q-9 -10 -1 -22 q1 8 6 9 q3 -6 0 -12 q11 12 3 25 Z" fill="#ff9800" stroke="#e65100" stroke-width="1.2"><animateTransform attributeName="transform" type="scale" values="1 1;1.1 1.25;0.95 0.9;1 1" dur="0.7s" begin="${d}s" repeatCount="indefinite"/></path></g>`;
  const vejiga = (x, y, nivel, col = PIS, extra = '') => `<g transform="translate(${x} ${y})"><path d="M-18 -6 Q-20 -26 0 -26 Q20 -26 18 -6 Q16 12 4 16 L4 24 H-4 L-4 16 Q-16 12 -18 -6 Z" fill="#fff" stroke="#5d7286" stroke-width="2.5"/>` +
    `<clipPath id="vj${x}${y}"><path d="M-18 -6 Q-20 -26 0 -26 Q20 -26 18 -6 Q16 12 4 16 L4 24 H-4 L-4 16 Q-16 12 -18 -6 Z"/></clipPath><rect x="-22" y="${16 - nivel * 42}" width="44" height="60" fill="${col}" clip-path="url(#vj${x}${y})" opacity="0.9">${extra}</rect></g>`;
  const PISV = {
    // Escuece o quema: llamitas donde empieza el chorro y un halo rojo que late
    flame: () => vater() + chorro() + `<circle cx="22" cy="31" r="13" fill="#ff5252" opacity="0.3">${ani('r', '10;16;10', 0.9)}${ani('opacity', '0.15;0.45;0.15', 0.9)}</circle>` + llama(16, 36, 0.8) + llama(28, 38, 0.65, 0.3) +
      `<text x="6" y="104" font-size="15" font-weight="900" fill="#e53935" font-family="system-ui">¡quema!${ani('opacity', '0.4;1;0.4', 0.9)}</text>`,
    // Muchas veces y sale poco: tres chorritos cortos, uno detrás de otro, con su número
    repeat: () => vater() + [0, 1, 2].map((i) => `<g opacity="0">${anim('opacity', `0;${(0.05 + i * 0.3).toFixed(2)};${(0.06 + i * 0.3).toFixed(2)};${(0.22 + i * 0.3).toFixed(2)};${(0.23 + i * 0.3).toFixed(2)};1`, '0;0;1;1;0;0', 3.6)}` +
      chorro({ w: 3, dash: '4 6', d: 'M20 30 Q48 14 66 40' }) + `<text x="${14 + i * 22}" y="98" font-size="22" font-weight="900" fill="#2f7fb8" font-family="system-ui">${i + 1}</text></g>`).join('') +
      [0, 1, 2].map((i) => `<text x="${14 + i * 22}" y="98" font-size="22" font-weight="900" fill="#cfd8dc" font-family="system-ui">${i + 1}</text>`).join(''),
    // Ganas de repente: un rayo que salta, «¡ya!» y el chorro que sale de golpe
    zap: () => vater() + `<g opacity="0">${anim('opacity', '0;0.35;0.36;1', '0;0;1;1', 2.4)}${chorro({ w: 6 })}</g>` +
      `<g transform="translate(30 50)"><path d="M0 -24 L-10 2 H-1 L-6 22 L10 -6 H1 Z" fill="#fdd835" stroke="#f57f17" stroke-width="1.8">${anim('opacity', '0;0.15;0.3;0.45;1', '0;1;0.2;1;1', 2.4)}<animateTransform attributeName="transform" type="scale" ${KT('0;0.15;0.3;1', '0.6;1.25;1;1')} dur="2.4s" repeatCount="indefinite"/></path></g>` +
      `<text x="44" y="102" font-size="20" font-weight="900" fill="#e0a800" font-family="system-ui" opacity="0">¡ya!${anim('opacity', '0;0.15;0.25;1', '0;0;1;1', 2.4)}</text>`,
    // Se me escapa de día: gotas que caen fuera del váter y un charquito que crece, con el sol arriba
    droplets: () => vater(6) + sol(18, 16, 8) + `<ellipse cx="38" cy="103" rx="4" ry="1.5" fill="${PIS}" opacity="0.85">${anim('rx', '0;0.8;1', '4;20;20', 3)}${anim('ry', '0;0.8;1', '1.5;4;4', 3)}</ellipse>` +
      [0, 0.75, 1.5, 2.25].map((d) => `<g opacity="0">${gota(0, 0, 3.6)}<animateMotion path="M36 42 L38 100" dur="0.75s" begin="${d}s" repeatCount="indefinite"/>${ani('opacity', '1;1;0', 0.75, `begin="${d}s"`)}</g>`).join(''),
    // Me levanto por la noche: todo a oscuras, luna, estrellas y el chorro
    moon: () => `<rect x="0" y="0" width="160" height="110" rx="10" fill="#26345c"/>` + [[60, 14], [80, 26], [44, 30], [150, 10]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff">${ani('opacity', '0.3;1;0.3', 1.6, `begin="${i * 0.4}s"`)}</circle>`).join('') +
      luna(20, 18, 10).replace('#5c6bc0', '#fff3b0') + vater() + chorro() + `<text x="12" y="102" font-size="15" font-weight="900" fill="#fff3b0" font-family="system-ui">3:00</text>`,
    // Me hago pis en la cama: cama de lado con la luna; una mancha que se va haciendo grande en la sábana
    bed: () => luna(140, 18, 10) + `<rect x="10" y="56" width="140" height="22" rx="6" fill="#90caf9" stroke="#5d7286" stroke-width="2.5"/><rect x="10" y="30" width="10" height="70" rx="3" fill="#8d6e63"/><rect x="140" y="46" width="10" height="54" rx="3" fill="#8d6e63"/>` +
      `<ellipse cx="38" cy="50" rx="16" ry="8" fill="#fff" stroke="#5d7286" stroke-width="2"/><path d="M50 56 H140 V72 Q96 64 50 72 Z" fill="#5c6bc0" opacity="0.85"/>` +
      `<ellipse cx="86" cy="70" rx="4" ry="2" fill="${PIS}" opacity="0.9">${anim('rx', '0;0.8;1', '4;26;26', 3.4)}${anim('ry', '0;0.8;1', '2;6;6', 3.4)}</ellipse>` +
      `<text x="30" y="26" font-size="16" font-weight="900" fill="#5c6bc0" font-family="system-ui">zzz${ani('opacity', '0.3;1;0.3', 1.8)}</text>`,
    // Me cuesta empezar o sale flojito: un reloj de arena, espera… y luego un chorro fino que no llega lejos
    hourglass: () => vater() + `<g transform="translate(26 70)"><path d="M-10 -16 H10 L2 0 L10 16 H-10 L-2 0 Z" fill="#fff" stroke="#78909c" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6 -12 H6 L1 -2 H-1 Z" fill="#f2c94c">${anim('opacity', '0;0.5;1', '1;0.2;1', 3)}</path><path d="M-6 12 H6 L0 5 Z" fill="#f2c94c">${anim('opacity', '0;0.5;1', '0.2;1;0.2', 3)}</path>` +
      `<animateTransform attributeName="transform" type="rotate" ${KT('0;0.45;0.5;1', '0;0;180;180')} dur="3s" repeatCount="indefinite" additive="sum"/></g>` +
      `<g opacity="0">${anim('opacity', '0;0.5;0.52;1', '0;0;1;1', 3)}${chorro({ w: 2.5, dash: '3 7', d: 'M20 30 Q44 22 58 56', dur: 0.9 })}</g>`,
    // Sale a gotas o se corta: gotas sueltas que van por el camino del chorro, con huecos
    droplet: () => vater() + [0, 0.35, 0.7, 1.6, 1.95].map((d) => `<g opacity="0">${gota(0, 0, 3.2)}<animateMotion path="${ARCO}" dur="0.9s" begin="${d}s" repeatCount="indefinite"/>${ani('opacity', '1;1;0', 0.9, `begin="${d}s"`)}</g>`).join(''),
    // Quiero y no puedo: la vejiga llena que se mueve, el chorro no sale y una X roja que late
    x: () => vater() + vejiga(38, 58, 0.85, PIS, `${ani('y', '-20;-21;-20', 0.6)}`) + `<g transform="translate(70 34)"><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#d64545" stroke-width="5" stroke-linecap="round"><animateTransform attributeName="transform" type="scale" values="1;1.25;1" dur="0.9s" repeatCount="indefinite"/></path></g>` +
      `<path d="M20 30 Q30 24 40 26" stroke="${PIS}" stroke-width="4" fill="none" stroke-dasharray="2 4" opacity="0.7"/>`,
    // Sigo con ganas después: sale el chorro, se para… y la vejiga sigue con un poco, con una duda
    'circle-help': () => vater() + `<g>${anim('opacity', '0;0.5;0.55;1', '1;1;0;0', 3.4)}${chorro()}</g>` + `<g opacity="0">${anim('opacity', '0;0.55;0.6;1', '0;0;1;1', 3.4)}${vejiga(36, 64, 0.35)}` +
      `<g transform="translate(64 30)"><circle r="13" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#e08a1e" font-family="system-ui">?</text></g></g>`,
    // Muchísimo pis y mucha sed: un chorro gordo que no para y un vaso de agua que se vacía una y otra vez
    'cup-soda': () => vater() + chorro({ w: 8, dash: '12 3', dur: 0.35 }) + `<g transform="translate(26 84)"><path d="M-12 -20 H12 L9 20 H-9 Z" fill="#f5fbff" stroke="#90a4ae" stroke-width="2.5"/>` +
      `<rect x="-11" y="-16" width="22" height="34" fill="#64b5f6" opacity="0.85">${anim('y', '0;0.85;1', '-16;16;-16', 2.2)}${anim('height', '0;0.85;1', '34;2;34', 2.2)}</rect></g>`,
    // Muy poquito pis en todo el día: el sol pasa a luna y en el váter cae solo una gotita
    minus: () => vater() + `<g>${sol(22, 20, 9)}${anim('opacity', '0;0.45;0.55;1', '1;1;0;0', 4)}</g><g opacity="0">${luna(22, 20, 10)}${anim('opacity', '0;0.45;0.55;1', '0;0;1;1', 4)}</g>` +
      `<g opacity="0">${gota(0, 0, 3)}<animateMotion path="M30 42 Q64 24 100 60" dur="1.2s" begin="1.2s" repeatCount="indefinite"/>${ani('opacity', '0;1;1;0', 4, 'begin="0s"')}</g>`,
  };
  const CUANDOV = {
    ahora: () => `<circle cx="80" cy="56" r="40" fill="#fff" stroke="#2C9697" stroke-width="5"/><path d="M80 56 V30" stroke="#18324a" stroke-width="5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 80 56;360 80 56" dur="3s" repeatCount="indefinite"/></path><path d="M80 56 H98" stroke="#18324a" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="56" r="5" fill="#e0533d"/>`,
    hoy: () => sol(80, 46, 18) + `<path d="M30 100 Q80 80 130 100" stroke="#8bc34a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    ayer: () => luna(52, 52, 18) + `<path d="M76 54 h14 m-6 -6 l6 6 l-6 6" stroke="#56697c" stroke-width="3" fill="none" stroke-linecap="round"/>` + sol(118, 54, 14),
    dias: () => [0, 1, 2].map((i) => luna(22 + i * 44, 48, 12) + sol(44 + i * 44, 82, 8)).join(''),
    semana: () => `<rect x="16" y="14" width="128" height="84" rx="10" fill="#fff" stroke="#2C9697" stroke-width="3"/><rect x="16" y="14" width="128" height="18" rx="9" fill="#2C9697"/>` + Array.from({ length: 14 }, (_, i) => `<rect x="${24 + (i % 7) * 17}" y="${40 + Math.floor(i / 7) * 26}" width="13" height="20" rx="3" fill="${i < 9 ? '#e0533d' : '#e2ebfb'}" opacity="${i < 9 ? 0.85 : 1}"/>`).join(''),
    // Una flecha que da la vuelta (vuelve y vuelve) y dentro tres «ay» que se encienden uno detrás de otro: una vez, otra, otra.
    siempre: () => `<g><animateTransform attributeName="transform" type="rotate" values="0 80 56;360 80 56" dur="6s" repeatCount="indefinite"/>` +
      `<path d="M80 18 A38 38 0 1 1 47.1 37" stroke="#2C9697" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M55.9 43.2 L38.3 33 L54.4 23.4 Z" fill="#2C9697" stroke="#2C9697" stroke-width="3" stroke-linejoin="round"/></g>` +
      [62, 80, 98].map((x, i) => `<circle cx="${x}" cy="56" r="7" fill="#e2ebfb" stroke="#b0bec5" stroke-width="1.5"/><circle cx="${x}" cy="56" r="7" fill="#e53935" opacity="0">${anim('opacity', `0;${(0.1 + i * 0.22).toFixed(2)};${(0.14 + i * 0.22).toFixed(2)};0.85;1`, '0;0;1;1;0', 2.6)}${anim('r', `0;${(0.1 + i * 0.22).toFixed(2)};${(0.2 + i * 0.22).toFixed(2)};1`, '7;7;9;7', 2.6)}</circle>`).join(''),
    nose: () => `<circle cx="80" cy="56" r="40" fill="#e2ebfb"/><text x="80" y="76" text-anchor="middle" font-size="58" font-weight="900" fill="#2C9697">?</text>`,
  };
  const DIBV = (v, c, a, d) => {
    if (v.f === 'nivel') {
      let col = v.c;
      const q = d && d.pregs.find((y) => y.k === v.x.de), k = q && a && (a.r[q.k] || [])[0], o = k && q.ops.find((y) => y[0] === k);
      if (o && o[3] && o[3].c) col = o[3].c;
      const top = 100 - v.x.n * 84, xl = 62 - (100 - top) / 86 * 6, xr = 98 + (100 - top) / 86 * 6;
      return `<path d="M56 14 h48 l-6 86 h-36 Z" fill="#f5fbff"/><path d="M${xl} ${top} H${xr} L98 100 H62 Z" fill="${col}" stroke="${AV.osc(col, 0.8)}" stroke-width="1.5"/>` +
        `<path d="M56 14 h48 l-6 86 h-36 Z" fill="none" stroke="#90a4ae" stroke-width="3"/>` + [0.25, 0.5, 0.75].map((f) => `<path d="M${100 - 2} ${100 - f * 84} h6" stroke="#b0bec5" stroke-width="2"/>`).join('');
    }
    const os = (col) => (col ? AV.osc(col, 0.75) : '#90a4ae');
    if (v.f === 'pan') return `<rect x="34" y="12" width="92" height="86" rx="6" fill="#fff" stroke="#cfd8dc" stroke-width="3" transform="rotate(-5 80 55)"/>` +
      (v.x === 'vacio' ? `<path d="M56 56 q12 -10 24 0 t24 0" stroke="#cfd8dc" stroke-width="4" fill="none" stroke-linecap="round"/>` :
        `<path d="M58 48 q10 -18 28 -9 q18 5 12 23 q-6 18 -26 14 q-22 -4 -14 -28Z" fill="${v.c}" stroke="${os(v.c)}" stroke-width="2"/>`) +
      (v.x === 'espuma' ? [[66, 50], [80, 44], [92, 56], [74, 62], [86, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#b0bec5" stroke-width="1.5"/>`).join('') : '') +
      (v.x === 'hilos' ? `<path d="M64 52 q8 4 16 -2 q8 -6 16 2 M70 64 q8 -4 18 2" stroke="#d32f2f" stroke-width="3" fill="none" stroke-linecap="round"/>` : '') +
      (v.x === 'olor' ? `<path d="M108 30 q6 -6 0 -12 q-6 -6 0 -12 M120 34 q6 -6 0 -12 q-6 -6 0 -12" stroke="#7cb342" stroke-width="3" fill="none" stroke-linecap="round"/>` : '');
    if (v.f === 'trago') return `<circle cx="70" cy="44" r="26" fill="${AV.PIEL[c.piel] || AV.PIEL[2]}"/><path d="M60 50 q10 8 20 0" stroke="#5d4037" stroke-width="3" fill="none"/><rect x="62" y="70" width="16" height="34" fill="${AV.PIEL[c.piel] || AV.PIEL[2]}"/><circle cx="70" cy="76" r="6" fill="#b5c94a"><animate attributeName="cy" values="72;100" dur="1.6s" repeatCount="indefinite"/></circle><path d="M110 40 v40 m-8 -8 l8 8 l8 -8" stroke="#2C9697" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (v.f === 'cuenco') return `<path d="M28 52 h104 q-6 46 -52 46 q-46 0 -52 -46Z" fill="#eceff1" stroke="#90a4ae" stroke-width="3"/>` +
      (v.x === 'vacio' ? '' : `<ellipse cx="80" cy="56" rx="48" ry="9" fill="${v.c}" stroke="${os(v.c)}" stroke-width="1.5"/>`) +
      (v.x === 'comida' ? [[62, 55], [80, 58], [96, 54], [72, 52]].map(([x, y]) => `<rect x="${x}" y="${y - 3}" width="8" height="6" rx="2" fill="${os(v.c)}"/>`).join('') : '') +
      (v.x === 'posos' ? [[60, 56], [70, 53], [84, 58], [96, 55], [104, 57], [76, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#1b0f0a"/>`).join('') : '') +
      (v.x === 'olor' ? `<path d="M70 40 q6 -6 0 -12 q-6 -6 0 -12 M90 40 q6 -6 0 -12 q-6 -6 0 -12" stroke="#7cb342" stroke-width="3" fill="none" stroke-linecap="round"/>` : '') +
      (v.x === 'vacio' ? `<path d="M80 18 q-10 10 0 20" stroke="#9ccc65" stroke-width="4" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite"/></path>` : '');
    if (v.f === 'sube') return `<circle cx="70" cy="40" r="26" fill="${AV.PIEL[c.piel] || AV.PIEL[2]}"/><ellipse cx="70" cy="50" rx="8" ry="5" fill="#5d4037"/><rect x="62" y="64" width="16" height="40" fill="${AV.PIEL[c.piel] || AV.PIEL[2]}"/><circle cx="70" cy="96" r="6" fill="#e0c07a"><animate attributeName="cy" values="100;56;100" dur="2s" repeatCount="indefinite"/></circle><path d="M110 84 v-40 m-8 8 l8 -8 l8 8" stroke="#e94f37" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (v.f === 'caca') {
      const col = v.c, o = os(col);
      if (v.x === 'bolitas') return [[56, 70], [76, 76], [96, 68], [66, 54], [88, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${col}" stroke="${o}" stroke-width="2"/>`).join('');
      if (v.x === 'liquida') return `<path d="M30 80 q20 -16 50 -6 q30 -12 50 6 q-10 16 -50 12 q-40 4 -50 -12Z" fill="${col}" stroke="${o}" stroke-width="2"/>`;
      if (v.x === 'blanda') return `<path d="M44 84 q-6 -20 18 -24 q2 -18 22 -14 q20 0 18 16 q22 2 16 22 Z" fill="${col}" stroke="${o}" stroke-width="2"/>`;
      return `<path d="M42 86 h76 q4 -14 -14 -16 q6 -16 -12 -18 q2 -16 -14 -18 q-6 10 -14 14 q-14 2 -10 16 q-16 4 -12 22Z" fill="${col}" stroke="${o}" stroke-width="2"/>` +
        (v.x === 'sangre' ? `<path d="M64 60 q6 6 0 14 M92 64 q-4 8 2 14" stroke="#d32f2f" stroke-width="4" fill="none" stroke-linecap="round"/>` : '') +
        (v.x === 'moco' ? `<path d="M60 66 q10 6 20 0 t20 2" stroke="#eef5d0" stroke-width="5" fill="none" stroke-linecap="round"/>` : '');
    }
    if (v.f === 'piel') {
      const pl = piel(c), os2 = AV.osc(pl, 0.78);
      const fondo = `<circle cx="80" cy="55" r="48" fill="${pl}" stroke="${os2}" stroke-width="3"/><path d="M114 89 l22 18" stroke="#90a4ae" stroke-width="8" stroke-linecap="round"/>`;
      const gota = (x, y, d) => `<path d="M${x} ${y - 6} q5 7 0 11 q-5 -4 0 -11Z" fill="#d32f2f"><animateTransform attributeName="transform" type="translate" values="0 0;0 22" dur="1.4s" begin="${d}s" repeatCount="indefinite"/>${ani('opacity', '1;1;0', 1.4, `begin="${d}s"`)}</path>`;
      const X = {
        sangra: `<path d="M58 50 q22 -8 44 2" stroke="#b71c1c" stroke-width="4" fill="none" stroke-linecap="round"/>` + gota(70, 56, 0) + gota(88, 58, 0.6),
        corte: `<path d="M52 62 L108 44" stroke="#b71c1c" stroke-width="3.5" stroke-linecap="round"/>` + gota(84, 56, 0.2),
        hinchado: `<ellipse cx="80" cy="55" rx="26" ry="20" fill="${AV.osc(pl, 0.9)}" stroke="${os2}" stroke-width="2">${ani('rx', '24;30;24', 1.6)}${ani('ry', '18;23;18', 1.6)}</ellipse><ellipse cx="72" cy="47" rx="8" ry="4" fill="#fff" opacity=".35"/>`,
        rojo: `<circle cx="80" cy="58" r="28" fill="#ef5350" opacity=".55"/>` + [62, 80, 98].map((x, i) => `<path d="M${x} 40 q-6 -7 0 -14 q6 -7 0 -14" stroke="#ff7043" stroke-width="3" fill="none" stroke-linecap="round">${ani('opacity', '0;1;0', 1.5, `begin="${i * 0.4}s"`)}</path>`).join(''),
        quema: `<circle cx="80" cy="58" r="30" fill="#ef5350" opacity=".5"/>` + [[70, 56], [90, 62], [82, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff8e1" stroke="#ffcc80" stroke-width="1.5" opacity=".9"/>`).join('') + `<path d="M80 22 q-8 10 0 16 q8 -6 0 -16Z" fill="#ff7043">${ani('opacity', '0.4;1;0.4', 0.8)}</path>`,
        pus: `<circle cx="80" cy="56" r="22" fill="#ef5350" opacity=".55"/><circle cx="80" cy="56" r="11" fill="#fdd835" stroke="#f9a825" stroke-width="2">${ani('r', '10;13;10', 1.6)}</circle><circle cx="76" cy="52" r="3" fill="#fff" opacity=".7"/>`,
        granos: [[62, 46], [84, 40], [98, 56], [72, 64], [90, 72], [58, 66]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="#e53935">${ani('r', '4;6;4', 1.5, `begin="${i * 0.2}s"`)}</circle>`).join(''),
        ampolla: [[66, 52, 11], [92, 48, 8], [84, 70, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3f2fd" stroke="#f48fb1" stroke-width="2" opacity=".95"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#fff">${ani('opacity', '1;0.3;1', 1.6)}</circle>`).join(''),
        costra: `<path d="M60 50 q10 -12 26 -6 q16 2 16 16 q-2 14 -20 14 q-24 0 -22 -24Z" fill="#8d4e2a" stroke="#5d2f16" stroke-width="2"/><path d="M68 54 l10 4 M84 50 l4 10" stroke="#5d2f16" stroke-width="2"/>`,
        abierta: `<ellipse cx="80" cy="56" rx="28" ry="10" fill="#c62828" stroke="#8e0000" stroke-width="2"/><ellipse cx="80" cy="56" rx="20" ry="5" fill="#ef9a9a">${ani('ry', '4;6;4', 1.4)}</ellipse>`,
        morado: `<ellipse cx="80" cy="56" rx="30" ry="22" fill="#fff59d" opacity=".6"/><ellipse cx="80" cy="56" rx="24" ry="17" fill="#7e57c2">${ani('opacity', '0.75;1;0.75', 1.6)}</ellipse><ellipse cx="74" cy="52" rx="10" ry="7" fill="#4527a0" opacity=".6"/>`,
        ronchas: [[64, 48, 14, 0], [96, 54, 12, 0.8], [76, 72, 11, 1.6]].map(([x, y, r, d]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fce4ec" stroke="#e57373" stroke-width="3">${ani('opacity', '0;1;1;0', 2.4, `begin="${d}s"`)}</circle>`).join(''),
        bicho: `<circle cx="80" cy="60" r="12" fill="#ef9a9a"/><circle cx="80" cy="60" r="3" fill="#c62828"/><g>${ICO.en('bug', 0, 0, 22, '#455a64')}<animateMotion path="M118 30 q-20 -20 -36 6 q20 10 36 -6" dur="2.6s" repeatCount="indefinite"/></g>`,
        seca: `<path d="M52 44 l14 8 l-4 12 l16 6 M90 36 l-6 14 l14 10 l-4 14 M66 76 l12 -4" stroke="${AV.osc(pl, 0.6)}" stroke-width="2" fill="none"/>` + [[100, 40], [58, 60], [86, 80]].map(([x, y], i) => `<path d="M${x} ${y} l6 -2 l2 5 l-6 2Z" fill="#fff" opacity=".85">${ani('opacity', '0.9;0.2;0.9', 2, `begin="${i * 0.5}s"`)}</path>`).join(''),
        mordedura: [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${56 + i * 9.5}" cy="${44 + Math.abs(2.5 - i) * 3}" rx="3" ry="4" fill="#b71c1c"/><ellipse cx="${58 + i * 8.5}" cy="${72 - Math.abs(2.5 - i) * 3}" rx="3" ry="4" fill="#b71c1c"/>`).join('') + gota(100, 62, 0.3),
        rasco: [0, 1, 2].map((i) => `<path d="M${58 + i * 10} 40 L${74 + i * 10} 76" stroke="#e57373" stroke-width="3" stroke-linecap="round">${ani('opacity', '0.4;1;0.4', 1, `begin="${i * 0.2}s"`)}</path>`).join(''),
      };
      return fondo + (X[v.x] || '');
    }
    if (v.f === 'g') return GESTOS.svg(v.c, c, v.x.z || (a && (a.id === v.c || ['no_muevo', 'torcido', 'tocar', 'mueve'].includes(v.c)) && a.zona && a.zona[0]) || undefined, 160, 110, { i: v.x.i, c: v.x.col }, 'tv gesto-svg');
    if (v.f === 'ic') return `<circle cx="80" cy="55" r="40" fill="${v.c}" opacity="0.12"/>` + ICO.en(v.x, 80, 55, 56, v.c);
    if (v.f === 'pisv') return PISV[v.x] ? PISV[v.x]() : ICO.en('toilet', 56, 58, 64, '#5d7286', '#eef4f8') + ICO.en(v.x, 116, 44, 40, v.c, '#fff');
    if (v.f === 'chorro') { const seg = (y0, y1, col) => `<line x1="80" y1="${y0}" x2="80" y2="${y1}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`;
      const am = '#fdd835', ro = '#e53935';
      return seg(14, 40, v.x === 'inicio' || v.x === 'total' ? ro : am) + seg(46, 70, v.x === 'total' ? ro : am) + seg(76, 98, v.x === 'final' || v.x === 'total' ? ro : am) +
        `<text x="104" y="32" font-size="13" fill="#56697c" font-family="system-ui">empieza</text><text x="104" y="96" font-size="13" fill="#56697c" font-family="system-ui">termina</text>`; }
    if (v.f === 'vaso') return `<path d="M56 14 h48 l-6 86 h-36 Z" fill="#f5fbff" stroke="#90a4ae" stroke-width="3"/><path d="M59 44 h42 l-4 54 h-34 Z" fill="${v.c}" opacity="${v.x === 'turbio' ? 0.8 : 0.9}"/>` + (v.x === 'turbio' ? [[70, 60], [84, 72], [76, 84], [90, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity="0.8"/>`).join('') : '') + (v.x === 'espuma' ? [[64, 42], [74, 38], [84, 41], [94, 38], [70, 34], [88, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#b0bec5" stroke-width="1.5"/>`).join('') : '') + (v.x === 'olor' ? `<path d="M118 40 q6 -6 0 -12 q-6 -6 0 -12 M130 44 q6 -6 0 -12 q-6 -6 0 -12" stroke="#7cb342" stroke-width="3" fill="none" stroke-linecap="round"/>` : '');
    if (v.f === 'termo') return `<rect x="30" y="34" width="100" height="44" rx="10" fill="#eceff1" stroke="#455a64" stroke-width="3"/><rect x="40" y="42" width="66" height="28" rx="4" fill="#263238"/><text x="73" y="63" text-anchor="middle" font-size="20" font-family="monospace" fill="${v.x === '39,5' ? '#ff8a80' : v.x === '38,5' ? '#ffd180' : '#7CFC9A'}">${v.x}</text><circle cx="118" cy="56" r="6" fill="#90a4ae"/>`;
    return '';
  };
  const vis = (svg) => (svg.startsWith('<svg') ? svg : `<svg viewBox="0 0 160 110" class="tv" aria-hidden="true">${svg}</svg>`);

  function pantallaPaso(c) {
    const a = S.actual, d = CAT[a.id], pasos = pasosDe(d, a), p = pasos[S.paso];
    a.r = a.r || (a.tipo && a.tipo.length ? { tipo: a.tipo } : {});
    let h = cabecera(d, pasos, c);
    if (p === 'zona') {
      const otraCara = a.zona.filter((z) => S.atras ? !esDetras(c, z) && z !== 'todo' : esDetras(c, z)).length;
      h += `<h1 class="preg">¿Dónde?</h1><div class="sint-zona"><div class="vista-cuerpo ${S.giro ? 'gira' : ''}">${cuerpo(c, a.zona, a.id === 'dolor' ? 'triste' : 'tranquila', true, 360, 520, S.atras)}
        <div class="vista-etq">${S.atras ? 'Por detrás' : 'Por delante'}</div>
        <button class="btn peq ico-btn ampliar" aria-label="Pantalla completa" title="Pantalla completa" onclick="SINT.ampliar(1)">${ICO.h('maximize-2', 22)}</button></div>
        <div><button class="btn gordo girar" onclick="SINT.girar()">${ICO.h('refresh-cw', 22)}${S.atras ? 'Ver por delante' : 'Darle la vuelta (espalda)'}${otraCara ? ` <span class="etq prota">${otraCara} ${S.atras ? 'delante' : 'detrás'}</span>` : ''}</button>
        <p class="sub">Toca en el cuerpo. Puedes tocar varios sitios.</p>
        <div class="opc grande">${DETRAS.filter((z) => z.id === 'todo').map((z) => `<button class="${a.zona.includes(z.id) ? 'sel' : ''}" onclick="SINT.zona('${z.id}')">${ICO.h('person-standing', 22)}${z.t[0].toUpperCase() + z.t.slice(1)}</button>`).join('')}</div>
        <div class="elegidos">${a.zona.map((z) => `<span class="etq marca">${esc(nombreZona(c, z))}</span>`).join(' ')}</div>
        <button class="btn pri gordo" ${a.zona.length ? '' : 'disabled'} onclick="SINT.sig()">${ICO.h('check', 24)}Listo</button>
        ${a.zona.length && GESTOS.PORDEF[a.id] ? `<div class="previa">${GESTOS.svg(a.id, c, a.zona[a.zona.length - 1])}</div>` : ''}</div></div>`;
      if (S.grande) h += `<div class="cuerpo-grande">
        <div class="vista-cuerpo cg-cuerpo ${S.giro ? 'gira' : ''}">${cuerpo(c, a.zona, a.id === 'dolor' ? 'triste' : 'tranquila', true, 360, 520, S.atras)}</div>
        <button class="cg-mini cg-volver" aria-label="Volver" onclick="SINT.ampliar(0)">${ICO.h('minimize-2', 20)}<span>Volver</span></button>
        <span class="cg-etq">${S.atras ? 'Por detrás' : 'Por delante'}</span>
        <button class="cg-mini cg-girar" aria-label="Darle la vuelta" onclick="SINT.girar()">${ICO.h('refresh-cw', 20)}<span>${S.atras ? 'Delante' : 'Espalda'}</span></button>
        <button class="cg-mini cg-listo" ${a.zona.length ? '' : 'disabled'} onclick="SINT.ampliar(0);SINT.sig()">${ICO.h('check', 20)}<span>Listo</span></button>
        <div class="elegidos">${a.zona.map((z) => `<span class="etq marca">${esc(nombreZona(c, z))}</span>`).join(' ')}</div></div>`;
    } else if (p === 'cuanto') {
      h += `<h1 class="preg">¿Cuánto?</h1><div class="cuanto">${CUANTO.map((q) => `<button class="${a.cuanto === q.n ? 'sel' : ''}" style="--c:${q.col}" onclick="SINT.cuanto(${q.n})">${carita(c, q.boca)}<b>${q.t}</b><span class="barra-c">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= q.n ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div>`;
    } else if (p && p[0] === 'p') {
      const q = d.pregs[+p.slice(1)], sel = a.r[q.k] || [];
      const dib = (o) => (o[3] ? DIBV(o[3], c, a, d) : TIPOV[o[0]] && q.k === 'tipo' ? TIPOV[o[0]](c) : '');
      const conDibujo = q.ops.some((o) => dib(o));
      h += `<h1 class="preg">${esc(q.t)}</h1>` + (conDibujo
        ? `<div class="tv-rejilla">${q.ops.map((o) => `<button class="tv-op ${sel.includes(o[0]) ? 'sel' : ''}" onclick="SINT.resp('${q.k}','${o[0]}',${q.uno ? 1 : 0})">${dib(o) ? vis(dib(o)) : ''}<b>${esc(sinEmoji(o[1]))}</b>${sel.includes(o[0]) ? `<span class="tv-ok">${ICO.h('check', 20)}</span>` : ''}</button>`).join('')}</div>`
        : `<div class="opc grande">${q.ops.map((o) => `<button class="${sel.includes(o[0]) ? 'sel' : ''}" onclick="SINT.resp('${q.k}','${o[0]}',${q.uno ? 1 : 0})">${ICO.t(o[1], 24)}</button>`).join('')}</div>`);
      h += q.uno ? `<p class="sub">Elige una. Si no lo sabes, pasa.</p><button class="btn gordo" onclick="SINT.sig()">${ICO.h('arrow-right', 24)}No lo sé, seguir</button>`
        : `<p class="sub">Puedes elegir varias, o ninguna.</p><button class="btn pri gordo" onclick="SINT.sig()">${ICO.h('check', 24)}Listo</button>`;
    } else if (p === 'cuando') {
      h += `<h1 class="preg">¿Desde cuándo?</h1><p class="sub">Cuenta las noches que has dormido desde que empezó.</p><div class="tv-rejilla">${CUANDO.map(([k, , t]) => `<button class="tv-op ${a.cuando === k ? 'sel' : ''}" onclick="SINT.cuando('${k}')">${vis(CUANDOV[k]())}<b>${t}</b></button>`).join('')}</div>`;
    }
    return h + barraRapida();
  }

  // Tras decir una cosa: confirmar y dejar seguir («algo más») o enseñarlo al médico.
  function pantallaHecho(c) {
    const x = S.lista.find((y) => y.id === S.hecho);
    if (!x) { S.hecho = null; return vista(); }
    const pm = picto();
    return `<div class="sint-hecho"><div class="sh-dibujo">${pm ? pic(x.id) : GESTOS.svg(x.id, c, (x.zona || [])[0], 220, 250)}</div>
      <div class="sh-texto"><p class="sub">${esc(c.nombre)} ha dicho:</p><h1>${esc(CAT[x.id].t)}</h1><p>${esc(frase(c, x))}</p>
      ${S.lista.length > 1 ? `<p class="sub">Ya ha dicho ${S.lista.length} cosas.</p>` : ''}
      <h2>¿Te pasa algo más?</h2>
      <div class="sh-botones"><button class="btn pri gordo" onclick="SINT.otra()">${ICO.h('plus', 26)}Sí, otra cosa</button>
      <button class="btn gordo" onclick="SINT.resumen()">${ICO.h('stethoscope', 26)}No, ya está: enseñar al médico</button></div>
      <button class="btn peq" onclick="SINT.editar('${x.id}')">${ICO.h('pencil', 18)}Cambiar lo que he dicho</button></div></div>` + barraRapida();
  }

  function barraRapida() {
    const pm = picto();
    return `<div class="rapida" role="toolbar" aria-label="Respuestas rápidas">${RAPIDAS.map(([k, ic, t, col]) => `<button style="--c:${col}" onclick="SINT.grande('${k}')"><span>${pm ? pic(PR[k] || k, 'mini') : ICO.h(ic, 30)}</span>${t}</button>`).join('')}</div>`;
  }

  function capa(html, cls = '') {
    let o = document.getElementById('capa-sint');
    if (!o) { o = document.createElement('div'); o.id = 'capa-sint'; document.body.appendChild(o); }
    o.className = 'abierto ' + cls;
    o.innerHTML = html;
  }
  function reiniciar() { S.lista = []; S.actual = null; S.paso = 0; S.hecho = null; S.infId = null; S.vivo = false; S.grande = false; }
  function cerrarCapa() { const o = document.getElementById('capa-sint'); if (o) { o.className = ''; o.innerHTML = ''; } }

  function htmlInforme(inf, vivo, id) {
    const barra = (y) => `<span class="mi-barra" aria-label="${y.n}/5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= y.n ? 'on' : ''}" style="--c:${y.col}"></i>`).join('')}</span><b>${y.n}/5</b> <span class="mi-cuanto">${esc(y.ntxt)}</span>`;
    const tar = (y) => `<div class="mi-sint ${y.al ? 'alerta' : ''}"><div class="mi-tit">${y.id ? pic(y.id, 'mini') : ''}<div><h3>${esc(y.tit)}</h3>${y.n ? `<div class="mi-int">${barra(y)}</div>` : ''}</div>${y.al ? `<span class="mi-aviso">${ICO.h('circle-alert', 18)}${esc(y.alT)}</span>` : ''}</div>
      ${y.filas.length ? `<dl>${y.filas.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${y.prev ? `<p class="mi-prev">${ICO.h('history', 16)}${esc(y.prev)}</p>` : ''}</div>`;
    const ids = inf.emsIds || [];
    const botones = vivo
      ? `<button class="btn pri" onclick="SINT.guardarDiario()">${ICO.h('save', 22)}Guardar en el diario</button>`
      : '';
    const fin = vivo
      ? `<button class="btn" onclick="SINT.nuevo()">${ICO.h('rotate-ccw', 22)}Empezar de nuevo</button>`
      : `<button class="btn" onclick="SINT.borrarInforme('${id}', this)">${ICO.h('trash-2', 22)}Borrar informe</button>`;
    return `<div class="medico informe"><button class="cerrar ico-btn" aria-label="Cerrar" onclick="SINT.cerrarCapa()">${ICO.h('x', 26)}</button>
      <div class="med-cuerpo">${inf.svgs.map((sv, i) => `<div>${sv}${inf.etqs[i] ? `<small>${esc(inf.etqs[i])}</small>` : ''}</div>`).join('')}</div>
      <div class="med-texto">
        <div class="mi-cab"><div><div class="mi-eti">${esc(inf.eti)}</div><h2 data-notr>${esc(inf.nombre)}${inf.edad ? ` <small>· ${esc(inf.edad)}</small>` : ''}</h2></div><div class="mi-hora" data-notr>${esc(inf.hora)}</div></div>
        ${inf.datos.length ? `<dl class="mi-datos">${inf.datos.map(([k, v]) => `<dt>${esc(k)}</dt><dd data-notr>${esc(v)}</dd>`).join('')}</dl>` : ''}
        <div class="mi-com">${ICO.h('message-circle', 20)}<div><b>${esc(inf.comT)}</b><p>${esc(inf.com[0])}</p>${inf.com[1] ? `<p data-notr>${esc(inf.com[1])}</p>` : ''}</div></div>
        ${inf.fis.length ? `<h4 class="mi-sec">${esc(inf.secMotivo)}</h4>${inf.fis.map(tar).join('')}` : ''}
        ${inf.ems.length ? `<h4 class="mi-sec">${esc(inf.secEmo)}</h4>${inf.ems.map((x, i) => `<div class="med-item"><span>${ids[i] ? pic(ids[i], 'mini') : ''}</span><div>${esc(x)}</div></div>`).join('')}` : ''}
        ${window.DOCS ? DOCS.htmlInforme(inf.docs) : ''}
        <p class="med-nota">${esc(inf.nota)}</p>
        ${vivo ? '' : `<p class="med-nota no-imprimir">${ICO.h('library', 16)} Guardado en la biblioteca.</p>`}
        <p class="med-nota no-imprimir" id="pdf-nota" hidden>Este navegador no permite enviar archivos directamente: el PDF se ha descargado. Desde Descargas puedes mandarlo por correo, WhatsApp o guardarlo en la nube.</p>
        <div class="fila no-imprimir">${botones}<button class="btn" onclick="SINT.copiar(this)">${ICO.h('copy', 22)}Copiar texto</button><button class="btn pri" onclick="SINT.pdf(this)">${ICO.h('share-2', 22)}Enviar PDF</button><button class="btn" onclick="SINT.pdf(this, 1)">${ICO.h('download', 22)}Descargar PDF</button><button class="btn" onclick="window.print()">${ICO.h('printer', 22)}Imprimir</button>${fin}</div></div></div>`;
  }

  // ---------- Acciones ----------
  const rp = () => { C().repintar(); scrollTo(0, 0); };
  window.SINT = { _cat: CAT, _dib: (v, c, a, d) => DIBV(v, c, a, d),
    ampliar(on) { S.grande = !!on; C().repintar(); },
    girar() { S.atras = !S.atras; S.giro = true; C().repintar(); setTimeout(() => { S.giro = false; }, 450); },
    empezar(id) { S.grande = false; S.actual = { id, zona: [], cuanto: null, r: {}, cuando: null }; S.paso = 0; S.atras = false; if (!pasosDe(CAT[id], S.actual).length) return SINT.terminar(); rp(); },
    resp(k, v, uno) {
      const a = S.actual, t = a.r[k] = a.r[k] || [];
      const i = t.indexOf(v);
      if (uno) { a.r[k] = i >= 0 ? [] : [v]; C().repintar(); if (i < 0) setTimeout(() => SINT.sig(), 250); return; }
      if (i >= 0) t.splice(i, 1); else t.push(v); C().repintar();
    },
    zona(id) { const z = S.actual.zona; const i = z.indexOf(id); if (i >= 0) z.splice(i, 1); else z.push(id); C().repintar(); },
    cuanto(n) { S.actual.cuanto = n; setTimeout(() => SINT.sig(), 250); C().repintar(); },
    tipo(k) { const t = S.actual.tipo; const i = t.indexOf(k); if (i >= 0) t.splice(i, 1); else t.push(k); C().repintar(); },
    cuando(k) { S.actual.cuando = k; C().repintar(); setTimeout(() => SINT.sig(), 250); },
    sig() { if (!S.actual) return; S.grande = false; S.paso++; if (S.paso >= pasosDe(CAT[S.actual.id], S.actual).length) return SINT.terminar(); rp(); },
    atras() { S.grande = false; if (S.paso === 0) return SINT.cancelar(); S.paso--; rp(); },
    cancelar() { S.grande = false; S.actual = null; S.paso = 0; S.hecho = null; rp(); },
    terminar() {
      window.CUENTA && CUENTA.evento('que-me-pasa');
      const a = S.actual;
      const i = S.lista.findIndex((x) => x.id === a.id);
      if (i >= 0) S.lista[i] = a; else S.lista.push(a);
      S.hecho = a.id; S.actual = null; S.paso = 0; rp();
    },
    otra() { S.hecho = null; rp(); },
    editar(id) { const x = S.lista.find((y) => y.id === id); S.hecho = null; S.actual = JSON.parse(JSON.stringify(x)); S.paso = 0; S.atras = false; rp(); },
    quitar(i) { S.lista.splice(i, 1); rp(); },
    grande(k) { const r = RAPIDAS.find((x) => x[0] === k); capa(`<div class="gigante" style="--c:${r[3]}" onclick="SINT.cerrarCapa()"><div>${picto() ? pic(PR[k] || k, 'grande') : ICO.h(r[1], 220)}</div>${esc(r[2])}</div>`); },
    picto(v) { localStorage.setItem('anticipa.picto', v ? '1' : ''); C().repintar(); },
    resumen() {
      const ctx = C().contexto(), c = ctx.prota, st = C().st;
      const t = window.T || ((x) => x);
      const lg = window.I18N ? I18N.lang() : 'es';
      const min = (x) => (lg === 'de' ? x : x.toLowerCase());
      const emo = new Set(GRUPOS[GRUPOS.length - 1].ids);
      const fis = S.lista.filter((x) => !emo.has(x.id)).sort((a, b) => (b.cuanto || 0) - (a.cuanto || 0));
      const ems = S.lista.filter((x) => emo.has(x.id));
      const zs = [...new Set(S.lista.flatMap((x) => x.zona || []))];
      const peor = Math.max(0, ...S.lista.map((x) => x.cuanto || 0));
      const m = c.med || {};
      const ahora = new Date();
      const hora = ahora.toLocaleString(lg, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      let edad = '';
      if (m.nac) { const n = new Date(m.nac); if (!isNaN(n)) { let a = ahora.getFullYear() - n.getFullYear(); if (ahora < new Date(ahora.getFullYear(), n.getMonth(), n.getDate())) a--; edad = a >= 2 ? `${a} ${t('años')}` : `${Math.max(0, (ahora.getFullYear() - n.getFullYear()) * 12 + ahora.getMonth() - n.getMonth())} ${t('meses')}`; } }
      if (!edad) { const e = (AV.OPC.edad.find((y) => y[0] === c.edad) || [])[1]; if (e) edad = t(e); }
      const ETQ = { tipo: 'Características', clase: 'Tipo', esputo: 'Esputo', cantidad: 'Cantidad', momento: 'Predominio', como: 'Características', veces: 'Frecuencia', aspecto: 'Aspecto', cuando: 'Momento', beber: 'Tolerancia oral', color: 'Color', sangre: 'Sangre', dolor: 'Dolor asociado', mas: 'Asociado', grados: 'Temperatura', despues: 'Después', pasa: 'Otros', que: 'Micción', vaspecto: 'Vómito', vcantidad: 'Cantidad del vómito', sale: 'Secreción', legana: 'Legañas' };
      const ALERTA = /≥ ?39|conciencia|presíncope|no tolera líquidos|en reposo|NYHA (III|IV)|hematuria|sangre|melena|hematemesis|rectorragia|fecaloide|bilioso|cianosis/i;
      const val = (q, k) => { const o = q.ops.find((y) => y[0] === k) || [k, k]; return o[2] ? t(o[2]) : min(t(sinEmoji(o[1]))); };
      const filas = (x) => {
        const d = CAT[x.id], r = respuestas(x), f = [];
        if (x.zona && x.zona.length) f.push([t('Localización'), x.zona.map((z) => t(nombreZona(c, z))).join(', ')]);
        for (const q of d.pregs) { const v = r[q.k]; if (v && v.length) f.push([t(ETQ[q.k] || 'Detalles'), (q.pre ? t(q.pre.trim()) + ' ' : '') + v.map((k) => val(q, k)).join(', ')]); }
        if (x.cuando) f.push([t('Inicio'), min(t(CUANDO.find((y) => y[0] === x.cuando)[2]))]);
        return f;
      };
      const alerta = (x) => { const d = CAT[x.id], r = respuestas(x); return (x.cuanto || 0) >= 4 || d.pregs.some((q) => (r[q.k] || []).some((k) => { const o = q.ops.find((y) => y[0] === k); return (o && ALERTA.test(o[2] || o[1])) || ROJAS.has(`${x.id}.${q.k}.${k}`); })); };
      const hace30 = Date.now() - 30 * 864e5;
      const previos = (x) => (st.diario || []).filter((e) => new Date(e.t) > hace30).flatMap((e) => e.items.filter((y) => y.id === x.id).map((y) => new Date(e.t).toLocaleDateString(lg, { day: 'numeric', month: 'short' }) + (y.cuanto ? ` (${y.cuanto}/5)` : '')));
      const barra = (n) => `<span class="mi-barra" aria-label="${n}/5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}" style="--c:${CUANTO[n - 1].col}"></i>`).join('')}</span><b>${n}/5</b> <span class="mi-cuanto">${min(t(CUANTO[n - 1].t))}</span>`;
      const tarjeta = (x) => { const d = CAT[x.id], pv = previos(x), al = alerta(x);
        return `<div class="mi-sint ${al ? 'alerta' : ''}"><div class="mi-tit">${pic(x.id, 'mini')}<div><h3>${esc(t(d.frase))}</h3>${x.cuanto ? `<div class="mi-int">${barra(x.cuanto)}</div>` : ''}</div>${al ? `<span class="mi-aviso">${ICO.h('circle-alert', 18)}${t('A valorar')}</span>` : ''}</div>
          ${filas(x).length ? `<dl>${filas(x).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
          ${pv.length ? `<p class="mi-prev">${ICO.h('history', 16)}${t('Ya lo marcó en los últimos 30 días')}: ${esc(pv.join(' · '))}</p>` : ''}</div>`; };
      const datos = [[t('Diagnósticos'), m.diag], [t('Alergias'), m.alerg], [t('Medicación habitual'), m.medic], ...(window.FICHA ? FICHA.paraInforme(m).map(([k, v]) => [t(k), v]) : [])].filter((y) => y[1] && y[1].trim());
      const comun = t('Comunica con apoyos visuales: hábleme despacio, de frente y con frases cortas.');
      // texto plano para copiar en la historia clínica
      const texto = [`${t('Informe de SAAC Med')} · ${c.nombre}${edad ? ' · ' + edad : ''} · ${hora}`,
        ...datos.map(([k, v]) => `${k}: ${v}`),
        '', t('Motivo de consulta (lo que marca en la app)') + ':',
        ...fis.map((x) => `- ${t(CAT[x.id].frase)}${x.cuanto ? ` (${x.cuanto}/5)` : ''}${alerta(x) ? ' [' + t('A valorar') + ']' : ''}\n` + filas(x).map(([k, v]) => `    ${k}: ${v}`).join('\n') + (previos(x).length ? `\n    ${t('Ya lo marcó en los últimos 30 días')}: ${previos(x).join(', ')}` : '')),
        ...(ems.length ? ['', t('Cómo se siente') + ':', ...ems.map((x) => '- ' + frase(c, x))] : []),
        '', t('Comunicación') + ': ' + comun + (m.com ? ' ' + m.com : ''),
        t('Marcado por el paciente con ayuda de su familia. No sustituye a la valoración clínica.')].join('\n');
      SINT._texto = texto;
      const cara = peor >= 4 ? 'mueca' : peor >= 3 ? 'triste' : 'tranquila';
      const det = zs.some((z) => esDetras(c, z)), del = !det || zs.some((z) => !esDetras(c, z));
      SINT._inf = { eti: t('Informe para el profesional sanitario'), nombre: c.nombre, edad, hora, datos,
        comT: t('Cómo atenderle'), com: [comun, ...(m.com ? [m.com] : [])],
        secMotivo: t('Motivo de consulta'), secEmo: t('Cómo se siente'),
        fis: fis.map((x) => ({ tit: t(CAT[x.id].frase), n: x.cuanto || 0, col: x.cuanto ? CUANTO[x.cuanto - 1].col : '#ccc', ntxt: x.cuanto ? min(t(CUANTO[x.cuanto - 1].t)) : '', al: alerta(x), alT: t('A valorar'), filas: filas(x), prev: previos(x).length ? `${t('Ya lo marcó en los últimos 30 días')}: ${previos(x).join(' · ')}` : '' })),
        ems: ems.map((x) => frase(c, x)),
        nota: t('Marcado por el paciente con ayuda de su familia. No sustituye a la valoración clínica.'),
        pie: `SAAC Med · saacmed.com · contacto@saacmed.com · ${t('Caras, personajes y animaciones: diseño de Santiago Díaz Fandiño (© {0}).').replace('{0}', '2026')}`,
        svgs: [...(del ? [cuerpo(c, zs, cara, false, 300, 440)] : []), ...(det ? [cuerpo(c, zs, cara, false, 300, 440, true)] : [])],
        etqs: det && del ? [t('Por delante'), t('Por detrás')] : det ? [t('Por detrás')] : [],
        logo: 'img/marca/simbolo-128.png?v=2',
        archivo: `informe-${(c.nombre || 'paciente').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}-${ahora.toISOString().slice(0, 10)}.pdf` };
      SINT._inf.fis.forEach((y, i) => { y.id = fis[i].id; });
      SINT._inf.docs = window.DOCS ? DOCS.incluidos(c.id) : [];
      SINT._inf.docsT = t('Documentos que aporta la familia');
      if (SINT._inf.docs.length) SINT._texto = texto + '\n\n' + t('Documentos que aporta la familia') + ':\n' + SINT._inf.docs.map((d) => `- ${d.nombre} (${d.tipo}${d.fecha ? ', ' + d.fecha : ''})`).join('\n');
      SINT._inf.emsIds = ems.map((x) => x.id);
      // se guarda solo en la biblioteca (un informe por sesión; si se vuelve a abrir, se actualiza)
      st.informes = st.informes || [];
      if (!S.infId) S.infId = 'i' + Math.random().toString(36).slice(2, 9);
      const reg = { id: S.infId, t: ahora.toISOString(), protaId: c.id, inf: SINT._inf, texto: SINT._texto };
      const j = st.informes.findIndex((y) => y.id === S.infId);
      if (j >= 0) st.informes[j] = reg; else st.informes.unshift(reg);
      st.informes = st.informes.slice(0, 100);
      try { C().guardar(); } catch (e) { console.warn('SAAC Med: no se pudo guardar el informe', e); }
      capa(htmlInforme(SINT._inf, true), 'claro');
      S.vivo = true; // al cerrarlo, «¿Qué me pasa?» vuelve a empezar de cero (el informe ya está en la biblioteca)
    },
    verInforme(id) {
      const r = (C().st.informes || []).find((y) => y.id === id); if (!r) return;
      SINT._inf = r.inf; SINT._texto = r.texto;
      capa(htmlInforme(r.inf, false, id), 'claro');
    },
    borrarInforme(id, b) {
      if (b && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; b.classList.add('acento'); return; }
      const st = C().st; st.informes = (st.informes || []).filter((y) => y.id !== id);
      if (S.infId === id) S.infId = null;
      C().guardar(); cerrarCapa(); C().repintar();
    },
    listaInformes() {
      const st = C().st, l = st.informes || [];
      const lg = window.I18N ? I18N.lang() : 'es';
      if (!l.length) return `<h2>Informes para el médico</h2><p class="sub">Aún no hay ninguno. Se guardan aquí solos cada vez que se prepara uno en «¿Qué me pasa?».</p>`;
      return `<h2>Informes para el médico</h2><div class="lista-inf">${l.map((r) => {
        const f = new Date(r.t).toLocaleString(lg, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        const qu = [...r.inf.fis.map((y) => y.tit), ...r.inf.ems].slice(0, 3).join(' · ');
        const al = r.inf.fis.some((y) => y.al);
        return `<div class="tarjeta inf-tar${al ? ' alerta' : ''}"><div class="inf-ico">${ICO.h('file-text', 30)}</div><div class="inf-txt"><b data-notr>${esc(r.inf.nombre)} · ${esc(f)}</b><small>${esc(qu)}${r.inf.fis.length + r.inf.ems.length > 3 ? ' …' : ''}</small></div>
          <div class="fila"><button class="btn pri peq" onclick="SINT.verInforme('${r.id}')">${ICO.h('eye', 20)}Ver</button><button class="btn peq" onclick="SINT.borrarInforme('${r.id}', this)" aria-label="Borrar">${ICO.h('trash-2', 20)}</button></div></div>`;
      }).join('')}</div>`;
    },
    async pdf(b, soloBajar) {
      const t = window.T || ((x) => x);
      const o = b.innerHTML; b.disabled = true; b.innerHTML = `${ICO.h('loader', 22)}${t('Preparando…')}`;
      try {
        const inf = SINT._inf;
        const adj = window.DOCS ? await DOCS.archivos(inf.docs) : [];
        const blob = await PDFSAAC.informe(inf, adj);
        const file = new File([blob], inf.archivo, { type: 'application/pdf' });
        // los PDF que aporta la familia van aparte (las fotos ya van dentro del informe)
        const limpio = (x) => (x || 'documento').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
        const extra = adj.filter((d) => d.mime === 'application/pdf').map((d) => new File([d.blob], `${limpio(d.nombre)}.pdf`, { type: 'application/pdf' }));
        const todos = [file, ...extra];
        let compartido = false;
        if (!soloBajar && navigator.canShare && navigator.canShare({ files: todos })) {
          try { await navigator.share({ files: todos, title: inf.eti, text: `${inf.eti} · ${inf.nombre}` }); compartido = true; } catch (e) { if (e && e.name === 'AbortError') compartido = true; }
        }
        if (!compartido) {
          for (const f of todos) { const u = URL.createObjectURL(f); const a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); await new Promise((r) => setTimeout(r, 400)); }
          if (!soloBajar) { const n = document.getElementById('pdf-nota'); if (n) n.hidden = false; }
        }
      } catch (e) { console.error('SAAC Med pdf:', e); const n = document.getElementById('pdf-nota'); if (n) { n.hidden = false; n.textContent = t('No se pudo crear el PDF.'); } }
      b.disabled = false; b.innerHTML = o;
    },
    copiar(b) {
      const tx = SINT._texto || '';
      const ok = () => { b.classList.add('sel'); const o = b.innerHTML; b.innerHTML = `${ICO.h('check', 22)}${(window.T || ((x) => x))('Copiado')}`; setTimeout(() => { b.innerHTML = o; b.classList.remove('sel'); }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(tx).then(ok, () => {});
      else { const a = document.createElement('textarea'); a.value = tx; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* nada */ } a.remove(); }
    },
    guardarDiario() {
      const st = C().st;
      st.diario = st.diario || [];
      st.diario.unshift({ t: new Date().toISOString(), items: JSON.parse(JSON.stringify(S.lista)) });
      st.diario = st.diario.slice(0, 200);
      C().guardar(); reiniciar(); cerrarCapa(); rp();
    },
    nuevo() { reiniciar(); cerrarCapa(); rp(); },
    cerrarCapa() { const v = S.vivo; cerrarCapa(); if (v) { reiniciar(); rp(); } },
  };

  window.ANT_VISTAS = Object.assign(window.ANT_VISTAS || {}, { sintomas: vista });
})();
