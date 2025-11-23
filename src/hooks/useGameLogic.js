import { useState, useEffect, useRef, useCallback } from 'react'
import { PECAS, NUM_LINHAS, NUM_COLUNAS, PONTUACAO_MAXIMA } from '../utils/constants'

export function useGameLogic(playerKey, playerName, isActive = true) {
  const [estadoDoJogo, setEstadoDoJogo] = useState(() => 
    Array(NUM_LINHAS).fill(null).map(() => Array(NUM_COLUNAS).fill(0))
  )
  const [pecaAtual, setPecaAtual] = useState(null)
  const [sacolaDePecas, setSacolaDePecas] = useState([])
  const sacolaRef = useRef([])
  const [pecaHold, setPecaHold] = useState(null)
  const [podeUsarHold, setPodeUsarHold] = useState(true)
  const [progressAtual, setProgressAtual] = useState(0)
  const [pontuacaoAtual, setPontuacaoAtual] = useState(0)
  const [linhasCompletadas, setLinhasCompletadas] = useState(0)
  const [pecasUsadas, setPecasUsadas] = useState(0)
  const [isGameOver, setIsGameOver] = useState(false)
  const [level, setLevel] = useState(1)
  const [velocidadeQueda, setVelocidadeQueda] = useState(1000)
  const [timeToNextAccel, setTimeToNextAccel] = useState(30)
  const [ghostPiece, setGhostPiece] = useState(null)
  const [isUnderAttack, setIsUnderAttack] = useState(false)
  
  const intervaloQuedaRef = useRef(null)
  const accTimerRef = useRef(null)
  const sendMoveRef = useRef(null)
  const pecaAtualRef = useRef(null)
  const estadoDoJogoRef = useRef(null)
  const isGameOverRef = useRef(false)

  // Initialize game
  useEffect(() => {
    criarTabuleiro()
    reabastecerSacola()
    setPodeUsarHold(true)
    resetarPontuacao()
    gerarNovaPeca()
    iniciarGravidade()
    startAccelerationTimer()

    return () => {
      if (intervaloQuedaRef.current) clearInterval(intervaloQuedaRef.current)
      if (accTimerRef.current) clearInterval(accTimerRef.current)
    }
  }, [])

  // Update refs when state changes
  useEffect(() => {
    pecaAtualRef.current = pecaAtual
  }, [pecaAtual])

  useEffect(() => {
    estadoDoJogoRef.current = estadoDoJogo
  }, [estadoDoJogo])

  useEffect(() => {
    isGameOverRef.current = isGameOver
  }, [isGameOver])

  // Update ghost piece when current piece changes
  useEffect(() => {
    if (pecaAtual && !isGameOver) {
      updateGhostPiece()
    }
  }, [pecaAtual, estadoDoJogo])

  function criarTabuleiro() {
    const novoEstado = Array(NUM_LINHAS).fill(null).map(() => Array(NUM_COLUNAS).fill(0))
    setEstadoDoJogo(novoEstado)
    estadoDoJogoRef.current = novoEstado
  }

  function reabastecerSacola() {
    const tiposDePecas = Object.keys(PECAS)
    let novoConjunto = [...tiposDePecas]
    
    // Fisher-Yates shuffle
    for (let i = novoConjunto.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[novoConjunto[i], novoConjunto[j]] = [novoConjunto[j], novoConjunto[i]]
    }
    
    sacolaRef.current = [...novoConjunto, ...sacolaRef.current]
    setSacolaDePecas([...sacolaRef.current])
  }

  function gerarNovaPeca() {
    let currentBag = sacolaRef.current
    if (currentBag.length <= 7) {
      reabastecerSacola()
      currentBag = sacolaRef.current
    }

    const tipoPeca = currentBag.pop()
    const dadosDaPeca = PECAS[tipoPeca]
    
    setSacolaDePecas([...currentBag])
    
    const novaPeca = {
      linha: 0,
      coluna: Math.floor(NUM_COLUNAS/2) - Math.floor(dadosDaPeca.matriz.length/2),
      matriz: dadosDaPeca.matriz,
      cor: dadosDaPeca.cor,
      tipo: tipoPeca
    }
    
    setPecaAtual(novaPeca)
    pecaAtualRef.current = novaPeca
    return novaPeca
  }

  function verificarColisao(novaLinha, novaColuna, novaMatriz, estado = null) {
    const estadoParaUsar = estado || estadoDoJogoRef.current || estadoDoJogo
    for (let r = 0; r < novaMatriz.length; r++) {
      for (let c = 0; c < novaMatriz[r].length; c++) {
        if (novaMatriz[r][c] === 1) {
          const linhaTabuleiro = novaLinha + r
          const colunaTabuleiro = novaColuna + c
          
          if (linhaTabuleiro >= NUM_LINHAS) return true
          if (colunaTabuleiro < 0) return true
          if (colunaTabuleiro >= NUM_COLUNAS) return true
          if (linhaTabuleiro >= 0 && estadoParaUsar[linhaTabuleiro]?.[colunaTabuleiro] !== 0) {
            return true
          }
        }
      }
    }
    return false
  }

  function updateGhostPiece() {
    const currentPeca = pecaAtualRef.current
    if (!currentPeca) return
    
    const ghost = JSON.parse(JSON.stringify(currentPeca))
    while (!verificarColisao(ghost.linha + 1, ghost.coluna, ghost.matriz)) {
      ghost.linha++
    }
    setGhostPiece(ghost)
  }

  function checarLinhasCompletas() {
    setEstadoDoJogo(prev => {
      const novoEstado = prev.map(row => [...row])
      let linhasRemovidas = 0
      
      for (let i = NUM_LINHAS - 1; i >= 0; i--) {
        const linhaEstaCompleta = novoEstado[i].every(celula => celula !== 0)
        
        if (linhaEstaCompleta) {
          linhasRemovidas++
          novoEstado.splice(i, 1)
          novoEstado.unshift(new Array(NUM_COLUNAS).fill(0))
          i++
        }
      }
      
      if (linhasRemovidas > 0) {
        atualizarBarraProgresso(linhasRemovidas)
        adicionarPontuacao(linhasRemovidas)
      }
      
      estadoDoJogoRef.current = novoEstado
      return novoEstado
    })
  }

  function fixarPeca(peca) {
    setEstadoDoJogo(prev => {
      const novoEstado = prev.map(row => [...row])
      
      for (let r = 0; r < peca.matriz.length; r++) {
        for (let c = 0; c < peca.matriz[r].length; c++) {
          if (peca.matriz[r][c] === 1) {
            const linhaTabuleiro = peca.linha + r
            const colunaTabuleiro = peca.coluna + c
            
            if (linhaTabuleiro >= 0 && linhaTabuleiro < NUM_LINHAS && 
                colunaTabuleiro >= 0 && colunaTabuleiro < NUM_COLUNAS) {
              novoEstado[linhaTabuleiro][colunaTabuleiro] = peca.cor
            }
          }
        }
      }
      
      estadoDoJogoRef.current = novoEstado
      return novoEstado
    })
    
    checarLinhasCompletas()
  }

  function iniciarNovaPeca() {
    incrementarPecasUsadas()
    setPodeUsarHold(true)
    
    const novaPeca = gerarNovaPeca()
    
    // Check collision after state update
    setTimeout(() => {
      const estadoAtual = estadoDoJogoRef.current
      if (verificarColisao(novaPeca.linha, novaPeca.coluna, novaPeca.matriz, estadoAtual)) {
        setIsGameOver(true)
        isGameOverRef.current = true
        if (intervaloQuedaRef.current) clearInterval(intervaloQuedaRef.current)
        if (accTimerRef.current) clearInterval(accTimerRef.current)
        finalizarJogo()
      }
    }, 0)
  }

  function finalizarJogo() {
    // This will be called for each player separately
    // The Game component will handle saving both players
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    const timestamp = new Date().toLocaleString()
    
    leaderboard.push({
      nome: playerName,
      pontuacao: pontuacaoAtual,
      dataHora: timestamp
    })
    
    leaderboard.sort((a, b) => b.pontuacao - a.pontuacao)
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard.slice(0, 10)))
  }

  function rotacionarMatriz(matriz) {
    const N = matriz.length
    const novaMatriz = matriz.map(linha => new Array(N).fill(0))
    
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        novaMatriz[c][N - 1 - r] = matriz[r][c]
      }
    }
    
    return novaMatriz
  }

  function rotacionarPeca() {
    const currentPeca = pecaAtualRef.current
    if (!currentPeca || isGameOverRef.current) return
    
    const novaMatriz = rotacionarMatriz(currentPeca.matriz)
    
    if (!verificarColisao(currentPeca.linha, currentPeca.coluna, novaMatriz)) {
      setPecaAtual(prev => prev ? { ...prev, matriz: novaMatriz } : null)
      if (sendMoveRef.current) {
        sendMoveRef.current(playerKey, { type: 'rotate' })
      }
    }
  }

  function moverPeca(sentido) {
    const currentPeca = pecaAtualRef.current
    if (!currentPeca || isGameOverRef.current) return
    
    const novaColuna = currentPeca.coluna + sentido
    
    if (!verificarColisao(currentPeca.linha, novaColuna, currentPeca.matriz)) {
      setPecaAtual(prev => prev ? { ...prev, coluna: novaColuna } : null)
      if (sendMoveRef.current) {
        sendMoveRef.current(playerKey, { type: 'move', direction: sentido })
      }
    }
  }

  function cairPeca() {
    const currentPeca = pecaAtualRef.current
    if (!currentPeca || isGameOverRef.current) return false
    
    const novaLinha = currentPeca.linha + 1
    
    if (!verificarColisao(novaLinha, currentPeca.coluna, currentPeca.matriz)) {
      setPecaAtual(prev => prev ? { ...prev, linha: novaLinha } : null)
      if (sendMoveRef.current) {
        sendMoveRef.current(playerKey, { type: 'softDrop' })
      }
      return true
    } else {
      fixarPeca(currentPeca)
      iniciarNovaPeca()
      return false
    }
  }

  function hardDrop() {
    const currentPeca = pecaAtualRef.current
    if (!currentPeca || isGameOverRef.current) return
    
    let novaPeca = { ...currentPeca }
    while (!verificarColisao(novaPeca.linha + 1, novaPeca.coluna, novaPeca.matriz)) {
      novaPeca = { ...novaPeca, linha: novaPeca.linha + 1 }
    }
    
    setPecaAtual(novaPeca)
    fixarPeca(novaPeca)
    iniciarNovaPeca()
    
    if (sendMoveRef.current) {
      sendMoveRef.current(playerKey, { type: 'hardDrop' })
    }
  }

  function encontrarTipoPeca(peca) {
    for (const [tipo, dados] of Object.entries(PECAS)) {
      if (dados.cor === peca.cor) {
        let matrizOriginal = dados.matriz
        let matrizAtual = peca.matriz
        
        for (let rotacao = 0; rotacao < 4; rotacao++) {
          if (matrizesIguais(matrizOriginal, matrizAtual)) {
            return tipo
          }
          matrizOriginal = rotacionarMatriz(matrizOriginal)
        }
      }
    }
    return null
  }

  function matrizesIguais(matriz1, matriz2) {
    if (matriz1.length !== matriz2.length) return false
    for (let i = 0; i < matriz1.length; i++) {
      if (matriz1[i].length !== matriz2[i].length) return false
      for (let j = 0; j < matriz1[i].length; j++) {
        if (matriz1[i][j] !== matriz2[i][j]) return false
      }
    }
    return true
  }

  function segurarPeca() {
    const currentPeca = pecaAtualRef.current
    if (!podeUsarHold || !currentPeca || isGameOverRef.current) return
    
    const pecaAtualTipo = encontrarTipoPeca(currentPeca) || currentPeca.tipo
    
    if (pecaHold) {
      const dadosDaPeca = PECAS[pecaHold]
      setPecaAtual({
        linha: 0,
        coluna: Math.floor(NUM_COLUNAS/2) - Math.floor(dadosDaPeca.matriz.length/2),
        matriz: dadosDaPeca.matriz,
        cor: dadosDaPeca.cor,
        tipo: pecaHold
      })
      setPecaHold(pecaAtualTipo)
    } else {
      setPecaHold(pecaAtualTipo)
      iniciarNovaPeca()
    }
    
    setPodeUsarHold(false)
    
    if (sendMoveRef.current) {
      sendMoveRef.current(playerKey, { type: 'hold' })
    }
  }

  function iniciarGravidade() {
    if (intervaloQuedaRef.current) clearInterval(intervaloQuedaRef.current)
    
    intervaloQuedaRef.current = setInterval(() => {
      const currentPeca = pecaAtualRef.current
      const currentGameOver = isGameOverRef.current
      
      if (!currentGameOver && currentPeca) {
        // Use cairPeca which handles the logic properly
        cairPeca()
      }
    }, velocidadeQueda)
  }

  function aumentarGravidade() {
    if (velocidadeQueda > 100) {
      setLevel(prev => prev + 1)
      setVelocidadeQueda(prev => Math.max(100, prev - 100))
      iniciarGravidade()
    }
  }

  function startAccelerationTimer() {
    if (accTimerRef.current) clearInterval(accTimerRef.current)
    
    accTimerRef.current = setInterval(() => {
      if (isGameOverRef.current) return
      
      setTimeToNextAccel(prev => {
        if (prev > 0) {
          return prev - 1
        } else {
          aumentarGravidade()
          return 30
        }
      })
    }, 1000)
  }

  function atualizarBarraProgresso(linhasCompletas) {
    let progressGanho = 0
    if (linhasCompletas === 1) progressGanho = 10
    else if (linhasCompletas > 1) progressGanho = 20 + ((linhasCompletas - 1) * 5)

    setProgressAtual(prev => {
      const novoProgress = prev + progressGanho
      if (novoProgress >= 100) {
        // Trigger attack (this would need to be handled by parent or socket)
        setTimeout(() => {
          setProgressAtual(0)
        }, 300)
        return 100
      }
      return novoProgress
    })
  }

  function calcularPontuacao(linhas, pecas) {
    let pontuacao = linhas * pecas * 100
    return pontuacao > PONTUACAO_MAXIMA ? PONTUACAO_MAXIMA : pontuacao
  }

  function adicionarPontuacao(novasLinhasCompletadas) {
    setLinhasCompletadas(prev => {
      const novasLinhas = prev + novasLinhasCompletadas
      setPecasUsadas(pecas => {
        const novaPontuacao = calcularPontuacao(novasLinhas, pecas)
        setPontuacaoAtual(novaPontuacao)
        return pecas
      })
      return novasLinhas
    })
  }

  function incrementarPecasUsadas() {
    setPecasUsadas(prev => {
      const novasPecas = prev + 1
      const novaPontuacao = calcularPontuacao(linhasCompletadas, novasPecas)
      setPontuacaoAtual(novaPontuacao)
      return novasPecas
    })
  }

  function resetarPontuacao() {
    setPontuacaoAtual(0)
    setLinhasCompletadas(0)
    setPecasUsadas(0)
  }

  function attackOther() {
    setTimeToNextAccel(prev => Math.max(0, prev - 5))
    setIsUnderAttack(true)
    setTimeout(() => setIsUnderAttack(false), 1500)
    
    if (timeToNextAccel <= 0) {
      aumentarGravidade()
      setTimeToNextAccel(30)
    }
  }

  const handleKeyDown = useCallback((e) => {
    if (isGameOverRef.current || !isActive) return
    
    // Player 1 controls
    if (playerKey === 'player1') {
      if (e.key === 'w' || e.key === 'W' || e.key === 'q' || e.key === 'Q') {
        rotacionarPeca()
      } else if (e.key === 'a' || e.key === 'A') {
        moverPeca(-1)
      } else if (e.key === 's' || e.key === 'S') {
        cairPeca()
      } else if (e.key === 'd' || e.key === 'D') {
        moverPeca(1)
      } else if (e.key === 'x' || e.key === 'X') {
        segurarPeca()
      } else if (e.key === 'z' || e.key === 'Z') {
        hardDrop()
      }
    }
    
    // Player 2 controls
    if (playerKey === 'player2') {
      if (e.key === 'ArrowUp' || e.key === ';') {
        rotacionarPeca()
      } else if (e.key === 'ArrowLeft') {
        moverPeca(-1)
      } else if (e.key === 'ArrowDown') {
        cairPeca()
      } else if (e.key === 'ArrowRight') {
        moverPeca(1)
      } else if (e.key === '0') {
        segurarPeca()
      } else if (e.key === '.') {
        hardDrop()
      }
    }
  }, [isActive, playerKey])

  // Update gravity when speed changes
  useEffect(() => {
    iniciarGravidade()
  }, [velocidadeQueda])

  return {
    estadoDoJogo,
    pecaAtual,
    sacolaDePecas,
    pecaHold,
    progressAtual,
    pontuacaoAtual,
    linhasCompletadas,
    pecasUsadas,
    isGameOver,
    timeToNextAccel,
    ghostPiece,
    isUnderAttack,
    handleKeyDown,
    setSendMove: (fn) => { sendMoveRef.current = fn },
    syncState: (state) => {
      // Sync state from server
      if (state.estadoDoJogo) setEstadoDoJogo(state.estadoDoJogo)
      if (state.pecaAtual) setPecaAtual(state.pecaAtual)
      if (state.pecaHold) setPecaHold(state.pecaHold)
    },
    handleRemoteMove: (move) => {
      // Handle remote move
      if (move.type === 'rotate') rotacionarPeca()
      else if (move.type === 'move') moverPeca(move.direction)
      else if (move.type === 'softDrop') cairPeca()
      else if (move.type === 'hardDrop') hardDrop()
      else if (move.type === 'hold') segurarPeca()
    },
    endGame: () => {
      setIsGameOver(true)
      isGameOverRef.current = true
      if (intervaloQuedaRef.current) clearInterval(intervaloQuedaRef.current)
      if (accTimerRef.current) clearInterval(accTimerRef.current)
    }
  }
}

