// Bilardo360: interfaz del chat.
// Contrato con el backend (sin cambios):
//   POST /api/chat     {message, history, estado_tramite} -> ChatResponse
//   GET  /api/config   {asr_mode, asr_browser_model, asr_browser_revision, vision}
//   POST /api/documento {imagen: data URL}  -> {legible, tipo_texto, mensaje}
//   POST /api/feedback {rating: 1..5, area}
import { iniciarBotonLetra, borrarLetra } from "./letra.js";

const STATE_KEY = "bilardo360_tramite_v1";
const CONSENT_KEY = "bilardo360_consent_v1";
const CONSULTA_KEY = "bilardo360_consulta_inicial";
const MAX_SEGUNDOS = 300;
const MAX_BYTES = 25 * 1024 * 1024;
const FOTO_LADO = 1600; // px: alcanza para leer un papel y pesa poco

const $ = (id) => document.getElementById(id);
const el = {
  avatar: $("bilardoAvatar"),
  estado: $("estadoTexto"),
  mensajes: $("mensajes"),
  aviso: $("avisoLimitado"),
  reintentar: $("reintentar"),
  seguirLimitado: $("seguirLimitado"),
  consentimiento: $("consentimiento"),
  aceptar: $("aceptar"),
  form: $("formulario"),
  input: $("mensaje"),
  grabar: $("grabar"),
  foto: $("foto"),
  archivoFoto: $("archivoFoto"),
  procesandoTitulo: $("procesandoTitulo"),
  procesandoAvatar: $("procesandoAvatar"),
  transTitulo: $("transTitulo"),
  transAyuda: $("transAyuda"),
  transEtiqueta: $("transEtiqueta"),
  subir: $("subir"),
  enviar: $("enviar"),
  estadoVoz: $("estadoVoz"),
  grabando: $("grabando"),
  tiempo: $("grabandoTiempo"),
  terminar: $("terminarGrabacion"),
  cancelar: $("cancelarGrabacion"),
  procesando: $("procesando"),
  procesandoTexto: $("procesandoTexto"),
  procesandoBarra: $("procesandoBarra"),
  transcripcion: $("transcripcion"),
  transcripcionTexto: $("transcripcionTexto"),
  confirmar: $("confirmarTranscripcion"),
  descartar: $("descartarTranscripcion"),
  archivo: $("archivoAudio"),
  opinion: $("opinion"),
  dialogo: $("dialogo"),
};

/* ---------- Textos de dominio ---------- */
const INTENCIONES = {
  autorizacion_estudio_practica: "Autorización de un estudio o práctica",
  autorizacion_rechazada: "Te negaron una autorización",
  medicamentos_recetas: "Remedios y recetas",
  reintegros: "Reintegro de un gasto",
  afiliacion_cambio_os: "Afiliación o cambio de obra social",
  credencial: "Credencial",
  turnos: "Turnos",
  discapacidad_cud: "Certificado de discapacidad (CUD)",
  internacion: "Internación",
  protesis_insumos: "Prótesis e insumos",
  reclamo_formal: "Reclamo formal",
  emergencia_medica: "Urgencia de salud",
  posible_estafa: "Posible estafa",
  consulta_general: "Consulta general",
  fuera_de_alcance: "Consulta fuera de trámites",
};
const OBRAS = { pami: "PAMI", ioma: "IOMA", sindical: "Obra social sindical", prepaga: "Prepaga", otra: "Otra obra social" };
const DATOS = {
  que_estudio: "Estudio", tiene_orden: "Orden médica", rechazo_por_escrito: "Rechazo por escrito",
  fecha_aprox: "Cuándo fue", medicamento_o_tipo: "Remedio", tiene_receta: "Receta", que_pago: "Qué pagaste",
  tiene_factura: "Factura", obra_social_actual: "Obra social actual", situacion: "Situación",
  especialidad: "Especialidad", tiene_cud: "Certificado de discapacidad", para_quien: "Para quién",
  situacion_actual: "Situación actual", que_insumo: "Qué necesitás", tiene_prescripcion: "Indicación del médico",
  destino: "Dónde reclamar", ya_reclamo_antes: "Reclamaste antes",
};
const FALTANTES = {
  obra_social: "Qué obra social tenés", obra_social_actual: "Qué obra social tenés hoy",
  que_estudio: "Qué estudio te pidieron", tiene_orden: "Si tenés la orden médica",
  rechazo_por_escrito: "Si te dieron el rechazo por escrito", fecha_aprox: "Más o menos cuándo fue",
  medicamento_o_tipo: "Qué remedio necesitás", tiene_receta: "Si tenés la receta", que_pago: "Qué pagaste",
  tiene_factura: "Si tenés la factura", situacion: "Si sos jubilado, trabajás o sos monotributista",
  especialidad: "Qué especialidad necesitás", tiene_cud: "Si tenés el certificado de discapacidad",
  para_quien: "Para quién es", situacion_actual: "Cómo está la persona ahora", que_insumo: "Qué necesitás",
  tiene_prescripcion: "Si tenés la indicación del médico",
  destino: "Si querés reclamar a la obra social o a la Superintendencia", ya_reclamo_antes: "Si ya reclamaste antes",
};
const humanizar = (clave) => {
  const t = String(clave).replace(/_/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/* ---------- Estado ---------- */
const historial = [];
let tramite = leerEstado();
let ultimoMensaje = "";
let enviando = false;
let asr = { asr_mode: "off", asr_browser_model: null, asr_browser_revision: null, vision: false };
let revisando = "audio"; // de dónde viene el texto que la persona está revisando
let respuestasDeBilardo = 0;

function leerEstado() {
  try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; } catch { return {}; }
}
function guardarEstado(estado) {
  tramite = estado && typeof estado === "object" ? estado : {};
  localStorage.setItem(STATE_KEY, JSON.stringify(tramite));
  pintarCarpeta(true);
}
const hayConsentimiento = () => localStorage.getItem(CONSENT_KEY) === "accepted";

/* ---------- Bilardo ---------- */
const ESTADOS = new Set(["saludando", "pensando", "escuchando", "cuidadoso", "contento"]);
function bilardo(estado, texto) {
  const e = ESTADOS.has(estado) ? estado : "saludando";
  el.avatar.src = `assets/bilardo/avatar-${e}.svg`;
  el.avatar.alt = `Bilardo ${e}`;
  if (texto) el.estado.textContent = texto;
}

function icono(id) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "icono");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", `#${id}`);
  svg.appendChild(use);
  return svg;
}
function nodo(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto != null) n.textContent = texto;
  return n;
}

