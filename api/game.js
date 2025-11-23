// Vercel Serverless Function for multiplayer game
// Uses in-memory storage (will reset on cold start, but works for demo)

const rooms = new Map()

function generateRoomId() {
  // Generate 4 character code (letters and numbers)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Clean up old rooms (older than 1 hour)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [roomId, room] of rooms.entries()) {
      if (room.createdAt && now - room.createdAt > 3600000) {
        rooms.delete(roomId)
      }
    }
  }, 60000) // Check every minute
}

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version')

  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  // Parse body for POST requests
  if (req.method === 'POST' && typeof req.body === 'string') {
    try {
      req.body = JSON.parse(req.body)
    } catch (e) {
      // Body might already be parsed
    }
  }

  const { action } = req.query || {}

  try {
    switch (action) {
      case 'createRoom':
        return handleCreateRoom(req, res)
      case 'joinRoom':
        return handleJoinRoom(req, res)
      case 'startGame':
        return handleStartGame(req, res)
      case 'playerMove':
        return handlePlayerMove(req, res)
      case 'getRoomState':
        return handleGetRoomState(req, res)
      case 'poll':
        return handlePoll(req, res)
      default:
        return res.status(400).json({ error: 'Invalid action' })
    }
  } catch (error) {
    console.error('Error:', error)
    return res.status(500).json({ error: error.message })
  }
}

function handleCreateRoom(req, res) {
  const { playerName } = req.body
  if (!playerName) {
    return res.status(400).json({ error: 'Player name required' })
  }

  const roomId = generateRoomId()
  rooms.set(roomId, {
    player1: { name: playerName, ready: false },
    player2: null,
    gameStarted: false,
    createdAt: Date.now(),
    moves: [],
    lastPoll: Date.now()
  })

  return res.json({ roomId, success: true })
}

function handleJoinRoom(req, res) {
  const { roomId, playerName } = req.body || {}
  if (!roomId || !playerName) {
    return res.status(400).json({ error: 'Room ID and player name required' })
  }

  const room = rooms.get(roomId.toUpperCase())
  if (!room) {
    return res.status(404).json({ error: 'Room not found' })
  }

  if (room.player2) {
    return res.status(400).json({ error: 'Room is full' })
  }

  room.player2 = { name: playerName, ready: false }
  room.lastPoll = Date.now()

  return res.json({ roomId: roomId.toUpperCase(), success: true })
}

function handleStartGame(req, res) {
  const { roomId, playerName } = req.body || {}
  if (!roomId) {
    return res.status(400).json({ error: 'Room ID required' })
  }

  const room = rooms.get(roomId.toUpperCase())
  if (!room || !room.player1 || !room.player2) {
    return res.status(400).json({ error: 'Room not ready' })
  }

  // Mark player as ready
  if (room.player1.name === playerName) {
    room.player1.ready = true
  } else if (room.player2.name === playerName) {
    room.player2.ready = true
  }

  // If host (player1) clicks start and both players are in room, mark both as ready and start
  const isHost = room.player1.name === playerName
  if (isHost && room.player1 && room.player2 && !room.gameStarted) {
    room.player1.ready = true
    room.player2.ready = true
    room.gameStarted = true
    room.lastPoll = Date.now()
    return res.json({
      success: true,
      gameStarted: true,
      player1Name: room.player1.name,
      player2Name: room.player2.name
    })
  }

  // Start game when both are ready
  if (room.player1.ready && room.player2.ready && !room.gameStarted) {
    room.gameStarted = true
    room.lastPoll = Date.now()
    return res.json({
      success: true,
      gameStarted: true,
      player1Name: room.player1.name,
      player2Name: room.player2.name
    })
  }

  return res.json({ 
    success: true, 
    waiting: true,
    player1Ready: room.player1.ready || false,
    player2Ready: room.player2.ready || false
  })
}

function handlePlayerMove(req, res) {
  const { roomId, player, move } = req.body || {}
  if (!roomId || !player || !move) {
    return res.status(400).json({ error: 'Invalid request' })
  }

  const room = rooms.get(roomId.toUpperCase())
  if (!room || !room.gameStarted) {
    return res.status(400).json({ error: 'Game not started' })
  }

  // Store move
  if (!room.moves) room.moves = []
  room.moves.push({
    player,
    move,
    timestamp: Date.now()
  })
  room.lastPoll = Date.now()

  return res.json({ success: true })
}

function handleGetRoomState(req, res) {
  const { roomId } = req.query
  if (!roomId) {
    return res.status(400).json({ error: 'Room ID required' })
  }

  const room = rooms.get(roomId.toUpperCase())
  if (!room) {
    return res.status(404).json({ error: 'Room not found' })
  }

  return res.json({
    room: {
      player1: room.player1,
      player2: room.player2,
      gameStarted: room.gameStarted
    }
  })
}

function handlePoll(req, res) {
  const { roomId, player, lastMoveTime } = req.query
  if (!roomId) {
    return res.status(400).json({ error: 'Room ID required' })
  }

  const room = rooms.get(roomId.toUpperCase())
  if (!room) {
    return res.status(404).json({ error: 'Room not found' })
  }

  room.lastPoll = Date.now()

  // Get new moves since lastPoll
  const lastTime = lastMoveTime ? parseInt(lastMoveTime) : 0
  const newMoves = (room.moves || []).filter(
    m => m.timestamp > lastTime && m.player !== player
  )

  return res.json({
    moves: newMoves,
    roomState: {
      player1: room.player1,
      player2: room.player2,
      gameStarted: room.gameStarted
    }
  })
}
