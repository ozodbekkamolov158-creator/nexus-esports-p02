let appState = null;
let currentUser = JSON.parse(localStorage.getItem('nexus_user') || 'null');
let activeTab = 'public';
let activeSubtab = 'adm-teams';

const isAdminRoute = window.location.pathname.replace(/\/+$/, '') === '/admin';

const CREST_PALETTE = [
  ['#a3e635', '#14532d'],
  ['#facc15', '#713f12'],
  ['#38bdf8', '#0c4a6e'],
  ['#f87171', '#7f1d1d'],
  ['#c084fc', '#581c87'],
  ['#34d399', '#064e3b'],
  ['#fb923c', '#7c2d12'],
  ['#f472b6', '#831843'],
  ['#94a3b8', '#1e293b']
];

function teamCrestSVG(team, size = 28) {
  if (!team) return '';
  const idx = Math.max(0, (team.seed || 1) - 1) % CREST_PALETTE.length;
  const [c1, c2] = CREST_PALETTE[idx];
  const tag = (team.tag || 'NX').slice(0, 3);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 36 36" style="flex-shrink:0;">
      <path d="M18 2L31 7.5V18.5C31 26.2 25.5 31.8 18 34C10.5 31.8 5 26.2 5 18.5V7.5L18 2Z" fill="${c2}" stroke="${c1}" stroke-width="2.2"/>
      <text x="18" y="21.5" text-anchor="middle" fill="#ffffff" font-family="Oswald, sans-serif" font-weight="700" font-size="10.5" letter-spacing="0.5">${tag}</text>
    </svg>
  `;
}

function tacticalArenaSVG() {
  return `
    <svg width="100%" height="122" viewBox="0 0 420 122" style="max-width:420px;">
      <defs>
        <linearGradient id="pitchGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22c55e" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#14532d" stop-opacity="0.58"/>
        </linearGradient>
      </defs>
      <!-- 3D Isometric Arena Deck -->
      <polygon points="55,14 365,14 404,104 16,104" fill="url(#pitchGrad)" stroke="#4ade80" stroke-width="1.6"/>
      <polygon points="16,104 404,104 398,113 22,113" fill="#0d3b1e" stroke="#22c55e" stroke-width="1"/>
      <!-- Center Line & Tactical Circle -->
      <line x1="210" y1="14" x2="210" y2="104" stroke="#86efac" stroke-width="1.2" stroke-opacity="0.55"/>
      <ellipse cx="210" cy="59" rx="44" ry="22" fill="none" stroke="#86efac" stroke-width="1.2" stroke-opacity="0.6"/>
      <circle cx="210" cy="59" r="3.5" fill="#a3e635"/>
      <!-- Left & Right Sites -->
      <polygon points="48,36 94,36 86,82 36,82" fill="none" stroke="#86efac" stroke-width="1.1" stroke-opacity="0.45"/>
      <polygon points="326,36 372,36 384,82 334,82" fill="none" stroke="#86efac" stroke-width="1.1" stroke-opacity="0.45"/>
      <!-- Tactical Attack Vectors -->
      <path d="M98,42 Q155,26 204,48" fill="none" stroke="#facc15" stroke-width="1.8" stroke-dasharray="4 3"/>
      <path d="M110,76 Q170,84 226,64" fill="none" stroke="#a3e635" stroke-width="1.8"/>
      <!-- Player Nodes -->
      <circle cx="98" cy="42" r="4.5" fill="#a3e635" stroke="#051109" stroke-width="1.2"/>
      <circle cx="110" cy="76" r="4.5" fill="#a3e635" stroke="#051109" stroke-width="1.2"/>
      <circle cx="145" cy="58" r="4.5" fill="#a3e635" stroke="#051109" stroke-width="1.2"/>
      <circle cx="308" cy="44" r="4.5" fill="#facc15" stroke="#051109" stroke-width="1.2"/>
      <circle cx="295" cy="74" r="4.5" fill="#facc15" stroke="#051109" stroke-width="1.2"/>
      <circle cx="264" cy="58" r="4.5" fill="#facc15" stroke="#051109" stroke-width="1.2"/>
    </svg>
  `;
}

function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = isError ? 'toast error' : 'toast';
  setTimeout(() => {
    el.className = 'toast hidden';
  }, 3800);
}

async function api(url, method = 'GET', body = null) {
  const opts = { method, headers: {} };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'So‘rovda xatolik yuz berdi');
  }
  return data;
}

function getTeam(id) {
  if (!id || !appState) return null;
  return appState.teams.find((t) => t.id === id) || null;
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `tab-${tabName}`);
  });
}

function switchSubtab(subName) {
  activeSubtab = subName;
  document.querySelectorAll('.subtab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.subtab === subName);
  });
  document.querySelectorAll('.subtab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === subName);
  });
}

function updateAuthUI() {
  const publicApp = document.getElementById('public-app');
  const adminApp = document.getElementById('admin-app');

  if (isAdminRoute) {
    publicApp.classList.add('hidden');
    adminApp.classList.remove('hidden');

    const isAdmin = currentUser && currentUser.role === 'ORGANIZER';
    document.getElementById('admin-login-gate').classList.toggle('hidden', Boolean(isAdmin));
    document.getElementById('admin-dashboard-view').classList.toggle('hidden', !isAdmin);
    if (isAdmin) {
      document.getElementById('admin-user-name').textContent = currentUser.name;
    }
    return;
  }

  publicApp.classList.remove('hidden');
  adminApp.classList.add('hidden');

  const badge = document.getElementById('user-badge');
  const loginBtn = document.getElementById('btn-open-login');
  const logoutBtn = document.getElementById('btn-logout');
  const refNotice = document.getElementById('referee-auth-notice');

  if (currentUser && currentUser.role !== 'ORGANIZER') {
    badge.innerHTML = `<span class="role-pill ${currentUser.role}">${currentUser.role}</span><span>${currentUser.name}</span>`;
    loginBtn.classList.add('hidden');
    logoutBtn.classList.remove('hidden');
  } else {
    badge.innerHTML = `<span class="role-pill spectator">TOMOSHABIN</span><span>Ochiq rejim</span>`;
    loginBtn.classList.remove('hidden');
    logoutBtn.classList.add('hidden');
  }

  const isRef = currentUser && currentUser.role === 'REFEREE';
  if (refNotice) refNotice.classList.toggle('hidden', Boolean(isRef));
}

async function quickLogin(email, password, targetTab) {
  try {
    const res = await api('/api/login', 'POST', { email, password });
    if (isAdminRoute && res.user.role !== 'ORGANIZER') {
      showToast('Bu bo‘limga faqat Admin (ORGANIZER) hisobi bilan kirish mumkin!', true);
      return;
    }
    currentUser = res.user;
    localStorage.setItem('nexus_user', JSON.stringify(currentUser));
    updateAuthUI();
    closeLoginModal();
    if (!isAdminRoute && targetTab) switchTab(targetTab);
    showToast(`Xush kelibsiz, ${currentUser.name}!`);
    renderAll();
  } catch (err) {
    showToast(err.message, true);
  }
}

function openLoginModal() {
  document.getElementById('login-modal').classList.remove('hidden');
}
function closeLoginModal() {
  document.getElementById('login-modal').classList.add('hidden');
}

function openRosterModal(teamId) {
  const team = getTeam(teamId);
  if (!team) return;
  document.getElementById('roster-modal-title').textContent = `${team.name} [${team.tag}] — Tarkib`;
  const rows = team.members
    .map(
      (m) => `
      <div class="player-item">
        <div><strong>${m.nickname}</strong> <span class="muted">(${m.game_id})</span></div>
        <span class="badge-p02">${m.role}</span>
      </div>`
    )
    .join('');
  document.getElementById('roster-modal-body').innerHTML = `
    <p class="muted mb-16">Sardor: <strong>${team.captain_name}</strong> | Holat: <strong>${team.status}</strong></p>
    ${rows}
  `;
  document.getElementById('roster-modal').classList.remove('hidden');
}
function closeRosterModal() {
  document.getElementById('roster-modal').classList.add('hidden');
}

function renderMatchdayHero() {
  const spotlight =
    appState.matches.find((m) => m.status === 'LIVE' && m.team1_id && m.team2_id) ||
    appState.matches.find((m) => m.team1_id && m.team2_id) ||
    appState.matches[0];

  const t1 = getTeam(spotlight?.team1_id);
  const t2 = getTeam(spotlight?.team2_id);
  const confirmedCount = appState.matches.filter((m) => m.status === 'CONFIRMED').length;
  const approvedCount = appState.teams.filter((t) => t.status === 'APPROVED').length;

  document.getElementById('matchday-hero').innerHTML = `
    <div class="hero-left">
      <div>
        <div class="matchday-pill">
          <span class="dot live"></span>
          <span>IT'S MATCHDAY · JONLI ARENA</span>
        </div>
        <h2 class="hero-headline">LIVE FOR <span>ESPORTS</span><br/>CHAMPIONSHIP</h2>
        <p class="hero-desc">
          8 ta eng kuchli universitet jamoasi yagona kubok uchun kurashmoqda. Jonli natijalar, avtomatik turnir setkasi va rasmiy hakamlik tizimi.
        </p>
      </div>
      <div class="hero-metrics">
        <div class="hero-metric-box">
          <div class="hero-metric-val">${approvedCount} JAMOA</div>
          <div class="hero-metric-lbl">Play-off ishtirokchilari</div>
        </div>
        <div class="hero-metric-box">
          <div class="hero-metric-val">${confirmedCount} / 7</div>
          <div class="hero-metric-lbl">Yakunlangan o‘yinlar</div>
        </div>
        <div class="hero-metric-box">
          <div class="hero-metric-val">BO3</div>
          <div class="hero-metric-lbl">2 g‘alabagacha format</div>
        </div>
      </div>
    </div>

    <div class="stadium-board">
      <div class="scoreboard-top">
        <div class="sb-team">
          ${teamCrestSVG(t1, 38)}
          <div>
            <div class="sb-side-label">HOME · ${spotlight.id}</div>
            <div class="sb-team-name">${t1 ? t1.name : 'TBD'}</div>
          </div>
        </div>

        <div class="sb-center">
          <div class="sb-timer">${spotlight.status === 'LIVE' ? '● LIVE · MAP 3' : spotlight.status}</div>
          <div class="giant-score">${spotlight.score1} : ${spotlight.score2}</div>
        </div>

        <div class="sb-team away">
          <div>
            <div class="sb-side-label">AWAY · ${spotlight.round_name}</div>
            <div class="sb-team-name">${t2 ? t2.name : 'TBD'}</div>
          </div>
          ${teamCrestSVG(t2, 38)}
        </div>
      </div>

      <div class="pitch-visual">
        ${tacticalArenaSVG()}
      </div>

      <div class="timeline-bar">
        <span>Bosqich: <strong style="color:#fff">${spotlight.round_name}</strong></span>
        <span>Vaqt: <strong style="color:var(--lime)">${spotlight.scheduled_at}</strong></span>
        <button class="btn btn-xs btn-lime" onclick="quickLogin('hakam@nexus.uz','hakam123','referee')">Hisob kiritish →</button>
      </div>
    </div>
  `;
}

function renderMatchCard(m) {
  const t1 = getTeam(m.team1_id);
  const t2 = getTeam(m.team2_id);
  const t1Html = t1
    ? `<div class="team-id-wrap">${teamCrestSVG(t1, 22)}<span class="team-link" onclick="openRosterModal('${t1.id}')">${t1.name}</span></div>`
    : `<span>${m.waiting_label_1}</span>`;
  const t2Html = t2
    ? `<div class="team-id-wrap">${teamCrestSVG(t2, 22)}<span class="team-link" onclick="openRosterModal('${t2.id}')">${t2.name}</span></div>`
    : `<span>${m.waiting_label_2}</span>`;

  const s1Display = m.status === 'CONFIRMED' || m.status === 'LIVE' ? m.score1 : '-';
  const s2Display = m.status === 'CONFIRMED' || m.status === 'LIVE' ? m.score2 : '-';

  return `
    <div class="match-card ${m.status} ${m.round === 'FINAL' ? 'FINAL' : ''}">
      <div class="match-top">
        <span class="match-code">${m.id} · ${m.scheduled_at}</span>
        <span class="status-badge ${m.status}">${m.status}</span>
      </div>
      <div class="team-slot ${!t1 ? 'waiting' : ''} ${m.winner_id && m.winner_id === m.team1_id ? 'winner' : ''}">
        ${t1Html}
        <span class="score-box">${s1Display}</span>
      </div>
      <div class="team-slot ${!t2 ? 'waiting' : ''} ${m.winner_id && m.winner_id === m.team2_id ? 'winner' : ''}">
        ${t2Html}
        <span class="score-box">${s2Display}</span>
      </div>
    </div>
  `;
}

function renderPublicTab() {
  renderMatchdayHero();

  const qf = appState.matches.filter((m) => m.round === 'QF');
  const sf = appState.matches.filter((m) => m.round === 'SF');
  const fin = appState.matches.filter((m) => m.round === 'FINAL');

  document.getElementById('bracket-container').innerHTML = `
    <div class="bracket-col">
      <div class="col-title">Chorak Final (1/4)</div>
      ${qf.map(renderMatchCard).join('')}
    </div>
    <div class="bracket-col">
      <div class="col-title">Yarim Final (1/2)</div>
      ${sf.map(renderMatchCard).join('')}
    </div>
    <div class="bracket-col">
      <div class="col-title">Grand Final</div>
      ${fin.map(renderMatchCard).join('')}
    </div>
  `;

  document.getElementById('schedule-tbody').innerHTML = appState.matches
    .map((m) => {
      const t1 = getTeam(m.team1_id);
      const t2 = getTeam(m.team2_id);
      return `
        <tr>
          <td><strong>${m.id}</strong></td>
          <td>${m.round_name}</td>
          <td>${t1 ? `<div class="team-id-wrap">${teamCrestSVG(t1, 22)}<span class="team-link" onclick="openRosterModal('${t1.id}')">${t1.name}</span></div>` : `<span class="muted">${m.waiting_label_1}</span>`}</td>
          <td><strong style="color:var(--lime)">${m.status === 'CONFIRMED' ? `${m.score1} : ${m.score2}` : '— : —'}</strong></td>
          <td>${t2 ? `<div class="team-id-wrap">${teamCrestSVG(t2, 22)}<span class="team-link" onclick="openRosterModal('${t2.id}')">${t2.name}</span></div>` : `<span class="muted">${m.waiting_label_2}</span>`}</td>
          <td>${m.scheduled_at}</td>
          <td><span class="status-badge ${m.status}">${m.status}</span></td>
        </tr>
      `;
    })
    .join('');
}

function renderTeamsTab() {
  const approved = appState.teams.filter((t) => t.status === 'APPROVED');
  document.getElementById('public-teams-grid').innerHTML = approved
    .map(
      (t) => `
      <div class="team-card">
        <div class="team-card-head">
          <div class="team-id-wrap">
            ${teamCrestSVG(t, 36)}
            <div>
              <strong>#${t.seed} ${t.name}</strong>
              <div class="muted">Sardor: ${t.captain_name}</div>
            </div>
          </div>
          <span class="status-badge APPROVED">${t.members.length} o‘yinchi</span>
        </div>
        <div>
          ${t.members
            .map(
              (m) => `
              <div class="player-item">
                <span>${m.nickname}</span>
                <span class="muted">${m.role}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`
    )
    .join('');
}

function renderCaptainTab() {
  const sel = document.getElementById('captain-team-select');
  const prevVal = sel.value || (currentUser && currentUser.team_id) || appState.teams[0]?.id;
  sel.innerHTML = appState.teams
    .map((t) => `<option value="${t.id}" ${t.id === prevVal ? 'selected' : ''}>${t.name} [${t.tag}] (${t.status})</option>`)
    .join('');

  const team = getTeam(sel.value) || appState.teams[0];
  if (!team) return;

  const locked = appState.tournament.roster_locked;
  const lockBadge = document.getElementById('cap-lock-badge');
  lockBadge.textContent = locked ? 'MUZLATILGAN (LOCKED)' : 'OCHIQ';
  lockBadge.className = locked ? 'status-badge REJECTED' : 'status-badge APPROVED';

  const nextMatch = appState.matches.find(
    (m) => (m.team1_id === team.id || m.team2_id === team.id) && m.status !== 'CONFIRMED'
  );
  const banner = document.getElementById('captain-match-banner');
  if (nextMatch) {
    const oppId = nextMatch.team1_id === team.id ? nextMatch.team2_id : nextMatch.team1_id;
    const opp = getTeam(oppId);
    banner.innerHTML = `Navbatdagi o‘yin: <strong>${nextMatch.id}</strong> · Raqib: <strong>${opp ? opp.name : 'Kutilmoqda'}</strong> · Vaqt: <strong>${nextMatch.scheduled_at}</strong>`;
  } else {
    banner.innerHTML = `Hozircha faol uchrashuv belgilanmagan.`;
  }

  document.getElementById('captain-roster-list').innerHTML = team.members
    .map(
      (m) => `
      <div class="player-item">
        <div><strong>${m.nickname}</strong> <span class="muted">(${m.game_id}) · ${m.role}</span></div>
        <button class="btn btn-xs btn-danger" ${locked ? 'disabled' : ''} onclick="removePlayer('${team.id}','${m.id}')">O‘chirish</button>
      </div>`
    )
    .join('');
}

async function removePlayer(teamId, memberId) {
  try {
    await api('/api/teams/roster', 'POST', { action: 'remove', team_id: teamId, member_id: memberId });
    showToast('O‘yinchi tarkibdan chiqarildi.');
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderRefereeTab() {
  const readyMatches = appState.matches.filter((m) => m.team1_id && m.team2_id);
  document.getElementById('referee-matches-grid').innerHTML = readyMatches
    .map((m) => {
      const t1 = getTeam(m.team1_id);
      const t2 = getTeam(m.team2_id);
      const isConfirmed = m.status === 'CONFIRMED';
      return `
        <div class="card">
          <div class="card-header">
            <strong>${m.id} — ${m.round_name}</strong>
            <span class="status-badge ${m.status}">${m.status}</span>
          </div>
          <p class="muted">Vaqt: ${m.scheduled_at} · Format: Bo3 (2:0, 2:1, 0:2, 1:2)</p>
          <div class="mt-12" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="team-id-wrap">${teamCrestSVG(t1, 24)}<strong>${t1.name}</strong></span>
            <span class="muted">vs</span>
            <span class="team-id-wrap">${teamCrestSVG(t2, 24)}<strong>${t2.name}</strong></span>
          </div>
          <div class="score-inputs">
            <input type="number" id="ref-s1-${m.id}" class="score-input" min="0" max="3" value="${isConfirmed ? m.score1 : 2}" ${isConfirmed ? 'disabled' : ''} />
            <span style="font-weight:800;font-size:18px">:</span>
            <input type="number" id="ref-s2-${m.id}" class="score-input" min="0" max="3" value="${isConfirmed ? m.score2 : 1}" ${isConfirmed ? 'disabled' : ''} />
          </div>
          ${
            isConfirmed
              ? `<div class="text-ok" style="font-size:13px;font-weight:600;">Tasdiqlangan natija: ${m.score1}:${m.score2}</div>`
              : `<button class="btn btn-lime w-full" onclick="confirmMatchScore('${m.id}')">Natijani tasdiqlash</button>`
          }
        </div>
      `;
    })
    .join('');
}

async function confirmMatchScore(matchId) {
  const s1 = Number(document.getElementById(`ref-s1-${matchId}`).value);
  const s2 = Number(document.getElementById(`ref-s2-${matchId}`).value);
  try {
    const res = await api('/api/matches/confirm', 'POST', {
      match_id: matchId,
      score1: s1,
      score2: s2,
      actor: currentUser ? currentUser.name : 'Hakam'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderAdminTab() {
  const approvedCount = appState.teams.filter((t) => t.status === 'APPROVED').length;
  const pendingCount = appState.teams.filter((t) => t.status === 'PENDING').length;
  const confirmedMatches = appState.matches.filter((m) => m.status === 'CONFIRMED').length;

  document.getElementById('admin-kpi-grid').innerHTML = `
    <div class="kpi-box"><div class="kpi-label">Tasdiqlangan Jamoalar</div><div class="kpi-val">${approvedCount} / 8</div></div>
    <div class="kpi-box"><div class="kpi-label">Kutilayotgan Arizalar</div><div class="kpi-val">${pendingCount} ta</div></div>
    <div class="kpi-box"><div class="kpi-label">Yakunlangan O‘yinlar</div><div class="kpi-val">${confirmedMatches} / 7</div></div>
    <div class="kpi-box"><div class="kpi-label">Roster Lock</div><div class="kpi-val">${appState.tournament.roster_locked ? 'YOQILGAN' : 'OCHIQ'}</div></div>
  `;

  document.getElementById('admin-teams-tbody').innerHTML = appState.teams
    .map(
      (t) => `
      <tr>
        <td>#${t.seed}</td>
        <td><div class="team-id-wrap">${teamCrestSVG(t, 24)}<strong>${t.name}</strong></div></td>
        <td>${t.captain_name}</td>
        <td><button class="btn btn-xs btn-outline" onclick="openRosterModal('${t.id}')">${t.members.length} o‘yinchi</button></td>
        <td><span class="status-badge ${t.status}">${t.status}</span></td>
        <td>
          <div class="btn-group">
            ${t.status !== 'APPROVED' ? `<button class="btn btn-xs btn-lime" onclick="adminTeamStatus('${t.id}','APPROVED')">Tasdiqlash</button>` : ''}
            ${t.status !== 'REJECTED' ? `<button class="btn btn-xs btn-gold" onclick="adminTeamStatus('${t.id}','REJECTED')">Rad etish</button>` : ''}
            <button class="btn btn-xs btn-danger" onclick="adminDeleteTeam('${t.id}')">O‘chirish</button>
          </div>
        </td>
      </tr>`
    )
    .join('');

  document.getElementById('admin-matches-tbody').innerHTML = appState.matches
    .map((m) => {
      const t1 = getTeam(m.team1_id);
      const t2 = getTeam(m.team2_id);
      const canScore = Boolean(t1 && t2);
      return `
        <tr>
          <td><strong>${m.id}</strong></td>
          <td>${t1 ? t1.name : m.waiting_label_1} <strong>vs</strong> ${t2 ? t2.name : m.waiting_label_2}</td>
          <td><input type="text" id="adm-time-${m.id}" class="input" style="min-width:145px" value="${m.scheduled_at}" /></td>
          <td><span class="status-badge ${m.status}">${m.status}</span></td>
          <td>
            ${
              canScore
                ? `<div style="display:flex;align-items:center;gap:4px;">
                    <input type="number" id="adm-s1-${m.id}" class="input" style="width:54px;text-align:center" value="${m.score1}" />
                    <span>:</span>
                    <input type="number" id="adm-s2-${m.id}" class="input" style="width:54px;text-align:center" value="${m.score2}" />
                    <button class="btn btn-xs btn-gold" onclick="adminOverrideScore('${m.id}')">Hisob</button>
                  </div>`
                : `<span class="muted">Juftlik kutilmoqda</span>`
            }
          </td>
          <td><button class="btn btn-xs btn-lime" onclick="adminSaveSchedule('${m.id}')">Vaqtni saqlash</button></td>
        </tr>
      `;
    })
    .join('');

  if (document.activeElement?.closest('#form-admin-settings') == null) {
    document.getElementById('set-title').value = appState.tournament.title;
    document.getElementById('set-game').value = appState.tournament.game;
    document.getElementById('set-deadline').value = appState.tournament.reg_deadline;
    document.getElementById('set-min').value = appState.tournament.min_players;
    document.getElementById('set-max').value = appState.tournament.max_players;
    document.getElementById('set-locked').checked = Boolean(appState.tournament.roster_locked);
  }

  document.getElementById('admin-referees-list').innerHTML = appState.referees
    .map(
      (r) => `
      <div class="player-item">
        <div><strong>${r.name}</strong></div>
        <span class="muted">${r.email}</span>
      </div>`
    )
    .join('');

  document.getElementById('admin-audit-list').innerHTML = appState.audit_logs
    .map(
      (l) => `
      <div class="audit-item">
        <div class="audit-meta">${l.time} · <strong>${l.actor}</strong> (${l.role})</div>
        <div>${l.action}</div>
      </div>`
    )
    .join('');
}

async function adminTeamStatus(teamId, status) {
  try {
    const res = await api('/api/admin/teams', 'POST', {
      action: 'status',
      team_id: teamId,
      status,
      actor: currentUser ? currentUser.name : 'Admin'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function adminDeleteTeam(teamId) {
  try {
    const res = await api('/api/admin/teams', 'POST', {
      action: 'delete',
      team_id: teamId,
      actor: currentUser ? currentUser.name : 'Admin'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function generateBracket(shuffle) {
  try {
    const res = await api('/api/admin/bracket/generate', 'POST', {
      shuffle,
      actor: currentUser ? currentUser.name : 'Admin'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function adminSaveSchedule(matchId) {
  const scheduled_at = document.getElementById(`adm-time-${matchId}`).value;
  try {
    const res = await api('/api/admin/matches/update', 'POST', {
      mode: 'schedule',
      match_id: matchId,
      scheduled_at,
      actor: currentUser ? currentUser.name : 'Admin'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function adminOverrideScore(matchId) {
  const score1 = Number(document.getElementById(`adm-s1-${matchId}`).value);
  const score2 = Number(document.getElementById(`adm-s2-${matchId}`).value);
  try {
    const res = await api('/api/admin/matches/update', 'POST', {
      mode: 'override_score',
      match_id: matchId,
      score1,
      score2,
      actor: currentUser ? currentUser.name : 'Admin'
    });
    showToast(res.message);
    await fetchState();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderAll() {
  if (!appState) return;
  document.getElementById('hdr-tournament-title').textContent = appState.tournament.title;
  document.getElementById('adm-hdr-tournament-title').textContent = appState.tournament.title;
  document.getElementById('strip-game').textContent = appState.tournament.game;
  document.getElementById('strip-format').textContent = appState.tournament.format;
  const lockEl = document.getElementById('strip-lock');
  lockEl.textContent = appState.tournament.roster_locked ? 'MUZLATILGAN' : 'OCHIQ';
  lockEl.className = appState.tournament.roster_locked ? 'text-warn' : 'text-ok';

  renderPublicTab();
  renderTeamsTab();
  renderCaptainTab();
  renderRefereeTab();
  renderAdminTab();
}

async function fetchState() {
  try {
    appState = await api('/api/state');
    renderAll();
  } catch (err) {
    console.error(err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  fetchState();
  setInterval(fetchState, 4000);

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('.subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchSubtab(btn.dataset.subtab));
  });

  document.getElementById('btn-open-login').addEventListener('click', openLoginModal);
  document.getElementById('btn-logout').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('nexus_user');
    updateAuthUI();
    showToast('Tizimdan chiqildi.');
  });

  document.getElementById('btn-admin-logout').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('nexus_user');
    updateAuthUI();
    showToast('Admin paneldan chiqildi.');
  });

  document.getElementById('form-login').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    quickLogin(email, password);
  });

  document.getElementById('form-admin-gate-login').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('adm-gate-email').value;
    const password = document.getElementById('adm-gate-password').value;
    quickLogin(email, password);
  });

  document.getElementById('captain-team-select').addEventListener('change', renderCaptainTab);

  document.getElementById('form-add-player').addEventListener('submit', async (e) => {
    e.preventDefault();
    const teamId = document.getElementById('captain-team-select').value;
    const nickname = document.getElementById('plr-nick').value;
    const game_id = document.getElementById('plr-gameid').value;
    const role = document.getElementById('plr-role').value;
    try {
      await api('/api/teams/roster', 'POST', {
        action: 'add',
        team_id: teamId,
        nickname,
        game_id,
        role,
        is_sub: role === 'Zaxira'
      });
      document.getElementById('plr-nick').value = '';
      document.getElementById('plr-gameid').value = '';
      showToast('O‘yinchi tarkibga qo‘shildi!');
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('form-register-team').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-team-name').value;
    const tag = document.getElementById('reg-team-tag').value;
    const captain_name = document.getElementById('reg-cap-name').value;
    const captain_email = document.getElementById('reg-cap-email').value;
    const rawPlayers = document.getElementById('reg-players').value.split(',').map((s) => s.trim()).filter(Boolean);
    const members = rawPlayers.map((nick, i) => ({
      nickname: nick,
      game_id: `STEAM_0:1:${30000 + i}`,
      role: i === 0 ? 'Sardor' : 'O‘yinchi'
    }));
    try {
      const res = await api('/api/teams/register', 'POST', { name, tag, captain_name, captain_email, members });
      document.getElementById('reg-team-name').value = '';
      document.getElementById('reg-team-tag').value = '';
      showToast(res.message);
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('form-admin-add-team').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/admin/teams', 'POST', {
        action: 'create',
        name: document.getElementById('adm-new-team-name').value,
        tag: document.getElementById('adm-new-team-tag').value,
        captain_name: document.getElementById('adm-new-team-cap').value,
        actor: currentUser ? currentUser.name : 'Admin'
      });
      document.getElementById('adm-new-team-name').value = '';
      document.getElementById('adm-new-team-tag').value = '';
      document.getElementById('adm-new-team-cap').value = '';
      showToast(res.message);
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('form-admin-settings').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/admin/tournament', 'POST', {
        title: document.getElementById('set-title').value,
        game: document.getElementById('set-game').value,
        reg_deadline: document.getElementById('set-deadline').value,
        min_players: Number(document.getElementById('set-min').value),
        max_players: Number(document.getElementById('set-max').value),
        roster_locked: document.getElementById('set-locked').checked,
        actor: currentUser ? currentUser.name : 'Admin'
      });
      showToast(res.message);
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('form-add-referee').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/admin/referees', 'POST', {
        name: document.getElementById('ref-name').value,
        email: document.getElementById('ref-email').value,
        actor: currentUser ? currentUser.name : 'Admin'
      });
      document.getElementById('ref-name').value = '';
      document.getElementById('ref-email').value = '';
      showToast(res.message);
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('btn-demo-reset').addEventListener('click', async () => {
    try {
      const res = await api('/api/admin/reset', 'POST', { actor: currentUser ? currentUser.name : 'Admin' });
      showToast(res.message);
      await fetchState();
    } catch (err) {
      showToast(err.message, true);
    }
  });
});
