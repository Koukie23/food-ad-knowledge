const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { asyncRoute } = require('./templates');
const projects = require('../projects');
const { httpError } = require('../httpError');

const router = express.Router();

router.param('projectId', (req, res, next, id) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    next(httpError(404, { error: 'not_found' }));
    return;
  }
  next();
});
const uploadRoot = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
fs.mkdirSync(uploadRoot, { recursive: true });

const upload = multer({
  dest: uploadRoot,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

router.get('/', asyncRoute(async (_req, res) => {
  res.json({ projects: await projects.listProjects() });
}));

router.get('/videos', asyncRoute(async (_req, res) => {
  res.json({ videos: await projects.listVideos() });
}));

router.post('/', asyncRoute(async (_req, res) => {
  res.status(201).json(await projects.createProject());
}));

router.get('/:projectId', asyncRoute(async (req, res) => {
  const project = await projects.loadProject(req.params.projectId);
  if (!project) throw httpError(404, { error: 'not_found' });
  res.json(project);
}));

router.put('/:projectId/product', asyncRoute(async (req, res) => {
  res.json(await projects.saveProduct(req.params.projectId, req.body || {}));
}));

router.post('/:projectId/images', upload.single('image'), asyncRoute(async (req, res) => {
  res.json(await projects.saveImage(req.params.projectId, req.body.role, req.file));
}));

router.get('/:projectId/images/:imageId', asyncRoute(async (req, res) => {
  const image = await projects.readImage(req.params.projectId, req.params.imageId);
  if (!image) throw httpError(404, { error: 'not_found' });
  res.type(image.mime_type).sendFile(image.path);
}));

router.put('/:projectId/brief', asyncRoute(async (req, res) => {
  res.json(await projects.saveBrief(req.params.projectId, req.body || {}));
}));

router.get('/:projectId/template-candidates', asyncRoute(async (req, res) => {
  res.json(await projects.candidateTemplates(req.params.projectId));
}));

router.post('/:projectId/template', asyncRoute(async (req, res) => {
  res.json(await projects.chooseTemplate(req.params.projectId, (req.body || {}).template_id));
}));

router.put('/:projectId/creative', asyncRoute(async (req, res) => {
  res.json(await projects.saveDraft(req.params.projectId, 'creative', req.body || {}));
}));

router.post('/:projectId/creative/generate', asyncRoute(async () => {
  throw projects.notConfigured('creative');
}));

router.post('/:projectId/script/generate', asyncRoute(async (req, res) => {
  res.json(await projects.reviseScript(req.params.projectId, {}));
}));

router.post('/:projectId/script/revise', asyncRoute(async (req, res) => {
  res.json(await projects.reviseScript(req.params.projectId, req.body || {}));
}));

router.put('/:projectId/script', asyncRoute(async (req, res) => {
  res.json(await projects.saveDraft(req.params.projectId, 'script', req.body || {}));
}));

router.post('/:projectId/check', asyncRoute(async (req, res) => {
  res.json(await projects.checkProject(req.params.projectId));
}));

router.post('/:projectId/video', asyncRoute(async (req, res) => {
  res.status(202).json(await projects.requestVideo(req.params.projectId));
}));

router.get('/:projectId/video/file', asyncRoute(async (req, res) => {
  const file = await projects.readVideo(req.params.projectId, req.query.job);
  if (!file) throw httpError(404, { error: 'not_found' });
  if (req.query.download === '1') {
    res.setHeader('Content-Disposition', 'attachment; filename="video.mp4"');
  }
  res.type('video/mp4').sendFile(file);
}));

router.get('/:projectId/video', asyncRoute(async (req, res) => {
  res.json(await projects.refreshVideo(req.params.projectId));
}));

router.use((error, _req, res, next) => {
  if (error && error.code === 'LIMIT_FILE_SIZE') {
    next(httpError(400, { error: 'image_too_large' }));
    return;
  }
  next(error);
});

module.exports = { router };
