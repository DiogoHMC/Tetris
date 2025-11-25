import { useState, useEffect } from 'react'
import './Menu.css'
import logo from '/clashoftetris.png'

function Menu({ onStartGame, onRequestLocalStart, onShowMultiplayer }) {
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    // Load leaderboard from localStorage
    const savedLeaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []
    setLeaderboard(savedLeaderboard)
  }, [])

  const handleStartLocal = () => {
    // Ask App to show pre-start name entry page
    if (onRequestLocalStart) onRequestLocalStart()
  }

  return (
    <div className="menu-container">
      <img src={logo} alt="Clash of Tetris Logo" className="game-logo" />

      <div className="menu-buttons">
        <button id="start-button" onClick={handleStartLocal}>
          Jogar Local (2 Jogadores)
        </button>
        <button id="multiplayer-button" onClick={onShowMultiplayer}>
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

export default Menu

