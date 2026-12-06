import http from 'node:http';
import { computeGamePerformance, getAttributeUpgradeCost } from './progressionEngine.js';

const PORT = Number(process.env.PORT || 4000);

// In-memory state store for local API mode (paired with client persistence & db/schema.sql)
const state = {
  players: [],
  games: [],
  transactions: []
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'myplayer-evolution' });
  }

  if (req.method === 'GET' && url.pathname === '/api/state') {
    return sendJson(res, 200, state);
  }

  if (req.method === 'POST' && url.pathname === '/api/evaluate-game') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { game, rules } = JSON.parse(body || '{}');
        const result = computeGamePerformance(game || {}, rules || {});
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/upgrade-cost') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { currentValue } = JSON.parse(body || '{}');
        const cost = getAttributeUpgradeCost(Number(currentValue));
        return sendJson(res, 200, { cost });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    });
    return;
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`MyPLAYER Evolution API listening on http://localhost:${PORT}`);
});
