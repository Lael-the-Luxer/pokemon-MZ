# PMZ — Pokémon Engine para RPG Maker MZ

**Crea tu propio juego Pokémon en RPG Maker MZ, sin programar.**

PMZ convierte RPG Maker MZ en un motor Pokémon completo: batallas, captura, evolución, objetos, entrenadores y más. Todo se configura con archivos JSON, sin escribir una línea de código.

## Lo que trae

- 🎮 **Batallas** single, doble, con IA, clima, estado y animaciones
- 🕰️ **Reloj día/noche automático**: hora/minuto/día, velocidad, pausa, forzar día/noche, restaurar automático; evoluciones por `day` / `night` y tintado de mapa. Comando `PMZ_Core time`.
- 🔄 **Evolución con confirmación**: al subir de nivel en batalla pregunta Sí/No antes de evolucionar
- ⚡ **493 Pokémon** (Gen 1 + Johto + Hoenn + Sinnoh: Turtwig → Arceus)
- 🎯 **410 movimientos** y 128 habilidades con efectos reales
- 🧬 **EV/IV, naturaleza, género, cría** con egg moves y herencia
- 🦴 **Obediencia de niveles configurable**: enciende o apaga la rebelión, fija el tope de nivel y cuánto sube por medalla
- 📦 **193 objetos** (50 TMs, 9 MO y 18 plates incluidos), Pokédex con búsqueda
- 📖 **Pokédex página completa**: stats con barras, habilidades, evolución, datos y "dónde aparece"
- 🏆 **60 entrenadores**, 24 medallas, Líderes y Elite 4 — con frases propias de inicio, victoria y derrota, y **vigias** que te detectan y se acercan a combatir
- 🖊️ **PMZ Editor** — editor visual para todo el contenido, se abre en el navegador

## Cómo empezar

1. Copia los plugins (carpeta `js/plugins/`) y la carpeta `PMZ/` con los datos a tu proyecto.
2. Activa los plugins en este orden: `PMZ_Core` → `PMZ_GamePokemon` → `PMZ_BattleCore` → `PMZ_Battle` → `PMZ_Menu` (opcionales: `PMZ_Obedience` para la obediencia configurable, `PMZ_TrainerLines` para las frases de los entrenadores, `PMZ_TrainerSight` para las vigias, y `PMZ_BattleUI` al final para el menú de combate visual BattleUI2). Todos son reversibles: si los quitas, el juego vuelve al comportamiento del motor.
3. Crea un evento con el comando: `Crea un evento: Plugin Command → PMZ_Battle → startBattle species=pikachu level=5` o `startBattle species=pikachu level=5`.
4. Juega.

## Vigias de entrenador

Con `PMZ_TrainerSight` activado, un entrenador puede verte llegar, acercarse a ti, decirte algo y empezar la batalla, como en los juegos oficiales.

1. En el **PMZ Editor** → Entrenadores → abre el entrenador → bloque **Vigía** → marca la casilla, pon el alcance y su frase → Guardar.
2. En **RPG Maker**, en el mapa, crea el evento con disparador **Proceso Paralelo** y dentro, solo el comando de plugin `PMZ_Battle / startTrainer` con ese trainer.

El entrenador solo ve hacia donde está mirando, hasta el alcance en casillas, y **no ve si hay paredes de por medio**. Si le pones alcance 6 y mira a la derecha, te verá si entras en las 6 casillas de su fila hacia la derecha.

Por defecto está **desactivado en los 60 entrenadores**: instalar el plugin no cambia nada hasta que marques la casilla.

## Estado

