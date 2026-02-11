import os
import zipfile
import shutil

def package_extension():
    # Configuración
    base_dir = os.path.dirname(os.path.abspath(__file__))
    output_dir = os.path.join(base_dir, 'dist')
    
    # Archivos comunes que van en ambos zips
    common_files = [
        'arena.html',
        'arena.js',
        'content-script.js',
        'config.js',
        'background.js',
        'rules.json',
        'icon.svg',
        'README.md'
    ]
    
    # Asegurar que el directorio de salida existe y está limpio
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
    os.makedirs(output_dir)
    
    print("🚀 Iniciando empaquetado de IA Arena...")
    
    # 1. Empaquetar para CHROME
    chrome_zip = os.path.join(output_dir, 'ia_arena_chrome.zip')
    with zipfile.ZipFile(chrome_zip, 'w', zipfile.ZIP_DEFLATED) as z:
        # Añadir manifest de Chrome
        z.write(os.path.join(base_dir, 'manifest.json'), 'manifest.json')
        # Añadir comunes
        for f in common_files:
            if os.path.exists(os.path.join(base_dir, f)):
                z.write(os.path.join(base_dir, f), f)
    print(f"✅ Generado: dist/ia_arena_chrome.zip")
    
    # 2. Empaquetar para FIREFOX
    firefox_zip = os.path.join(output_dir, 'ia_arena_firefox.zip')
    with zipfile.ZipFile(firefox_zip, 'w', zipfile.ZIP_DEFLATED) as z:
        # Añadir manifest de Firefox (renombrado a manifest.json dentro del zip)
        z.write(os.path.join(base_dir, 'manifest.firefox.json'), 'manifest.json')
        # Añadir comunes
        for f in common_files:
            if os.path.exists(os.path.join(base_dir, f)):
                z.write(os.path.join(base_dir, f), f)
    print(f"✅ Generado: dist/ia_arena_firefox.zip")
    
    print("\n✨ ¡Listo para enviar! Los archivos están en la carpeta 'dist'.")

if __name__ == "__main__":
    package_extension()
