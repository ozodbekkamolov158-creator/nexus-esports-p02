const $=s=>document.querySelector(s);
let token=localStorage.getItem("nexus_token")||"", me=null, state=null, toastTimer;
const api=async(path,method="GET",data=null)=>{
  const opts={method,headers:{}}; if(token)opts.headers.Authorization="Bearer "+token;
  if(data){opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(data)}
  const r=await fetch("/api"+path,opts);const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||"Server xatosi");return j;
};
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3200)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openModal(html){$("#modalContent").innerHTML=html;$("#modal").classList.remove("hidden")}
function closeModal(){$("#modal").classList.add("hidden")}
function teamName(id){return state?.teams.find(t=>t.id===id)?.name||"Kutilmoqda"}
function statusLabel(s){return ({approved:"TASDIQLANGAN",pending:"KUTILMOQDA",rejected:"RAD ETILGAN",scheduled:"REJALASHTIRILGAN",waiting:"KUTILMOQDA",completed:"YAKUNLANDI",registration:"RO‘YXATDAN O‘TISH",ongoing:"TURNIR DAVOM ETMOQDA",completed_t:"YAKUNLANDI"})[s]||s}
function render(){
 if(!state)return;
 const t=state.tournament;
 $("#tournamentName").textContent=t.name;$("#tournamentDescription").textContent=t.description||"";
 $("#gameName").textContent=t.game;$("#prizeName").textContent=t.prize||"—";
 $("#heroStatus").textContent=statusLabel(t.status);
 const approved=state.teams.filter(x=>x.status==="approved").length;
 $("#statTeams").textContent=approved;$("#statMatches").textContent=state.matches.length||7;
 $("#statCompleted").textContent=state.matches.filter(m=>m.status==="completed").length;
 $("#statStatus").textContent=t.status==="completed"?"Yakunlandi":t.status==="ongoing"?"Davom etmoqda":"Ro‘yxat";
 $("#teamCount").textContent=state.teams.length+" TEAM";
 renderTeams();renderMatches();renderBracket();renderDashboard();
}
function renderTeams(){
 $("#teamsGrid").innerHTML=state.teams.map(t=>`<article class="team-card"><div class="team-head"><div class="team-logo">${esc(t.tag||t.name.slice(0,3))}</div><span class="tag ${t.status}">${statusLabel(t.status)}</span></div><h3>${esc(t.name)}</h3><p>${esc(t.game||state.tournament.game)} · Sardor: ${esc(t.captainName||"—")}</p><div class="team-members">${(t.members||[]).map(m=>esc(m.nickname||m.name)).join(" · ")||"Tarkib kiritilmagan"}</div></article>`).join("")||'<div class="empty-state">Hozircha jamoalar yo‘q.</div>';
}
function matchCard(m){
 const a=teamName(m.teamA),b=teamName(m.teamB),done=m.status==="completed";
 return `<div class="match-card"><div class="match-top"><span>${m.id} · ${m.roundName}</span><span class="tag ${done?"approved":""}">${statusLabel(m.status)}</span></div><div class="team-line ${done&&m.winnerId===m.teamA?"winner":""}"><span>${esc(a)}</span><span class="score">${done?m.scoreA:"—"}</span></div><div class="team-line ${done&&m.winnerId===m.teamB?"winner":""}"><span>${esc(b)}</span><span class="score">${done?m.scoreB:"—"}</span></div><div class="match-bottom">${m.scheduledAt?new Date(m.scheduledAt).toLocaleString("uz-UZ"):"Vaqt belgilanmagan"} ${done?"· Natija tasdiqlangan":""}</div></div>`;
}
function renderBracket(){
 const empty=!state.matches.length;$("#bracketEmpty").classList.toggle("hidden",!empty);$("#bracketView").classList.toggle("hidden",empty);
 if(empty)return;
 const rounds=[1,2,3];$("#bracketView").innerHTML=rounds.map(r=>{const ms=state.matches.filter(m=>m.round===r);return `<div class="round-col"><div class="round-title">${r===1?"01 / CHORAK FINAL":r===2?"02 / YARIM FINAL":"03 / GRAND FINAL"}</div>${ms.map(matchCard).join("")}</div>`}).join("");
}
function renderMatches(){
 $("#matchesList").innerHTML=state.matches.length?state.matches.map(m=>`<div class="match-row"><div class="match-row-info"><small>${m.roundName.toUpperCase()} · ${m.id}</small><b>${esc(teamName(m.teamA))} <span class="muted">vs</span> ${esc(teamName(m.teamB))}</b><p>${m.scheduledAt?new Date(m.scheduledAt).toLocaleString("uz-UZ"):"Uchrashuv vaqti kutilmoqda"} · ${statusLabel(m.status)}</p></div><div class="match-score">${m.status==="completed"?m.scoreA+" : "+m.scoreB:"— : —"}</div></div>`).join(""):'<div class="empty-state">Turnir setkasi yaratilgach, uchrashuvlar shu yerda ko‘rinadi.</div>';
}
function renderDashboard(){
 const box=$("#dashboard"),content=$("#dashboardContent");box.classList.toggle("hidden",!me);
 $("#loginBtn").classList.toggle("hidden",!!me);$("#logoutBtn").classList.toggle("hidden",!me);$("#userBadge").classList.toggle("hidden",!me);
 $("#userBadge").textContent=me?me.name+" · "+({organizer:"TASHKILOTCHI",referee:"HAKAM",captain:"SARDOR"}[me.role]):"";
 $("#bracketAdmin").classList.toggle("hidden",me?.role!=="organizer");
 $("#applyBtn").classList.toggle("hidden",me?.role!=="captain");
 if(!me){content.innerHTML="";return}
 if(me.role==="organizer"){
   $("#dashboardDescription").textContent="Turnir, arizalar va uchrashuvlarni boshqaring.";
   const pending=state.teams.filter(t=>t.status==="pending");
   content.innerHTML=`<div class="dashboard-panel"><h3>Turnir sozlamalari</h3><form id="tournamentForm" class="form-grid"><div class="field"><label>Turnir nomi</label><input name="name" value="${esc(state.tournament.name)}" required></div><div class="field"><label>O‘yin</label><input name="game" value="${esc(state.tournament.game)}"></div><div class="field"><label>Ro‘yxatdan o‘tish muddati</label><input type="date" name="registrationDeadline" value="${esc(state.tournament.registrationDeadline||"")}"></div><div class="field"><label>Priz fondi</label><input name="prize" value="${esc(state.tournament.prize||"")}"></div><div class="field full"><label>Tavsif</label><textarea name="description">${esc(state.tournament.description||"")}</textarea></div><div><button class="btn btn-primary">Saqlash</button></div></form></div>
   <div class="dashboard-panel"><h3>Jamoa arizalari <span class="tag pending">${pending.length} KUTILMOQDA</span></h3>${pending.length?`<div class="table-wrap"><table><thead><tr><th>JAMOA</th><th>SARDOR</th><th>TARKIB</th><th>AMAL</th></tr></thead><tbody>${pending.map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.captainName)}</td><td>${t.members.length}/5</td><td><button class="btn btn-primary" data-decision="${t.id}" data-status="approved">Tasdiqlash</button><button class="btn btn-outline" data-decision="${t.id}" data-status="rejected">Rad etish</button></td></tr>`).join("")}</tbody></table></div>`:'<p class="muted">Kutilayotgan arizalar yo‘q.</p>'}</div>
   <div class="dashboard-panel"><h3>Uchrashuv vaqtlarini belgilash</h3>${state.matches.length?state.matches.filter(m=>m.status!=="completed"&&m.teamA&&m.teamB).map(m=>`<form class="schedule-form form-grid" data-match="${m.id}"><div><b>${esc(teamName(m.teamA))} vs ${esc(teamName(m.teamB))}</b><p class="muted">${m.id}</p></div><div class="field"><label>Sana va vaqt</label><input type="datetime-local" name="scheduledAt" value="${m.scheduledAt?new Date(new Date(m.scheduledAt).getTime()-new Date(m.scheduledAt).getTimezoneOffset()*60000).toISOString().slice(0,16):""}" required></div><div><button class="btn btn-outline">Vaqtni saqlash</button></div></form>`).join(""):'<p class="muted">Avval turnir setkasini yarating.</p>'}</div>
   <div class="dashboard-panel"><h3>Demo ma’lumotlarini tiklash</h3><p class="muted">Barcha demo arizalar va uchrashuv natijalari boshlang‘ich holatga qaytariladi.</p><button id="resetDemo" class="btn btn-outline">Demo holatni tiklash</button></div>`;
 } else if(me.role==="referee"){
   $("#dashboardDescription").textContent="Uchrashuv natijalarini kiriting va tasdiqlang.";
   const matches=state.matches.filter(m=>m.status!=="completed"&&m.teamA&&m.teamB);
   content.innerHTML=`<div class="dashboard-panel"><h3>Natijani tasdiqlash</h3>${matches.length?matches.map(m=>`<form class="result-form form-grid" data-match="${m.id}"><div><b>${esc(teamName(m.teamA))} vs ${esc(teamName(m.teamB))}</b><p class="muted">${m.id} · ${m.roundName}</p></div><div class="player-fields"><div class="field"><label>${esc(teamName(m.teamA))}</label><input type="number" name="scoreA" min="0" max="99" placeholder="0" required></div><div class="field"><label>${esc(teamName(m.teamB))}</label><input type="number" name="scoreB" min="0" max="99" placeholder="0" required></div></div><div><button class="btn btn-primary">Natijani tasdiqlash</button></div></form>`).join(""):'<p class="muted">Hozircha natija kiritish mumkin bo‘lgan uchrashuv yo‘q.</p>'}</div>`;
 } else {
   const mine=state.teams.find(t=>t.captainId===me.id);
   $("#dashboardDescription").textContent="Jamoangiz holati va ro‘yxatdan o‘tish.";
   content.innerHTML=`<div class="dashboard-panel"><h3>Mening jamoam</h3>${mine?`<p><b>${esc(mine.name)}</b> · <span class="tag ${mine.status}">${statusLabel(mine.status)}</span></p><p class="muted">Tarkib: ${mine.members.map(m=>esc(m.nickname)).join(", ")}</p>`:'<p class="muted">Siz hali jamoa yubormagansiz. “Jamoa yuborish” tugmasidan foydalaning.</p>'}</div>`;
 }
}
async function refresh(){try{state=await api("/state");render()}catch(e){toast(e.message)}}
function loginModal(){openModal(`<h2>Tizimga kirish</h2><p>Demo hisobingizni tanlang yoki login/parolni kiriting.</p><form id="loginForm"><div class="field"><label>Login</label><input name="username" placeholder="admin" required></div><div class="field"><label>Parol</label><input name="password" type="password" placeholder="••••••••" required></div><div class="modal-actions"><button type="button" class="btn btn-outline" data-close="1">Bekor qilish</button><button class="btn btn-primary">Kirish</button></div></form><div class="dashboard-panel" style="margin-top:18px"><b>Demo hisoblar</b><p class="muted">Tashkilotchi: admin / admin123<br>Hakam: referee / ref123<br>Sardor: sardor1–sardor8 / team123</p></div>`)}
function applyModal(){openModal(`<h2>Jamoa ro‘yxatdan o‘tkazish</h2><p>Jamoa nomi va aynan 5 nafar o‘yinchi ma’lumotini kiriting.</p><form id="applyForm"><div class="field"><label>Jamoa nomi</label><input name="name" required minlength="2" placeholder="Masalan: UZBEK WARRIORS"></div><div class="player-fields">${Array.from({length:5},(_,i)=>`<div class="field"><label>${i+1}-o‘yinchi — ism</label><input name="pname${i}" required placeholder="Ism Familiya"></div><div class="field"><label>${i+1}-o‘yinchi — nickname</label><input name="pnick${i}" required placeholder="GameNick"></div>`).join("")}</div><div class="modal-actions"><button type="button" class="btn btn-outline" data-close="1">Bekor qilish</button><button class="btn btn-primary">Ariza yuborish</button></div></form>`)}
document.addEventListener("click",async e=>{
 const close=e.target.closest("[data-close]");if(close){closeModal();return}
 if(e.target.id==="loginBtn"||e.target.id==="heroLogin")loginModal();
 if(e.target.id==="logoutBtn"){token="";me=null;localStorage.removeItem("nexus_token");render();toast("Tizimdan chiqdingiz")}
 if(e.target.id==="applyBtn")applyModal();
 if(e.target.id==="generateBtn"){if(!confirm("8 ta tasdiqlangan jamoa uchun setka yaratilsinmi?"))return;try{await api("/bracket/generate","POST",{});await refresh();toast("Turnir setkasi yaratildi!")}catch(err){toast(err.message)}}
 const decision=e.target.closest("[data-decision]");if(decision){try{await api(`/teams/${decision.dataset.decision}/decision`,"POST",{status:decision.dataset.status});await refresh();toast("Ariza holati yangilandi")}catch(err){toast(err.message)}}
 if(e.target.id==="resetDemo"){if(!confirm("Barcha ma’lumotlar demo holatiga qaytarilsinmi?"))return;try{await api("/reset-demo","POST",{});await refresh();toast("Demo ma’lumotlari tiklandi")}catch(err){toast(err.message)}}
});
document.addEventListener("submit",async e=>{
 e.preventDefault();const f=e.target,fd=new FormData(f);
 try{
  if(f.id==="loginForm"){const r=await api("/login","POST",{username:fd.get("username"),password:fd.get("password")});token=r.token;me=r.user;localStorage.setItem("nexus_token",token);closeModal();await refresh();toast("Xush kelibsiz, "+me.name)}
  if(f.id==="applyForm"){const players=Array.from({length:5},(_,i)=>({name:fd.get("pname"+i),nickname:fd.get("pnick"+i)}));await api("/teams","POST",{name:fd.get("name"),players});closeModal();await refresh();toast("Jamoa arizasi yuborildi")}
  if(f.id==="tournamentForm"){await api("/tournament","POST",Object.fromEntries(fd.entries()));await refresh();toast("Turnir ma’lumotlari saqlandi")}
  if(f.classList.contains("schedule-form")){await api(`/matches/${f.dataset.match}/schedule`,"POST",{scheduledAt:fd.get("scheduledAt")});await refresh();toast("Uchrashuv vaqti saqlandi")}
  if(f.classList.contains("result-form")){await api(`/matches/${f.dataset.match}/result`,"POST",{scoreA:fd.get("scoreA"),scoreB:fd.get("scoreB")});await refresh();toast("Natija tasdiqlandi va g‘olib keyingi bosqichga o‘tdi")}
 }catch(err){toast(err.message)}
});
async function init(){await refresh();if(token){try{const r=await api("/me");me=r.user;if(!me){token="";localStorage.removeItem("nexus_token")} }catch{token="";localStorage.removeItem("nexus_token")}await refresh()}render()}
init();
