const NUM_LINHAS = 20;
const NUM_COLUNAS = 10;

// Game state for both players
const games = {
    player1: {
        tabuleiroId: "player1-tabuleiro-tetris",
        estadoDoJogo: [],
        pecaAtual: null,
        sacolaDePecas: [],
        pecaHold: null,
        podeUsarHold: true,
        progressAtual: 0,
        pontuacaoAtual: 0,
        linhasCompletadas: 0,
        pecasUsadas: 0,
        intervaloQueda: null,
        isGameOver: false,
        level: 1,
        velocidadeQueda: 1000,
        timeToNextAccel: 30,
    },
    player2: {
        tabuleiroId: "player2-tabuleiro-tetris",
        estadoDoJogo: [],
        pecaAtual: null,
        sacolaDePecas: [],
        pecaHold: null,
        podeUsarHold: true,
        progressAtual: 0,
        pontuacaoAtual: 0,
        linhasCompletadas: 0,
        pecasUsadas: 0,
        intervaloQueda: null,
        isGameOver: false,
        level: 1,
        velocidadeQueda: 1000,
        timeToNextAccel: 30,
    }
};

const PECAS = {
    'I': {
        cor: 'ciano',
        matriz: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ]
    },
    'J': {
        cor: 'azul',
        matriz: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    'L': {
        cor: 'laranja',
        matriz: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    'O': {
        cor: 'amarelo',
        matriz: [
            [1, 1],
            [1, 1]
        ]
    },
    'S': {
        cor: 'verde',
        matriz: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ]
    },
    'T': {
        cor: 'roxo',
        matriz: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    'Z': {
        cor: 'vermelho',
        matriz: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ]
    }
};

// Global constants
const PONTUACAO_MAXIMA = 999999999;

function criarTabuleiro(player) {
    const tetrisBoard = document.getElementById(games[player].tabuleiroId);
    
    for (let i = 0; i < NUM_LINHAS; i++) {
        games[player].estadoDoJogo[i] = new Array(NUM_COLUNAS).fill(0);

        const linha = document.createElement('tr');

        for (let j = 0; j < NUM_COLUNAS; j++) {
            const celula = document.createElement('td');
            celula.id = player + '-celula-' + i + '-' + j;
            celula.classList.add('celula-vazia');
            linha.appendChild(celula);
        }
        
        tetrisBoard.appendChild(linha);
    }
}

function redesenharTabuleiro(player) {
    for (let i = 0; i < NUM_LINHAS; i++) {
        for (let j = 0; j < NUM_COLUNAS; j++) {
            const cor = games[player].estadoDoJogo[i][j]; 
            atualizarCelula(player, i, j, cor); 
        }
    }
}

function desenharMiniPeca(tipoPeca, containerElement) {
    const dadosDaPeca = PECAS[tipoPeca];
    const matriz = dadosDaPeca.matriz;
    const cor = dadosDaPeca.cor;
    
    containerElement.innerHTML = ''; 
    
    const miniTable = document.createElement('table');
    miniTable.classList.add('mini-peca-table');

    for (let r = 0; r < matriz.length; r++) {
        const linha = document.createElement('tr');
        for (let c = 0; c < matriz[r].length; c++) {
            const celula = document.createElement('td');
            
            if (matriz[r][c] === 1) {
                celula.classList.add('bloco-' + cor);
            } else {
                celula.classList.add('celula-mini-vazia');
            }
            linha.appendChild(celula);
        }
        miniTable.appendChild(linha);
    }
    
    containerElement.appendChild(miniTable);
}

function desenharProximasPecas(player) {
    const nextQueueDiv = document.getElementById(player + '-next-queue');
    if (!nextQueueDiv) return;
    
    nextQueueDiv.innerHTML = '';
    
    const numPecasParaMostrar = 5; 
    const proximasPecas = games[player].sacolaDePecas.slice(-numPecasParaMostrar);
    
    for (const tipoPeca of proximasPecas.reverse()) {
        const pecaContainer = document.createElement('div');
        pecaContainer.classList.add('peca-preview');
        
        desenharMiniPeca(tipoPeca, pecaContainer);
        nextQueueDiv.appendChild(pecaContainer);
    }
}

