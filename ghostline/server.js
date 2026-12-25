// Ghostline multiplayer server (Node 18+). Serves the game and runs authoritative matches over WebSocket.
// Environment: PORT (set by Render), MAX_CONNECTIONS, MAX_ROOMS, ALLOWED_ORIGINS (comma list or *), ROUND_SECONDS and RESTART_MS (for testing), BOT_DIFFICULTY (aim error multiplier, default 2.4 = Medium; 1.4 Hard, 3.6 Easy).
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),Sim=require('./sim.js');
const PORT=process.env.PORT||3000,MAX_CONN=+process.env.MAX_CONNECTIONS||400,MAX_ROOMS=+process.env.MAX_ROOMS||120,RESTART_MS=+process.env.RESTART_MS||8000,ROUND_S=+process.env.ROUND_SECONDS||0,BOT_BD=+process.env.BOT_DIFFICULTY||2.4;
const FILES={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/sim.js':['sim.js','text/javascript; charset=utf-8']},CACHE={};
for(const k in FILES)CACHE[FILES[k][0]]=fs.readFileSync(path.join(__dirname,FILES[k][0]));
const rooms=new Map(),BOTS=['Bolt','Pip','Nova','Zed','Mochi','Ember','Rex','Juno'];let conns=0;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];
  if(u==='/healthz'){let p=0;for(const R of rooms.values())p+=R.clients.size;r.writeHead(200,{'content-type':'application/json','cache-control':'no-store','access-control-allow-origin':'*'});return r.end(JSON.stringify({ok:true,rooms:rooms.size,players:p,uptime:Math.round(process.uptime())}))}
  const f=FILES[u];if(!f){r.writeHead(404,{'content-type':'text/plain'});return r.end('Not found')}
  r.writeHead(200,{'content-type':f[1],'cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'same-origin'});r.end(CACHE[f[0]])});
const wss=new WebSocketServer({server:srv,maxPayload:1024,perMessageDeflate:false});
const ci=(v,a,b)=>Math.max(a,Math.min(b,v|0)),clean=(s,n)=>String(s||'').replace(/[^\w-]/g,'').slice(0,n);
const send=(c,m)=>{if(c.ws.readyState===1)c.ws.send(m)};
function reset(R){const hs=[...R.clients];R.s=Sim.make(Math.random()*5|0,R.md);if(ROUND_S)R.s.len=ROUND_S;R.s.bd=BOT_BD;R.restart=0;
  for(const c of hs){c.q=Sim.add(R.s,c.id,c.name,false,c.ch,c.sk,c.gw,c.tc,c.pl);send(c,JSON.stringify({w:c.q.c}))}
  while(R.s.p.length<6)Sim.add(R.s,'b'+R.s.p.length,BOTS[R.s.p.length%BOTS.length],true)}
function newRoom(code,md){if(rooms.size>=MAX_ROOMS)return null;const R={code,clients:new Set(),s:null,restart:0,md};reset(R);rooms.set(code,R);return R}
// explicit room code = a private room (first player picks its mode). No code = quick match, overflowing into -2, -3 ... when full.
function pickRoom(base,explicit,md){
  if(explicit){const R=rooms.get(base);return R?(R.clients.size<6?R:'full'):newRoom(base,md)}
  for(let n=1;n<=30;n++){const code=n===1?base:base+'-'+n,R=rooms.get(code);if(!R)return newRoom(code,md);if(R.clients.size<6)return R}
  return null}
wss.on('connection',(ws,req)=>{
  ws.on('error',()=>{});
  if(conns>=MAX_CONN){ws.close(4002,'busy');return}
  const o=req.headers.origin;if(o){let ok=false;try{const oh=new URL(o).host,al=(process.env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim());ok=oh===req.headers.host||al.includes(oh)||al.includes('*')}catch{}if(!ok){ws.close(4003,'origin');return}}
  const url=new URL(req.url,'http://x'),md=ci(url.searchParams.get('mode'),0,6),ranked=url.searchParams.get('ranked')==='1',explicit=clean(url.searchParams.get('room'),12);
  const R=pickRoom(explicit||((ranked?'rk':'q')+md),!!explicit,md);
  if(R==='full'){ws.close(4001,'full');return}if(!R){ws.close(4002,'busy');return}
  conns++;ws.isAlive=true;ws.on('pong',()=>{ws.isAlive=true});
  const bi=R.s.p.findIndex(q=>q.bot);if(bi>=0)R.s.p.splice(bi,1);
  const c={ws,id:Math.random().toString(36).slice(2),name:'Soldier',ch:0,sk:0,gw:0,tc:0,pl:1};c.q=Sim.add(R.s,c.id,c.name,false,0,0);
  if(!c.q){conns--;ws.close(4002,'busy');return}
  R.clients.add(c);send(c,JSON.stringify({w:c.q.c}));
  let tokens=80,last=Date.now();
  ws.on('message',d=>{const now=Date.now();tokens=Math.min(80,tokens+(now-last)/1000*80);last=now;if(--tokens<0)return;
    let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!=='object')return;
    if(typeof m.j==='string'){let n=m.j.replace(/[^A-Za-z0-9_]/g,'').slice(0,14)||'Soldier';const taken=new Set(R.s.p.filter(p=>p!==c.q).map(p=>p.name));while(taken.has(n))n=n.slice(0,11)+(Math.random()*900+100|0);
      c.q.name=c.name=n;c.ch=ci(m.ch,0,7);c.sk=ci(m.sk,0,11);c.gw=ci(m.gw,0,7);c.tc=ci(m.tc,0,7);c.pl=ci(m.pl,1,11);Sim.pick(c.q,c.ch,c.sk,R.s,c.gw,c.tc,c.pl);Sim.respawn(R.s,c.q);return}
    Sim.input(c.q,m)});
  ws.on('close',()=>{conns--;R.clients.delete(c);const i=R.s.p.indexOf(c.q);if(i>=0)R.s.p.splice(i,1);
    if(!R.clients.size)rooms.delete(R.code);else if(R.s.p.length<6)Sim.add(R.s,'b'+(Math.random()*1e6|0),BOTS[Math.random()*BOTS.length|0],true)})});
let tick=0;
setInterval(()=>{tick++;const now=Date.now();
  for(const R of rooms.values()){try{Sim.step(R.s,1/30);
    if(R.s.over&&!R.restart)R.restart=now+RESTART_MS;if(R.restart&&now>R.restart)reset(R);
    if(tick%2)continue;const so=Sim.snapshot(R.s);so.rm=R.code;so.hn=R.clients.size;const snap=JSON.stringify(so);R.s.ev.length=0;
    for(const c of R.clients)if(c.ws.readyState===1&&c.ws.bufferedAmount<262144)c.ws.send(snap)}
  catch(e){console.error('room error',R.code,e&&e.stack||e);rooms.delete(R.code);for(const c of R.clients)try{c.ws.close(1011,'room error')}catch{}}}},1000/30);
setInterval(()=>{for(const ws of wss.clients){if(ws.isAlive===false){ws.terminate();continue}ws.isAlive=false;try{ws.ping()}catch{}}},20000);
process.on('uncaughtException',e=>console.error('uncaught',e));
process.on('SIGTERM',()=>{console.log('shutting down');for(const ws of wss.clients)try{ws.close(1001,'restart')}catch{}srv.close(()=>process.exit(0));setTimeout(()=>process.exit(0),3000)});
srv.listen(PORT,'0.0.0.0',()=>console.log('Ghostline listening on',PORT));
