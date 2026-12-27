'use strict';
// Secret Squirrel website. Plain Node.js, nothing to install.
// Start it with: npm start
// Optional settings: PORT (default 3000) and HOST (default 0.0.0.0)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { pipeline } = require('node:stream');

const ROOT = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp4': 'video/mp4'
};

const SECURITY = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'"
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

// Turn a web address into a file inside /public, or null if there is none.
function findFile(url) {
  let name;
  try { name = decodeURIComponent(url.split('?')[0]); } catch { return null; }
  if (name.includes('\0') || name.split(/[\\/]/).some(part => part.startsWith('.'))) return null;
  if (name.endsWith('/')) name += 'index.html';
  const base = path.join(ROOT, name);
  if (!base.startsWith(ROOT + path.sep)) return null;
  for (const file of [base, base + '.html']) { // so /privacy works as well as /privacy.html
    if (!TYPES[path.extname(file)]) continue;
    try { const stat = fs.statSync(file); if (stat.isFile()) return { file, stat }; } catch { /* try the next one */ }
  }
  return null;
}

// Read a "bytes=0-499" header. Phones need this to play video.
function readRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || '');
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : 'bad';
}

const server = http.createServer((req, res) => {
  for (const [k, v] of Object.entries(SECURITY)) res.setHeader(k, v);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  let status = 200;
  let found = findFile(req.url);
  if (!found) { status = 404; found = findFile('/404.html'); }
  if (!found) { res.writeHead(404); return res.end('Not found'); }

  const { file, stat } = found;
  const ext = path.extname(file);
  const etag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const media = ['.jpg', '.png', '.mp4'].includes(ext);
  res.setHeader('Content-Type', TYPES[ext]);
  res.setHeader('Cache-Control', status === 200 && media ? 'public, max-age=86400' : 'no-cache');

  let range = null;
  if (status === 200) {
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) { res.writeHead(304); return res.end(); }
    if (media) {
      res.setHeader('Accept-Ranges', 'bytes');
      const fresh = !req.headers['if-range'] || req.headers['if-range'] === etag;
      if (fresh) range = readRange(req.headers.range, stat.size);
      if (range === 'bad') { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
    }
  }

  const steps = [];
  if (range) {
    status = 206;
    res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${stat.size}`);
    res.setHeader('Content-Length', range.end - range.start + 1);
  } else if (!media) {
    res.setHeader('Vary', 'Accept-Encoding');
    if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      res.setHeader('Content-Encoding', 'gzip');
      steps.push(zlib.createGzip());
    } else res.setHeader('Content-Length', stat.size);
  } else res.setHeader('Content-Length', stat.size);

  res.writeHead(status);
  if (req.method === 'HEAD') return res.end();
  pipeline(fs.createReadStream(file, range || {}), ...steps, res, err => {
    // Visitors who close a video early are normal, so only report real problems.
    if (err && err.code !== 'ERR_STREAM_PREMATURE_CLOSE' && err.code !== 'ECONNRESET') console.error(err.message);
  });
});

server.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Try another, for example PORT=3001.` : err.message);
  process.exit(1);
});
server.listen(PORT, HOST, () => console.log(`Secret Squirrel is running at http://localhost:${PORT}`));

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
});
