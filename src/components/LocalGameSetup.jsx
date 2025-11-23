import { useState } from 'react'
import './Menu.css'

function LocalGameSetup({ onStartGame, onBack }) {
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')

  const handleStart = () => {
    const p1 = player1Name.trim() || 'Player 1'
    const p2 = player2Name.trim() || 'Player 2'
    onStartGame(
      { player1: p1, player2: p2 },
      null,
      true
    )
  }

  return (
    <div className="menu-container">
      <div className="setup-container">
        <h2>Jogo Local</h2>
        <p>Digite os nomes dos jogadores</p>
        
        <div className="input-group">
          <label>Jogador 1:</label>
          <input
            type="text"
            placeholder="Nome do Jogador 1"
            value={player1Name}
            onChange={(e) => setPlayer1Name(e.target.value)}
            maxLength={15}
            autoFocus
          />
        </div>

        <div className="input-group">
          <label>Jogador 2:</label>
          <input
            type="text"
            placeholder="Nome do Jogador 2"
            value={player2Name}
            onChange={(e) => setPlayer2Name(e.target.value)}
            maxLength={15}
          />
        </div>

        <div className="button-group">
          <button className="back-button" onClick={onBack}>
            Voltar
          </button>
          <button className="start-button" onClick={handleStart}>
            Começar
          </button>
        </div>
      </div>
    </div>
  )
}

export default LocalGameSetup

