import { auth, onAuthStateChanged, db, collection, onSnapshot } from "./firebase-config.js";
import { formatarTempo } from "./cronometro.js";

let usuarioAtual = null;
let todasSessoes = [];

onAuthStateChanged(auth, (usuario) => {
  usuarioAtual = usuario;
  if (usuario) {
    const refSessoes = collection(db, "usuarios", usuario.uid, "sessoes");
    onSnapshot(refSessoes, (snapshot) => {
      todasSessoes = snapshot.docs.map(d => d.data());
    });
  }
});

function inicioDaSemana() {
  const hoje = new Date();
  const diaSemana = hoje.getDay(); // 0 = domingo, 1 = segunda, ...
  const diff = diaSemana === 0 ? 6 : diaSemana - 1; // ajusta pra semana começar na segunda
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - diff);
  segunda.setHours(0, 0, 0, 0);
  return segunda;
}

function gerarRelatorio() {
  const inicio = inicioDaSemana();
  const fim = new Date(inicio);
  fim.setDate(inicio.getDate() + 7);

  document.getElementById("periodoRelatorio").innerText =
    `Semana de ${inicio.toLocaleDateString("pt-BR")} até ${new Date(fim - 1).toLocaleDateString("pt-BR")}`;

  // Filtra só as sessões dentro dessa semana
  const sessoesDaSemana = todasSessoes.filter(sessao => {
    const dataSessao = sessao.data.toDate ? sessao.data.toDate() : new Date(sessao.data);
    return dataSessao >= inicio && dataSessao < fim;
  });

  // Agrupa por tarefa, somando os segundos
  const totalPorTarefa = {};
  sessoesDaSemana.forEach(sessao => {
    if (!totalPorTarefa[sessao.tituloTarefa]) {
      totalPorTarefa[sessao.tituloTarefa] = 0;
    }
    totalPorTarefa[sessao.tituloTarefa] += sessao.segundos;
  });

  // Monta o HTML do relatório
  let html = "";
  let totalGeral = 0;

  for (const titulo in totalPorTarefa) {
    const segundos = totalPorTarefa[titulo];
    totalGeral += segundos;
    html += `
      <div class="linha-relatorio">
        <span>${titulo}</span>
        <span>${formatarTempo(segundos)}</span>
      </div>
    `;
  }

  if (html === "") {
    html = "<p>Nenhum tempo registrado essa semana ainda.</p>";
  }

  document.getElementById("listaRelatorio").innerHTML = html;
  document.getElementById("totalSemana").innerText = formatarTempo(totalGeral);
}

window.gerarRelatorio = gerarRelatorio;