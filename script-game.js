const NUM_LINHAS = 20;
const NUM_COLUNAS = 10;
const TABULEIRO_ID = "tabuleiro-tetris";

let estadoDoJogo = [];

let pecaAtual;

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

let sacolaDePecas = [];


function criarTabuleiro(){
    
    const tetrisBoard = document.getElementById(TABULEIRO_ID)
    
    for ( let i = 0; i < NUM_LINHAS; i++){
        
        estadoDoJogo[i] = new Array(NUM_COLUNAS).fill(0);

        const linha = document.createElement('tr');

        for ( let j = 0; j < NUM_COLUNAS; j++){
            
            const celula = document.createElement('td');
            
            celula.id = 'celula-' + i + '-' + j;
            celula.classList.add('celula-vazia');
            
            linha.appendChild(celula);
        }
        
        tetrisBoard.appendChild(linha);
    }

}


function redesenharTabuleiro() {
    for (let i = 0; i < NUM_LINHAS; i++) {
        for (let j = 0; j < NUM_COLUNAS; j++) {
            
            // Pega o valor (cor ou 0) do estado lógico
            const cor = estadoDoJogo[i][j]; 
            
            // Chama sua função existente para pintar o elemento HTML
            atualizarCelula(i, j, cor); 
        }
    }
}

function desenharMiniPeca(tipoPeca, containerElement) {
    const dadosDaPeca = PECAS[tipoPeca];
    const matriz = dadosDaPeca.matriz;
    const cor = dadosDaPeca.cor;
    
    // Limpa o contêiner antes de desenhar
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
                // Classe CSS separada para células vazias da pré-visualização,
                // que pode ser diferente das células vazias do tabuleiro.
                celula.classList.add('celula-mini-vazia');
            }
            linha.appendChild(celula);
        }
        miniTable.appendChild(linha);
    }
    
    containerElement.appendChild(miniTable);
}


function desenharProximasPecas() {
    const nextQueueDiv = document.getElementById('next-queue');
    if (!nextQueueDiv) return;
    
    nextQueueDiv.innerHTML = ''; // Limpa a fila anterior
    
    const numPecasParaMostrar = 5; 
    
    // Pega as 5 últimas peças na sacola (que são as próximas a serem usadas pelo .pop()).
    // O .slice(-5) pega os últimos 5 elementos do array, o que corresponde às 5 próximas peças.
    const proximasPecas = sacolaDePecas.slice(-numPecasParaMostrar);
    
    for (const tipoPeca of proximasPecas.reverse()) { // Reverte apenas para desenhar na ordem correta (primeira no topo)
        const pecaContainer = document.createElement('div');
        pecaContainer.classList.add('peca-preview');
        
        desenharMiniPeca(tipoPeca, pecaContainer);
        
        nextQueueDiv.appendChild(pecaContainer);
    }
}

function atualizarCelula(linha, coluna, cor){

    const celula = document.getElementById('celula-' + linha + '-' + coluna);

    if (celula){
        celula.className = '';
        
        if (cor === 'vazio' || cor === 0){
            celula.classList.add('celula-vazia');
        }else{
            celula.classList.add('bloco-' + cor);
        }
    }
    
}

function reabastecerSacola(){

    const tiposDePecas = Object.keys(PECAS);

    
    let novoConjunto = [...tiposDePecas];

    for (let i = novoConjunto.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [novoConjunto[i], novoConjunto[j]] = [novoConjunto[j], novoConjunto[i]];
    }


    sacolaDePecas.unshift(...novoConjunto);

}

function gerarNovaPeca(){

    if(sacolaDePecas.length <= 7){
        reabastecerSacola();
    }

    // A peça a ser usada é sempre a última do array (POP)
    const tipoPeca = sacolaDePecas.pop();

    const dadosDaPeca = PECAS[tipoPeca];

    return{
        linha: 0,
        coluna: Math.floor(NUM_COLUNAS/2) - Math.floor(dadosDaPeca.matriz.length/2),
        matriz: dadosDaPeca.matriz,
        cor: dadosDaPeca.cor
    }

}

