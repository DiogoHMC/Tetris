# Deployment Guide

## Quick Start

### 1. Frontend Deployment (Vercel)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file:**
   ```env
   VITE_API_URL=https://your-backend-url.com
   ```

3. **Build and test locally:**
   ```bash
   npm run build
   npm run preview
   ```

4. **Deploy to Vercel:**
   - Push code to GitHub
   - Import project in Vercel dashboard
   - Add environment variable: `VITE_API_URL` = your backend URL
   - Deploy

### 2. Backend Deployment

Since Vercel doesn't support WebSockets in serverless functions, deploy the backend separately.

#### Option A: Railway (Recommended)

1. Go to [Railway.app](https://railway.app)
2. Create new project from GitHub
3. Select the `server` folder
4. Add environment variables:
   - `PORT`: 3001 (or Railway will assign)
   - `FRONTEND_URL`: Your Vercel frontend URL
5. Deploy

#### Option B: Render

1. Go to [Render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repo
4. Set:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add environment variables
6. Deploy

#### Option C: Heroku

1. Install Heroku CLI
2. In `server` directory:
   ```bash
   heroku create your-app-name
   heroku config:set FRONTEND_URL=https://your-vercel-app.vercel.app
   git subtree push --prefix server heroku main
   ```

### 3. Update Frontend Environment

After backend is deployed, update `VITE_API_URL` in Vercel:
- Go to Vercel project settings
- Environment Variables
- Update `VITE_API_URL` to your backend URL
- Redeploy

## Testing

1. **Local Testing:**
   - Start backend: `cd server && npm start`
   - Start frontend: `npm run dev`
   - Test local multiplayer: Open two browser windows

2. **Production Testing:**
   - Test room creation
   - Test room joining
   - Test game synchronization

## Troubleshooting

### CORS Issues
- Ensure `FRONTEND_URL` in backend matches your Vercel URL
- Check backend CORS configuration

### WebSocket Connection Failed
- Verify backend is running
- Check `VITE_API_URL` is correct
- Check browser console for errors

### Game Not Syncing
- Check Socket.io connection in browser DevTools
- Verify both players are in the same room
- Check backend logs for errors

