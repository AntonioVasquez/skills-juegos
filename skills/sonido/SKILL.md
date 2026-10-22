---
name: sonido
description: Diseña, implementa y calibra el sonido del juego — banco de efectos (sintetizados o archivos), buses Efectos y Voces, voces BIP y calibración a oído con el usuario. Úsala para «agrega sonidos», «se escucha bajo», «calibra el volumen».
argument-hint: "[área: mundo|ui|batalla|cinematicas|calibrar]"
---

# Sonido

Responde en español. Área: $ARGUMENTS

Antes, lee la sección 6 de `lecciones-juegos/LECCIONES.md`.

## Arquitectura
- Banco central id → sonido (variantes, `vol_db`, variación de tono). Todo el código pide **ids**, nunca archivos.
- Buses: **Efectos** (mundo, interfaz, batalla, cinemáticas) y **Voces** (BIP de diálogos), ambos con compresor y limitador, y la música aparte. El volumen de opciones se aplica en los buses y se guarda.
- Anti-saturación: separación mínima por id y límite de voces simultáneas.

## Fuente de los sonidos
- Si el usuario trae packs: extráelos en una carpeta temporal, elige por categoría, copia solo lo usado y registra licencias. **Pídele que escuche una muestra antes de cablear todo el juego** (en Eco Sin Nombre los packs no le gustaron).
- Por defecto, síntesis por código de calidad:
  - ADSR, ruido filtrado, FM y capas (transitorio + cuerpo + cola);
  - 2–4 variantes por id;
  - estilo cálido, nada estridente.

## Cobertura (por equipos si es mucho; skill `coordinar-equipos`)
- **Mundo**: pasos por superficie, criaturas por tipo con volumen por distancia, botín, puertas, portales, misiones, ambiente.
- **Interfaz**: abrir y cerrar ventanas, pestañas, confirmar o error, inventario por material, tienda.
- **Batalla**: impacto según arma y daño, voces de criatura, defensa, magias, menús, recompensas.
- **Cinemáticas**: sonido por efecto con nombre; más bajo con texto; cortar al saltar.

## Calibrar con el usuario (siempre al final)
1. Escena de calibración: música del juego de fondo y una ronda de voces BIP, pasos, clic, espadazo, criatura, monedas, hechizo y golpe de batalla.
   - ↑/↓ efectos, →/← voces, W/S música;
   - guarda en `user://calibracion_audio.json`.
2. Ábrela en ventana y espera a que el usuario la ajuste.
3. Lee el JSON y fíjalo como valor por defecto (constantes de ganancia y volumen de música).
4. Tests, instalador y commit.
