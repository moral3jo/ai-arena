# IA Arena 🤖⚔️

IA Arena es una potente extensión de Chrome diseñada para orquestar múltiples Modelos de Lenguaje (LLMs) en paralelo. Permite comparar respuestas en tiempo real, automatizar flujos de trabajo entre diferentes IAs y realizar análisis comparativos de forma inmediata.

## ✨ Características Principales

- **Multi-Layout Dinámico**: Visualiza 2, 3 o 4 IAs simultáneamente en una sola pantalla.
- **Envío Global**: Escribe un prompt una vez y envíalo a todas las "Timbas" (IA frames) de golpe con `Ctrl + Intro`.
- **Transferencia Inteligente (Inter-IA)**: Utiliza el sistema de flechas para mover la respuesta de una IA a otra, añadiendo automáticamente contexto comparativo.
- **Configuración Centralizada**: Gestión de selectores y comportamientos de Claude, Gemini, ChatGPT y Grok mediante un archivo de configuración fácil de actualizar.
- **Auto-Cookies**: Limpieza automática de banners de consentimiento para mantener la interfaz despejada.
- **Diseño Premium**: Interfaz minimalista con modo oscuro, tipografía moderna y micro-animaciones.

### 🚀 Instalación en Chrome / Edge
1. Descarga este repositorio o descomprime el archivo ZIP.
2. Abre el navegador y ve a `chrome://extensions/`.
3. Activa el **Modo de desarrollador** (esquina superior derecha).
4. Haz clic en **Cargar descomprimida**.
5. Selecciona la carpeta del proyecto.

### 🦊 Instalación en Firefox
1. Antes de cargarla, renombra el archivo `manifest.firefox.json` a `manifest.json` (sustituyendo el de Chrome).
2. Abre Firefox y ve a `about:debugging#/runtime/this-firefox`.
3. Haz clic en **Load Temporary Add-on...**.
4. Selecciona cualquier archivo dentro de la carpeta (por ejemplo, `manifest.json`).
*Nota: En Firefox las extensiones temporales se borran al cerrar el navegador a menos que se publiquen.*

## 🛠️ Cómo usar la Arena

1. **Selección**: Elige tus IAs favoritas en los desplegables de cada marco.
2. **Combate**: Escribe tu prompt en la barra inferior y pulsa "Enviar a Timbas" (o `Ctrl + Intro`).
3. **Análisis**: Lee las respuestas de forma independiente o usa la lupa (🔍) para ver el texto limpio en la consola.
4. **Debate**: Si te gusta la respuesta de Claude pero quieres la opinión de Gemini, pulsa la flecha `→` hacia Gemini. La extensión copiará el texto y le preguntará a Gemini qué opina al respecto.

## 📄 Archivos del Proyecto

- `manifest.json`: Configuración principal de la extensión.
- `arena.html` / `arena.js`: Interfaz de usuario y lógica de control.
- `content-script.js`: Script inyectado en las IAs para automatizar acciones.
- `config.js`: Mapa de selectores de cada plataforma (fácil de editar si cambian las webs).
- `rules.json` / `background.js`: Gestión de cabeceras para evitar bloqueos.

---
**IA Arena** - *La forma más rápida de comparar el cerebro de las máquinas.*
