// Abrir arena cuando se hace clic en el icono de la extensión
chrome.action.onClicked.addListener(() => {
    chrome.tabs.create({
        url: chrome.runtime.getURL('arena.html')
    });
});

console.log('✅ AI Arena - Background worker cargado');
