/* Adapted from Sound Sticker Maker's page/whatsapp.ts, MIT; see LICENSE.
   Executed in MAIN world only when the user requests a destination check or send. */
export async function whatsappOperation(request){
  try{
    if(location.origin!=='https://web.whatsapp.com')throw Error('A aba não está no WhatsApp Web.');
    function ns(name){if(typeof window.importNamespace==='function'){try{const m=window.importNamespace(name);if(m)return m}catch{}}if(typeof window.require!=='function')throw Error('WhatsApp Web ainda não carregou.');return window.require(name)}
    function def(name){const m=ns(name);return m?.default??m}
    function chatInfo(chat){const id=chat?.id?._serialized??chat?.id?.toString();if(!id||id==='[object Object]')throw Error('Não foi possível identificar a conversa aberta.');return {id,name:String(chat.formattedTitle??chat.name??chat.contact?.pushname??id)}}
    const chat=ns('WAWebChatCollection').ChatCollection.getActive();if(!chat)throw Error('Abra a conversa de destino no WhatsApp Web.');const info=chatInfo(chat);
    if(request.kind==='chat')return {ok:true,chat:info};
    if(request.kind!=='send'||request.chatId!==info.id)throw Error('A conversa mudou. Confirme o destinatário novamente.');
    function blob(b64,mime){const s=atob(b64),b=Uint8Array.from(s,c=>c.charCodeAt(0));return new Blob([b],{type:mime})}
    const webp=blob(request.webp,'image/webp'),audio=request.audio?blob(request.audio,'audio/ogg; codecs=opus'):null;const animated=request.animated!==false;if(webp.size>(audio&&request.large===true?1000000:animated?500000:100000)||(audio&&(audio.size>1000000||audio.size===0))||webp.size===0)throw Error('Arquivos fora dos limites.');
    const to64=v=>{if(v==null)return undefined;if(typeof v==='string')return v;const b=v instanceof ArrayBuffer?new Uint8Array(v):new Uint8Array(v.buffer,v.byteOffset,v.byteLength);let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s)};
    const MediaPrep=def('WAWebMediaPrep');const opaqueFactory=def('WAWebMediaOpaqueData');if(typeof MediaPrep!=='function'||typeof opaqueFactory.createFromData!=='function')throw Error('Os módulos de mídia do WhatsApp mudaram.');
    let stickerAudio;
    if(audio){const types=ns('WAWebMmsMediaTypes').MEDIA_TYPES;let uploadOrigin=1;try{uploadOrigin=def('WAWebMediaGetUploadOriginForChat')(chat)}catch{}
    const params={blob:audio,type:types.AUDIO,signal:new AbortController().signal,uploadQpl:new Proxy({},{get:()=>()=>undefined}),uploadOrigin,fileOrigin:undefined,userUploadAttemptCount:0,forwardedFromWeb:false,isViewOnce:false,isHdPhoto:false};
    let upload;try{const metrics=def('WAWebCreateMediaUploadMetrics')(params);upload=await def('WAWebUploadManagerMainThread').encryptAndUpload(params,metrics)}catch{upload=await def('WAWebUploadManager').encryptAndUpload(params)}
    const bytes=await audio.arrayBuffer();stickerAudio={deprecatedMms3Url:upload.url||undefined,directPath:upload.directPath,mediaKey:to64(upload.mediaKey),mediaKeyTimestamp:upload.mediaKeyTimestamp,filehash:to64(await crypto.subtle.digest('SHA-256',bytes)),encFilehash:to64(upload.encFilehash),size:audio.size,mimetype:'audio/ogg; codecs=opus',duration:Math.max(1,Math.round(request.seconds))};
    let complete=Boolean(stickerAudio.directPath&&stickerAudio.mediaKey&&stickerAudio.encFilehash);try{complete=ns('WAWebSoundStickerUtils').isCompleteStickerAudio(stickerAudio)===true}catch{}if(!complete)throw Error('O WhatsApp não aceitou o áudio.');}
    const opaque=await opaqueFactory.createFromData(webp,'image/webp');const prep=new MediaPrep('sticker',Promise.resolve({type:'sticker',mediaBlob:opaque,mimetype:'image/webp',size:webp.size,fullWidth:request.side,fullHeight:request.side,isAnimated:animated,emojis:audio?['🔊']:[]}));
    // Keep the original chat reference, but abort if the user changes chat before send.
    if(chatInfo(ns('WAWebChatCollection').ChatCollection.getActive()).id!==request.chatId)throw Error('A conversa mudou durante o upload. Nenhuma mensagem foi enviada.');
    const result=await prep.sendToChat({chat,options:audio?{stickerAudio}:{}});if(result?.messageSendResult!==ns('WAWebSendMsgResultAction').SendMsgResult.OK)throw Error('Envio não confirmado: '+String(result?.messageSendResult??'sem resposta'));
    const ack=ns('WAWebAck').ACK;const end=Date.now()+12000;while(Date.now()<end){if(result.msg?.ack>=ack.SENT)return {ok:true,ack:true};if(result.msg?.ack<0)throw Error('O servidor recusou o envio.');await new Promise(r=>setTimeout(r,300))}return {ok:true,ack:false};
  }catch(e){return {ok:false,error:String(e?.message??e)}}
}
