import { useState, useEffect } from 'react'
import './Menu.css'

function Lobby({ roomId, playerName, isHost, multiplayerClient, onStartGame, onBack }) {
  const [roomState, setRoomState] = useState(null)
  const [polling, setPolling] = useState(false)

  useEffect(() => {
    if (!multiplayerClient || !roomId) return

    // Poll for room state and game start
    const pollRoomState = async () => {
      try {
        const response = await fetch(`/api/game?action=getRoomState&roomId=${roomId.toUpperCase()}`)
        const data = await response.json()
        if (data.room) {
          setRoomState(data.room)
          
          // If game started and both players are ready, start the game
          if (data.room.gameStarted && data.room.player1 && data.room.player2) {
            onStartGame(
              {
                player1: data.room.player1.name,
                player2: data.room.player2.name
              },
              roomId,
              isHost
            )
          }
        }
      } catch (error) {
        console.error('Error polling room state:', error)
      }
    }

    // Poll every 500ms
    const interval = setInterval(pollRoomState, 500)
    pollRoomState() // Initial poll

    return () => clearInterval(interval)
  }, [roomId, multiplayerClient, isHost, onStartGame])

  // Mark player as ready when entering lobby
  useEffect(() => {
    if (multiplayerClient && roomId && playerName) {
      const markReady = async () => {
        try {
          await fetch(`/api/game?action=startGame`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ roomId: roomId.toUpperCase(), playerName })
          })
        } catch (error) {
          console.error('Error marking ready:', error)
        }
      }
      markReady()
    }
  }, [multiplayerClient, roomId, playerName])

  const handleStartGame = async () => {
    if (!isHost) {
      alert('Apenas o host pode iniciar o jogo')
      return
    }

    if (!roomState?.player1 || !roomState?.player2) {
      alert('Aguardando o segundo jogador...')
      return
    }

    try {
      // Host starts the game
      const response = await fetch(`/api/game?action=startGame`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: roomId.toUpperCase(), playerName })
      })
      const data = await response.json()
      
      if (data.gameStarted) {
        // Game started, will be handled by polling
        // The polling effect will detect gameStarted and call onStartGame
      }
    } catch (error) {
      alert('Erro ao iniciar o jogo: ' + error.message)
    }
  }

  const player1Name = roomState?.player1?.name || (isHost ? playerName : 'Aguardando...')
  const player2Name = roomState?.player2?.name || (!isHost ? playerName : 'Aguardando...')
  const bothReady = roomState?.player1 && roomState?.player2

  return (
    <div className="menu-container">
      <div className="lobby-container">
        <h2>Sala: {roomId}</h2>
        
        <div className="lobby-info">
          <div className="player-card">
            <h3>Jogador 1</h3>
            <p className="player-name">{player1Name}</p>
            {roomState?.player1 && <span className="status ready">✓ Pronto</span>}
          </div>

          <div className="player-card">
            <h3>Jogador 2</h3>
            <p className="player-name">{player2Name}</p>
            {roomState?.player2 && <span className="status ready">✓ Pronto</span>}
            {!roomState?.player2 && <span className="status waiting">Aguardando...</span>}
          </div>
        </div>

        {isHost && (
          <div className="lobby-actions">
            <p className="room-code">Compartilhe este código: <strong>{roomId}</strong></p>
            <button
              className="start-button"
              onClick={handleStartGame}
              disabled={!bothReady}
            >
              {bothReady ? 'Começar Jogo' : 'Aguardando Jogador 2...'}
            </button>
          </div>
        )}

        {!isHost && (
          <div className="lobby-actions">
            <p>Aguardando o host iniciar o jogo...</p>
            {bothReady && <p className="ready-message">✓ Ambos os jogadores prontos!</p>}
          </div>
        )}

        <button className="back-button" onClick={onBack}>
          Sair da Sala
        </button>
      </div>
    </div>
  )
}

export default Lobby