function desenharPecaHold(player) {
    const holdDisplay = document.getElementById(player + '-hold-display');
    if (!holdDisplay) return;
    
    holdDisplay.innerHTML = '';
    
    if (games[player].pecaHold) {
        desenharMiniPeca(games[player].pecaHold, holdDisplay);
    } else {
        const placeholder = document.createElement('div');
        placeholder.classList.add('hold-placeholder');
        placeholder.textContent = player === 'player1' ? 'Press X to hold' : 'Press 0 to hold';
        holdDisplay.appendChild(placeholder);
    }
}

function atualizarCelula(player, linha, coluna, cor) {
    const celula = document.getElementById(player + '-celula-' + linha + '-' + coluna);

    if (celula) {
        celula.className = '';
        
        if (cor === 'vazio' || cor === 0) {
            celula.classList.add('celula-vazia');
        } else {
            celula.classList.add('bloco-' + cor);
        }
    }
}

function reabastecerSacola(player) {
    const tiposDePecas = Object.keys(PECAS);
    let novoConjunto = [...tiposDePecas];

    for (let i = novoConjunto.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [novoConjunto[i], novoConjunto[j]] = [novoConjunto[j], novoConjunto[i]];
    }

    games[player].sacolaDePecas.unshift(...novoConjunto);
}

function gerarNovaPeca(player) {
    if (games[player].sacolaDePecas.length <= 7) {
        reabastecerSacola(player);
    }

    const tipoPeca = games[player].sacolaDePecas.pop();
    const dadosDaPeca = PECAS[tipoPeca];

    return {
        linha: 0,
        coluna: Math.floor(NUM_COLUNAS/2) - Math.floor(dadosDaPeca.matriz.length/2),
        matriz: dadosDaPeca.matriz,
        cor: dadosDaPeca.cor
    };
}

function desenharPeca(player, peca) {
  limparGhostPiece(player);
  desenharGhostPiece(player, peca); // ← antes da peça real

  for (let r = 0; r < peca.matriz.length; r++) {
    for (let c = 0; c < peca.matriz[r].length; c++) {
      if (peca.matriz[r][c] === 1) {
        const linhaTabuleiro = peca.linha + r;
        const colunaTabuleiro = peca.coluna + c;

        if (linhaTabuleiro < NUM_LINHAS && colunaTabuleiro < NUM_COLUNAS) {
          atualizarCelula(player, linhaTabuleiro, colunaTabuleiro, peca.cor);
        }
      }
    }
  }
}

function checarLinhasCompletas(player) {
    let linhasRemovidas = 0;
    
    for (let i = NUM_LINHAS - 1; i >= 0; i--) {
        const linhaEstaCompleta = games[player].estadoDoJogo[i].every(celula => celula !== 0);
        
        if (linhaEstaCompleta) {
            linhasRemovidas++;
            games[player].estadoDoJogo.splice(i, 1);
            const novaLinhaVazia = new Array(NUM_COLUNAS).fill(0);
            games[player].estadoDoJogo.unshift(novaLinhaVazia);
            i++; 
        }
    }
    
    if (linhasRemovidas > 0) {
        redesenharTabuleiro(player);
        atualizarBarraProgresso(player, linhasRemovidas);
        adicionarPontuacao(player, linhasRemovidas);
    }
}

function fixarPeca(player, peca) {
    for (let r = 0; r < peca.matriz.length; r++) {
        for (let c = 0; c < peca.matriz[r].length; c++) {
            if (peca.matriz[r][c] === 1) {
                const linhaTabuleiro = peca.linha + r;
                const colunaTabuleiro = peca.coluna + c;
                
                if (linhaTabuleiro >= 0 && linhaTabuleiro < NUM_LINHAS && 
                    colunaTabuleiro >= 0 && colunaTabuleiro < NUM_COLUNAS) {
                    games[player].estadoDoJogo[linhaTabuleiro][colunaTabuleiro] = peca.cor; 
                }
            }
        }
    }
    
    checarLinhasCompletas(player); 
}

function iniciarNovaPeca(player) {
    games[player].pecaAtual = gerarNovaPeca(player);
    incrementarPecasUsadas(player);
    games[player].podeUsarHold = true;
    desenharProximasPecas(player);

    // Se o jogador colidir logo ao gerar a peça → Game Over
    if (verificarColisao(player, games[player].pecaAtual.linha, games[player].pecaAtual.coluna, games[player].pecaAtual.matriz)) {
        clearInterval(games.player1.intervaloQueda);
        clearInterval(games.player2.intervaloQueda);

        games.player1.isGameOver = true;
        games.player2.isGameOver = true;

        const losingPlayerName = document.getElementById(player + '-name-input').value || player;
        alert(`Game Over!\n${losingPlayerName} perdeu!`);

        finalizarJogo(); // encerra tudo e salva os dois jogadores
    } else {
        desenharPeca(player, games[player].pecaAtual);
    }
}

