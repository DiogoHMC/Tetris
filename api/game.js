// /api/game.js
import { Redis } from "@upstash/redis"

const kv = new Redis({
  url: process.env.REDIS_URL,
  token: "", // Não usado — URL já contém a auth
})

export default async function handler(req, res) {
  try {
    const action = req.query.action

    if (action === "createRoom") return await createRoom(req, res)
    if (action === "joinRoom") return await joinRoom(req, res)
    if (action === "startGame") return await startGame(req, res)
    if (action === "playerMove") return await playerMove(req, res)
    if (action === "poll") return await poll(req, res)

    return res.status(400).json({ error: "Ação inválida" })
  } catch (err) {
    console.error("Erro no handler:", err)
    return res.status(500).json({ error: "Erro interno do servidor" })
  }
}

// -----------------------------
//  CRIAR SALA
// -----------------------------
async function createRoom(req, res) {
  const { playerName } = req.body
  const roomId = generateRoomId()

  await kv.set(`room:${roomId}`, {
    players: [playerName],
    gameStarted: false,
    moves: [],
  })

  return res.json({ roomId })
}

// -----------------------------
//  ENTRAR NA SALA
// -----------------------------
async function joinRoom(req, res) {
  const { roomId, playerName } = req.body

  const room = await kv.get(`room:${roomId}`)
  if (!room) {
    return res.json({ error: "Sala inexistente" })
  }

  if (room.players.length >= 2) {
    return res.json({ error: "Sala cheia" })
  }

  room.players.push(playerName)
  await kv.set(`room:${roomId}`, room)

  return res.json({ ok: true })
}

// -----------------------------
//  INICIAR JOGO
// -----------------------------
async function startGame(req, res) {
  const { roomId } = req.body

  const room = await kv.get(`room:${roomId}`)
  if (!room) return res.json({ error: "Sala não encontrada" })

  if (room.players.length < 2)
    return res.json({ gameStarted: false, waiting: true })

  room.gameStarted = true
  await kv.set(`room:${roomId}`, room)

  return res.json({
    gameStarted: true,
    players: room.players,
  })
}

// -----------------------------
//  MOVIMENTO DO PLAYER
// -----------------------------
async function playerMove(req, res) {
  const { roomId, player, move } = req.body

  const room = await kv.get(`room:${roomId}`)
  if (!room) return res.json({ error: "Sala não encontrada" })

  room.moves.push({
    move,
    player,
    timestamp: Date.now(),
  })

  await kv.set(`room:${roomId}`, room)

  return res.json({ ok: true })
}

// -----------------------------
//  POLLING — ENVIAR NOVOS MOVES
// -----------------------------
async function poll(req, res) {
  const { roomId, lastMoveTime } = req.query

  const room = await kv.get(`room:${roomId}`)
  if (!room) return res.json({ error: "Sala não encontrada" })

  const newMoves = room.moves.filter(m => m.timestamp > Number(lastMoveTime))

  return res.json({
    roomState: room,
    moves: newMoves,
  })
}

// -----------------------------
function generateRoomId() {
  return Math.random().toString(36).substring(2, 7).toUpperCase()
}
