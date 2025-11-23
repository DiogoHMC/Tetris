const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')

const app = express()
app.use(cors())

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST']
  }
})

const rooms = new Map()

function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('createRoom', ({ playerName }) => {
    const roomId = generateRoomId()
    rooms.set(roomId, {
      player1: { id: socket.id, name: playerName, ready: false },
      player2: null,
      gameStarted: false
    })
    
    socket.join(roomId)
    socket.emit('roomCreated', { roomId })
    console.log(`Room ${roomId} created by ${playerName}`)
  })

  socket.on('joinRoom', ({ roomId, playerName }) => {
    const room = rooms.get(roomId)
    
    if (!room) {
      socket.emit('error', { message: 'Room not found' })
      return
    }
    
    if (room.player2) {
      socket.emit('error', { message: 'Room is full' })
      return
    }
    
    room.player2 = { id: socket.id, name: playerName, ready: false }
    socket.join(roomId)
    socket.emit('roomJoined', { roomId })
    
    // Notify player1 that player2 joined
    io.to(room.player1.id).emit('playerJoined', { playerName })
    console.log(`${playerName} joined room ${roomId}`)
  })

  socket.on('startGame', ({ roomId }) => {
    const room = rooms.get(roomId)
    
    if (!room || !room.player1 || !room.player2) {
      socket.emit('error', { message: 'Room not ready' })
      return
    }
    
    if (socket.id !== room.player1.id && socket.id !== room.player2.id) {
      socket.emit('error', { message: 'Not authorized' })
      return
    }
    
    // Mark the player as ready
    if (socket.id === room.player1.id) {
      room.player1.ready = true
    } else {
      room.player2.ready = true
    }
    
    // Start game when both are ready
    if (room.player1.ready && room.player2.ready && !room.gameStarted) {
      room.gameStarted = true
      
      io.to(roomId).emit('gameStart', {
        roomId,
        player1Name: room.player1.name,
        player2Name: room.player2.name,
        player1IsHost: true,
        player2IsHost: false
      })
      
      console.log(`Game started in room ${roomId}`)
    }
  })

  socket.on('playerMove', ({ roomId, player, move }) => {
    const room = rooms.get(roomId)
    if (!room || !room.gameStarted) return
    
    // Broadcast move to opponent
    const opponentId = player === 'player1' ? room.player2?.id : room.player1?.id
    if (opponentId) {
      io.to(opponentId).emit('opponentMove', {
        player: player === 'player1' ? 'player2' : 'player1',
        move
      })
    }
  })

  socket.on('gameState', ({ roomId, player, state }) => {
    const room = rooms.get(roomId)
    if (!room || !room.gameStarted) return
    
    // Broadcast state to opponent for syncing
    const opponentId = player === 'player1' ? room.player2?.id : room.player1?.id
    if (opponentId) {
      io.to(opponentId).emit('gameState', { player, state })
    }
  })

  socket.on('gameOver', ({ roomId, player, score }) => {
    const room = rooms.get(roomId)
    if (!room) return
    
    io.to(roomId).emit('gameOver', { player, score })
    
    // Clean up room after a delay
    setTimeout(() => {
      rooms.delete(roomId)
    }, 10000)
  })

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
    
    // Clean up rooms
    for (const [roomId, room] of rooms.entries()) {
      if (room.player1?.id === socket.id || room.player2?.id === socket.id) {
        if (room.gameStarted) {
          io.to(roomId).emit('playerDisconnected', { player: socket.id })
        }
        rooms.delete(roomId)
        break
      }
    }
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

