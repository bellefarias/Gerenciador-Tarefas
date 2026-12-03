const btnTema = document.getElementById("btnTema");
const body = document.body;

// Verifica se já existe uma preferência salva
if (localStorage.getItem("tema") === "dark") {
  body.classList.add("dark");
  btnTema.innerText = "☀️";
}

btnTema.onclick = function() {
  body.classList.toggle("dark");

  if (body.classList.contains("dark")) {
    btnTema.innerText = "☀️";
    localStorage.setItem("tema", "dark");
  } else {
    btnTema.innerText = "🌙";
    localStorage.setItem("tema", "light");
  }
};