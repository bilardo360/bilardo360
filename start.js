const state = localStorage.getItem("bilardo360_tramite_v1");
const button = document.getElementById("startChat");
if (state && state !== "{}") {
  button.textContent = "💬 Seguir con mi trámite";
}
