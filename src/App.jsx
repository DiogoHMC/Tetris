import { useState } from 'react'
import Menu from './components/Menu'
import Game from './components/Game'
import NameEntryPage from './components/NameEntryPage'
import MultiplayerMenu from './components/MultiplayerMenu'

function App() {
  const [gameState, setGameState] = useState('menu') // 'menu', 'multiplayerMenu', 'nameEntry', or 'game'
  const [playerNames, setPlayerNames] = useState({ player1: '', player2: '' })
  const [roomId, setRoomId] = useState(null)
  const [isHost, setIsHost] = useState(false)

  const startGame = (names, room, host) => {
    setPlayerNames(names)
    setRoomId(room)
    setIsHost(host)
    setGameState('game')
  }

  const requestLocalStart = () => {
    // show name entry page before starting the game
    setGameState('nameEntry')
  }

  const showMultiplayer = () => {
    // show multiplayer menu
    setGameState('multiplayerMenu')
  }

  const returnToMenu = () => {
    setGameState('menu')
    setRoomId(null)
    setIsHost(false)
  }

  return (
    <>
      {gameState === 'menu' ? (
        <Menu onStartGame={startGame} onRequestLocalStart={requestLocalStart} onShowMultiplayer={showMultiplayer} />
      ) : gameState === 'multiplayerMenu' ? (
        <MultiplayerMenu onStartGame={startGame} onBack={() => setGameState('menu')} />
      ) : gameState === 'nameEntry' ? (
        <NameEntryPage
          defaultNames={playerNames}
          onConfirm={(p1, p2) => startGame({ player1: p1, player2: p2 }, null, true)}
          onCancel={() => setGameState('menu')}
        />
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

