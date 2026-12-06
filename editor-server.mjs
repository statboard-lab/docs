#!/usr/bin/env node
/**
 * StatBoard Edu Local GUI Editor Server
 * Zero-dependency Node.js HTTP server (standard modules only).
 * Serves the static site + GUI editor and provides local save / image upload APIs.
 */

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);

const DATA_DIR = path.join(ROOT_DIR, 'data');
const CONTENT_JSON_PATH = path.join(DATA_DIR, 'site-content.json');
const DEFAULT_JS_PATH = path.join(DATA_DIR, 'default-content.js');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const UPLOADS_DIR = path.join(ASSETS_DIR, 'uploads');

const MAX_CONTENT_BYTES = 5 * 1024 * 1024;  // 5 MB
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;  // 20 MB

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.gs': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

function parseArgs(argv) {
  let port = Number(process.env.PORT || 4173);
  let host = process.env.HOST || '127.0.0.1';
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if ((arg === '--port' || arg === '-p') && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        port = parsed;
      }
      i += 1;
    } else if ((arg === '--host' || arg === '-h') && argv[i + 1]) {
      host = argv[i + 1];
      i += 1;
    }
  }
  return { port, host };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function sendText(res, statusCode, text, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(text);
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function formatDefaultContentJs(contentObj) {
  const json = JSON.stringify(contentObj, null, 2);
  return 'window.__STATBOARD_DEFAULT_CONTENT__ = ' + json + ';\n';
}

async function atomicWriteFile(filePath, data) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  await fsp.writeFile(tmpPath, data);
  try {
    await fsp.rename(tmpPath, filePath);
  } catch (err) {
    // Fallback for Windows file locks if rename fails
    await fsp.writeFile(filePath, data);
    await fsp.unlink(tmpPath).catch(() => {});
  }
}

