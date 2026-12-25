// Ghostline rules. Shared by the browser (solo vs bots) and the Node server (online).
(function(root){
const R0=42,RAR=['Common','Rare','Epic','Legendary'],RM=[1,1.12,1.25,1.4];
const HERO=[
 {n:'Vex',role:'Assassin',d:'Blink: dash through the air.',hp:90,sp:8.5,cd:6,pr:0},
 {n:'Bulwark',role:'Tank',d:'Aegis: take 70% less damage for 2.5s.',hp:140,sp:6.8,cd:10,pr:0},
 {n:'Doc',role:'Support',d:'Mend: drop a healing field.',hp:100,sp:7.8,cd:12,pr:0},
 {n:'Ember',role:'Pyro',d:'Firewall: burn everything in a zone.',hp:100,sp:7.8,cd:9,pr:600},
 {n:'Rook',role:'Engineer',d:'Turret: deploy an auto-gun.',hp:110,sp:7.4,cd:14,pr:800},
 {n:'Gale',role:'Control',d:'Gust: blast enemies away.',hp:95,sp:8.3,cd:9,pr:900},
 {n:'Shade',role:'Sniper',d:'Cloak: vanish for 3.5s.',hp:85,sp:8.7,cd:13,pr:1200},
 {n:'Sera',role:'Seer',d:'Recall: launch your echo now.',hp:100,sp:7.8,cd:14,pr:1500}];
// rate, dmg, speed, pellets, spread, mag (base) or ammo (pickup), range, splash, reload
const W=[[.12,8,46,1,.06,16,32,0,1.2],[.8,8,34,7,.2,5,15,0,1.5],[.26,13,42,1,.04,12,34,0,1.2],[.06,3.4,22,1,.28,60,9,0,1.6],
 [.085,6,44,1,.09,30,28,0,1.4],[.62,27,32,1,0,4,34,0,1.5],[.5,30,72,1,.01,6,40,0,1.6],[.38,22,64,1,.015,8,42,0,1.7],
 [.7,9,36,7,.2,8,17,0,0],[1.1,62,95,1,0,6,60,0,0],[.062,5.5,44,1,.1,60,26,0,0],[1,50,24,1,0,4,45,3.2,0]];
const WRAP=[['Standard',0,0],['Desert Tan',0xc2a56a,0],['Camo',0x4f6b3a,0],['Cobalt',0x2f5fa8,1],['Crimson',0x9c2a2a,1],['Chrome',0xd7dde3,2],['Obsidian',0x1a1a22,2],['Royal Gold',0xe0b030,3]];
const TRAIL=[['Standard',0xffe9a8,0],['Ember',0xff8a3a,0],['Frost',0x8fd8ff,0],['Toxic',0x9be85a,1],['Violet',0xc08bff,1],['Rose',0xff7aa8,2],['Void',0x7a5cff,2],['Gold',0xffd54a,3]];
const WN=['Twin Pistols','Scrap Shotgun','Dart Pistol','Flamethrower','Rivet SMG','Crossbow','Revolver','Marksman Rifle','Scatter Gun','Rail Gun','Hornet SMG','Rocket Launcher'];
const WANT=[9,5,10,4,8,12,16,15],PKW=[8,9,10,11];
const SKIN=[['Default',0,0,0,0,0],['Desert Ops',0x8a6d3b,0xd9c28a,0,150,0],['Arctic',0xdfe9f0,0x5c8db3,0,150,0],['Crimson Guard',0x8c1c24,0x2b2b2b,1,400,0],
 ['Midnight',0x1d2342,0x7a86c9,1,400,0],['Jungle',0x2f5a35,0x9bb36a,1,450,0],['Royal',0x5b2f8a,0xe0b84c,2,0,60],['Rustborn',0x8a4a24,0x3b3b3b,2,0,60],
 ['Ocean',0x1f6f8b,0xe8d8a0,2,0,70],['Bone',0xe6e0d0,0x3a2f2a,2,0,70],['Gold Rush',0xd4a017,0x3a2a08,3,0,150],['Obsidian',0x16161c,0xd6402a,3,0,160]];
const MODES=[{n:'Brawl',d:'Free for all. Most knockouts wins.',len:150},{n:'Team Brawl',d:'3 v 3. Allies heal each other.',len:150},
 {n:'Séance',d:'A spirit circle opens and keeps moving. Stand alone inside it to channel points. First to 75.',len:150},{n:'Last Stand',d:'No respawns. Be the last one standing.',len:210},
 {n:'Haunting',d:'Echoes are the weapon: echo kills score triple. Fast respawns.',len:150},{n:'Relic Hunt',d:'One cursed relic. Carrying it scores, but slows you and shows you to everyone. First to 90.',len:150},
 {n:'Blackout',d:'The lights are out. You only see enemies up close. Listen, then flank.',len:150}];
const MAPS=[{n:'Dusty Outpost'},{n:'Pine Hollow'},{n:'Frostbite Ridge'},{n:'Harbor Docks'},{n:'Sunken Ruins'}];
function layout(mi){let sd=mi*7919+17;const rn=()=>(sd=sd*16807%2147483647)/2147483647,F=R0/24,R=(a,b)=>a*F+rn()*(b-a)*F,o=[];
  const ok=(x,z,hw,hd)=>{const d=Math.hypot(x,z);return d<R0-2.5&&d>2.5&&!o.some(b=>Math.abs(x-b[0])<hw+b[2]+1.7&&Math.abs(z-b[1])<hd+b[3]+1.7)};
  const put=(x,z,hw,hd,h,t,f)=>{if(f||ok(x,z,hw,hd))o.push([x,z,hw,hd,h,t])};
  const sym=(x,z,hw,hd,h,t)=>{for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])put(a*x,b*z,hw,hd,h,t)};
  const many=(n,f)=>{for(let i=0;i<n;i++)f()};
  const hut=(cx,cz,t)=>{put(cx,cz-3,3,.3,3.2,t,1);put(cx-3,cz,.3,2.7,3.2,t,1);put(cx+3,cz,.3,2.7,3.2,t,1)};
  const huts=(x,z,t)=>{for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])hut(a*x,b*z,t)};
  if(mi===0){for(const s of[-1,1]){put(s*3.75,-6,2.25,.3,3.4,0,1);put(s*3.75,6,2.25,.3,3.4,0,1);put(-6,s*3.75,.3,2.25,3.4,0,1);put(6,s*3.75,.3,2.25,3.4,0,1)}
    put(0,0,1,1,1.3,1,1);huts(23,23,0);many(9,()=>sym(R(8,19),R(6,19),1.3,1.3,1.4,1));many(6,()=>sym(R(6,20),R(6,20),.7,.7,1.1,5));many(6,()=>sym(R(8,20),R(4,20),1.2,1.2,2.2,3));many(7,()=>sym(R(8,20),R(8,20),.6,.6,3,2))}
  else if(mi===1){put(0,0,.8,.8,1,3,1);many(22,()=>sym(R(5,20),R(5,20),.7,.7,6,2));many(6,()=>sym(R(6,19),R(6,19),1.1,1.1,1.6,3));many(4,()=>sym(R(6,18),R(2,18),2.5,.4,1.1,0));many(4,()=>sym(R(2,18),R(6,18),.4,2.5,1.1,0))}
  else if(mi===2){put(0,0,3.5,3.5,4.2,3,1);huts(24,24,0);many(8,()=>sym(R(6,19),R(6,19),2.4,2.4,3,3));many(8,()=>sym(R(5,20),R(5,20),.7,.7,6,2));many(4,()=>sym(R(6,18),R(2,18),2.5,.4,1.1,0));many(4,()=>sym(R(2,18),R(6,18),.4,2.5,1.1,0))}
  else if(mi===3){put(0,0,2,2,5,6,1);huts(24,24,0);many(7,()=>sym(R(6,19),R(5,19),3,1.3,2.6,4));many(5,()=>sym(R(5,19),R(6,19),1.3,3,2.6,4));many(6,()=>sym(R(5,20),R(5,20),1.1,1.1,1.3,1));many(6,()=>sym(R(5,20),R(5,20),.7,.7,1.1,5))}
  else{put(0,0,1.4,1.4,1,1,1);for(let i=0;i<8;i++){const a=i*Math.PI/4;put(Math.cos(a)*9,Math.sin(a)*9,.8,.8,4,6,1)}
    for(let i=0;i<14;i++){const a=i*Math.PI/7+.2;put(Math.cos(a)*19,Math.sin(a)*19,.8,.8,3.6,6,1)}for(let i=0;i<18;i++){const a=i*Math.PI/9+.1;put(Math.cos(a)*30,Math.sin(a)*30,.8,.8,4.4,6,1)}
    many(6,()=>sym(R(5,19),R(5,19),2.5,.4,2.2,0));many(6,()=>sym(R(5,19),R(5,19),1.1,1.1,1.6,3))}
  return o}