/* ---------- Mensajes ---------- */
// Deja el último mensaje a la vista, justo arriba del cuadro de escribir (que es fijo).
function bajarAlFinal() {
  const ultimo = el.mensajes.lastElementChild;
  if (!ultimo) return;
  requestAnimationFrame(() => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const caja = ultimo.getBoundingClientRect();
    const compositor = document.querySelector(".compositor");
    let delta = 0;
    if (getComputedStyle(compositor).position === "sticky") {
      const espacio = compositor.getBoundingClientRect().top - 16;
      if (caja.height > espacio - 80) delta = caja.top - 80; // mensaje largo: mostrar su comienzo
      else if (caja.bottom > espacio) delta = caja.bottom - espacio;
    } else {
      // Cuadro de escribir al final: mostrarlo, sin perder el comienzo del último mensaje.
      const hastaCompositor = compositor.getBoundingClientRect().bottom + 16 - window.innerHeight;
      delta = Math.min(hastaCompositor, caja.top - 24);
    }
    if (delta > 0) window.scrollBy({ top: delta, behavior: reducido ? "auto" : "smooth" });
  });
}

function mensajePersona(texto, origen) {
  const msg = nodo("div", "msg msg--persona");
  msg.appendChild(nodo("div", "msg__burbuja", texto));
  if (origen === "audio" || origen === "foto") {
    const o = nodo("p", "msg__origen");
    o.append(icono(origen === "foto" ? "i-camara" : "i-micro"),
      nodo("span", null, origen === "foto" ? "Desde tu foto" : "Desde tu audio"));
    msg.appendChild(o);
  }
  el.mensajes.appendChild(msg);
  bajarAlFinal();
}