function desenharPeca(peca) {
    
    for (let r = 0; r < peca.matriz.length; r++) {
        
        
        for (let c = 0; c < peca.matriz[r].length; c++) {
            
            
            if (peca.matriz[r][c] === 1) {
                
                
                const linhaTabuleiro = peca.linha + r;
                const colunaTabuleiro = peca.coluna + c;
                
                
                if (linhaTabuleiro < NUM_LINHAS && colunaTabuleiro < NUM_COLUNAS) {
                    
                    
                    atualizarCelula(linhaTabuleiro, colunaTabuleiro, peca.cor);
                }
            }
        }
    }
}


function checarLinhasCompletas() {
    let linhasRemovidas = 0;
    
    // 1. Percorre o tabuleiro de baixo para cima (do fim ao começo)
    // Isso garante que a remoção das linhas não afete o índice da próxima linha a ser verificada.
    for (let i = NUM_LINHAS - 1; i >= 0; i--) {
        
        // Verifica se a linha 'i' está cheia.
        // O método 'every' verifica se CADA elemento na linha é diferente de 0/vazio.
        const linhaEstaCompleta = estadoDoJogo[i].every(celula => celula !== 0);
        
        if (linhaEstaCompleta) {
            
            // LINHA COMPLETA ENCONTRADA!
            linhasRemovidas++;
            
            // 2. Remove a linha completa do estadoDoJogo (matriz lógica)
            // O 'splice' remove a linha 'i'.
            estadoDoJogo.splice(i, 1);
            
            // 3. Adiciona uma nova linha vazia no topo do array
            // Isso simula o efeito de as linhas acima caírem.
            const novaLinhaVazia = new Array(NUM_COLUNAS).fill(0);
            estadoDoJogo.unshift(novaLinhaVazia);

            // Importante: Como removemos uma linha e todas as outras "caíram" 
            // no array, precisamos re-checar a mesma posição 'i', 
            // pois a linha que estava acima dela agora está em 'i'.
            i++; 
        }
    }
    
    // 4. Se alguma linha foi removida, precisamos redesenhar todo o tabuleiro
    if (linhasRemovidas > 0) {
        // Redesenha a tela para refletir as linhas limpas e caídas
        redesenharTabuleiro();
        
        // **Ação de Jogo:** Aqui você pode atualizar a pontuação e o nível!
        // atualizarPontuacao(linhasRemovidas);
    }
}

function fixarPeca(peca) {
    for (let r = 0; r < peca.matriz.length; r++) {
        for (let c = 0; c < peca.matriz[r].length; c++) {
            
            if (peca.matriz[r][c] === 1) {
                
                const linhaTabuleiro = peca.linha + r;
                const colunaTabuleiro = peca.coluna + c;
                
                // Garante que não estamos tentando fixar blocos que estão acima da área de jogo
                if (linhaTabuleiro >= 0 && linhaTabuleiro < NUM_LINHAS && 
                    colunaTabuleiro >= 0 && colunaTabuleiro < NUM_COLUNAS) {
                    
                    // 1. Registra a cor (ou um código de cor) no estadoDoJogo.
                    // Isso marca a célula como "ocupada" para a verificação de colisão.
                    estadoDoJogo[linhaTabuleiro][colunaTabuleiro] = peca.cor; 
                    
                    // Opcional: Você pode querer redesenhar a célula aqui com 
                    // uma classe CSS diferente para dar um efeito de "fixado".
                }
            }
        }
    }
    
    // **PRÓXIMO PASSO:** Aqui deve vir a chamada para checar e limpar linhas!
    checarLinhasCompletas(); 
}


