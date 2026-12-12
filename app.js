'use strict';

const STORAGE_KEY = 'acompanar_tramites_v1';

const TRAMITE_LABELS = {
  medicamentos: 'Medicamentos',
  autorizacion: 'Autorización o turno',
  credencial: 'Credencial o afiliación',
  reclamo: 'Reintegro o reclamo',
  orientacion: 'Orientación: no sé qué necesito',
};

const QUESTION_SETS = {
  medicamentos: [
    {
      key: 'cronica',
      label: '¿La medicación es crónica (todos los meses) o es la primera vez?',
      options: [
        { value: 'cronica', label: 'Crónica, todos los meses' },
        { value: 'primera-vez', label: 'Primera vez' },
        { value: 'no-se', label: 'No sé' },
      ],
    },
    {
      key: 'receta',
      label: '¿Tenés una receta vigente del médico?',
      options: yesNoOptions(),
    },
    {
      key: 'farmacia',
      label: '¿Ya fuiste a la farmacia o te pidieron una autorización previa?',
      options: yesNoOptions(),
    },
    {
      key: 'negativa',
      label: '¿Te negaron la cobertura o te cobraron un monto distinto a lo esperado?',
      options: yesNoOptions(),
    },
  ],
  autorizacion: [
    {
      key: 'tipo',
      label: '¿Qué necesitás autorizar o conseguir?',
      options: [
        { value: 'estudio', label: 'Un estudio o práctica' },
        { value: 'turno', label: 'Un turno con un especialista' },
        { value: 'no-se', label: 'No sé' },
      ],
    },
    {
      key: 'pedido',
      label: '¿Ya tenés el pedido o la orden del médico?',
      options: yesNoOptions(),
    },
    {
      key: 'gestionado',
      label: '¿Ya pediste el turno o la autorización?',
      options: yesNoOptions(),
    },
    {
      key: 'demora',
      label: '¿La obra social te lo rechazó o tarda mucho en responder?',
      options: yesNoOptions(),
    },
  ],
  credencial: [
    {
      key: 'situacion',
      label: '¿Cuál es tu situación con la credencial?',
      options: [
        { value: 'perdida', label: 'La perdí o se me rompió' },
        { value: 'nunca', label: 'Nunca la tuve' },
        { value: 'constancia', label: 'Solo necesito una constancia' },
        { value: 'no-se', label: 'No sé' },
      ],
    },
    {
      key: 'urgente',
      label: '¿Necesitás la credencial esta semana (por un turno o atención)?',
      options: yesNoOptions(),
    },
  ],
  reclamo: [
    {
      key: 'motivo',
      label: '¿Qué fue lo que pasó?',
      options: [
        { value: 'pague', label: 'Pagué de mi bolsillo' },
        { value: 'negaron', label: 'Me negaron una cobertura' },
        { value: 'cobro-distinto', label: 'Me cobraron un monto distinto' },
        { value: 'no-se', label: 'No sé' },
      ],
    },
    {
      key: 'comprobantes',
      label: '¿Tenés facturas, recibos u otros comprobantes de pago?',
      options: yesNoOptions(),
    },
    {
      key: 'reclamo-previo',
      label: '¿Ya presentaste este reclamo antes?',
      options: yesNoOptions(),
    },
  ],
  orientacion: [
    {
      key: 'problema',
      label: '¿Qué es lo que necesitás resolver?',
      options: [
        { value: 'medicamentos', label: 'Un medicamento' },
        { value: 'autorizacion', label: 'Un turno o un estudio' },
        { value: 'credencial', label: 'La credencial o mi afiliación' },
        { value: 'reclamo', label: 'Me negaron algo o pagué de más' },
        { value: 'no-se', label: 'No sé bien todavía' },
      ],
    },
    {
      key: 'papel',
      label: '¿Te dieron algún papel, mensaje o constancia de la obra social?',
      options: yesNoOptions(),
    },
    {
      key: 'urgente',
      label: '¿Es urgente esta semana?',
      options: yesNoOptions(),
    },
  ],
};

function yesNoOptions() {
  return [
    { value: 'si', label: 'Sí' },
    { value: 'no', label: 'No' },
    { value: 'no-se', label: 'No sé' },
  ];
}

// Coberturas cargadas desde fichas-coberturas-ar.md (seccion 4).
// estado: 'confirmado-fuente' = nombre y canal confirmados en fuente oficial (verificacion-fuentes.md, 12/12/2026).
//         'confirmado-en-base' = el nombre figura en la base del proyecto, sin contraste externo.
//         'a-verificar' = el nombre oficial todavia no esta confirmado.
// En todos los casos los requisitos deben confirmarse en SSS/RNAS o sitio oficial.
const VERIFICACION = {
  fecha: '12/12/2026',
  nota: 'requisitos a confirmar en fuente oficial',
};

