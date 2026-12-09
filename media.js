import {captureSequential} from './capture.js';
import {animatedWebp,extractFrame,oggOpus,changedRect,stickerExif,stillWebp} from './formats.js';
import {qualityPlans,frameTimes,probeFps} from './quality.js';
const rate=48000;
const audioCache=new WeakMap();
export function decodeAudio(file){let p=audioCache.get(file);if(!p){p=(async()=>new OfflineAudioContext(1,rate,rate).decodeAudioData(await file.arrayBuffer()))();audioCache.set(file,p);p.catch(()=>audioCache.delete(file))}return p}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function event(el,name,timeout=15000){return new Promise((resolve,reject)=>{const cleanup=()=>{clearTimeout(timer);el.removeEventListener(name,ok);el.removeEventListener('error',bad)};const ok=()=>{cleanup();resolve()};const bad=()=>{cleanup();reject(Error('O navegador não conseguiu abrir essa mídia.'))};const timer=setTimeout(()=>{cleanup();reject(Error('Tempo limite ao carregar a mídia.'))},timeout);el.addEventListener(name,ok,{once:true});el.addEventListener('error',bad,{once:true})})}
async function videoSource(file){const v=document.createElement('video');v.preload='auto';v.muted=true;v.playsInline=true;const url=URL.createObjectURL(file);const close=()=>{v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url)};try{const ready=event(v,'loadeddata');v.src=url;await ready;if(!v.videoWidth||!Number.isFinite(v.duration))throw Error('Vídeo sem duração ou imagem válida.');return {v,close}}catch(e){close();throw e}}
async function seek(v,t){if(Math.abs(v.currentTime-t)<.002&&v.readyState>=2)return;const done=event(v,'seeked',10000);v.currentTime=t;await done}
function canvasFrame(source,w,h,side,contain){const canvas=new OffscreenCanvas(side,side),ctx=canvas.getContext('2d');const scale=contain?Math.min(side/w,side/h):Math.max(side/w,side/h);ctx.drawImage(source,(side-w*scale)/2,(side-h*scale)/2,w*scale,h*scale);return canvas}
async function frame(canvas,quality,ms){const blob=await canvas.convertToBlob({type:'image/webp',quality});return {...extractFrame(new Uint8Array(await blob.arrayBuffer())),ms}}
async function audioPcm(file,start,duration){let decoded;try{decoded=await decodeAudio(file)}catch{throw Error('Não foi possível extrair o áudio. Escolha um MP3, WAV ou OGG separado.')};if(start>=decoded.duration-.02)throw Error('O início do áudio está fora do arquivo.');const seconds=Math.min(duration,decoded.duration-start),length=Math.max(1,Math.round(seconds*rate));const ctx=new OfflineAudioContext(1,length,rate),src=ctx.createBufferSource();src.buffer=decoded;src.connect(ctx.destination);src.start(0,start,seconds);const pcm=(await ctx.startRendering()).getChannelData(0),fade=Math.min(Math.floor(length/2),480);for(let i=0;i<fade;i++){pcm[i]*=i/fade;pcm[length-1-i]*=i/fade}return pcm}
async function encodeAudio(pcm){if(!globalThis.AudioEncoder||!globalThis.AudioData)throw Error('WebCodecs indisponível. Atualize o Chrome ou Edge.');const base={codec:'opus',sampleRate:rate,numberOfChannels:1,bitrate:48000};let config;for(const c of [{...base,opus:{frameDuration:20000}},base]){try{if((await AudioEncoder.isConfigSupported(c)).supported){config=c;break}}catch{}}if(!config)throw Error('Seu navegador não tem codificador Opus.');const packets=[];let preSkip=312,err;const enc=new AudioEncoder({output:(ch,meta)=>{const bytes=new Uint8Array(ch.byteLength);ch.copyTo(bytes);const desc=meta?.decoderConfig?.description;if(desc){const b=ArrayBuffer.isView(desc)?new Uint8Array(desc.buffer,desc.byteOffset,desc.byteLength):new Uint8Array(desc);if(b.length>=12&&String.fromCharCode(...b.subarray(0,8))==='OpusHead')preSkip=b[10]|b[11]<<8}packets.push({bytes,samples:Math.round((ch.duration||20000)*rate/1e6)})},error:e=>{err=e}});try{enc.configure(config);const padded=new Float32Array(Math.ceil((pcm.length+960)/960)*960);padded.set(pcm);for(let i=0;i<padded.length;i+=960){const d=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:960,numberOfChannels:1,timestamp:Math.round(i*1e6/rate),data:padded.subarray(i,i+960)});try{enc.encode(d)}finally{d.close()}if(enc.encodeQueueSize>80)await enc.flush()}await enc.flush();if(err)throw err;while(packets.length>1&&packets.slice(0,-1).reduce((n,p)=>n+p.samples,0)>=pcm.length+preSkip)packets.pop();const out=oggOpus(packets,preSkip,pcm.length);if(out.length>1000000)throw Error('Áudio grande demais.');return new Blob([out],{type:'audio/ogg; codecs=opus'})}finally{if(enc.state!=='closed')enc.close()}}
export async function captureVisual(file,start,seconds,contain,report,{mode='auto',limit=500000,sourceFps=null,visualDuration=seconds,exif=null,withSound=true}={}){
 let source;const gif=file.type==='image/gif'||/\.gif$/i.test(file.name),isVideo=file.type.startsWith('video/')||/\.(mp4|webm|mov|mkv)$/i.test(file.name);
 try{
 if(isVideo){source=await videoSource(file);if(start>=source.v.duration-.02)throw Error('O trecho visual está fora do vídeo.');sourceFps=sourceFps||await probeFps(file)}
 else if(gif&&globalThis.ImageDecoder){const decoder=new ImageDecoder({data:await file.arrayBuffer(),type:'image/gif'});source={decoder,close:()=>decoder.close()};await decoder.tracks.ready}
 else{if(gif&&(mode==='max'||mode==='high'))throw Error('Seu navegador não oferece decodificação de GIF animado.');const bitmap=await createImageBitmap(file);source={bitmap,close:()=>bitmap.close()}}
 if(source.bitmap&&!withSound){const qualities=mode==='max'?[1]:[1,.94,.85,.72,.55,.4,.25,.15,.08];for(const q of qualities){const f=await frame(canvasFrame(source.bitmap,source.bitmap.width,source.bitmap.height,512,contain),q,0);if(mode==='max'&&!f.lossless)throw Error('O navegador não produziu WebP sem perdas. Escolha Automática.');const bytes=stillWebp(f,512,exif);if(bytes.length<=limit)return {webp:new Blob([bytes],{type:'image/webp'}),side:512,frames:1,fps:0,sourceFps:null,quality:q,animated:false}}throw Error('Imagem não coube em 100 KB. Escolha Automática ou uma imagem mais simples.')}
 if(mode==='max'||mode==='high')return await captureMax(source,start,seconds,contain,report,{mode,limit,sourceFps,visualDuration,exif});
 if(source.bitmap){for(const side of [512,384,256,192,128])for(const q of [.85,.65,.45,.25]){const f=await frame(canvasFrame(source.bitmap,source.bitmap.width,source.bitmap.height,side,contain),q,seconds*500);const bytes=animatedWebp([f,{...f}],side,exif);if(bytes.length<=limit)return {webp:new Blob([bytes],{type:'image/webp'}),side,frames:2,fps:0,sourceFps:null}}throw Error('Imagem não coube no limite.')}
 const target=Math.min(30,Math.max(4,sourceFps||30));const timepoints=frameTimes(seconds,target),count=timepoints.length;
 // Keep a bounded RGBA cache so compression retries never seek the original video again.
 const maxSide=[512,448,384,320,256,224,192,160,128].find(s=>count*s*s*4<=180e6)||128;
 const captured=[];let gifFrames=[],period=0;
 try{
 if(source.decoder){const n=source.decoder.tracks.selectedTrack?.frameCount||0;if(!n||n>1000)throw Error('GIF inválido ou com mais de 1000 quadros.');for(let i=0;i<n;i++){const {image}=await source.decoder.decode({frameIndex:i});const ms=Math.max(20,(image.duration||100000)/1000);period+=ms;gifFrames.push(period);image.close()}}
 if(source.v){const times=timepoints.map(slot=>Math.max(0,Math.min(source.v.duration-.001,start+Math.min(slot.at,Math.max(0,visualDuration-.001)))));captured.push(...await captureSequential(source.v,times,()=>canvasFrame(source.v,source.v.videoWidth,source.v.videoHeight,maxSide,contain).transferToImageBitmap(),seek,(n,total)=>report(25+35*n/total,`Capturando vídeo · ${n}/${total}`)))}
 else for(let i=0;i<count;i++){
 const t=timepoints[i].at;let canvas;
 if(source.v){await seek(source.v,Math.max(0,Math.min(source.v.duration-.001,start+Math.min(t,Math.max(0,visualDuration-.001)))));canvas=canvasFrame(source.v,source.v.videoWidth,source.v.videoHeight,maxSide,contain)}
 else {const at=((start+t)*1000)%period,index=gifFrames.findIndex(end=>at<end);const {image}=await source.decoder.decode({frameIndex:Math.max(0,index)});try{canvas=canvasFrame(image,image.displayWidth,image.displayHeight,maxSide,contain)}finally{image.close()}}
 captured.push(canvas.transferToImageBitmap());if(i%5===0||i===count-1)report(25+35*(i+1)/count,`Capturando quadros · ${i+1}/${count}`)
 }
 const plans=qualityPlans(target,mode,maxSide);const estimates=new Map();const sampleIndices=[...new Set(Array.from({length:Math.min(8,count)},(_,i)=>Math.min(count-1,Math.floor((i+.5)*count/Math.min(8,count)))))];
 const encoded=new Map();let cacheBytes=0;
 const encode=async(index,side,q,ms)=>{const key=`${index}:${side}:${q}`;let f=encoded.get(key);if(!f){const c=new OffscreenCanvas(side,side);c.getContext('2d').drawImage(captured[index],0,0,side,side);f=await frame(c,q,0);if(cacheBytes+f.payload.length>24e6){encoded.clear();cacheBytes=0}encoded.set(key,f);cacheBytes+=f.payload.length}return {...f,ms}};
 const getEstimate=async(plan)=>{const key=plan.side+':'+plan.q;if(!estimates.has(key)){let sum=0;for(const i of sampleIndices){const f=await encode(i,plan.side,plan.q,1);sum+=f.payload.length+24}estimates.set(key,sum/sampleIndices.length)}return estimates.get(key)*Math.max(2,Math.round(seconds*plan.fps))+64};
 
 const deferred=[];
 async function* attempts(){for(const plan of plans){const estimate=await getEstimate(plan);if(estimate>limit*1.18&&plan!==plans.at(-1)){deferred.push(plan);continue}yield plan}yield* deferred}
 for await(const plan of attempts()){report(60,`Comprimindo · ${Math.round(plan.fps)} FPS / ${plan.side} px`);const frames=[];let approx=44+(exif?8+exif.length+(exif.length&1):0),done=true;const slots=frameTimes(seconds,plan.fps);
 for(let i=0;i<slots.length;i++){const slot=slots[i],index=Math.min(count-1,Math.floor(slot.at*count/seconds));const f=await encode(index,plan.side,plan.q,slot.ms);const last=frames.at(-1);if(last&&last.payload.length===f.payload.length&&last.payload.every((b,j)=>b===f.payload[j]))last.ms+=f.ms;else{frames.push(f);approx+=f.payload.length+24}if(approx>limit){done=false;break}if(i%8===0||i===slots.length-1)report(60+39*(i+1)/slots.length,`Comprimindo · ${Math.round(plan.fps)} FPS / ${plan.side} px`)}
 if(!done)continue;if(frames.length===1){const f=frames[0],ms=f.ms;f.ms=Math.floor(ms/2);frames.push({...f,ms:ms-f.ms})}const bytes=animatedWebp(frames,plan.side,exif);if(bytes.length<=limit)return {webp:new Blob([bytes],{type:'image/webp'}),side:plan.side,frames:frames.length,fps:slots.length/seconds,sourceFps:sourceFps||null,quality:plan.q}
 }
 throw Error(`Não foi possível comprimir este trecho até ${limit/1000} KB, mesmo com os ajustes automáticos. Encurte o vídeo${limit===500000?' ou habilite a opção experimental de 1 MB':''}.`)
 }finally{for(const b of captured)b.close()}
 }finally{source?.close()}
}
export async function createSticker({visual,audio,withSound=true,visualStart=0,audioStart=0,duration=10,contain=false,mode='auto',limit=500000,sourceFps=null,visualDuration=duration,metadata={}},report=()=>{}){
 if(!visual)throw Error('Selecione um vídeo ou uma imagem.');if(visual.size>150e6||(audio&&audio.size>150e6))throw Error('Limite de 150 MB por arquivo nesta versão.');
 const video=visual.type.startsWith('video/')||/\.(mp4|webm|mov|mkv)$/i.test(visual.name),gif=visual.type==='image/gif'||/\.gif$/i.test(visual.name),sound=withSound&&!!(audio||video),still=!sound&&!video&&!gif;
 duration=clamp(duration,.1,sound?30:10);let ogg=null,seconds=still?0:duration;
 if(sound){report(5,'Extraindo áudio localmente…');const pcm=await audioPcm(audio||visual,audioStart,duration);seconds=pcm.length/rate;report(15,'Codificando Ogg/Opus…');ogg=await encodeAudio(pcm)}
 report(25,'Preparando os quadros WebP…');const budget=still?100000:sound&&limit===1000000?1000000:500000;
 const out=await captureVisual(visual,visualStart,seconds||1,contain,report,{mode,limit:budget,sourceFps,visualDuration,exif:stickerExif({...metadata,withSound:sound}),withSound:sound});report(100,'Figurinha pronta.');return {...out,audio:ogg,seconds,animated:out.animated!==false}
}

