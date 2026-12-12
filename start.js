import { iniciarBotonLetra } from "./letra.js";

const STATE_KEY = "bilardo360_tramite_v1";
const CONSULTA_KEY = "bilardo360_consulta_inicial";

iniciarBotonLetra();

// Si ya hay un trámite empezado, el botón principal lo retoma.
try {
  const estado = JSON.parse(localStorage.getItem(STATE_KEY) || "{}");
  if (estado && Object.keys(estado).length) {
    const texto = document.querySelector("[data-empezar-texto]");
    if (texto) texto.textContent = "Seguir con mi trámite";
  }
} catch {
  /* estado roto: se ignora */
}

// Las frases de ejemplo abren el chat con esa consulta ya enviada.
// Viaja por sessionStorage y no por la URL, para que no quede en el historial.
document.querySelectorAll("[data-consulta]").forEach((boton) => {
  boton.addEventListener("click", () => {
    sessionStorage.setItem(CONSULTA_KEY, boton.dataset.consulta);
    window.location.href = "agent.html";
  });
});

// Si el servidor puede leer fotos, se avisa en la portada.
fetch("/api/config")
  .then((r) => (r.ok ? r.json() : {}))
  .then((config) => {
    const nota = document.getElementById("portadaNota");
    if (config.vision && nota) nota.textContent = "Podés escribirle, mandarle un audio o una foto del papel. Es gratis.";
  })
  .catch(() => { /* sin config: queda el texto de siempre */ });
