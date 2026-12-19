const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function safeRoom(raw) {
  const s = String(raw || 'default').replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5]/g, '');
  return s.slice(0, 40) || 'default';
}

function readBody(req, maxBytes = 50 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// 自动注入到 index.html 的苹果全屏配置 + 云端存档桥接脚本
const CLOUD_INJECT = `
<link rel="manifest" href="/manifest.json">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="联动手机">
<script>
(function(){
  if (window.PolarisRoom) return;
  var room = new URLSearchParams(location.search).get('room') || localStorage.getItem('cloud_room_id') || '';
  if (!room) return;
  localStorage.setItem('cloud_room_id', room);
  var latest = null;
  window.PolarisRoom = {
    async whenReady() {
      try {
        var r = await fetch('/api/state?room=' + encodeURIComponent(room));
        if (r.ok) {
          var d = await r.json();
          if (d && typeof d === 'object') return { storyPhoneState: d };
        }
      } catch (e) {}
      return {};
    },
    patchState(obj) {
      if (obj && obj.storyPhoneState) latest = obj.storyPhoneState;
    },
    save() {
      if (!latest) return;
      fetch('/api/state?room=' + encodeURIComponent(room), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(latest),
        keepalive: true
      }).catch(function(){});
    }
  };
})();
</script>
`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;

  // 1. 云端读取存档
  if (pathname === '/api/state' && req.method === 'GET') {
    const room = safeRoom(urlObj.searchParams.get('room'));
    const file = path.join(DATA_DIR, `state_${room}.json`);
    if (!fs.existsSync(file)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('null');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    fs.createReadStream(file).pipe(res);
    return;
  }

  // 2. 云端保存存档
  if (pathname === '/api/state' && req.method === 'POST') {
    try {
      const room = safeRoom(urlObj.searchParams.get('room'));
      const body = await readBody(req);
      JSON.parse(body);
      const file = path.join(DATA_DIR, `state_${room}.json`);
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, body, 'utf8');
      fs.renameSync(tmp, file);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, room }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  // 3. 通用 MCP / API 跨域中转
  if (pathname === '/api/proxy' && req.method === 'POST') {
    try {
      const { url, method = 'POST', headers = {}, body } = JSON.parse(await readBody(req));
      if (!url || !/^https?:\/\//i.test(url)) throw new Error('Invalid target URL');
      const upstream = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body))
      });
      const text = await upstream.text();
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8'
      });
      res.end(text);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  // 4. 托管 index.html 并自动注入云端能力
  if (pathname === '/' || pathname === '/index.html') {
    const htmlPath = path.join(__dirname, 'index.html');
    if (!fs.existsSync(htmlPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('index.html not found');
      return;
    }
    let html = fs.readFileSync(htmlPath, 'utf8');
    if (html.includes('</head>')) {
      html = html.replace('</head>', CLOUD_INJECT + '\n</head>');
    } else {
      html = CLOUD_INJECT + html;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // 5. 其他静态文件（如 manifest.json）
  const fullPath = path.join(__dirname, path.normalize(pathname).replace(/^(\.\.[\/\\])+/, ''));
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`Story Phone Cloud running on port ${PORT}`);
});
