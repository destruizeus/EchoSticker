// Local media planning. No network or WhatsApp integration here.
export const MAX_SECONDS=30;
export function normalizedRange(start,end,total,changed='end'){
 const min=Math.min(1,total);start=Math.max(0,Math.min(total-min,start));end=Math.max(min,Math.min(total,end));
 if(changed==='start'){start=Math.max(0,Math.min(end-min,start));if(end-start>MAX_SECONDS)end=start+MAX_SECONDS;}
 else {end=Math.min(total,Math.max(start+min,end));if(end-start>MAX_SECONDS)start=end-MAX_SECONDS;}
 return {start,end};
}
export function frameTimes(seconds,fps){const count=Math.max(2,Math.round(seconds*fps)),total=Math.round(seconds*1000);return Array.from({length:count},(_,i)=>({at:(i+.5)*seconds/count,ms:Math.round((i+1)*total/count)-Math.round(i*total/count)}))}
export function qualityPlans(fps,mode='fluid',maxSide=512){
 fps=Math.max(4,Math.min(30,fps||30));const sides=[512,448,384,320,256,224,192,160,128].filter(x=>x<=maxSide);const rates=[...new Set([fps,Math.min(fps,24),Math.min(fps,20),Math.min(fps,15),Math.min(fps,12),Math.min(fps,10),Math.min(fps,8),Math.min(fps,6),Math.min(fps,4)])];
 const plans=[];for(const f of rates)for(const side of sides)for(const q of (mode==='auto'?[.88,.72,.48,.28]:[.72,.48,.28]))plans.push({side,fps:f,q});
 const score=p=>{const rate=p.fps/fps,side=p.side/512;return mode==='auto'?rate*65+side*45+p.q*12:mode==='fluid'?rate*100+side*13+p.q*6:mode==='detail'?rate*20+side*70+p.q*15:rate*55+side*35+p.q*12};
 return plans.sort((a,b)=>score(b)-score(a));
}
// MP4/MOV average frame rate from the video track's media timescale and decoding time table.
function boxes(view,start,end){const out=[];for(let p=start;p+8<=end;){let size=view.getUint32(p),head=8;const type=String.fromCharCode(...new Uint8Array(view.buffer,view.byteOffset+p+4,4));if(size===1){if(p+16>end)break;size=Number(view.getBigUint64(p+8));head=16}else if(!size)size=end-p;if(!Number.isSafeInteger(size)||size<head||p+size>end)break;out.push({type,start:p+head,end:p+size});p+=size}return out}
export function fpsFromMoov(bytes){try{const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),children=b=>boxes(v,b.start,b.end),find=(b,t)=>children(b).find(x=>x.type===t);const root={start:0,end:v.byteLength};const moov=find(root,'moov')||root;for(const trak of children(moov).filter(x=>x.type==='trak')){const mdia=find(trak,'mdia');if(!mdia)continue;const h=find(mdia,'hdlr'),mdhd=find(mdia,'mdhd'),minf=find(mdia,'minf');if(!h||!mdhd||!minf||h.start+12>h.end)continue;if(String.fromCharCode(...new Uint8Array(v.buffer,v.byteOffset+h.start+8,4))!=='vide')continue;const stbl=find(minf,'stbl'),stts=stbl&&find(stbl,'stts');if(!stts)continue;const offset=mdhd.start+(v.getUint8(mdhd.start)===1?20:12);if(offset+4>mdhd.end||stts.start+8>stts.end)continue;const scale=v.getUint32(offset),count=v.getUint32(stts.start+4);if(count>1e6||stts.start+8+count*8>stts.end)continue;let frames=0,ticks=0;for(let i=0;i<count;i++){const p=stts.start+8+i*8,n=v.getUint32(p);frames+=n;ticks+=n*v.getUint32(p+4)}const fps=frames*scale/ticks;if(Number.isFinite(fps)&&fps>=1&&fps<=240)return fps}return null}catch{return null}}
export async function probeFps(file){try{for(let p=0;p+8<=file.size;){const b=new Uint8Array(await file.slice(p,p+16).arrayBuffer()),v=new DataView(b.buffer);let size=v.getUint32(0),head=8;const type=String.fromCharCode(...b.subarray(4,8));if(size===1){if(b.length<16)return null;size=Number(v.getBigUint64(8));head=16}else if(size===0)size=file.size-p;if(size<head||!Number.isSafeInteger(size)||p+size>file.size)return null;if(type==='moov'&&size<=24e6)return fpsFromMoov(new Uint8Array(await file.slice(p,p+size).arrayBuffer()));p+=size}return null}catch{return null}}
