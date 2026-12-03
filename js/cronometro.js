import { db, doc, updateDoc, increment, collection, addDoc } from "./firebase-config.js";
// Guarda o estado de cada cronômetro rodando, por ID de tarefa
const cronometros = {};

export function formatarTempo(segundosTotais) {
  const h = Math.floor(segundosTotais / 3600);
  const m = Math.floor((segundosTotais % 3600) / 60);
  const s = Math.floor(segundosTotais % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function iniciarCronometro(idTarefa, usuarioUid, minutosPomodoro = null) {
  // Se já está rodando, não faz nada
  if (cronometros[idTarefa] && cronometros[idTarefa].rodando) return;

  const inicio = Date.now();
  const display = document.getElementById("tempoAtual-" + idTarefa);

  const intervalId = setInterval(() => {
    const segundosPassados = Math.floor((Date.now() - inicio) / 1000);
    display.innerText = formatarTempo(segundosPassados);

    // Se for modo pomodoro, verifica se o tempo acabou
    if (minutosPomodoro && segundosPassados >= minutosPomodoro * 60) {
      pausarCronometro(idTarefa, usuarioUid);
      alert("⏰ Tempo de foco acabou! Faça uma pausa de 5 minutos.");
    }
  }, 1000);

  cronometros[idTarefa] = {
    rodando: true,
    inicio: inicio,
    intervalId: intervalId
  };
}


function pausarCronometro(idTarefa, usuarioUid, tituloTarefa) {
  const estado = cronometros[idTarefa];
  if (!estado || !estado.rodando) return;

  clearInterval(estado.intervalId);
  const segundosPassados = Math.floor((Date.now() - estado.inicio) / 1000);

  if (segundosPassados > 0) {
    // Soma ao total da tarefa (como já fazíamos)
    const refTarefa = doc(db, "usuarios", usuarioUid, "tarefas", idTarefa);
    updateDoc(refTarefa, { tempoTotal: increment(segundosPassados) });

    // NOVO: registra essa sessão específica, com data, pro relatório semanal
    const refSessoes = collection(db, "usuarios", usuarioUid, "sessoes");
    addDoc(refSessoes, {
      tarefaId: idTarefa,
      tituloTarefa: tituloTarefa,
      segundos: segundosPassados,
      data: new Date()
    });
  }

  estado.rodando = false;

  const display = document.getElementById("tempoAtual-" + idTarefa);
  if (display) display.innerText = "00:00:00";
}

export function configurarCronometros(listaTarefas, usuarioAtual) {
  listaTarefas.addEventListener("click", function(evento) {
    const id = evento.target.dataset.id;

    if (evento.target.classList.contains("btnIniciar")) {
      const tituloTarefa = evento.target.closest(".tarefa-item").querySelector("strong").innerText;
      iniciarCronometro(id, usuarioAtual.uid);
      cronometros[id].tituloTarefa = tituloTarefa;
    }

    if (evento.target.classList.contains("btnPausar")) {
      const tituloTarefa = cronometros[id] ? cronometros[id].tituloTarefa : "Tarefa";
      pausarCronometro(id, usuarioAtual.uid, tituloTarefa);
    }

    if (evento.target.classList.contains("btnPomodoro")) {
      const tituloTarefa = evento.target.closest(".tarefa-item").querySelector("strong").innerText;
      iniciarCronometro(id, usuarioAtual.uid, 25);
      cronometros[id].tituloTarefa = tituloTarefa;
    }
  });
}