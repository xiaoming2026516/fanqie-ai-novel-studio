/**
 * 本地零依赖服务：静态页面 + OpenAI 兼容接口代理
 * 运行：node server.mjs   然后打开 http://127.0.0.1:8787
 * 环境变量可选：PORT、OPENAI_API_KEY、OPENAI_BASE_URL
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8787);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://' + (req.headers.host || '127.0.0.1'));
  } catch {
    res.writeHead(400); res.end('Bad Request'); return;
  }

  // 本地代理：规避浏览器跨域限制，请求只在本机与模型服务商之间传输
  if (url.pathname === '/api/chat') {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Allow': 'POST' }); res.end('Method Not Allowed'); return;
    }
    let raw = '';
    try {
      for await (const chunk of req) raw += chunk;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: { message: '读取请求体失败：' + e.message } }));
      return;
    }
    const key = req.headers['x-api-key'] || process.env.OPENAI_API_KEY || '';
    const base = req.headers['x-base-url'] || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const target = String(base).replace(/\/$/, '') + '/chat/completions';
    try {
      const upstream = await fetch(target, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + key
        },
        body: raw
      });
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      if (upstream.body) {
        for await (const chunk of upstream.body) res.write(chunk);
        res.end();
      } else {
        res.end(await upstream.text());
      }
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: { message: '上游请求失败：' + e.message } }));
    }
    return;
  }

  // 静态文件
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.join(ROOT, rel.replace(/^\/+/, ''));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('番茄 AI 小说工坊已启动：http://127.0.0.1:' + PORT);
  console.log('仅监听本机 127.0.0.1，不会暴露到局域网。');
});
