// src/components/Game.jsx

import { useEffect, useRef, useState } from "react"
import MultiplayerClient from "../utils/multiplayer"

function Game({ onBack, multiplayerConfig }) {
  const game1Ref = useRef(null)
  const game2Ref = useRef(null)

  const [client, setClient] = useState(null)
  const [isOnline, setIsOnline] = useState(false)

  useEffect(() => {
    if (!multiplayerConfig?.online) return

    const { roomId, playerRole, playerName } = multiplayerConfig

    const c = new MultiplayerClient(roomId, playerName, playerRole, {
      onOpponentMove: (moveObj) => {
        const move = moveObj.move
        const target = playerRole === "player1" ? game2Ref.current : game1Ref.current
        target?.handleRemoteMove(move)
      },
      onGameStart: () => setIsOnline(true)
    })

    setClient(c)
    c.startPolling()

    return () => c.stop()
  }, [])

  function handleLocalMove(move) {
    if (!isOnline || !client) return
    client.sendMove(move)
  }

  return (
    <div className="game-container">
      <h2>Clash of Tetris</h2>

      <div className="boards">
        <div>
          <h3>Você</h3>
          <TetrisBoard ref={game1Ref} onLocalMove={handleLocalMove} />
        </div>

        <div>
          <h3>Oponente</h3>
          <TetrisBoard ref={game2Ref} isOpponent />
        </div>
      </div>

      <button onClick={onBack}>Sair</button>
    </div>
  )
}

export default Game
