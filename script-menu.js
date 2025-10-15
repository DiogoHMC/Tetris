document.getElementById("start-button").addEventListener("click", () => {
  document.getElementById("name-popup").style.display = "flex";
});

document.getElementById("confirm-names").addEventListener("click", () => {
  const p1 = document.getElementById("player1-name").value.trim() || "Player 1";
  const p2 = document.getElementById("player2-name").value.trim() || "Player 2";

  // Armazenar localmente
  localStorage.setItem("player1Name", p1);
  localStorage.setItem("player2Name", p2);

  window.location.href = "game.html";
});

function carregarLeaderboard() {
  const tabela = document.querySelector("#leaderboard-table tbody");
  const leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

  leaderboard.forEach(entry => {
    const linha = document.createElement("tr");

    linha.innerHTML = `
      <td>${entry.nome}</td>
      <td>${entry.pontuacao}</td>
      <td>${entry.dataHora}</td>
    `;

    tabela.appendChild(linha);
  });
}

document.addEventListener("DOMContentLoaded", carregarLeaderboard);
