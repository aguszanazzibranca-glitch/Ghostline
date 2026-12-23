const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),Sim=require('./sim.js');
const files={'/':'index.html','/index.html':'index.html','/sim.js':'sim.js'};
const srv=http.createServer((q,r)=>{const f=files[q.url.split('?')[0]];if(!f){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(fs.readFileSync(path.join(__dirname,f)))});
const wss=new WebSocketServer({server:srv,maxPayload:1024}),rooms={},BOTS=['Bolt','Pip','Nova','Zed','Mochi','Ember'];
const ci=(v,a,b)=>Math.max(a,Math.min(b,v|0));
function reset(R){const hs=[...R.clients];R.s=Sim.make(Math.random()*5|0,R.md);R.restart=0;
  for(const c of hs){c.q=Sim.add(R.s,c.id,c.name,false,c.ch,c.sk,c.gw,c.tc,c.pl);c.ws.send(JSON.stringify({w:c.q.c}))}
  while(R.s.p.length<6)Sim.add(R.s,'b'+R.s.p.length,BOTS[R.s.p.length],true)}
wss.on('connection',(ws,req)=>{
  const code=(new URL(req.url,'http://x').searchParams.get('room')||'lobby').slice(0,12).replace(/[^\w-]/g,'');
  const R=rooms[code]||(rooms[code]={clients:new Set(),s:null,restart:0,md:ci(new URL(req.url,'http://x').searchParams.get('mode'),0,3)});if(!R.s)reset(R);
  if(R.clients.size>=6){ws.close();return}
  const b=R.s.p.findIndex(q=>q.bot);if(b>=0)R.s.p.splice(b,1);
  const c={ws,id:Math.random().toString(36).slice(2),name:'Soldier',ch:0,sk:0};c.q=Sim.add(R.s,c.id,c.name,false,0,0);R.clients.add(c);
  ws.send(JSON.stringify({w:c.q.c}));
  ws.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}
    if(typeof m.j==='string'){let n=m.j.replace(/[^A-Za-z0-9_]/g,'').slice(0,14)||'Soldier';const taken=new Set(R.s.p.filter(p=>p!==c.q).map(p=>p.name));while(taken.has(n))n=n.slice(0,11)+(Math.random()*900+100|0);c.q.name=c.name=n;c.ch=ci(m.ch,0,7);c.sk=ci(m.sk,0,11);c.gw=ci(m.gw,0,7);c.tc=ci(m.tc,0,7);c.pl=ci(m.pl,1,11);Sim.pick(c.q,c.ch,c.sk,R.s,c.gw,c.tc,c.pl);Sim.respawn(R.s,c.q);return}Sim.input(c.q,m)});
  ws.on('close',()=>{R.clients.delete(c);const i=R.s.p.indexOf(c.q);if(i>=0)R.s.p.splice(i,1);
    if(!R.clients.size)delete rooms[code];else if(R.s.p.length<6)Sim.add(R.s,'b'+Math.random(),'Pip',true)})});
let n=0;
setInterval(()=>{n++;const now=Date.now();
  for(const R of Object.values(rooms)){Sim.step(R.s,1/30);
    if(R.s.over&&!R.restart)R.restart=now+8000;if(R.restart&&now>R.restart)reset(R);
    if(n%2)continue;const snap=JSON.stringify(Sim.snapshot(R.s));R.s.ev.length=0;
    for(const c of R.clients)if(c.ws.readyState===1)c.ws.send(snap)}},1000/30);
srv.listen(process.env.PORT||3000,()=>console.log('Ghostline on',process.env.PORT||3000));
