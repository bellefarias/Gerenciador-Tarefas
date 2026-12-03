const navTarefas = document.getElementById("navTarefas");
const navCalendario = document.getElementById("navCalendario");
const navRelatorio = document.getElementById("navRelatorio");

const secaoTarefas = document.getElementById("secaoTarefas");
const secaoCalendario = document.getElementById("secaoCalendario");
const secaoRelatorio = document.getElementById("secaoRelatorio");

function mostrarSecao(secaoParaMostrar, botaoAtivo) {
  secaoTarefas.style.display = "none";
  secaoCalendario.style.display = "none";
  secaoRelatorio.style.display = "none";

  secaoParaMostrar.style.display = "block";

  document.querySelectorAll(".sidebar li").forEach(li => li.classList.remove("ativo"));
  botaoAtivo.classList.add("ativo");
}

navTarefas.onclick = () => mostrarSecao(secaoTarefas, navTarefas);
navCalendario.onclick = () => mostrarSecao(secaoCalendario, navCalendario);
navRelatorio.onclick = () => {
  mostrarSecao(secaoRelatorio, navRelatorio);
  if (window.gerarRelatorio) window.gerarRelatorio();
};