function mensajeBilardo(texto, opciones = {}) {
  const { estado = "saludando", fuentes, enlaces, chips, urgente, estafa, paquete, reintentar, leer = true, desplazar = true } = opciones;
  const msg = nodo("div", "msg msg--bilardo");
  if (urgente) msg.classList.add("msg--urgente");
  if (estafa) msg.classList.add("msg--estafa");
  if (paquete) msg.classList.add("msg--paquete");

  const img = document.createElement("img");
  img.src = `assets/bilardo/avatar-${urgente || estafa ? "cuidadoso" : estado}.svg`;
  img.alt = "";
  img.width = 48; img.height = 48;
  msg.appendChild(img);

  const cuerpo = nodo("div", "msg__cuerpo");
  const burbuja = nodo("div", "msg__burbuja");
  if (paquete) burbuja.appendChild(nodo("strong", "msg__etiqueta", "Te preparé un paquete del trámite"));
  burbuja.appendChild(document.createTextNode(texto));
  if (urgente) {
    const llamar = nodo("a", "boton boton--principal");
    llamar.href = "tel:107"; // [VERIFICAR] número por jurisdicción (ver docs/bilardo/tecnica.md §6)
    llamar.append(icono("i-telefono"), nodo("span", null, "Llamar al 107"));
    burbuja.appendChild(document.createElement("br"));
    burbuja.appendChild(llamar);
  }
  cuerpo.appendChild(burbuja);

  const herramientas = nodo("div", "msg__herramientas");
  if (leer && "speechSynthesis" in window) {
    const b = nodo("button", "boton boton--texto");
    b.type = "button";
    b.append(icono("i-parlante"), nodo("span", null, "Escuchar"));
    b.addEventListener("click", () => {
      window.speechSynthesis.cancel();
      const voz = new SpeechSynthesisUtterance(texto);
      voz.lang = "es-AR";
      voz.rate = 0.9;
      window.speechSynthesis.speak(voz);
    });
    herramientas.appendChild(b);
  }
  if (Array.isArray(fuentes) && fuentes.length) {
    const f = fuentes[0];
    const p = nodo("p", f.verificado ? "fuente" : "fuente fuente--sin-verificar");
    p.appendChild(icono(f.verificado ? "i-hoja" : "i-alerta"));
    p.appendChild(nodo("span", null, f.verificado
      ? `Fuente: ${f.titulo}. Revisado el ${f.fecha_verificacion}.`
      : "Información sin verificar: confirmala con tu obra social."));
    herramientas.appendChild(p);
  }
  if (Array.isArray(enlaces) && enlaces.length) {
    const links = nodo("div", "enlaces-oficiales");
    links.appendChild(nodo("p", "enlaces-oficiales__titulo", "Podés hacerlo desde el canal oficial:"));
    enlaces.forEach((enlace) => {
      const a = nodo("a", "boton boton--secundario", enlace.title);
      a.href = enlace.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.append(icono("i-hoja"));
      links.appendChild(a);
    });
    herramientas.appendChild(links);
  }
  if (herramientas.childElementCount) cuerpo.appendChild(herramientas);

  if (reintentar) {
    const r = nodo("button", "boton boton--secundario", "Probar de nuevo");
    r.type = "button";
    r.classList.add("msg__reintentar");
    r.addEventListener("click", () => { msg.remove(); enviar(reintentar, { repetir: true }); });
    cuerpo.appendChild(r);
  }

  if (Array.isArray(chips) && chips.length) cuerpo.appendChild(respuestasRapidas(chips));

  msg.appendChild(cuerpo);
  el.mensajes.appendChild(msg);
  if (desplazar) bajarAlFinal();
  return msg;
}

function respuestasRapidas(chips) {
  // Solo las respuestas de la última pregunta quedan activas.
  el.mensajes.querySelectorAll(".respuestas").forEach((r) => r.remove());
  const caja = nodo("div", "respuestas");
  caja.appendChild(nodo("p", "respuestas__titulo", "Podés tocar una respuesta:"));
  const lista = nodo("div", "respuestas__lista");
  chips.slice(0, 4).forEach((chip) => {
    const b = nodo("button", "boton boton--secundario", chip);
    b.type = "button";
    b.addEventListener("click", () => enviar(chip));
    lista.appendChild(b);
  });
  caja.appendChild(lista);
  return caja;
}

function mensajePensando() {
  const msg = nodo("div", "msg msg--bilardo msg--pensando");
  const img = document.createElement("img");
  img.src = "assets/bilardo/avatar-pensando.svg";
  img.alt = "";
  msg.appendChild(img);
  const cuerpo = nodo("div", "msg__cuerpo");
  cuerpo.appendChild(nodo("div", "msg__burbuja", "Estoy pensando tu respuesta…"));
  msg.appendChild(cuerpo);
  el.mensajes.appendChild(msg);
  bajarAlFinal();
  return msg;
}

const CHIPS_INICIO = ["Me negaron un estudio", "Necesito un remedio", "Quiero sacar un turno", "¿Esto es una estafa?"];
let saludo = null;

function saludoInicial() {
  if (tramite?.intencion && INTENCIONES[tramite.intencion]) {
    const que = INTENCIONES[tramite.intencion].toLowerCase();
    saludo = mensajeBilardo(`Hola de nuevo. Seguimos con tu trámite: ${que}. En la carpeta tenés lo que ya me contaste. ¿Cómo venís?`, { estado: "saludando", desplazar: false });
  } else {
    // Las respuestas rápidas aparecen recién cuando se puede escribir (después del consentimiento).
    saludo = mensajeBilardo("Hola, soy Bilardo. Contame qué te pasa con tu obra social, con tus palabras. Podés escribirme o mandarme un audio.", {
      estado: "saludando",
      chips: hayConsentimiento() ? CHIPS_INICIO : [],
      desplazar: false,
    });
  }
}