// Strict 512px path: streaming capture, bounded memory, no silent FPS/resolution reductions.
async function captureMax(source,start,seconds,contain,report,{mode,limit,sourceFps,visualDuration,exif}){
 const side=512,target=Math.min(30,Math.max(1,sourceFps||30));
 let gifFrames=[],period=0;
 if(source.decoder){const n=source.decoder.tracks.selectedTrack?.frameCount||0;if(!n||n>1000)throw Error('GIF inválido ou longo demais.');for(let i=0;i<n;i++){const {image}=await source.decoder.decode({frameIndex:i});period+=Math.max(20,(image.duration||100000)/1000);gifFrames.push(period);image.close()}}
 const slots=source.bitmap?[{at:0,ms:Math.round(seconds*1000)/2},{at:0,ms:Math.round(seconds*1000)-Math.round(seconds*1000)/2}]:frameTimes(seconds,target);
 const qualities=mode==='max'?[1]:[1,.95,.90,.85,.80,.72,.60];
 for(const q of qualities){let previous=null,frames=[],size=44+(exif?8+exif.length+(exif.length&1):0),failed=false;
 for(let i=0;i<slots.length;i++){
  const slot=slots[i],t=slot.at;let canvas;
  if(source.bitmap)canvas=canvasFrame(source.bitmap,source.bitmap.width,source.bitmap.height,side,contain);
  else if(source.v){await seek(source.v,Math.max(0,Math.min(source.v.duration-.001,start+Math.min(t,Math.max(0,visualDuration-.001)))));canvas=canvasFrame(source.v,source.v.videoWidth,source.v.videoHeight,side,contain)}
  else{const at=((start+t)*1000)%period,index=gifFrames.findIndex(end=>at<end);const {image}=await source.decoder.decode({frameIndex:Math.max(0,index)});try{canvas=canvasFrame(image,image.displayWidth,image.displayHeight,side,contain)}finally{image.close()}}
  const data=canvas.getContext('2d').getImageData(0,0,side,side).data;
  const rect=changedRect(previous,data,side);previous=data;
  if(!rect){frames.at(-1).ms+=slot.ms;continue}
  // In lossless mode, unchanged regions can be kept exactly. In lossy mode use full frames to avoid temporal artifacts.
  const region=q===1?rect:{x:0,y:0,w:side,h:side};let cropped=canvas;
  if(region.w!==side||region.h!==side){cropped=new OffscreenCanvas(region.w,region.h);cropped.getContext('2d').drawImage(canvas,region.x,region.y,region.w,region.h,0,0,region.w,region.h)}
  const f=await frame(cropped,q,slot.ms);if(q===1&&!f.lossless){if(mode==='max')throw Error('O navegador não produziu WebP sem perdas. Escolha Alta qualidade para preservar resolução e FPS com compressão.');failed=true;break;}frames.push({...f,...region});size+=f.payload.length+24;if(size>limit){failed=true;break}
  if(i%5===0||i===slots.length-1)report(25+74*(i+1)/slots.length,`512 px · ${q===1?'Sem perdas':Math.round(q*100)+'% de qualidade'} · ${i+1}/${slots.length}`);
 }
 if(failed)continue;
 if(frames.length===1){const f=frames[0],ms=Math.round(f.ms);f.ms=Math.floor(ms/2);frames.push({...f,ms:ms-f.ms})}
 const bytes=animatedWebp(frames,side,exif);if(bytes.length<=limit)return {webp:new Blob([bytes],{type:'image/webp'}),side,frames:frames.length,fps:source.bitmap?0:slots.length/seconds,sourceFps:sourceFps||null,quality:q};
 }
 throw Error(`O trecho não cabe em ${limit/1000} KB mantendo 512 px e ${source.bitmap?'a imagem':Math.round(target)+' FPS'}. Escolha Automática (recomendada) para ajustar a compressão, ou encurte o trecho. A resolução e o FPS não foram reduzidos neste modo.`);
}
