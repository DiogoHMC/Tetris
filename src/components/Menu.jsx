import { useState, useEffect, useCallback } from 'react'
import './Menu.css'
import logo from '/clashoftetris.png'
import { MultiplayerClient } from '../utils/multiplayer'

function Menu({ onStartGame }) {
  const [showPopup, setShowPopup] = useState(false)
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')
  const [leaderboard, setLeaderboard] = useState([])
  const [roomId, setRoomId] = useState('')
  const [joinRoomId, setJoinRoomId] = useState('')
  const [multiplayerClient, setMultiplayerClient] = useState(null)

  useEffect(() => {
    // Load leaderboard from localStorage
    const savedLeaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    setLeaderboard(savedLeaderboard)
  }, [])

  const handleCreateRoom = async () => {
    if (!player1Name.trim()) {
      alert('Por favor, insira o nome do Jogador 1')
      return
    }
    
    try {
      const client = new MultiplayerClient(
        null,
        player1Name.trim(),
        null,
        (data) => {
          onStartGame(
            { player1: data.player1Name, player2: data.player2Name },
            client.roomId,
            true
          )
        },
        (error) => {
          alert('Erro: ' + error.message)
        }
      )
      
      const newRoomId = await client.createRoom()
      setRoomId(newRoomId)
      setMultiplayerClient(client)
      setShowPopup(true)
    } catch (error) {
      alert('Não foi possível criar a sala. Tente novamente.')
    }
  }

  const handleJoinRoom = async () => {
    if (!player2Name.trim()) {
      alert('Por favor, insira o nome do Jogador 2')
      return
    }
    if (!joinRoomId.trim()) {
      alert('Por favor, insira o ID da Sala')
      return
    }
    
    try {
      const client = new MultiplayerClient(
        joinRoomId.trim(),
        player2Name.trim(),
        null,
        (data) => {
          onStartGame(
            { player1: data.player1Name, player2: data.player2Name },
            client.roomId,
            false
          )
        },
        (error) => {
          alert('Erro: ' + error.message)
        }
      )
      
      await client.joinRoom(joinRoomId.trim())
      setRoomId(joinRoomId.trim())
      setMultiplayerClient(client)
      setShowPopup(true)
    } catch (error) {
      alert('Não foi possível entrar na sala. Verifique o ID da sala.')
    }
  }

  const handleStartLocal = () => {
    // Show popup to enter names for local game
    setShowPopup(true)
    setRoomId('local') // Mark as local game
  }

  const handleConfirmLocalNames = () => {
    const p1 = player1Name.trim() || 'Player 1'
    const p2 = player2Name.trim() || 'Player 2'
    setShowPopup(false)
    onStartGame(
      { player1: p1, player2: p2 },
      null,
      true
    )
  }

  const handleConfirmNames = async () => {
    if (!multiplayerClient || !roomId || roomId === 'local') {
      return
    }
    
    try {
      // Try to start game, will poll until both players ready
      const checkGameStart = async () => {
        const started = await multiplayerClient.startGame()
        if (!started) {
          // Not started yet, check again in 500ms
          setTimeout(checkGameStart, 500)
        }
      }
      checkGameStart()
    } catch (error) {
      alert('Erro ao iniciar o jogo: ' + error.message)
    }
  }

  return (
    <div className="menu-container">
      <img src={logo} alt="Clash of Tetris Logo" className="game-logo" />

      <div className="menu-buttons">
        <button id="start-button" onClick={handleStartLocal}>
          Jogar Local (2 Jogadores)
        </button>
        
        <div className="multiplayer-section">
          <h3>Multiplayer Online</h3>
          <div className="multiplayer-controls">
            <div className="control-group">
              <input
                type="text"
                placeholder="Seu Nome"
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                maxLength={15}
              />
              <button onClick={handleCreateRoom}>Criar Sala</button>
            </div>
            <div className="control-group">
              <input
                type="text"
                placeholder="ID da Sala"
                value={joinRoomId}
                onChange={(e) => setJoinRoomId(e.target.value)}
                maxLength={10}
              />
              <input
                type="text"
                placeholder="Seu Nome"
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                maxLength={15}
              />
              <button onClick={handleJoinRoom}>Entrar na Sala</button>
            </div>
          </div>
          {roomId && (
            <div className="room-info">
              <p>Sala ID: <strong>{roomId}</strong></p>
              <p>Compartilhe este ID com seu amigo!</p>
            </div>
          )}
        </div>
      </div>

      <div id="leaderboard">
        <h2>Leaderboard</h2>
        <table id="leaderboard-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Pontuação</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, index) => (
              <tr key={index}>
                <td>{entry.nome}</td>
                <td>{entry.pontuacao}</td>
                <td>{entry.dataHora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPopup && (
        <div className="popup" id="name-popup">
          <div className="popup-content">
            <h2>Nome dos Jogadores</h2>
            <input
              type="text"
              id="player1-name"
              placeholder="Nome do Jogador 1"
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              maxLength={15}
              required
            />
            <input
              type="text"
              id="player2-name"
              placeholder="Nome do Jogador 2"
              value={player2Name}
              onChange={(e) => setPlayer2Name(e.target.value)}
              maxLength={15}
              required
            />
            {roomId === 'local' ? (
              <button id="confirm-names" onClick={handleConfirmLocalNames}>
                Começar
              </button>
            ) : (
              <button id="confirm-names" onClick={handleConfirmNames}>
                Começar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Menu

