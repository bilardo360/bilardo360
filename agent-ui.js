"use strict";

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const packetButton = document.getElementById("packetButton");
const status = document.getElementById("connectionStatus");
const voiceButton = document.getElementById("voiceButton");
const voiceStatus = document.getElementById("voiceStatus");
const modeNotice = document.getElementById("modeNotice");
const retryButton = document.getElementById("retryButton");
const limitedContinue = document.getElementById("limitedContinue");
const bilardoAvatar = document.getElementById("bilardoAvatar");
const history = [];
let lastMessage = "";

function setBilardoState(state, label) {
  const allowed = new Set(["saludando", "pensando", "escuchando", "cuidadoso", "contento"]);
  const selected = allowed.has(state) ? state : "saludando";
  bilardoAvatar.src = "public/assets/bilardo/avatar-" + selected + ".svg";
  bilardoAvatar.alt = "Bilardo " + selected;
  if (label) status.textContent = label;
}

function addMessage(role, text, packetMeta) {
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
  if (packetMeta?.sandbox_session_id) {
    const meta = document.createElement("p");
    meta.className = "packet-label";
    meta.textContent = "Sesión: " + packetMeta.sandbox_session_id;
    article.appendChild(meta);
  }
  messages.appendChild(article);
  messages.scrollTop = messages.scrollHeight;
}

async function send(text) {
  const message = (text || input.value).trim();
  if (!message) return;
  lastMessage = message;
  addMessage("user", message);
  history.push({ role: "user", text: message });
  input.value = "";
  sendButton.disabled = packetButton.disabled = true;
  setBilardoState("pensando", "Bilardo está pensando…");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(-10) }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "No se pudo responder.");
    addMessage("assistant", data.reply, data.action === "luxor_packet" ? data : null);
    history.push({ role: "assistant", text: data.reply });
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
    sendButton.disabled = packetButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => { event.preventDefault(); send(); });
packetButton.addEventListener("click", () => {
  const lastUser = [...history].reverse().find((turn) => turn.role === "user");
  send("Preparar paquete para: " + (lastUser?.text || "mi trámite de obra social"));
});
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
