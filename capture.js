// Sequential playback capture using native decoded-frame callbacks. No network.
export async function captureSequential(video,times,snapshot,seek,progress=()=>{}){
 const frames=new Array(times.length);let filled=0;
 const put=(i)=>{if(!frames[i]){frames[i]=snapshot();filled++;progress(filled,times.length)}};
 try{
 if(typeof video.requestVideoFrameCallback==='function'&&times.length>2){
  const step=Math.max(.001,times[1]-times[0]),tolerance=step*.56;
  await seek(video,Math.max(0,times[0]-step*.5));
  let cursor=0,handle,timer,finish;const previousRate=video.playbackRate;
  try{
   // Avoid fast playback at high frame rates: callbacks follow display refresh.
   video.playbackRate=step>=.065?1.5:1;
   await new Promise(resolve=>{
    let ended=false;
    finish=()=>{if(ended)return;ended=true;clearTimeout(timer);if(handle!==undefined)video.cancelVideoFrameCallback(handle);video.removeEventListener('ended',finish);video.removeEventListener('error',finish);resolve()};
    const callback=(_,meta)=>{if(ended)return;try{const t=meta.mediaTime;while(cursor<times.length&&times[cursor]<t-tolerance)cursor++;while(cursor<times.length&&Math.abs(times[cursor]-t)<=tolerance){put(cursor);cursor++}if(cursor>=times.length||t>times.at(-1)+tolerance){finish();return}handle=video.requestVideoFrameCallback(callback)}catch{finish()}};
    timer=setTimeout(finish,Math.max(3000,(times.at(-1)-times[0])*1000/video.playbackRate+3000));
    video.addEventListener('ended',finish,{once:true});video.addEventListener('error',finish,{once:true});handle=video.requestVideoFrameCallback(callback);
    Promise.resolve(video.play()).catch(finish);
   });
  }finally{finish?.();video.pause();video.playbackRate=previousRate}
 }
 // If playback drops frames, is throttled or is unsupported, recover missing slots.
 for(let i=0;i<times.length;i++){if(frames[i])continue;await seek(video,times[i]);put(i)}
 return frames;
 }catch(e){for(const f of frames)f?.close?.();throw e}
}
