import { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "./firebase-config.js";

const telaLogin = document.getElementById("telaLogin");
const appDiv = document.getElementById("app");
const loginErro = document.getElementById("loginErro");

// Login
document.getElementById("btnLogin").onclick = function() {
  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginSenha").value;

  signInWithEmailAndPassword(auth, email, senha)
    .catch((error) => {
      loginErro.innerText = "Erro: " + error.message;
    });
};

// Cadastro
document.getElementById("btnCadastro").onclick = function() {
  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginSenha").value;

  createUserWithEmailAndPassword(auth, email, senha)
    .catch((error) => {
      loginErro.innerText = "Erro: " + error.message;
    });
};

// Logout (o botão dentro do app)
document.getElementById("btnLogout").onclick = function() {
  signOut(auth);
};

// Observa o estado de login o tempo todo
const telaCarregando = document.getElementById("telaCarregando");

onAuthStateChanged(auth, (usuario) => {
  telaCarregando.style.display = "none"; // some com o "Carregando..." assim que o Firebase responde

  if (usuario) {
    telaLogin.style.display = "none";
    appDiv.style.display = "block";
  } else {
    telaLogin.style.display = "block";
    appDiv.style.display = "none";
  }
});