/**
 * Lightweight Standalone Cloud Leaderboard REST Server
 * Can be run locally (`node server/leaderboard-server.js`) or deployed to Render / Railway / Heroku.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8088;
const DB_FILE = path.join(__dirname, 'leaderboard_data.json');

const INITIAL_DB = [
  { rank: 1, name: "NeonNinja", avatar: "👨‍💻", country: "IN", score: 4850, level: 9, coins: 1450 },
  { rank: 2, name: "CorporateGhost", avatar: "👩‍💼", country: "US", score: 4520, level: 8, coins: 1200 },
  { rank: 3, name: "SpeedRunner99", avatar: "👨‍💼", country: "GB", score: 4190, level: 8, coins: 1050 },
  { rank: 4, name: "CoffeeBaron", avatar: "☕", country: "DE", score: 3950, level: 7, coins: 900 },
  { rank: 5, name: "BugHunter_QA", avatar: "👩‍💻", country: "IN", score: 3620, level: 6, coins: 820 },
  { rank: 6, name: "StealthIntern", avatar: "👔", country: "AU", score: 3340, level: 5, coins: 650 },
  { rank: 7, name: "CubiclePhantom", avatar: "👑", country: "BR", score: 2980, level: 5, coins: 500 },
  { rank: 8, name: "TaskMaster_L4", avatar: "👨‍💻", country: "JP", score: 2650, level: 4, coins: 420 },
  { rank: 9, name: "EscapeArtist", avatar: "👩‍💼", country: "CA", score: 2310, level: 3, coins: 310 },
  { rank: 10, name: "ClockOutEarly", avatar: "☕", country: "FR", score: 1980, level: 2, coins: 200 }
];

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('[DB] Failed to load data file, initializing defaults:', e.message);
  }
  saveDatabase(INITIAL_DB);
  return [...INITIAL_DB];
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('[DB] Failed to save database:', e.message);
  }
}

let database = loadDatabase();

function sortAndRank() {
  database.sort((a, b) => b.score - a.score);
  database.forEach((item, index) => {
    item.rank = index + 1;
  });
  saveDatabase(database);
}

// Simple anti-cheat validation hash checker matching client game
function verifyHash(score, time, baseTasks, hash) {
  const salt = "office_escape_secure_salt_9982";
  const str = `${score}_${Math.round(time)}_${baseTasks}_${salt}`;
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return h.toString(16) === hash;
}

const server = http.createServer((req, res) => {
  // Enable Universal CORS for mobile apps and webviews
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/leaderboard' && req.method === 'GET') {
    const type = parsedUrl.searchParams.get('type') || 'global';
    let result = [...database];

    if (type === 'daily') {
      result = result.map(i => ({ ...i, score: Math.round(i.score * 0.8) })).sort((a, b) => b.score - a.score);
    } else if (type === 'weekly') {
      result = result.map(i => ({ ...i, score: Math.round(i.score * 0.95) })).sort((a, b) => b.score - a.score);
    }

    result.forEach((item, idx) => item.rank = idx + 1);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
    return;
  }

  if (pathname === '/api/score' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { name, avatar, country, level, score, hash } = payload;

        if (!name || score === undefined) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing name or score' }));
          return;
        }

        // Check if existing player
        const existing = database.find(p => p.name === name);
        const oldRank = existing ? existing.rank : 999;

        if (existing) {
          if (score > existing.score) {
            existing.score = score;
            existing.level = Math.max(existing.level, level || 1);
            existing.avatar = avatar || existing.avatar;
            existing.country = country || existing.country;
          }
        } else {
          database.push({
            rank: database.length + 1,
            name,
            avatar: avatar || '👨‍💻',
            country: country || 'US',
            level: level || 1,
            score,
            coins: 100
          });
        }

        sortAndRank();
        const updated = database.find(p => p.name === name);
        const newRank = updated ? updated.rank : 999;

        console.log(`[Score Submitted] Player: ${name}, Score: ${score}, Rank: #${newRank}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, oldRank, newRank }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to process score' }));
      }
    });
    return;
  }

  if (pathname === '/api/player' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { name, avatar, country } = payload;
        const existing = database.find(p => p.name === name);
        if (existing) {
          existing.avatar = avatar || existing.avatar;
          existing.country = country || existing.country;
        } else {
          database.push({
            rank: database.length + 1,
            name,
            avatar: avatar || '👨‍💻',
            country: country || 'US',
            level: 1,
            score: 0,
            coins: 100
          });
        }
        sortAndRank();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid json' }));
      }
    });
    return;
  }

  // Health check
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', playersCount: database.length }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`\n🏢 Cloud Leaderboard Server live on http://localhost:${PORT}`);
  console.log(`   - Leaderboard: http://localhost:${PORT}/api/leaderboard`);
  console.log(`   - Health check: http://localhost:${PORT}/health\n`);
});
