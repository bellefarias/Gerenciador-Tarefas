import { formatarTempo, configurarCronometros } from "./cronometro.js";
import { 
  auth, onAuthStateChanged, 
  db, collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, getDoc
} from "./firebase-config.js";

const listaTarefas = document.getElementById("listaTarefas");
let usuarioAtual = null;
const tarefasExpandidas = new Set();

onAuthStateChanged(auth, (usuario) => {
  configurarCronometros(listaTarefas, usuario);
  usuarioAtual = usuario;
  if (usuario) {
    escutarTarefas();
  }
});

document.getElementById("btnAddTarefa").onclick = async function() {
  const titulo = document.getElementById("inputTitulo").value;
  const descricao = document.getElementById("inputDescricao").value;

  if (!titulo) {
    alert("Digite um título para a tarefa!");
    return;
  }

  const refTarefas = collection(db, "usuarios", usuarioAtual.uid, "tarefas");

  await addDoc(refTarefas, {
    titulo: titulo,
    descricao: descricao,
    concluida: false,
    subtarefas: [],
    tempoTotal: 0,
    criadaEm: new Date()
  });

  document.getElementById("inputTitulo").value = "";
  document.getElementById("inputDescricao").value = "";
};

function escutarTarefas() {
  const refTarefas = collection(db, "usuarios", usuarioAtual.uid, "tarefas");

  onSnapshot(refTarefas, (snapshot) => {

    // BLOCO NOVO: contagem para o bento resumo
    let pendentes = 0;
    let concluidas = 0;

    snapshot.forEach((docSnap) => {
      const t = docSnap.data();
      if (t.concluida) {
        concluidas++;
      } else {
        pendentes++;
      }
    });

    document.getElementById("resumoPendentes").innerText = pendentes;
    document.getElementById("resumoConcluidas").innerText = concluidas;

    // BLOCO ORIGINAL: monta o HTML da lista de tarefas
    let html = "";
    snapshot.forEach((docSnap) => {
      const tarefa = docSnap.data();
      const id = docSnap.id;
      const riscado = tarefa.concluida ? "riscado" : "";
      const subtarefas = tarefa.subtarefas || [];

    let htmlSubtarefas = "";
    subtarefas.forEach((sub, index) => {
        const subRiscado = sub.feito ? "riscado" : "";
        htmlSubtarefas += `
        <li class="subtarefa-linha">
            <input type="checkbox" class="checkSubtarefa" data-tarefa-id="${id}" data-index="${index}" ${sub.feito ? "checked" : ""}>
            <span class="${subRiscado}">${sub.texto}</span>
            <button class="btnExcluirSubtarefa" data-tarefa-id="${id}" data-index="${index}">🗑️</button>
        </li>
  `;
});

      html += `
        <li class="tarefa-item">
            <div class="tarefa-linha">
              <input type="checkbox" class="checkConcluida" data-id="${id}" ${tarefa.concluida ? "checked" : ""}>
              <strong class="${riscado}">${tarefa.titulo}</strong>
              <button class="btnDetalhes" data-id="${id}">🔽 Detalhes</button>
              <button class="btnExcluir" data-id="${id}">🗑️</button>
            </div>
            <p class="${riscado}">${tarefa.descricao}</p>

            <div class="detalhes" id="detalhes-${id}" style="display: ${tarefasExpandidas.has(id) ? 'block' : 'none'};">
              <ul class="lista-subtarefas">
                ${htmlSubtarefas}
              </ul>
            <div class="nova-subtarefa">
              <input type="text" class="inputSubtarefa" data-id="${id}" placeholder="Nova subtarefa">
              <button class="btnAddSubtarefa" data-id="${id}">+</button>
            </div>

            <div class="cronometro-box">
              <p>Tempo total: <span class="tempoTotalLabel" data-id="${id}">${formatarTempo(tarefa.tempoTotal || 0)}</span></p>
              <p>Sessão atual: <span class="tempoAtual" id="tempoAtual-${id}">00:00:00</span></p>
              <button class="btnIniciar" data-id="${id}">▶️ Iniciar</button>
              <button class="btnPausar" data-id="${id}">⏸️ Pausar</button>
              <button class="btnPomodoro" data-id="${id}">🍅 Pomodoro (25 min)</button>
            </div>
          </div>
        </li>
      `;
    });
    listaTarefas.innerHTML = html;
  });
}

// Expandir/recolher detalhes
listaTarefas.addEventListener("click", async function(evento) {

  if (evento.target.classList.contains("btnDetalhes")) {
    const id = evento.target.dataset.id;
    const painel = document.getElementById("detalhes-" + id);

    if (tarefasExpandidas.has(id)) {
      tarefasExpandidas.delete(id);
      painel.style.display = "none";
    } else {
      tarefasExpandidas.add(id);
      painel.style.display = "block";
    }
  }

  if (evento.target.classList.contains("btnExcluir")) {
    const id = evento.target.dataset.id;
    const confirmar = confirm("Tem certeza que quer excluir essa tarefa?");
    if (confirmar) {
      const refTarefa = doc(db, "usuarios", usuarioAtual.uid, "tarefas", id);
      await deleteDoc(refTarefa);
    }
  }

  if (evento.target.classList.contains("btnAddSubtarefa")) {
    const id = evento.target.dataset.id;
    const input = document.querySelector(`.inputSubtarefa[data-id="${id}"]`);
    const texto = input.value;

    if (!texto) return;

    const refTarefa = doc(db, "usuarios", usuarioAtual.uid, "tarefas", id);
    const snap = await getDoc(refTarefa);
    const tarefaAtual = snap.data();
    const subtarefas = tarefaAtual.subtarefas || [];

    subtarefas.push({ texto: texto, feito: false });

    await updateDoc(refTarefa, { subtarefas: subtarefas });
  }

  if (evento.target.classList.contains("btnExcluirSubtarefa")) {
  const idTarefa = evento.target.dataset.tarefaId;
  const index = parseInt(evento.target.dataset.index);

  const refTarefa = doc(db, "usuarios", usuarioAtual.uid, "tarefas", idTarefa);
  const snap = await getDoc(refTarefa);
  const tarefaAtual = snap.data();
  const subtarefas = tarefaAtual.subtarefas || [];

  subtarefas.splice(index, 1); // remove 1 item a partir dessa posição

  await updateDoc(refTarefa, { subtarefas: subtarefas });
  }
  
});

listaTarefas.addEventListener("change", async function(evento) {

  if (evento.target.classList.contains("checkConcluida")) {
    const id = evento.target.dataset.id;
    const marcado = evento.target.checked;
    const refTarefa = doc(db, "usuarios", usuarioAtual.uid, "tarefas", id);
    await updateDoc(refTarefa, { concluida: marcado });
  }

  if (evento.target.classList.contains("checkSubtarefa")) {
    const idTarefa = evento.target.dataset.tarefaId;
    const index = parseInt(evento.target.dataset.index);
    const marcado = evento.target.checked;

    const refTarefa = doc(db, "usuarios", usuarioAtual.uid, "tarefas", idTarefa);
    const snap = await getDoc(refTarefa);
    const tarefaAtual = snap.data();
    const subtarefas = tarefaAtual.subtarefas || [];

    subtarefas[index].feito = marcado;

    await updateDoc(refTarefa, { subtarefas: subtarefas });
  }
});