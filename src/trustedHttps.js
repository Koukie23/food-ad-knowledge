const fs = require('fs');
const https = require('https');
const path = require('path');
const tls = require('tls');

const ca = tls.rootCertificates.concat(
  fs.readFileSync(path.join(__dirname, '..', 'certs', 'digicert-global-root-g2.pem'))
);

function request(url, options = {}) {
  const target = new URL(url);
  const payload = options.body == null ? null : Buffer.from(options.body);
  const headers = { ...(options.headers || {}) };
  if (payload) headers['Content-Length'] = payload.length;
  return new Promise((resolve, reject) => {
    const req = https.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || 443,
      path: `${target.pathname}${target.search}`,
      method: options.method || 'GET',
      headers,
      ca,
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          ok: res.statusCode >= 200 && res.statusCode < 300,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

module.exports = { request };
