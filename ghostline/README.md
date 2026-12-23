# Ghostline: deploy to Render (multiplayer)

Render deploys from a Git repository, so the steps are: put these files on GitHub, then point Render at the repo.

## 1. Put the files on GitHub
1. Unzip this folder.
2. Create a new empty repository on github.com (private is fine).
3. In the unzipped folder run:
   ```
   git init
   git add .
   git commit -m "Ghostline"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/ghostline.git
   git push -u origin main
   ```
   (Or use "Upload files" in the GitHub web page and drag everything in. `node_modules` is not needed.)

## 2. Create the service on Render
Option A (easiest): Render dashboard > New > **Blueprint** > pick your repo. Render reads `render.yaml` and does everything.

Option B (manual): New > **Web Service** > pick your repo, then set:
- Runtime: **Node**
- Build command: `npm install`
- Start command: `node server.js`
- Instance type: **Free** (fine to start)
- Health check path: `/healthz`

Press Deploy. After a minute or two you get a URL like `https://ghostline-xxxx.onrender.com`. Open it, pick a username, press **Play online**. Share the URL with friends.

## 3. How multiplayer works
- Each player opens the URL. **Play online** puts you in a quick-match room for the chosen mode (up to 6 players, bots fill empty seats, extra rooms open automatically when one is full).
- **Friends rooms:** type the same room code (Play tab > Play with friends). The first player in a room picks its mode.
- **Ranked:** each day has one ranked mode. Ranked online uses separate rooms.
- The server runs the match (authoritative), so players cannot cheat by editing their own game state.

## 4. Good to know
- **Free instances sleep** after about 15 minutes with no traffic; the first visit afterwards takes up to a minute to wake up. A paid instance stays awake.
- WebSockets work on Render out of the box (the page uses `wss://` automatically on https).
- **Progress is stored in each player's own browser** (coins, gems, skins, rank, profile). Clearing site data resets it, and ranked points are not verified by the server. Real accounts need a database and login, which is the next big step.
- One free instance comfortably runs a few dozen players. Settings you can change with environment variables: `MAX_CONNECTIONS` (default 400), `MAX_ROOMS` (120), `ALLOWED_ORIGINS` (only needed if you serve the page from a different domain than the server).
- Health check: `/healthz` returns rooms and players online.

## 5. Run it on your own computer
```
npm install
npm start
```
then open http://localhost:3000 (open it in two tabs to test multiplayer).

## Files
- `server.js` the multiplayer server and static file host
- `sim.js` the game rules (shared by the server and the browser)
- `index.html` the 3D client
- `render.yaml`, `package.json`, `package-lock.json` deployment files