function finalizarJogo() {
    const leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

    ['player1', 'player2'].forEach(p => {
        const playerName = document.getElementById(p + '-name-input').value || p;
        const finalScore = games[p].pontuacaoAtual;
        const timestamp = new Date().toLocaleString();

        leaderboard.push({
            nome: playerName,
            pontuacao: finalScore,
            dataHora: timestamp
        });
    });

    // Ordena e mantém os 10 melhores
    leaderboard.sort((a, b) => b.pontuacao - a.pontuacao);
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard.slice(0, 10)));

    // Redireciona imediatamente após salvar
    window.location.href = "menu.html";
}



function segurarPeca(player) {
    if (!games[player].podeUsarHold || !games[player].pecaAtual) return;
    
    limparPeca(player, games[player].pecaAtual);
    const pecaAtualTipo = encontrarTipoPeca(games[player].pecaAtual);
    
    if (games[player].pecaHold) {
        const dadosDaPeca = PECAS[games[player].pecaHold];
        games[player].pecaAtual = {
            linha: 0,
            coluna: Math.floor(NUM_COLUNAS/2) - Math.floor(dadosDaPeca.matriz.length/2),
            matriz: dadosDaPeca.matriz,
            cor: dadosDaPeca.cor
        };
        games[player].pecaHold = pecaAtualTipo;
    } else {
        games[player].pecaHold = pecaAtualTipo;
        games[player].pecaAtual = gerarNovaPeca(player);
    }
    
    games[player].podeUsarHold = false;
    desenharPecaHold(player);
    desenharProximasPecas(player);
    
    if (!verificarColisao(player, games[player].pecaAtual.linha, games[player].pecaAtual.coluna, games[player].pecaAtual.matriz)) {
        desenharPeca(player, games[player].pecaAtual);
    }
}

function encontrarTipoPeca(peca) {
    for (const [tipo, dados] of Object.entries(PECAS)) {
        if (dados.cor === peca.cor) {
            let matrizOriginal = dados.matriz;
            let matrizAtual = peca.matriz;
            
            for (let rotacao = 0; rotacao < 4; rotacao++) {
                if (matrizesIguais(matrizOriginal, matrizAtual)) {
                    return tipo;
                }
                matrizOriginal = rotacionarMatriz(matrizOriginal);
            }
        }
    }
    return null;
}

function matrizesIguais(matriz1, matriz2) {
    if (matriz1.length !== matriz2.length) return false;
    for (let i = 0; i < matriz1.length; i++) {
        if (matriz1[i].length !== matriz2[i].length) return false;
        for (let j = 0; j < matriz1[i].length; j++) {
            if (matriz1[i][j] !== matriz2[i][j]) return false;
        }
    }
    return true;
}

function rotacionarMatriz(matriz) {
    const N = matriz.length;
    const novaMatriz = matriz.map(linha => new Array(N).fill(0));

    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            novaMatriz[c][N - 1 - r] = matriz[r][c];
        }
    }
    
    return novaMatriz;
}

function limparPeca(player, peca) {
    for (let r = 0; r < peca.matriz.length; r++) {
        for (let c = 0; c < peca.matriz[r].length; c++) {
            if (peca.matriz[r][c] === 1) {
                const linhaTabuleiro = peca.linha + r;
                const colunaTabuleiro = peca.coluna + c;
                
                if (linhaTabuleiro >= 0 && linhaTabuleiro < NUM_LINHAS && 
                    colunaTabuleiro >= 0 && colunaTabuleiro < NUM_COLUNAS) {
                    atualizarCelula(player, linhaTabuleiro, colunaTabuleiro, 'vazio');
                }
            }
        }
    }
}

function rotacionarPeca(player, peca) {
    const novaMatriz = rotacionarMatriz(peca.matriz);
    
    if (!verificarColisao(player, peca.linha, peca.coluna, novaMatriz)) { 
        limparPeca(player, peca);
        peca.matriz = novaMatriz;
        desenharPeca(player, peca);
    }
}

