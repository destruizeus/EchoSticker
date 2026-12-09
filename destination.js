// Resolve only the active WhatsApp tab in the panel's own browser window.
// No background tabs or tabs in other windows are selected.
export async function activeWhatsAppTab(api = chrome) {
  const [tab] = await api.tabs.query({active:true,currentWindow:true});
  if (!Number.isInteger(tab?.id) || !tab.url) throw Error('Abra o WhatsApp Web na aba ativa desta janela.');
  let url;
  try { url = new URL(tab.url); } catch { throw Error('Abra o WhatsApp Web na aba ativa desta janela.'); }
  if (url.origin !== 'https://web.whatsapp.com') throw Error('Abra o WhatsApp Web na aba ativa desta janela.');
  return tab.id;
}
export async function verifyDestinationTab(id, api = chrome) {
  if (await activeWhatsAppTab(api) !== id) throw Error('A aba mudou. Confirme o destinatário novamente.');
}
