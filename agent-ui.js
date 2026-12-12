"use strict";

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const status = document.getElementById("connectionStatus");
const voiceButton = document.getElementById("voiceButton");
const voiceStatus = document.getElementById("voiceStatus");
const recordButton = document.getElementById("recordButton");
const uploadButton = document.getElementById("uploadButton");
const audioInput = document.getElementById("audioInput");
const transcriptCard = document.getElementById("transcriptCard");
const transcriptText = document.getElementById("transcriptText");
const confirmTranscript = document.getElementById("confirmTranscript");
const discardTranscript = document.getElementById("discardTranscript");
const modeNotice = document.getElementById("modeNotice");
const retryButton = document.getElementById("retryButton");
const limitedContinue = document.getElementById("limitedContinue");
const bilardoAvatar = document.getElementById("bilardoAvatar");
const consentNotice = document.getElementById("consentNotice");
const acceptConsent = document.getElementById("acceptConsent");
const clearDataButton = document.getElementById("clearDataButton");
const fontButton = document.getElementById("fontButton");
const history = [];
const STATE_KEY = "bilardo360_tramite_v1";
const CONSENT_KEY = "bilardo360_consent_v1";
const FONT_KEY = "bilardo360_font_scale";
let tramiteState = loadState();
let lastMessage = "";
let asrConfig = { asr_mode: "off", asr_browser_model: null };
let mediaRecorder = null;
let recordingChunks = [];
let asrWorker = null;

function hasConsent() {
  return localStorage.getItem(CONSENT_KEY) === "accepted";
}

function updateConsentState() {
  consentNotice.hidden = hasConsent();
  input.disabled = !hasConsent();
  sendButton.disabled = !hasConsent();
  voiceButton.disabled = !hasConsent();
  recordButton.disabled = !hasConsent();
  uploadButton.disabled = !hasConsent();
}

function applyFontScale() {
  const level = Number(localStorage.getItem(FONT_KEY) || "0");
  document.documentElement.dataset.fontScale = String(level);
  fontButton.textContent = level === 0 ? "A+ Letra más grande" : "A Letra normal";
}

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveState(state) {
  tramiteState = state || {};
  localStorage.setItem(STATE_KEY, JSON.stringify(tramiteState));
}

function setBilardoState(state, label) {
  const allowed = new Set(["saludando", "pensando", "escuchando", "cuidadoso", "contento"]);
  const selected = allowed.has(state) ? state : "saludando";
  bilardoAvatar.src = "assets/bilardo/avatar-" + selected + ".svg";
  bilardoAvatar.alt = "Bilardo " + selected;
  if (label) status.textContent = label;
}

function addMessage(role, text, packetMeta, sources) {
  const article = document.createElement("article");
  article.className = "message " + (role === "user" ? "user" : "assistant");
  if (packetMeta) {
    article.classList.add("packet");
    const label = document.createElement("div");
    label.className = "packet-label";
    label.textContent = "Paquete preparado en computadora Linux aislada";
    article.appendChild(label);
  }
  const p = document.createElement("p");
  p.textContent = text;
  article.appendChild(p);
  if (role === "assistant" && "speechSynthesis" in window) {
    const readButton = document.createElement("button");
    readButton.type = "button";
    readButton.className = "secondary read-button";
    readButton.textContent = "🔊 Leer en voz alta";
    readButton.addEventListener("click", () => {
      window.speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "es-AR";
      speech.rate = 0.9;
      window.speechSynthesis.speak(speech);
    });
    article.appendChild(readButton);
  }
  if (sources?.length) {
    const sourceNote = document.createElement("p");
    sourceNote.className = "source-note";
    const source = sources[0];
    sourceNote.textContent = source.verificado
      ? "Fuente: " + source.titulo + " — verificada el " + source.fecha_verificacion
      : "Información sin verificar: confirmala con tu obra social.";
    article.appendChild(sourceNote);
  }
  if (packetMeta?.sandbox_session_id) {
    const meta = document.createElement("p");
    meta.className = "packet-label";
    meta.textContent = "Sesión: " + packetMeta.sandbox_session_id;
    article.appendChild(meta);
  }
  messages.appendChild(article);
  messages.scrollTop = messages.scrollHeight;
}

function renderChips(chips) {
  const container = document.querySelector(".chips");
  if (!chips?.length) return;
  container.innerHTML = "";
  chips.forEach((chip) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = chip;
    button.addEventListener("click", () => send(chip));
    container.appendChild(button);
  });
}

