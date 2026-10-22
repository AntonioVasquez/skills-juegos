---
name: probar
description: Ejecuta las suites de test de Godot del juego (todas o una), interpreta resultados, repite intermitentes y crea tests nuevos con el patrón del proyecto. Úsala para «corre los tests», «verifica que todo pasa».
argument-hint: "[todas|nombre_suite]"
---

# Probar

Responde en español. Qué probar: $ARGUMENTS (vacío = todas)

Antes, lee la sección 2 de `lecciones-juegos/LECCIONES.md`.

1. Localiza el ejecutable de consola de Godot (en Eco Sin Nombre: `Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe` en la raíz) y las suites (`project/scenes/test/test_*.tscn`).
2. Si cambiaron clases con `class_name` o archivos `.dialogue`, regenera antes la caché con `--headless --path project --editor --quit-after 600`.
3. Una suite:
   ```bash
   "<godot>" --headless --path project res://scenes/test/<t>.tscn 2>&1 | grep -E "TEST FAIL|TEST SUMMARY|SCRIPT ERROR"
   ```
   Todas, en segundo plano (10–15 min):
   ```bash
   for f in project/scenes/test/test_*.tscn; do t=$(basename $f .tscn); r=$("<godot>" --headless --path project res://scenes/test/$t.tscn 2>&1 | grep -E "TEST FAIL|TEST SUMMARY|SCRIPT ERROR" | tr '\n' ' '); echo "$t: $r"; done
   ```
4. **El proceso sale con 0 aunque fallen**: juzga por `TEST SUMMARY` y `SCRIPT ERROR`.
5. Si algo falla: repítelo 1–2 veces. Si pasa, es intermitente (anótalo); si no, investígalo y corrígelo.
6. Informa en una tabla `suite | resultado` y el total.
7. **Tests nuevos**: script con `_check(nombre, condición, detalle)` que imprime `TEST PASS/FAIL` y `TEST SUMMARY x/y passed`, más su `.tscn`. Para comprobar sonidos o eventos, usa un registro activable solo en tests.