function iniciarNovaPeca() {
    // Gera a próxima peça usando sua função existente
    pecaAtual = gerarNovaPeca();
    
    // 2. NOVO: Atualiza a pré-visualização *após* pegar a peça.
    desenharProximasPecas(); 
    
    // VERIFICAÇÃO DE FIM DE JOGO:
    if (verificarColisao(pecaAtual.linha, pecaAtual.coluna, pecaAtual.matriz)) {
        
        clearInterval(intervaloQueda); // Para a gravidade
        alert('Game Over! Sua pontuação será exibida aqui.');
        
    } else {
        desenharPeca(pecaAtual);
    }
}




function rotacionarMatriz(matriz) {
    const N = matriz.length; // O tamanho da matriz (ex: 3 ou 4)
    // Cria uma nova matriz vazia para armazenar o resultado rotacionado
    const novaMatriz = matriz.map(linha => new Array(N).fill(0));

    // A lógica de rotação 90 graus: nova_matriz[c][r] = matriz[N - 1 - r][c]
    for (let r = 0; r < N; r++) { // r = linha antiga
        for (let c = 0; c < N; c++) { // c = coluna antiga
            // A coluna antiga 'c' vira a linha nova 'c'
            // A linha antiga 'r' vira a coluna nova, invertida (N - 1 - r)
            novaMatriz[c][N - 1 - r] = matriz[r][c];
        }
    }
    
    return novaMatriz;
}

function limparPeca(peca) {
    // Percorre a matriz da peça, mas pinta as células no tabuleiro como 'vazio'
    for (let r = 0; r < peca.matriz.length; r++) {
        for (let c = 0; c < peca.matriz[r].length; c++) {
            if (peca.matriz[r][c] === 1) {
                const linhaTabuleiro = peca.linha + r;
                const colunaTabuleiro = peca.coluna + c;
                
                if (linhaTabuleiro >= 0 && linhaTabuleiro < NUM_LINHAS && 
                    colunaTabuleiro >= 0 && colunaTabuleiro < NUM_COLUNAS) {
                    
                    // Chama atualizarCelula para pintar a célula como 'vazio'
                    atualizarCelula(linhaTabuleiro, colunaTabuleiro, 'vazio');
                }
            }
        }
    }
}

function rotacionarPeca(peca) {
    
    // 1. Calcula a nova matriz rotacionada
    const novaMatriz = rotacionarMatriz(peca.matriz);
    
    // 2. Teste de Colisão: verifica se o NOVO FORMATO (novaMatriz) cabe na posição ATUAL
    if (!verificarColisao(peca.linha, peca.coluna, novaMatriz)) { 
        
        // Se NÃO houver colisão, aplicamos a rotação:
        limparPeca(peca);
        peca.matriz = novaMatriz; // Substitui o formato
        desenharPeca(peca);
    }
    // Se houver colisão, a rotação é bloqueada.
}

function verificarColisao(novaLinha, novaColuna, novaMatriz) {
    
    // Percorre a matriz (o formato) da peça
    for (let r = 0; r < novaMatriz.length; r++) {
        for (let c = 0; c < novaMatriz[r].length; c++) {
            
            // Verifica apenas os blocos ativos da peça
            if (novaMatriz[r][c] === 1) {
                
                // Calcula a posição absoluta no tabuleiro
                const linhaTabuleiro = novaLinha + r;
                const colunaTabuleiro = novaColuna + c;
                
                // --- 1. VERIFICAÇÃO DE LIMITES (PAREDES E SOLO) ---
                
                // Colisão com o Solo (Limite Inferior)
                if (linhaTabuleiro >= NUM_LINHAS) {
                    return true; // Colisão com o solo!
                }
                
                // Colisão com a Parede Esquerda
                if (colunaTabuleiro < 0) {
                    return true; // Colisão com a parede esquerda!
                }
                
                // Colisão com a Parede Direita
                if (colunaTabuleiro >= NUM_COLUNAS) {
                    return true; // Colisão com a parede direita!
                }
                
                // Nota: Não verificamos o limite superior (linhaTabuleiro < 0), 
                // pois as peças começam em 0 e podem estar parcialmente fora
                // na parte de cima (o que é normal).
                
                // --- 2. VERIFICAÇÃO DE PEÇAS FIXADAS (COLISÃO INTERNA) ---
                
                // Verifica se a célula no tabuleiro (estadoDoJogo) já está ocupada (valor != 0/vazio)
                // É essencial checar se a linha está dentro do limite superior (>= 0) antes de acessar o array!
                if (linhaTabuleiro >= 0 && estadoDoJogo[linhaTabuleiro][colunaTabuleiro] !== 0) {
                    return true; // Colisão com outra peça!
                }
            }
        }
    }
    
    // Se nenhum bloco ativo colidiu, o movimento é seguro
    return false;
}



