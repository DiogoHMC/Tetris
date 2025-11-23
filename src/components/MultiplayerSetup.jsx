// src/components/MultiplayerSetup.jsx

import { useState } from "react"
import MultiplayerClient from "../utils/multiplayer"

function MultiplayerSetup({ onStartGame, onBack }) {
  const [roomId, setRoomId] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [client, setClient] = useState(null)
  const [isLobby, setIsLobby] = useState(false)
  const [playerRole, setPlayerRole] = useState(null)
  const [players, setPlayers] = useState([])

  async function handleJoin(role) {
    if (!roomId || !playerName) return alert("Preencha tudo!")

    const c = new MultiplayerClient(roomId, playerName, role, {
      onOpponentJoined: (players) => setPlayers(players),
      onGameStart: (data) => {
        c.stop()
        onStartGame({ online: true, roomId, playerRole: role, playerName })
      }
    })

    const response = await c.joinRoom()

    if (response.error) {
      alert(response.error)
      return
    }

    setClient(c)
    setIsLobby(true)
    setPlayerRole(role)
  }

  async function handleStartGame() {
    if (!client) return
    await client.startGame()
  }

  return (
    <div className="menu-container">
      {!isLobby && (
        <>
          <h2>Multiplayer</h2>

          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="ID da sala"
          />

          <input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Seu nome"
          />

          <button onClick={() => handleJoin("player1")}>Criar Sala (Player 1)</button>
          <button onClick={() => handleJoin("player2")}>Entrar na Sala (Player 2)</button>

          <button onClick={onBack}>Voltar</button>
        </>
      )}

      {isLobby && (
        <>
          <h2>Sala: {roomId}</h2>
          <p>Você entrou como: {playerRole}</p>

          <h3>Jogadores conectados:</h3>
          <ul>
            {players.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>

          {playerRole === "player1" ? (
            <button onClick={handleStartGame}>Iniciar Jogo</button>
          ) : (
            <p>Aguardando o Player 1 iniciar...</p>
          )}

          <button onClick={onBack}>Sair</button>
        </>
      )}
    </div>
  )
}

export default MultiplayerSetup