const ring=s=>{const e=s.md===3?7:(s.md===2||s.md===5)?24:16,t0=30,t1=s.md===3?190:120;return s.t<t0?R0:Math.max(e,R0-(s.t-t0)/(t1-t0)*(R0-e))};
const tmo=(s,c)=>s.md===1?c%2:c,team=(s,q)=>tmo(s,q.c),ally=(s,a,b)=>team(s,a)===team(s,b);
const rarity=()=>{const r=Math.random();return r<.6?0:r<.88?1:r<.98?2:3};
function make(mi=0,md=0){const s={t:0,m:mi,md,len:MODES[md].len,ob:layout(mi),p:[],b:[],g:[],pk:[],cx:[],zn:[],tu:[],zone:md===2?{x:0,z:0,r:6,t:0}:null,rel:md===5?{x:0,z:0,h:-1}:null,pt:0,bd:1,ev:[],over:false};
  for(let i=0,n=md===3?14:8;i<n;i++){const q={x:0,z:0};place(s,q);s.cx.push([q.x,q.z,0])}if(md===5){const t={x:0,z:0};place(s,t);s.rel.x=t.x;s.rel.z=t.z}return s}
const near=(o,x,z,r)=>{const dx=Math.max(Math.abs(x-o[0])-o[2],0),dz=Math.max(Math.abs(z-o[1])-o[3],0);return dx*dx+dz*dz<r*r};
const blocked=(s,x,z,r)=>s.ob.some(o=>near(o,x,z,r));
const inside=(s,x,z)=>s.ob.some(o=>Math.abs(x-o[0])<o[2]&&Math.abs(z-o[1])<o[3]);
function los(s,ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.8);for(let i=1;i<n;i++)if(inside(s,ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true}
function push(q,o,r){const cx=Math.max(o[0]-o[2],Math.min(q.x,o[0]+o[2])),cz=Math.max(o[1]-o[3],Math.min(q.z,o[1]+o[3])),dx=q.x-cx,dz=q.z-cz,d=Math.hypot(dx,dz);
  if(d<r){if(d>1e-4){q.x=cx+dx/d*r;q.z=cz+dz/d*r}else{const ox=o[2]+r-Math.abs(q.x-o[0]),oz=o[3]+r-Math.abs(q.z-o[1]);if(ox<oz)q.x+=(q.x>o[0]?1:-1)*ox;else q.z+=(q.z>o[1]?1:-1)*oz}}}
function place(s,q){let x,z,n=0;do{const a=Math.random()*6.28,r=Math.random()*(ring(s.t===undefined?{t:0,md:0}:s)-3);x=Math.cos(a)*r;z=Math.sin(a)*r;n++}while(n<40&&blocked(s,x,z,1.8));q.x=x;q.z=z}
function pick(q,ch,sk,s,gw,tc,pl){q.ch=ch;q.sk=sk;q.gw=gw||0;q.tc=tc||0;q.pl=pl||1;q.pm=1+.04*(q.pl-1);q.mhp=HERO[ch].hp*q.pm*(s&&s.md===3?1.8:1);q.hp=q.mhp}
function spawn(s,q){q.mhp=HERO[q.ch].hp*(q.pm||1)*(s.md===3?1.8:1);place(s,q);if(s.md===3){const a=q.c*Math.PI/3+Math.random()*.3,x=Math.cos(a)*R0*.78,z=Math.sin(a)*R0*.78;if(!blocked(s,x,z,1.8)){q.x=x;q.z=z}}q.vx=q.vz=0;q.hp=q.mhp;q.dead=0;q.wp=q.ch;q.mag=W[q.ch][5];q.rl=0;q.am=0;q.rar=0;q.dd=0;q.dcd=0;q.cd=.5;q.acd=3;q.sh=0;q.ck=0;q.hot=0;q.shd=0;q.nd=9}
function add(s,id,name,bot,ch,sk,gw,tc,pl){const u=s.p.map(q=>q.c);let c=0;while(u.includes(c))c++;if(c>5)return null;
  const q={id,name,bot,c,x:0,z:0,vx:0,vz:0,ix:0,iz:0,ax:0,az:-1,fire:false,dsh:false,abil:false,rel:false,hx:0,hz:-1,dx:0,dz:-1,hl:false,sd:0,bf:0,bp:0,kills:0,deaths:0,ks:0,pts:0,ek:0,em:0,ecd:0,out:false,place:0,rec:[],rt:0,fw:-1,last:-1,lt:0,sg:Math.random()<.5?1:-1};
  pick(q,ch===undefined?Math.random()*8|0:ch,sk===undefined?Math.random()*SKIN.length|0:sk,s,gw===undefined?(bot?Math.random()*8|0:0):gw,tc===undefined?(bot?Math.random()*8|0:0):tc,pl===undefined?1:pl);spawn(s,q);s.p.push(q);return q}
function shoot(s,x,z,ax,az,wp,o,g,rar,pm){const w=W[wp],m=Math.hypot(ax,az);if(m<.01)return;const a=Math.atan2(az,ax),dm=w[1]*(wp>=8?RM[rar||0]:1)*(pm||1);
  for(let i=0;i<w[3];i++){const t=a+(Math.random()-.5)*2*w[4];s.b.push({x:x+Math.cos(a)*.9,z:z+Math.sin(a)*.9,vx:Math.cos(t)*w[2],vz:Math.sin(t)*w[2],d:0,dmg:dm,o,tm:tmo(s,o),g,w:wp,rg:w[6],ex:w[7]})}
  s.ev.push({e:'shot',wp,c:o,x,z})}
function hit(s,q,dmg,by,g,quiet){if(q.sh>0)dmg*=.3;const d0=Math.round(dmg);q.nd=0;if(q.shd>0){const a=Math.min(q.shd,dmg);q.shd-=a;dmg-=a}q.hp-=dmg;if(by>=0){q.last=by;q.lt=4}
  if(!quiet)s.ev.push({e:'hit',v:q.c,by,d:d0});if(q.hp<=0&&q.dead<=0)die(s,q,g)}
function die(s,q,g){
  q.hp=0;q.deaths++;q.ks=0;q.ck=0;const k=q.lt>0&&q.last!==q.c?q.last:-1,o=s.p.find(w=>w.c===k);if(o){o.kills++;o.ks=(o.ks||0)+1;if(g)o.ek++}
  if(s.md===5&&s.rel.h===q.c){s.rel.h=-1;s.rel.x=q.x;s.rel.z=q.z}
  if(q.rec.length>=15){s.g=s.g.filter(x=>x.c!==q.c);s.g.push({c:q.c,sk:q.sk,ch:q.ch,rec:q.rec.slice(),t:0,k:-1,x:q.x,z:q.z,ax:0,az:-1})}
  q.rec=[];if(s.md===3){q.out=true;q.dead=1e9;q.place=s.p.filter(w=>w.out).length}else q.dead=s.md===4?2:3;
  s.ev.push({e:'kill',c:k,v:q.c,g:!!g,ks:o?o.ks:0,kn:o?o.name:'',vn:q.name})}
function boom(s,b){s.ev.push({e:'boom',x:b.x,z:b.z});for(const q of s.p){if(q.dead>0||team(s,q)===b.tm)continue;const d=Math.hypot(q.x-b.x,q.z-b.z);if(d<b.ex)hit(s,q,b.dmg*(1-.5*d/b.ex),b.o,b.g)}}
function bstep(s,b,dt){const sp=Math.hypot(b.vx,b.vz),n=Math.ceil(sp*dt/.5),h=dt/n,fin=()=>{if(b.ex)boom(s,b);return true};
  for(let k=0;k<n;k++){b.x+=b.vx*h;b.z+=b.vz*h;b.d+=sp*h;if(b.d>b.rg||Math.hypot(b.x,b.z)>R0+1||inside(s,b.x,b.z))return fin();
    for(const q of s.p)if(q.dead<=0&&team(s,q)!==b.tm&&Math.hypot(b.x-q.x,b.z-q.z)<.85){if(b.ex)return fin();hit(s,q,b.dmg,b.o,b.g);return true}}
  return false}
function ability(s,q){const H=HERO[q.ch],m=Math.hypot(q.ax,q.az)||1,dx=q.ax/m,dz=q.az/m;q.acd=H.cd;s.ev.push({e:'fx',x:q.x,z:q.z,k:q.ch,c:q.c});
  if(q.ch===0){for(let i=0;i<14;i++){const nx=q.x+dx*.5,nz=q.z+dz*.5;if(blocked(s,nx,nz,.7)||Math.hypot(nx,nz)>R0)break;q.x=nx;q.z=nz}}
  else if(q.ch===1)q.sh=2.5;
  else if(q.ch===2)s.zn.push({x:q.x,z:q.z,r:3.2,t:6,o:q.c,k:1});
  else if(q.ch===3)s.zn.push({x:q.x+dx*5,z:q.z+dz*5,r:2.6,t:5,o:q.c,k:0});
  else if(q.ch===4)s.tu.push({x:q.x+dx*1.5,z:q.z+dz*1.5,o:q.c,t:9,cd:0,ax:dx,az:dz});
  else if(q.ch===5){for(const o of s.p)if(o!==q&&o.dead<=0&&!ally(s,q,o)){const ex=o.x-q.x,ez=o.z-q.z,d=Math.hypot(ex,ez);if(d<7&&d>0){o.vx+=ex/d*26;o.vz+=ez/d*26;o.dd=0;o.last=q.c;o.lt=4}}}
  else if(q.ch===6)q.ck=3.5;
  else if(q.rec.length>=10)s.g.push({c:q.c,sk:q.sk,ch:q.ch,rec:q.rec.slice(-90),t:0,k:-1,x:q.x,z:q.z,ax:0,az:-1});else q.acd=0}
function ai(s,q,rr,dt){
  q.fire=q.dsh=q.abil=false;let tgt=null,b=1e9;
  for(const o of s.p)if(o!==q&&o.dead<=0&&!ally(s,q,o)){const d=Math.hypot(o.x-q.x,o.z-q.z);if(d<b&&(!(o.ck>0)||d<5)){b=d;tgt=o}}
  if(s.md===5&&s.rel.h>=0&&s.rel.h!==q.c){const hh=s.p.find(w=>w.c===s.rel.h);if(hh&&hh.dead<=0&&!ally(s,q,hh)){tgt=hh;b=Math.hypot(hh.x-q.x,hh.z-q.z)}}
  let mx=0,mz=0;const hpf=q.hp/q.mhp;
  if(tgt&&b<(s.md===3?(q.nd<3?12:6):(s.md===2||s.md===5)?9:16)){const dx=tgt.x-q.x,dz=tgt.z-q.z,d=b||1,want=q.wp<8?WANT[q.ch]:q.wp===8?5:q.wp===11?12:q.wp===9?16:9,f=d>want+2?1:d<want-2?-1:0,v=los(s,q.x,q.z,tgt.x,tgt.z);
    mx=dx/d*(v?f:1)-dz/d*q.sg*.8;mz=dz/d*(v?f:1)+dx/d*q.sg*.8;
    const bd=s.bd||1,a=Math.atan2(dz,dx)+(Math.random()-.5)*.2*(1+d/15)*bd;q.ax=Math.cos(a);q.az=Math.sin(a);
    if(v&&!q.hl)q.sd=(.12+Math.random()*.25)*bd;q.hl=v;if(q.sd>0)q.sd-=dt;
    if(q.bf>0)q.bf-=dt;else{q.bp-=dt;if(q.bp<=0){q.bf=.5+Math.random()*.9;q.bp=(.2+Math.random()*.4)*Math.max(0,bd-.35)}}
    q.fire=v&&d<26&&q.rl<=0&&q.sd<=0&&q.bf>0;q.ck=q.fire?0:q.ck;
    if(Math.random()<dt*.5)q.sg*=-1;if(hpf<.35&&q.dcd<=0&&d<8){q.dsh=true;mx=-dx/d;mz=-dz/d}
    if(q.acd<=0){const c=q.ch,u=(c===0&&hpf<.4&&d<9)||(c===1&&d<13&&hpf<.8)||(c===2&&hpf<.7)||(c===3&&v&&d<9)||(c===4&&v&&d<20)||(c===5&&d<6)||(c===6&&d<18&&hpf<.7)||(c===7&&q.rec.length>45&&d<22);
      if(u){q.abil=true;if(c===0){q.ax=-dx/d;q.az=-dz/d}}}}
  else{let pb=26,pp=null;const cand=[];for(const p of s.pk)if(p[2]<5?q.wp<8:p[2]===5?hpf<.8:p[2]===6?true:q.shd<30)cand.push(p);for(const c of s.cx)if(!c[2])cand.push(c);let obj=null;if(s.md===2)obj=[s.zone.x,s.zone.z];else if(s.md===5&&s.rel.h<0)obj=[s.rel.x,s.rel.z];
    for(const p of cand){const d=Math.hypot(p[0]-q.x,p[1]-q.z);if(d<pb){pb=d;pp=p}}
    if(obj&&!(pp&&pb<7)){mx=obj[0]-q.x;mz=obj[1]-q.z}else if(pp&&(pb<14||s.md===3||!tgt)){mx=pp[0]-q.x;mz=pp[1]-q.z}else if(s.md!==3&&s.md!==2&&tgt){mx=tgt.x-q.x;mz=tgt.z-q.z}else if(s.md===3){q.wt=(q.wt||0)-dt;if(q.wt<=0||Math.hypot(q.wx-q.x,q.wz-q.z)<2){q.wt=6;const a=Math.random()*6.28,r=Math.random()*(rr-5);q.wx=Math.cos(a)*r;q.wz=Math.sin(a)*r}mx=q.wx-q.x;mz=q.wz-q.z}else if(Math.hypot(q.x,q.z)>3){mx=-q.x;mz=-q.z}
    if(q.rl<=0&&q.wp<8&&q.mag<W[q.ch][5]*.5)q.rel=true}
  const e=Math.hypot(q.x,q.z)||1;if(e>rr-2){mx-=q.x/e*3;mz-=q.z/e*3}
  const m=Math.hypot(mx,mz)||1;q.ix=mx/m;q.iz=mz/m}
function step(s,dt){
  if(s.over)return;s.t+=dt;const rr=ring(s);
  s.pt-=dt;if(s.pt<=0&&s.pk.length<16){s.pt=3;const a=Math.random()*6.28,r=Math.random()*(rr-3),x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(!blocked(s,x,z,1)){const t=Math.random()<.4?1+(Math.random()*4|0):[5,6,7][Math.random()*3|0];s.pk.push([x,z,t,t<5?rarity():0])}}
  if(s.md===2){const z=s.zone;z.t-=dt;if(z.t<=0){z.t=22;for(let n=0;n<30;n++){const a=Math.random()*6.28,r=Math.random()*Math.max(4,rr-10),x=Math.cos(a)*r,zz=Math.sin(a)*r;if(!blocked(s,x,zz,2)){z.x=x;z.z=zz;break}}s.ev.push({e:'zone'})}
    const inn=s.p.filter(q=>q.dead<=0&&!q.out&&Math.hypot(q.x-z.x,q.z-z.z)<z.r);if(inn.length===1)inn[0].pts+=1.5*dt}
  if(s.md===5){const r=s.rel;if(r.h<0){for(const q of s.p)if(q.dead<=0&&!q.out&&Math.hypot(q.x-r.x,q.z-r.z)<1.6){r.h=q.c;s.ev.push({e:'relic',c:q.c});break}}
    else{const hq=s.p.find(w=>w.c===r.h);if(!hq||hq.dead>0)r.h=-1;else{r.x=hq.x;r.z=hq.z;hq.pts+=1.5*dt}}}
  for(const q of s.p){
    if(q.out)continue;
    if(q.dead>0){q.dead-=dt;if(q.dead<=0)spawn(s,q);continue}
    q.lt-=dt;q.cd-=dt;q.dcd-=dt;q.acd-=dt;q.sh-=dt;q.ck-=dt;q.nd+=dt;q.ecd-=dt;if(q.em>=1&&q.em<=4&&q.ecd<=0){q.ecd=2;s.ev.push({e:'emote',c:q.c,k:q.em})}q.em=0;
    if(q.hot>0){const h=Math.min(q.hot,10*dt);q.hp=Math.min(q.mhp,q.hp+h);q.hot-=h}
    if(q.nd>5)q.hp=Math.min(q.mhp,q.hp+4*dt);
    if(q.bot)ai(s,q,rr,dt);
    if(q.abil&&q.acd<=0)ability(s,q);q.abil=false;
    const m=Math.hypot(q.ix,q.iz),ix=m>1?q.ix/m:q.ix,iz=m>1?q.iz/m:q.iz;if(m>.1){q.hx=ix/m;q.hz=iz/m}
    if(q.dsh&&q.dcd<=0){q.dd=.18;q.dcd=3;q.dx=q.hx;q.dz=q.hz}q.dsh=false;
    if(q.dd>0){q.dd-=dt;q.vx=q.dx*20;q.vz=q.dz*20}else{const k=Math.min(1,12*dt),sp=HERO[q.ch].sp*(q.ck>0?1.2:1)*(s.md===5&&s.rel.h===q.c?.88:1);q.vx+=(ix*sp-q.vx)*k;q.vz+=(iz*sp-q.vz)*k}
    q.x+=q.vx*dt;q.z+=q.vz*dt;for(const o of s.ob)push(q,o,.7);
    const e=Math.hypot(q.x,q.z);if(e>R0){q.x*=R0/e;q.z*=R0/e}
    const base=q.wp<8,w=W[q.wp];
    if(q.rl>0){q.rl-=dt;if(q.rl<=0)q.mag=W[q.ch][5]}
    if(q.rel&&base&&q.rl<=0&&q.mag<W[q.ch][5])q.rl=W[q.ch][8];q.rel=false;
    if(q.fire&&q.cd<=0&&q.rl<=0&&Math.hypot(q.ax,q.az)>.01){
      q.cd=w[0];q.ck=0;shoot(s,q.x,q.z,q.ax,q.az,q.wp,q.c,false,q.rar,q.pm);q.fw=q.wp;
      if(base){if(--q.mag<=0)q.rl=w[8]}else if(--q.am<=0){q.wp=q.ch;q.rar=0}}
    for(let i=s.pk.length-1;i>=0;i--){const p=s.pk[i];if(Math.hypot(p[0]-q.x,p[1]-q.z)>1.3)continue;const t=p[2];let ok=true;
      if(t<5){q.wp=PKW[t-1];q.rar=p[3];q.am=Math.ceil(W[q.wp][5]*(1+.15*p[3]))}
      else if(t===5)q.hot=Math.min(100,q.hot+60);
      else if(t===6){if(q.wp>=8)q.am=Math.min(Math.ceil(W[q.wp][5]*1.6),q.am+Math.ceil(W[q.wp][5]*.6));else{q.mag=W[q.ch][5];q.rl=0}}
      else if(q.shd<50)q.shd=Math.min(50,q.shd+25);else ok=false;
      if(ok){s.pk.splice(i,1);s.ev.push({e:'pick',c:q.c,t})}}
    for(const c of s.cx)if(!c[2]&&Math.hypot(c[0]-q.x,c[1]-q.z)<1.8){c[2]=1;s.ev.push({e:'chest',x:c[0],z:c[1],c:q.c});
      for(let i=0;i<3;i++){const a=Math.random()*6.28,d=1.2+Math.random()*1.3,t=i===0?1+(Math.random()*4|0):[5,6,7][Math.random()*3|0];
        let x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;if(blocked(s,x,z,.8)){x=c[0];z=c[1]}s.pk.push([x,z,t,t<5?Math.min(3,rarity()+1):0])}}
    if(e>rr)hit(s,q,8*dt,-1,false,true);
    q.rt+=dt;if(q.rt>=1/15){q.rt=0;q.rec.push([q.x,q.z,q.ax,q.az,q.fw]);q.fw=-1;if(q.rec.length>150)q.rec.shift()}
  }
  for(let i=s.zn.length-1;i>=0;i--){const z=s.zn[i];z.t-=dt;if(z.t<=0){s.zn.splice(i,1);continue}
    for(const q of s.p)if(q.dead<=0&&Math.hypot(q.x-z.x,q.z-z.z)<z.r){const same=team(s,q)===tmo(s,z.o);if(z.k===0){if(!same)hit(s,q,22*dt,z.o,false,true)}else if(same)q.hp=Math.min(q.mhp,q.hp+18*dt)}}
  for(let i=s.tu.length-1;i>=0;i--){const u=s.tu[i];u.t-=dt;u.cd-=dt;if(u.t<=0){s.tu.splice(i,1);continue}
    if(u.cd<=0){let tg=null,b=15;for(const o of s.p)if(o.dead<=0&&team(s,o)!==tmo(s,u.o)&&!(o.ck>0)){const d=Math.hypot(o.x-u.x,o.z-u.z);if(d<b&&los(s,u.x,u.z,o.x,o.z)){b=d;tg=o}}
      if(tg){u.cd=.14;u.ax=(tg.x-u.x)/b;u.az=(tg.z-u.z)/b;shoot(s,u.x,u.z,u.ax,u.az,4,u.o,false,0)}}}
  for(let i=s.b.length-1;i>=0;i--)if(bstep(s,s.b[i],dt))s.b.splice(i,1);
  for(let i=s.g.length-1;i>=0;i--){const g=s.g[i];g.t+=dt;const k=Math.floor(g.t*15);if(k>=g.rec.length){s.g.splice(i,1);continue}
    const r=g.rec[k];g.x=r[0];g.z=r[1];g.ax=r[2];g.az=r[3];if(k!==g.k){g.k=k;if(r[4]>=0)shoot(s,r[0],r[1],r[2],r[3],r[4],g.c,true,0)}}
  if(s.t>=s.len||(s.md===3&&s.t>6&&s.p.filter(q=>!q.out).length<=1)||(s.md===2&&s.p.some(q=>q.pts>=75))||(s.md===5&&s.p.some(q=>q.pts>=90)))s.over=true;
}
function result(s){const rows=s.p.map(q=>({c:q.c,sk:q.sk,ch:q.ch,name:q.name,kills:q.kills,deaths:q.deaths,team:team(s,q),out:q.out,place:q.place,ek:q.ek,score:(s.md===2||s.md===5)?Math.floor(q.pts):s.md===4?q.kills+2*q.ek:q.kills}));let label='',win=[];
  if(s.md===1){const t=[0,0];rows.forEach(r=>t[r.team]+=r.kills);rows.forEach(r=>r.ts=t[r.team]);rows.sort((a,b)=>b.ts-a.ts||b.kills-a.kills);const w=t[0]>=t[1]?0:1;win=rows.filter(r=>r.team===w).map(r=>r.c);label=t[0]===t[1]?'Draw':w?'Team Blue':'Team Orange';rows.tot=t}
  else if(s.md===3){rows.sort((a,b)=>(a.out-b.out)||b.place-a.place||b.kills-a.kills);win=[rows[0].c];label=rows[0].name}
  else{rows.sort((a,b)=>b.score-a.score||a.deaths-b.deaths);win=[rows[0].c];label=rows[0].name}
  return{rows,win,label}}
const f1=v=>+v.toFixed(1),f2=v=>+v.toFixed(2);
const snapshot=s=>({t:s.t,m:s.m,md:s.md,len:s.len,over:s.over,ev:s.ev,pk:s.pk.map(p=>[f1(p[0]),f1(p[1]),p[2],p[3]]),cx:s.cx.map(c=>[f1(c[0]),f1(c[1]),c[2]]),zone:s.zone?[f1(s.zone.x),f1(s.zone.z),s.zone.r]:null,rel:s.rel?[f1(s.rel.x),f1(s.rel.z),s.rel.h]:null,
  zn:s.zn.map(z=>[f1(z.x),f1(z.z),z.r,z.k]),tu:s.tu.map(u=>[f1(u.x),f1(u.z),f2(u.ax),f2(u.az),u.o]),b:s.b.map(b=>[f1(b.x),f1(b.z),b.g?1:0,b.w,f1(b.vx),f1(b.vz),b.o]),
  g:s.g.map(g=>({c:g.c,sk:g.sk,ch:g.ch,x:f1(g.x),z:f1(g.z),ax:f2(g.ax),az:f2(g.az)})),
  p:s.p.map(q=>({c:q.c,sk:q.sk,ch:q.ch,gw:q.gw,tc:q.tc,pl:q.pl,name:q.name,x:f2(q.x),z:f2(q.z),vx:f1(q.vx),vz:f1(q.vz),ax:f2(q.ax),az:f2(q.az),hp:Math.ceil(q.hp),mhp:q.mhp,shd:Math.ceil(q.shd),wp:q.wp,am:q.am,mag:q.mag,rl:f1(q.rl),rar:q.rar,
    dead:q.dead>0?Math.ceil(Math.min(q.dead,9)):0,out:q.out?1:0,place:q.place,dcd:f1(q.dcd),acd:f1(q.acd),sh:q.sh>0?1:0,ck:q.ck>0?1:0,hot:q.hot>0?1:0,pts:Math.floor(q.pts),ek:q.ek,kills:q.kills,deaths:q.deaths}))});
const num=v=>Number.isFinite(v)?Math.max(-50,Math.min(50,v)):0;
const input=(q,m)=>{q.ix=num(m.ix);q.iz=num(m.iz);const ax=num(m.ax),az=num(m.az);if(ax||az){q.ax=ax;q.az=az}q.fire=!!m.f;if(m.d)q.dsh=true;if(m.s)q.abil=true;if(m.r)q.rel=true;if(m.em)q.em=m.em|0};
const Sim={R0,RAR,RM,HERO,W,WN,WRAP,TRAIL,SKIN,MODES,MAPS,make,add,pick,respawn:spawn,step,result,snapshot,input,ring};
if(typeof module!=='undefined')module.exports=Sim;else root.Sim=Sim;
})(this);
