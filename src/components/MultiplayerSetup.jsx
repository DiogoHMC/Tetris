import { useState, useEffect } from 'react'
import './Menu.css'
import { MultiplayerClient } from '../utils/multiplayer'
import Lobby from './Lobby'

function MultiplayerSetup({ onStartGame, onBack }) {
  const [step, setStep] = useState('menu') // 'menu', 'create', 'join', 'lobby'
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [multiplayerClient, setMultiplayerClient] = useState(null)
  const [roomId, setRoomId] = useState(null)
  const [isHost, setIsHost] = useState(false)

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      alert('Por favor, insira seu nome')
      return
    }

    try {
      const client = new MultiplayerClient(
        null,
        playerName.trim(),
        null,
        null,
        (error) => {
          alert('Erro: ' + error.message)
        }
      )

      const newRoomId = await client.createRoom()
      setRoomId(newRoomId)
      setMultiplayerClient(client)
      setIsHost(true)
      setStep('lobby')
    } catch (error) {
      alert('Não foi possível criar a sala. Tente novamente.')
    }
  }

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      alert('Por favor, insira seu nome')
      return
    }
    if (!roomCode.trim()) {
      alert('Por favor, insira o código da sala')
      return
    }

    try {
      const client = new MultiplayerClient(
        roomCode.trim().toUpperCase(),
        playerName.trim(),
        null,
        null,
        (error) => {
          alert('Erro: ' + error.message)
        }
      )

      await client.joinRoom(roomCode.trim().toUpperCase())
      setRoomId(roomCode.trim().toUpperCase())
      setMultiplayerClient(client)
      setIsHost(false)
      setStep('lobby')
    } catch (error) {
      alert('Não foi possível entrar na sala. Verifique o código.')
    }
  }

  if (step === 'lobby') {
    return (
      <Lobby
        roomId={roomId}
        playerName={playerName}
        isHost={isHost}
        multiplayerClient={multiplayerClient}
        onStartGame={onStartGame}
        onBack={() => {
          if (multiplayerClient) {
            multiplayerClient.disconnect()
          }
          setStep('menu')
          setRoomId(null)
          setMultiplayerClient(null)
        }}
      />
    )
  }

  return (
    <div className="menu-container">
      <div className="setup-container">
        <h2>Multiplayer Online</h2>

        {step === 'menu' && (
          <>
            <div className="button-group">
              <button className="mode-button" onClick={() => setStep('create')}>
                Criar Sala
              </button>
              <button className="mode-button" onClick={() => setStep('join')}>
                Entrar na Sala
              </button>
              <button className="back-button" onClick={onBack}>
                Voltar
              </button>
            </div>
          </>
        )}

        {step === 'create' && (
          <>
            <p>Digite seu nome para criar uma sala</p>
            <div className="input-group">
              <label>Seu Nome:</label>
              <input
                type="text"
                placeholder="Seu Nome"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={15}
                autoFocus
              />
            </div>
            <div className="button-group">
              <button className="back-button" onClick={() => setStep('menu')}>
                Voltar
              </button>
              <button className="start-button" onClick={handleCreateRoom}>
                Criar Sala
              </button>
            </div>
          </>
        )}

        {step === 'join' && (
          <>
            <p>Digite o código da sala e seu nome</p>
            <div className="input-group">
              <label>Código da Sala:</label>
              <input
                type="text"
                placeholder="Código (4 caracteres)"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={4}
                style={{ textTransform: 'uppercase', letterSpacing: '0.5em', textAlign: 'center', fontSize: '24px', fontWeight: 'bold' }}
                autoFocus
              />
            </div>
            <div className="input-group">
              <label>Seu Nome:</label>
              <input
                type="text"
                placeholder="Seu Nome"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={15}
              />
            </div>
            <div className="button-group">
              <button className="back-button" onClick={() => setStep('menu')}>
                Voltar
              </button>
              <button className="start-button" onClick={handleJoinRoom}>
                Entrar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MultiplayerSetup

