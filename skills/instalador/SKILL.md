---
name: instalador
description: Exporta el juego y genera el instalador de Windows (y otras builds si las hay). Úsala para «crea el instalable», «regenera el instalador», «quiero jugar la versión actual».
disable-model-invocation: true
argument-hint: "[windows|todo]"
---

# Instalador

Responde en español. Builds: $ARGUMENTS

Antes, lee la sección 8 de `lecciones-juegos/LECCIONES.md`.

1. Si el usuario puede seguir encadenando cambios, pregúntale antes de regenerar: tarda varios minutos.
2. Comprueba que los tests están en verde (skill `probar`, al menos las suites afectadas).
3. Exporta:
   ```bash
   "<godot_console>" --headless --path project --export-release "Windows Desktop" ../build/windows/<Juego>.exe
   ```
   Los errores de los ejemplos C# del addon de diálogos son inofensivos.
4. Empaqueta e instala:
   - **Eco Sin Nombre**: `Compress-Archive build/windows/* build/installer/juego.zip -Force` y compila `build/installer/Instalador.cs` con `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe` (`/target:winexe /platform:x64 /win32icon:eco.ico /resource:juego.zip,juego.zip` + System.Windows.Forms, System.Drawing y System.IO.Compression).
   - **LOCURA**: Inno Setup y APK de Android con sus presets.
   - **Juego nuevo**: copia el patrón de `Instalador.cs` (instala por usuario en `%LOCALAPPDATA%\Programs\<Juego>`, con accesos directos y desinstalador).
5. Comprueba el tamaño y la fecha del `.exe`, y que el juego exportado arranca sin errores de script.
6. Da al usuario la ruta del instalador y dile que lo instale encima del anterior: las partidas se conservan.
