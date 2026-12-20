// node render.mjs stills 0,3.2,9 [samples]   |  node render.mjs all [samples]
import http from 'http'; import fs from 'fs'; import path from 'path'; import {spawn} from 'child_process';
const here=import.meta.dirname, root=path.resolve(here,'..'); const [mode='stills',arg='0',ns]=process.argv.slice(2);
const out=here+(mode==='all'?'/out/frames':'/out/stills'); fs.mkdirSync(out,{recursive:true});
const FPS=30, dur=JSON.parse(fs.readFileSync(here+'/audio/cues.json')).dur, total=Math.floor(dur*FPS);
let list= mode==='all'? [...Array(total).keys()].filter(i=>process.env.FORCE||!fs.existsSync(`${out}/${String(i).padStart(5,'0')}.jpg`)) : arg.split(',').map(t=>Math.round(t*FPS));
if(process.env.RANGE){const [a,b]=process.env.RANGE.split('-').map(Number);list=list.filter(i=>i>=a*FPS&&i<b*FPS)}
const N=+(mode==='all'?(arg==='0'?20:arg):ns||20); const T0=Date.now(); let done=0, chrome;
const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json'};
const end=c=>{try{chrome.kill()}catch{} setTimeout(()=>process.exit(c),300)};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{const d=Buffer.concat(b);r.end('ok');
  if(u==='/log')return console.log(d.toString()); if(u==='/err'){console.log('PAGE ERROR',d.toString());return end(1)} if(u==='/done'){console.log('done',done,'frames',((Date.now()-T0)/1000).toFixed(0)+'s');return end(0)}
  fs.writeFileSync(`${out}/${u.split('/').pop().padStart(5,'0')}.jpg`,d);if(++done%60===0)console.log(done+'/'+list.length,((Date.now()-T0)/1000/done).toFixed(2)+'s/frame')});return}
 if(u==='/job')return r.end(JSON.stringify({list,N,FPS}));
 const NM=process.env.NODE_MODULES||path.join(root,'node_modules'); const f=u.startsWith('/node_modules/')?path.join(NM,u.slice(14)):path.join(root,u); if(u.startsWith('/node_modules/')){if(!fs.existsSync(f)){r.statusCode=404;return r.end()} r.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');return fs.createReadStream(f).pipe(r)} if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()} r.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',()=>{chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--use-angle=d3d11','--ignore-gpu-blocklist','--no-first-run','--disable-extensions','--disable-background-timer-throttling',`--user-data-dir=${root.replace(/\\/g,'/')}/tools/.render-chrome`,`http://127.0.0.1:${srv.address().port}/${path.basename(here)}/web/index.html`],{stdio:'ignore'})});
