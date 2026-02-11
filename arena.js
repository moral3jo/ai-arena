const input = document.getElementById('input');
const status = document.getElementById('status');
const sendBothBtn = document.getElementById('send-both');

function setStatus(msg, duration = 3000) {
    if (!status) return; // Si no hay elemento de estado, no hacemos nada

    status.textContent = msg;
    if (duration > 0) {
        setTimeout(() => {
            if (status) status.textContent = '🟢 Listo';
        }, duration);
    }
}

// Manejo de layouts
const framesContainer = document.getElementById('frames-container');
let transferRequest = null; // { sourceFrameId, targetFrameId }

// Configuración de botones de transferencia según layout y posición
function getTransferConfig(layout, sourceIndex) {
    const configs = {
        '2': [
            { source: 1, targets: [{ id: 'frame-2', icon: '→', label: 'Derecha' }] },
            { source: 2, targets: [{ id: 'frame-1', icon: '←', label: 'Izquierda' }] }
        ],
        '3': [
            { source: 1, targets: [{ id: 'frame-2', icon: '→', label: 'Centro' }, { id: 'frame-3', icon: '↠', label: 'Derecha' }] },
            { source: 2, targets: [{ id: 'frame-1', icon: '←', label: 'Izquierda' }, { id: 'frame-3', icon: '→', label: 'Derecha' }] },
            { source: 3, targets: [{ id: 'frame-1', icon: '↞', label: 'Izquierda' }, { id: 'frame-2', icon: '←', label: 'Centro' }] }
        ],
        '4': [
            { source: 1, targets: [{ id: 'frame-2', icon: '→', label: 'Derecha' }, { id: 'frame-3', icon: '↓', label: 'Abajo' }, { id: 'frame-4', icon: '↘', label: 'Diagonal' }] },
            { source: 2, targets: [{ id: 'frame-1', icon: '←', label: 'Izquierda' }, { id: 'frame-4', icon: '↓', label: 'Abajo' }, { id: 'frame-3', icon: '↙', label: 'Diagonal' }] },
            { source: 3, targets: [{ id: 'frame-1', icon: '↑', label: 'Arriba' }, { id: 'frame-4', icon: '→', label: 'Derecha' }, { id: 'frame-2', icon: '↗', label: 'Diagonal' }] },
            { source: 4, targets: [{ id: 'frame-2', icon: '↑', label: 'Arriba' }, { id: 'frame-3', icon: '←', label: 'Izquierda' }, { id: 'frame-1', icon: '↖', label: 'Diagonal' }] }
        ]
    };

    const layoutConfig = configs[layout] || [];
    const config = layoutConfig.find(c => c.source === sourceIndex);
    return config ? config.targets : [];
}

function updateTransferButtons() {
    const layout = framesContainer.getAttribute('data-layout') || '2';
    document.querySelectorAll('.transfer-btn-container').forEach(container => {
        const sourceFrameId = container.getAttribute('data-source');
        const sourceIndex = parseInt(sourceFrameId.replace('frame-', ''));
        container.innerHTML = '';

        const targets = getTransferConfig(layout, sourceIndex);
        targets.forEach(target => {
            const btn = document.createElement('button');
            btn.className = 'transfer-btn';
            btn.innerHTML = target.icon;
            btn.title = `Transferir a ${target.label}`;
            btn.onclick = () => {
                transferRequest = { sourceFrameId, targetFrameId: target.id };
                // Disparar la lectura del source (el listener de LAST_RESPONSE_DATA hará el resto)
                const readBtn = container.previousElementSibling;
                readBtn.click();
            };
            container.appendChild(btn);
        });
    });
}

// Manejo de layouts
document.querySelectorAll('.layout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const layout = btn.getAttribute('data-layout');
        document.querySelectorAll('.layout-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        framesContainer.setAttribute('data-layout', layout);

        updateTransferButtons();
        setStatus(`Layout: ${layout === '4' ? '2x2' : layout + ' columnas'}`, 1500);
    });
});

