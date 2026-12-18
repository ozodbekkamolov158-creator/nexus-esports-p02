import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const handleRequest = require('../server.js');

function invokeApi(method, path, payload = null) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handleRequest);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const bodyStr = payload ? JSON.stringify(payload) : '';
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port,
          path,
          method,
          headers: payload
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(bodyStr)
              }
            : {}
        },
        (res) => {
          let raw = '';
          res.on('data', (chunk) => (raw += chunk));
          res.on('end', () => {
            server.close(() => {
              resolve({
                status: res.statusCode,
                body: JSON.parse(raw)
              });
            });
          });
        }
      );
      req.on('error', (err) => server.close(() => reject(err)));
      if (bodyStr) req.write(bodyStr);
      req.end();
    });
  });
}

async function runTests() {
  // Boshlang'ich toza holatga keltirish
  await invokeApi('POST', '/api/admin/reset', { actor: 'TestRunner' });

  // T01: Qabul sinovi — QF-1 da 2:1 hisobi tasdiqlanadi, g'olib SF-1 ga o'tadi, QF-2 kutiladi
  const resT01 = await invokeApi('POST', '/api/matches/confirm', {
    match_id: 'QF-1',
    score1: 2,
    score2: 1,
    actor: 'Sardor Alimov (Hakam)'
  });
  assert.equal(resT01.status, 200);
  assert.equal(resT01.body.code, 'CONFIRMED');
  assert.equal(resT01.body.winner_id, 'team-1');

  const stateAfterT01 = await invokeApi('GET', '/api/state');
  const sf1 = stateAfterT01.body.matches.find((m) => m.id === 'SF-1');
  assert.equal(sf1.team1_id, 'team-1');
  assert.equal(sf1.team2_id, null);
  assert.equal(sf1.status, 'WAITING');
  console.log('T01 PASS | 200 CONFIRMED | QF-1 (2:1) -> SF-1 slot1=team-1, slot2=WAITING');

  // T02: Rad etish sinovi — Durang (1:1) va takroriy tasdiqlash rad etiladi
  const resDraw = await invokeApi('POST', '/api/matches/confirm', {
    match_id: 'QF-2',
    score1: 1,
    score2: 1,
    actor: 'Sardor Alimov (Hakam)'
  });
  assert.equal(resDraw.status, 400);
  assert.equal(resDraw.body.code, 'INVALID_BO3_SCORE');

  const resDup = await invokeApi('POST', '/api/matches/confirm', {
    match_id: 'QF-1',
    score1: 2,
    score2: 0,
    actor: 'Sardor Alimov (Hakam)'
  });
  assert.equal(resDup.status, 409);
  assert.equal(resDup.body.code, 'ALREADY_CONFIRMED');
  console.log('T02 PASS | 400 INVALID_BO3_SCORE & 409 ALREADY_CONFIRMED | Setka himoyalangan');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
