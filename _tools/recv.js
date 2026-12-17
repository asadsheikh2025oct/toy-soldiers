const http = require('http'), fs = require('fs'), path = require('path');
const DIR = 'C:/Users/asadi/Documents/claude-local-drive/games/toy-soldiers/scorecard';
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Headers', '*'); return res.end(); }
  const name = (new URL(req.url, 'http://x').searchParams.get('name') || '').replace(/[^a-z0-9._-]/gi, '');
  let body = ''; req.on('data', d => body += d); req.on('end', () => {
    if (!name) { res.statusCode = 400; return res.end('no name'); }
    const m = /^data:image\/png;base64,(.*)$/s.exec(body);
    fs.writeFileSync(path.join(DIR, name), m ? Buffer.from(m[1], 'base64') : body);
    res.end('ok ' + name);
  });
}).listen(8099, '127.0.0.1', () => console.log('recv on 8099'));
