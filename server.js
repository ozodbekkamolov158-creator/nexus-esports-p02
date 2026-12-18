const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL || process.env.NOW_REGION);
const DB_PATH = IS_VERCEL
  ? path.join('/tmp', 'nexus_esports_p02_db.json')
  : path.join(__dirname, 'data', 'db.json');

let cachedState = null;

function nowFormatted() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function createDefaultState() {
  return {
    tournament: {
      id: 't-2026-cyber',
      title: 'CYBER UNIVERSITY CUP 2026',
      game: 'Counter-Strike 2 (5v5)',
      format: 'Bo3 (2 g‘alabagacha)',
      reg_deadline: '2026-12-20T18:00',
      min_players: 5,
      max_players: 6,
      roster_locked: false,
      status: 'ONGOING'
    },
    users: [
      { id: 'u-admin', name: 'Bobur Karimov (Admin)', email: 'admin@nexus.uz', password: 'admin123', role: 'ORGANIZER' },
      { id: 'u-ref1', name: 'Sardor Alimov (Bosh Hakam)', email: 'hakam@nexus.uz', password: 'hakam123', role: 'REFEREE' },
      { id: 'u-ref2', name: 'Dilshod Raximov (Hakam)', email: 'hakam2@nexus.uz', password: 'hakam123', role: 'REFEREE' },
      { id: 'u-cap1', name: 'Azizbek Tursunov', email: 'sardor@nexus.uz', password: 'sardor123', role: 'CAPTAIN', team_id: 'team-1' }
    ],
    teams: [
      {
        id: 'team-1',
        name: 'Tashkent Wolves',
        tag: 'TWL',
        captain_name: 'Azizbek Tursunov',
        captain_email: 'sardor@nexus.uz',
        status: 'APPROVED',
        seed: 1,
        members: [
          { id: 'm-101', nickname: 'WolfKing', game_id: 'STEAM_0:1:44102', role: 'Sardor / IGL', is_sub: false },
          { id: 'm-102', nickname: 'ShadowUZ', game_id: 'STEAM_0:0:88219', role: 'AWPer', is_sub: false },
          { id: 'm-103', nickname: 'Blaze99', game_id: 'STEAM_0:1:19283', role: 'Entry Fragger', is_sub: false },
          { id: 'm-104', nickname: 'Kobra', game_id: 'STEAM_0:0:55120', role: 'Support', is_sub: false },
          { id: 'm-105', nickname: 'Nomad', game_id: 'STEAM_0:1:77431', role: 'Lurker', is_sub: false },
          { id: 'm-106', nickname: 'ViperSub', game_id: 'STEAM_0:0:99012', role: 'Zaxira', is_sub: true }
        ]
      },
      {
        id: 'team-2',
        name: 'Samarkand Falcons',
        tag: 'SMF',
        captain_name: 'Javohir Qodirov',
        captain_email: 'falcons@nexus.uz',
        status: 'APPROVED',
        seed: 2,
        members: [
          { id: 'm-201', nickname: 'FalconEye', game_id: 'STEAM_0:1:10234', role: 'Sardor', is_sub: false },
          { id: 'm-202', nickname: 'RegistanPro', game_id: 'STEAM_0:0:20345', role: 'AWPer', is_sub: false },
          { id: 'm-203', nickname: 'TemurX', game_id: 'STEAM_0:1:30456', role: 'Rifler', is_sub: false },
          { id: 'm-204', nickname: 'Siyob', game_id: 'STEAM_0:0:40567', role: 'Support', is_sub: false },
          { id: 'm-205', nickname: 'Afrosiyob', game_id: 'STEAM_0:1:50678', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-3',
        name: 'Cyber Tigers',
        tag: 'CTG',
        captain_name: 'Bekzod Xolmatov',
        captain_email: 'tigers@nexus.uz',
        status: 'APPROVED',
        seed: 3,
        members: [
          { id: 'm-301', nickname: 'TigerClaw', game_id: 'STEAM_0:1:61001', role: 'Sardor', is_sub: false },
          { id: 'm-302', nickname: 'Hexa', game_id: 'STEAM_0:0:61002', role: 'AWPer', is_sub: false },
          { id: 'm-303', nickname: 'ByteForce', game_id: 'STEAM_0:1:61003', role: 'Entry', is_sub: false },
          { id: 'm-304', nickname: 'ZeroPing', game_id: 'STEAM_0:0:61004', role: 'Support', is_sub: false },
          { id: 'm-305', nickname: 'MatrixUZ', game_id: 'STEAM_0:1:61005', role: 'Lurker', is_sub: false }
        ]
      },
      {
        id: 'team-4',
        name: 'Registan Gaming',
        tag: 'RGS',
        captain_name: 'Otabek Nurmatov',
        captain_email: 'registan@nexus.uz',
        status: 'APPROVED',
        seed: 4,
        members: [
          { id: 'm-401', nickname: 'OtaPRO', game_id: 'STEAM_0:1:71001', role: 'Sardor', is_sub: false },
          { id: 'm-402', nickname: 'Mirzo', game_id: 'STEAM_0:0:71002', role: 'AWPer', is_sub: false },
          { id: 'm-403', nickname: 'Ulugbek', game_id: 'STEAM_0:1:71003', role: 'Rifler', is_sub: false },
          { id: 'm-404', nickname: 'Sherdor', game_id: 'STEAM_0:0:71004', role: 'Support', is_sub: false },
          { id: 'm-405', nickname: 'TillaKori', game_id: 'STEAM_0:1:71005', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-5',
        name: 'Bukhara Titans',
        tag: 'BKT',
        captain_name: 'Sherzod Muminov',
        captain_email: 'bukhara@nexus.uz',
        status: 'APPROVED',
        seed: 5,
        members: [
          { id: 'm-501', nickname: 'TitanUZ', game_id: 'STEAM_0:1:81001', role: 'Sardor', is_sub: false },
          { id: 'm-502', nickname: 'ArkGuard', game_id: 'STEAM_0:0:81002', role: 'AWPer', is_sub: false },
          { id: 'm-503', nickname: 'Minorai', game_id: 'STEAM_0:1:81003', role: 'Rifler', is_sub: false },
          { id: 'm-504', nickname: 'Samanid', game_id: 'STEAM_0:0:81004', role: 'Support', is_sub: false },
          { id: 'm-505', nickname: 'Zindon', game_id: 'STEAM_0:1:81005', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-6',
        name: 'Fergana Vortex',
        tag: 'FGV',
        captain_name: 'Dostonbek Yusupov',
        captain_email: 'fergana@nexus.uz',
        status: 'APPROVED',
        seed: 6,
        members: [
          { id: 'm-601', nickname: 'VortexLead', game_id: 'STEAM_0:1:91001', role: 'Sardor', is_sub: false },
          { id: 'm-602', nickname: 'VodiySniper', game_id: 'STEAM_0:0:91002', role: 'AWPer', is_sub: false },
          { id: 'm-603', nickname: 'StormUZ', game_id: 'STEAM_0:1:91003', role: 'Rifler', is_sub: false },
          { id: 'm-604', nickname: 'Margilan', game_id: 'STEAM_0:0:91004', role: 'Support', is_sub: false },
          { id: 'm-605', nickname: 'KokandX', game_id: 'STEAM_0:1:91005', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-7',
        name: 'Khiva Dragons',
        tag: 'KVD',
        captain_name: 'Jasur Matyakubov',
        captain_email: 'khiva@nexus.uz',
        status: 'APPROVED',
        seed: 7,
        members: [
          { id: 'm-701', nickname: 'DragonFire', game_id: 'STEAM_0:1:12001', role: 'Sardor', is_sub: false },
          { id: 'm-702', nickname: 'IchanQala', game_id: 'STEAM_0:0:12002', role: 'AWPer', is_sub: false },
          { id: 'm-703', nickname: 'Xorazm', game_id: 'STEAM_0:1:12003', role: 'Rifler', is_sub: false },
          { id: 'm-704', nickname: 'Amudaryo', game_id: 'STEAM_0:0:12004', role: 'Support', is_sub: false },
          { id: 'm-705', nickname: 'Jayhun', game_id: 'STEAM_0:1:12005', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-8',
        name: 'Andijan Pulse',
        tag: 'ANP',
        captain_name: 'Mirjalol Ergashev',
        captain_email: 'andijan@nexus.uz',
        status: 'APPROVED',
        seed: 8,
        members: [
          { id: 'm-801', nickname: 'PulseBeat', game_id: 'STEAM_0:1:13001', role: 'Sardor', is_sub: false },
          { id: 'm-802', nickname: 'BoburSniper', game_id: 'STEAM_0:0:13002', role: 'AWPer', is_sub: false },
          { id: 'm-803', nickname: 'AsakaPro', game_id: 'STEAM_0:1:13003', role: 'Rifler', is_sub: false },
          { id: 'm-804', nickname: 'Shahrixon', game_id: 'STEAM_0:0:13004', role: 'Support', is_sub: false },
          { id: 'm-805', nickname: 'Khanabad', game_id: 'STEAM_0:1:13005', role: 'Entry', is_sub: false }
        ]
      },
      {
        id: 'team-9',
        name: 'Nukus Cyber',
        tag: 'NKC',
        captain_name: 'Timur Jumaniyazov',
        captain_email: 'nukus@nexus.uz',
        status: 'PENDING',
        seed: 9,
        members: [
          { id: 'm-901', nickname: 'AralStorm', game_id: 'STEAM_0:1:14001', role: 'Sardor', is_sub: false },
          { id: 'm-902', nickname: 'Savitsky', game_id: 'STEAM_0:0:14002', role: 'AWPer', is_sub: false },
          { id: 'm-903', nickname: 'Qoraqalpoq', game_id: 'STEAM_0:1:14003', role: 'Rifler', is_sub: false },
          { id: 'm-904', nickname: 'Ustyurt', game_id: 'STEAM_0:0:14004', role: 'Support', is_sub: false },
          { id: 'm-905', nickname: 'Moynaq', game_id: 'STEAM_0:1:14005', role: 'Entry', is_sub: false }
        ]
      }
    ],
    matches: [
      {
        id: 'QF-1',
        round: 'QF',
        round_name: 'Chorak Final 1',
        team1_id: 'team-1',
        team2_id: 'team-2',
        score1: 0,
        score2: 0,
        status: 'LIVE',
        winner_id: null,
        next_match_id: 'SF-1',
        next_slot: 1,
        waiting_label_1: 'Kutilmoqda',
        waiting_label_2: 'Kutilmoqda',
        scheduled_at: '16.12.2026 18:00'
      },
      {
        id: 'QF-2',
        round: 'QF',
        round_name: 'Chorak Final 2',
        team1_id: 'team-3',
        team2_id: 'team-4',
        score1: 0,
        score2: 0,
        status: 'UPCOMING',
        winner_id: null,
        next_match_id: 'SF-1',
        next_slot: 2,
        waiting_label_1: 'Kutilmoqda',
        waiting_label_2: 'Kutilmoqda',
        scheduled_at: '16.12.2026 19:30'
      },
      {
        id: 'QF-3',
        round: 'QF',
        round_name: 'Chorak Final 3',
        team1_id: 'team-5',
        team2_id: 'team-6',
        score1: 0,
        score2: 0,
        status: 'UPCOMING',
        winner_id: null,
        next_match_id: 'SF-2',
        next_slot: 1,
        waiting_label_1: 'Kutilmoqda',
        waiting_label_2: 'Kutilmoqda',
        scheduled_at: '16.12.2026 21:00'
      },
      {
        id: 'QF-4',
        round: 'QF',
        round_name: 'Chorak Final 4',
        team1_id: 'team-7',
        team2_id: 'team-8',
        score1: 0,
        score2: 0,
        status: 'UPCOMING',
        winner_id: null,
        next_match_id: 'SF-2',
        next_slot: 2,
        waiting_label_1: 'Kutilmoqda',
        waiting_label_2: 'Kutilmoqda',
        scheduled_at: '16.12.2026 22:30'
      },
      {
        id: 'SF-1',
        round: 'SF',
        round_name: 'Yarim Final 1',
        team1_id: null,
        team2_id: null,
        score1: 0,
        score2: 0,
        status: 'WAITING',
        winner_id: null,
        next_match_id: 'FINAL',
        next_slot: 1,
        waiting_label_1: 'Kutilmoqda (QF-1 g‘olibi)',
        waiting_label_2: 'Kutilmoqda (QF-2 g‘olibi)',
        scheduled_at: '17.12.2026 18:00'
      },
      {
        id: 'SF-2',
        round: 'SF',
        round_name: 'Yarim Final 2',
        team1_id: null,
        team2_id: null,
        score1: 0,
        score2: 0,
        status: 'WAITING',
        winner_id: null,
        next_match_id: 'FINAL',
        next_slot: 2,
        waiting_label_1: 'Kutilmoqda (QF-3 g‘olibi)',
        waiting_label_2: 'Kutilmoqda (QF-4 g‘olibi)',
        scheduled_at: '17.12.2026 20:00'
      },
      {
        id: 'FINAL',
        round: 'FINAL',
        round_name: 'GRAND FINAL',
        team1_id: null,
        team2_id: null,
        score1: 0,
        score2: 0,
        status: 'WAITING',
        winner_id: null,
        next_match_id: null,
        next_slot: null,
        waiting_label_1: 'Kutilmoqda (SF-1 g‘olibi)',
        waiting_label_2: 'Kutilmoqda (SF-2 g‘olibi)',
        scheduled_at: '18.12.2026 20:00'
      }
    ],
    audit_logs: [
      {
        id: 'log-1',
        time: nowFormatted(),
        actor: 'Bobur Karimov (Admin)',
        role: 'ORGANIZER',
        action: '8 ta tasdiqlangan jamoadan Single Elimination turnir setkasi shakllantirildi.'
      }
    ]
  };
}

function saveState(state) {
  cachedState = state;
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    // Ignore read-only fs errors in serverless
  }
}

function loadState() {
  if (cachedState) return cachedState;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.tournament && Array.isArray(parsed.matches)) {
        cachedState = parsed;
        return cachedState;
      }
    }
  } catch (err) {
    // Fallback to default
  }
  const initial = createDefaultState();
  saveState(initial);
  return initial;
}

function addAudit(state, actor, role, action) {
  state.audit_logs.unshift({
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    time: nowFormatted(),
    actor: actor || 'Tizim',
    role: role || 'SYSTEM',
    action
  });
  if (state.audit_logs.length > 50) {
    state.audit_logs = state.audit_logs.slice(0, 50);
  }
}

function isValidBo3Score(s1, s2) {
  return (
    (s1 === 2 && s2 === 0) ||
    (s1 === 2 && s2 === 1) ||
    (s1 === 0 && s2 === 2) ||
    (s1 === 1 && s2 === 2)
  );
}

function applyMatchResult(state, match, s1, s2, actorName, actorRole, isOverride = false) {
  match.score1 = s1;
  match.score2 = s2;
  match.status = 'CONFIRMED';
  const winnerId = s1 > s2 ? match.team1_id : match.team2_id;
  match.winner_id = winnerId;

  const t1 = state.teams.find((t) => t.id === match.team1_id);
  const t2 = state.teams.find((t) => t.id === match.team2_id);
  const winnerTeam = state.teams.find((t) => t.id === winnerId);

  if (match.next_match_id) {
    const nextMatch = state.matches.find((m) => m.id === match.next_match_id);
    if (nextMatch) {
      if (match.next_slot === 1) {
        nextMatch.team1_id = winnerId;
      } else if (match.next_slot === 2) {
        nextMatch.team2_id = winnerId;
      }
      if (nextMatch.team1_id && nextMatch.team2_id && nextMatch.status === 'WAITING') {
        nextMatch.status = 'LIVE';
      }
    }
  }

  const prefix = isOverride ? '[Admin Tahriri] ' : '';
  addAudit(
    state,
    actorName,
    actorRole,
    `${prefix}${match.id} (${t1 ? t1.name : 'TBD'} vs ${t2 ? t2.name : 'TBD'}) natijasi ${s1}:${s2} deb tasdiqlandi. G‘olib: ${winnerTeam ? winnerTeam.name : winnerId}.`
  );
}

function buildBracketFromApproved(state, shuffle = false) {
  let approved = state.teams.filter((t) => t.status === 'APPROVED');
  if (approved.length < 8) {
    throw new Error(`Setka yaratish uchun kamida 8 ta tasdiqlangan jamoa kerak (hozir: ${approved.length} ta).`);
  }
  approved = approved.slice(0, 8);
  if (shuffle) {
    for (let i = approved.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [approved[i], approved[j]] = [approved[j], approved[i]];
    }
  }
  approved.forEach((t, idx) => {
    t.seed = idx + 1;
  });

  state.matches = [
    {
      id: 'QF-1',
      round: 'QF',
      round_name: 'Chorak Final 1',
      team1_id: approved[0].id,
      team2_id: approved[1].id,
      score1: 0,
      score2: 0,
      status: 'LIVE',
      winner_id: null,
      next_match_id: 'SF-1',
      next_slot: 1,
      waiting_label_1: 'Kutilmoqda',
      waiting_label_2: 'Kutilmoqda',
      scheduled_at: '16.12.2026 18:00'
    },
    {
      id: 'QF-2',
      round: 'QF',
      round_name: 'Chorak Final 2',
      team1_id: approved[2].id,
      team2_id: approved[3].id,
      score1: 0,
      score2: 0,
      status: 'UPCOMING',
      winner_id: null,
      next_match_id: 'SF-1',
      next_slot: 2,
      waiting_label_1: 'Kutilmoqda',
      waiting_label_2: 'Kutilmoqda',
      scheduled_at: '16.12.2026 19:30'
    },
    {
      id: 'QF-3',
      round: 'QF',
      round_name: 'Chorak Final 3',
      team1_id: approved[4].id,
      team2_id: approved[5].id,
      score1: 0,
      score2: 0,
      status: 'UPCOMING',
      winner_id: null,
      next_match_id: 'SF-2',
      next_slot: 1,
      waiting_label_1: 'Kutilmoqda',
      waiting_label_2: 'Kutilmoqda',
      scheduled_at: '16.12.2026 21:00'
    },
    {
      id: 'QF-4',
      round: 'QF',
      round_name: 'Chorak Final 4',
      team1_id: approved[6].id,
      team2_id: approved[7].id,
      score1: 0,
      score2: 0,
      status: 'UPCOMING',
      winner_id: null,
      next_match_id: 'SF-2',
      next_slot: 2,
      waiting_label_1: 'Kutilmoqda',
      waiting_label_2: 'Kutilmoqda',
      scheduled_at: '16.12.2026 22:30'
    },
    {
      id: 'SF-1',
      round: 'SF',
      round_name: 'Yarim Final 1',
      team1_id: null,
      team2_id: null,
      score1: 0,
      score2: 0,
      status: 'WAITING',
      winner_id: null,
      next_match_id: 'FINAL',
      next_slot: 1,
      waiting_label_1: 'Kutilmoqda (QF-1 g‘olibi)',
      waiting_label_2: 'Kutilmoqda (QF-2 g‘olibi)',
      scheduled_at: '17.12.2026 18:00'
    },
    {
      id: 'SF-2',
      round: 'SF',
      round_name: 'Yarim Final 2',
      team1_id: null,
      team2_id: null,
      score1: 0,
      score2: 0,
      status: 'WAITING',
      winner_id: null,
      next_match_id: 'FINAL',
      next_slot: 2,
      waiting_label_1: 'Kutilmoqda (QF-3 g‘olibi)',
      waiting_label_2: 'Kutilmoqda (QF-4 g‘olibi)',
      scheduled_at: '17.12.2026 20:00'
    },
    {
      id: 'FINAL',
      round: 'FINAL',
      round_name: 'GRAND FINAL',
      team1_id: null,
      team2_id: null,
      score1: 0,
      score2: 0,
      status: 'WAITING',
      winner_id: null,
      next_match_id: null,
      next_slot: null,
      waiting_label_1: 'Kutilmoqda (SF-1 g‘olibi)',
      waiting_label_2: 'Kutilmoqda (SF-2 g‘olibi)',
      scheduled_at: '18.12.2026 20:00'
    }
  ];
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function serveStatic(req, res, pathname) {
  let cleanPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  cleanPath = path.normalize(cleanPath).replace(/^(\.\.[\/\\])+/, '');
  const fullPath = path.join(__dirname, 'public', cleanPath);

  if (!fullPath.startsWith(path.join(__dirname, 'public'))) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        fs.readFile(path.join(__dirname, 'public', 'index.html'), (err2, indexContent) => {
          if (err2) {
            res.writeHead(404);
            return res.end('Not Found');
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(indexContent);
        });
        return;
      }
      res.writeHead(500);
      return res.end('Server Error');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
}

async function handleRequest(req, res) {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  try {
    if (method === 'GET' && pathname === '/api/state') {
      const state = loadState();
      return sendJson(res, 200, {
        ok: true,
        tournament: state.tournament,
        teams: state.teams,
        matches: state.matches,
        audit_logs: state.audit_logs,
        referees: state.users.filter((u) => u.role === 'REFEREE').map((u) => ({ id: u.id, name: u.name, email: u.email }))
      });
    }

    if (method === 'POST' && pathname === '/api/login') {
      const body = await readBody(req);
      const state = loadState();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '').trim();
      const user = state.users.find((u) => u.email.toLowerCase() === email && u.password === password);
      if (!user) {
        return sendJson(res, 401, { ok: false, error: 'Email yoki parol noto‘g‘ri!' });
      }
      return sendJson(res, 200, {
        ok: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          team_id: user.team_id || null
        }
      });
    }
if (method === 'POST' && pathname === '/api/matches/confirm') {
      const body = await readBody(req);
      const state = loadState();
      const match = state.matches.find((m) => m.id === body.match_id);
      if (!match) {
        return sendJson(res, 404, { ok: false, error: 'Uchrashuv topilmadi.', code: 'MATCH_NOT_FOUND' });
      }
      if (!match.team1_id || !match.team2_id) {
        return sendJson(res, 400, { ok: false, error: 'Ikkala jamoa ham aniqlanmaguncha hisob kiritib bo‘lmaydi.', code: 'TEAMS_NOT_READY' });
      }
      if (match.status === 'CONFIRMED') {
        return sendJson(res, 409, {
          ok: false,
          error: 'Bu uchrashuv natijasi allaqachon tasdiqlangan.',
          code: 'ALREADY_CONFIRMED'
        });
      }
      const s1 = Number(body.score1);
      const s2 = Number(body.score2);
      // B01 biznes qoida: faqat butun sonli Bo3 g'oliblik hisoblari (2:0, 2:1, 0:2, 1:2) qabul qilinadi
      if (!Number.isInteger(s1) || !Number.isInteger(s2) || !isValidBo3Score(s1, s2)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Bo3 formatida faqat 2:0, 2:1, 0:2 yoki 1:2 hisoblari tasdiqlanadi!',
          code: 'INVALID_BO3_SCORE'
        });
      }
      applyMatchResult(state, match, s1, s2, body.actor || 'Hakam', 'REFEREE', false);
      saveState(state);
      return sendJson(res, 200, {
        ok: true,
        code: 'CONFIRMED',
        match_id: match.id,
        winner_id: match.winner_id,
        message: `${match.id} natijasi (${s1}:${s2}) tasdiqlandi!`
      });
    }
      applyMatchResult(state, match, s1, s2, body.actor || 'Hakam', 'REFEREE', false);
      saveState(state);
      return sendJson(res, 200, { ok: true, message: `${match.id} natijasi (${s1}:${s2}) tasdiqlandi!` });
    }

    if (method === 'POST' && pathname === '/api/teams/register') {
      const body = await readBody(req);
      const state = loadState();
      if (state.tournament.roster_locked) {
        return sendJson(res, 400, { ok: false, error: 'Tashkilotchi tarkiblarni muzlatgan (Roster Lock). Yangi ariza yopiq.' });
      }
      const name = String(body.name || '').trim();
      const tag = String(body.tag || '').trim().toUpperCase().slice(0, 4) || 'NEW';
      const captainName = String(body.captain_name || '').trim();
      const captainEmail = String(body.captain_email || '').trim().toLowerCase();
      const members = Array.isArray(body.members) ? body.members : [];

      if (!name || !captainName) {
        return sendJson(res, 400, { ok: false, error: 'Jamoa nomi va sardor ismi kiritilishi shart.' });
      }
      if (members.length < state.tournament.min_players || members.length > state.tournament.max_players) {
        return sendJson(res, 400, {
          ok: false,
          error: `Jamoa tarkibida ${state.tournament.min_players} dan ${state.tournament.max_players} tagacha o‘yinchi bo‘lishi shart.`
        });
      }

      const newTeamId = 'team-' + Date.now();
      const newTeam = {
        id: newTeamId,
        name,
        tag,
        captain_name: captainName,
        captain_email: captainEmail || `cap_${Date.now()}@nexus.uz`,
        status: 'PENDING',
        seed: state.teams.length + 1,
        members: members.map((m, i) => ({
          id: 'm-' + Date.now() + '-' + i,
          nickname: String(m.nickname || '').trim(),
          game_id: String(m.game_id || '').trim() || `STEAM_0:1:${10000 + i}`,
          role: String(m.role || (i === 0 ? 'Sardor' : 'O‘yinchi')).trim(),
          is_sub: i >= 5
        }))
      };
      state.teams.push(newTeam);
      addAudit(state, captainName, 'CAPTAIN', `Yangi jamoa ariza topshirdi: "${name}" [${tag}] (${newTeam.members.length} o‘yinchi).`);
      saveState(state);
      return sendJson(res, 200, { ok: true, team: newTeam, message: 'Ariza yuborildi! Admin tasdiqlashini kuting.' });
    }

    if (method === 'POST' && pathname === '/api/teams/roster') {
      const body = await readBody(req);
      const state = loadState();
      if (state.tournament.roster_locked) {
        return sendJson(res, 400, { ok: false, error: 'Tarkib muzlatilgan (Roster Lock)! O‘zgartirish mumkin emas.' });
      }
      const team = state.teams.find((t) => t.id === body.team_id);
      if (!team) {
        return sendJson(res, 404, { ok: false, error: 'Jamoa topilmadi.' });
      }
      if (body.action === 'add') {
        if (team.members.length >= state.tournament.max_players) {
          return sendJson(res, 400, { ok: false, error: `Maksimal o‘yinchilar soni (${state.tournament.max_players}) to‘lgan.` });
        }
        const nickname = String(body.nickname || '').trim();
        const gameId = String(body.game_id || '').trim();
        const role = String(body.role || 'O‘yinchi').trim();
        if (!nickname || !gameId) {
          return sendJson(res, 400, { ok: false, error: 'Nikneym va Game ID kiritilishi shart.' });
        }
        team.members.push({
          id: 'm-' + Date.now(),
          nickname,
          game_id: gameId,
          role,
          is_sub: Boolean(body.is_sub)
        });
        addAudit(state, team.captain_name, 'CAPTAIN', `"${team.name}" tarkibiga ${nickname} (${gameId}) qo‘shildi.`);
      } else if (body.action === 'remove') {
        if (team.members.length <= state.tournament.min_players) {
          return sendJson(res, 400, {
            ok: false,
            error: `Tarkibda kamida ${state.tournament.min_players} nafar o‘yinchi qolishi shart!`
          });
        }
        const removed = team.members.find((m) => m.id === body.member_id);
        team.members = team.members.filter((m) => m.id !== body.member_id);
        addAudit(state, team.captain_name, 'CAPTAIN', `"${team.name}" tarkibidan ${removed ? removed.nickname : 'o‘yinchi'} chiqarildi.`);
      }
      saveState(state);
      return sendJson(res, 200, { ok: true, team });
    }

    if (method === 'POST' && pathname === '/api/admin/tournament') {
      const body = await readBody(req);
      const state = loadState();
      if (body.title !== undefined) state.tournament.title = String(body.title).trim() || state.tournament.title;
      if (body.game !== undefined) state.tournament.game = String(body.game).trim() || state.tournament.game;
      if (body.reg_deadline !== undefined) state.tournament.reg_deadline = String(body.reg_deadline);
      if (body.min_players !== undefined) state.tournament.min_players = Math.max(1, Number(body.min_players) || 5);
      if (body.max_players !== undefined) state.tournament.max_players = Math.max(state.tournament.min_players, Number(body.max_players) || 6);
      if (body.roster_locked !== undefined) state.tournament.roster_locked = Boolean(body.roster_locked);

      addAudit(
        state,
        body.actor || 'Admin',
        'ORGANIZER',
        `Turnir sozlamalari yangilandi (Roster Lock: ${state.tournament.roster_locked ? 'YOQILGAN' : 'OCHIQ'}).`
      );
      saveState(state);
      return sendJson(res, 200, { ok: true, tournament: state.tournament, message: 'Turnir sozlamalari saqlandi!' });
    }

    if (method === 'POST' && pathname === '/api/admin/teams') {
      const body = await readBody(req);
      const state = loadState();
      const action = body.action;

      if (action === 'status') {
        const team = state.teams.find((t) => t.id === body.team_id);
        if (!team) return sendJson(res, 404, { ok: false, error: 'Jamoa topilmadi.' });
        const newStatus = body.status;
        if (newStatus === 'APPROVED' && team.status !== 'APPROVED') {
          const approvedCount = state.teams.filter((t) => t.status === 'APPROVED').length;
          if (approvedCount >= 8) {
            return sendJson(res, 400, {
              ok: false,
              error: 'Turnir setkasi 8 ta jamoaga mo‘ljallangan! Avval boshqa jamoani rad eting.'
            });
          }
        }
        team.status = newStatus;
        addAudit(state, body.actor || 'Admin', 'ORGANIZER', `"${team.name}" jamoasi holati o‘zgartirildi: ${newStatus}.`);
      } else if (action === 'delete') {
        const team = state.teams.find((t) => t.id === body.team_id);
        if (!team) return sendJson(res, 404, { ok: false, error: 'Jamoa topilmadi.' });
        const inMatch = state.matches.some((m) => m.team1_id === team.id || m.team2_id === team.id);
        if (inMatch && team.status === 'APPROVED') {
          return sendJson(res, 400, {
            ok: false,
            error: 'Setkada qatnashayotgan jamoani o‘chirishdan oldin uni rad eting va setkani qayta tuzing.'
          });
        }
        state.teams = state.teams.filter((t) => t.id !== team.id);
        addAudit(state, body.actor || 'Admin', 'ORGANIZER', `"${team.name}" jamoasi ro‘yxatdan o‘chirildi.`);
      } else if (action === 'create') {
        const name = String(body.name || '').trim();
        const tag = String(body.tag || '').trim().toUpperCase().slice(0, 4) || 'PRO';
        const captain = String(body.captain_name || 'Sardor').trim();
        if (!name) return sendJson(res, 400, { ok: false, error: 'Jamoa nomini kiriting.' });
        const approvedCount = state.teams.filter((t) => t.status === 'APPROVED').length;
        const status = approvedCount < 8 ? 'APPROVED' : 'PENDING';
        const newTeam = {
          id: 'team-' + Date.now(),
          name,
          tag,
          captain_name: captain,
          captain_email: `${tag.toLowerCase()}@nexus.uz`,
          status,
          seed: state.teams.length + 1,
          members: [
            { id: 'm-' + Date.now() + '-1', nickname: `${tag}_Cap`, game_id: 'STEAM_0:1:50001', role: 'Sardor', is_sub: false },
            { id: 'm-' + Date.now() + '-2', nickname: `${tag}_Awp`, game_id: 'STEAM_0:0:50002', role: 'AWPer', is_sub: false },
            { id: 'm-' + Date.now() + '-3', nickname: `${tag}_Entry`, game_id: 'STEAM_0:1:50003', role: 'Entry', is_sub: false },
            { id: 'm-' + Date.now() + '-4', nickname: `${tag}_Supp`, game_id: 'STEAM_0:0:50004', role: 'Support', is_sub: false },
            { id: 'm-' + Date.now() + '-5', nickname: `${tag}_Lurk`, game_id: 'STEAM_0:1:50005', role: 'Lurker', is_sub: false }
          ]
        };
        state.teams.push(newTeam);
        addAudit(state, body.actor || 'Admin', 'ORGANIZER', `Admin tomonidan yangi jamoa qo‘shildi: "${name}" (${status}).`);
      }

      saveState(state);
      return sendJson(res, 200, { ok: true, message: 'Jamoalar ro‘yxati yangilandi.' });
    }

    if (method === 'POST' && pathname === '/api/admin/bracket/generate') {
      const body = await readBody(req);
      const state = loadState();
      buildBracketFromApproved(state, Boolean(body.shuffle));
      state.tournament.roster_locked = true;
      addAudit(
        state,
        body.actor || 'Admin',
        'ORGANIZER',
        `8 ta tasdiqlangan jamoadan yangi turnir setkasi (${body.shuffle ? 'tasodifiy qur’a' : 'tartib bo‘yicha'}) yaratildi va tarkiblar muzlatildi.`
      );
      saveState(state);
      return sendJson(res, 200, { ok: true, message: 'Turnir setkasi muvaffaqiyatli yaratildi!' });
    }

    if (method === 'POST' && pathname === '/api/admin/matches/update') {
      const body = await readBody(req);
      const state = loadState();
      const match = state.matches.find((m) => m.id === body.match_id);
      if (!match) return sendJson(res, 404, { ok: false, error: 'Uchrashuv topilmadi.' });

      if (body.mode === 'schedule') {
        if (body.scheduled_at) match.scheduled_at = String(body.scheduled_at).trim();
        if (body.status && ['LIVE', 'UPCOMING', 'WAITING'].includes(body.status)) {
          match.status = body.status;
        }
        addAudit(state, body.actor || 'Admin', 'ORGANIZER', `${match.id} vaqti/holati yangilandi: ${match.scheduled_at} (${match.status}).`);
      } else if (body.mode === 'override_score') {
        if (!match.team1_id || !match.team2_id) {
          return sendJson(res, 400, { ok: false, error: 'Jamoalar hali bu bosqichga chiqmagan.' });
        }
        const s1 = Number(body.score1);
        const s2 = Number(body.score2);
        if (!isValidBo3Score(s1, s2)) {
          return sendJson(res, 400, { ok: false, error: 'Bo3 formatida faqat 2:0, 2:1, 0:2 yoki 1:2 hisoblari kiritiladi!' });
        }
        applyMatchResult(state, match, s1, s2, body.actor || 'Admin', 'ORGANIZER', true);
      }

      saveState(state);
      return sendJson(res, 200, { ok: true, message: `${match.id} muvaffaqiyatli yangilandi!` });
    }

    if (method === 'POST' && pathname === '/api/admin/referees') {
      const body = await readBody(req);
      const state = loadState();
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      if (!name || !email) {
        return sendJson(res, 400, { ok: false, error: 'Hakam ismi va emailini kiriting.' });
      }
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return sendJson(res, 400, { ok: false, error: 'Bu email allaqachon ro‘yxatdan o‘tgan.' });
      }
      state.users.push({
        id: 'u-ref-' + Date.now(),
        name: `${name} (Hakam)`,
        email,
        password: String(body.password || 'hakam123'),
        role: 'REFEREE'
      });
      addAudit(state, body.actor || 'Admin', 'ORGANIZER', `Yangi hakam tayinlandi: ${name} (${email}).`);
      saveState(state);
      return sendJson(res, 200, { ok: true, message: 'Yangi hakam qo‘shildi!' });
    }

    if (method === 'POST' && pathname === '/api/admin/reset') {
      const body = await readBody(req);
      const fresh = createDefaultState();
      addAudit(fresh, body.actor || 'Admin', 'ORGANIZER', 'Tizim bir bosishda Demo boshlang‘ich holatiga qaytarildi.');
      saveState(fresh);
      return sendJson(res, 200, { ok: true, message: 'Demo holatiga qaytarildi! QF-1 (2:1) sinovi uchun tayyor.' });
    }

    if (method === 'GET') {
      return serveStatic(req, res, pathname);
    }

    return sendJson(res, 404, { ok: false, error: 'Endpoint topilmadi' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || 'Server xatosi' });
  }
}

if (require.main === module) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, () => {
    console.log(`NEXUS Esports P02 ishga tushdi: http://localhost:${PORT}`);
  });
}

module.exports = handleRequest;
