const path = require('path');
const express = require('express');
const { router } = require('./routes/templates');
const { internal, sendError } = require('./routes/internal');
const { router: projects } = require('./routes/projects');

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/internal', internal);
app.use('/api/projects', projects);
app.use('/api', router);
app.use(express.static(path.join(__dirname, '..', 'public'), {
  etag: false,
  maxAge: 0,
  setHeaders(res) {
    res.setHeader('Cache-Control', 'no-store');
  },
}));

app.use((err, _req, res, _next) => {
  sendError(err, res);
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`listening on ${port}`);
  });
}

module.exports = { app };
