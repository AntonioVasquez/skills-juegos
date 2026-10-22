---
name: arreglar-bug
description: Arregla un bug del juego que reporta el usuario — reproduce, encuentra la causa, corrige con test de regresión y verifica. Úsala para «pasa esto y está mal», «arregla…», errores vistos jugando.
argument-hint: "<descripción del bug>"
---

# Arreglar bug

Responde en español. Bug: $ARGUMENTS

1. **Entiende** qué vio el usuario: dónde, cuándo y qué esperaba. Si falta un dato imprescindible, pregúntaselo una sola vez.
2. **Encuentra la causa**, no el síntoma:
   - busca en el código (Grep);
   - piensa si es un fallo **global** (ocurre en todos los diálogos, en todos los mapas…) y arréglalo en el sistema común, no caso a caso;
   - si viene de código portado de otro juego, busca más restos.
3. **Test de regresión** que falle antes del arreglo y pase después.
4. **Corrige** con el estilo del código que lo rodea.
5. **Verifica**: la suite afectada y las relacionadas (skill `probar`). Si es visual, abre una ventana o saca capturas.
6. Explica al usuario la causa en una frase, qué cambió para el jugador y cómo lo verificaste (tests o jugando).
