import { useState, useEffect } from 'react'
import './Menu.css'
import logo from '/clashoftetris.png'
import LocalGameSetup from './LocalGameSetup'
import MultiplayerSetup from './MultiplayerSetup'

function MainMenu({ onStartGame }) {
  const [mode, setMode] = useState(null) // null, 'local', or 'multiplayer'
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    // Load leaderboard from localStorage
    const savedLeaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    setLeaderboard(savedLeaderboard)
  }, [])

  if (mode === 'local') {
    return <LocalGameSetup onStartGame={onStartGame} onBack={() => setMode(null)} />
  }

  if (mode === 'multiplayer') {
    return <MultiplayerSetup onStartGame={onStartGame} onBack={() => setMode(null)} />
  }

  return (
    <div className="menu-container">
      <img src={logo} alt="Clash of Tetris Logo" className="game-logo" />

      <div className="menu-buttons">
        <button className="mode-button" onClick={() => setMode('local')}>
          Local
        </button>
        <button className="mode-button" onClick={() => setMode('multiplayer')}>
          Multiplayer
        </button>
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
    </div>
  )
}

export default MainMenu