function moverPeca(peca, sentido) {
    // Calcula a nova coluna
    const novaColuna = peca.coluna + sentido;
    
 
    
    // O teste de colisão é feito na posição ATUAL da linha, na NOVA coluna e com a matriz ATUAL.
    // Usamos peca.linha (a linha atual) e novaColuna
    if (!verificarColisao(peca.linha, novaColuna, peca.matriz)) {
        
        // Se NÃO houver colisão, limpamos, movemos e desenhamos:
        limparPeca(peca);
        peca.coluna = novaColuna; // Atualiza a posição
        desenharPeca(peca);
    } 
    // Se houver colisão, a função termina e a peça fica onde está.
}



let intervaloQueda; 

function cairPeca(peca) {
    // 1. Testa a Colisão na próxima linha (peca.linha + 1)
    const novaLinha = peca.linha + 1;
    
    // Testa a colisão. Se a próxima linha for segura, move a peça.
    if (!verificarColisao(novaLinha, peca.coluna, peca.matriz)) {
        
        // MOVIMENTO SEGURO:
        limparPeca(peca);     // 1. Apaga a peça da posição atual
        peca.linha = novaLinha; // 2. Atualiza a posição da peça
        desenharPeca(peca);     // 3. Desenha a peça na nova posição
        
        return true; // Peça ainda está caindo
        
    } else {
        
        // COLISÃO: A peça precisa ser FIXADA
        fixarPeca(peca);
        
        // 4. Cria uma nova peça e continua o jogo
        iniciarNovaPeca();
        
        return false; // Peça foi fixada
    }
}
function iniciarGravidade() {
    // 500ms é um bom ponto de partida, mas a velocidade deve aumentar com a pontuação.
    const velocidadeEmMilissegundos = 500; 
    
    intervaloQueda = setInterval(() => {
        // A cada intervalo, chamamos a função de queda
        cairPeca(pecaAtual); 
    }, velocidadeEmMilissegundos);
}

function lidarComInput(evento) {
    if (!pecaAtual) return; // Se não houver peça, não faz nada
    
    // Você pode usar o 'input' para rotacionar, mover para os lados ou descer
    switch (evento.key) {
        case 'ArrowUp': // Padrão clássico de Tetris para rotação
        case 'x':
        case 'X':
            rotacionarPeca(pecaAtual);
            break;
            
        case 'ArrowLeft':
            // Lógica para mover para a esquerda
            moverPeca(pecaAtual, -1); 
            break;
            
        case 'ArrowRight':
            // Lógica para mover para a direita
            moverPeca(pecaAtual, 1); 
            break;

        case 'ArrowDown':
            // Lógica para queda suave (soft drop)
            cairPeca(pecaAtual);

            break;
    }
}



document.addEventListener('DOMContentLoaded', () => {

    criarTabuleiro();

    reabastecerSacola();

    pecaAtual = gerarNovaPeca();
    desenharPeca(pecaAtual)
    desenharProximasPecas(); 

    iniciarGravidade();

    document.addEventListener('keydown', lidarComInput);

    
    console.log('Tabuleiro gerado');
    
});