async function send(text) {
  if (!hasConsent()) {
    consentNotice.hidden = false;
    consentNotice.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const message = (text || input.value).trim();
  if (!message) return;
  lastMessage = message;
  addMessage("user", message);
  history.push({ role: "user", text: message });
  input.value = "";
  sendButton.disabled = true;
  setBilardoState("pensando", "Bilardo está pensando…");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: history.slice(-6),
        estado_tramite: tramiteState,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "No se pudo responder.");
    addMessage(
      "assistant",
      data.reply,
      data.action === "luxor_packet" ? data : null,
      data.fuentes,
    );
    history.push({ role: "assistant", text: data.reply });
    saveState(data.estado_tramite);
    renderChips(data.chips);
    if (data.mode === "limitado") {
      modeNotice.hidden = false;
      setBilardoState("cuidadoso", "Información general");
    } else {
      modeNotice.hidden = true;
      setBilardoState("contento", "Listo para ayudarte");
    }
  } catch (error) {
    addMessage("assistant", "No pude conectarme en este momento. Podés intentar de nuevo o seguir el paso a paso general. No se envió ningún trámite.");
    setBilardoState("cuidadoso", "Conexión a revisar");
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => { event.preventDefault(); send(); });
document.querySelectorAll("[data-message]").forEach((button) => {
  button.addEventListener("click", () => send(button.dataset.message));
});
limitedContinue.addEventListener("click", () => {
  modeNotice.hidden = true;
  input.focus();
});
retryButton.addEventListener("click", () => {
  modeNotice.hidden = true;
  if (lastMessage) send(lastMessage);
});

// Browser speech recognition is a privacy-preserving MVP: no audio file is
// sent through our backend. Unsupported browsers keep the written flow.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  voiceButton.hidden = true;
  voiceStatus.textContent = "Podés escribir tu consulta. Tu navegador no ofrece dictado por voz.";
} else {
  voiceButton.addEventListener("click", () => {
    const recognition = new SpeechRecognition();
    recognition.lang = "es-AR";
    recognition.interimResults = true;
    recognition.continuous = false;
    let finalText = "";
    voiceButton.disabled = true;
    setBilardoState("escuchando", "Te escucho");
    voiceStatus.textContent = "Te escucho… hablá con tranquilidad.";
    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript + " ";
        else interim += event.results[i][0].transcript;
      }
      input.value = (finalText + interim).trim();
    };
    recognition.onerror = () => {
      voiceStatus.textContent = "No pude escuchar bien. Probá de nuevo o escribí tu consulta.";
      setBilardoState("cuidadoso", "No pude escucharte bien");
      voiceButton.disabled = false;
    };
    recognition.onend = () => {
      if (finalText.trim()) {
        voiceStatus.textContent = "Listo. Revisá el texto y tocá Enviar.";
        setBilardoState("saludando", "Listo para ayudarte");
      }
      voiceButton.disabled = false;
    };
    recognition.start();
  });
}

async function loadAsrConfig() {
  try {
    const response = await fetch("/api/config");
    if (!response.ok) throw new Error("config");
    asrConfig = await response.json();
  } catch {
    asrConfig = { asr_mode: "off", asr_browser_model: null };
  }
  const enabled = asrConfig.asr_mode === "browser" && Boolean(asrConfig.asr_browser_model);
  recordButton.hidden = !enabled;
  uploadButton.hidden = !enabled;
  if (!enabled) {
    voiceStatus.textContent = "Podés usar el dictado o escribir. La transcripción de archivos todavía no está habilitada.";
  }
}

function worker() {
  if (!asrWorker) {
    asrWorker = new Worker(new URL("./asr.worker.js", import.meta.url), { type: "module" });
    asrWorker.onmessage = ({ data }) => {
      if (data.type === "progress") {
        voiceStatus.textContent = "Bilardo está escuchando tu audio…";
      } else if (data.type === "result") {
        if (!data.text) {
          setBilardoState("cuidadoso", "No pude entender el audio");
          voiceStatus.textContent = "No pude entender bien el audio. Probá de nuevo o escribí.";
          return;
        }
        transcriptText.value = data.text;
        transcriptCard.hidden = false;
        setBilardoState("escuchando", "Revisemos lo que entendí");
        transcriptText.focus();
      } else if (data.type === "error") {
        setBilardoState("cuidadoso", "No pude transcribir el audio");
        voiceStatus.textContent = "No pude entender el audio. Podés escribir tu consulta.";
      }
    };
  }
  return asrWorker;
}

