import { useState } from 'react'
import './NameEntryPage.css'

export default function NameEntryPage({ onConfirm, onCancel, defaultNames = {} }) {
  const [p1, setP1] = useState(defaultNames.player1 || '')
  const [p2, setP2] = useState(defaultNames.player2 || '')

  const handleConfirm = () => {
    const name1 = p1.trim() || 'Player 1'
    const name2 = p2.trim() || 'Player 2'
    onConfirm(name1, name2)
  }

  return (
    <div className="name-entry-overlay">
      <div className="name-entry-card">
        <h2>Insira os nomes dos jogadores</h2>
        <div className="inputs">
          <label>
            Jogador 1
            <input value={p1} onChange={(e) => setP1(e.target.value)} maxLength={15} />
          </label>
          <label>
            Jogador 2
            <input value={p2} onChange={(e) => setP2(e.target.value)} maxLength={15} />
          </label>
        </div>
        <div className="buttons">
          <button className="btn-cancel" onClick={onCancel}>Cancelar</button>
          <button className="btn-confirm" onClick={handleConfirm}>Começar Jogo</button>
        </div>
      </div>
    </div>
  )
}
