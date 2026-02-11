const AI_CONFIG = {
    'claude.ai': {
        name: 'Claude 3.5 Sonnet',
        color: '#8b5cf6',
        input: '[data-testid="chat-input"], [contenteditable="true"].ProseMirror',
        send: 'button[aria-label*="Enviar mensaje"], button[aria-label*="Send message"], button:has(svg path[d*="M208.49"])',
        cookieBanner: '[data-testid="consent-accept"], [data-testid="cookie-banner"] button, button.Button_primary__0oSjX',
        response: {
            container: '.font-claude-response, article',
            body: '.font-claude-response-body, .standard-markdown',
            exclude: 'svg[aria-label="User Symbol"]'
        }
    },
    'gemini.google.com': {
        name: 'Gemini 2.0 Flash',
        color: '#3b82f6',
        input: '.ql-editor, [contenteditable="true"][role="textbox"], [aria-label*="Prompt"]',
        send: 'button[aria-label*="Enviar"], button[aria-label*="Send"], .send-button, button:has(svg path[d*="M2.01 21"])',
        cookieBanner: 'button[aria-label*="Aceptar"], button[aria-label*="Accept"]',
        response: {
            container: '.message-content, message-content',
            body: null, // usa el container directamente
            exclude: '.user-query'
        }
    },
    'chatgpt.com': {
        name: 'ChatGPT 4o',
        color: '#10a37f',
        input: '#prompt-textarea, [contenteditable="true"], textarea[placeholder*="ChatGPT"]',
        send: '[data-testid="send-button"], button[aria-label*="Enviar"], button[aria-label*="Send"]',
        cookieBanner: 'button.btn-primary', // Selector genérico más seguro
        response: {
            container: '[data-testid^="conversation-turn-"]',
            body: '.markdown',
            exclude: '[data-testid="author-avatar-user"]'
        }
    },
    'grok.com': {
        name: 'Grok',
        color: '#000000',
        input: 'textarea, [contenteditable="true"], [role="textbox"]',
        send: '[data-testid="grok-send-button"], button[aria-label="Grok"], div[data-testid="grok-input-row"] button',
        cookieBanner: null, // Rely on text search
        response: {
            container: '.response-content-markdown, .message-bubble, .markdown-content',
            body: null,
            exclude: '.items-end' // En Grok, items-end es para el usuario y items-start para AI
        }
    }
};