/* ---------- Carpeta ---------- */
function pintarCarpeta(recien = false) {
  const t = tramite || {};
  const intencion = INTENCIONES[t.intencion] || null;
  const obra = t.obra_social_nombre || OBRAS[t.obra_social] || null;
  const datos = Object.entries(t.datos || {}).filter(([, v]) => v !== null && v !== "" && v !== undefined);
  const faltan = Array.isArray(t.faltantes) ? t.faltantes : [];

  document.querySelectorAll("[data-carpeta-resumen]").forEach((s) => {
    s.textContent = intencion ? intencion : "Vacía";
  });

  document.querySelectorAll("[data-carpeta]").forEach((destino) => {
    destino.replaceChildren(document.getElementById("tplCarpeta").content.cloneNode(true));
    const hojaTramite = destino.querySelector('[data-hoja="tramite"]');
    const hojaDetalle = destino.querySelector('[data-hoja="detalle"]');

    if (!intencion) {
      hojaTramite.appendChild(nodo("p", "carpeta__rotulo", "Trámite"));
      hojaTramite.appendChild(nodo("p", "carpeta__vacio", "Todavía está vacía. Contale a Bilardo qué te pasa y acá se va armando."));
      hojaDetalle.remove();
    } else {
      hojaTramite.appendChild(nodo("p", "carpeta__rotulo", "Trámite"));
      hojaTramite.appendChild(nodo("p", "carpeta__valor", intencion));
      hojaTramite.appendChild(nodo("p", "carpeta__rotulo", "Obra social"));
      hojaTramite.appendChild(nodo("p", obra ? "carpeta__valor" : "carpeta__vacio", obra || "Todavía no me dijiste"));
      if (t.resumen) hojaTramite.appendChild(nodo("p", "carpeta__resumen", t.resumen));

      if (datos.length) {
        hojaDetalle.appendChild(nodo("p", "carpeta__rotulo", "Lo que ya me contaste"));
        const ul = nodo("ul", "carpeta__lista carpeta__lista--sabe");
        datos.forEach(([k, v]) => {
          const li = document.createElement("li");
          const valor = v === true ? "sí" : v === false ? "no" : String(v);
          li.append(icono("i-check"), nodo("span", null, `${DATOS[k] || humanizar(k)}: ${valor}`));
          ul.appendChild(li);
        });
        hojaDetalle.appendChild(ul);
      }
      if (faltan.length) {
        if (datos.length) hojaDetalle.appendChild(document.createElement("br"));
        hojaDetalle.appendChild(nodo("p", "carpeta__rotulo", "Me falta saber"));
        const ul = nodo("ul", "carpeta__lista carpeta__lista--falta");
        faltan.forEach((k) => {
          const li = document.createElement("li");
          li.append(icono("i-pregunta"), nodo("span", null, FALTANTES[k] || humanizar(k)));
          ul.appendChild(li);
        });
        hojaDetalle.appendChild(ul);
      }
      if (!datos.length && !faltan.length) hojaDetalle.remove();
      else if (recien) hojaDetalle.classList.add("recien");
    }

    destino.querySelector('[data-accion="nuevo"]').addEventListener("click", empezarOtro);
    destino.querySelector('[data-accion="borrar"]').addEventListener("click", borrarTodo);
    if (!intencion) destino.querySelector('[data-accion="nuevo"]').hidden = true;
    if (!intencion && !hayConsentimiento()) destino.querySelector(".carpeta__acciones").hidden = true;
  });
}

/* ---------- Diálogo de confirmación ---------- */
function confirmar(titulo, texto, si) {
  return new Promise((resolver) => {
    $("dialogoTitulo").textContent = titulo;
    $("dialogoTexto").textContent = texto;
    $("dialogoSi").textContent = si;
    const alCerrar = () => {
      el.dialogo.removeEventListener("close", alCerrar);
      resolver(el.dialogo.returnValue === "si");
    };
    el.dialogo.addEventListener("close", alCerrar);
    el.dialogo.returnValue = "";
    el.dialogo.showModal();
  });
}

async function empezarOtro() {
  const ok = await confirmar("¿Empezamos otro trámite?", "Lo que anotamos en la carpeta de este trámite se borra.", "Sí, empezar otro");
  if (!ok) return;
  guardarEstado({});
  historial.length = 0;
  el.mensajes.replaceChildren();
  el.aviso.hidden = true;
  bilardo("saludando", "Listo para ayudarte");
  saludoInicial();
  el.input.focus();
}

