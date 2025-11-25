import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import './MultiplayerMenu.css'
import logo from '/clashoftetris.png'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function MultiplayerMenu({ onStartGame, onBack }) {
  const [showCreateRoom, setShowCreateRoom] = useState(false)
  const [showJoinRoom, setShowJoinRoom] = useState(false)
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')
  const [joinRoomId, setJoinRoomId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(API_URL, {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      console.log('Connected to multiplayer server')
    })

    newSocket.on('roomCreated', (data) => {
      setRoomId(data.roomId)
    })

    newSocket.on('roomJoined', (data) => {
      setRoomId(data.roomId)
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
      alert('Please enter your name')
      return
    }
    if (socket) {
      socket.emit('createRoom', { playerName: player1Name.trim() })
      setShowCreateRoom(false)
    }
  }

  const handleJoinRoom = () => {
    if (!player2Name.trim()) {
      alert('Please enter your name')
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
      setShowJoinRoom(false)
    }
  }

  const handleStartGame = () => {
    if (socket && roomId) {
      socket.emit('startGame', { roomId })
    }
  }

  const handleBackClick = () => {
    setShowCreateRoom(false)
    setShowJoinRoom(false)
    setRoomId('')
    setPlayer1Name('')
    setPlayer2Name('')
    setJoinRoomId('')
    onBack()
  }

  return (
    <div className="multiplayer-menu-container">
      <img src={logo} alt="Clash of Tetris Logo" className="game-logo" />
      
      {!roomId ? (
        <div className="multiplayer-buttons">
          <button 
            className="multiplayer-btn create-btn"
            onClick={() => setShowCreateRoom(true)}
          >
            Criar Sala
          </button>
          <button 
            className="multiplayer-btn join-btn"
            onClick={() => setShowJoinRoom(true)}
          >
            Entrar na Sala
          </button>
          <button 
            className="multiplayer-btn back-btn"
            onClick={handleBackClick}
          >
            Voltar
          </button>
        </div>
      ) : (
        <div className="room-waiting">
          <div className="room-info">
            <h2>Sala Criada!</h2>
            <p>Sala ID: <strong>{roomId}</strong></p>
            <p>Compartilhe este ID com seu amigo para que ele entre na sala.</p>
          </div>
          <button 
            className="multiplayer-btn start-btn"
            onClick={handleStartGame}
          >
            Iniciar Jogo
          </button>
          <button 
            className="multiplayer-btn back-btn"
            onClick={handleBackClick}
          >
            Voltar
          </button>
        </div>
      )}

      {showCreateRoom && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Criar Sala</h2>
            <input
              type="text"
              placeholder="Seu Nome"
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              maxLength={15}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateRoom()}
            />
            <div className="modal-buttons">
              <button onClick={handleCreateRoom} className="btn-confirm">Criar</button>
              <button onClick={() => setShowCreateRoom(false)} className="btn-cancel">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {showJoinRoom && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Entrar na Sala</h2>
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
              onKeyPress={(e) => e.key === 'Enter' && handleJoinRoom()}
            />
            <div className="modal-buttons">
              <button onClick={handleJoinRoom} className="btn-confirm">Entrar</button>
              <button onClick={() => setShowJoinRoom(false)} className="btn-cancel">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MultiplayerMenu
