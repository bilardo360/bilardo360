// Tamaño de letra compartido entre páginas: 3 niveles (20, 24 y 28 px).
const FONT_KEY = "bilardo360_font_scale";
const ETIQUETAS = ["Agrandar letra", "Agrandar más", "Letra normal"];

function nivelActual() {
  const n = Number(localStorage.getItem(FONT_KEY) || "0");
  return Number.isInteger(n) && n >= 0 && n <= 2 ? n : 0;
}

export function aplicarLetra() {
  const nivel = nivelActual();
  document.documentElement.dataset.fontScale = String(nivel);
  document.querySelectorAll("[data-letra]").forEach((boton) => {
    const texto = boton.querySelector("[data-letra-texto]");
    if (texto) texto.textContent = ETIQUETAS[nivel];
    boton.setAttribute("aria-label", ETIQUETAS[nivel] + ". Tamaño actual: " + ["normal", "grande", "muy grande"][nivel]);
  });
}

export function iniciarBotonLetra() {
  document.querySelectorAll("[data-letra]").forEach((boton) => {
    boton.addEventListener("click", () => {
      localStorage.setItem(FONT_KEY, String((nivelActual() + 1) % 3));
      aplicarLetra();
    });
  });
  aplicarLetra();
}

export function borrarLetra() {
  localStorage.removeItem(FONT_KEY);
  aplicarLetra();
}