async function borrarTodo() {
  const ok = await confirmar("¿Borrar todos tus datos?", "Se borra la conversación, la carpeta y tus preferencias de este teléfono o computadora. No se puede deshacer.", "Sí, borrar todo");
  if (!ok) return;
  [STATE_KEY, CONSENT_KEY, CONSULTA_KEY].forEach((k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
  borrarLetra();
  tramite = {};
  historial.length = 0;
  respuestasDeBilardo = 0;
  el.mensajes.replaceChildren();
  el.aviso.hidden = true;
  el.opinion.hidden = true;
  pintarCarpeta();
  bilardo("saludando", "Listo para ayudarte");
  saludoInicial();
  mostrarCompositor();
}

/* ---------- Compositor ---------- */
function mostrarCompositor(panel) {
  const ok = hayConsentimiento();
  el.consentimiento.hidden = ok;
  const paneles = { form: el.form, grabando: el.grabando, procesando: el.procesando, transcripcion: el.transcripcion };
  const activo = ok ? (panel || "form") : null;
  Object.entries(paneles).forEach(([nombre, p]) => { p.hidden = nombre !== activo; });
}

// Una sola acción principal: "Enviar" si hay texto, "Hablar" si está vacío.
function actualizarAccionPrincipal() {
  const hayTexto = el.input.value.trim().length > 0;
  el.enviar.classList.toggle("boton--principal", hayTexto);
  el.enviar.classList.toggle("boton--secundario", !hayTexto);
  el.grabar.classList.toggle("boton--audio", !hayTexto);
  el.grabar.classList.toggle("boton--secundario", hayTexto);
}

function autoAltura() {
  el.input.style.height = "auto";
  el.input.style.height = Math.min(el.input.scrollHeight + 4, 240) + "px";
}

/* ---------- Envío ---------- */
async function enviar(texto, { origen = "texto", repetir = false } = {}) {
  if (enviando) return;
  if (dictando) { // si toca Enviar mientras habla, se corta el dictado y se manda lo que hay
    dictando = false;
    dictado?.stop();
    el.grabar.setAttribute("aria-pressed", "false");
    el.grabar.classList.remove("boton--grabando");
    $("grabarTexto").textContent = "Hablar";
    el.estadoVoz.textContent = "";
  }
  if (!hayConsentimiento()) { mostrarCompositor(); el.aceptar.focus(); return; }
  const mensaje = (texto ?? el.input.value).trim();
  if (!mensaje) { el.input.focus(); return; }

  enviando = true;
  ultimoMensaje = mensaje;
  if (!repetir) {
    mensajePersona(mensaje, origen);
    historial.push({ role: "user", text: mensaje });
  }
  el.mensajes.querySelectorAll(".respuestas").forEach((r) => r.remove());
  el.input.value = "";
  autoAltura();
  actualizarAccionPrincipal();
  el.enviar.disabled = true;
  bilardo("pensando", "Pensando…");
  const pensando = mensajePensando();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: mensaje, history: historial.slice(-6), estado_tramite: tramite }),
    });
    let data = {};
    try { data = await res.json(); } catch { /* respuesta sin JSON */ }
    pensando.remove();

    if (!res.ok) {
      const ocupado = res.status === 429;
      mensajeBilardo(ocupado
        ? (data.detail || "Estoy atendiendo muchas consultas juntas. Probá de nuevo en un minuto.")
        : "No pude responderte recién. No es nada que hayas hecho vos. Probá de nuevo en un momento.",
      { estado: "cuidadoso", reintentar: mensaje, leer: false });
      bilardo("cuidadoso", "No pude responder");
      return;
    }

    const urgente = data.intencion === "emergencia_medica";
    const estafa = data.intencion === "posible_estafa";
    // Urgencias y estafas las contestan reglas fijas a propósito: no es "pocas fuerzas".
    const limitado = data.mode === "limitado" && !urgente && !estafa;
    mensajeBilardo(data.reply || "", {
      estado: limitado ? "cuidadoso" : "saludando",
      fuentes: data.fuentes,
      enlaces: data.enlaces,
      chips: urgente ? [] : data.chips,
      urgente,
      estafa,
      paquete: data.action === "luxor_packet",
    });
    historial.push({ role: "assistant", text: data.reply || "" });
    if (data.estado_tramite) guardarEstado(data.estado_tramite);

    el.aviso.hidden = !limitado;
    if (urgente) bilardo("cuidadoso", "Esto puede ser urgente");
    else if (estafa) bilardo("cuidadoso", "Ojo con esto");
    else if (limitado) bilardo("cuidadoso", "Con pocas fuerzas hoy");
    else bilardo("contento", "Te escucho");

    respuestasDeBilardo += 1;
    if (respuestasDeBilardo >= 2 && !localStorage.getItem("bilardo360_opinion_dada")) el.opinion.hidden = false;
  } catch {
    pensando.remove();
    mensajeBilardo("No me pude conectar. Puede que se haya cortado internet. No perdiste nada: tu carpeta sigue guardada.", {
      estado: "cuidadoso", reintentar: mensaje, leer: false,
    });
    bilardo("cuidadoso", "Sin conexión");
  } finally {
    enviando = false;
    el.enviar.disabled = false;
    if (!el.form.hidden) el.input.focus({ preventScroll: true });
  }
}

/* ---------- Audio ---------- */
const Dictado = window.SpeechRecognition || window.webkitSpeechRecognition;
const transcripcionActiva = () => asr.asr_mode === "browser" && Boolean(asr.asr_browser_model);
let grabador = null;
let trozos = [];
let reloj = null;
let segundos = 0;
let dictado = null;
let cancelado = false;
let worker = null;

