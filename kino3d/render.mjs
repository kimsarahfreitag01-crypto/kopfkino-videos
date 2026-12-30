// node render.mjs vorschau [id ...]  -> chk.jpg | node render.mjs [id ...] -> szenen/*.mp4 und film.mp4
import pp from 'puppeteer-core';import fs from 'fs';import {spawn,execSync} from 'child_process';import {srv,args} from './srv.mjs';
let a=process.argv.slice(2);const pre=a[0]=='vorschau';if(pre)a=a.slice(1);const s=srv(process.cwd(),8123);
const b=await pp.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args,protocolTimeout:600000});const p=await b.newPage();p.on('console',m=>/error|undefined|not /i.test(m.text())&&!/404|MotionExtr/.test(m.text())&&console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('FEHLER',e.stack||String(e)));
await p.goto('http://localhost:8123/kino.html');await p.waitForFunction('window.ready',{timeout:300000});const TL=await p.evaluate('TL');
const get=async(i,t)=>Buffer.from((await p.evaluate((i,t)=>shot(i,t),i,t)).split(',')[1],'base64');
if(pre){fs.rmSync('vs',{recursive:true,force:true});fs.mkdirSync('vs');let k=0;for(const[i,x]of TL.shots.entries()){if(a.length&&!a.includes(x.id))continue;for(const u of a.length?[.08,.3,.5,.7,.92]:[.3,.8])fs.writeFileSync(`vs/${String(k++).padStart(3,'0')}.jpg`,await get(i,x.dur*u))}
  execSync(`ffmpeg -y -v error -framerate 1 -i vs/%03d.jpg -vf "scale=${a.length?380:300}:-1,tile=${a.length?5:8}x${Math.ceil(k/(a.length?5:8))}" -frames:v 1 -q:v 2 chk.jpg`)}
else{fs.mkdirSync('szenen',{recursive:true});for(const[i,x]of TL.shots.entries()){const o=`szenen/${x.id}.mp4`;if(a.length?!a.includes(x.id):fs.existsSync(o))continue;const t0=Date.now(),n=Math.round(x.dur*30);
  const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','21','-maxrate','7M','-bufsize','14M','-preset','fast','-r','30','-video_track_timescale','15360',o+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
  for(let j=0;j<n;j++)if(!f.stdin.write(await get(i,j/30)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();const c=await new Promise(r=>f.on('close',r));if(c)throw 'ffmpeg '+c;fs.renameSync(o+'.tmp.mp4',o);console.log(x.id,n,'Bilder',((Date.now()-t0)/1000).toFixed(0)+'s')}
  fs.writeFileSync('l.txt',TL.shots.map(x=>`file 'szenen/${x.id}.mp4'`).join('\n'));execSync('ffmpeg -y -v error -f concat -safe 0 -i l.txt -c copy stumm.mp4 && ffmpeg -y -v error -i stumm.mp4 -i a.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart film.mp4')}
await b.close();s.close();
