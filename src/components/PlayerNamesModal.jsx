import { useState } from 'react'
import './PlayerNamesModal.css'

export function PlayerNamesModal({ onConfirm, onCancel }) {
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')

  const handleConfirm = () => {
    const p1 = player1Name.trim() || 'Player 1'
    const p2 = player2Name.trim() || 'Player 2'
    onConfirm(p1, p2)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleConfirm()
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Nome dos Jogadores</h2>
        <div className="modal-inputs">
          <div className="input-group">
            <label htmlFor="player1">Jogador 1</label>
            <input
              id="player1"
              type="text"
              placeholder="Digite o nome"
              maxLength={15}
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>
          <div className="input-group">
            <label htmlFor="player2">Jogador 2</label>
            <input
              id="player2"
              type="text"
              placeholder="Digite o nome"
              maxLength={15}
              value={player2Name}
              onChange={(e) => setPlayer2Name(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>
        <div className="modal-buttons">
          <button className="btn-cancel" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-confirm" onClick={handleConfirm}>
            Começar Jogo
          </button>
        </div>
      </div>
    </div>
  )
}