async function cargarConfig() {
  try {
    const r = await fetch("/api/config");
    if (r.ok) asr = await r.json();
  } catch { /* sin config: solo texto o dictado */ }
  el.subir.hidden = !transcripcionActiva();
  el.foto.hidden = !asr.vision;
  el.grabar.hidden = !transcripcionActiva() && !Dictado;
}

function arrancarReloj() {
  segundos = 0;
  el.tiempo.textContent = "0:00";
  clearInterval(reloj);
  reloj = setInterval(() => {
    segundos += 1;
    el.tiempo.textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
    if (segundos >= MAX_SEGUNDOS) terminarGrabacion();
  }, 1000);
}

/* Dictado en vivo: tocás "Hablar" y el texto aparece en la caja mientras hablás.
   Después lo podés corregir y tocar "Enviar". */
let dictando = false;
function terminarDictado() {
  dictando = false;
  el.grabar.setAttribute("aria-pressed", "false");
  el.grabar.classList.remove("boton--grabando");
  $("grabarTexto").textContent = "Hablar";
  el.estadoVoz.textContent = el.input.value.trim()
    ? "Listo. Revisá el texto y tocá Enviar."
    : "No te escuché. Probá de nuevo más cerca del micrófono, o escribime.";
  bilardo("saludando", "Te escucho");
  autoAltura();
  actualizarAccionPrincipal();
  el.input.focus({ preventScroll: true });
}

function dictarEnVivo() {
  if (dictando) { dictado?.stop(); return; }
  dictado = new Dictado();
  dictado.lang = "es-AR";
  dictado.interimResults = true;
  dictado.continuous = true;
  const previo = el.input.value.trim();
  let final = "";
  dictado.onresult = (e) => {
    let parcial = "";
    for (let i = e.resultIndex; i < e.results.length; i += 1) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
      else parcial += e.results[i][0].transcript;
    }
    el.input.value = [previo, (final + parcial).trim()].filter(Boolean).join(" ");
    autoAltura();
  };
  dictado.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") errorMicrofono();
  };
  dictado.onend = () => { dictado = null; if (dictando) terminarDictado(); };
  try { dictado.start(); } catch { errorMicrofono(); return; }
  dictando = true;
  el.grabar.setAttribute("aria-pressed", "true");
  el.grabar.classList.add("boton--grabando");
  $("grabarTexto").textContent = "Listo, terminé";
  el.estadoVoz.textContent = "Te escucho. Hablá y vas a ver el texto en la caja.";
  bilardo("escuchando", "Te estoy escuchando");
}

async function empezarGrabacion() {
  cancelado = false;
  if (Dictado) { dictarEnVivo(); return; }
  if (transcripcionActiva() && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
    try {
      el.estadoVoz.textContent = "El navegador te va a pedir permiso para usar el micrófono. Tocá Permitir.";
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      trozos = [];
      grabador = new MediaRecorder(stream);
      grabador.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
      grabador.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(reloj);
        if (cancelado) { mostrarCompositor(); bilardo("saludando", "Te escucho"); return; }
        transcribir(new Blob(trozos, { type: grabador.mimeType }));
      };
      grabador.start();
    } catch {
      errorMicrofono();
      return;
    }
  } else if (Dictado) {
    dictado = new Dictado();
    dictado.lang = "es-AR";
    dictado.interimResults = true;
    dictado.continuous = true;
    let final = "";
    dictado.onresult = (e) => {
      let parcial = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
        else parcial += e.results[i][0].transcript;
      }
      el.transcripcionTexto.value = (final + parcial).trim();
    };
    dictado.onerror = (e) => { if (e.error === "not-allowed") errorMicrofono(); };
    dictado.onend = () => {
      clearInterval(reloj);
      if (cancelado) { mostrarCompositor(); return; }
      if (el.transcripcionTexto.value.trim()) mostrarTranscripcion();
      else audioNoEntendido();
    };
    el.transcripcionTexto.value = "";
    try { dictado.start(); } catch { errorMicrofono(); return; }
  } else {
    return;
  }
  mostrarCompositor("grabando");
  bilardo("escuchando", "Te estoy escuchando");
  el.estadoVoz.textContent = "";
  arrancarReloj();
  el.terminar.focus();
}

function terminarGrabacion() {
  clearInterval(reloj);
  if (grabador?.state === "recording") grabador.stop();
  if (dictado) { dictado.stop(); dictado = null; }
}

function cancelarGrabacion() {
  cancelado = true;
  terminarGrabacion();
  mostrarCompositor();
  bilardo("saludando", "Te escucho");
  el.grabar.focus();
}

