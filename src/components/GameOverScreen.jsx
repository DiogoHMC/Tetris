import './GameOverScreen.css'

export function GameOverScreen({ winner, winnerScore, onReturnToMenu }) {
  return (
    <div className="game-over-overlay">
      <div className="game-over-container">
        <h1 className="game-over-title">🎮 GAME OVER 🎮</h1>
        
        <div className="winner-info">
          <h2 className="winner-name">{winner} Venceu!</h2>
          <div className="winner-score">
            <span className="score-label">Pontuação Final:</span>
            <span className="score-value">{winnerScore.toLocaleString()}</span>
          </div>
        </div>

        <button className="btn-back-to-lobby" onClick={onReturnToMenu}>
          Voltar ao Lobby
        </button>
      </div>
    </div>
  )
}
