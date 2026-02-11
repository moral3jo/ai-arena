// Helper para obtener la configuración actual según el hostname
function getAIConfig() {
    const hostname = location.hostname;
    if (typeof AI_CONFIG === 'undefined') {
        console.error('❌ AI_CONFIG no cargado. Revisa el manifest.');
        return null;
    }
    for (const key in AI_CONFIG) {
        if (hostname.includes(key)) return AI_CONFIG[key];
    }
    return null;
}

// Función para intentar cerrar banners de cookies automáticamente
function autoHandleCookies() {
    const config = getAIConfig();
    if (!config) return;

    let attempts = 0;
    const interval = setInterval(() => {
        try {
            // 1. Intentar por selector de config
            if (config.cookieBanner) {
                const btn = document.querySelector(config.cookieBanner);
                if (btn && btn.offsetParent !== null) {
                    btn.click();
                    console.log('🍪 AI Arena - Banner cerrado por selector');
                    clearInterval(interval);
                    return;
                }
            }

            // 2. Fallback por texto (Buscamos botones con "Aceptar" o "Accept")
            const allButtons = document.querySelectorAll('button');
            for (const btn of allButtons) {
                const txt = btn.innerText ? btn.innerText.toLowerCase() : "";
                if ((txt.includes('aceptar') || txt.includes('accept all') || txt.includes('agree')) && btn.offsetParent !== null) {
                    if (btn.innerText.length < 35) {
                        btn.click();
                        console.log('🍪 AI Arena - Banner cerrado por texto');
                        clearInterval(interval);
                        return;
                    }
                }
            }
        } catch (err) {
            console.error('🍪 AI Arena - Error en autoHandleCookies:', err.message);
        }

        if (++attempts > 15) clearInterval(interval);
    }, 1000);
}

// Ejecutar al cargar
autoHandleCookies();

// Listener para recibir mensajes desde la interfaz de la arena
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'SEND_PROMPT') {
        const currentUrl = window.location.href;
        const targetUrl = msg.frameUrl;

        let isMatch = true;
        if (targetUrl) {
            try {
                const currentHost = new URL(currentUrl).hostname.replace('www.', '');
                const targetHost = new URL(targetUrl).hostname.replace('www.', '');
                isMatch = currentHost === targetHost;
            } catch (e) {
                isMatch = currentUrl.includes(targetUrl) || targetUrl.includes(currentUrl);
            }
        }

        if (isMatch) {
            injectAndSend(msg.text);
        }
        sendResponse({ status: 'initiated' });
    } else if (msg.action === 'GET_LAST_RESPONSE') {
        const currentUrl = window.location.href;
        const targetUrl = msg.frameUrl;

        let isMatch = false;
        try {
            const currentHost = new URL(currentUrl).hostname.replace('www.', '');
            const targetHost = new URL(targetUrl).hostname.replace('www.', '');
            isMatch = currentHost === targetHost;
        } catch (e) {
            isMatch = currentUrl.includes(targetUrl) || targetUrl.includes(currentUrl);
        }

        if (isMatch) {
            const response = extractLastResponse();
            if (response) {
                chrome.runtime.sendMessage({
                    action: 'LAST_RESPONSE_DATA',
                    source: location.hostname,
                    text: response
                });
            }
        }
        sendResponse({ status: 'processed' });
    }
    return true;
});

function extractLastResponse() {
    const config = getAIConfig();
    if (!config || !config.response) return "";

    let text = "";
    try {
        const conf = config.response;
        let responseElements = document.querySelectorAll(conf.container);

        if (conf.exclude) {
            responseElements = Array.from(responseElements).filter(el => {
                const isExcluded = el.querySelector(conf.exclude) || el.closest(conf.exclude);
                if (location.hostname.includes('claude.ai') && el.innerText.includes('Yo')) return false;
                return !isExcluded;
            });
        }

        const lastAI = responseElements[responseElements.length - 1];

        if (lastAI) {
            const bodyEl = conf.body ? lastAI.querySelector(conf.body) : lastAI;

            if (bodyEl) {
                const tags = ['P', 'LI', 'PRE', 'BLOCKQUOTE'];
                if (tags.includes(bodyEl.tagName)) {
                    text = bodyEl.innerText;
                } else {
                    const paragraphs = bodyEl.querySelectorAll('p, li, pre, blockquote');
                    if (paragraphs.length > 0) {
                        text = Array.from(paragraphs).map(p => p.innerText).join('\n\n');
                    } else {
                        text = bodyEl.innerText;
                    }
                }
            }
        }
    } catch (e) {
        console.error("Error extrayendo respuesta:", e);
    }

    return text.trim();
}

async function injectAndSend(text) {
    const config = getAIConfig();
    if (!config) return;

    try {
        const inputEl = document.querySelector(config.input);

        if (inputEl) {
            inputEl.focus();
            if (inputEl.tagName === 'TEXTAREA' || inputEl.tagName === 'INPUT') {
                inputEl.value = text;
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
                document.execCommand('insertText', false, text);
            }

            await new Promise(r => setTimeout(r, 600));

            const sendBtn = document.querySelector(config.send);
            if (sendBtn && !sendBtn.disabled) {
                sendBtn.click();
            } else {
                inputEl.dispatchEvent(new KeyboardEvent('keydown', {
                    key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true
                }));
            }
        }
    } catch (e) {
        console.error("Error enviando prompt:", e);
    }
}