function verificarColisao(player, novaLinha, novaColuna, novaMatriz) {
    for (let r = 0; r < novaMatriz.length; r++) {
        for (let c = 0; c < novaMatriz[r].length; c++) {
            if (novaMatriz[r][c] === 1) {
                const linhaTabuleiro = novaLinha + r;
                const colunaTabuleiro = novaColuna + c;
                
                if (linhaTabuleiro >= NUM_LINHAS) {
                    return true;
                }
                
                if (colunaTabuleiro < 0) {
                    return true;
                }
                
                if (colunaTabuleiro >= NUM_COLUNAS) {
                    return true;
                }
                
                if (linhaTabuleiro >= 0 && games[player].estadoDoJogo[linhaTabuleiro][colunaTabuleiro] !== 0) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

function aumentarGravidade(player) {
    if (games[player].velocidadeQueda > 100) {
        games[player].level++;
        games[player].velocidadeQueda = Math.max(100, games[player].velocidadeQueda - 100); // acelera
        clearInterval(games[player].intervaloQueda);
        iniciarGravidade(player); // reinicia com nova velocidade
        console.log(`Nível ${games[player].level} - Velocidade: ${games[player].velocidadeQueda}ms`);
    }
}


function moverPeca(player, peca, sentido) {
    const novaColuna = peca.coluna + sentido;
    
    if (!verificarColisao(player, peca.linha, novaColuna, peca.matriz)) {
        limparPeca(player, peca);
        peca.coluna = novaColuna;
        desenharPeca(player, peca);
    } 
}

function cairPeca(player, peca) {
    const novaLinha = peca.linha + 1;
    
    if (!verificarColisao(player, novaLinha, peca.coluna, peca.matriz)) {
        limparPeca(player, peca);
        peca.linha = novaLinha;
        desenharPeca(player, peca);
        return true;
    } else {
        fixarPeca(player, peca);
        iniciarNovaPeca(player);
        return false;
    }
}

function hardDrop(player, peca) {
    while (!verificarColisao(player, peca.linha + 1, peca.coluna, peca.matriz)) {
        limparPeca(player, peca);
        peca.linha++;
        desenharPeca(player, peca);
    }
    fixarPeca(player, peca);
    iniciarNovaPeca(player);
}

function iniciarGravidade(player) {
    const velocidade = games[player].velocidadeQueda;

    games[player].intervaloQueda = setInterval(() => {
        if (!games[player].isGameOver && games[player].pecaAtual) {
            cairPeca(player, games[player].pecaAtual);
        }
    }, velocidade);
}

// Dispara o ataque: reduz 5s do timer do oponente e aplica efeito visual
function attackOther(attacker) {
    const target = attacker === 'player1' ? 'player2' : 'player1';
    // reduz 5 segundos (não permitir negativo)
    games[target].timeToNextAccel = Math.max(0, games[target].timeToNextAccel - 5);
    // atualiza display do timer (elementos id: timer-player1 / timer-player2)
    const timerEl = document.getElementById(`timer-${target}`);
    if (timerEl) timerEl.textContent = games[target].timeToNextAccel;

    // efeito visual: adiciona classe e remove após 1.5s (shake + borda)
    const container = document.getElementById(target + '-game'); // id esperado: player1-game / player2-game
    if (container) {
        container.classList.add('under-attack');
        setTimeout(() => container.classList.remove('under-attack'), 1500);
    }

    // Se o tempo chegar a 0, aplica a aceleração imediatamente e reseta o contador
    if (games[target].timeToNextAccel === 0) {
        aumentarGravidade(target);          // função já existente que aumenta a gravidade/velocidade
        games[target].timeToNextAccel = 30; // reseta (mudar se quiser outro reset)
        if (timerEl) timerEl.textContent = games[target].timeToNextAccel;
    }

    console.log(`${attacker} atacou ${target} → timeToNextAccel agora ${games[target].timeToNextAccel}s`);
}

// Inicia os timers de contagem regressiva (1s)
let accTimersInterval = null;
function startAccelerationTimers() {
    // Atualiza displays iniciais
    const t1 = document.getElementById('timer-player1');
    const t2 = document.getElementById('timer-player2');
    if (t1) t1.textContent = games.player1.timeToNextAccel;
    if (t2) t2.textContent = games.player2.timeToNextAccel;

    if (accTimersInterval) clearInterval(accTimersInterval);
    accTimersInterval = setInterval(() => {
        ['player1', 'player2'].forEach(p => {
            if (games[p].isGameOver) return;
            if (games[p].timeToNextAccel > 0) {
                games[p].timeToNextAccel--;
                const timerEl = document.getElementById(`timer-${p}`);
                if (timerEl) timerEl.textContent = games[p].timeToNextAccel;

                // quando chega a 0 dispara a aceleração e reseta para 30
                if (games[p].timeToNextAccel === 0) {
                    aumentarGravidade(p);
                    games[p].timeToNextAccel = 30;
                    if (timerEl) timerEl.textContent = games[p].timeToNextAccel;
                }
            }
        });
    }, 1000);
}


// Progress bar functions
function atualizarBarraProgresso(player, linhasCompletas) {
    let progressGanho = 0;
    if (linhasCompletas === 1) progressGanho = 10;
    else if (linhasCompletas > 1) progressGanho = 20 + ((linhasCompletas - 1) * 5);

    games[player].progressAtual += progressGanho;
    if (games[player].progressAtual > 100) games[player].progressAtual = 100;

    const progressFill = document.getElementById(player + '-progress-fill');
    if (progressFill) {
        progressFill.style.height = games[player].progressAtual + '%';
        if (games[player].progressAtual >= 100) {
            // animação visual (opcional)
            progressFill.style.animation = 'none';
            progressFill.style.background = 'linear-gradient(180deg, #800080, #ff00ff, #8000ff, #400080)';
            progressFill.style.animation = 'rainbow 1s infinite';

            // Ataque: chama attackOther para afetar o oponente
            attackOther(player);

            // RESETAR barra após ataque (pequeno delay para visualizar)
            setTimeout(() => {
                games[player].progressAtual = 0;
                progressFill.style.height = '0%';
                progressFill.style.background = ''; // restaura ao padrão
                progressFill.style.animation = '';
            }, 300);
        }
    }
}


function resetarBarraProgresso(player) {
    games[player].progressAtual = 0;
    const progressFill = document.getElementById(player + '-progress-fill');
    
    if (progressFill) {
        progressFill.style.height = '0%';
        progressFill.style.background = '#800080';
        progressFill.style.animation = '';
    }
}

// Score functions
function calcularPontuacao(linhasCompletadas, pecasUsadas) {
    let pontuacao = linhasCompletadas * pecasUsadas * 100;
    
    if (pontuacao > PONTUACAO_MAXIMA) {
        pontuacao = PONTUACAO_MAXIMA;
    }
    
    return pontuacao;
}

function atualizarDisplayPontuacao(player) {
    const scoreElement = document.getElementById(player + '-current-score');
    const linesElement = document.getElementById(player + '-lines-cleared');
    const piecesElement = document.getElementById(player + '-pieces-used');
    
    if (scoreElement) {
        scoreElement.textContent = games[player].pontuacaoAtual.toLocaleString();
    }
    
    if (linesElement) {
        linesElement.textContent = games[player].linhasCompletadas;
    }
    
    if (piecesElement) {
        piecesElement.textContent = games[player].pecasUsadas;
    }
}

function adicionarPontuacao(player, novasLinhasCompletadas) {
    games[player].linhasCompletadas += novasLinhasCompletadas;
    games[player].pontuacaoAtual = calcularPontuacao(games[player].linhasCompletadas, games[player].pecasUsadas);
    atualizarDisplayPontuacao(player);
}

function incrementarPecasUsadas(player) {
    games[player].pecasUsadas++;
    games[player].pontuacaoAtual = calcularPontuacao(games[player].linhasCompletadas, games[player].pecasUsadas);
    atualizarDisplayPontuacao(player);
}

function resetarPontuacao(player) {
    games[player].pontuacaoAtual = 0;
    games[player].linhasCompletadas = 0;
    games[player].pecasUsadas = 0;
    atualizarDisplayPontuacao(player);
}

function desenharGhostPiece(player, peca) {
  const ghost = JSON.parse(JSON.stringify(peca)); // cópia da peça

  // Desce até colidir
  while (!verificarColisao(player, ghost.linha + 1, ghost.coluna, ghost.matriz)) {
    ghost.linha++;
  }

  for (let r = 0; r < ghost.matriz.length; r++) {
    for (let c = 0; c < ghost.matriz[r].length; c++) {
      if (ghost.matriz[r][c] === 1) {
        const linhaTabuleiro = ghost.linha + r;
        const colunaTabuleiro = ghost.coluna + c;

        const celula = document.getElementById(`${player}-celula-${linhaTabuleiro}-${colunaTabuleiro}`);
        if (celula && !celula.classList.contains('bloco-' + peca.cor)) {
          celula.classList.add('ghost');
        }
      }
    }
  }
}

function limparGhostPiece(player) {
  for (let i = 0; i < NUM_LINHAS; i++) {
    for (let j = 0; j < NUM_COLUNAS; j++) {
      const celula = document.getElementById(`${player}-celula-${i}-${j}`);
      if (celula) {
        celula.classList.remove('ghost');
      }
    }
  }
}


// Input handling
function lidarComInput(evento) {
    // Player 1 controls: WASD + Q (rotate) + X (hold) + Z (hard drop)
    if (evento.key === 'w' || evento.key === 'W') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            rotacionarPeca('player1', games.player1.pecaAtual);
        }
    }
    
    if (evento.key === 'a' || evento.key === 'A') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            moverPeca('player1', games.player1.pecaAtual, -1);
        }
    }
    
    if (evento.key === 's' || evento.key === 'S') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            cairPeca('player1', games.player1.pecaAtual);
        }
    }
    
    if (evento.key === 'd' || evento.key === 'D') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            moverPeca('player1', games.player1.pecaAtual, 1);
        }
    }
    
    if (evento.key === 'q' || evento.key === 'Q') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            rotacionarPeca('player1', games.player1.pecaAtual);
        }
    }
    
    if (evento.key === 'x' || evento.key === 'X') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            segurarPeca('player1');
        }
    }
    
    if (evento.key === 'z' || evento.key === 'Z') {
        if (games.player1.pecaAtual && !games.player1.isGameOver) {
            hardDrop('player1', games.player1.pecaAtual);
        }
    }
    
    // Player 2 controls: Arrow keys + ; (rotate) + 0 (hold) + . (hard drop)
    if (evento.key === 'ArrowUp') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            rotacionarPeca('player2', games.player2.pecaAtual);
        }
    }
    
    if (evento.key === 'ArrowLeft') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            moverPeca('player2', games.player2.pecaAtual, -1);
        }
    }
    
    if (evento.key === 'ArrowDown') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            cairPeca('player2', games.player2.pecaAtual);
        }
    }
    
    if (evento.key === 'ArrowRight') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            moverPeca('player2', games.player2.pecaAtual, 1);
        }
    }
    
    if (evento.key === ';') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            rotacionarPeca('player2', games.player2.pecaAtual);
        }
    }
    
    if (evento.key === '0') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            segurarPeca('player2');
        }
    }
    
    if (evento.key === '.') {
        if (games.player2.pecaAtual && !games.player2.isGameOver) {
            hardDrop('player2', games.player2.pecaAtual);
        }
    }
}