const COBERTURAS = [
  { sigla: 'PAMI', nombre: 'Instituto Nacional de Servicios Sociales para Jubilados y Pensionados', lugar: 'Nacional', tipo: 'Nacional', cubre: 'Personas jubiladas y pensionadas, y familiares a cargo', estado: 'confirmado-fuente', canal: 'pami.org.ar · 138 · Mi PAMI · agencias/UGL' },
  { sigla: 'OSECAC', nombre: 'Obra Social de Empleados de Comercio y Actividades Civiles', lugar: 'Nacional', tipo: 'Nacional por actividad', cubre: 'Trabajadores de comercio y su grupo familiar', estado: 'confirmado-en-base' },
  { sigla: 'OSDEPYM', nombre: 'Obra Social del Personal de Farmacia', lugar: 'Nacional', tipo: 'Nacional por actividad', cubre: 'Personal de farmacia y su grupo familiar', estado: 'confirmado-en-base' },
  { sigla: 'Monotributo', nombre: 'Obra social elegida en el monotributo', lugar: 'Nacional', tipo: 'Régimen', cubre: 'Monotributistas y grupo familiar según el caso', estado: 'confirmado-en-base' },
  { sigla: 'Prepaga', nombre: 'Empresa de medicina prepaga (OSDE, Swiss Medical, Galeno y otras)', lugar: 'Nacional', tipo: 'Prepaga', cubre: 'Quien contrata el plan, con o sin derivación de aportes', estado: 'confirmado-en-base' },

  { sigla: 'IOMA', nombre: 'Instituto de Obra Médico Asistencial', lugar: 'Buenos Aires', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales, y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'CABA', nombre: 'Obra social de la Ciudad (nombre a confirmar)', lugar: 'CABA', tipo: 'Provincial', cubre: 'Empleados de la Ciudad; el resto depende de la actividad', estado: 'a-verificar' },
  { sigla: 'OSEP Catamarca', nombre: 'Obra Social de Empleados Públicos de Catamarca', lugar: 'Catamarca', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'confirmado-en-base' },
  { sigla: 'INSSSEP', nombre: 'Instituto de Seguridad Social, Seguros y Préstamos', lugar: 'Chaco', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'confirmado-en-base' },
  { sigla: 'SEROS', nombre: 'Servicio de Obras Sociales', lugar: 'Chubut', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'APROSS', nombre: 'Administración Provincial del Seguro de Salud', lugar: 'Córdoba', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'IOSCOR', nombre: 'Instituto de Obra Social de Corrientes', lugar: 'Corrientes', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'confirmado-en-base' },
  { sigla: 'IOSPER', nombre: 'Instituto de Obra Social de la Provincia de Entre Ríos', lugar: 'Entre Ríos', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'IASEP', nombre: 'Instituto de Asistencia Social para Empleados Públicos', lugar: 'Formosa', tipo: 'Provincial', cubre: 'Empleados públicos provinciales y su grupo familiar', estado: 'confirmado-fuente', canal: 'iasep.gob.ar' },
  { sigla: 'ISJ', nombre: 'Instituto de Seguros de Jujuy', lugar: 'Jujuy', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'ISS La Pampa', nombre: 'Servicio Médico Previsional (SEMPRE)', lugar: 'La Pampa', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'confirmado-fuente', canal: 'isslapampa.gob.ar' },
  { sigla: 'APOS', nombre: 'Administración Provincial de Obra Social', lugar: 'La Rioja', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'confirmado-en-base' },
  { sigla: 'OSEP Mendoza', nombre: 'Obra Social de Empleados Públicos de Mendoza', lugar: 'Mendoza', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'IPS Misiones', nombre: 'Instituto de Previsión Social de Misiones', lugar: 'Misiones', tipo: 'Provincial', cubre: 'Afiliados al IPS: empleados públicos y jubilados provinciales', estado: 'confirmado-en-base' },
  { sigla: 'ISSN', nombre: 'Instituto de Seguridad Social de Neuquén', lugar: 'Neuquén', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'IPROSS', nombre: 'Instituto Provincial de Obra Social', lugar: 'Río Negro', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'IPS Salta', nombre: 'Instituto Provincial de Salud de Salta', lugar: 'Salta', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'San Juan', nombre: 'Obra Social de la Provincia de San Juan (nombre a confirmar)', lugar: 'San Juan', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'a-verificar' },
  { sigla: 'DOSEP', nombre: 'Dirección de Obra Social del Estado Provincial', lugar: 'San Luis', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'CSS', nombre: 'Caja de Servicios Sociales', lugar: 'Santa Cruz', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'a-verificar' },
  { sigla: 'IAPOS', nombre: 'Instituto Autárquico Provincial de Obra Social', lugar: 'Santa Fe', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'Santiago del Estero', nombre: 'Obra social provincial de Santiago del Estero (nombre a confirmar)', lugar: 'Santiago del Estero', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'a-verificar' },
  { sigla: 'OSEF', nombre: 'Obra Social del Estado Fueguino', lugar: 'Tierra del Fuego', tipo: 'Provincial', cubre: 'Empleados públicos, jubilados y adherentes', estado: 'confirmado-en-base' },
  { sigla: 'Subsidio de Salud', nombre: 'Subsidio de Salud / SIPROSA (nombre a confirmar)', lugar: 'Tucumán', tipo: 'Provincial', cubre: 'Empleados públicos y jubilados provinciales', estado: 'a-verificar' },
];

const state = {
  step: 1,
  forWho: 'para-mi',
  personName: '',
  obraSocial: '',
  cobertura: null,

  tramite: '',
  answers: {},
  docsChecked: {},
  followDate: '',
};

