import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import './Menu.css'
import logo from '/clashoftetris.png'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function Menu({ onStartGame }) {
  const [showPopup, setShowPopup] = useState(false)
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')
  const [leaderboard, setLeaderboard] = useState([])
  const [roomId, setRoomId] = useState('')
  const [joinRoomId, setJoinRoomId] = useState('')
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    // Load leaderboard from localStorage
    const savedLeaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    setLeaderboard(savedLeaderboard)

    // Initialize socket connection
    const newSocket = io(API_URL, {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      console.log('Connected to server')
    })

    newSocket.on('roomCreated', (data) => {
      setRoomId(data.roomId)
      setShowPopup(true)
    })

    newSocket.on('roomJoined', (data) => {
      setRoomId(data.roomId)
      setShowPopup(true)
    })

    newSocket.on('gameStart', (data) => {
      onStartGame(
        { player1: data.player1Name, player2: data.player2Name },
        data.roomId,
        data.isHost
      )
    })

    newSocket.on('error', (error) => {
      alert(error.message || 'An error occurred')
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [onStartGame])

  const handleCreateRoom = () => {
    if (!player1Name.trim()) {
      alert('Please enter Player 1 name')
      return
    }
    if (socket) {
      socket.emit('createRoom', { playerName: player1Name.trim() })
    }
  }

  const handleJoinRoom = () => {
    if (!player2Name.trim()) {
      alert('Please enter Player 2 name')
      return
    }
    if (!joinRoomId.trim()) {
      alert('Please enter Room ID')
      return
    }
    if (socket) {
      socket.emit('joinRoom', { 
        roomId: joinRoomId.trim(), 
        playerName: player2Name.trim() 
      })
    }
  }

  const handleStartLocal = () => {
    const p1 = player1Name.trim() || 'Player 1'
    const p2 = player2Name.trim() || 'Player 2'
    onStartGame(
      { player1: p1, player2: p2 },
      null,
      true
    )
  }

  const handleConfirmNames = () => {
    if (socket && roomId) {
      socket.emit('startGame', { roomId })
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

      {showPopup && roomId && (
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
            <button id="confirm-names" onClick={handleConfirmNames}>
              Começar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Menu