// Initialize both games
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Player 1
    criarTabuleiro('player1');
    reabastecerSacola('player1');
    games.player1.pecaAtual = gerarNovaPeca('player1');
    desenharPeca('player1', games.player1.pecaAtual);
    desenharProximasPecas('player1');
    desenharPecaHold('player1');
    resetarBarraProgresso('player1');
    resetarPontuacao('player1');
    iniciarGravidade('player1');
    
    // Initialize Player 2
    criarTabuleiro('player2');
    reabastecerSacola('player2');
    games.player2.pecaAtual = gerarNovaPeca('player2');
    desenharPeca('player2', games.player2.pecaAtual);
    desenharProximasPecas('player2');
    desenharPecaHold('player2');
    resetarBarraProgresso('player2');
    resetarPontuacao('player2');
    iniciarGravidade('player2');

    // Substituir nomes automaticamente usando o localStorage
    const p1Name = localStorage.getItem("player1Name") || "Player 1";
    const p2Name = localStorage.getItem("player2Name") || "Player 2";
    document.getElementById("player1-name-input").value = p1Name;
    document.getElementById("player2-name-input").value = p2Name;

    document.addEventListener('keydown', lidarComInput);
    
    console.log('Two-player Tetris initialized');
    
    startAccelerationTimers();
    
    setInterval(() => {
        aumentarGravidade('player1');
        aumentarGravidade('player2');
    }, 30000);
});