# Clash Of Tetris - React Multiplayer Edition

A multiplayer Tetris game built with React and Socket.io, deployable on Vercel.

## Features

- 🎮 Two-player local mode (same machine)
- 🌐 Online multiplayer mode (different machines)
- ⚔️ Attack system with progress bar
- 📊 Leaderboard tracking
- 🎨 Modern UI with animations

## Setup

### Frontend (React + Vite)

1. **Copy the logo image:**
   ```bash
   # Copy clashoftetris.png to public folder
   cp clashoftetris.png public/
   # Or on Windows:
   copy clashoftetris.png public\
   ```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```env
VITE_API_URL=http://localhost:3001
```

4. Run development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

### Backend (Socket.io Server)

The backend needs to be deployed separately since Vercel doesn't support WebSocket connections in serverless functions.

**Option 1: Deploy to Railway/Render/Heroku**

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Set environment variables:
- `PORT`: Server port (default: 3001)
- `FRONTEND_URL`: Your Vercel frontend URL

4. Deploy to your preferred platform

**Option 2: Use a WebSocket service**

You can use services like:
- Pusher
- Ably
- Socket.io Cloud

## Deployment

### Frontend on Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Set environment variable:
   - `VITE_API_URL`: Your backend server URL
4. Deploy

### Backend

Deploy the `server` folder to:
- Railway (recommended)
- Render
- Heroku
- Any Node.js hosting service

Update `VITE_API_URL` in Vercel to point to your backend URL.

## Game Controls

### Player 1
- **W/Q**: Rotate
- **A**: Move left
- **S**: Move down (soft drop)
- **D**: Move right
- **X**: Hold piece
- **Z**: Hard drop

### Player 2
- **Arrow Up / ;**: Rotate
- **Arrow Left**: Move left
- **Arrow Down**: Move down (soft drop)
- **Arrow Right**: Move right
- **0**: Hold piece
- **.**: Hard drop

### General
- **ESC**: Exit game and return to menu

## How to Play Online

1. **Host**: Click "Criar Sala" and share the Room ID
2. **Guest**: Enter the Room ID and click "Entrar na Sala"
3. Both players enter their names
4. Click "Começar" to start the game

## License

See LICENSE file
