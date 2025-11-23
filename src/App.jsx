import { useState } from 'react'
import MainMenu from './components/MainMenu'
import Game from './components/Game'

function App() {
  const [gameState, setGameState] = useState('menu') // 'menu' or 'game'
  const [playerNames, setPlayerNames] = useState({ player1: '', player2: '' })
  const [roomId, setRoomId] = useState(null)
  const [isHost, setIsHost] = useState(false)

  const startGame = (names, room, host) => {
    setPlayerNames(names)
    setRoomId(room)
    setIsHost(host)
    setGameState('game')
  }

  const returnToMenu = () => {
    setGameState('menu')
    setRoomId(null)
    setIsHost(false)
  }

  return (
    <>
      {gameState === 'menu' ? (
        <MainMenu onStartGame={startGame} />
      ) : (
        <Game 
          playerNames={playerNames} 
          roomId={roomId}
          isHost={isHost}
          onReturnToMenu={returnToMenu}
        />
      )}
    </>
  )
}

export default App