function errorMicrofono() {
  if (dictando) { dictando = false; el.grabar.setAttribute("aria-pressed", "false"); el.grabar.classList.remove("boton--grabando"); $("grabarTexto").textContent = "Hablar"; }
  mostrarCompositor();
  bilardo("cuidadoso", "No puedo usar el micrófono");
  el.estadoVoz.textContent = "No puedo usar el micrófono. Podés darle permiso en la configuración del navegador, o escribirme lo que necesitás.";
}

function audioNoEntendido(texto) {
  mostrarCompositor();
  bilardo("cuidadoso", "No pude entender el audio");
  el.estadoVoz.textContent = texto || "No pude entender bien el audio. Puede haber mucho ruido. Probá grabarlo de nuevo o escribime.";
}

function mostrarTranscripcion(origen = "audio", tipoTexto = "tu papel") {
  revisando = origen;
  const foto = origen === "foto";
  el.transTitulo.textContent = foto ? `Esto es lo que leí en ${tipoTexto}` : "Esto es lo que entendí";
  el.transAyuda.textContent = foto
    ? "Leelo. Si algo está mal, corregilo acá mismo. La foto no se guarda."
    : "Leelo. Si algo está mal, corregilo acá mismo. El audio no se guarda.";
  el.transEtiqueta.textContent = foto ? "Texto de tu foto" : "Texto de tu audio";
  el.descartar.textContent = foto ? "Sacar otra foto" : "Grabar de nuevo";
  mostrarCompositor("transcripcion");
  bilardo(foto ? "pensando" : "escuchando", foto ? "Revisemos lo que leí" : "Revisemos lo que entendí");
  el.transcripcionTexto.focus();
}

function obtenerWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./asr.worker.js", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }) => {
    if (data.type === "progress") {
      const p = Math.max(0, Math.min(100, Math.round(data.progress || 0)));
      el.procesandoBarra.value = p;
      el.procesandoTexto.textContent = p < 100 ? "Preparando el oído de Bilardo. La primera vez tarda un poco más." : "Ya casi.";
    } else if (data.type === "result") {
      if (!data.text) { audioNoEntendido(); return; }
      el.transcripcionTexto.value = data.text;
      mostrarTranscripcion();
    } else if (data.type === "error") {
      audioNoEntendido("No pude escuchar ese audio. Probá grabarlo acá o escribime.");
    }
  };
  return worker;
}

async function decodificar(blob) {
  if (blob.size > MAX_BYTES) throw new Error("largo");
  const ctx = new AudioContext();
  try {
    const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
    if (buffer.duration > MAX_SEGUNDOS) throw new Error("largo");
    const offline = new OfflineAudioContext(1, Math.ceil(buffer.duration * 16000), 16000);
    const fuente = offline.createBufferSource();
    fuente.buffer = buffer;
    fuente.connect(offline.destination);
    fuente.start();
    return (await offline.startRendering()).getChannelData(0);
  } finally {
    ctx.close();
  }
}

function mostrarProcesando(foto) {
  el.procesandoTitulo.textContent = foto ? "Estoy leyendo tu papel…" : "Estoy escuchando tu audio…";
  el.procesandoAvatar.src = `assets/bilardo/avatar-${foto ? "pensando" : "escuchando"}.svg`;
  el.procesandoTexto.textContent = foto ? "Tardo unos segundos." : "La primera vez tarda un poco más.";
  mostrarCompositor("procesando");
}

/* ---------- Foto del papel ---------- */
// Se achica en el navegador: pesa menos y, al redibujarla, se pierden los
// datos ocultos de la foto (como la ubicación). No se guarda en ningún lado.
async function achicarFoto(archivo) {
  if (!archivo.type.startsWith("image/") || archivo.size > MAX_BYTES) throw new Error("tipo");
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, FOTO_LADO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close?.();
  return lienzo.toDataURL("image/jpeg", 0.85);
}

function fotoNoLeida(texto) {
  mostrarCompositor();
  bilardo("cuidadoso", "No pude leer la foto");
  el.estadoVoz.textContent = texto;
}

async function leerFoto(archivo) {
  mostrarProcesando(true);
  bilardo("pensando", "Leyendo tu papel");
  el.procesandoBarra.removeAttribute("value");
  el.estadoVoz.textContent = "";
  let imagen;
  try {
    imagen = await achicarFoto(archivo);
  } catch {
    fotoNoLeida("No pude abrir esa foto. Probá sacarla de nuevo con la cámara.");
    return;
  }
  try {
    const r = await fetch("/api/documento", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imagen }),
    });
    let data = {};
    try { data = await r.json(); } catch { /* respuesta sin JSON */ }
    if (!r.ok) {
      fotoNoLeida(typeof data.detail === "string" ? data.detail
        : "No pude leer la foto recién. Probá de nuevo o contame qué dice el papel.");
      return;
    }
    if (!data.legible || !data.mensaje) {
      fotoNoLeida("No pude leer bien la foto. Probá con más luz, el papel derecho y sin sombras. O contame con tus palabras qué dice.");
      return;
    }
    el.transcripcionTexto.value = data.mensaje;
    mostrarTranscripcion("foto", data.tipo_texto);
  } catch {
    fotoNoLeida("No me pude conectar. Probá de nuevo en un momento. No perdiste nada.");
  }
}

