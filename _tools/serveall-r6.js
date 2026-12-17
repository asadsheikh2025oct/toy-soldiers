// serves scratchpad/<name>/ at http://127.0.0.1:8140/<name>/ ... no: one port per folder via path prefix
const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2];
const T={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.json':'application/json'};
// each copy served as the site's root on its own port: 8140+i for names in ports.json (re-read each request)
const servers={};
function sync(){const map=JSON.parse(fs.readFileSync(path.join(root,'ports.json'),'utf8'));
 for(const [name,port] of Object.entries(map)) if(!servers[port]){servers[port]=http.createServer((q,r)=>{const m=JSON.parse(fs.readFileSync(path.join(root,'ports.json'),'utf8'));const nm=Object.keys(m).find(k=>m[k]===port);
  let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,nm,p);
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});r.end(d);});}).listen(port,'127.0.0.1');}}
sync();setInterval(sync,1000);console.log('serving');
