const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DB_FILE = path.join(ROOT, "data", "db.json");
const SECRET = process.env.JWT_SECRET || "nexus-esports-demo-secret-change-before-production";
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"application/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };

function uid(prefix="id") { return prefix + "_" + crypto.randomBytes(5).toString("hex"); }
function initialDB() {
  const users = [
    {id:"u_admin", name:"Aziz Tashkilotchi", username:"admin", password:"admin123", role:"organizer"},
    {id:"u_ref", name:"Jasur Hakam", username:"referee", password:"ref123", role:"referee"},
    ...Array.from({length:8}, (_,i)=>({id:"u_cap"+(i+1), name:"Sardor "+(i+1), username:"sardor"+(i+1), password:"team123", role:"captain", teamId:"team"+(i+1)}))
  ];
  const names = ["NEXUS","TITANS","PHOENIX","VORTEX","SHADOW","WOLVES","FALCONS","DRAGONS"];
  const teams = names.map((name,i)=>({
    id:"team"+(i+1), name, tag:name.slice(0,3), game:"Counter-Strike 2",
    captainId:"u_cap"+(i+1), status:"approved",
    members:[{id:uid("pl"),name:"Player "+(i+1)+"A",nickname:name+"_A"},{id:uid("pl"),name:"Player "+(i+1)+"B",nickname:name+"_B"},{id:uid("pl"),name:"Player "+(i+1)+"C",nickname:name+"_C"},{id:uid("pl"),name:"Player "+(i+1)+"D",nickname:name+"_D"},{id:uid("pl"),name:"Player "+(i+1)+"E",nickname:name+"_E"}],
    createdAt:new Date().toISOString()
  }));
  return {
    users, teams,
    tournament:{id:"cup_2026",name:"NEXUS Championship 2026",game:"Counter-Strike 2",description:"NEXUS Esports demo turniri. 8 ta jamoa, single-elimination format.",status:"registration",registrationDeadline:"2026-12-30",teamSize:5,organizer:"NEXUS Esports",prize:"5 000 000 so'm"},
    matches:[], audit:[{id:uid("log"),action:"Demo ma'lumotlar yaratildi",by:"Tizim",at:new Date().toISOString()}]
  };
}
function loadDB() {
  if (!fs.existsSync(DB_FILE)) { fs.mkdirSync(path.dirname(DB_FILE),{recursive:true}); fs.writeFileSync(DB_FILE,JSON.stringify(initialDB(),null,2)); }
  return JSON.parse(fs.readFileSync(DB_FILE,"utf8"));
}
let db = loadDB();
function save() { fs.writeFileSync(DB_FILE,JSON.stringify(db,null,2)); }
function audit(action,user) { db.audit.unshift({id:uid("log"),action,by:user?.name||"Tizim",at:new Date().toISOString()}); db.audit=db.audit.slice(0,100); }
function safeUser(u) { if(!u)return null; const {password,...rest}=u; return rest; }
function sign(payload) {
  const body=Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig=crypto.createHmac("sha256",SECRET).update(body).digest("base64url");
  return body+"."+sig;
}
function verify(token) {
  try {
    const [body,sig]=token.split(".");
    const expected=crypto.createHmac("sha256",SECRET).update(body).digest();
    const actual=Buffer.from(sig,"base64url");
    if(actual.length!==expected.length || !crypto.timingSafeEqual(actual,expected)) return null;
    const p=JSON.parse(Buffer.from(body,"base64url").toString());
    if(p.exp<Date.now()) return null;
    return db.users.find(u=>u.id===p.sub)||null;
  } catch { return null; }
}
function send(res,status,data,headers={}) {
  res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers});
  res.end(JSON.stringify(data));
}
function bodyJSON(req) {
  return new Promise((resolve,reject)=>{
    let raw=""; req.on("data",c=>{raw+=c; if(raw.length>1e6) reject(new Error("So'rov juda katta"));});
    req.on("end",()=>{try{resolve(raw?JSON.parse(raw):{});}catch{reject(new Error("JSON formati noto'g'ri"));}});
  });
}
function auth(req) {
  const h=req.headers.authorization||"";
  return h.startsWith("Bearer ")?verify(h.slice(7)):null;
}
function requireRole(user, roles) { return !!user && roles.includes(user.role); }
function publicState() {
  return {tournament:db.tournament,teams:db.teams.map(t=>({...t,captainName:db.users.find(u=>u.id===t.captainId)?.name||"—"})),matches:db.matches,audit:db.audit.slice(0,12)};
}
function nextMatchId(round, slot) { return `R${round}-M${slot}`; }
function generateBracket(user) {
  const approved=db.teams.filter(t=>t.status==="approved");
  if(approved.length!==8) throw new Error(`Setka yaratish uchun aynan 8 ta tasdiqlangan jamoa kerak. Hozir: ${approved.length}`);
  if(db.matches.length) throw new Error("Turnir setkasi allaqachon yaratilgan.");
  const shuffled=[...approved].sort(()=>Math.random()-.5);
  const matches=[];
  for(let i=0;i<4;i++) matches.push({id:nextMatchId(1,i+1),round:1,roundName:"Chorak final",slot:i+1,teamA:shuffled[i*2].id,teamB:shuffled[i*2+1].id,scoreA:null,scoreB:null,status:"scheduled",scheduledAt:null,winnerId:null,refereeId:null,confirmedAt:null});
  for(let i=0;i<2;i++) matches.push({id:nextMatchId(2,i+1),round:2,roundName:"Yarim final",slot:i+1,teamA:null,teamB:null,scoreA:null,scoreB:null,status:"waiting",scheduledAt:null,winnerId:null,refereeId:null,confirmedAt:null});
  matches.push({id:nextMatchId(3,1),round:3,roundName:"Final",slot:1,teamA:null,teamB:null,scoreA:null,scoreB:null,status:"waiting",scheduledAt:null,winnerId:null,refereeId:null,confirmedAt:null});
  db.matches=matches; db.tournament.status="ongoing"; audit("8 jamoa uchun turnir setkasi yaratildi",user); save();
}
function advanceWinner(match) {
  const targetRound=match.round+1;
  if(targetRound>3) { db.tournament.status="completed"; return; }
  const targetSlot=Math.ceil(match.slot/2);
  const target=db.matches.find(m=>m.round===targetRound&&m.slot===targetSlot);
  if(!target) return;
  if(match.slot%2===1) target.teamA=match.winnerId; else target.teamB=match.winnerId;
  if(target.teamA && target.teamB && target.status==="waiting") target.status="scheduled";
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="GET" && url.pathname.startsWith("/api/")) {
    if(url.pathname==="/api/state") return send(res,200,publicState());
    if(url.pathname==="/api/me") { const u=auth(req); return send(res,200,{user:safeUser(u)}); }
  }
  if(req.method==="POST" && url.pathname==="/api/login") {
    try {
      const b=await bodyJSON(req); const u=db.users.find(x=>x.username===String(b.username||"").trim()&&x.password===b.password);
      if(!u) return send(res,401,{error:"Login yoki parol noto'g'ri."});
      const token=sign({sub:u.id,exp:Date.now()+12*60*60*1000});
      return send(res,200,{token,user:safeUser(u)});
    } catch(e){return send(res,400,{error:e.message});}
  }
  if(url.pathname.startsWith("/api/")) {
    const user=auth(req);
    if(!user) return send(res,401,{error:"Avval tizimga kiring."});
    try {
      const b=await bodyJSON(req);
      if(req.method==="POST" && url.pathname==="/api/tournament") {
        if(!requireRole(user,["organizer"])) return send(res,403,{error:"Faqat tashkilotchi."});
        const name=String(b.name||"").trim(); if(name.length<3) return send(res,400,{error:"Turnir nomi kamida 3 ta belgidan iborat bo'lsin."});
        db.tournament={...db.tournament,name,game:String(b.game||db.tournament.game),description:String(b.description||""),registrationDeadline:b.registrationDeadline||db.tournament.registrationDeadline,teamSize:5,prize:String(b.prize||db.tournament.prize)};
        audit("Turnir ma'lumotlari yangilandi",user); save(); return send(res,200,{ok:true});
      }
      if(req.method==="POST" && url.pathname==="/api/teams") {
        if(!requireRole(user,["captain"])) return send(res,403,{error:"Faqat sardor jamoa yuborishi mumkin."});
        if(db.teams.some(t=>t.captainId===user.id)) return send(res,409,{error:"Sizda allaqachon jamoa mavjud."});
        const name=String(b.name||"").trim(); const players=Array.isArray(b.players)?b.players:[];
        if(name.length<2 || players.length!==5 || players.some(p=>!String(p.name||"").trim()||!String(p.nickname||"").trim())) return send(res,400,{error:"Jamoa nomi va 5 nafar o'yinchining ism/nicki to'liq bo'lishi kerak."});
        const team={id:uid("team"),name,tag:name.replace(/[^a-z0-9]/gi,"").slice(0,5).toUpperCase(),game:db.tournament.game,captainId:user.id,status:"pending",members:players.map(p=>({id:uid("pl"),name:String(p.name).trim(),nickname:String(p.nickname).trim()})),createdAt:new Date().toISOString()};
        db.teams.push(team); audit(`${name} jamoasi ariza yubordi`,user); save(); return send(res,201,{team});
      }
      if(req.method==="POST" && url.pathname.startsWith("/api/teams/") && url.pathname.endsWith("/decision")) {
        if(!requireRole(user,["organizer"])) return send(res,403,{error:"Faqat tashkilotchi."});
        const id=url.pathname.split("/")[3],team=db.teams.find(t=>t.id===id);
        if(!team) return send(res,404,{error:"Jamoa topilmadi."});
        if(!["approved","rejected","pending"].includes(b.status)) return send(res,400,{error:"Holat noto'g'ri."});
        team.status=b.status; audit(`${team.name} jamoasi: ${b.status}`,user); save(); return send(res,200,{ok:true});
      }
      if(req.method==="POST" && url.pathname==="/api/bracket/generate") {
        if(!requireRole(user,["organizer"])) return send(res,403,{error:"Faqat tashkilotchi."});
        generateBracket(user); return send(res,200,{ok:true});
      }
      if(req.method==="POST" && url.pathname.startsWith("/api/matches/") && url.pathname.endsWith("/schedule")) {
        if(!requireRole(user,["organizer"])) return send(res,403,{error:"Faqat tashkilotchi."});
        const id=url.pathname.split("/")[3],m=db.matches.find(x=>x.id===id);
        if(!m) return send(res,404,{error:"Uchrashuv topilmadi."});
        if(m.status==="completed") return send(res,409,{error:"Yakunlangan uchrashuv vaqtini o'zgartirib bo'lmaydi."});
        if(!m.teamA||!m.teamB) return send(res,400,{error:"Ikkala jamoa aniqlanmaguncha vaqt belgilanmaydi."});
        if(!b.scheduledAt || isNaN(Date.parse(b.scheduledAt))) return send(res,400,{error:"To'g'ri sana va vaqt kiriting."});
        m.scheduledAt=new Date(b.scheduledAt).toISOString(); m.status="scheduled"; audit(`${m.id} uchrashuv vaqti belgilandi`,user); save(); return send(res,200,{ok:true});
      }
      if(req.method==="POST" && url.pathname.startsWith("/api/matches/") && url.pathname.endsWith("/result")) {
        if(!requireRole(user,["referee","organizer"])) return send(res,403,{error:"Faqat hakam yoki tashkilotchi."});
        const id=url.pathname.split("/")[3],m=db.matches.find(x=>x.id===id);
        if(!m) return send(res,404,{error:"Uchrashuv topilmadi."});
        if(m.status==="completed") return send(res,409,{error:"Bu natija avval tasdiqlangan."});
        if(!m.teamA||!m.teamB) return send(res,400,{error:"Ikkala jamoa ham aniqlangan bo'lishi kerak."});
        const a=Number(b.scoreA),c=Number(b.scoreB);
        if(!Number.isInteger(a)||!Number.isInteger(c)||a<0||c<0||a===c) return send(res,400,{error:"Hisob butun, manfiy bo'lmagan va durangsiz bo'lishi kerak."});
        m.scoreA=a;m.scoreB=c;m.winnerId=a>c?m.teamA:m.teamB;m.status="completed";m.refereeId=user.id;m.confirmedAt=new Date().toISOString();
        advanceWinner(m); audit(`${m.id} natijasi ${a}:${c} tasdiqlandi`,user); save(); return send(res,200,{ok:true,winnerId:m.winnerId});
      }
      if(req.method==="POST" && url.pathname==="/api/reset-demo") {
        if(!requireRole(user,["organizer"])) return send(res,403,{error:"Faqat tashkilotchi."});
        db=initialDB(); save(); return send(res,200,{ok:true});
      }
      return send(res,404,{error:"API endpoint topilmadi."});
    } catch(e) { return send(res,400,{error:e.message||"Xatolik yuz berdi."}); }
  }
  let file=url.pathname==="/"?"index.html":decodeURIComponent(url.pathname.slice(1));
  const full=path.resolve(ROOT,"public",file);
  if(!full.startsWith(path.resolve(ROOT,"public")+path.sep) && full!==path.resolve(ROOT,"public","index.html")) return send(res,403,{error:"Forbidden"});
  fs.readFile(full,(err,data)=>{
    if(err){res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});res.end("Sahifa topilmadi");return;}
    res.writeHead(200,{"Content-Type":MIME[path.extname(full)]||"application/octet-stream"});res.end(data);
  });
});
server.listen(PORT,()=>console.log(`NEXUS Esports ishga tushdi: http://localhost:${PORT}`));
