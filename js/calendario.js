import { auth, onAuthStateChanged, db, collection, addDoc, onSnapshot, doc, deleteDoc } from "./firebase-config.js";

const calendarioGrid = document.getElementById("calendarioGrid");
let usuarioAtual = null;

const dias = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];
const diasLabel = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const horas = [];
for (let h = 6; h <= 23; h++) {
  horas.push(h);
}

onAuthStateChanged(auth, (usuario) => {
  usuarioAtual = usuario;
  if (usuario) {
    montarGrade();
    escutarRotina();
  }
});

function montarGrade() {
  let html = `<div class="celula cabecalho"></div>`;

  // Cabeçalho com os dias
  diasLabel.forEach(label => {
    html += `<div class="celula cabecalho">${label}</div>`;
  });

  // Linhas de horário
  horas.forEach(hora => {
    html += `<div class="celula hora-label">${hora}:00</div>`;
    dias.forEach(dia => {
      html += `<div class="celula slot" data-dia="${dia}" data-hora="${hora}"></div>`;
    });
  });

  calendarioGrid.innerHTML = html;
  calendarioGrid.style.gridTemplateColumns = `60px repeat(7, 1fr)`;
}

function escutarRotina() {
  const refRotina = collection(db, "usuarios", usuarioAtual.uid, "rotina");

  onSnapshot(refRotina, (snapshot) => {
    // Limpa eventos antigos das células
    document.querySelectorAll(".slot").forEach(slot => slot.innerHTML = "");

    snapshot.forEach((docSnap) => {
      const evento = docSnap.data();
      const horaInicio = parseInt(evento.horaInicio.split(":")[0]);

      const slot = document.querySelector(`.slot[data-dia="${evento.dia}"][data-hora="${horaInicio}"]`);
      if (slot) {
        slot.innerHTML = `<div class="evento" data-id="${docSnap.id}" style="background-color: ${evento.cor}">${evento.titulo}</div>`;
      }
    });
  });
}

// Clicar num slot vazio abre um prompt simples pra criar evento
calendarioGrid.addEventListener("click", async function(evento) {
  const slot = evento.target.closest(".slot");
  if (!slot) return;

  // Se já tem um evento nesse slot, pergunta se quer excluir
  const eventoExistente = slot.querySelector(".evento");
  if (eventoExistente) {
    const confirmar = confirm("Excluir esse compromisso?");
    if (confirmar) {
      const refEvento = doc(db, "usuarios", usuarioAtual.uid, "rotina", eventoExistente.dataset.id);
      await deleteDoc(refEvento);
    }
    return;
  }

  // Slot vazio: cria novo evento
  const titulo = prompt("Nome do compromisso:");
  if (!titulo) return;

  const dia = slot.dataset.dia;
  const hora = slot.dataset.hora;

  const refRotina = collection(db, "usuarios", usuarioAtual.uid, "rotina");
  await addDoc(refRotina, {
    dia: dia,
    horaInicio: hora + ":00",
    horaFim: (parseInt(hora) + 1) + ":00",
    titulo: titulo,
    cor: "#A9C7E8"
  });
});