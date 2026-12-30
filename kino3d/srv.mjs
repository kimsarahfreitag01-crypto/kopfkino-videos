import http from 'http';import fs from 'fs';
export const srv=(root,port)=>http.createServer((q,r)=>{const p=root+decodeURIComponent(q.url.split('?')[0]);if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':/\.m?js$/.test(p)?'text/javascript':/html$/.test(p)?'text/html':'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(port);
export const args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
