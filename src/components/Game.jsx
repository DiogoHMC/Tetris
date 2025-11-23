import { useEffect, useRef, useState, useCallback } from 'react'
import './Game.css'
import { useGameLogic } from '../hooks/useGameLogic'
import { PECAS, NUM_LINHAS, NUM_COLUNAS } from '../utils/constants'
import { MultiplayerClient } from '../utils/multiplayer'

function Game({ playerNames, roomId, isHost, onReturnToMenu }) {
  const [multiplayerClient, setMultiplayerClient] = useState(null)
  const [isOnline, setIsOnline] = useState(!!roomId && roomId !== 'local')
  const [playerRole, setPlayerRole] = useState(isHost ? 'player1' : 'player2')
  
  const game1 = useGameLogic('player1', playerNames.player1 || 'Player 1', !isOnline || playerRole === 'player1')
  const game2 = useGameLogic('player2', playerNames.player2 || 'Player 2', !isOnline || playerRole === 'player2')

  useEffect(() => {
    if (roomId && roomId !== 'local') {
      const playerName = isHost ? playerNames.player1 : playerNames.player2
      const client = new MultiplayerClient(
        roomId,
        playerName,
        (move) => {
          // Handle opponent moves
          const targetGame = playerRole === 'player1' ? game2 : game1
          if (targetGame && move) {
            targetGame.handleRemoteMove(move)
          }
        },
        (data) => {
          console.log('Game started via multiplayer')
          setIsOnline(true)
        },
        (error) => {
          console.error('Multiplayer error:', error)
          alert('Conexão perdida. Retornando ao menu...')
          setTimeout(() => {
            onReturnToMenu()
          }, 2000)
        }
      )

      // Start polling for moves
      client.startPolling()
      setMultiplayerClient(client)
      setIsOnline(true)

      return () => {
        client.disconnect()
      }
    }
  }, [roomId, isHost, playerNames, playerRole, game1, game2, onReturnToMenu])

  // Send moves to server
  useEffect(() => {
    if (multiplayerClient && isOnline) {
      const sendMove = (player, move) => {
        multiplayerClient.sendMove(move)
      }

      game1.setSendMove(sendMove)
      game2.setSendMove(sendMove)
    }
  }, [multiplayerClient, isOnline, game1, game2])

  const saveLeaderboard = useCallback(() => {
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    const timestamp = new Date().toLocaleString()
    
    // Save both players
    const p1Name = playerNames.player1 || 'Player 1'
    const p2Name = playerNames.player2 || 'Player 2'
    
    leaderboard.push({
      nome: p1Name,
      pontuacao: game1.pontuacaoAtual,
      dataHora: timestamp
    })
    
    leaderboard.push({
      nome: p2Name,
      pontuacao: game2.pontuacaoAtual,
      dataHora: timestamp
    })
    
    leaderboard.sort((a, b) => b.pontuacao - a.pontuacao)
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard.slice(0, 10)))
  }, [playerNames, game1, game2])

  const handleKeyDown = useCallback((e) => {
    // ESC key to exit game
    if (e.key === 'Escape') {
      if (multiplayerClient) {
        multiplayerClient.disconnect()
      }
      // Save leaderboard before exiting
      saveLeaderboard()
      game1.endGame()
      game2.endGame()
      onReturnToMenu()
      return
    }

    if (isOnline) {
      // In online mode, only control your player
      const activeGame = playerRole === 'player1' ? game1 : game2
      activeGame.handleKeyDown(e)
    } else {
      // Local mode: both players
      game1.handleKeyDown(e)
      game2.handleKeyDown(e)
    }
  }, [isOnline, playerRole, game1, game2, multiplayerClient, onReturnToMenu, saveLeaderboard])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleKeyDown])

  // Check for game over and save leaderboard
  useEffect(() => {
    if (game1.isGameOver || game2.isGameOver) {
      // Save leaderboard when game ends
      saveLeaderboard()
      
      // Show game over message
      const losingPlayer = game1.isGameOver ? playerNames.player1 : playerNames.player2
      alert(`Game Over!\n${losingPlayer} perdeu!`)
      
      setTimeout(() => {
        if (multiplayerClient) {
          multiplayerClient.disconnect()
        }
        onReturnToMenu()
      }, 2000)
    }
  }, [game1.isGameOver, game2.isGameOver, saveLeaderboard, playerNames, multiplayerClient, onReturnToMenu])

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