async function decodeAudio(blob) {
  if (blob.size > 25 * 1024 * 1024) {
    throw new Error("Este audio es muy largo. Mandá uno de menos de 5 minutos.");
  }
  const inputContext = new AudioContext();
  const buffer = await inputContext.decodeAudioData(await blob.arrayBuffer());
  if (buffer.duration > 300) {
    throw new Error("Este audio es muy largo. Mandá uno de menos de 5 minutos.");
  }
  const offline = new OfflineAudioContext(1, Math.ceil(buffer.duration * 16000), 16000);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  await inputContext.close();
  return rendered.getChannelData(0);
}

async function transcribe(blob) {
  try {
    if (!asrConfig.asr_browser_model) throw new Error("La transcripción no está habilitada.");
    setBilardoState("escuchando", "Bilardo está escuchando tu audio…");
    voiceStatus.textContent = "Bilardo está escuchando tu audio…";
    const samples = await decodeAudio(blob);
    worker().postMessage({
      type: "transcribe",
      model: asrConfig.asr_browser_model,
      revision: asrConfig.asr_browser_revision,
      webgpu: Boolean(navigator.gpu),
      audio: samples,
    }, [samples.buffer]);
  } catch (error) {
    setBilardoState("cuidadoso", "No pude usar ese audio");
    voiceStatus.textContent = error.message || "No pude entender el audio. Probá escribir.";
  }
}

uploadButton.addEventListener("click", () => audioInput.click());
audioInput.addEventListener("change", () => {
  const [file] = audioInput.files;
  if (file) transcribe(file);
  audioInput.value = "";
});

recordButton.addEventListener("click", async () => {
  if (mediaRecorder?.state === "recording") {
    mediaRecorder.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordingChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (event) => recordingChunks.push(event.data);
    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      recordButton.textContent = "🎙️ Grabar audio";
      transcribe(new Blob(recordingChunks, { type: mediaRecorder.mimeType }));
    };
    mediaRecorder.start();
    recordButton.textContent = "■ Terminar de grabar";
    setBilardoState("escuchando", "Te estoy escuchando");
    voiceStatus.textContent = "Te estoy escuchando. Hablá tranquilo.";
  } catch {
    setBilardoState("cuidadoso", "No puedo usar el micrófono");
    voiceStatus.textContent = "No puedo usar el micrófono. Podés activarlo en el navegador o escribir.";
  }
});

confirmTranscript.addEventListener("click", () => {
  const text = transcriptText.value.trim();
  transcriptCard.hidden = true;
  if (text) send(text);
});
discardTranscript.addEventListener("click", () => {
  transcriptCard.hidden = true;
  transcriptText.value = "";
  recordButton.focus();
});

loadAsrConfig();

acceptConsent.addEventListener("click", () => {
  localStorage.setItem(CONSENT_KEY, "accepted");
  updateConsentState();
  input.focus();
});
clearDataButton.addEventListener("click", () => {
  const confirmed = window.confirm("¿Querés borrar los datos guardados en este navegador?");
  if (!confirmed) return;
  localStorage.removeItem(STATE_KEY);
  localStorage.removeItem(CONSENT_KEY);
  localStorage.removeItem(FONT_KEY);
  history.splice(0, history.length);
  tramiteState = {};
  messages.querySelectorAll(".message:not(:first-child)").forEach((message) => message.remove());
  applyFontScale();
  updateConsentState();
  setBilardoState("saludando", "Tu guía para los trámites");
  consentNotice.hidden = false;
});
fontButton.addEventListener("click", () => {
  const next = (Number(localStorage.getItem(FONT_KEY) || "0") + 1) % 3;
  localStorage.setItem(FONT_KEY, String(next));
  applyFontScale();
});
applyFontScale();
updateConsentState();

const feedbackArea = document.getElementById("feedbackArea");
const feedbackResult = document.getElementById("feedbackResult");
document.querySelectorAll("[data-rating]").forEach((button) => {
  button.addEventListener("click", async () => {
    const rating = Number(button.dataset.rating);
    document.querySelectorAll("[data-rating]").forEach((item) => { item.disabled = true; });
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, area: feedbackArea.value }),
      });
      if (!response.ok) throw new Error("feedback");
      feedbackResult.textContent = "Gracias. Tu respuesta nos ayuda a mejorarlo.";
    } catch {
      feedbackResult.textContent = "No pudimos guardar la respuesta. Gracias igual por probar.";
    }
  });
});