| Versión | Novedades |
|---|---|
| **v0.9.31** | **Combate a fondo.** Prioridad de movimiento, carga/recarga, Struggle contra inmunidad Fantasma, fin de turno completo, 27 movimientos y habilidades que el validador marcaba como ausentes, una habilidad por Pokémon, objetos y evoluciones corregidos. Miles de batallas de caos sin soft-locks |
| **v0.9.30** | **Mantenimiento y limpieza.** `npm test` y `npm run validate` ya existen en `package.json` (antes fallaban). Corregida la ruta `typesFile` del combate EBDX (`img/pictures/battle` → `Battle`, rompía los iconos de tipo en Linux). `PMZ_PauseMenu` ya no busca recursos inexistentes (`scrollbar_bg`, `scrollbar_kn`, `panorama`, `partyBar`) y su carpeta de iconos usa la grafía real `Icons/`. Las copias viejas de plugins y los tests de versiones antiguas pasan a `legacy/` (no entran en `node --test`), y se añaden tests que validan los plugins y recursos que el juego **sí** carga |
| **v0.9.29** | **Revisión a fondo de código, errores y tests.** El plugin de vigías estaba muerto en el juego real: llamaba a `Game_Event.active()`, un método que no existe en este motor (lo enmascaraban los tests). Arreglado, junto con los vigías que perseguían al evento de otro mapa, la línea de visión que no atraviesaba la propia pared de espaldas, `startDoubleTrainer` y las entradas duplicadas en `plugins.js`. El editor ya no puede guardar un bloque `obedience` inválido, `tools/validate.js` valida los bloques `sight`/`obedience` y cruza los vigías con los mapas, y hay 12 tests nuevos del editor (1579 en total) |
| **v0.9.28** | **Vigias de entrenador**: plugin reversible `PMZ_TrainerSight.js`. El entrenador te ve si entras en su línea de visión, se acerca, dice su frase y empieza el combate. Solo mira hacia donde está mirando, hasta X casillas, y **sin paredes de por medio**. Se configura con una casilla en el editor (pestaña Entrenadores → Vigía): alcance, distancia de parada, bloqueo del jugador y su frase. Desactivado en todos los entrenadores por defecto |
| **v0.9.27** | Frases de entrenador: plugin reversible `PMZ_TrainerLines.js` usa `dialogue.intro` (con guarda), `dialogue.win` y `dialogue.lose` — las tres frases ya existían en `trainers.json` pero el motor solo leía la primera, y sin ella la batalla reventaba al empezar. El editor permite escribirlas y "+ Nuevo" ya crea entrenadores completos |
| **v0.9.26** | Obediencia de niveles configurable (plugin reversible `PMZ_Obedience.js` + bloque `obedience` en `PMZ/badges.json`) y **pestaña "Medallas"** en el PMZ Editor: por fin se editan las 24 medallas y el tope de obediencia, con vista previa en vivo. Arregla que con 0 medallas el tope fuera 12 (un salvaje de nivel 20 se rebelaba en la primera batalla) |
| **v0.9.25** | Combate horizontal estilo EBDX: plugin reversible `PMZ_BattleEBDX.js` con el fondo de `img/Battlebacks/` y las cajas de datos EBDX (nombre, nivel, genero, estado/tipos, barra de PS animada por zonas, EXP y ball). Desactivado o con `enabled: No`, el combate queda como estaba |
| **v0.9.24** | Mochila estilo Essentials con el plugin `PMZ_BagLayout.js` (escena propia, no modifica otros plugins): lista de objetos dentro de su panel, icono de fila y selector ajustados al marco, fuente y barra de scroll coherentes con el resto del juego. Arreglos: menú de equipo y ventanas Sí/No que congelaban, ficha de la Pokédex con la imagen clavada al desplazar y lugar de encuentro por mapa |
| **v0.9.23** | Generación 4 completa (Sinnoh): 107 especies (Turtwig → Arceus), 93 movimientos, 15 habilidades, 7 objetos de evolución, evoluciones Gen 4 aplicadas y 8 zonas de encuentro Sinnoh. Generador `tools/gen4/` con validación cruzada |
| **v0.9.22** | Al capturar una especie **nueva** se abre la Pokédex con su ficha completa ("Nueva entrada"); conmutable en Opciones (ON/OFF) y guardada en el save. Plugin reversible `PMZ_DexOnCatch.js` |
| **v0.9.21** | Pokédex con página completa estilo juegos: ficha detallada (stats, habilidades, evolución, datos, descripción, distribución de zonas), lista compacta y navegación ◀▶/▲▼. Aislado de errores en try/catch (no congela el juego) |
| **v0.9.20** | Confirmación de evolución (Sí/No antes de evolucionar) + fixes runtime del navegador/exportación (título, menú, Encounter) |
| **v0.9.19** | BattleUI2 config-driven: comandos con imágenes propias, mochila con pestañas Objetos/Pokebolas, XP/posiciones configurables, fixes de congelado |
| **v0.9.18** | Animaciones de batalla (impactos, barra de HP, debilitado y cambio de Pokémon) |
| **v0.9.17** | Pulido de interfaz + fix de iconos |
| **v0.9.16** | Cobertura total de tests (316 movimientos + 113 habilidades) y 6 bugs corregidos |

**1531 tests automatizados** verifican la lógica del motor (`npm test`) y `npm run validate` comprueba los datos (`PMZ/*.json`). Los tests de las versiones antiguas de mochila/EBDX están en `legacy/` (no se ejecutan): sus mediciones describían arte que ya no se usa, y ahora el test `tests/plugins_prod.test.js` valida que los plugins y recursos que el juego carga de verdad existen y cuadran. Funcional y estable hoy: puedes crear tu mapa, tus eventos y tener un juego jugable sin esperar a v1.0.

## Discord
para casos de informacion, Dudas, y demas pues puede encontrarme en el server de Discord
.....
For information, doubts, and more, you can find me on the Discord server

Server de Discord: https://discord.gg/qcx262ukKV

## Documentación

- [CHANGELOG.md](CHANGELOG.md) — detalle técnico y registro de cambios
- `PMZ/config.json` — configuración del motor
- `PMZ/badges.json` — medallas **y** el bloque `obedience` (obediencia de niveles)
- `PMZ/battleui_config.json` — estilos/posiciones del menú de combate (BattleUI2): caja de mensaje, botones `commands.face.images`, mochila `Objetos/Pokebolas`, barra XP `xpFill`, nombre del jugador `text.player.name`
- `PMZ/trainers.json` / `PMZ/items.json` / `PMZ/moves.json` — define tu contenido

## Créditos

Desarrollado para RPG Maker MZ. Pokémon es propiedad de Nintendo/The Pokémon Company. Motor para fan games, no un producto comercial.