const els = {
  agentMessage: document.getElementById('agentMessage'),
  agentNext: document.getElementById('agentNext'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  progressTrack: document.getElementById('progressTrack'),
  listenBtn: document.getElementById('listenBtn'),
  talkBtn: document.getElementById('talkBtn'),
  voiceResult: document.getElementById('voiceResult'),
  personNameInput: document.getElementById('personNameInput'),
  followDate: document.getElementById('followDate'),
  noteText: document.getElementById('noteText'),
  backBtn: document.getElementById('backBtn'),
  continueBtn: document.getElementById('continueBtn'),
  questionsContainer: document.getElementById('questionsContainer'),
  tramiteNameEcho: document.getElementById('tramiteNameEcho'),
  checklist: document.getElementById('checklist'),
  docsProgress: document.getElementById('docsProgress'),
  summaryObra: document.getElementById('summaryObra'),
  summaryTramite: document.getElementById('summaryTramite'),
  summaryForWho: document.getElementById('summaryForWho'),
  planList: document.getElementById('planList'),
  saveCaseBtn: document.getElementById('saveCaseBtn'),
  copyNoteBtn: document.getElementById('copyNoteBtn'),
  printBtn: document.getElementById('printBtn'),
  savedMsg: document.getElementById('savedMsg'),
  casesList: document.getElementById('casesList'),
  casesEmpty: document.getElementById('casesEmpty'),
  obraSearch: document.getElementById('obraSearch'),
  obraSelectedNote: document.getElementById('obraSelectedNote'),
  obraSearchTitle: document.getElementById('obraSearchTitle'),
  obraSearchInput: document.getElementById('obraSearchInput'),
  obraProvinciaSelect: document.getElementById('obraProvinciaSelect'),
  obraSearchCount: document.getElementById('obraSearchCount'),
  obraSearchResults: document.getElementById('obraSearchResults'),
  obraSearchClose: document.getElementById('obraSearchClose'),
};

function esc(value) {
  return String(value == null ? '' : value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function setAgent(message, next) {
  if (message) els.agentMessage.textContent = message;
  if (next) els.agentNext.textContent = next;
}

function obraLabel() {
  return state.obraSocial && state.obraSocial !== 'No sé todavía'
    ? state.obraSocial
    : 'tu obra social';
}

function tramiteLabel() {
  return TRAMITE_LABELS[state.tramite] || 'tu trámite';
}

function selectInGroup(group, value) {
  document.querySelectorAll('[data-group="' + group + '"]').forEach((btn) => {
    const active = btn.dataset.value === value;
    btn.classList.toggle('selected', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function selectTramite(value, opts) {
  const options = opts || {};
  if (state.tramite !== value) {
    state.tramite = value;
    state.answers = {};
    state.docsChecked = {};
  }
  selectInGroup('tramite', value);
  renderQuestions();
  if (!options.keepStep) {
    const nombre = state.personName ? state.personName : 'Buenísimo';
    setAgent(
      nombre + ', elegiste "' + tramiteLabel() + '". Ahora te hago unas preguntas cortas para armarte la lista justa de papeles.',
      'Respondé las preguntas del paso 3. Si no sabés algo, elegí "No sé".'
    );
  }
}

function onGroupButtonClick(btn) {
  const group = btn.dataset.group;
  const value = btn.dataset.value;
  if (group === 'forWho') {
    state.forWho = value;
    selectInGroup(group, value);
    setAgent(
      value === 'para-mi' ? 'Perfecto, lo hacemos para vos.' : 'Muy bien por acompañar. La lista de papeles es la misma.',
      'Elegí tu obra social.'
    );
    return;
  }
  if (group === 'obraSocial') {
    if (value === 'Otra obra social') {
      openObraSearch();
      return;
    }
    state.obraSocial = value;
    state.cobertura = null;
    showObraSelectedNote();
    selectInGroup(group, value);
    setAgent(
      value === 'No sé todavía'
        ? 'No hay problema: muchas personas no saben su obra social exacta. Confirmamos ese dato como primer paso del plan.'
        : 'Anotado: ' + value + '. Los requisitos cambian según la cobertura, por eso te pregunto primero.',
      'Ahora elegí qué trámite necesitás.'
    );
    return;
  }
  if (group === 'tramite') {
    selectTramite(value);
  }
}

document.querySelectorAll('[data-group]').forEach((btn) => {
  btn.addEventListener('click', () => onGroupButtonClick(btn));
});

// --- Buscador de coberturas (reemplaza el cajón "Otra") ---

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function openObraSearch() {
  els.obraSearch.hidden = false;
  updateObraResults();
  setAgent(
    'Buscamos juntas: elegí la provincia o escribí el nombre, sin apuro.',
    'Tocá tu cobertura en la lista. Si no aparece, elegí "No sé cuál es".'
  );
  els.obraSearchTitle.focus({ preventScroll: true });
  els.obraSearch.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeObraSearch() {
  els.obraSearch.hidden = true;
  document.getElementById('obraSocialOptions').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function updateObraResults() {
  const q = normalizeText(els.obraSearchInput.value);
  const lugar = els.obraProvinciaSelect.value;
  const lista = COBERTURAS.filter((c) => {
    if (lugar && c.lugar !== lugar) return false;
    if (!q) return true;
    return normalizeText(c.sigla + ' ' + c.nombre + ' ' + c.lugar + ' ' + c.tipo).includes(q);
  });

  els.obraSearchResults.innerHTML = '';
  els.obraSearchCount.textContent = lista.length
    ? lista.length + (lista.length === 1 ? ' cobertura encontrada.' : ' coberturas encontradas.')
    : 'No encontramos coincidencias. Probá con otra provincia o elegí "No sé cuál es".';

  lista.forEach((c) => {
    const activa = !!(state.cobertura && state.cobertura.nombre === c.nombre);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card obra-result' + (activa ? ' selected' : '');
    btn.setAttribute('aria-pressed', activa ? 'true' : 'false');

    const sigla = document.createElement('span');
    sigla.className = 'choice-title';
    sigla.textContent = c.sigla;

    const desc = document.createElement('span');
    desc.className = 'choice-desc';
    desc.textContent = c.lugar + ' · ' + c.cubre;

    btn.appendChild(sigla);
    btn.appendChild(desc);

    if (c.estado === 'a-verificar') {
      const warn = document.createElement('span');
      warn.className = 'obra-warn';
      warn.textContent = 'Nombre a confirmar en fuente oficial';
      btn.appendChild(warn);
    }

    btn.addEventListener('click', () => selectCobertura(c));
    els.obraSearchResults.appendChild(btn);
  });
}

function coberturaLabel(c) {
  if (!c) return '';
  return c.sigla === c.lugar ? c.sigla : c.sigla + ' (' + c.lugar + ')';
}

function selectCobertura(c) {
  state.obraSocial = c.sigla;
  state.cobertura = { sigla: c.sigla, nombre: c.nombre, lugar: c.lugar, estado: c.estado, canal: c.canal || '' };
  selectInGroup('obraSocial', 'Otra obra social');
  showObraSelectedNote();
  closeObraSearch();

  let aviso;
  if (c.estado === 'a-verificar') {
    aviso = 'Ojo: el nombre exacto no está confirmado. Va como primer paso verificar en el padrón de la SSS.';
  } else if (c.canal) {
    aviso = 'Canal oficial: ' + c.canal + '. Los requisitos puntuales se confirman ahí.';
  } else {
    aviso = 'El nombre coincide con nuestra base. Los canales y requisitos se confirman en el sitio oficial.';
  }

  setAgent(
    'Anotado: ' + coberturaLabel(c) + '. ' + c.cubre + '. ' + aviso,
    'Ahora elegí qué trámite necesitás.'
  );
}

function showObraSelectedNote() {
  if (!els.obraSelectedNote) return;
  if (!state.cobertura) {
    els.obraSelectedNote.hidden = true;
    els.obraSelectedNote.textContent = '';
    return;
  }
  const c = state.cobertura;
  let extra = '.';
  if (c.estado === 'a-verificar') extra = '. Nombre a confirmar en fuente oficial.';
  else if (c.canal) extra = '. Canal oficial: ' + c.canal + '.';

  els.obraSelectedNote.hidden = false;
  els.obraSelectedNote.textContent = 'Elegiste: ' + coberturaLabel(c) + extra;
}

els.obraSearchInput.addEventListener('input', updateObraResults);
els.obraProvinciaSelect.addEventListener('change', updateObraResults);
els.obraSearchClose.addEventListener('click', closeObraSearch);

els.personNameInput.addEventListener('input', () => {
  state.personName = els.personNameInput.value.trim();
});

els.followDate.addEventListener('change', () => {
  state.followDate = els.followDate.value;
  if (state.step === 5) renderSummary();
});

function renderQuestions() {
  els.tramiteNameEcho.textContent = tramiteLabel();
  const set = QUESTION_SETS[state.tramite] || [];
  els.questionsContainer.innerHTML = '';
  set.forEach((q) => {
    const block = document.createElement('div');
    block.className = 'question-block';

    const label = document.createElement('p');
    label.className = 'question-label';
    label.textContent = q.label;
    label.id = 'q-label-' + q.key;
    block.appendChild(label);

    const row = document.createElement('div');
    row.className = 'answer-row';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-labelledby', label.id);

    q.options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'answer-btn' + (state.answers[q.key] === opt.value ? ' selected' : '');
      b.textContent = opt.label;
      b.setAttribute('aria-pressed', state.answers[q.key] === opt.value ? 'true' : 'false');
      b.addEventListener('click', () => onAnswer(q.key, opt.value));
      row.appendChild(b);
    });

    block.appendChild(row);
    els.questionsContainer.appendChild(block);
  });

  if (state.tramite === 'orientacion') {
    const helper = document.createElement('p');
    helper.className = 'panel-intro';
    helper.textContent = 'Si me contás qué necesitás, te derivo solo al trámite correcto y te preparo su lista.';
    els.questionsContainer.appendChild(helper);
  }
}

function onAnswer(key, value) {
  state.answers[key] = value;
  renderQuestions();

  // Triage: "No sé qué necesito" deriva al trámite correcto automáticamente.
  if (state.tramite === 'orientacion' && key === 'problema' && TRAMITE_LABELS[value]) {
    const destino = value;
    selectTramite(destino, { keepStep: true });
    setAgent(
      'Ya entendí: lo tuyo es "' + TRAMITE_LABELS[destino] + '". Cambié el trámite y ahora te hago las preguntas de ese caso.',
      'Respondé las preguntas cortas y te armo los documentos.'
    );
    return;
  }

  const faltan = (QUESTION_SETS[state.tramite] || []).some((q) => !state.answers[q.key]);
  setAgent(
    faltan
      ? 'Perfecto, sigo anotando.'
      : 'Con esto ya puedo armarte la lista de documentos del paso 4.',
    faltan ? 'Seguí con la siguiente pregunta.' : 'Tocá Continuar para ver tus documentos.'
  );
}

function buildChecklist() {
  const items = [];
  const add = (id, title, detail) => {
    if (!items.some((i) => i.id === id)) items.push({ id, title, detail });
  };
  const a = state.answers;
  const obra = obraLabel();

  add('dni', 'DNI de la persona afiliada', 'El original y, si podés, una foto clara en tu teléfono.');

  if (state.tramite === 'credencial' && (a.situacion === 'perdida' || a.situacion === 'nunca')) {
    add('credencial-anterior', 'Cualquier credencial o constancia anterior que tengas', 'Aunque esté vencida a simple vista, sirve para ubicar tu afiliación. Si no tenés nada, no frena el trámite.');
  } else if (state.tramite !== 'credencial') {
    add('credencial', 'Credencial de ' + obra + ' o número de afiliado/a', 'Suele estar en la credencial física o en la app oficial. Si no la tenés, pedila como primer paso.');
  }

  if (state.tramite === 'medicamentos') {
    if (a.receta === 'no' || a.receta === 'no-se' || a.receta === undefined) {
      add('receta', 'Receta vigente firmada por el médico', 'Pedila en la próxima consulta o por los canales habituales de tu médico de cabecera.');
    } else {
      add('receta', 'Receta vigente firmada por el médico', 'Revisá que esté firmada, con fecha y datos legibles antes de ir a la farmacia.');
    }
    if (a.cronica === 'cronica' || a.cronica === undefined) {
      add('historia', 'Resumen o indicación del tratamiento prolongado', 'Muchas coberturas lo piden para medicación crónica. Pedí una copia en la consulta.');
    }
    if (a.farmacia === 'si' || a.negativa === 'si') {
      add('comprobante-farmacia', 'Comprobante de la farmacia o de la autorización pedida', 'Guardá el papel o la foto del mensaje donde consta el pedido.');
    }
    if (a.negativa === 'si') {
      add('negativa', 'Respuesta negativa por escrito', 'Pedí el motivo por escrito: es la base de cualquier reclamo.');
    }
  }

  if (state.tramite === 'autorizacion') {
    if (a.pedido !== 'si') {
      add('pedido-medico', 'Pedido u orden del médico', 'Con diagnóstico o motivo del estudio, firma y fecha. Sin esto, casi ninguna autorización arranca.');
    } else {
      add('pedido-medico', 'Pedido u orden del médico', 'Verificá firma, fecha y que se lea el nombre del estudio o la especialidad.');
    }
    if (a.tipo === 'estudio' || a.tipo === undefined) {
      add('historia', 'Resumen de historia clínica (si te lo piden)', 'Te lo puede dar tu médico de cabecera; no siempre es necesario al inicio.');
    }
    if (a.tipo === 'turno' || a.gestionado === 'si') {
      add('comprobante-turno', 'Comprobante del turno ya pedido (si lo tenés)', 'Foto o impresión con fecha, lugar y profesional.');
    }
    if (a.demora === 'si') {
      add('negativa', 'Constancia del rechazo o de la demora', 'Anotá fecha, canal y número de trámite de cada contacto.');
    }
  }

  if (state.tramite === 'credencial') {
    add('afiliacion', 'Datos de afiliación y contacto actualizados', 'Teléfono de contacto y, si lo usás, correo electrónico donde puedas recibir la constancia.');
    if (a.urgente === 'si') {
      add('turno-proximo', 'Comprobante del turno o atención próxima', 'Acredita la urgencia para pedir una constancia provisoria el mismo día.');
    }
  }

  if (state.tramite === 'reclamo') {
    if (a.comprobantes === 'si') {
      add('facturas', 'Facturas y recibos de lo pagado', 'Originales o fotos claras, con fecha y monto que se lea bien.');
    } else {
      add('facturas', 'Facturas y recibos de lo pagado', 'Si te faltan, pedí la copia al prestador o la farmacia: sin comprobante el reintegro casi no arranca.');
    }
    add('historia', 'Indicación médica o resumen que justifica el gasto', 'Receta, pedido del médico o resumen de la consulta donde se indicó el tratamiento.');
    if (a.motivo === 'negaron' || a.motivo === 'cobro-distinto' || a['reclamo-previo'] === 'si') {
      add('negativa', 'Respuesta de negativa o reclamo anterior', 'Incluye número de trámite, fechas y cualquier nota presentada antes.');
    }
    add('datos-reintegro', 'Datos para el reintegro (solo si la obra social los pide)', 'Entregalos únicamente en el canal oficial o en sucursal, nunca por chat de desconocidos.');
  }

  if (state.tramite === 'orientacion') {
    add('papeles-recibidos', 'Todo papel o mensaje que te haya dado la obra social', 'Sirve para entender en qué punto está tu trámite antes de hacer uno nuevo.');
    add('pedido-medico', 'Pedido o receta del médico (si lo tenés)', 'Aunque no sepas para qué trámite sirve todavía, guardalo: casi siempre hace falta.');
  }

  if (a.negativa === 'si' || a.demora === 'si') {
    add('registro-gestiones', 'Registro de gestiones anteriores', 'Una lista simple: fecha, dónde, qué te dijeron y número de trámite si te dieron uno.');
  }

  return items;
}

function renderChecklist() {
  const items = buildChecklist();
  els.checklist.innerHTML = '';
  items.forEach((item) => {
    const li = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(state.docsChecked[item.id]);
    checkbox.addEventListener('change', () => {
      state.docsChecked[item.id] = checkbox.checked;
      updateDocsProgress(items);
    });
    const text = document.createElement('span');
    const title = document.createElement('span');
    title.className = 'doc-title';
    title.textContent = item.title;
    const detail = document.createElement('span');
    detail.className = 'doc-detail';
    detail.textContent = item.detail;
    text.appendChild(title);
    text.appendChild(detail);
    label.appendChild(checkbox);
    label.appendChild(text);
    li.appendChild(label);
    els.checklist.appendChild(li);
  });
  updateDocsProgress(items);
}

function updateDocsProgress(items) {
  const list = items || buildChecklist();
  const done = list.filter((i) => state.docsChecked[i.id]).length;
  els.docsProgress.textContent =
    'Tenés ' + done + ' de ' + list.length + ' documentos listos. Los que falten quedan como primer paso en tu plan.';
}

function buildPlan() {
  const a = state.answers;
  const obra = obraLabel();
  const steps = [];
  const push = (s) => { if (s && !steps.includes(s)) steps.push(s); };

  push('Reuní los documentos de tu lista. Marcá en pantalla lo que ya tengas; lo que falte es tu primer objetivo.');

  if (state.tramite === 'medicamentos') {
    if (a.receta !== 'si') push('Pedí la receta vigente a tu médico tratante o de cabecera, con firma y fecha legibles.');
    push('Con la receta, acercate a la farmacia o consultá el canal oficial de ' + obra + ' para confirmar cobertura y si hace falta autorización previa.');
    if (a.cronica === 'cronica') push('Como es medicación crónica, preguntá cómo queda la renovación de los meses siguientes y desde cuándo se puede volver a pedir.');
    if (a.negativa === 'si') push('Si te niegan la cobertura, pedí el motivo por escrito y el número de trámite antes de retirarte.');
  }

  if (state.tramite === 'autorizacion') {
    if (a.pedido !== 'si') push('Pedí al médico la orden del estudio o la derivación al especialista, completa y firmada.');
    push('Presentá la orden en ' + obra + ' por el canal oficial (sucursal, teléfono oficial o app/sitio oficial) y pedí la autorización.');
    if (a.tipo === 'turno') push('Con la autorización en mano, pedí el turno al prestador indicado y guardá el comprobante.');
    if (a.demora === 'si') push('Si hay rechazo o demora, pedí la constancia por escrito con fecha y número de trámite para poder reclamar.');
  }

  if (state.tramite === 'credencial') {
    if (a.situacion === 'perdida') push('Pedí la denuncia o constancia de extravío solo si ' + obra + ' te la exige en el canal oficial; muchas veces alcanza con pedir la reposición.');
    push('Solicitá la reposición de la credencial o una constancia de afiliación en ' + obra + ', y confirmá cuánto demora y cómo se retira o se recibe.');
    if (a.urgente === 'si') push('Si tenés una atención esta semana, pedí además una constancia provisoria para poder asistir.');
  }

  if (state.tramite === 'reclamo') {
    push('Armá una carpeta simple con facturas, recibos e indicación médica: es la evidencia de tu reclamo.');
    push('Presentá el pedido de reintegro o reclamo en ' + obra + ' antes del plazo que te informe el canal oficial, y guardá el comprobante de presentación.');
    if (a['reclamo-previo'] === 'si') push('Como ya reclamaste antes, llevá el número de trámite anterior y pedí que lo sumen como seguimiento, no como un trámite nuevo.');
    if (a.motivo === 'negaron') push('Pedí por escrito el fundamento de la negativa: con ese papel se puede pedir reconsideración o ayuda legal si corresponde.');
  }

  if (state.tramite === 'orientacion') {
    push('Con lo que me contaste, el primer movimiento es confirmar en ' + obra + ' en qué punto está tu caso, antes de iniciar un papel nuevo.');
    push('Llevá todo papel o mensaje que te hayan dado: con eso evitás vueltas y duplicados.');
  }

  if (state.cobertura && state.cobertura.canal) {
    push('Canal oficial de ' + obra + ' (confirmado al ' + VERIFICACION.fecha + '): ' + state.cobertura.canal + '. Llevá DNI y credencial.');
  }
  push('Verificá el canal oficial de ' + obra + ': el teléfono o sitio impreso en la credencial, o la sucursal más cercana. Este prototipo no te pide claves ni envía nada por vos.');
  if (state.cobertura && state.cobertura.estado === 'a-verificar') {
    push('Antes de ir, confirmá el nombre y el canal oficial de ' + obra + ' en el padrón RNAS (ex RNOS) de la SSS o en la delegación de tu provincia. Ese dato está marcado como "a confirmar" al ' + VERIFICACION.fecha + '.'); 
  }
  push('Al presentar el pedido, pedí número de trámite, fecha de presentación y plazo estimado de respuesta. Anotalo todo.');
  push('Guardá copia o foto de cada papel entregado y de cada comprobante que recibas.');
  push(state.followDate
    ? 'Agendá tu seguimiento para el ' + formatDate(state.followDate) + ', o antes si ' + obra + ' da un plazo menor.'
    : 'Agendá una fecha de seguimiento: si pasa el plazo sin respuesta, se reclama con el número de trámite en mano.');

  return steps;
}

function buildNoteText() {
  const obra = obraLabel();
  const persona = state.personName || 'la persona afiliada';
  const lista = buildChecklist()
    .map((i) => (state.docsChecked[i.id] ? '[X] ' : '[ ] ') + i.title)
    .join('\n');
  const lines = [
    'A ' + obra + ':',
    '',
    'Me dirijo a ustedes para solicitar ' + tramiteLabel().toLowerCase() + ' para ' + persona + '.',
    '',
    'Documentación que acompaño / que me comprometo a completar:',
    lista,
    '',
    'Por favor, confirmen recepción, número de trámite, plazos y próximos pasos.',
    'Si falta algún requisito, les pido que me lo indiquen por escrito.',
    '',
    'Muchas gracias.',
    '',
    'Nombre y apellido: ' + (state.personName || '........................'),
    'Teléfono de contacto: ........................',
    'Fecha: ....../....../..........',
  ];
  return lines.join('\n');
}

function formatDate(iso) {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function renderSummary() {
  els.summaryObra.textContent = state.cobertura
    ? coberturaLabel(state.cobertura)
    : obraLabel();
  els.summaryTramite.textContent = tramiteLabel();
  els.summaryForWho.textContent = state.forWho === 'para-familiar' ? 'Ayudo a un familiar' : 'Para mí';
  els.planList.innerHTML = '';
  buildPlan().forEach((step) => {
    const li = document.createElement('li');
    li.textContent = step;
    els.planList.appendChild(li);
  });
  els.noteText.value = buildNoteText();
}

const STEP_AGENT = {
  1: ['Hola. Soy tu consultor. Te voy a guiar en orden y siempre te digo cuál es el siguiente paso.', 'Elegí tu obra social. Si no sabés cuál es, tocá "No sé cuál es".'],
  2: ['', 'Ahora elegí qué trámite necesitás. Están todos: medicamentos, autorización o turno, credencial y reclamo.'],
  3: ['', 'Respondé las preguntas cortas. Si no sabés algo, elegí "No sé": queda como paso a confirmar, sin trabarte.'],
  4: ['', 'Ahora viene tu lista de documentos. Marcá lo que ya tenés.'],
  5: ['', 'Este es tu plan completo, en orden. Podés copiar la nota, imprimirla y guardar el trámite para seguirlo.'],
};

function gotoStep(n) {
  state.step = Math.max(1, Math.min(5, n));

  document.querySelectorAll('[data-step-panel]').forEach((panel) => {
    panel.hidden = Number(panel.dataset.stepPanel) !== state.step;
  });
  document.querySelectorAll('[data-pill]').forEach((pill) => {
    const s = Number(pill.dataset.pill);
    pill.classList.toggle('active', s === state.step);
    pill.classList.toggle('done', s < state.step);
    if (s === state.step) pill.setAttribute('aria-current', 'step');
    else pill.removeAttribute('aria-current');
  });

  els.progressBar.style.width = state.step * 20 + '%';
  els.progressText.textContent = 'Paso ' + state.step + ' de 5';
  els.progressTrack.setAttribute('aria-valuenow', String(state.step));

  els.backBtn.hidden = state.step === 1;
  els.continueBtn.hidden = state.step === 5;
  els.continueBtn.textContent = state.step === 4 ? 'Ver mi plan' : 'Continuar';

  if (state.step === 3) renderQuestions();
  if (state.step === 4) renderChecklist();
  if (state.step === 5) renderSummary();

  const agent = STEP_AGENT[state.step];
  if (agent[0] || agent[1]) setAgent(agent[0] || undefined, agent[1] || undefined);

  const title = document.querySelector('[data-step-panel="' + state.step + '"] [data-step-title]');
  const wizard = document.getElementById('wizard');
  if (title) title.focus({ preventScroll: true });
  wizard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

els.continueBtn.addEventListener('click', () => {
  if (state.step === 1 && !state.obraSocial) {
    setAgent('Me falta ese dato para armarte la lista correcta.', 'Tocá una obra social. Si no sabés cuál es, elegí "No sé cuál es".');
    document.getElementById('obraSocialOptions').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (state.step === 2 && !state.tramite) {
    setAgent('Elegí al menos un trámite para seguir.', 'Tocá una de las tarjetas grandes del paso 2.');
    return;
  }
  gotoStep(state.step + 1);
});

els.backBtn.addEventListener('click', () => gotoStep(state.step - 1));

// --- Casos guardados (solo local, en este navegador) ---

function loadCases() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveCases(cases) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch (err) {
    els.savedMsg.textContent = 'No pude guardar en este navegador. Podés copiar e imprimir tu plan igual.';
  }
}

function renderCases() {
  const cases = loadCases();
  els.casesList.innerHTML = '';
  els.casesEmpty.hidden = cases.length > 0;
  cases.forEach((c) => {
    const card = document.createElement('article');
    card.className = 'case-card';

    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = TRAMITE_LABELS[c.state.tramite] || 'Trámite';
    const meta = document.createElement('p');
    const docs = buildChecklistCount(c.state);
    meta.textContent =
      (c.state.obraSocial || 'Sin obra social') +
      ' · Guardado el ' + formatDate((c.createdAt || '').slice(0, 10)) +
      ' · Documentos listos: ' + docs.done + '/' + docs.total +
      (c.state.followDate ? ' · Seguimiento: ' + formatDate(c.state.followDate) : '');
    info.appendChild(title);
    info.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'case-actions';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'btn btn-primary btn-small';
    viewBtn.textContent = 'Ver plan';
    viewBtn.addEventListener('click', () => loadCase(c.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Borrar';
    delBtn.addEventListener('click', () => {
      if (!window.confirm('¿Seguro que querés borrar este trámite guardado?')) return;
      saveCases(loadCases().filter((x) => x.id !== c.id));
      renderCases();
    });

    actions.appendChild(viewBtn);
    actions.appendChild(delBtn);
    card.appendChild(info);
    card.appendChild(actions);
    els.casesList.appendChild(card);
  });
}

function buildChecklistCount(snapshot) {
  // Cuenta documentos sin depender del estado en pantalla.
  const prev = { ...state };
  Object.assign(state, snapshot);
  const items = buildChecklist();
  const done = items.filter((i) => snapshot.docsChecked && snapshot.docsChecked[i.id]).length;
  Object.assign(state, prev);
  return { done, total: items.length };
}

function loadCase(id) {
  const found = loadCases().find((c) => c.id === id);
  if (!found) return;
  Object.assign(state, JSON.parse(JSON.stringify(found.state)));
  if (!found.state.cobertura) state.cobertura = null;
  state.step = 1;

  selectInGroup('forWho', state.forWho);
  if (state.cobertura) {
    selectInGroup('obraSocial', 'Otra obra social');
  } else if (state.obraSocial) {
    selectInGroup('obraSocial', state.obraSocial);
  }
  showObraSelectedNote();
  if (state.tramite) selectInGroup('tramite', state.tramite);
  els.personNameInput.value = state.personName || '';
  els.followDate.value = state.followDate || '';

  gotoStep(5);
  setAgent('Acá está tu trámite guardado, tal como lo dejaste.', 'Revisá tu plan, tus documentos y la fecha de seguimiento.');
}

els.saveCaseBtn.addEventListener('click', () => {
  const cases = loadCases();
  const snapshot = JSON.parse(JSON.stringify(state));
  delete snapshot.step;
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    createdAt: new Date().toISOString(),
    state: snapshot,
  };
  cases.unshift(entry);
  saveCases(cases);
  renderCases();
  els.savedMsg.textContent = 'Listo. Este trámite quedó guardado abajo, en “Mis trámites”.';
  setAgent('Tu trámite quedó guardado en esta computadora.', 'Volvé cuando quieras desde “Mis trámites”. Si tenés una fecha de seguimiento, respetala.');
  document.getElementById('mis-tramites').scrollIntoView({ behavior: 'smooth' });
});

els.copyNoteBtn.addEventListener('click', async () => {
  els.noteText.select();
  try {
    await navigator.clipboard.writeText(els.noteText.value);
    els.savedMsg.textContent = 'Nota copiada. Pegala donde la necesites y revisala antes de enviarla.';
  } catch (err) {
    document.execCommand('copy');
    els.savedMsg.textContent = 'Nota copiada. Pegala donde la necesites y revisala antes de enviarla.';
  }
});

els.printBtn.addEventListener('click', () => window.print());

// --- Voz: escuchar al consultor y hablarle ---

els.listenBtn.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) {
    setAgent('Este navegador no tiene lectura de voz.', 'Podés leer el panel del consultor en pantalla tranquila.');
    return;
  }
  window.speechSynthesis.cancel();
  const text = els.agentMessage.textContent + ' ' + els.agentNext.textContent;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'es-AR';
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  els.talkBtn.hidden = false;
  els.talkBtn.addEventListener('click', () => {
    const rec = new SpeechRecognition();
    rec.lang = 'es-AR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setAgent('Te escucho. Decime qué necesitás, por ejemplo: "necesito la receta de mi medicación".', 'Hablá ahora, con tranquilidad.');
    rec.onerror = () => setAgent('No pude escucharte bien. Probá de nuevo o escribí tu pedido.', 'Tocá de nuevo el botón de hablar.');
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      handleVoiceTranscript(transcript);
    };
    try {
      rec.start();
    } catch (err) {
      setAgent('No pude activar el micrófono.', 'Revisá el permiso del navegador o escribí tu pedido con botones.');
    }
  });
}

function handleVoiceTranscript(transcript) {
  const t = transcript.toLowerCase();
  els.voiceResult.hidden = false;

  let destino = '';
  let motivo = '';
  if (/(reintegro|reclamo|negaron|me negaron|rechaz|pague|pagué|me cobraron)/.test(t)) {
    destino = 'reclamo'; motivo = 'parece un reclamo o reintegro';
  } else if (/(credencial|carnet|afiliaci|constancia)/.test(t)) {
    destino = 'credencial'; motivo = 'parece un tema de credencial o afiliación';
  } else if (/(medicamento|medicación|medicacion|receta|farmacia|crónica|cronica|pastilla)/.test(t)) {
    destino = 'medicamentos'; motivo = 'parece un tema de medicamentos';
  } else if (/(turno|estudio|autorizaci|práctica|practica|especialista|análisis|analisis|ecograf)/.test(t)) {
    destino = 'autorizacion'; motivo = 'parece un tema de autorización o turno';
  } else {
    destino = 'orientacion'; motivo = 'todavía no sé derivarlo solo';
  }

  els.voiceResult.textContent = 'Escuché: “' + transcript + '”. Por lo que decís, ' + motivo + '.';
  selectTramite(destino, { keepStep: true });
  if (state.step === 1) {
    gotoStep(2);
  }
  setAgent(
    'Escuché: “' + transcript + '”. Te lo derivé a "' + tramiteLabel() + '". Si me equivoqué, elegí otro trámite arriba.',
    'Seguí con las preguntas cortas del paso 3.'
  );
}

renderCases();
renderQuestions();
gotoStep(1);
