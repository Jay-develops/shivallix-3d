// node mk_audio.mjs [voiceDir=voice] [ids=all]  ->  audio/voice.wav + audio/cues.json (line times, caption words, mouth level per frame)
import fs from 'fs'; import {execFileSync} from 'child_process';
const here=import.meta.dirname, FF=process.env.FFMPEG||'D:/toonnest/tools/ffmpeg/bin/ffmpeg.exe', FPS=30, SR=48000;
const [VD='voice', IDS]=process.argv.slice(2), L=JSON.parse(fs.readFileSync(here+'/lines.json','utf8')).filter(x=>!IDS||IDS.split(',').includes(x.id));
const pcm=[], cues=[]; let t=0;
for(const x of L){
  const raw=execFileSync(FF,['-v','error','-i',`${here}/${VD}/${x.id}.wav`,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'+(x.who==='P'&&process.env.PITCH?',aresample=48000,asetrate=52800,aresample=48000,atempo=0.95':',aresample=48000')+(process.env.TEMPO?',atempo='+process.env.TEMPO:''),'-f','s16le','-ac','1','-ar',String(SR),'-'],{maxBuffer:1e9});
  const d=raw.length/2/SR, words=(x.cap||x.say).split(' '), tot=words.reduce((a,w)=>a+w.length+1,0); let acc=0;
  cues.push({id:x.id,who:x.who,text:x.cap||x.say,s:+t.toFixed(3),e:+(t+d).toFixed(3),words:words.map(w=>{const s=t+d*acc/tot;acc+=w.length+1;return {t:w,s:+s.toFixed(3),e:+(t+d*acc/tot).toFixed(3)}})});
  const gap=x.pause??+(process.env.GAP||0.3); pcm.push(raw,Buffer.alloc(Math.round(gap*SR)*2)); t+=d+gap;
}
const all=Buffer.concat(pcm); fs.mkdirSync(here+'/audio',{recursive:true}); fs.writeFileSync(here+'/audio/v.raw',all);
execFileSync(FF,['-v','error','-y','-f','s16le','-ar',String(SR),'-ac','1','-i',here+'/audio/v.raw',here+'/audio/voice.wav']); fs.unlinkSync(here+'/audio/v.raw');
const hop=SR/FPS, n=Math.ceil(all.length/2/hop), rms=[];
for(let i=0;i<n;i++){let s=0,c=0;for(let j=i*hop;j<Math.min((i+1)*hop,all.length/2);j++){const v=all.readInt16LE(j*2);s+=v*v;c++}rms.push(Math.sqrt(s/Math.max(1,c)))}
const pk=[...rms].sort((a,b)=>a-b)[Math.floor(n*.95)]||1, mouth=rms.map(r=>+Math.min(1,Math.max(0,(r/pk-.1)/.9)).toFixed(3));
fs.writeFileSync(here+'/audio/cues.json',JSON.stringify({dur:+t.toFixed(3),cues,mouth}));
console.log('dur',t.toFixed(2),'s,',cues.length,'lines');
