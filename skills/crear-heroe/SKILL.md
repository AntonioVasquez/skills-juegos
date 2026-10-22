---
name: crear-heroe
description: Añade un héroe o aliado jugable — modelo chibi o 3D, arma según sus atributos, estadísticas, habilidades, voz BIP y presencia en la historia. Úsala para «nuevo héroe», «nuevo aliado», «héroe elegible».
argument-hint: "<nombre del héroe>"
---

# Crear héroe o aliado

Responde en español. Héroe: $ARGUMENTS

1. **Ficha**: rol, personalidad, atributos y arma (la decide arte según sus atributos), habilidades, ataque especial y relación con la historia.
2. **Modelo**:
   - en Eco Sin Nombre, héroes, aliados y PNJ son chibi KayKit;
   - en LOCURA, modelos 3D de batalla con animaciones Mixamo propias por héroe (familia de animaciones y donante para lo que falte).
3. **Datos**: catálogo de héroes (HeroCatalog o equivalente), selección y creación de personaje y balance (skill `balance-check`).
4. **Voz BIP**: perfil propio en VoiceProfiles (onda, tono, cada cuántas letras suena, remate).
5. **Historia**: dónde se une y su escena de presentación (skill `crear-cinematica`).
6. **Tests y ventana jugable**. Si hay varios héroes, que el usuario los apruebe **de uno en uno**.
