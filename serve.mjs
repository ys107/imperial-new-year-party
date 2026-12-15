import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=process.cwd(), types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf'};
const port=Number(process.env.PORT||5173);
http.createServer(async(req,res)=>{try{const raw=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const p=resolve(root,'.'+raw);if(p!==root&&!p.startsWith(root+sep))throw Error();if(raw.split('/').some(x=>x.startsWith('.'))||raw.startsWith('/supabase/')||raw.startsWith('/tests/')){res.writeHead(404);return res.end('Not found')};const f=(await stat(p)).isDirectory()?resolve(p,'index.html'):p;res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(f))}catch{res.writeHead(404);res.end('Not found')}}).listen(port,'127.0.0.1',()=>console.log(`御宴大殿 http://localhost:${port}`));
