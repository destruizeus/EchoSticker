// Voluntary contribution. Only an explicit click opens the community chat;
// sending is a separate action through the existing confirmed send flow.
export const COMMUNITY_PHONE = '5518981295811';
export const COMMUNITY_DISPLAY = '+55 (18) 98129-5811';
export const COMMUNITY_URL = `https://web.whatsapp.com/send?phone=${COMMUNITY_PHONE}`;
export function isCommunityChat(chat){
  return chat?.id === `${COMMUNITY_PHONE}@c.us` || chat?.id === `${COMMUNITY_PHONE}@s.whatsapp.net`;
}
export async function openCommunityChat(tab, api = chrome){
  const [active] = await api.tabs.query({active:true,currentWindow:true});
  if(active?.id !== tab || !active.url || new URL(active.url).origin !== 'https://web.whatsapp.com') throw Error('Abra o WhatsApp Web na aba ativa desta janela.');
  await api.tabs.update(tab,{url:COMMUNITY_URL});
}
export async function confirmCommunityChat(chat, confirm){
  if(!isCommunityChat(chat)) throw Error('Não foi possível confirmar o número da comunidade. Aguarde a conversa carregar. Se o WhatsApp ocultar o número, confira-o manualmente e use o envio normal.');
  return await confirm(chat);
}
