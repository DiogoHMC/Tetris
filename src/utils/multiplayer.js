// src/game/multiplayer.js

export default class MultiplayerClient {
  constructor(roomId, playerName, playerRole, {
    onGameStart,
    onOpponentMove,
    onOpponentJoined,
    onSyncState
  }) {
    this.roomId = roomId
    this.playerName = playerName
    this.playerRole = playerRole
    this.onGameStart = onGameStart
    this.onOpponentMove = onOpponentMove
    this.onOpponentJoined = onOpponentJoined
    this.onSyncState = onSyncState

    this.pollInterval = null
    this.lastTimestamp = 0
    this.stopped = false
  }

  async joinRoom() {
    const res = await fetch("/api/multiplayer/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: this.roomId,
        playerName: this.playerName,
        playerRole: this.playerRole
      })
    })

    return await res.json()
  }

  async startGame() {
    await fetch("/api/multiplayer/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId: this.roomId })
    })
  }

  async sendMove(move) {
    await fetch("/api/multiplayer/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: this.roomId,
        player: this.playerRole,
        move
      })
    })
  }

  startPolling() {
    if (this.pollInterval) return

    this.pollInterval = setInterval(async () => {
      if (this.stopped) return

      const res = await fetch(`/api/multiplayer/state?roomId=${this.roomId}`)
      const data = await res.json()

      if (!data) return

      // Verifica jogador oponente
      if (data.players && data.players.length === 2) {
        this.onOpponentJoined && this.onOpponentJoined(data.players)
      }

      // Início do jogo
      if (data.started) {
        this.onGameStart && this.onGameStart(data)
      }

      // Movimentos novos
      if (Array.isArray(data.moves)) {
        const newMoves = data.moves.filter(m => m.timestamp > this.lastTimestamp)
        newMoves.forEach(m => {
          this.onOpponentMove && this.onOpponentMove(m)
          this.lastTimestamp = m.timestamp
        })
      }

      // Sincronização de board (opcional)
      if (data.boards) {
        this.onSyncState && this.onSyncState(data.boards)
      }

    }, 300)
  }

  stop() {
    this.stopped = true
    if (this.pollInterval) clearInterval(this.pollInterval)
    this.pollInterval = null
  }
}
