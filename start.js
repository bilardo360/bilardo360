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
