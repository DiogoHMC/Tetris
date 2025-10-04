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

    sacolaDePecas = [...tiposDePecas];

    for (let i = sacolaDePecas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sacolaDePecas[i], sacolaDePecas[j]] = [sacolaDePecas[j], sacolaDePecas[i]];
    }

}

function gerarNovaPeca(){

    if(sacolaDePecas.length === 0){
        reabastecerSacola();
    }

    const tipoPeca = sacolaDePecas.pop()

    const dadosDaPeca = PECAS[tipoPeca]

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
    // 1. Limpa a peça da posição atual no HTML
    limparPeca(peca); 
    
    // 2. Calcula a nova matriz rotacionada
    const novaMatriz = rotacionarMatriz(peca.matriz);
    
    // 3. Verifica a Colisão (Ainda não implementado, mas essencial!):
    // if (!verificarColisao(peca.linha, peca.coluna, novaMatriz)) { 
    
    // 4. Se for válida, substitui a matriz da peça (passagem por referência)
    peca.matriz = novaMatriz; 
    
    // } else {
    //    // Se houver colisão, a matriz da peça não é atualizada.
    // }
    
    // 5. Desenha a peça novamente (na mesma posição, mas com o novo formato)
    desenharPeca(peca);
}



function moverPeca(input, peca){

    peca.linha += 1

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
            // moverPeca(pecaAtual, -1); 
            break;
            
        case 'ArrowRight':
            // Lógica para mover para a direita
            // moverPeca(pecaAtual, 1); 
            break;

        case 'ArrowDown':
            // Lógica para queda suave (soft drop)
            break;
    }
}



document.addEventListener('DOMContentLoaded', () => {
    criarTabuleiro();
    pecaAtual = gerarNovaPeca();
    desenharPeca(pecaAtual)

    document.addEventListener('keydown', lidarComInput);

    console.log(pecaAtual)
    console.log('Tabuleiro gerado');
    
});
