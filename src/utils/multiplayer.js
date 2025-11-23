// Multiplayer client using HTTP polling (for Vercel serverless functions)

const API_BASE = '/api/game'

export class MultiplayerClient {
  constructor(roomId, playerName, onMove, onGameStart, onError) {
    this.roomId = roomId
    this.playerName = playerName
    this.onMove = onMove
    this.onGameStart = onGameStart
    this.onError = onError
    this.pollInterval = null
    this.lastMoveTime = 0
    this.isPolling = false
  }

  async createRoom() {
    try {
      const response = await fetch(`${API_BASE}?action=createRoom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: this.playerName })
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      return data.roomId.toUpperCase()
    } catch (error) {
      this.onError?.(error)
      throw error
    }
  }

  async joinRoom(roomId) {
    try {
      const roomIdUpper = roomId.toUpperCase()
      const response = await fetch(`${API_BASE}?action=joinRoom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: roomIdUpper, playerName: this.playerName })
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      this.roomId = roomIdUpper
      return true
    } catch (error) {
      this.onError?.(error)
      throw error
    }
  }

  async startGame() {
    try {
      const response = await fetch(`${API_BASE}?action=startGame`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: this.roomId.toUpperCase(), playerName: this.playerName })
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      
      if (data.gameStarted) {
        this.onGameStart?.(data)
        this.startPolling()
        return true
      }
      return false // Still waiting
    } catch (error) {
      this.onError?.(error)
      throw error
    }
  }

  async sendMove(move) {
    try {
      await fetch(`${API_BASE}?action=playerMove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: this.roomId.toUpperCase(),
          player: this.playerName,
          move
        })
      })
    } catch (error) {
      console.error('Error sending move:', error)
    }
  }

  startPolling() {
    if (this.isPolling) return
    this.isPolling = true
    
    this.pollInterval = setInterval(async () => {
      try {
        const response = await fetch(
          `${API_BASE}?action=poll&roomId=${this.roomId.toUpperCase()}&player=${this.playerName}&lastMoveTime=${this.lastMoveTime}`
        )
        if (!response.ok) {
          console.error('Poll error:', response.status)
          return
        }
        const data = await response.json()
        
        if (data.error) {
          console.error('Poll error:', data.error)
          return
        }

        // Process new moves
        if (data.moves && data.moves.length > 0) {
          data.moves.forEach(moveData => {
            this.onMove?.(moveData.move)
            this.lastMoveTime = Math.max(this.lastMoveTime, moveData.timestamp)
          })
        }

        // Check if game started
        if (data.roomState?.gameStarted && !this.gameStarted) {
          this.gameStarted = true
        }
      } catch (error) {
        console.error('Poll error:', error)
      }
    }, 100) // Poll every 100ms for responsive gameplay
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval)
      this.pollInterval = null
    }
    this.isPolling = false
  }

  disconnect() {
    this.stopPolling()
  }
}