// Función para enviar el prompt a todos los modelos visibles
const handleSendToAll = () => {
    const text = input.value.trim();

    if (!text) {
        setStatus('⚠️ Escribe algo primero', 2000);
        return;
    }

    setStatus('📤 Enviando a todos...', 2000);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'SEND_PROMPT',
                text: text
            }, (response) => {
                if (!chrome.runtime.lastError) {
                    // Ponemos el texto por defecto para la siguiente interacción
                    input.value = 'mira lo que dice otra IA sobre este tema ¿como lo ves? ¿que aporta que no has tenido en cuenta?';
                } else {
                    console.log('Aviso: Algunos frames no respondieron (normal)');
                }
            });
        }
    });
};

// Evento click del botón
sendBothBtn.addEventListener('click', handleSendToAll);

// Atajo de teclado: Ctrl + Intro
input.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault(); // Evitar salto de línea
        handleSendToAll();
    }
});

// Manejo de selectores de IA
document.querySelectorAll('.ai-selector').forEach(selector => {
    selector.addEventListener('change', (e) => {
        const frameId = e.target.getAttribute('data-frame');
        const url = e.target.value;
        const frame = document.getElementById(frameId);

        // Actualizar color del punto indicador
        const dot = e.target.previousElementSibling;
        if (dot && dot.classList.contains('dot')) {
            const host = Object.keys(AI_CONFIG).find(key => url.includes(key));
            if (host && AI_CONFIG[host].color) {
                dot.style.background = AI_CONFIG[host].color;
            } else {
                dot.style.background = '#ccc'; // Fallback
            }
        }

        if (frame) {
            frame.src = url;
            setStatus(`Cargando ${e.target.options[e.target.selectedIndex].text}...`, 2000);

            // Re-vincular botones de transferencia tras carga si es necesario
            setTimeout(updateTransferButtons, 500);
        }
    });
});

// Manejo de lectura de respuestas
document.querySelectorAll('.read-response-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const frameId = btn.getAttribute('data-frame');
        const frame = document.getElementById(frameId);

        if (!frame) return;

        setStatus('🔍 Extrayendo respuesta...', 2000);

        // Enviamos mensaje específico para leer
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'GET_LAST_RESPONSE',
                    frameUrl: frame.src
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.log('Error de comunicación:', chrome.runtime.lastError);
                    }
                });
            }
        });
    });
});

// Listener para recibir mensajes desde el content script (como la respuesta extraída)
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'LAST_RESPONSE_DATA') {
        console.log(`%c🤖 Respuesta de ${msg.source}:`, 'color: #3b82f6; font-weight: bold; font-size: 12px;');
        console.log(msg.text);
        console.log('%c---------------------------------------', 'color: #444;');

        // Si es una petición de transferencia
        if (transferRequest) {
            const targetFrame = document.getElementById(transferRequest.targetFrameId);
            if (targetFrame) {
                const prefix = input.value.trim();
                let finalText = msg.text;

                // Si el usuario ha escrito algo en el input (contexto), lo añadimos antes
                if (prefix) {
                    finalText = `${prefix}\n\n--- RESPUESTA DE OTRA IA ---\n${msg.text}`;
                }

                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                    if (tabs[0]) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: 'SEND_PROMPT',
                            text: finalText,
                            frameUrl: targetFrame.src
                        });
                        setStatus(`➡️ Transfiriendo...`, 1500);
                        // Ya no limpiamos el input aquí para que el usuario pueda moverlo a otras IAs
                    }
                    transferRequest = null;
                });
            }
        } else {
            setStatus(`✅ Respuesta leída (${msg.source})`, 2000);
        }
    }
});

// Manejo de Modo Debug
const debugToggle = document.getElementById('debug-toggle');
debugToggle.addEventListener('click', () => {
    const isDebug = document.body.classList.toggle('debug-mode');
    debugToggle.classList.toggle('active', isDebug);
    debugToggle.innerText = `Modo Debug: ${isDebug ? 'ON' : 'OFF'}`;
    setStatus(`Modo Debug ${isDebug ? 'activado' : 'desactivado'}`, 1500);
});

// Inicializar botones al cargar
updateTransferButtons();
console.log('✅ IA Arena cargada');
