# Ghostline
Local: `npm install && npm start`, open http://localhost:3000. Share a room with `?room=friends`, pick a mode with `?mode=0..3`
(0 Brawl, 1 Team Brawl, 2 Gem Rush, 3 Last Stand). Render: push this folder to GitHub, create a Web Service (render.yaml included).
Roblox: sim.js is the full rulebook (30 Hz step). Tables to port: HERO (8 heroes and abilities), W (12 weapons), MODES, layout() for the 5 maps,
and the echo (last 150 samples at 15 Hz replayed as a ghost). Port it to a Luau ServerScript on Heartbeat with input over a RemoteEvent.
Maps are 42 units in radius (about 3x the area of the first version). Progress (coins, gems, skins, chests) is saved in the browser's localStorage; a real launch would move it to a server account system.
Progression (level, trophies, hero mastery, daily quests, item shop, gun wraps and tracers) lives in sim-independent client code in index.html and is stored in localStorage.
