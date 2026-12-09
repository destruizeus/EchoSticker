// Native sidebar; no tab or separate popup is created.
async function configurePanel() {
  try {
    await chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true});
  } catch (error) { console.warn('EchoSticker: não foi possível configurar o painel lateral.', error); }
}
chrome.runtime.onInstalled.addListener(configurePanel);
chrome.runtime.onStartup.addListener(configurePanel);
void configurePanel();
