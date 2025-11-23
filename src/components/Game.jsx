import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import './Game.css'
import { useGameLogic } from '../hooks/useGameLogic'
import { PECAS, NUM_LINHAS, NUM_COLUNAS } from '../utils/constants'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function Game({ playerNames, roomId, isHost, onReturnToMenu }) {
  const [socket, setSocket] = useState(null)
  const [isOnline, setIsOnline] = useState(!!roomId)
  const [playerRole, setPlayerRole] = useState(isHost ? 'player1' : 'player2')
  
  const game1 = useGameLogic('player1', playerNames.player1 || 'Player 1', !isOnline || playerRole === 'player1')
  const game2 = useGameLogic('player2', playerNames.player2 || 'Player 2', !isOnline || playerRole === 'player2')

  useEffect(() => {
    if (roomId) {
      const newSocket = io(API_URL, {
        transports: ['websocket', 'polling']
      })

      newSocket.on('connect', () => {
        console.log('Connected to game server')
        setIsOnline(true)
      })

      newSocket.on('gameState', (data) => {
        // Sync game state from server
        if (data.player === 'player1' && playerRole === 'player1') {
          game1.syncState(data.state)
        } else if (data.player === 'player2' && playerRole === 'player2') {
          game2.syncState(data.state)
        }
      })

      newSocket.on('opponentMove', (data) => {
        // Handle opponent's moves
        const targetGame = data.player === 'player1' ? game1 : game2
        if (targetGame && data.move) {
          targetGame.handleRemoteMove(data.move)
        }
      })

      newSocket.on('gameOver', (data) => {
        game1.endGame()
        game2.endGame()
        setTimeout(() => {
          onReturnToMenu()
        }, 3000)
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
      }
    }
  }, [roomId, playerRole])

  // Send moves to server
  useEffect(() => {
    if (socket && isOnline) {
      const sendMove = (player, move) => {
        socket.emit('playerMove', {
          roomId,
          player: playerRole,
          move
        })
      }

      game1.setSendMove(sendMove)
      game2.setSendMove(sendMove)
    }
  }, [socket, isOnline, roomId, playerRole])

  const handleKeyDown = useCallback((e) => {
    if (isOnline) {
      // In online mode, only control your player
      const activeGame = playerRole === 'player1' ? game1 : game2
      activeGame.handleKeyDown(e)
    } else {
      // Local mode: both players
      game1.handleKeyDown(e)
      game2.handleKeyDown(e)
    }
  }, [isOnline, playerRole, game1, game2])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleKeyDown])

  return (
    <div className="game-container">
      <PlayerBoard 
        game={game1}
        playerName={playerNames.player1 || 'Player 1'}
        playerNum={1}
        isActive={!isOnline || playerRole === 'player1'}
        playerKey="player1"
      />
      <PlayerBoard 
        game={game2}
        playerName={playerNames.player2 || 'Player 2'}
        playerNum={2}
        isActive={!isOnline || playerRole === 'player2'}
        playerKey="player2"
      />
    </div>
  )
}

function PlayerBoard({ game, playerName, playerNum, isActive, playerKey }) {
  
  return (
    <div className={`player-game ${!isActive ? 'inactive' : ''} ${game.isUnderAttack ? 'under-attack' : ''}`} id={`${playerKey}-game`}>
      <div className="left-panel">
        <div className="player-container">
          <h3>PLAYER {playerNum}</h3>
          <div className="player-name">
            <div className="player-info">
              <div className="timer">
                Acelera em: <span id={`timer-${playerKey}`}>{game.timeToNextAccel}</span>s
              </div>
            </div>
            <input
              type="text"
              id={`${playerKey}-name-input`}
              value={playerName}
              placeholder={`Player ${playerNum}`}
              maxLength={15}
              readOnly
            />
          </div>
        </div>

        <div className="hold-container">
          <h3>HOLD</h3>
          <div id={`${playerKey}-hold-display`}>
            {game.pecaHold ? (
              <MiniPiece type={game.pecaHold} />
            ) : (
              <div className="hold-placeholder">
                Press {playerNum === 1 ? 'X' : '0'} to hold
              </div>
            )}
          </div>
        </div>

        <div className="score-container">
          <h3>SCORE</h3>
          <div className="score-display">
            <span id={`${playerKey}-current-score`}>{game.pontuacaoAtual.toLocaleString()}</span>
          </div>
          <div className="stats-display">
            <div className="stat-item">
              <span className="stat-label">Lines:</span>
              <span id={`${playerKey}-lines-cleared`}>{game.linhasCompletadas}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pieces:</span>
              <span id={`${playerKey}-pieces-used`}>{game.pecasUsadas}</span>
            </div>
          </div>
        </div>
      </div>

      <table id={`${playerKey}-tabuleiro-tetris`}>
        <tbody>
          {Array.from({ length: NUM_LINHAS }).map((_, i) => (
            <tr key={i}>
              {Array.from({ length: NUM_COLUNAS }).map((_, j) => {
                const cellValue = game.estadoDoJogo[i]?.[j] || 0
                const hasCurrentPiece = game.pecaAtual && 
                  game.pecaAtual.matriz.some((row, r) => 
                    row.some((cell, c) => 
                      cell === 1 && 
                      game.pecaAtual.linha + r === i && 
                      game.pecaAtual.coluna + c === j
                    )
                  )
                const hasGhost = game.ghostPiece && 
                  game.ghostPiece.matriz.some((row, r) => 
                    row.some((cell, c) => 
                      cell === 1 && 
                      game.ghostPiece.linha + r === i && 
                      game.ghostPiece.coluna + c === j
                    )
                  )

                let className = 'celula-vazia'
                if (cellValue && cellValue !== 0 && cellValue !== 'vazio') {
                  className = `bloco-${cellValue}`
                } else if (hasCurrentPiece && game.pecaAtual) {
                  className = `bloco-${game.pecaAtual.cor}`
                } else if (hasGhost) {
                  className = 'ghost'
                }

                return (
                  <td
                    key={j}
                    id={`${playerKey}-celula-${i}-${j}`}
                    className={className}
                  />
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="progress-container">
        <div className="progress-bar">
          <div
            id={`${playerKey}-progress-fill`}
            className="progress-fill"
            style={{ height: `${game.progressAtual}%` }}
          />
        </div>
        <div className="progress-text">
          <span id={`${playerKey}-progress-percentage`}>{game.progressAtual}%</span>
        </div>
      </div>

      <div id={`${playerKey}-next-pieces-container`}>
        <h3>PRÓXIMO</h3>
        <div id={`${playerKey}-next-queue`}>
          {game.sacolaDePecas.slice(-5).reverse().map((type, idx) => (
            <div key={idx} className="peca-preview">
              <MiniPiece type={type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MiniPiece({ type }) {
  const dadosDaPeca = PECAS[type]
  if (!dadosDaPeca) return null

  const matriz = dadosDaPeca.matriz
  const cor = dadosDaPeca.cor

  return (
    <table className="mini-peca-table">
      <tbody>
        {matriz.map((row, r) => (
          <tr key={r}>
            {row.map((cell, c) => (
              <td
                key={c}
                className={cell === 1 ? `bloco-${cor}` : 'celula-mini-vazia'}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default Game

