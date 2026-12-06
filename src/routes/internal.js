const crypto = require('crypto');
const express = require('express');
const retrieval = require('../retrieval');
const { asyncRoute } = require('./templates');

const internal = express.Router();

function tokenMatches(got, expected) {
  if (!expected || got === undefined) return false;
  const left = Buffer.from(String(got));
  const right = Buffer.from(String(expected));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

internal.use((req, res, next) => {
  if (!tokenMatches(req.get('X-Internal-Token'), process.env.INTERNAL_TOKEN)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  next();
});

internal.post('/templates/:templateId/status', asyncRoute(async (req, res) => {
  const updated = await retrieval.setStatus(req.params.templateId, req.body && req.body.status);
  if (!updated) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  res.json(updated);
}));

internal.get('/trace', asyncRoute(async (req, res) => {
  res.json(await retrieval.trace(retrieval.readFilters(req.query)));
}));

function sendError(err, res) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json(err.body || { error: status >= 500 ? 'internal_error' : 'bad_request' });
}

module.exports = { internal, sendError };