async function transcribir(blob) {
  mostrarProcesando(false);
  bilardo("escuchando", "Escuchando tu audio");
  el.procesandoBarra.removeAttribute("value");
  try {
    const muestras = await decodificar(blob);
    obtenerWorker().postMessage({
      type: "transcribe",
      model: asr.asr_browser_model,
      revision: asr.asr_browser_revision,
      webgpu: Boolean(navigator.gpu),
      audio: muestras,
    }, [muestras.buffer]);
  } catch (e) {
    audioNoEntendido(e.message === "largo"
      ? "Este audio es muy largo. Mandame uno de menos de 5 minutos."
      : "Este tipo de archivo no lo puedo escuchar. Probá con un audio de WhatsApp o grabalo acá.");
  }
}

/* ---------- Opinión ---------- */
async function mandarOpinion(rating, area) {
  const resultado = $("opinionResultado");
  document.querySelectorAll("#opinion button").forEach((b) => { b.disabled = true; });
  try {
    const r = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, area }),
    });
    if (!r.ok) throw new Error();
    resultado.textContent = "Gracias. Nos ayuda a mejorar a Bilardo.";
  } catch {
    resultado.textContent = "No se pudo guardar, pero gracias igual.";
  }
  localStorage.setItem("bilardo360_opinion_dada", "1");
  $("opinionBotones").hidden = true;
  $("opinionMotivos").hidden = true;
}

/* ---------- Eventos ---------- */
el.form.addEventListener("submit", (e) => { e.preventDefault(); enviar(); });
el.input.addEventListener("input", () => { autoAltura(); actualizarAccionPrincipal(); });
el.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); enviar(); }
});
el.aceptar.addEventListener("click", () => {
  localStorage.setItem(CONSENT_KEY, "accepted");
  mostrarCompositor();
  pintarCarpeta();
  const pendiente = sessionStorage.getItem(CONSULTA_KEY);
  sessionStorage.removeItem(CONSULTA_KEY);
  if (pendiente) { enviar(pendiente); return; }
  if (!tramite?.intencion && saludo?.isConnected && !saludo.querySelector(".respuestas")) {
    saludo.querySelector(".msg__cuerpo").appendChild(respuestasRapidas(CHIPS_INICIO));
  }
  el.input.focus();
});
el.reintentar.addEventListener("click", () => { el.aviso.hidden = true; if (ultimoMensaje) enviar(ultimoMensaje, { repetir: true }); });
el.seguirLimitado.addEventListener("click", () => { el.aviso.hidden = true; el.input.focus(); });
el.grabar.addEventListener("click", empezarGrabacion);
el.terminar.addEventListener("click", terminarGrabacion);
el.cancelar.addEventListener("click", cancelarGrabacion);
el.subir.addEventListener("click", () => el.archivo.click());
el.foto.addEventListener("click", () => el.archivoFoto.click());
el.archivoFoto.addEventListener("change", () => {
  const [f] = el.archivoFoto.files;
  el.archivoFoto.value = "";
  if (f) leerFoto(f);
});
el.archivo.addEventListener("change", () => {
  const [f] = el.archivo.files;
  el.archivo.value = "";
  if (f) transcribir(f);
});
el.confirmar.addEventListener("click", () => {
  const texto = el.transcripcionTexto.value.trim();
  el.transcripcionTexto.value = "";
  mostrarCompositor();
  if (texto) enviar(texto, { origen: revisando });
});
el.descartar.addEventListener("click", () => {
  el.transcripcionTexto.value = "";
  mostrarCompositor();
  bilardo("saludando", "Te escucho");
  if (revisando === "foto") el.archivoFoto.click();
  else empezarGrabacion();
});
document.querySelectorAll("[data-opinion]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.opinion === "si") mandarOpinion(5, "otro");
  else { $("opinionBotones").hidden = true; $("opinionMotivos").hidden = false; }
}));
document.querySelectorAll("[data-area]").forEach((b) => b.addEventListener("click", () => mandarOpinion(2, b.dataset.area)));

/* ---------- Inicio ---------- */
iniciarBotonLetra();
pintarCarpeta();
mostrarCompositor();
actualizarAccionPrincipal();
saludoInicial();
cargarConfig();

const consultaInicial = sessionStorage.getItem(CONSULTA_KEY);
if (consultaInicial && hayConsentimiento()) {
  sessionStorage.removeItem(CONSULTA_KEY);
  enviar(consultaInicial);
} else if (!hayConsentimiento()) {
  el.aceptar.focus({ preventScroll: true });
}