async function collectAssets(dir, relPrefix = 'assets') {
  const items = [];
  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch {
    return items;
  }

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = `${relPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      const nested = await collectAssets(fullPath, relPath);
      items.push(...nested);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTENSIONS.has(ext)) {
        const stat = await fsp.stat(fullPath).catch(() => null);
        items.push({
          path: relPath,
          name: entry.name,
          folder: relPrefix,
          size: stat ? stat.size : 0,
          mtime: stat ? stat.mtime.toISOString() : null
        });
      }
    }
  }
  return items;
}

async function handleGetAssets(res) {
  const assets = await collectAssets(ASSETS_DIR, 'assets');
  let manifestMap = {};
  try {
    const raw = await fsp.readFile(path.join(ASSETS_DIR, 'manifest.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.images)
        ? parsed.images
        : Array.isArray(parsed.assets)
          ? parsed.assets
          : [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const key = item.file || item.filename || item.name || item.path;
      if (key) {
        const normalized = String(key).replace(/^assets\//, '');
        manifestMap[normalized] = item;
      }
    }
  } catch {
    // manifest.json optional
  }

  const enriched = assets.map((a) => {
    const shortKey = a.path.replace(/^assets\//, '');
    const meta = manifestMap[shortKey] || manifestMap[a.name] || null;
    return meta ? { ...a, meta } : a;
  });

  enriched.sort((a, b) => {
    const aUpload = a.path.startsWith('assets/uploads/') ? 1 : 0;
    const bUpload = b.path.startsWith('assets/uploads/') ? 1 : 0;
    if (aUpload !== bUpload) return aUpload - bUpload;
    return a.path.localeCompare(b.path);
  });

  sendJson(res, 200, { ok: true, assets: enriched });
}

function sanitizeFilename(rawName, fallbackExt) {
  const base = path.basename(String(rawName || 'image'));
  const extMatch = path.extname(base).toLowerCase();
  const validExt = IMAGE_EXTENSIONS.has(extMatch) ? extMatch : fallbackExt;
  const stem = base
    .slice(0, extMatch ? -extMatch.length : undefined)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'upload';
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  return `${stem}-${stamp}${validExt}`;
}

function mimeToExt(mime) {
  const map = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/svg+xml': '.svg'
  };
  return map[String(mime || '').toLowerCase()] || null;
}

async function handleUpload(req, res) {
  let rawBody;
  try {
    rawBody = await readBody(req, MAX_UPLOAD_BYTES);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { ok: false, error: err.message });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON payload' });
  }

  if (!isPlainObject(payload)) {
    return sendJson(res, 400, { ok: false, error: 'Payload must be an object' });
  }

  let base64Data = '';
  let detectedMime = payload.mimeType || '';

  if (typeof payload.dataUrl === 'string') {
    const match = payload.dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return sendJson(res, 400, { ok: false, error: 'Invalid image dataUrl format' });
    }
    detectedMime = match[1];
    base64Data = match[2];
  } else if (typeof payload.base64 === 'string') {
    base64Data = payload.base64;
  } else {
    return sendJson(res, 400, { ok: false, error: 'Missing dataUrl or base64 field' });
  }

  const extFromMime = mimeToExt(detectedMime);
  const extFromName = path.extname(String(payload.filename || '')).toLowerCase();
  const ext = extFromMime || (IMAGE_EXTENSIONS.has(extFromName) ? extFromName : null);
  if (!ext) {
    return sendJson(res, 400, { ok: false, error: 'Unsupported image format. Allowed: jpg, png, webp, gif, svg' });
  }

  const buffer = Buffer.from(base64Data, 'base64');
  if (!buffer.length) {
    return sendJson(res, 400, { ok: false, error: 'Decoded image is empty' });
  }
  if (buffer.length > 15 * 1024 * 1024) {
    return sendJson(res, 413, { ok: false, error: 'Image exceeds 15 MB limit' });
  }

  const safeName = sanitizeFilename(payload.filename, ext);
  const destPath = path.join(UPLOADS_DIR, safeName);
  const resolvedDest = path.resolve(destPath);
  if (!resolvedDest.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid destination path' });
  }

  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  await atomicWriteFile(resolvedDest, buffer);

  sendJson(res, 200, {
    ok: true,
    path: `assets/uploads/${safeName}`,
    name: safeName,
    size: buffer.length
  });
}

async function handleGetContent(res) {
  try {
    const raw = await fsp.readFile(CONTENT_JSON_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    sendJson(res, 200, parsed);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return sendJson(res, 404, { ok: false, error: 'data/site-content.json not found' });
    }
    sendJson(res, 500, { ok: false, error: `Failed to read site-content.json: ${err.message}` });
  }
}

async function handleSaveContent(req, res) {
  let rawBody;
  try {
    rawBody = await readBody(req, MAX_CONTENT_BYTES);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { ok: false, error: err.message });
  }

  let parsed;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON syntax' });
  }

  const contentObj = isPlainObject(parsed) && isPlainObject(parsed.content) && Object.keys(parsed).length <= 2
    ? parsed.content
    : parsed;

  if (!isPlainObject(contentObj) || Object.keys(contentObj).length === 0) {
    return sendJson(res, 400, { ok: false, error: 'Site content must be a non-empty JSON object' });
  }

  const jsonStr = JSON.stringify(contentObj, null, 2) + '\n';
  const jsStr = formatDefaultContentJs(contentObj);

  try {
    await atomicWriteFile(CONTENT_JSON_PATH, jsonStr);
    await atomicWriteFile(DEFAULT_JS_PATH, jsStr);
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: `Failed to write data files: ${err.message}` });
  }

  sendJson(res, 200, {
    ok: true,
    savedFiles: ['data/site-content.json', 'data/default-content.js'],
    bytes: {
      json: Buffer.byteLength(jsonStr, 'utf8'),
      js: Buffer.byteLength(jsStr, 'utf8')
    },
    updatedAt: new Date().toISOString()
  });
}

async function handleGasTest(urlObj, res) {
  const target = urlObj.searchParams.get('url') || '';
  let parsedUrl;
  try {
    parsedUrl = new URL(target);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid URL format' });
  }

  const allowedHosts = new Set(['script.google.com', 'script.googleusercontent.com']);
  if (parsedUrl.protocol !== 'https:' || !allowedHosts.has(parsedUrl.hostname)) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Only https://script.google.com/ URLs are allowed for GAS health check'
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  const start = Date.now();

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal
    });
    const text = await response.text();
    const latencyMs = Date.now() - start;
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-JSON response
    }
    sendJson(res, 200, {
      ok: response.ok && (json ? json.ok !== false : true),
      status: response.status,
      latencyMs,
      json,
      preview: text.slice(0, 400)
    });
  } catch (err) {
    sendJson(res, 200, {
      ok: false,
      status: 0,
      latencyMs: Date.now() - start,
      error: err.name === 'AbortError' ? 'Connection timed out (10s)' : err.message
    });
  } finally {
    clearTimeout(timer);
  }
}

async function serveStatic(req, res, pathname) {
  if (pathname === '/editor') {
    res.writeHead(302, { Location: '/editor/' });
    res.end();
    return;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return sendText(res, 400, 'Bad Request');
  }

  const normalizedRel = decoded.replace(/^\/+/, '');
  let targetPath = path.resolve(ROOT_DIR, normalizedRel);

  if (targetPath !== ROOT_DIR && !targetPath.startsWith(ROOT_DIR + path.sep)) {
    return sendText(res, 403, 'Forbidden');
  }

  let stat;
  try {
    stat = await fsp.stat(targetPath);
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
      stat = await fsp.stat(targetPath);
    }
  } catch {
    return sendText(res, 404, 'Not Found');
  }

  if (!stat.isFile()) {
    return sendText(res, 404, 'Not Found');
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const noCache =
    decoded.startsWith('/data/') ||
    decoded.startsWith('/editor/') ||
    decoded === '/' ||
    decoded === '/index.html';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Cache-Control': noCache ? 'no-store' : 'public, max-age=300',
    'X-Content-Type-Options': 'nosniff'
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(targetPath);
  stream.on('error', () => {
    if (!res.headersSent) {
      sendText(res, 500, 'Internal Server Error');
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
}

const { port, host } = parseArgs(process.argv.slice(2));

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);
  const { pathname } = urlObj;
  const method = (req.method || 'GET').toUpperCase();

  try {
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        mode: 'local',
        version: '1.0.0',
        host,
        port,
        rootDir: path.basename(ROOT_DIR),
        timestamp: new Date().toISOString()
      });
    }

    if (pathname === '/api/content') {
      if (method === 'GET') return await handleGetContent(res);
      if (method === 'POST' || method === 'PUT') return await handleSaveContent(req, res);
      return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    }

    if (pathname === '/api/save' && method === 'POST') {
      return await handleSaveContent(req, res);
    }

    if (pathname === '/api/assets' && method === 'GET') {
      return await handleGetAssets(res);
    }

    if (pathname === '/api/upload' && method === 'POST') {
      return await handleUpload(req, res);
    }

    if (pathname === '/api/gas-test' && method === 'GET') {
      return await handleGasTest(urlObj, res);
    }

    if (method !== 'GET' && method !== 'HEAD') {
      return sendText(res, 405, 'Method Not Allowed');
    }

    await serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[editor-server] Unhandled error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: 'Internal Server Error' });
    }
  }
});

server.listen(port, host, () => {
  console.log('==========================================================');
  console.log(' STATBOARD EDU - LOCAL GUI EDITOR SERVER');
  console.log('----------------------------------------------------------');
  console.log(` Site Preview : http://localhost:${port}/`);
  console.log(` GUI Editor   : http://localhost:${port}/editor/`);
  console.log(` Root Dir     : ${ROOT_DIR}`);
  console.log(' Stop Server  : Ctrl + C');
  console.log('==========================================================');
});

function shutdown(signal) {
  console.log(`\n[editor-server] Received ${signal}, shutting down...`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
