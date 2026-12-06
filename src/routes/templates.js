const express = require('express');
const retrieval = require('../retrieval');

const router = express.Router();

function asyncRoute(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

router.get('/tags', asyncRoute(async (_req, res) => {
  res.json({ tags: await retrieval.listTags() });
}));

router.get('/templates', asyncRoute(async (req, res) => {
  const templates = await retrieval.searchTemplates(retrieval.readFilters(req.query));
  res.json({ templates });
}));

router.get('/templates/:templateId', asyncRoute(async (req, res) => {
  const card = await retrieval.getTemplate(req.params.templateId);
  if (!card) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  res.json(card);
}));

module.exports = { router, asyncRoute };
