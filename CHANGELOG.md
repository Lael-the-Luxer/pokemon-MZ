# PMZ — Pokémon Essential para RPG Maker MZ

**Versión:** v0.9.31 (reparación a fondo del combate: prioridad, 2 turnos, fin de turno, movimientos y habilidades) → v0.9.30 (mantenimiento, empaquetado y limpieza) → v0.9.29 (revision de codigo, errores y tests) → v0.9.28 (vigias de entrenador) → v0.9.27 (frases de entrenador + fallo de dialogue.intro) → v0.9.26 (obediencia configurable + pestaña Medallas en el editor) → v0.9.25 (combate EBDX + mochila reordenada + fixes UI) → v0.9.23 (Gen 4 Sinnoh completa) → v0.9.22 (Dex: nueva entrada al capturar) → v0.9.21 (Pokédex página completa) → v0.9.20 (Confirmación de evolución + fixes runtime) → v0.9.19 (BattleUI2 Config-driven) → v0.9.18 (BattleUI Sprite-based) → v0.9.17 (Extracción PMZ_PokeUtiliti) → v0.9.16 (Extracción PMZ.Effects + PMZ.Abilities) → v0.9.15 (Modularización PMZ.Battle) → v0.9.14.4 (Animación de mecánicas)
**Estado del motor:** ✅ Listo para crear contenido (mapas, eventos, historia)
**Estado del editor:** ✅ Edición visual de todos los JSON desde el navegador
**Estado de calidad:** ✅ Suites de tests unitarios con `node:test` (1531 tests, `npm test`)

## Ficha Técnica

| Métrica | Valor |
|---|---|
| **Plugins** | 11 (9 core + 3 opcionales: `PMZ_Core.js` ~2200 líneas, `PMZ_GamePokemon.js`, `PMZ_PokeUtiliti.js` ~900 líneas, `PMZ_BattleCore.js` ~1870 líneas, `PMZ_Battle.js`, `PMZ_Menu.js`, `PMZ_Obedience.js` ~190 líneas, `PMZ_TrainerLines.js` ~190 líneas, `PMZ_TrainerSight.js` ~400 líneas, `PMZ_BattleUI.js` ~500 líneas [opcional], `PMZ_HGSS.js` [opcional]) |
| **Líneas de código** | ~12.500 |
| **Archivos de datos** | 11 JSON (mechanics, items, pokemon, moves, abilities, types, trainers, encounters, config, badges, icons) |
| **Especies Pokémon** | 493 (Gen 1 + Gen 2 + Gen 3 Hoenn completa + Gen 4 Sinnoh completa: Turtwig → Arceus) |
| **Movimientos** | 410 (Gen 1 + Gen 2 + 93 Gen 4: aquajet, xscissor, darkpulse, aurasphere, dracometeor, roaroftime, spacialrend, etc.) |
| **Objetos** | 193 (Gen 1 + Gen 2 + 28 Gen 3 + 7 Gen 4 + Miel + 2 MO + 18 plates: icestone, protector, electirizer, magmarizer, reapercloth, razorclaw, razorfang) |
| **Habilidades** | 128 (Gen 1 + Gen 2 + 15 Gen 3 + 15 Gen 4: aftermath, baddreams, flowergift, heatproof, honeygather, klutz, motordrive, multitype, poisonheal, slowstart, snowwarning, solidrock, stormdrain, unburden, unaware) |
| **Entrenadores** | 60 (Kanto + Johto + 22 Hoenn: Roxanne → Juan, Elite 4, Steven, regulares) |
| **Efectos de movimiento implementados** | 63 (recoil, drain, OHKO, multi-hit, fixed damage, trap, weather, etc.) |
| **Tests unitarios** | 1531 (`node --test`, sin dependencias) en `tests/` sobre datos reales de `PMZ/*.json`, incl. barrido de cobertura (410 movimientos + 128 habilidades) + tests directos de PMZ.Effects, PMZ.Abilities, PMZ.Evolution, PMZ.Daycare, PMZ.Encounter, PMZ.Berries, PMZ.HoldItems + tests de integración cross-module, gameplay, items fuera de batalla + tests de estilos/posiciones del BattleUI (battleui_styles) + tests de regresión runtime (core_defense) + tests de la cola/prompt de evolución (evolution_prompt) + tests de los helpers de presentación de la Pokédex (pokedex) + tests del plugin de nueva entrada al capturar (dexoncatch) + tests de la obediencia configurable (obedience) + tests del editor (editor) + tests de los plugins y recursos que el juego carga de verdad (plugins_prod) + tests de la escena de combate sin graficos (battle_scene) + tests de Mold Breaker y de relevo en dobles + test de caos de 600 batallas (chaos_battles) |

## v0.9.31 — Combate: reparación a fondo

Repara el motor de combate de punta a punta: prioridad y orden de turnos, movimientos de carga/recarga, cadena completa de fin de turno, 27 movimientos y las habilidades que el validador marcaba como ausentes, selección de una habilidad por Pokémon, objetos, evolución y relevos. También cierra los soft-locks que aparecieron con el test de caos ampliado.

**Prioridad de movimiento:**

- **`moves.json` no tenía prioridad**: `PMZ.BattleCore.buildActionQueue` ordenaba solo por velocidad (+ Quick Claw). Añadido el campo `priority` a los movimientos conocidos: Quick Attack (+1), Extreme Speed (+2), Mach Punch / Aqua Jet / Bullet Punch / Sucker Punch / Shadow Sneak / Vacuum Wave (+1), Protect / Detect / Endure (+4), Fake Out (+3), Helping Hand (+5), Avalanche (-4), Counter / Mirror Coat (-5), Roar / Whirlwind / Teleport (-6), Trick Room (-7).
- **`getMovePriority`** (nuevo en `PMZ.BattleCore`) lee el campo por clave o por entrada del movimiento. `buildActionQueue` ordena: Quick Claw > prioridad > velocidad > jugador.
- **Batallas individuales ahora usan la cola de turnos** (`onFightOk`): antes el jugador atacaba siempre primero y la velocidad no contaba. El rival ya no re-elige el movimiento al ejecutarlo (respeta el elegido para ordenar).

**Movimientos de 2 turnos:**

- **Carga (`charge`): Rayo Solar, Vuelo, Excavar, Tornado, Cabezazo, Ataque Aéreo, Buceo.** El primer turno se carga (sin golpear) y el segundo se libera. Cuesta 1 PP en total.
- **Recarga (`recharge`): Hiperrayo, Giga Impacto, Anillo Ígneo, Hidrocañón.** El turno siguiente se pierde recargando.
- Nuevos helpers en `PMZ.BattleCore` (`isChargeMove`, `isRechargeMove`, `startCharge`/`isCharging`/`clearCharge`, `setRecharge`/`needsRecharge`/`clearRecharge`) y estado `PMZ.Battle._charging`. `charge`/`recharge` registrados en `PMZ.Effects` como conocidos (bajan los avisos del validador de 38 a 27).

**Fin de turno con la cola:**

- Los efectos de fin de turno (estados, objetos, habilidades, clima, drenaje, ataduras, venganza) ahora se ejecutan al agotarse la cola (`_runEndOfTurnEffects`), en individual y en doble. Antes las dobles los saltaban.

**Tienda:**

- **Cabecera de la tienda**: el título y el dinero se dibujaban fuera del área útil de la ventana (padding 12 sobre 60px) y la línea separadora quedaba recortada. Ahora usan las dimensiones reales del contenido.

**Robustez (encontrado con el test de caos):**

- **Struggle automático**: si ningún movimiento tiene PP, el jugador y el rival usan Struggle (ya existía en `moves.json` pero nunca se invocaba). Evita que el turno se quede bloqueado sin que nadie pueda atacar.
- **Struggle contra Fantasma**: si ambos agotaban PP y el rival era de tipo Fantasma, Struggle (Normal) no podía restar PS y la batalla no terminaba (detectado con `CHAOS_BATTLES=5000`, batalla #4637). Struggle ahora ignora la inmunidad de tipo como ataque de respaldo, sin perder su retroceso.
- **Clave del movimiento**: `_moveData`, `_playerMoveData` y `_enemyMoveData` conservan la clave interna; sin ella no se aplicaban reglas como Struggle, Rollout, carga/recarga o Copycat.
- **Relevo en dobles**: si cae un activo, el reemplazo no puede ser el Pokémon que ya ocupa el otro slot. Si no quedan reservas, el superviviente pasa al slot 1 en vez de duplicarse. `resolveEndTurn` ya no declara derrota mientras el segundo activo siga vivo.
- **Mold Breaker**: anula las habilidades defensivas del rival (Sand Veil, No Guard, inmunidades, Synchronize) sin anular las del propio atacante.
- **Dobles sin soft-lock**: si el segundo Pokémon del jugador está debilitado, ya no se le pide una acción para siempre; la cola se cierra con la acción del primero.
- **Relevo de entrenador**: al entrar un reemplazo se limpia la cola del turno; antes quedaban `_playerAction`/`_playerAction2` obsoletos y el siguiente turno se atascaba.
- **Mega/Primal persistente**: `getStatStage`/`boostStat` usaban `initStatStages`, que llamaba a `Mechanics.clearAll` y deshacía la transformación en cuanto se tocaba una etapa de stats. Ahora usan `ensureStatStages` y los PS se recortan al máximo restaurado.
- **Recalcular stats**: subir de nivel, ganar EV o evolucionar (`calculateStats`) deshace la mecánica activa antes de recalcular y recorta los PS, en vez de mezclar boosts con los stats nuevos.
- **Clima sin escena**: `PMZ.Weather.applyToBattleScene` ya no asume que recibe una escena con `_msgWindow` (desde `PMZ.Effects` se le pasa el core); el clima se aplica igual y el mensaje es opcional.
- **Substitute**: no se crea si el Pokémon no tiene más del 25% de PS, así no puede dejar los PS en negativo.
- **Pain Split**: reparte la media de los PS actuales (con tope en el máximo de cada uno), en vez de poner a cada uno a la mitad de su propio máximo.
- **Dobles sin objetivos**: si ambos rivales ya están debilitados al elegir objetivo, la selección pasa a victoria en vez de dejar `_targetSelectStep=2` y el estado en `playerTargetSelect` para siempre (soft-lock detectado con otra semilla del test de caos).
- **Estados en dobles**: si un Pokémon no puede actuar (sueño, congelación, parálisis, confusión o desobediencia), su slot se marca como saltado y la cola del turno continúa. Antes `_playerAction` quedaba apuntando a un movimiento que nunca se ejecutaba y, si el rival tampoco tenía PP, el combate no terminaba (detectado con `CHAOS_BATTLES=5000`, batalla #3002).
- **Redes de seguridad**: `updatePlayerCommand` nunca pide acción para un activo a 0 PS (envía al siguiente o declara derrota) y `_executeNextAction` vuelve al menú si entra en `executeQueue` sin cola.
- **IA sin PP**: `chooseEnemyActions` ya solo ofrece movimientos con PP; `buildActionQueue`/`_executeNextAction` ignoran acciones sin movimiento en vez de fallar.

**Higiene:**

- `npm test` ejecuta `tests/` y `tools/tests/`; `npm run test:tools` permite lanzar solo las pruebas de herramientas.
- Eliminado el `console.log` ruidoso de combate, tienda, envíos de entrenador y encuentros; se conservan `console.error`, la salida explícita de `PMZ.debugInfo` y los logs no relacionados. Eliminado un `console.log` per-encuentro en `PMZ_PokeUtiliti`.
- Retirado el `megaTo` muerto de los 7 Mega Stones y su lectura/escritura en el editor. La forma Mega se resuelve por `mechanics.json` + `megaSuffix`, no por `megaTo`.
- Retirada la entrada `Pueblo Palette` con `pokemon: []`. Nunca tenía encuentros; eliminarla no cambia el juego.
- Eliminado `PMZ/PMZ/battleui_config.json`, no cargado: `PMZ_BattleUI` lee `PMZ/battleui_config.json`. El original sin uso queda respaldado fuera del repo.
- El validador conserva la comprobación de **IDs duplicados**, pero deja de avisar por huecos. No se renumeran IDs dispersos porque pueden referenciarse desde saves, contenido o mods.

**Reloj día/noche:**

- `PMZ.Time` ahora es reloj real, no solo `getHour/isNight`. Persiste `_pmzTimeMinutes`, `_pmzTimeMinute`, `_pmzTimeDay`, `_pmzTimeMode`, `_pmzTimePaused`, `_pmzTimeSpeed`, `_pmzTimeRemainder`, `_pmzTimeLastRealTime`, y `_pmzTimeHour` para compatibilidad. Sin `_pmzTimeMinutes`, saves antiguos caen al `_pmzTimeHour` o reloj antiguo.
- Velocidad por defecto **30 minutos de juego por minuto real** = 1 minuto juego / 2 s reales; `setSpeed(minutesPerRealMinute)`, `pause`, `resume`, `setPaused`, `advanceMinutes`, `setTime`, `setHour`, `setMinute`, `setDay`, `setNight`, `setDayNight(auto/day/night)`, `setAuto`, `toggleDayNight`, `resetToSystem`, `applyTint`, `formatTime`, `getTime`, `getDay`, `getMinute`, `getSpeed`.
- Automático `Scene_Map` + `PMZ.Time.update`; tintado `applyTint`; periodos morning/day/evening/night; `isNight` conserva el comportamiento usado por `PMZ.Evolution._checkTimeCondition('day'/'night')`.
- **Plugin `PMZ_Core time`**: `mode=auto`, `day`, `night`, `set`, `pause`, `resume`, `speed`, `toggle`, `reset`, `show`; args `hour`, `minute`, `speed`. `day` / `night` fuerzan periodo; `auto` restaura reloj natural; `set` pone hora; `speed=30` normal; `speed=0` no avanza. Opcional `mode=show` muestra hora/form.
- `day` / `night` se conservan; `setTime` normaliza hora/minuto con acarreo de día; `_pmzTimeMode` permite forzar día/noche; rendered MZ pendiente verificar visualmente.

**Evolución temporal día/noche:**

- Las evoluciones `time=day` / `time=night` usan `PMZ.Time.isNight`; condiciones numéricas `HH-HH` siguen soportadas. `checkLevel`, `checkHappiness`, `checkItem`, `checkAll` y **`checkStats`** revisan `time`, `move`, `location`, `gender`, etc. sin saltarse condiciones en stat evolution.
- Pokémon actual con evolución temporal: **Eevee→Espeon `happiness + time=day`, Eevee→Umbreon `happiness + time=night`, Murkrow→Honchkrow `level 30 + time=night`, Misdreavus→Mismagius `level 30 + time=night`.**
- No solo al subir nivel: `PMZ.Evolution.checkTimeEvolutions` reevalúa Pokémon con evoluciones temporales. Se ejecuta al `setTime`, `setHour`, `setMinute`, `advanceMinutes`, `setDay`, `setNight`, `setDayNight`, `setAuto`, `toggleDayNight`, plugin `PMZ_Core time`, y cuando el reloj cruza día/noche. Requiere cumplir todas las condiciones; no evoluciona por hora sola.
- `isQueued`, `_mapEvolutionPromptOpen` y comprobación del `_pendingEvolutions` de combate evitan duplicados. No se aplica evolución sin permiso.
- **Fuera de combate**, `processPendingOnMap` muestra en mapa cola secuencial Sí/No con `$gameMessage.setChoices`. `Sí` llama `PMZ.Evolution.evolve`, `No` conserva especie; `Pokedex`, `_pmzPartyRefresh`. **En combate**, `Scene_PMZ_Battle` recibe/recoge pendientes o muestra su propio prompt. `checkTimeEvolutions` no pisa el prompt de combate.
- Si ya no se cumple el destino porque otra acción evoluciono/reclamo el Pokémon, se descarta. La evolución por nivel existente `gainExp` no se rompe.
- Regresiones nuevas en `tests/evolution_daynight.test.js`, `tests/time.test.js`.

**Mecánicas parciales implementadas / reforzadas:**

- **Rollout**: cadena obligada hasta 5 golpes, potencia `1x → 2x → 4x → 8x → 16x`, PP solo al empezar, reset en fallo/KO/protección/cambio, repetición en jugador/enemigo/dobles y sinergia con **Defense Curl**.
- **Baton Pass**: releva etapas, Confusion, Infatuated, Trapped, Cursed, Magic Coat, Destiny Bond, Endure, Lock On, Focus Energy, Leech Seed, Substitute, Bind, Bide, Protect, Perish Song, Yawn, Encore, Disable, Flash Fire, Flinch, Rollout/Defense Curl; soporta slots 1/2, jugador/enemigo y Spikes en la entrada. El límite real sigue siendo uno por volátil si el motor no lo tenía; no se inventan volátiles ausentes.
- **Spikes**: conectado a `checkDefeat`, `_showReplacementInSlot2`, Baton Pass, Roar/Whirlwind, slots enemigos y jugador, reemplazos de entrenador, `onPartyOk`; 1/3 capas daño `1/8`, `1/6`, `1/4`; Flying y Levitate inmunes. Se corrige Levitate (`type_immunity` + `type/status`, no un efecto `levitate` inexistente).
- **Contacto**: `isContact` explícito tiene prioridad; físico ya no se asume siempre contacto; excepciones físicas no-contacto. No se inventa metadata oficial para movimientos que no la tienen.
- **Forecast**: forma Castform `normal/sunny/rainy/snowy`, `_form`, `_formSuffix`, `_forecastForm`, refresh de sprites/iconos e HP.
- **Multitype**: todas las plates reales (`plain`, `fist`, `sky`, `toxic`, `earth`, `stone`, `insect`, `spooky`, `iron`, `flame`, `splash`, `meadow`, `zap`, `mind`, `icicle`, `draco`, `dread`, `pixie`), tipo + `_form`; sin plate Normal.
- **Light Metal**: `weightKg` real para los 493 Pokémon; `Light Metal` reduce peso a la mitad; alias `weight`, `weightKg`, `base.weight`, `base.weightKg`; se usa en **Low Kick** y **Grass Knot** (tramos 20/40/60/80/100/120). **Heavy Metal** ya tiene soporte en `getWeight`, pero no se añade una habilidad nueva si no existe en `abilities.json`. Otros movimientos por peso no están en `moves.json`.
- **Intercambio**: `PMZ.Evolution.trade(pokemon, heldItem?)`, detección de `trade`, `item`, `tradeItem`, objetos en equipado/mochila, consumo del objeto requerido si existe; plugin `PMZ_Menu tradePokemon`. `checkTrade` acepta `item` además de `tradeItem`. `checkStone` no acepta `tradeItem` por error.
- **MO completas**: todas las `hm:true` en `moves.json` tienen objeto MO. Se añaden **HM06 Rock Smash** y **HM09 Whirlpool**; todas las MO existentes se incluyen. Plugin único **`PMZ_Menu unlockAllMO`**: objetos MO, movimientos posibles, slots sustituidos si necesario, medallas. Plugin `PMZ_Menu useMO` para mapa. No se promete que un Pokémon conozca 9 MOs con un límite de 4 slots.
- **MO en mapa**: `PMZ.FieldMoves.use` + `PMZ.HM.useHM`, alias de objeto `hm*`, `cut`, `fly`, `surf`, `strength`, `flash`, `rocksmash`, `waterfall`, `dive`, `whirlpool`. Fly/Dive aceptan `mapId`, `x`, `y`, `mapName`; Fly usa Pokecenter registrado si no hay destino. Surf usa el sistema nativo. Cut/Strength/Rock Smash/Waterfall/Whirlpool activan eventos y flags `_pmzFieldMove*`, pero no se inventa un sistema de rocas/árboles/cascadas para mapas que no los contienen.
- **No cerrado como paridad perfecta:** Magic Coat sigue reflejando un subconjunto, no todos los casos de estado/relevo/objetivos; los volátiles no contemplados por PMZ no se inventan; Forecast/Multitype dependen de assets/formas disponibles; no se verifica RPG Maker MZ renderizado.

**Test de caos:**

- **`tests/chaos_battles.test.js`**: 600 batallas generadas con los datos reales de `PMZ/*.json` — las 493 especies, los 411 movimientos, todos los objetos usables y equipables, los 60 entrenadores y equipos de 1 a 6 Pokémon (incluye 6v6 individuales y dobles 3v3). También elige al azar clima y mecánicas (Mega/Primal), cambios de Pokémon y huida; usa bolas, curas, objetos de combate y cuerda huida. Verifica que todas terminan en victoria, derrota o huida, sin excepciones, sin PS inválidos y sin bucles. Además lanza bolas (capturas reales), acepta los prompts de evolución y mide la diversidad de especies, movimientos y objetos usados. En la última pasada de 5000: 1711 victorias / 2465 derrotas / 824 huidas, 586 capturas, 51 evoluciones, 493 especies, 411 movimientos, 983 climas y 3058 activaciones de mecánicas, sin soft-locks. También pasó con 2000 batallas y las semillas 7 y 99999.

**Tests:** `npm test` ejecuta **1531 tests** (incl. `tools/`); nuevas regresiones para Rollout, Baton Pass, Spikes, contacto, Light Metal, peso, Forecast, Multitype, intercambio, MO, Mold Breaker, relevos y caos; `npm run test:tools` aísla herramientas.

## v0.9.30 — Mantenimiento: empaquetado, portabilidad y limpieza

Versión de mantenimiento: no cambia mecánicas de juego, arregla el proyecto por dentro (scripts, rutas con mayúsculas, archivos duplicados y tests que medían código muerto).

**Empaquetado (`package.json`):**

- **`npm test` y `npm run validate` no existían** en `package.json` aunque README y CHANGELOG llevaban versiones anunciándolos. Añadidos: `test` → `node --test tests/`, `validate` → `node tools/validate.js`.

**Portabilidad (Linux/NW.js):**

- **El `typesFile` del combate EBDX apuntaba a `img/pictures/battle/types_ico`** (b minúscula) mientras la carpeta real es `img/pictures/Battle` (B mayúscula). En Windows funcionaba; en Linux los iconos de tipo no cargaban. Corregido el valor de `plugins.js` y el `@default`/reserva del plugin `PMZ_BattleEBDX (3).js`.
- **`PMZ_PauseMenu` buscaba recursos que no existen** (`scrollbar_bg`, `scrollbar_kn`, `panorama`, `partyBar`) y una carpeta de iconos con grafía falsa (`icons/`). El plugin degradaba sin romper, pero los parámetros mentían. Ahora los cuatro campos van vacíos (la propia documentación dice "vacío = generado") y la carpeta por defecto es `img/pictures/PauseMenu/Icons/`.

**Limpieza:**

- **Copias de plugins sin usar movidas a `legacy/plugins/`** (`PMZ_BagLayout.js` v2.1.0 y `(1)`, `PMZ_BattleEBDX.js` v1.0.0, `PMZ_BattleEBDX_Anim.js`, `1PMZ_BattleEBDX (1).js`). `js/plugins/` solo tiene ya lo que carga `plugins.js`.
- **Tests de las versiones antiguas a `legacy/tests/`** renombrados a `*.legacy.js` para que `node --test` no los recoja (medían arte y geometría que el juego ya no usa y daban cobertura en verde sobre código muerto). El nuevo `tests/plugins_prod.test.js` (11 tests) valida los plugins y recursos que **sí** se cargan, incluyendo la regla de existencia de rutas con su grafía.
- **Eliminados** 138 archivos `.fuse_hidden*`, los `*.bak` (`moves.json.bak`, `pokemon.json.bak`, archivados en `legacy/data/`) y las carpetas vacías (`Audio/bgs`, `Audio/me`, `Audio/se`, `img/sv_actors`, `img/sv_enemies`, `img/titles2`, `movies`, `PMZ/PMZ`, `tools/tests`).
- **El duplicado con mayúsculas `Audio/`** (8 temas de título sueltos) se movió a `audio/bgm/`, la carpeta que el motor usa de verdad, y se eliminó la carpeta duplicada.
- **Control de versiones:** primer commit del proyecto (`.gitignore` para `save/`, `node_modules/` y basura de SO). Antes no había ningún commit.

**Documentación:** habilidades corregidas a 128 (decía 129) y recuento de tests a 1450.

## v0.9.29 — Revisión a fondo: código, errores y tests

Revisión completa de los tres plugins de entrenador (`PMZ_Obedience.js`, `PMZ_TrainerLines.js`, `PMZ_TrainerSight.js`), del editor y de la suite. Los fallos estaban sobre todo en el plugin de vigías: **se pasaban los tests pero en el juego real no habría funcionado**.

**Fallos críticos de `PMZ_TrainerSight.js` (corregidos):**

- **El sistema de vigías estaba muerto en el juego real.** El código llamaba a `Game_Event.prototype.active()`, que **no existe** en este motor (solo `active` de ventanas y sprites): el tic abortaba siempre en cuanto había un vigía de alta y nunca se disparaba nada. Los tests lo enmascaraban porque el stub traía ese método inventado. Ahora `_isLive()` usa `active()` solo si el motor lo trae, y si no comprueba lo que sí existe: evento borrado (`_erased`) y página activa (`_pageIndex >= 0`).
- **Los vigías perseguían al evento equivocado.** Solo se guardaba `eventId`, así que al pasar de mapa (o con dos eventos numerados igual) seguían al personaje de otro mapa. Ahora `register`/`_begin` guardan el `mapId` y `tick` solo sigue al evento del mapa actual.
- **Un vigía pegado a una pared a su espalda no veía nada.** La línea de visión solo preguntaba `isPassable` de la casilla de salida, y en este motor eso es falso si la casilla de atrás es infranqueable. Ahora replica `Game_CharacterBase.isMapPassable`: salir de la casilla actual **y** entrar en la siguiente con la dirección contraria.
- **`startDoubleTrainer` no activaba el vigía:** el comando de doble combate lleva `trainer1`, no `trainer`. El `command357` ahora resuelve la clave igual que el motor.
- **`plugins.js` tenía las entradas de `PMZ_TrainerLines` y `PMZ_TrainerSight` duplicadas.** `PluginManager.setup` deduplica por nombre, así que el segundo registro no recargaba el script: son datos corruptos que se propagan al guardar. Reconstruido con sus 18 entradas y 0 duplicados. **Aviso:** al reconstruirlo, los parámetros de `PMZ_PauseMenu` se rehicieron desde sus valores por defecto (no quedaba copia de los originales); revísalo en el editor de RPG Maker por si tenías imágenes o colores personalizados.
- El nombre del plugin se normaliza con `Utils.extractFileName` (el motor permite `plugins/PMZ_Battle.js` con ruta).

**Editor (`PMZ_Editor.html`):**

- **`_obdNorm` no normalizaba nada:** `Number(null)` y `Number('')` valen 0 y pasaban por válidos, así que un `levelPerBadge` vacío o `null` se quedaba literal en `badges.json` (y el tope se quedaba sin escalar). Ahora todos los campos se convierten a número, se usan los valores por defecto si no son válidos y se aplica ya la misma gama que `tools/validate.js` (base ≥ 1, tope ≥ 1, subida por medalla ≥ 0, base ≤ tope).
- **`_obdUp` ya no puede guardar un JSON inválido:** limita cada campo y, si el tope máximo baja de la base, sube la base con él; además re-escribe los tres campos de la interfaz para que lo que se ve coincida con lo que se guarda.
- Documentación corregida en `PMZ_Obedience.js`: el interruptor de Opciones se guarda en **la configuración global del juego** (localStorage, igual que los volúmenes, se aplica a todas las partidas), no "con la partida"; typo "conmutor" → "conmutador". Typos en `PMZ_TrainerSight.js` y `PMZ_TrainerLines.js` ("Los entrenadores", "Ensuring", `"line": "¡Hey, tu!"`, "cuantas casillas").

**Validador (`tools/validate.js`):**

- Valida ya el bloque `sight` (`enabled`/`lock` booleanos, `steps`/`stop` números ≥ 1, `line` texto) y el bloque `obedience` (tipos, `levelBase ≤ levelMax`, `levelPerBadge ≥ 0`).
- **Cruce con `data/Map*.json`:** avisa si un entrenador con `sight.enabled` no aparece en ningún evento `startTrainer`/`startDoubleTrainer` de los mapas (el bloque no se usaría).
- **Nuevo bloque 8c: MO de medalla.** Comprueba que cada `hm` de `badges.json` existe en `moves.json` con `"hm": true`, que cada objeto de tipo `hm` apunta a un movimiento real, y avisa si una MO no la otorga ninguna medalla (no se podría usar) ni aparece en ningún learnset (nadie podría aprenderla).

**Datos (`PMZ/*.json`) — las MO de medalla estaban rotas:**

- `badges.json` apuntaba a claves que no existen en `moves.json`: `rock_smash` (medallas Volcán y Piedra) → **`rocksmash`**, `whirpool` (Ascenso) → **`whirlpool`**. Con esas claves, `PMZ.Badges.canUseHM()` y `PMZ.HM.canUse()` devolvían `false` y esas MO no servían nunca en el campo.
- `rocksmash` y `whirlpool` existían pero **sin `"hm": true`**, así que tampoco contaban como MO.
- La medalla Lluvia (Juan) referenciaba **`dive`, que no existía** en `moves.json`: añadido (id 410, agua, físico, 60 de poder, efecto `charge` como Dig/Fly, `hm: true`) junto con el objeto **`hmdive` "HM08 Dive"** (los otros 8 HMs ya tenían su objeto o se aprenden subiendo de nivel).
- Copiados a `img/Battlebacks/` los tres PNG del original (`battlebgField`, `enemybaseFieldGrass`, `playerbaseFieldGrass`) desde `External/Combate Estilo EBDX (ESSENTIALS BES)/Graphics/Battlebacks/`: el test "similitud: el fondo del original tambien" pedía esos recursos y no estaban en el proyecto.

**Tests (1579, todos en verde):**

- **Nuevo `tests/editor.test.js` (12 tests):** carga el `<script>` de `PMZ_Editor.html` en un DOM mínimo y comprueba que lo que pinta y guarda el editor es lo que leen el plugin, el validador y los datos reales (bloque Vigía, frases, `_obdNorm`/`_obdCap`/`_obdPrev`/`_obdUp`, y que "solo abrir la pestaña" no ensucia `badges.json`).
- **`tests/trainersight.test.js` ampliado a 36 tests:** motor sin `active()`, evento sin página activa (no dispara y no se purga del alta), evento borrado, cambio de mapa con números de evento repetidos, plugin invocado con ruta, `startDoubleTrainer` con `trainer1` y detección en un solo sentido. El stub del mapa ahora tiene la forma real del motor (`isPassable` de salida/entrada, `Game_Event` con `_pageIndex` y sin `active()` fantasma).
- `tests/obedience.test.js`: el test del guardado pasa a llamarse "makeData incluye el interruptor en la configuracion" (antes decía "con la partida", que era falso).
- **El test de similitud de battlebacks dejó de fallar** (era el único en rojo y era preexistente): el fallo era que faltaban los PNG, no el código.
- `npm test` ejecuta la suite completa y `npm run validate` el validador (antes no había script y el README ya los mencionaba).

**Deuda conocida (revisado y dejado a propósito, no es de esta versión):**

- **Los tests de mochila y EBDX prueban las versiones antiguas** (`PMZ_BagLayout.js` v2.1.0 y `PMZ_BattleEBDX.js` v1.0.0) mientras el juego carga `PMZ_BagLayout (2)` v2.3.0 y `PMZ_BattleEBDX (3)` v1.1.0, que usan otra carpeta de arte (`img/pictures/Battel_UI2/`) y otra geometría. Portarlos exige volver a medir todas las constantes contra ese arte. **Mientras tanto, esas dos suites no cubren lo que se ejecuta.** → **Resuelto en v0.9.30**: archivados en `legacy/tests/` y sustituidos por `tests/plugins_prod.test.js`.
- **Copias de plugins sin usar** en `js/plugins/` (`PMZ_BagLayout.js` y `(1)`, `PMZ_BattleEBDX.js`, `PMZ_BattleEBDX_Anim.js`, `1PMZ_BattleEBDX (1).js`): se dejan donde están (decisión del usuario); solo cargados los `(2)`/`(3)`. → **Resuelto en v0.9.30**: movidas a `legacy/plugins/`.
- **Sin control de versiones:** el proyecto no tiene ningún commit de git, así que no se puede deshacer nada (por eso `plugins.js` hubo que reconstruirlo a mano). → **Resuelto en v0.9.30**: commit de baseline + `.gitignore`.
- `img/pictures/` e `img/Pictures/` coexisten con distinta mayúscula: en Windows funciona, en Linux (NW.js) puede romper rutas. → **v0.9.30**: ya no lo referencia ningún plugin cargado (solo el test archivado en `legacy/`); se conserva `img/Pictures/` por ese test.

## v0.9.28 — Vigias de entrenador: te ve, se acerca, habla y combate

- **Nuevo plugin reversible `PMZ_TrainerSight.js`** — el entrenador te detecta al entrar en su línea de visión, camina hacia ti, se para, dice su frase y ahí empieza el combate. Como en los juegos oficiales.
- **No toca ningún archivo base.** Intercepta `Game_Interpreter.command357` (el punto por el que pasa todo comando de plugin de un evento y el único que sabe **qué evento** lo ejecutó — `PluginManager.callCommand` de esta versión es antiguo y no lo pasa), engancha un tic en `Scene_Map.update` y bloquea la entrada del jugador con un flag en `Game_Player.moveByInput`. Quitar el plugin devuelve el arranque inmediato del combate.
- **Cómo se usa, y es importante**: el evento del mapa lleva el comando que ya existía, `PMZ_Battle / startTrainer trainer=x`, pero con **disparador "Proceso Paralelo"** y **solo ese comando** dentro. Si el entrenador tiene el bloque `sight` activado, el plugin da de alta el evento como vigía en vez de tirar la batalla; cada frame comprueba la zona, y cuando el jugador entra se dispara la secuencia. Sin el bloque `sight`, el comando sigue yendo al motor tal cual — los 3 eventos que ya usaban `startTrainer` (Map002 ×2 y Map003 ×1) no cambian de comportamiento.
- **Detección**: solo en la dirección hacia la que está mirando (cambiándole la dirección con "Cambiar dirección" se le cambia el campo de visión), hasta `steps` casillas en línea recta (**no es un cono**: una fila o una columna, como en los juegos oficiales), y **sin paredes de por medio** — si hay un tile infranqueable entre los dos, no te ve.
- **Secuencia**: bloquea al jugador → el entrenador camina hacia ti parándose a `stop` casillas → se vuelve hacia ti → dice la frase de `line` → arranca el combate.
- **Se puede huir con normalidad**: no se toca nada de las reglas del combate. El vigía queda "gastado" hasta que el jugador **sale** de su zona, para que no te salte el combate una y otra vez si huyes.
- **Bloque `sight` en `PMZ/trainers.json`**, por entrenador, editable en el PMZ Editor (pestaña Entrenadores, bloque "Vigía"):

  ```json
  "sight": { "enabled": true, "steps": 6, "stop": 1, "lock": true, "line": "¡Eh, tú!" }
  ```

  `enabled` por defecto `false` en todos los 60: instalar el plugin **no cambia nada** hasta que marques la casilla en algún entrenador.
- **Frase propia para el acecho**: la de `line` es independiente de `dialogue.intro`. Si se deja vacía, el entrenador se acerca y combate callado, y al empezar el combate sale la frase de inicio de siempre (así no se repite dos veces). El editor lo explica en el propio campo.
- **Robustez en la secuencia**: si el camino está tapado, reintenta 14 pasos y, si no puede, habla y combate desde donde esté en vez de quedarse colgado. Y el evento **se vuelve a buscar en cada frame** en vez de fiarse de la referencia guardada: si el evento se borra, cambia de página o se cambia de mapa a mitad del acercamiento, la secuencia se aborta limpia y el jugador queda desbloqueado. Un error en el tic se captura y se limpia el estado, para no dejar el mapa congelado.
- **Editor**: bloque "Vigía" en el modal de cada entrenador (casilla, alcance, distancia de parada, bloqueo del jugador y frase), columna "Vigía" en la tabla con el alcance de un vistazo, y el bloque solo se escribe en el JSON si la casilla está marcada (no se ensucia el archivo de los que no lo usan).
- **Tests**: 29 nuevos en `tests/trainersight.test.js` — el interception y que **sin `sight` no cambia nada**, que un proceso paralelo que re-ejecuta no duplica la vigía, los otros comandos de `PMZ_Battle` no se tocan, el sistema apagado, `cfg()` con valores raros, la detección en las 4 direcciones, a la espalda, fuera de línea, el alcance exacto, las paredes de por medio (y que la casilla pegada al jugador no bloquee), que gasta el turno y no repite hasta que sales, que se para a `stop` y mira al jugador, el orden frase→combate, que conserva `winSwitch` y demás parámetros del comando, el bloqueo del jugador, el camino tapado, el evento que desaparece a mitad y que leer todo **no modifica `trainers.json`**.
- **Bug encontrado de paso** (por los tests): el plugin usaba `char.x` en vez de `char.x()`. En RPG Maker `x()` e `y()` son **métodos**, así que las distancias salían `NaN` y el entrenador se iba en diagonal hasta salirse del mapa. Corregido en los seis sitios.
- **Suite**: 1559 tests (29 de `trainersight`). `tools/validate.js`: 0 errores.

## v0.9.27 — Frases de entrenador (inicio, victoria, derrota) y un fallo real

- **Nuevo plugin reversible `PMZ_TrainerLines.js`** — usa las tres frases que los entrenadores ya tenían en los datos y que el motor solo leía una.
- **El dato ya estaba, a medias.** Los 60 entrenadores de `trainers.json` tienen `dialogue: { intro, win, lose }`. El motor solo leía `intro`; **`win` y `lose` no los leía nadie**: "Victoria!" y "Has sido derrotado..." están escritas a pelo en `PMZ_Battle.js`. Es decir, 120 frases escritas y guardadas que no se veían nunca.
- **Fallo real: la lectura de `intro` no tenía guarda.** `PMZ_Battle.js` hacía `tData ? tData.dialogue.intro : 'Entrenador quiere luchar!'`. Si el entrenador no tiene `dialogue`, el `?.` no protege nada porque lo que falta es el objeto intermedio, y el combate revienta al empezar:
  ```
  TypeError: Cannot read properties of undefined (reading 'intro')
  ```
  Y el botón **"+ Nuevo" del PMZ Editor creaba exactamente un entrenador sin `dialogue`** (`{name, class, pokemon, money, badge}`): cualquier entrenador nuevo hecho desde el editor locking la batalla al usarlo. `tools/validate.js` solo lo avisaba por consola (`TRAINER X sin dialogue`), sin impedirlo.
- **Qué hace el plugin**: envuelve `startBattle`, `updateVictory` y `updateDefeat` de `Scene_PMZ_Battle`, y nada más. Garantiza `dialogue` antes de que corra el original (para que no reviente), sustituye "Victoria!" por `dialogue.win` y "Has sido derrotado..." por `dialogue.lose`, y si falta alguna frase deja el texto del motor. Los mensajes de recompensa ("Ganaste $X!", "Recibiste la Medalla Y!") **no se tocan**: solo se sustituye el texto del paso que el motor ya dedicaba a "Victoria!". Ninguna máquina de estados cambia, así que quitar el plugin devuelve el comportamiento original.
- **Parámetros**: `defaultIntro` (el texto que se usa cuando falta la frase de inicio, por defecto el mismo que ponía el motor) y `onlyTrainer` (que las frases de victoria/derrota no se apliquen en combates salvajes).
- **Editor, pestaña "Entrenadores"**: el modal ahora tiene las tres frases (**Inicio del combate**, **Tras ganar**, **Tras perder**) con un aviso de que las usa `PMZ_TrainerLines.js`, más el campo **Sprite** que faltaba. Y **"+ Nuevo" crea un entrenador completo**: `id` calculado, `sprite`, `money` y `dialogue` con las tres frases ya presentes. Se avisa en el modal si un entrenador se queda sin Pokémon (entra en combate y pierde al instante).
- **Columna "Frases" en la tabla**: `3/3` en verde, `2/3` en gris o `0/3` en rojo, para ver de un vistazo cuáles están sin escribir.
- **Tests**: 18 nuevos en `tests/trainerlines.test.js`. Incluye el que **documenta el motivo del plugin**: comprueba que `PMZ_Battle.js` lee `dialogue.intro` y que **no** lee `dialogue.win` ni `dialogue.lose` (si algún día empieza a leerlos, ese test avisa de que el plugin sobra y hay que quitarlo para no escribir el texto dos veces). También el caso del crash: un entrenador sin `dialogue` no debe lanzar, el texto por defecto es configurable, las máquinas de estados de victoria y derrota avanzan igual, quitar el plugin deja "Victoria!" y "Has sido derrotado...", y leer las frases **no modifica `trainers.json` en memoria**.
- **Suite**: 1530 tests (18 de `trainerlines`). `tools/validate.js`: 0 errores.

## v0.9.26 — Obediencia configurable + pestaña "Medallas" en el editor

- **Nuevo plugin reversible `PMZ_Obedience.js`** — la obediencia de niveles deja de ser fija. El motor ya traía el sistema completo (`PMZ.Badges.obeyCheck()` en `PMZ_Core.js`, llamado desde `PMZ_Battle.js` al elegir movimiento, con un 50% de que se rebele), pero **sin interruptor y sin límites propios**: el tope salía del *número* de medallas (`PMZ_Core.js` → `levelCap`), que ordenaba los `levelCap` de `badges.json` y cogía el que tocaba por posición.
- **Bug real que esto arregla**: como `badges.json` mezcla Kanto + Johto + Hoenn (24 medallas) y sus `levelCap` van de 12 a 100, con **0 medallas el tope caía en 12**. Es decir, en una partida nueva, un salvaje de nivel 20 tenía un 50% de desobedecer en la primera batalla. La progresión real de Kanto da 12 → 15 → 18 → 20 → 20 → 20 → 20 → 25… pero el tope lo daba el *número* de medallas, no la medalla concreta.
- **Nuevo bloque `obedience` en `PMZ/badges.json`**, junto a la lista de medallas (que el motor ya leía, así que no hizo falta tocar la lista de archivos del Core):
  ```json
  "obedience": { "enabled": true, "levelBase": 20, "levelPerBadge": 5, "levelMax": 100 }
  ```
  `tope = levelBase + levelPerBadge * medallas`, acotado a `levelMax`. Con los valores por defecto: 0 medallas → tope 20, 1 → 25, 2 → 30, y a partir de 16 → tope 100 (ya no hay rebelión porque topa con `levelMax`). `levelPerBadge: 0` da un tope fijo sin escalado.
- **Conmutador en Opciones → General**: "Obediencia de niveles" ON/OFF, guardado con la partida (mismo patrón que `PMZ_DexOnCatch`). El valor con el que arranca se toma de `enabled` del JSON; una vez guardado, el interruptor del juego manda sobre el JSON. Se puede ocultar con el parámetro `option`.
- **No toca `PMZ_Core.js` ni `PMZ_Battle.js`**: el plugin solo redefine `PMZ.Badges.obeyCheck` (guardando el original en `PMZ.Badges._obeyCheckEngine`) y añade un comando a `Window_Options`. El 50% de rebelión y el mensaje "no te obedece!" siguen siendo los del motor. Si quitas el plugin, la obediencia vuelve exactamente a la que era.
- **Nuevo bloque en `PMZ/badges.json`** (retrocompatible: `PMZ.Badges.list()` sigue leyendo `data.badges`, y el bloque `obedience` es un hermano nuevo).
- **Pestaña "Medallas" en `PMZ_Editor.html`** — el editor ya cargaba `badges.json` pero **no tenía forma de editarlo**: las 24 medallas eran inmutables desde la interfaz. Ahora:
  - **Panel de obediencia**: activar/desactivar, tope base, cuánto sube por medalla y tope máximo, con una **vista previa en vivo** de los topes (`0 → Lv20`, `1 → Lv25`… `todas (24) → Lv100`) que se recalcula al cambiar cualquier campo. Botón "Valores por defecto" para volver a los del motor.
  - **Tabla de las 24 medallas** con clave, nombre, líder, ciudad, tipo (desplegable de los 18 tipos), tope, MO (desplegable construido con los `hm: true` de `moves.json` **más** los que ya usaba el archivo, para no perder ninguno) y recompensa. Buscador, alta y borrado de medallas.
  - La clave avisa antes de cambiarse: los entrenadores (`trainers.json` → `badge`) y las medallas ya conseguidas en la partida guardan la clave, así que renombrarla las descuadra.
- **Tests**: 22 nuevos en `tests/obedience.test.js` — el bloque del JSON, la fórmula del tope (`levelBase + levelPerBadge × medallas`), `levelPerBadge: 0`, el acotado por `levelMax`, valores absurdos, obediencia sin el bloque (defaults), `enabled: false`, el interruptor de Opciones (presente, orden, `applyData`/`makeData`, el interruptor guardado mandando sobre el JSON, apagado en runtime) y un test que **deja por escrito el bug**: el `obeyCheck` original del motor da `false` para un nivel 20 con 0 medallas mientras el del plugin da `true`.
- **Suite**: 1512 tests (22 de `obedience`). `tools/validate.js`: 0 errores.

## v0.9.25 — Combate horizontal estilo EBDX (fase 1) + mochila + arreglos de UI

- **Nuevo plugin `PMZ_BattleEBDX.js` (fase 1)** — combate horizontal estilo EBDX/Essentials sobre el motor de PMZ. **Es reversible**: si no esta cargado, o con el parametro `enabled` en No, el combate queda exactamente igual que antes (con sus ventanas de PS nativas).
  - **Fondo horizontal**: `battlebgField` + las plataformas del enemigo y del jugador (`enemybaseFieldGrass` / `playerbaseFieldGrass`) desde `img/Battlebacks/`.
  - **Cajas de datos EBDX** (`battleFoeBoxS/D`, `battlePlayerBoxS/D`) con nombre, nivel, simbolo de genero, icono de estado o los dos iconos de tipo, barra de PS animada que cambia de color por zona (verde >1/2, amarillo >1/4, rojo), barra de EXP e icono de ball. Las ventanas de PS nativas se ocultan (parametro `hideNativeHp`).
  - Las medidas **no son estimadas**: se midieron decodificando los PNG del arte. La ranura de la barra de PS esta en `y=40` (2 px de sombra + 4 px de color, igual que el `fill_rect` del Ruby), con `x=116` en la caja del enemigo y `x=134` en la del jugador; la de EXP en `y=76`, `x=38`, 195 px de ancho. `types_ico.png` son 19 celdas de 24x28 en el orden Normal, Lucha, Volador, Veneno, Tierra, Roca, Bicho, Fantasma, Acero, ???, Fuego, Agua, Planta, Electrico, Psiquico, Hielo, Dragon, Siniestro, Hada; `battleStatuses.png` son 6 filas de 44x16.
  - 35 tests nuevos (`battle_ebdx`) que **decodifican los PNG y comprueban que las barras caen dentro de la ranura real del arte**, que los atlas encajan, los colores por zona, la animacion, el montaje y que un fallo al sincronizar no rompe la batalla.
  - **Bug real encontrado al testear**: el primer `update()` de la caja se comia un cambio de vida sin repintar (el valor mostrado se inicializaba en `null` y se fijaba al nuevo objetivo, dejando la barra congelada en el valor viejo). Ahora se inicializa en `setBattler()`.
  - Queda pendiente (fases 2 y 3): menus de comandos y de movimientos con los atlas `battleCommand`/`battleFight`, animacion de ball, `battleShadow`, `battleLineup` y la caja de mensaje.

- **`PMZ_BagLayout.js` v2.1.0 (mochila estilo Essentials)** — ajustes de maquetación, fuente y selector:
  - **La lista ya no se dibuja encima de la barra de título**: venía con `listY: 8` mientras el panel blanco del arte empieza en 61, así que la primera fila caía fuera. Ahora `listY: 61`, `rowH: 30` (7 filas = 210 px, caben justas) y `listX: 192` alineado al borde interior del panel.
  - **Icono de fila y selector encajados**: el icono iba centrado a `+12` con 24 px y el texto en `+26` (se rozaban); ahora hay parámetros propios `iconX` (15) e `iconSize` (26), y el texto arranca en `listX + iconX + iconSize + 6`. El resaltado `bagSel` ya no se sale de la esquina: su margen es `cursorPad` (2 px) en vez de los 4 fijos de antes, y su ancho se deriva de ese margen.
  - **La fuente es la del resto del juego**: el plugin multiplicaba el tamaño por `H/384`, y a 816x624 salían 32 px de lista (el juego usa 26 px fijos de `$dataSystem.advanced.fontSize`). Nuevo parámetro `fontScale`: `fijo` (por defecto, px de pantalla como el resto) o `diseno` (el comportamiento anterior). Además la familia ahora sale de `$gameSystem.mainFontFace()` y, si eso falla, de la misma cadena que usan las ventanas (`rmmz-mainfont, <fallbackFonts>`) en vez de caer en un `sans-serif` suelto.
  - **La barra de scroll sigue a las filas**: su recorrido se deriva de `listY`/`rowH` en lugar de valores sueltos que ya no correspondían.
  - 16 tests nuevos (`baglayout`) que montan la escena con stubs y miden de verdad: la lista dentro del panel, el hueco icono/texto, el margen del selector, el tamaño y la familia de la fuente, y el recorrido de la barra. Detectan los tres fallos anteriores si se deshacen.
- (histórico) **Nuevo plugin `PMZ_BagLayout.js`**: reordena la mochila. Las divisiones (Todos, Bolas, Medicina, Bayas, Equipar, Campo, TMs, Evol, Otros) pasan de ser una fila horizontal a una **columna vertical a la izquierda** que nunca se oculta (siempre se ve en que seccion estas), y la **lista de objetos va a la derecha ocupando todo el alto** desde el titulo `MOCHILA` hasta abajo. Ademas los objetos se **agrupan por seccion** (en el orden de las divisiones) y por nombre dentro de cada seccion. Cancelar en la lista devuelve el control a la columna; cancelar en la columna sale. Todo configurable por parametros (`columnWidth`, `columnPosition`, `rowHeight`, `groupBySection`, `showSectionTitle`).
- **Causa del desorden original de la mochila**: `Window_PMZ_BagFilter.initialize(x, y)` se apoyaba en el parche de compatibilidad MV de `PMZ_Core`, que al no recibir alto construye la ventana con `Graphics.boxHeight`, asi que la ventana de filtros ocupaba la **pantalla entera** y se comia la lista de objetos. `PMZ_BagLayout` la reconstruye en estilo MZ (`Rectangle`) con el alto que toca.
- **Removido el plugin visual `PMZ_BagUI.js`**: aunque el código y la entrada en `plugins.js` eran correctos, el gestor de complementos del editor (RPGMZ 1.1.1) no lo listaba — el editor solo muestra lo que se añade por su propio diálogo (doble clic en un hueco vacío → desplegable "Nombre"), e ignora/sobrescribe las entradas que se editan a mano en `js/plugins.js`. Se elimina por completo: entrada en `plugins.js`, archivo y `tests/bagui.test.js`. La mochila vuelve a su aspecto original por defecto. Las imágenes de `img/pictures/Bag/` se conservan en el proyecto por si se quieren usar a futuro.
- **Fix congelamiento del menú de equipo**: al pulsar un botón, `processOk` desactiva la ventana de comandos *antes* de llamar al handler, así que varios rechazos (`playBuzzer(); return;`) dejaban el menú **sin ninguna ventana activa**: juego congelado, sin error en consola y sin salida. Afectaba a *Equipar* (sin objetos equipables) y *Resumen* (huevo). Ahora `_bounce()` y `_ensureAnyWindowActive()` devuelven siempre el control.
- **Fix ventana Sí/No congelada** (batalla): la escena actualizaba a mano una lista de ventanas y las de Sí/No no estaban, así que no procesaban entrada. Afectaba también al prompt de captura. Además se recoloca la ventana alineada con la caja de mensaje (antes la tapaba) y se agranda para que el texto no salga recortado.
- **Pokedex**: la ficha ya no se desplaza con la imagen clavada arriba; el "lugar de encuentro" registra el mapa real donde se vio/capturó cada especie.
- **Tests**: suite en **1392** (35 de `battle_ebdx`, 16 de `baglayout`, que montan el plugin con stubs de `Window_Command`/`Window_Selectable`/`Scene_PMZ_Bag` y comprueban geometria, nombres de seccion, orden de agrupacion y que la columna no se oculte), `tools/validate.js` con 0 errores. `validate.js` contrasta además los datos contra el motor y avisa de habilidades y movimientos con efectos no implementados (antes fallaban en silencio).

## v0.9.23 — Generación 4 completa (Sinnoh)

- **107 especies nuevas** (Turtwig → Arceus; ids 387-493) en `PMZ/pokemon.json` (ahora 493 especies): stats base, tipos, habilidades, movimientos por nivel, grupos huevo, ratio, tasa de captura, curva de experiencia, EVs y descripciones.
- **93 movimientos nuevos**: aquajet, avalanche, bulletpunch, crosspoison, drainpunch, firefang/icefang, forcepalm, flareblitz, gunkshot, headsmash, powerwhip, psychocut, rockclimb, seedbomb, shadowclaw, shadowforce, shadowsneak, suckerpunch, thunderfang, woodhammer, xscissor, zenheadbutt, uturn, gyroball, magnetbomb, bravebird, darkpulse, discharge, dracometeor, dragonpulse, earthpower, energyball, flashcannon, grassknot, spacialrend, aurasphere, bugbuzz, chargebeam, magmastorm, lavalplume, focusblast, leafstorm, seedflare, psychoboost, judgment, roaroftime, mirrorshot, vacuumwave, rockpolish, stealthrock, trickroom, tailwind, magnetrise, aquaring, defog, etc.
- **15 habilidades nuevas**: aftermath, baddreams, flowergift, heatproof, honeygather, klutz, motordrive, multitype, poisonheal, slowstart, snowwarning, solidrock, stormdrain, unburden, unaware.
- **7 objetos nuevos**: icestone, protector, electirizer, magmarizer, reapercloth, razorclaw, razorfang.
- **Evoluciones de Gen 4 a especies existentes** vía `patch_existing.js`: Eevee→Leafeon (leafstone) y →Glaceon (icestone), Magneton→Magnezone y Nosepass→Probopass (nivel 30), Kirlia→Gallade (dawnstone), Roselia→Roserade, Snorunt→Froslass, Togetic→Togekiss, Dusclops→Dusknoir, Porygon2→Porygon-Z, Aipom→Ambipom, Lickitung→Lickilicky, Rhydon→Rhyperior, Tangela→Tangrowth, Electabuzz→Electivire, Magmar→Magmortar, Swinub→Mamoswine, Sneasel→Weavile, Murkrow→Honchkrow, Misdreavus→Mismagius, Gligar→Gliscor, Yanma→Yanmega.
- **8 zonas de encuentro Sinnoh** en `encounters.json` (36 zonas en total): pasto temprano/medio/tardío, pasto nevado, cueva, cueva con agua, surf y pesca, con etiquetas legibles en la Pokédex (`zoneLabel`).
- **Generador `tools/gen4/`**: `merge.js` (DSL con validación cruzada de movimientos/habilidades/especies/evoluciones/encounters e ids; reescribe los JSON con indent 2 y pokemon ordenado por id), `moves_new.js`, `abilities_new.js`, `items_new.js`, `patch_existing.js`, `pokemon_1..4.js`, `encounters_sinnoh.js` y `types_map.js`.
- **Tests**: suite ampliada a **1234** (era 1091). `tools/validate.js`: 0 errores. Los fixes de la ficha llevan 15 tests reales (`dexpage_render`) que cargan `PMZ_Menu.js` con stubs de ventana/bitmap que registran cada `blt`/`fillRect`, más 8 de guarda de fuente (`dexpage_scroll`).
- **Fix ficha de la Pokédex (scroll)**: el sprite del Pokémon y las insignias de tipo se dibujaban con coordenadas crudas sobre `window.contents`, sin descontar el desplazamiento, así que al bajar por la ficha se quedaban **clavados arriba tapando los datos**. Ahora pasan por `_drawIcon()` / `_drawTypeBadge()`, que aplican el mismo `- this._scroll` y el mismo descarte fuera de ventana que el texto.
- **Fix insignias de tipo**: `PMZ.Utils.drawTypeBadge()` pintaba un rectángulo de color plano si la imagen del tipo no había cargado y **nunca se repintaba** (se quedaba así para siempre). Ahora acepta un `onReady` y avisa cuando la imagen queda lista.
- **Lugar de encuentro real**: la Pokédex registra el **nombre interno del mapa** (`MapInfos.json`) donde se vio o capturó cada especie y lo muestra como "Visto en: Pueblo Gruta" en la sección *Dónde aparece*. Es dato real de la partida (no una etiqueta de zona), y las zonas estáticas (Pasto, Cueva, Pesca) se siguen mostrando igual. Se guarda en el save.

## v0.9.22 — Pokédex: nueva entrada al capturar

- **Al capturar una especie NUEVA** (que aún no tenías capturada) la Pokédex se abre automáticamente en la ficha de ese Pokémon: panel con sprite, tipos, stats, habilidades, evolución, datos, descripción y "Dónde aparece", con footer de "NUEVA ENTRADA EN LA POKEDEX". Pulsa ESC y la batalla termina con normalidad ("Victoria!"). Las re-capturas de especies ya registradas NO abren la ventana.
- **Configurable en Opciones**: nuevo conmutador "Pokédex: Info al capturar (nuevo)" (ON por defecto; OFF y capturas como antes). Se guarda en el save.
- Implementado como plugin **reversible** `PMZ_DexOnCatch.js` (parches con guards, no toca archivos base). +12 tests (1091 en total).

## v0.9.21 — Pokédex con página completa (estilo juegos)

### Página de detalles completa (`Scene_PMZ_Pokedex` rediseñado)
- **Lista mejorada**: 1 columna compacta (icono, marcador ★ capturado / ● visto / ○ no visto, número y nombre), filas de 32px y salto con RE PÁG (10 especies). Corregido el `colSpacing` real de MZ (el `spacing()` de MV es código muerto) que dejaba las celdas a 2 columnas demasiado estrechas.
- **Vista completa al pulsar OK** (y navegación ◀ ▶ entre especies consecutivas desde la ficha):
  - Panel con **gran icono** (120px) sobre fondo, número de Pokédex bajo el sprite.
  - Nombre grande + estado Capturado/Visto + **badges de tipo**.
  - **Stats base** con barras proporcionales (PS /255, resto /180) coloreadas por rango (verde/ámbar/rojo).
  - **Habilidades** (nombres legibles desde `abilities.json`).
  - **Cadena evolutiva**: "Evoluciona a: Ivysaur — Nivel 16" y pre-evolución ("Viene de: Bulbasaur"), con método legible (nivel/piedra/intercambio/felicidad/objeto/movimiento).
  - **Datos**: grupo huevo (traducido: Monstruo, Campo...), crecimiento, género (♂ %, solo macho/hembra, sin género), tasa de captura y EVs que otorga al derrotarlo.
  - **Descripción** de `pokemon.json` con ajuste de línea (word-wrap). Las especies sin descripción propia muestran siempre una **genérica** generada (nombre + tipos), así toda la Pokédex tiene texto.
  - **Distribución**: "Dónde aparece" con las zonas de `encounters.json` (ej: `· Ruta 2 — Pasto | Lv 2-4`) deduplicadas; si no aparece en estado salvaje muestra el aviso.
- **Tipografía sin solapes**: cada texto usa un tamaño de fuente explícito (15/16/17/18/26px según el rol) y filas con alto acorde (≥1.25× la fuente); el cuerpo ya no se dibuja con la fuente por defecto de 28px que pisaba las líneas.
- **Más fluidez al entrar**: al abrir la Pokédex y al cambiar de especie se **precargan en segundo plano** los iconos cercanos (visible ±8), y el panel del sprite muestra un placeholder `···` mientras llega su icono (imágenes asíncronas), eliminando la sensación de "se queda congelado".
- **La lista ya no aparece vacía al abrir**: MZ solo pinta los ítems de un `Window_Selectable` cuando el scroll cambia de bloque (`paint()`), así que la lista se veía en blanco hasta scrollear hasta el final y volver. Ahora la lista se pinta explícitamente al crearse (`refresh()` + `select(0)`) y también al resolverse la carga pendiente de datos.
- **Icono e imagen nunca se quedan fijos**: `PMZ.Icons.drawIcon` ahora respeta `onReady`. El icono grande de la ficha se repinta solo entero cuando su imagen termina de cargar (solo si sigue en la misma especie), y cada fila de la lista se redibuja individualmente (`redrawItem`) en vez de acumular iconos asíncronos de otra especie o dejar el placeholder/cargar fijo. Con esto, el icono antiguo de otra especie no puede quedar pegado tras navegar ◀ ▶.
- **Scroll** de la ficha (▲▼) cuando el contenido supera el alto; **ESC** vuelve a la lista; barra de **footer** con ayudas de control según el modo.
- Especies sin ver muestran "???" / "Aun no has visto este Pokemon."

### Helpers de presentación añadidos a `PMZ.Pokedex` (testeables, sin UI)
`zoneLabel`, `genderLabel`, `eggLabel`, `expLabel`, `evYieldText`, `evoSummary` y `areaLines` (distribución formateada y sin duplicados). El Scene solo dibuja; la lógica de etiquetas/áreas queda en el módulo de datos.

### Tests
- Suite ampliada a **1078 tests** (era 1071): +7 en `tests/pokedex.test.js` cubriendo `zoneLabel`, `evoSummary`, `genderLabel`, `eggLabel/expLabel`, `evYieldText`, `areaLines` (formato + dedup + legendarios sin zona) y la cobertura de `registerAllSeen`.

## v0.9.20 — Confirmación de evolución (Sí/No) + fixes runtime

### Nueva feature: preguntar antes de evolucionar
- Cuando un Pokémon sube de nivel o gana EVs en batalla y está por evolucionar, **ya no evoluciona automáticamente**: la escena de victoria muestra *"X va a evolucionar en Y. ¿Evolucionar?"* con Sí/No (reusando `Window_PMZ_YesNo`).
- **Sí** → evoluciona, se registra la especie en la Pokédex y muestra *"¡X evolucionó en Y!"*.
- **No / B** → el Pokémon conserva su especie (*"X no evolucionó."*).
- Si varios Pokémon evolucionan en la misma batalla, el prompt se muestra en cadena, uno por uno.
- Implementación:
  - `PMZ.Evolution` gana cola pendiente (`requestEvolution` / `takePendingEvolutions`) en `PMZ_PokeUtiliti.js`.
  - `gainExp` / `gainEVs` (`PMZ_GamePokemon.js`) ya no llaman `evolve` directo: encolan la evolución.
  - `PMZ.BattleCore.distributeVictoryExp` expone `out.pendingEvolutions` y ya no anuncia "Evoluciono!" en el mensaje de EXP.
  - `PMZ_Battle.js`: nueva fase de victoria `1.8` (prompt Si/No) → `1.9` (encadena con el aprendizaje de movimientos o la victoria).
- **Piedras de evolución y Rare Candy siguen evolucionando al instante** (uso deliberado del ítem desde el menú).

### Bugfixes runtime (navegador / copia publicada)
- **`PMZ.Encounter` undefined al caminar** (crash en `addStep`): guard condicional en el hook de pasos (`PMZ_Core.js`).
- **Menú de título congelado — `TypeError: can't access property "clamp"`**: `Game_System.windowOpacity()` devolvía `undefined` porque `System.json` no traía `advanced.windowOpacity`. Fix: campo añadido a `data/System.json` + guard en `Game_System.prototype.windowOpacity` que devuelve 255 si el valor no es numérico.
- **Fondo del título negro**: `Scene_Base.scaleSprite` dividía por `bitmap.width` antes de que la imagen cargara (816/0 = Infinity → sprite invisible). Ahora `Scene_Title.createBackground` espera `addLoadListener` para ajustar y el scale volador preserva 1 si la imagen aún no tiene dimensiones.
- **Auto-reparación si `PMZ_PokeUtiliti.js` no carga** (`PMZ.Pokedex`/`PMZ.Encounter` undefined → crash del menú): `PMZ.Engine` instala stubs seguros (pokedex vacía, encounter inerte) y reintenta cargar el script en `Scene_Boot.start`. Nota: la causa raíz es la caché/orden de carga en la copia exportada; el auto-repair mitiga el síntoma en cualquier build que contenga este `PMZ_Core.js`.
- Todos los fixes van con guards `typeof ... !== 'undefined'` para no romper los tests de Node (no hay `Game_System`/`Scene_Title`/`Bitmap` fuera del navegador).

### Tests
- Suite ampliada a **1071 tests** (era 1056): +11 en `tests/core_defense.test.js` (regresión runtime: Encounter guard, windowOpacity, scale infinity, auto-repair) y +4 en `tests/evolution_prompt.test.js` (cola encola/drena, `distributeVictoryExp` expone pendientes sin evolucionar, sin-evolución, no-evolución sin confirmar). El test de gameplay que asumía evolución instantánea se actualizó al nuevo flujo.

## v0.9.19 — BattleUI2 Config-driven (UI de combate personalizada)

### Menú de comandos con imágenes propias (`Sprite_BattleUI2_CommandMenu`)
- **4 botones fijos** en cuadrícula 2×2 (LUCHAR / MOCHILA / POKEMON / HUIR). El botón BALL se eliminó del menú, lo que evita que POKEMON se salga de la pantalla en modo captura.
- Imágenes por botón (128×44, marcos sin texto) en `img/pictures/Battel_UI2/`: `battle1.png`, `mochila.png`, `pokemons.png`, `huirpng.png`. Mapeo índice → asset en config `commands.face.images` (`{"0":"battle1","1":"mochila","2":"pokemons","3":"battle1","4":"huirpng"}`).
- Dibujado 1:1 de cada imagen sobre su celda (sin 9-slice ni recortes); carga diferida con re-fetch y redibujado al terminar de cargar (`_watchButtonBoxes`).
- Navegación mixta: teclado (↑↓←→ + Z/X) y **clic único**. El procesado de `ok`/`cancel` ocurre antes que las flechas (evita que una repetición de flecha se coma el Enter).
- Botón HUIR se mapea al índice 4 (nunca 3, para no confundir con la antigua BALL).

### Mochila con pestañas Objetos / Pokebolas (`Window_PMZ_BattleBag`)
- Divisor superior con dos pestañas: **OBJETOS** y **POKEBOLAS**, intercambiables con ← → (flechas `< >` amarillas a los lados).
- Pestaña activa resaltada: fondo blanco, texto negro, subrayado amarillo; inactiva oscura con texto gris.
- `showBag` clasifica la mochila por tipo: `ball` → pestaña Pokebolas; medicina/battle/escape → Objetos.
- Las Pokébolas se usan desde la mochila (pestaña Pokebolas), sustituyendo al botón BALL del menú.

### Config (PMZ/battleui_config.json, 3 estilos activos)
- Caja de mensaje final: `message { "x": "w - 805", "y": "h - 150", "width": 520, "height": 100 }` → x=11 (ocupa 11..531, sin desbordes).
- Barra de XP conectada a configuración: `xpFill { "x": 65, "y": 75, "width": 200, "height": 6, "color": "#4890c8" }`. Antes era código duro y el config era letra muerta.
- Nombre del jugador movible con `text.player.name { "x": 90, "y": 10 }` (solo la caja del jugador; la caja rival sigue usando `text.name`).

### Bug fixes
- **Doble disparo de Z (menú se abría y ejecutaba el primer movimiento el mismo frame):** guard de 1 frame `_recentWindow` en `Scene_PMZ_Battle.prototype.update`; la ventana recién abierta (fight/bag/party/target/cmd) se salta su `update()` esa frame para no releer la misma pulsación.
- **Encabezado de pestañas invisible:** existían dos `Window_PMZ_BattleBag.prototype.refresh` (el alias era sobrescrito por el `refresh` original) → unificado en un único `refresh` que dibuja ítems + encabezado.
- **`TypeError: bmp.changeTextColor is not a function`:** `changeTextColor` es método de la ventana (no del bitmap); corregido a `this.changeTextColor`.
- **Slot de movimiento vacío (`---`):** suena buzzer y muestra "Elige un movimiento valido" (antes el engañoso "Sin PP!"). El "Sin PP!" solo aparece si el movimiento existe y tiene 0 PP.
- **Confirmación con un solo clic** en las ventanas de lucha/mochila/equipo/objetivo (`isTouchOkEnabled`): antes hacían falta dos clics (el primero solo movía el cursor), lo que se percibía como interfaz congelada.
- **Red antiapoloneses:** los `update()` de cada ventana de batalla van envueltos en try/catch con log `[PMZ] ... update:`; si algún error de render ocurre por frame ya no congela el juego de forma silenciosa.

### Tests
- Suite ampliada a **1056 tests** (`npm test`) con nuevos tests de estilos/posiciones del BattleUI (`tests/battleui_styles.test.js`), todos en verde.
- Verificación manual adicional con harnesses (`/tmp/opencode/*.js`): clic/teclado en los 4 comandos, clasificación de pestañas de la mochila y simulación del slot vacío (tras el aviso, el menú sigue respondiendo y atacando).

## v0.9.18 — BattleUI Sprite-based (Opcional)

### Nuevo plugin: PMZ_BattleUI.js (estilo visual alternativo)
- **No modifica PMZ_Battle.js** - funciona via monkey-patch opcional
- Activa con `PMZ.BattleUI.activate()` en un event command o script
- Desactiva con `PMZ.BattleUI.deactivate()` para volver al estilo RPG Maker original
- Si no se activa, PMZ_Battle.js funciona exactamente igual que antes

### Asset loader: PMZ.BattleUI
- Extrae regiones de `Combat assets.png` (1536x1024) como bitmaps individuales
- Caché de 16 assets en `img/battle_ui/`

### Sprites UI
- **Sprite_BattleUI_HpBar**: barra de HP estilo Gen 1 con pokeball, nombre, nivel, estado, barra de HP animada, barra de XP
- **Sprite_BattleUI_CommandMenu**: menú de comandos con botones sprite (FIGHT, BAG, POKEMON, RUN, BALL) con selector visual

### Assets extraídos (`img/battle_ui/`)
- Fondo: `bg_forest.png` (1536x1024)
- HP: `hp_window_left.png`, `hp_window_right.png`, `hp_track.png`, `hp_fill_green.png`, `pokeball_hp.png`, `pokeball_level.png`
- XP: `xp_track.png`
- Botones: `btn_fight.png`, `btn_bag.png`, `btn_run.png`, `btn_pokemon.png`, `btn_ball.png`, `btn_back.png`

### PMZ_Battle.js sin cambios
- Archivo original no modificado - BattleUI es 100% opcional
- 956 tests existentes pasan sin cambios

## v0.9.17 — Extracción PMZ_PokeUtiliti

### Nuevo plugin: PMZ_PokeUtiliti.js
- Se extrajeron 6 módulos de PMZ_Core.js a un nuevo archivo `PMZ_PokeUtiliti.js` (~900 líneas):
  - **PMZ.HoldItems** (154 líneas): objetos equipados, efectos en daño/fin de turno/velocidad/evasión
  - **PMZ.Berries** (74 líneas): sistema de bayas data-driven con fallback legacy
  - **PMZ.Evolution** (175 líneas): evolución por nivel/piedra/comercio/felicidad/objeto/belleza/stats
  - **PMZ.Daycare** (263 líneas): sistema de crianza, grupos huevo, IVs, naturaleza, egg moves
  - **PMZ.Encounter** (115 líneas): encuentros salvajes por mapa/región/terreno, pesca
  - **PMZ.Pokedex** (99 líneas): registro visto/caught, descripciones, búsqueda, áreas
- PMZ_Core.js: 3098 → 2193 líneas (-896, **-50% del total original de 4457**)
- Load order: PMZ_Core → PMZ_GamePokemon → **PMZ_PokeUtiliti** → PMZ_BattleCore

### Bug fix
- **PMZ.Berries**: `berryHealPp` ahora lee también `berryRestorePP` del JSON (leppaberry no funcionaba por nombre de campo inconsistente)

### Nuevas features
- **Rare Candy** (items.json): objeto `type: "candy"` que sube 1 nivel y evoluciona si aplica. Handler en `useItem` para `type: "candy"`

### Nuevos tests (182 tests nuevos en esta sesión)
- **`tests/evolution.test.js`** (17 tests): checkLevel, checkStone, checkTrade, checkHappiness, checkItem, checkBeauty, checkAll, evolve
- **`tests/daycare.test.js`** (15 tests): getEggGroups, compatible, deposit/withdraw, produceEgg, hatchCheck, createEgg
- **`tests/encounter.test.js`** (10 tests): _select, endBattle, addStep, rollWild, rollFish
- **`tests/berries.test.js`** (14 tests): apply (status cure, HP heal, PP heal, legacy, edge cases), consume
- **`tests/holditems.test.js`** (33 tests): maxSlots, canEquip, equip/unequip, hasItem, modifyAttack, afterAttack, speedMultiplier, endOfTurn, surviveKO, tryFlinchOnHit, evasionMultiplier, getItemData
- **`tests/crossmodule.test.js`** (22 tests): flujos completos HoldItems+Battle, Berries+HoldItems, Evolution+HoldItems, Daycare+Evolution, Encounter+Pokedex, persistencia cross-module, edge cases
- **`tests/gameplay.test.js`** (33 tests): habilidades en contexto real (Static, FlameBody, VoltAbsorb, WaterAbsorb, ThickFat, Filter, Technician, CompoundEyes, ShellArmor, Levitate), objetos equipados en batalla (Choice Band/Specs, Life Orb, Choice Scarf, Leftovers, Focus Band), evolución por EXP, bayas al final del turno, clima, flujos completos
- **`tests/items_outside_battle.test.js`** (26 tests): Rare Candy (sube nivel, evoluciona, consume item), pociones, revivir, piedras de evolución, flujos completos menú→item→evolución

## v0.9.16 — Extracción PMZ.Effects + PMZ.Abilities

### Extracción de PMZ.Effects y PMZ.Abilities de PMZ_Core.js
- **PMZ.Effects** (290 líneas: registro de efectos de movimientos, handlers para status/recoil/drain/heal/weather/screen/substitute/etc.) se movió de `PMZ_Core.js` a `PMZ_BattleCore.js`
- **PMZ.Abilities** (377 líneas: sistema de hooks de habilidades, handlers para damage/status/crit/weather/accuracy/entry/contact/turnend/secondary/flinch/overrides) se movió de `PMZ_Core.js` a `PMZ_BattleCore.js`
- PMZ_Core.js: 3767 → 3098 líneas (-669, -17.8% adicional, **-30% del total original de 4457**)
- PMZ_BattleCore.js: 1265 → 1866 líneas (+601)
- PMZ_BattleCore.js ahora contiene 4 módulos: `PMZ.BattleCore`, `PMZ.Effects`, `PMZ.Abilities`, `PMZ.Battle`
- PMZ_Core.js solo tiene referencias runtime a `PMZ.Abilities` (funciones de Status que se ejecutan durante batalla, no en load-time)

### Nuevos tests (tests directos de módulos extraídos)
- **`tests/effects_api.test.js`** (361 líneas): tests directos de PMZ.Effects
  - API: `normalize`, `getType`, `getParams`, `isMarker`, `register`, `run`
  - Handlers: `none`, `status`, `self_faint`, `self_status`, `drain`, `heal`, `recoil`, `substitute`, `reset_stats`, `shell_smash`, `dragon_dance`, `focus_energy`, `leech_seed`, `protect`, `bide`, `rage`, `conversion`, `money`
  - Damage registry: `fixed_damage` (level/half_hp/numérico), `psywave`, `ohko`
  - Hit registry: `multi_hit`
- **`tests/abilities_api.test.js`** (545 líneas): tests directos de PMZ.Abilities
  - API: `registerHook`, `triggerHook`, `getPriority`, `getAll`, `getAllAbilityNames`, `hasEffect`, `hasHook`, `getAbilityData`, `getAbilitiesByHook`
  - Funciones de utilidad: `preventKO`, `preventCrit`, `cloudNine`, `immuneIndirect`, `immuneRecoil`, `modifyDefense`, `getModifyMsg`
  - Weather speed: `weatherSpeedMult` (chlorophyll, swiftswim, sandrush, slushrush)
  - Hook handlers: `onStatusCheck`, `onCritCheck`, `onAccuracy`, `onSecondaryEffect`, `onPreventFlinch`, `onOverride`, `onWeather`, `onEntry` (intimidate), `onTurnEnd` (speedboost), `onContact` (roughskin)
- **`tests/effects_handlers.test.js`** (tests de PMZ.Effects handlers sin cobertura): `crash`, `recoil_crash`, `sleep_absorb`, `heal_weather`, `screen`, `trap`, `counter`, `mirrorcoat`, `transform`, `disable`, `mimic`, `multi_hit` (skill_link)
- **`tests/abilities_damage.test.js`** (tests de PMZ.Abilities hook positivos): `onDamageCalc` (Levitate, Volt Absorb, Water Absorb, Thick Fat, Filter, Technician, Reckless, Adaptability, Soundproof, Mold Breaker), `onStatusCheck`, `onCritCheck` (Shell Armor, Sniper), `onAccuracy` (Compound Eyes, No Guard), `preventKO` (Sturdy), `immuneRecoil` (Rock Head), `immuneIndirect` (Magic Guard), `cloudNine`, `onContact` (Static, Flame Body), `onTurnEnd` (Shed Skin), `onOverride` (Mold Breaker), `onPreventFlinch` (Inner Focus), `onSecondaryEffect` (Shield Dust, Serene Grace)

## v0.9.15 — Modularización PMZ.Battle + Bugfixes

### Extracción de PMZ.Battle de PMZ_Core.js
- **PMZ.Battle** (685 líneas: estado de batalla, cálculo de daño, captura, stat stages, Mechanics) se movió de `PMZ_Core.js` a `PMZ_BattleCore.js`
- PMZ_Core.js: 4457 → 3767 líneas (-690, -15.5%)
- PMZ_BattleCore.js: 577 → 1265 líneas (+688)
- La separación lógica/visual ya existía: PMZ.Battle es pura lógica (0 sprites, 0 windows, 0 DOM), PMZ_Battle.js es pura UI
- PMZ_Core.js mantiene efectos y hooks que referencian PMZ.Battle (resuelto en runtime, no en load-time)
- **PMZ_Theme.js** eliminado (placeholder vacío de 12 líneas) + entrada duplicada limpiada de `plugins.js`

### Bugfixes (5 bugs corregidos)
- **`canLearn` catch-all**: retornaba `true` para casi cualquier movimiento (bug de balance) → ahora retorna `false` si el movimiento no está en learnset/eggMoves/tmMoves
- **`canAct(null)`**: un Pokémon null se consideraba "puede actuar" → ahora retorna `false`
- **`PC.withdraw` índice negativo**: `splice(-1)` eliminaba el último elemento en vez de retornar null → añadido check `slotIdx < 0`
- **`Items.remove` cantidad 0/negativa**: `amount || 1` convertía 0 a 1, permitiendo duplicar items → añadido check `amount !== undefined && amount < 1`
- **`useItem` sin ownership**: se podía usar items sin tenerlos en la mochila (curación gratis) → añadido check `PMZ.Items.has(key)`

### Tests新增 (37 tests en `tests/battle_core.test.js`)
- `PMZ.Battle.statMultiplier` (5): stages 0, +1, +2, -1, -2
- `PMZ.Battle` stat stages (6): init, boost, límites ±6, statStageMsg
- `PMZ.Battle.typeEffectiveness` (5): neutral, inmune, débil, resistente, multi-tipo
- `PMZ.Battle.calcDamage` (4): null, power 0, power positivo, sin STAB
- `PMZ.Battle.calcCapture` (4): estructura, HP bajo, sleep, ball multiplier
- `PMZ.Battle` result tracking (3): setResultOutcome, clearResult, addDefeatedSpecies
- `PMZ.Battle` substitute (2): hasSubstitute, getSubstituteHp
- `PMZ.Battle` initBattleTracking (1): resetea campos
- `PMZ.Battle` participants (3): add, no duplica, ignora null
- `PMZ.Battle` trainer helpers (4): isTrainerBattle, trainerAllFainted, getTrainerMoney

## v0.9.14.4 — Animación al activar mecánicas (Mega, Primal, etc.)

- Al activar una mecánica custom (Mega Evolución, Retorno Primigenio...) ya no hay un cambio seco: **flash de pantalla** tintado con el color de la mecánica, **impacto** del color alrededor del Pokémon, **pulso de escala** del sprite viejo y **rayos ascendentes** (burbujas que suben) — la nueva forma se aplica al terminar el pulso.
- Cada mecánica define su color en `mechanics.json` con el campo `animColor` (`mega` → rosa, `primal` → coral); si no está, usa tono azul por defecto (`#a0d8ff`).
- Duración del mensaje ampliada (70 frames) para que la secuencia se lea antes de volver al menú de comandos.

## v0.9.14.3 — Resumen de Pokémon reencuadrado + fix icono de esquina

### Fix: icono de esquina desaparecía al reordenar el EQUIPO
- Causa: al usar "Mover", el intercambio no actualizaba `_selectedPkmn` ni el sprite de la esquina; además `Sprite_PMZ_Icon.refresh` borraba el bitmap primero, y si la carga era asíncrona/fallida el icono quedaba vacío.
- Solución: tras el swap se refresca `updateInfoWindows()` con el Pokémon de la nueva posición; `refresh` ya no borra el icono previo y salta bitmaps en error.

### Resumen de Pokémon (5 apartados) reencuadrado
- **Header**: nombre con `#ID`, nivel en dorado y badges de tipo con espacios correctos (48px de alto); el padding deja espacio para el contenido de las páginas.
- **Sprite/páginas**: el sprite frontal `img/nXXX.png` no existe, así que la esquina ahora muestra el icono real de `Gen 1-6 Icons` (como en el EQUIPO) sobre el windowLayer; las páginas reservan 330px para no pasar por debajo.
- **Stats**: fuente explícita en cada línea, barras HP/EXP y las 5 stats con columnas alineadas (label/número/bar) que nunca se pisan entre sí.
- **Movimientos**: rejilla limpia por fila: badge tipo + nombre, y en la misma fila Categoría completa (Física/Especial/Estado), Potencia, Precisión y PP — con separadores entre movimientos.
- **IV/EV**: dos columnas alineadas con fuentes explícitas (16px) y títulos espaciados; colores por rango (31 dorado / 20+ verde).
- **Datos e Info**: texto a 16px con ancho limitado (antes 28px por defecto en cajas de 280-350px → se cortaban); datos alineados en columnas.

## v0.9.14.2 — Iconos correctos en tienda/mochila + fixes de UI

### Fix: "Failed to load" en la tienda (iconos con nombre incorrecto)
- Causa: `PMZ.ItemIcons.iconName` usaba el **key** del objeto (`superpotion`) como nombre de archivo, pero las imágenes se llaman por el nombre del item (`super-potion-B.png`); solo las 5 balls tenían el campo `icon` en `items.json`, así que casi todos los items de la tienda/mochila intentaban cargar archivos inexistentes y el juego reportaba `Failed to load`.
- Solución: resolución de icono en cascada: campo `icon` → **TMs/HMs según el tipo del movimiento** (`tm-fighting`, `hm-water`, ...) → **alias** para los que no coinciden con el nombre (`oldrod`→`old-rod`, `twistedspoon`→`twisted-spoon`, bays, `upgrade`→`up-grade`, etc.) → slug del nombre del item (`Super Potion`→`super-potion`, con normalización de acentos) → key.
- `_noArt` excluye los 2 items sin arte en la carpeta (`miracleberry`, `berserkgene`) para no intentar cargarlos.
- Resultado: 163 items, 161 con icono resuelto, 0 cargas fallidas.

### Fix: animación de captura invisible
- Causa: al mover `createCaptureSprite()` al principio de `create()` (fix del crash de la Pokéball), el sprite de la ball y el flash quedaban **debajo del fondo y los sprites** (z-order) → la animación no se veía.
- Solución: al terminar `create()`, `setChildIndex` sube la ball y el flash al frente; además la ball se escala a ~58px (los iconos reales son 90×90) y se resetean rotación/opacidad al iniciar la captura normal y Safari.

### UI: lista de EQUIPO más angosta + sprite en pantalla
- La lista del menú EQUIPO pasa de 55% → **52%** del ancho y las ventanas de stats/comandos se alinean al nuevo borde; el sprite-icono de la esquina (escala 2.5→2.0) se limita a `w - 128` para no salirse de pantalla.

### UI: ESC en el submenú del EQUIPO
- La ventana de comandos (Resumen/Mover/Objeto/Equipar/Salir) ahora responde a **ESC** para volver a la lista de Pokémon, sin tener que pulsar "Salir" manualmente.

## v0.9.14.1 — Bugfixes (4 arreglos reportados)

### Fix: crash al lanzar una Pokéball (`Cannot set property 'visible' of undefined`)
- Causa: `createCaptureSprite()` se ejecutaba **al final** del `create()` de la batalla dentro de un `try/catch`; si cualquier ventana anterior fallaba, el sprite de la ball nunca se creaba y la escena seguía adelante hasta que el lanzamiento intentaba tocar `_ballSprite.visible`.
- Solución: el sprite de la ball y el flash se crean **primero**, cada uno en su propio `try/catch`, y `updateCapture`/`updateSafariBall` ahora recrean el sprite si falta, retroceden a un paso seguro y abortan limpiamente sin lanzar errores.

### Fix: Pokédex completa congelaba el juego
- Causa: `PMZ.Icons.drawIcon` registraba `addLoadListener` y su callback llamaba `onReady()` → cada icono cargado **refrescaba la ventana completa**; con las 386 especies desbloqueadas eso producía ~386 refrescos en cascada que congelaban la UI.
- Solución: el listener ahora dibuja el icono directamente con `contents.blt` sin disparar el refresh, y no registra listeners en bitmaps que fallaron al cargar (estado `error`), evitando callbacks muertos acumulados.

### Fix: slot vacío del menú Pokémon congelaba el juego
- Causa: en `Scene_PMZ_Party`, seleccionar primero un slot ocupado y luego presionar Resumen sobre un slot **vacío** dejaba `_summaryIndex` apuntando a un Pokémon inexistente → `Scene_PMZ_Summary` creaba páginas sin Pokémon y `showStats()` explotaba.
- Solución: `onSummary` lee el Pokémon del índice actual y sólo abre el resumen si existe; `createTabWindow` aborta si no hay Pokémon.

### Nuevo: comando SALIR en el menú principal
- Se añadió la opción **SALIR** al menú del juego (debajo de OPCIONES) que regresa al título del juego (`Scene_Title`) con sonido de confirmación.

## v0.9.14 — Captura con iconos reales + iconos en la mochila

### Animación de captura renovada
- La ball lanzada usa el **icono real del objeto** (Pokéball, Superball, Ultraball, Masterball, Safari Ball) desde `img/pictures/Gen 1-6 Items`, en lugar del rectángulo rojo/blanco dibujado a mano.
- Secuencia animada: la ball aparece sobre el objetivo → el Pokémon entra en la ball → cae al suelo con **rebote** → sacudidas con **rotación** (yoyo) → en éxito, **impacto dorado** sobre la ball; en fallo la ball se **abre** (crece y se desvanece) y el Pokémon reaparece.
- El sprite del Pokémon se oculta durante la captura y se restaura al escapar; el flujo aplica igual en captura normal y Safari.

### Iconos en la mochila
- La mochila de combate (`Window_PMZ_BattleBag`) y la del menú (`Window_PMZ_ItemList`, incluidos modos tienda comprar/vender) muestran el **icono del objeto** junto al nombre; con redibujado automático al terminar la carga asincrónica (`onReady` → `refresh`).
- Los objetos definen su icono con el campo `icon` en `items.json` (las balls ya lo tienen); si no hay icono, se mantiene el diseño de solo texto.

## v0.9.13 — Animaciones de batalla

### Animaciones centradas en los sprites
- `playMoveAnimation` ahora siempre dispara un **impacto de color del tipo** centrado en el sprite del objetivo (anillo + núcleo) además de la animación de la base de datos de MZ, si está configurada.
- El atacante **embiste** hacia el objetivo (avance con easing rápido y retorno yoyo) y recibe una leve sacudida/squash al impacto.
- Flash de pantalla tintado con el color del tipo del movimiento con desvanecido suave.

### Barra de HP animada
- Las barras de HP del HUD de batalla ahora se **animan** hacia el valor real con easing (daño, curas y drenajes): la barra se vacía/llena gradualmente en vez de saltar al valor final.
- La animación se dispara automáticamente en el flujo del turno (tras daño de ataque, ticks de estado, clima, Leech Seed, Bind y Bide) tanto para el jugador como para el rival.

### Animaciones de debilitado y cambio
- **Debilitado:** el Pokémon que cae se **desploma** (rota y se hunde hacia el suelo) con desvanecimiento antes de salir del combate; luego el sprite se restaura automáticamente para el siguiente Pokémon.
- **Cambio de Pokémon:** al enviar un reemplazo (jugador o rival) el sprite **entra con rebote** desde arriba con un pequeño balanceo, y el atacante queda limpio para el próximo turno.

## v0.9.12 — Encuadre de interfaz + fix de iconos

### Fix: iconos que no aparecían hasta salir y entrar
- Causa: `PMZ.Icons.drawIcon` dibujaba **una sola vez** sobre el `contents` estático de la ventana; si el PNG aún cargaba (carga asincrónica de MZ), el dibujo se perdía para siempre hasta reentrar a la escena (la caché ya lo tenía listo).
- Solución: `drawIcon` ahora acepta `onReady` y registra `bmp.addLoadListener` → al terminar la carga redibuja la ventana sola (los `Sprite` de MZ ya auto-redibujan, por eso solo fallaban las listas/windows).
- Aplicado en: lista de Party, lista de Pokédex, detalle de Pokédex e ítems de la Caja PC.
- Se restauró el bloque `scripts.test` de `package.json` (se había perdido al guardar el archivo).

### Encuadre y alineación (márgenes, solapamientos y cortes)
- **Menú principal:** ventana de comandos con ancho/alto exactos y margen de 12px; contador de Pokédex usa el total real de especies (386) en vez de 151 quemado.
- **Party:** lista alineada bajo el header (ya no se superponía 4px); panel de stats con altura mínima garantizada (230px) para que las 5 filas de stats nunca se corten; corregido el solapamiento entre Dinero/Slots/mensajes en el header.
- **Resumen:** las pestañas quedan dentro de pantalla (alto exacto 60px) y las 5 páginas ajustadas para no quedar debajo de las pestañas.
- **Mochila:** la lista ya no se monta sobre la fila de filtros (barra de filtros 48–102px, lista desde 106px).
- **Tienda:** comando Comprar/Vender/Salir con tamaño correcto (antes era una ventana gigante fuera de pantalla).
- **PC/Caja:** barra de comandos con alto de 60px acoplada al borde inferior, sin tapar la última fila de la caja.
- **Tarjeta de entrenador:** botón Volver con tamaño y margen correctos.
- **Batalla:** barra de HP y texto de PS sin solaparse en el HUD.
- **Bug de UI:** el filtro "Evol" de la mochila registraba su handler como `Evolucion` (nunca coincidía con el comando `Evol`) → el botón era inútil; corregido.

## v0.9.11 — Cobertura total + bugfixes

### Barrido de cobertura (`tests/coverage.test.js`)
- **Los 316 movimientos** de `moves.json` se ejecutan de verdad (dos veces, atacando ambos lados) cada uno sin excepciones
- **Las 113 habilidades** de `abilities.json` se activan en una batería de interacciones (ataques de ambos lados, ticks de estado, daño de clima en 4 climas y los 11 hooks registrados) sin excepciones
- Cada subtest fallido reporta el nombre exacto del movimiento/habilidad culpable

### Bugfixes encontrados por el barrido (bugs reales de juego)
- **`Recover`, `Soft-Boiled`, `Milk Drink`, `Slack Off`, `Synthesis`, `Moonlight`, `Morning Sun` crasheaban** (ReferenceError `e` no definido) → handlers `heal` y `heal_weather` recibían el efecto sin declararlo
- **`Teeter Dance`/`Tri Attack` crasheaban** → handler `random_status` idem; además elegía el primer estado con `r()*3` fijo en vez de la lista del movimiento
- **`Hammer Arm`, `Superpower`, `Close Combat`, `Overheat`, `Bulk Up`, `Calm Mind`, `Cosmic Power` crasheaban** al aterrizar el golpe → handler `stat_stage_self` sin el parámetro `e`
- En `PMZ_BattleCore.js`: `_confusedUser` inicializado (autoconfusión de Outrage/Thrash etc. en contexto sin Scene)

## v0.9.10 — BattleCore + Tests automatizados

### Separación de lógica pura y gráficos
- Nuevo plugin **`PMZ_BattleCore.js`**: toda la lógica de batalla que vivía adentro de `Scene_PMZ_Battle` ahora es **pura y testeable** (sin Windows, Sprites ni SceneManager):
  - Cola de turnos (`buildActionQueue`: orden por velocidad, Quick Claw, doble batalla)
  - Selección de acciones enemigas (`chooseEnemyActions`)
  - Resolución de ataque (`executeMove`: protect, precisión, OHKO, fixed damage, survive-KO por Sturdy/Focus Band, flinch, Life Orb, tracking de daño para counter/mirrorcoat)
  - Efectos de movimiento (`applyMoveEffects` con sustituo, mist, bide)
  - Autogolpe por confusión, huida, captura (calculo + registro), fin de turno (clima, Leech Seed, ataduras, bide), derrota/reemplazo, veredictos de victoria, EXP de victoria y recompensas de entrenador
- `Scene_PMZ_Battle` ahora **solo delega y anima**: `_buildActionQueue`, `_aiChooseActions`, `_resolveEndTurnState`, `updatePlayerAttack`/`updateOpponentAttack` (case 2), `checkDefeat`, `tryFlee`, `updateCaptured`, `updateVictory` (EXP), `_finishTrainerVictory`, efectos de fin de turno, confusion check y captura por item
- Eliminados **duplicados de cálculo** que vivían en `PMZ_Battle.js` (`typeEffectiveness`, `calcDamage`, `calcCapture`)
- `calcCapture` ahora devuelve **siempre** `{ rate, shakes, captured }` (rate ≥ 255 → 4 shakes, captura garantizada)

### Tests unitarios (`npm test`)
- Runner **nativo `node:test`** (sin dependencias, Node ≥ 18)
- `tests/harness.js`: sandbox `vm` con stubs mínimos del runtime MZ, carga los plugins reales y los 11 JSON (`PMZ/*.json`), `Math.random` determinista (semilla manipulable)
- `tests/battle_logic.test.js` (14): tabla de tipos contra `types.json`, STAB ×1.5, críticos, dano mínimo, escala por nivel, captura (fórmula, dormido, shakes, RNG), stat stages, precisión/evasión
- `tests/effects.test.js` (15): Thunder Wave, Growl, Swords Dance, Dragon Rage, Fissure (OHKO), Rest, Mega Drain, Confuse Ray, Toxic, Leech Seed, Protect, Sandstorm, evasion
- `tests/battlecore.test.js` (22): cola de turnos, IA, protect/miss, huida, veredictos de turno, derrota/reemplazo, leech/bind/bide, EXP de victoria (killer ×1.0, EVs), recompensas de entrenador (medalla una sola vez), captura registrada

### Bugfixes encontrados por los tests
- **`PMZ.Status.tick` no dabaña con el estado `toxic`** (solo `poison`) → Toxic ahora hace el tick de veneno (1/8 PS)
- **`Rest` crasheaba** (TypeError) al ejecutarse vía BattleCore → `_sleepTurns` inicializado en BattleCore

### Orden de carga
`PMZ_Core.js` → `PMZ_GamePokemon.js` → `PMZ_BattleCore.js` → `PMZ_Battle.js` → `PMZ_Menu.js` → `PMZ_HGSS.js`

## Arquitectura

```
PMZ_Core.js        → Datos, evolución extendida, objetos, equipo, PC,
                     encuentros, estados, habilidades, IA, objetos retenidos,
                     dinero, badges/MOs, Safari, cría, Pokédex, pesca, bayas,
                     género, felicidad, clima, ciclo día/noche, EV/IV, Sprites
PMZ_GamePokemon.js → Clase Game_Pokemon real (objeto Pokémon con métodos)
PMZ_BattleCore.js  → LÓGICA PURA de batalla (testeable sin gráficos):
                     PMZ.Battle (estado, stat stages, calcDamage, calcCapture,
                     typeEffectiveness, startWild/startTrainer, Mechanics)
                     + PMZ.BattleCore (cola de turnos, resolución, efectos,
                     fin de turno, captura, huida, EXP, recompensas)
PMZ_Battle.js      → Escena de batalla SOLO VISUAL (delega en BattleCore):
                     wild/trainer/safari/doble, captura animada, sprites,
                     fondos, gritos, mega evolución, X-items, clima en batalla,
                     UI mejorada
PMZ_Menu.js        → Menú de equipo, resumen 5 pestañas, mochila, centro,
                     tienda, equipar, Pokédex con búsqueda, tarjeta entrenador
                     (grid 4x2 de medallas con líderes), PC (cajas),
                     tienda personalizada, filtro horizontal
```

**Orden de carga obligatorio:** `PMZ_Core.js` → `PMZ_GamePokemon.js` → `PMZ_BattleCore.js` → `PMZ_Battle.js` → `PMZ_Menu.js`

## Sistemas Completos

### Núcleo
- Carga asíncrona de 11 JSON desde `PMZ/*.json`
- `$gamePMZ` con persistencia via DataManager
- Party (configurable hasta 99), PC (cajas configurables)
- Sistema de objetos (add/remove/use/has)
- Money system
- Repel y Escape Rope
- `PMZ.Config` para lectura de configuración desde `config.json`

### Batalla
- Máquina de estados step-based (sin setTimeout)
- **Doble batalla 2v2**: 2 Pokémon del jugador + 2 enemigos simultáneamente
  - Ventana de selección de objetivo con `_targetWindow.update()` en el loop principal
  - Cola de acciones ordenada por velocidad (4 participantes) con `_currentAttacker`/`_currentTarget` temporales (no se sobrescriben `_playerPokemon`/`_wildPokemon` globales)
  - AI elige objetivos automáticamente
  - Sprites duales + ventanas HP para ambos bandos
  - **Victoria solo cuando TODOS los enemigos están debilitados** (helper `allEnemiesFainted()`)
  - **Mecánicas (mega/primal) por Pokémon independiente**: cada slot muestra sus propios botones, activa su propio sprite/HP, y marca su acción en la cola
  - **Selección de objetivo para objetos**: al usar un objeto curativo/potenciador en doble batalla, se muestra `_partyWindow` para elegir qué Pokémon recibe el efecto
  - **Selección de objetivo para captura**: al lanzar una Poké Ball en doble batalla salvaje, se muestra `_targetWindow` para elegir qué enemigo capturar
  - **Trainer send-out slot-aware**: cuando un wild faints en doble batalla trainer, el siguiente pokemon del entrenador sale al slot correcto (1 o 2 según cuál esté vacío). Si ambos slots están vacíos, salen 2 nuevos a la vez. Si no quedan reemplazos pero el otro slot está vivo, la batalla continúa 1vN (no termina). `sendNextTrainerPokemon(excludePkmn)` evita duplicados
- Wild, trainer, Safari mode
- **Derrota con teletransporte**: si `healOnDefeat: true` en `config.json`, al perder todos los Pokémon el jugador es teletransportado al último Centro Pokémon donde curó y su equipo es curado automáticamente. Si no hay centro registrado, solo vuelve al mapa
- **Turno por velocidad**: orden de acción determinado por speed stat, empates favorecen al jugador
- Captura con cálculo de rate, shakes, status bonus
- **Captura One-Shot** (configurable): al debilitar, pregunta si capturar
- Movimientos físicos/especiales/status
- STAB, efectividad de tipos (18 tipos con inmunidades)
- Estadísticas de combate (-6 a +6 stages)
- Estados: poison, burn, paralysis, sleep, freeze, confusion
  - **Status pueden causar KO**: el daño de poison/burn/confusion puede llevar al Pokémon a 0 HP (antes un bug hacía que se quedara en 1 HP). Sturdy y Focus Band siguen salvando con 1 HP vía los hooks `preventKO`/`surviveKO`
- **EXP compartida entre participantes** (estilo Gen 6+): cualquier Pokémon que haya salido al campo durante el combate (switch, reemplazo) recibe EXP al terminar la batalla
  - **Pokémon en el campo (killer, slot 1)**: 1.0× EXP base
  - **Otros participantes vivos** (incluido slot 2 en doble batalla): 0.5× EXP base
  - **Pokémon que se debilitaron**: 0 EXP (filtrados por `isFainted`)
  - **Pokémon que nunca salieron al campo**: 0 EXP
  - **EVs**: solo el killer recibe EVs
  - **Level-ups múltiples**: si varios participantes suben de nivel y aprenden movimientos, la escena `Scene_PMZ_MoveLearn` se abre secuencialmente para cada uno (queue unificado `_pendingMoveLearns`)
  - **Confirmación de evolución (v0.9.20)**: si un Pokémon sube de nivel o gana EVs y está por evolucionar, la victoria muestra *"X va a evolucionar en Y. ¿Evolucionar?"* (Sí/No). Solo evoluciona si el jugador acepta; si dice que No, conserva su especie. Los que aceptan se registran en la Pokédex
- **Battle result switches**: los plugin commands de batalla (`startBattle`, `startTrainer`, `startDoubleWild`, `startDoubleTrainer`, `wildEncounterList`) aceptan args `winSwitch`/`loseSwitch`/`fleeSwitch`/`catchSwitch`/`defeatSwitch`/`defeatTarget` para prender switches de MZ según el resultado
  - `winSwitch` ON si ganas
  - `loseSwitch` ON si pierdes
  - `fleeSwitch` ON si huyes
  - `catchSwitch` ON si capturas
  - `defeatSwitch` ON si derrotaste a la especie indicada en `defeatTarget`
  - Todos se limpian automáticamente al iniciar la siguiente batalla (sin stale state entre combates)
  - API JS: `PMZ.Battle.getOutcome()` → `'won'`/`'lost'`/`'fled'`/`'caught'`/`null`, `PMZ.Battle.getResult()` → objeto completo con `defeatedSpecies`
- Objetos retenidos: Leftovers, Life Orb, Choice items, berries, etc.
- **Mecánicas de combate genéricas** (`PMZ.Battle.Mechanics` + `mechanics.json`): sistema que permite definir transformaciones en combate desde JSON. Cada mecánica tiene trigger, statBoost, overrideTypes, suffixField, maxPerBattle
  - **Mega evolución**: 7 mega piedras, +50% stats, cambio de tipo, sprite/icono cambian a forma mega. Límite por combate configurable
  - **Primal Reversión** (Red Orb / Blue Orb): +60% stats, cambio de tipo, sprite/icono específico
  - Crear una nueva mecánica solo requiere editar `mechanics.json` + `items.json` + sprites/iconos con el sufijo correspondiente
- X-items (X Attack, X Defense, X SpAtk, X SpDef, X Speed)
- **41 habilidades** con **orden de activación por prioridad** (entry: Drizzle > Intimidate, contact: Static > Rough Skin)
- IA entrenador con scoring (poder, STAB, tipo, KO bonus, aleatoriedad)
- **Sistema de medallas completo**: 8 líderes de gimnasio definidos en `trainers.json` con campo `badge`. Al vencerlos, el jugador recibe la medalla + dinero automáticamente. Las medallas suben el `levelCap` de obediencia y desbloquean MOs
- Obediencia por medallas (badge cap)
- **Clima**: lluvia, sol intenso, tormenta de arena, granizo
  - Modificadores de daño por tipo (fuego/agua)
  - Daño residual por turno (sandstorm/hail)
  - Inmunidad por tipo
- **Ciclo día/noche**: hora del juego, tintado automático del mapa cada 120 frames
- **63 efectos de movimiento** implementados en `applyMoveEffects()`:
  - **Directos**: poison, toxic, sleep, freeze, burn, paralyze, confuse
  - **Chance**: poison_chance, burn_chance, paralyze_chance, freeze_chance, confuse_chance, flinch_chance, tri_status
  - **Self-status**: confuse_user, user_faint, sleep_absorb
  - **Fixed damage**: fixed_20, fixed_40, level_damage, half_hp, psywave
  - **OHKO**: derrota instantánea si nivel ≥ objetivo
  - **Recoil**: 25% y 33% del daño infligido, crash
  - **Drain**: absorb_half (roba 50% del daño)
  - **Multi-hit**: multi_hit_2 (golpe doble), multi_hit_2_5 (2-5 golpes), multi_hit_2_poison
  - **Trap**: bind (daño 1/16 por turno), leech_seed (drena 1/8 por turno)
  - **Screens**: reflect, light_screen, mist
  - **Stat boosts**: raise_attack, raise_defense, raise_speed_2, raise_evasion, raise_sp_attack, raise_sp_defense, raise_attack_2, raise_defense_2, raise_sp_defense_2
  - **Stat drops**: lower_attack, lower_defense, lower_accuracy, lower_speed_2, lower_sp_defense, lower_defense_2, y versiones con chance
  - **Otros**: recharge, focus_energy, rage, disable, transform, counter, money, reset_stats, substitute
  - **Clima**: weather_rain, weather_sun, weather_sandstorm, weather_hail (invocan clima vía `PMZ.Weather.set()`, 5 turnos de duración)
- **Sistema crítico**: 6.25% base (12.5% critical_high), 1.5x daño, duplica con Focus Energy
- **Tracking de batalla**: Leech Seed, Bind (turnos restantes), Substitute, Disable, Recharge, Focus Energy, Rage, Mist, Light Screen, Reflect, Bide, Protect — almacenado en `PMZ.Battle` keyeado por `_battleId`
- **Animaciones**: `playMoveAnimation(moveData, targetSprite)` usa `Sprite_Animation` nativo de MZ con `$dataAnimations[animId]` y fallback por tipo
- **Sprites**: `PMZ.Sprites.getPath(id, back, suffix)` resuelve la ruta con prioridad configurable:
  - `"bw"` → `img/enemies/Black-White/BW/{id}{suffix} BW.png` (151 sprites)
  - `"frlg"` → `img/enemies/Fire Red- Leaf Green/FRLG/{id}{suffix} FRLG.png`
  - `"auto"` → prueba BW → FRLG → fallback `img/pokemon/`
  - **Sufijo de forma**: soporta `{id}-mega BW.png`, `{id}-mega-x BW.png`, etc. — si no existe el sprite con sufijo, carga el normal (fallback automático)
- **Iconos**: `PMZ.Icons.getBitmap(id, suffix)` carga desde `img/pictures/Gen 1-6 Icons/{id}{suffix}.png`
  - Iconos mega: `6-mega-x.png`, `94-mega.png`, `150-mega-y.png`, etc.

### Menús
- Party: lista, info, stats, mover, usar objeto, equipar/desequipar (multi-slot configurable)
- **Resumen: 5 pestañas horizontales con `Window_PMZ_SummaryTabs`** (Stats, Movimientos, IV/EV, Datos, Info)
  - Pestaña Stats: stats actuales con barras, EXP, HP, género, naturaleza, tipos
  - Pestaña IV/EV: valores individuales (0-31) y de esfuerzo (0-255) por stat
  - Pestaña Datos: habilidad, objeto equipado, felicidad, shiny, sexo, información de evolución
- Mochila con **filtro horizontal compacto** (`Window_PMZ_BagFilter`, 7 columnas)
- Centro Pokémon (cura, guarda posición)
- Tienda (comprar/vender)
- **Tienda personalizada** (`openCustomShop`): precios y stock individuales por objeto, persistencia en `$gamePMZ._shopBought`
- **PC con cajas** (`Scene_PMZ_PC`): navegación de cajas (◀ ▶), 24 cajas, depositar/retirar/soltar/renombrar, lista con ID + nombre + Lv + tipos. Solo accesible por plugin command, NO en menú principal.
- **Pokédex (v0.9.21 página completa)**: lista con icono + marcador + nº + nombre, y ficha estilo juegos con gran icono, tipos, stats base con barras, habilidades, cadena evolutiva, datos (huevo/crecimiento/género/captura/EVs), descripción con word-wrap (con fallback genérico para que siempre haya texto) y sección "Dónde aparece" (distribución por zonas). Navegación ◀ ▶ entre especies, ▲ ▼ scroll de la ficha, RE PÁG salto, ESC volver. El dibujado lista/página está aislado en try/catch (un error de datos no puede congelar el juego), el Scene se reconstruye solo si abre antes de que acabe de cargar `PMZ/*.json`, se precargan en segundo plano los iconos cercanos y la lista se pinta al abrir (MZ solo pintaba los ítems al cambiar de bloque de scroll), por lo que ya no aparece vacía ni con la imagen/tipo pegados al navegar.
  - **Detección automática**: marca especies como "Visto" al iniciar combate contra ellas (wild y trainer) y como "Capturado" al capturarlas
  - **Marcadores visuales**: ★ dorado (capturado), ● azul (visto), ○ gris (no visto)
- **Tarjeta Entrenador rediseñada**: grid 4×2 de medallas, cada una con nombre + líder del gimnasio. Las obtenidas en dorado, las faltantes como `???`. Contador `MEDALLAS X/8`

### Mecánicas de Combate (`mechanics.json`)
- Sistema genérico `PMZ.Battle.Mechanics` que permite definir mecánicas de transformación en combate desde JSON
- Cada mecánica tiene: `trigger` (cómo se activa), `statBoost` (multiplicador de stats), `overrideTypes` (cambio de tipo), `suffixField` (sufijo para sprites/iconos), `maxPerBattle` (límite por combate)
- **Mega evolución** es la mecánica por defecto, pero se pueden añadir:
  - **Primal Reversión** (`primal`): mismo sistema, distinto sprite y boost
  - **Ultra Burst** (`ultra`): boost menor, sprite específico
  - **Formas regionales** en combate
  - **Mecánicas inventadas**: cualquier efecto que sea cambio de forma + boost de stats + sprite diferente
- **Stat backup/restore**: `activate()` guarda stats y tipos originales en `_mechanicBackup` antes de modificar; `clearAll()` los restaura al terminar el combate. Evita stats permanentemente infladas
- **Soporte doble batalla**: cada Pokémon en doble batalla puede activar su propia mecánica independientemente. `showFight()` pasa el Pokémon correcto a `setMoves(moves, pkmn)`; `activateMechanic()` usa `_getTargetSprite`/`_getTargetHP` para sprite y HP del slot correspondiente
- Para crear una nueva, solo editas `mechanics.json` + `items.json` (objeto que la activa) + sprites/iconos con el sufijo correspondiente
- Las funciones antiguas `canMegaEvolve`/`getMegaData`/`megaEvolve` ahora delegan en `PMZ.Battle.Mechanics`

### Campo
- MOs: Cut, Fly, Surf, Strength, Flash, Waterfall (con badge check)
- Pesca: 3 cañas (Old/Good/Super Rod), tabla water_fish por método/tipo
- Safari Zone: 500 pasos, 30 Safari Balls, cebo/piedra
- **Cría mejorada**: 
  - 151 especies con grupos huevo
  - Guardería con 2 slots + huevo
  - Herencia de IVs (3 stats aleatorios de padres)
  - **Egg moves**: el padre transmite movimientos huevo al bebé (hasta 4, reemplazan Splash)
  - **Herencia de habilidad**: 80% madre, 20% padre
  - Herencia de naturaleza por Everstone (solo el portador pasa su naturaleza)
  - **Eclosión automática**: cada paso del jugador suma 1 a `eggSteps`; al llegar a `hatchSteps` (2560-3840 aleatorio) eclosiona con notificación `$gameMessage`
  - **Mensaje de "huevo agrietándose"**: se muestra una vez cuando faltan 100 pasos o menos para eclosionar (mensaje configurable)
  - **`giveEgg` plugin command**: NPCs pueden dar huevos sin pasar por la guardería. Acepta `species`, `steps` y `message` (custom con `{name}`, vacío = usar mensaje de `config.json`)
  - **`PMZ.Daycare.createEgg(species, hatchSteps)`**: helper reusable para crear huevos de especies específicas
  - **Mensajes personalizables**: 4 mensajes en `config.json > textSettings` (`giveEggMsg`, `giveEggPcMsg`, `eggCrackingMsg`, `eggHatchedMsg`) — todos con placeholder `{name}`
- Bayas: 9 tipos, consumición automática en batalla (Sitrus Berry, etc.)
- Sprites: sistema de resolución con prioridad (BW → FRLG → default), configurable desde `config.json`
- Gritos: reproduce `audio/se/{id}Cry.ogg` mediante `AudioManager.playSe()`
- Fondos de batalla dinámicos por tipo de Pokémon
- **WildEncounterList**: plugin command con 12 entradas individuales (species, levelMin, levelMax, probability). Las probabilidades son % directos sobre 100; el remanente = sin encuentro. Roll `Math.random() * 100` sin normalizar.
- **Medallas de gimnasio**: 8 líderes definidos en `trainers.json` con campo `badge` (ej: `"badge": "boulder"`). El game designer asigna qué badge da cada líder — al vencerlo en batalla, el jugador recibe la medalla + dinero automáticamente. Las medallas suben el `levelCap` de obediencia y cada una permite usar una MO específica (`PMZ.Badges.canUseHM()`)
- **Mega evolución sprite/icono**: al megaevolucionar en batalla, el sprite del Pokémon y su icono cambian automáticamente a la forma mega (ej: `6-mega-x BW.png`, `6-mega-x.png`). Al terminar el combate se restaura la forma normal. Si el archivo mega no existe, se muestra el sprite normal

### Progresión
- 8 medallas (Boulder → Earth) con límite de nivel
- **Evolución extendida**:
  - Por nivel (tradicional con `_checkLevelEvolution`)
  - Por piedra (thunderstone, firestone, moonstone, leafstone, waterstone)
  - Por intercambio (trade)
  - Por **felicidad** (≥220)
  - Por **objeto equipado** (level up con hold item)
  - Por **belleza** (≥170)
  - Por **movimiento conocido** (saber cierto movimiento al subir nivel)
  - Por **hora del día** (rango de horas configurable con `_checkTimeCondition`)
  - Por **localización** (mapa específico via displayName/terrainTag/regionId)
  - Por **género** (solo macho/hembra)
- **Modo evolución por estadísticas** (configurable `"evolutionMode": "stats"`):
  - El Pokémon evoluciona cuando TODAS sus stats alcanzan el punto medio entre su especie base y la evolución
  - El nivel se oculta de toda la interfaz
- **Confirmación antes de evolucionar** (v0.9.20): por nivel/EVs en batalla se pregunta Sí/No antes de evolucionar; por piedra/caramelo la evolución es instantánea (uso explícito del ítem)
- Subida de nivel con re-aprendizaje de movimientos
- **Olvidar movimiento al aprender**: cuando un Pokémon aprende un nuevo movimiento y ya tiene 4 (límite de `battleMovesLimit`), el sistema abre `Scene_PMZ_MoveLearn` para que el jugador elija cuál olvidar (o cancele para no aprender el nuevo)

### Sistema de Pokémon
- **Naturaleza** (±10% a stats, tabla completa 25 naturalezas, `_natureMods` map)
- **EVs**: cada especie otorga EVs específicos al ser derrotada (`_evYields`), `gainEVs()` post-victoria, máx 255/stat, 510 total
- **IVs**: generados aleatoriamente (0-31) en creación, mostrados en resumen
- **Género**: ratio configurable por especie (macho/hembra/sin género) con icono ♂/♀ en resumen
- **Felicidad**: incrementa al caminar, default 70, usada en `checkHappiness()`

## Overworld HMs

### Surf (HM01)

Surf usa el **sistema de vehículos nativo de MZ** (Bote). El sprite del personaje surfeando se configura en la base de datos de MZ (Sistema → Imágenes de vehículos → Bote), por lo que no requiere imágenes externas.

**Requisitos:**
1. Pokémon en el equipo con el movimiento `surf` aprendido.
2. `disableAutoSurfPrompt: false` en `config.json` (default).
3. **Tiles de agua marcados** — el método depende del tileset (ver abajo).

**Marcar tiles como agua (3 opciones):**

| Método | Cuándo usarlo | Cómo |
|---|---|---|
| **Boat passable** (recomendado) | Default. Funciona con todos los tilesets | Abre Database → Tilesets → selecciona el tile de agua → marca la casilla "Boat Passable" (en la sección Passage del editor de tiles) |
| **Terrain Tag 1** | Si el flag de boat no se aplica en tu tileset | Database → Tilesets → selecciona el tile de agua → cambia el "Terrain Tag" a `1` |
| **Terrain Tag 2** | Para agua profunda (deep water, distinta de boat) | Igual pero con tag `2` |

**Configuración (`PMZ/config.json`):**
```json
"surfDetection": "all"  // prueba todos los métodos
"surfDetection": "boat"  // solo boat passable flag
"surfDetection": "terrain1"  // solo terrain tag 1
"surfDetection": "boat_or_ship"  // boat + ship passable
"surfVehicle": "boat",      // "boat" o "ship" — qué vehículo usar al surfear
"surfSpeed": 5,              // velocidad al surfear (4=lenta, 5=media, 6=rápida)
```

**Para tu tileset actual (Outside_A1, donde está el agua):**
1. Abre la Database (F9 en el editor de MZ).
2. Ve a "Tilesets" y selecciona el tileset que uses en tu mapa de agua.
3. Click en la pestaña del bloque que contiene los tiles de agua (típicamente A1 en el set "Outside").
4. Para cada tile visual de agua: en el panel inferior "Passage", marca la casilla **"Boat"**.
5. Guarda. Ahora el plugin detectará el agua correctamente.

**Cómo funciona:**
- El jugador presiona OK frente a un tile de agua → auto-inicia Surf.
- El plugin coloca el vehículo (Bote/Barco) en la tile de agua de enfrente y usa el montaje nativo de MZ (`Game_Player.getOnVehicle()`).
- El jugador **da un paso adelante**, el sprite del personaje se oculta y el sprite del vehículo se muestra.
- Al presionar OK sobre un tile de tierra firme mientras surfeas → te bajas automáticamente.
- El jugador **da un paso adelante** (a tierra), el sprite del personaje reaparece y el vehículo se oculta.
- Velocidad del surf configurable via `surfSpeed` (default 5, más rápido que caminar).

**Uso desde evento (con confirmación):**

```
◆Text: -, None, None
:    El agua brilla con una luz tranquila.
◆Show Choices: Surfear, No
  : Surfear
  ◆Plugin Command: PMZ_Core useSurf
  : No
  ◆
◆
```

**API JS:**
```js
PMZ.Overworld.isOnWater()         // true si el jugador está en agua
PMZ.Overworld.hasSurfPokemon()    // true si la party tiene un pokémon con surf
PMZ.Overworld.isSurfing()         // true si está surfeando
PMZ.Overworld.startSurf()         // intenta subir al bote
PMZ.Overworld.endSurf()           // baja del bote
PMZ.Overworld.getSurfPokemonName() // nombre del primer pokémon con surf
```

**Encuentros en agua:** configurar `encounters.json > mapEncounters > "mapId": { "list": "surf_route24" }` con una lista específica para agua.

## Quick Start — Crear tu primer mapa jugable

El motor está completo. Para crear una primera release jugable, sigue estos pasos:

### 1. Configurar encuentros salvajes (`PMZ/encounters.json`)

Define zonas de captura con listas de probabilidad. Cada mapa que use encuentros debe tener su entry en `mapEncounters` (configurar en RPG Maker via Map Properties → Encounter List o vía script):

```json
"mapEncounters": {
  "1": { "rate": 15, "list": "route1" },
  "2": { "rate": 10, "list": "viridian_forest" }
}
```

Las listas se definen en `lists`. Ver `encounters.json` para ejemplos.

### 2. Crear mapa inicial (starter town)

1. Crea un mapa nuevo (mapa 1) con tileset de pueblo.
2. Coloca un NPC que dé el starter:
   ```
   ◆Plugin Command: PMZ_Menu learnMove partyIndex=0 move=tackle
   ◆Plugin Command: PMZ_Core givePokemon species=charmander level=5
   ◆Text: -, None, None
   :    Elegiste a Charmander!
   ```
3. Coloca un NPC rival con equipo predefinido (3 Pokémon level 5).

### 3. Configurar entrenador (`PMZ/trainers.json`)

```json
"rival_demo": {
  "name": "Rival Blue",
  "class": "Rival",
  "money": 100,
  "team": [
    { "species": "squirtle", "level": 5 },
    { "species": "pidgey", "level": 4 }
  ]
}
```

Llama con `startTrainer trainerId="rival_demo"`.

### 4. Centro Pokémon y Tienda

Coloca un objeto "Centro Pokémon" en el mapa. Evento:
```
◆Plugin Command: PMZ_Core openCenter
```

Tienda: `PMZ_Core openMart`. Items en stock definidos en `config.json > shop`.

### 5. TMs como recompensa

```
◆Plugin Command: PMZ_Menu giveTM tm=tm13 amount=1
◆Text: -, None, None
:    Recibiste TM13 (Ice Beam)!
```

El jugador lo usa desde la mochila → selecciona Pokémon → aprende el movimiento.

### 6. Evoluciones por piedra

En el mapa, coloca un NPC que regale piedras:
```
◆Plugin Command: PMZ_Core giveItem itemKey=firestone amount=1
```

El jugador la usa desde la mochila → selecciona Pokémon → evoluciona.

### 7. Guardar y publicar

1. Crea un evento "Save" en el mapa (RPG Maker nativo).
2. Asegúrate de que los 3 plugins estén activados en orden.
3. Build → Web/Windows.
4. Distribuye.

### 8. Branching por resultado de batalla (switches)

Los plugin commands de batalla aceptan args para prender switches según el resultado:

```
◆Plugin Command: PMZ_Battle startBattle
   - species: mewtwo
   - level: 70
   - winSwitch: 10      → enciende switch 10 si ganas
   - loseSwitch: 11     → enciende switch 11 si pierdes
   - catchSwitch: 12    → enciende switch 12 si capturas a Mewtwo
   - defeatSwitch: 13   → enciende switch 13 si derrotas a Mewtwo específicamente
   - defeatTarget: mewtwo
◆Conditional Branch: Switch [0010: Won] is ON
   ◆Text: -, None, None
   :     ¡Venciste a Mewtwo!
   ◆
: End
```

Los switches se limpian automáticamente al iniciar la siguiente batalla — no hay stale state. Para limpiar manualmente (sin empezar batalla): `PMZ_Battle resetBattleResult`.

**Uso avanzado (script call) en condiciones:**
- `PMZ.Battle.getOutcome() === 'won'` — true si la última batalla se ganó
- `PMZ.Battle.getResult().defeatedSpecies` — array de especies derrotadas en la última batalla
- `PMZ.Battle.getResult().capturedSpecies` — especie capturada (o null)

### Checklist de release v1.0

- [ ] Starter event funcional
- [ ] 1 ruta con 5+ encuentros salvajes
- [ ] 1 Centro Pokémon accesible
- [ ] 1 Tienda (Poke Mart)
- [ ] 1-2 NPCs entrenadores con `startTrainer`
- [ ] 1-2 NPCs que den items (Potion, Poké Ball)
- [ ] 1 TM como recompensa de gimnasio
- [ ] Save point accesible
- [ ] Texto introductorio / historia breve
- [ ] Beta testing por 1-2 personas

## Plugin Commands

| Plugin | Comando | Descripción |
|---|---|---|
| `PMZ_Core` | `startSafari` | Inicia Zona Safari |
| `PMZ_Core` | `openCenter` | Abre Centro Pokémon |
| `PMZ_Core` | `openMart` | Abre Tienda |
| `PMZ_Core` | `openBag` | Abre Mochila |
| `PMZ_Core` | `healParty` | Cura todo el equipo (en español) |
| `PMZ_Core` | `useSurf` | Surfea o baja del agua. Auto-detecta condiciones. Usar desde un evento "Show Choices" si quieres confirmación previa |
| `PMZ_Core` | `giveMoney`/`takeMoney` | Añade/quita dinero |
| `PMZ_Core` | `giveItem`/`takeItem` | Añade/quita objetos (itemKey, amount). Muestra mensaje configurable desde `config.json > textSettings > giveItemMsg/takeItemMsg` |
| `PMZ_Core` | `daycareDeposit`/`Withdraw`/`Check`/`PickupEgg` | Cría |
| `PMZ_Core` | `giveEgg` | Da un huevo de una especie (al equipo o PC). Args: species, steps (opcional, 0 = aleatorio 2560-3840), message (opcional, custom con {name} o vacío para usar el de `config.json > textSettings > giveEggMsg`) |
| `PMZ_Core` | `givePokemon` | Da un Pokémon al equipo/PC. Args: species, level. Si la party está llena, va al PC automáticamente |
| `PMZ_Menu` | `openParty` | Abre equipo |
| `PMZ_Menu` | `openSummary` | Abre resumen de un Pokémon |
| `PMZ_Menu` | `openPokedex` | Abre Pokédex |
| `PMZ_Menu` | `learnMove` | Enseña un movimiento a un Pokémon del equipo. Si tiene 4 (límite), abre `Scene_PMZ_MoveLearn` para elegir cuál olvidar. Args: partyIndex (0-5), move (key del movimiento) |
| `PMZ_Menu` | `giveTM` | Da un TM/MO al jugador. Args: tm (key, ej: "tm13"), amount (opcional, default 1) |
| `PMZ_Menu` | `openTrainerCard` | Abre tarjeta entrenador con grid 4×2 de medallas |
| `PMZ_Menu` | `openPC` | Abre PC (cajas de almacenamiento) |
| `PMZ_Menu` | `openCustomShop` | Tienda con precios y stock personalizados (12 entradas) |
| `PMZ_Battle` | `wildEncounterList` | Encuentro wild por lista de probabilidades (12 entradas). Acepta `winSwitch`/`loseSwitch`/`fleeSwitch`/`catchSwitch`/`defeatSwitch`/`defeatTarget` para prender switches según el resultado |
| `PMZ_Battle` | `startBattle` | Inicia combate wild (species, level). Acepta `winSwitch`/`loseSwitch`/`fleeSwitch`/`catchSwitch`/`defeatSwitch`/`defeatTarget` (0 = desactivado). Ej: si el rival es Mewtwo y quieres prender switch 13 al derrotarlo: `startBattle species=mewtwo level=70 defeatSwitch=13 defeatTarget=mewtwo` |
| `PMZ_Battle` | `startTrainer` | Inicia combate entrenador (trainerId). Si el entrenador tiene `"class": "Gym Leader"` y campo `badge`, al vencerlo se otorga la medalla automáticamente. Mismos switch args que `startBattle` |
| `PMZ_Battle` | `startDoubleWild` | Inicia combate doble wild (species1, level1, species2, level2). Mismos switch args que `startBattle` |
| `PMZ_Battle` | `startDoubleTrainer` | Inicia combate doble entrenador. Mismos switch args que `startBattle` |
| `PMZ_Battle` | `resetBattleResult` | Limpia el estado del último combate (outcome + switches). Útil si necesitas reiniciar la lógica entre batallas sin un `startBattle` previo |

## Configuración (`PMZ/config.json`)

```json
{
  "evolutionMode": "level",       // "level" | "stats"
  "captureMode": "weak",           // "weak" | "oneshot"
  "healOnDefeat": true,            // true = al perder teletransporta al último Centro Pokémon y cura el equipo
  "enableMechanics": true,         // true = permite mecánicas de combate (mega, primal, etc.)
  "equipSlots": 1,                 // slots de objeto que puede tener cada Pokémon
  "maxPartySize": 6,
  "battleMovesLimit": 4,
  "startingMoney": 3000,
  "spriteStyle": "auto",           // "auto" | "bw" | "frlg"
  "martItems": [...],
  "textSettings": {
    "giveItemMsg": "¡Has recibido {item} x{count}! Se ha añadido a la mochila.",
    "takeItemMsg": "Se ha quitado {item} x{count} de la mochila.",
    "giveEggMsg": "Recibiste un huevo de {name}!",
    "giveEggPcMsg": "El huevo de {name} fue enviado al PC porque tu equipo esta lleno.",
    "eggCrackingMsg": "¡El huevo se esta agrietando!",
    "eggHatchedMsg": "¡{name} salio del huevo!"
  }
}
```

## Estado vs Pokémon Essentials (RMXP)

| Mecánica | PE | PMZ | Estado |
|---|---|---|---|
| Batalla 1v1 | ✅ | ✅ | 100% |
| Batalla doble 2v2 | ✅ | ✅ | 100% |
| Movimientos (datos) | ✅ 900+ | ✅ **169** (+4 clima: Danza Lluvia, Día Soleado, Tormenta Arena, Granizo) | Añadir JSON |
| **Efectos de movimiento** | ✅ 100+ | ✅ **63** (+4 weather: rain, sun, sandstorm, hail) | **~80%** |
| **Habilidades** | ✅ 300+ | ✅ 41 + orden por prioridad | **100%** |
| **Clima** | ✅ Completo | ✅ Sol, lluvia, tormenta, granizo + daño residual + inmunidad + movimientos para invocarlos | **100%** |
| **Día/Noche** | ✅ | ✅ Tintado automático de mapa | **100%** |
| Objetos retenidos | ✅ 100+ | ✅ 18 + berries + multi-slot configurable | **100%** |
| **EV/IV system** | ✅ Completo | ✅ EV training post-victoria, IV gen, caps 255/510 | **100%** |
| **Naturaleza** | ✅ ±10% stats | ✅ 25 naturalezas | **100%** |
| **Género** | ✅ | ✅ Ratio por especie, ♂/♀ en UI | **100%** |
| **Felicidad** | ✅ | ✅ Por caminar, evolución por happiness | **100%** |
| Estados | ✅ 8 | ✅ 6 (poison, burn, sleep, freeze, paralyze, confuse) | **80%** |
| **Status pueden KO** | ✅ | ✅ | **100%** |
| **EXP compartida entre participantes** | ✅ | ✅ 1.0× killer / 0.5× otros, EVs al killer | **100%** |
| **Battle result state (script + switches)** | ✅ | ✅ `getOutcome()` + 5 switch args + defeat target | **100%** |
| Captura | ✅ Completo | ✅ + modo one-shot configurable | **100%** |
| **Evolución** | ✅ level, stone, trade, time, happiness, location, move, beauty, item, gender | ✅ Todos + **modo stats** (oculta nivel) | **100%** |
| **Cría** | ✅ egg moves, IV inherit, ability inherit | ✅ egg moves, IV inherit (3 stats), ability inherit (80/20), Everstone | **100%** |
| Safari Zone | ✅ | ✅ | **100%** |
| MOs campo | ✅ | ✅ eventos MZ requeridos | **100%** |
| **Pokédex** | ✅ búsqueda, área, formas | ✅ búsqueda, área, iconos 28x64, marcadores visto/capturado, lista 151 | **95%** |
| **Menú resumen** | ✅ 5 pestañas | ✅ **5 pestañas** (Info, Stats con barras, Moves, IV/EV, Data) | **100%** |
| **Animaciones** | ✅ Motor completo | ✅ Via `Sprite_Animation` nativo MZ + fallback por tipo | **Nuevo: 80%** |
| **Sistema crítico** | ✅ | ✅ 6.25% base, 1.5x, Focus Energy duplica | **100%** |
| **Selección objetivo objetos (doble batalla)** | ✅ | ✅ `_partyWindow` para curas/boost, `_targetWindow` para captura | **100%** |
| **Sprites** | ✅ empaquetados | ✅ Carga desde BW/FRLG con fallback configurable | **100%** |
| Mapas/Eventos | ✅ Incluidos | ❌ Game designer | N/A |

## Veredicto

PMZ es un **motor al ~80%** del total de las mecánicas de Pokémon Essentials (el ~20% restante es battle depth — hazards/terrain/switch mid-battle/items in battle — y AI competitivo). Las mecánicas base —naturaleza, EVs, IVs, clima, día/noche, género, felicidad, evolución extendida, cría con egg moves, captura one-shot, Pokédex con búsqueda, doble batalla funcional (incluido trainer send-out slot-aware), 63 efectos de movimiento, animaciones, críticos, tracking de batalla, EXP compartida, status KO con Sturdy semantics correctas, battle result switches, sprites desde BW/FRLG— **ya están implementadas y configurables desde JSON**.

Lo que lo separa de PE ahora:

1. **Battle depth** (hazards, terrain, switch mid-battle, items in battle, +30 status) — v0.9.9
2. **Más efectos de movimiento** (~40 efectos por implementar: two-turn attacks, semi-invulnerable, etc.)
3. **Más habilidades** (~260 por añadir a JSON, 15+/81 implementadas)
4. **AI competitivo** (actualmente scoring básico)
5. **Contenido del game designer** (mapas, eventos, animaciones de MZ)

Para el game designer: con los 3 plugins + 11 JSONs + sprites/sonido en las rutas correctas, ya tienes un juego Pokémon funcional con las mecánicas base completas de PE. **Sin escribir código.**

## Problemas Solucionados (Bugfixes)

| Issue | Solución |
|---|---|
| **Tarjeta Entrenador: TypeError** | Reemplazado `Window_Selectable` por `Window_Base` + `Window_Command` "Volver" |
| **Resumen en blanco** | Corregido orden de creación de ventanas, eliminado try-catch que ocultaba errores |
| **Resumen congelado al cambiar pestaña** | `_tabWindow.activate()` añadido en todos los `show*()` después de seleccionar pestaña |
| **Mochila: filtros solapados** | `Window_PMZ_BagFilter` rediseñado: 7 columnas horizontales, y=48. Filtro se oculta tras seleccionar |
| **Menú principal: TypeError al cancelar** | Restaurado `onCancel` faltante con `SceneManager.pop()` |
| **Batalla: TypeError en animación** | `playMoveAnimation()` corregido: pasa Array `[targetSprite]` y `$dataAnimations[animId]` data object |
| **Batalla: enemigo no atacaba** | Root cause: TypeError en `playMoveAnimation()` durante enemy turn. Resuelto + añadido guard `_enemyStep` |
| **Party: refresh no se disparaba** | `$gameTemp._pmzPartyRefresh` flag seteado/consumido en party, bag, item use, equip |
| **PC: congelado tras depositar/retirar** | Command window auto-shown después de cada operación |
| **WildEncounterList: sin encuentro** | Probabilidades son % directo sobre 100. Suma < 100 = posibilidad de no encuentro |
| **Mega evolución: sprite no cambiaba** | Sistema genérico `PMZ.Battle.Mechanics` creado. Mega evolución ahora delega en él. Soporta `_formSuffix` para sprites/iconos |
| **Mega evolución hardcodeada** | Migrada a `mechanics.json` + `PMZ.Battle.Mechanics`. Cualquier mecánica custom (primal, ultra, formas) se añade solo con JSON |
| **Dinero de entrenador: bug** | `$gamePMZ.gainMoney()` no existe → corregido a `$gamePMZ.addMoney()`. Usaba `tData.reward` → corregido a `tData.money` |
| **Líder de gimnasio: sin medalla** | Añadido campo `badge` a cada líder en `trainers.json`. Al vencerlos, otorga la medalla automáticamente + muestra mensaje |
| **Equip freeze (Scene_PMZ_Party)** | Ventanas de equipo/desequipar/objeto se crean una vez en `create()` y se reutilizan con `hide()`/`show()` en vez de crear instancias cada vez |
| **Item-use return bug** | `onItemOk()` ahora activa `_commandWindow` antes de `SceneManager.push(Scene_PMZ_ItemUse)` para que el menú responda al volver |
| **Damage calc: hold items ignorados** | `calcDamage()` ahora llama a `PMZ.HoldItems.modifyAttack()` para que Choice Band/Specs, Life Orb y type boost items funcionen |
| **Flee freeze (segunda huida)** | `updateFlee()` ahora llama a `trainerEndBattle()` para limpiar estado de batalla (`_wildPokemon`, `_playerPokemon`, mecánicas) igual que victory/defeat |
| **Party selection freeze (batalla)** | Eliminado `_waitCount` al seleccionar el mismo Pokémon o uno debilitado en `onPartyOk()` |
| **Mega sprite no persistía al huir** | `PMZ.Battle.Mechanics.clearAll()` se ejecuta en `trainerEndBattle()` para restaurar forma base al terminar el combate |
| **Mega stats permanentes** | `Mechanics.activate()` guarda stats/tipos originales en `_mechanicBackup` antes de modificar; `clearAll()` los restaura |
| **Congelado al seleccionar mismo Pokémon en batalla (Party)** | `processOk()` de `Window_Selectable` llama a `deactivate()` antes del handler; añadido `_partyWindow.activate()` en los early returns de `onPartyOk()` |
| **Doble batalla: congelado al seleccionar objetivo** | `_targetWindow.update()` faltaba en el loop principal de `Scene_PMZ_Battle.update()` — la ventana nunca procesaba input OK/Cancel |
| **Doble batalla: victoria prematura** | Todos los checks de victoria ahora usan `allEnemiesFainted()` que verifica ambos enemigos |
| **Doble batalla: cola pisaba `_playerPokemon`** | `_executeNextAction()` ahora usa `_currentAttacker`/`_currentTarget` temporales en vez de modificar `PMZ.Battle._playerPokemon`/`_wildPokemon` |
| **Doble batalla: `showFight()` mostraba siempre moves del Pokémon 1** | `showFight()` y `onFightOk()` detectan si `_playerAction` ya está seteado y usan `_playerPokemon2` para el segundo slot |
| **Doble batalla: mecánicas por slot** | `setMoves(moves, pkmn)` recibe el Pokémon; `activateMechanic()` usa `_getTargetSprite`/`_getTargetHP`; mecánicas marcan `{ _mechanic: true }` en la cola |
| **Doble batalla: objetos curativos/potenciadores** | `onBagOk()` almacena `_itemTargetPending` y muestra `_partyWindow` para elegir el Pokémon objetivo. `onPartyOk()` ejecuta `useHealItemOn()`/`useBattleItemOn()` sobre el seleccionado, refrescando su HP con `_getTargetHP(target)`. Cancelar retorna a la bolsa |
| **Doble batalla: captura con Poké Ball** | `onBagOk()` almacena `_captureTargetPending` y reutiliza `_targetWindow` para elegir qué enemigo capturar. `tryCapture(key, data, target)` recibe el objetivo explícitamente. Cancelar retorna a la bolsa |
| **Derrota: teletransporte al Centro Pokémon** | `checkDefeat()` y el check de "no Pokemon" setean `_defeatOccurred`. `updateEndBattle()` verifica `PMZ.Config.healOnDefeat()` y si está activo, usa `$gamePlayer.reserveTransfer()` al último centro guardado + `PMZ.Party.healAll()`. Configurable desde `config.json` |
| **Movimientos de clima añadidos** | `raindance`, `sunnyday`, `sandstorm`, `hail` añadidos a `moves.json` (IDs 166-169). `applyMoveEffects()` maneja los efectos `weather_rain/sun/sandstorm/hail` llamando a `PMZ.Weather.set()` + mensaje. `_applyWeatherDamage()` actualizado para doble batalla (todos los Pokémon). `_endTurnWeather()` eliminado (lógica inline duplicada) |
| **Pokédex: detección automática trainer** | `startTrainer()` ahora llama a `PMZ.Pokedex.registerSeen()` para cada Pokémon del equipo del entrenador al iniciar combate |
| **Pokédex: iconos y marcadores** | `Window_PMZ_PokedexList.drawItem()` muestra icono 28x28 + marcador (★/●/○) + ID + nombre. Detail window muestra icono 64x64 + estado (Capturado/Visto) + tipos + descripción |
| **Pokédex: registrar captura al recibir Pokémon** | `addToPartyOrPC()` ahora llama a `PMZ.Pokedex.registerCaught()` al añadir un Pokémon al equipo o PC, así los Pokémon regalados por NPCs (vía `givePokemon` plugin command) aparecen como capturados en la Pokédex |
| **Guardería: huevo se perdía si party llena** | `daycarePickupEgg` ahora usa `addToPartyOrPC()` para enviar el huevo al PC si la party está llena, con mensaje informativo |
| **Guardería: notificación de eclosión** | `Game_Player.increaseSteps` ahora añade `$gameMessage.add('¡X salio del huevo!')` cuando un huevo eclosiona; también se setea `$gameTemp._pmzEggHatchedName` por si la game UI lo quiere leer |
| **Guardería: lógica Everstone rota** | `produceEgg` antes asignaba `father.nature` por default y luego lo reasignaba. Ahora: solo el padre con Everstone pasa su naturaleza; si ninguno tiene, se queda la naturaleza aleatoria |
| **Guardería: código muerto abilitySlot** | Línea `var abilitySlot = Math.random() < 0.8 ? 0 : 0;` siempre asignaba 0. Removida |
| **Guardería: return type inconsistente en hatchCheck** | Antes retornaba `false` si no era huevo, ahora retorna `{ hatched: false }` uniformemente |
| **Plugin command `giveEgg`** | Nuevo: `giveEgg species="charmander" steps="0"` — crea un huevo y lo añade al equipo/PC. Helper `PMZ.Daycare.createEgg(species, hatchSteps)` reusable |
| **Huevos: mensajes personalizables** | Añadidos 4 mensajes a `config.json > textSettings`: `giveEggMsg`, `giveEggPcMsg`, `eggCrackingMsg`, `eggHatchedMsg`. Todos usan `{name}` para el nombre de la especie. `giveEgg` plugin command acepta `message` arg para override por evento |
| **Eclosión: registro automático en Pokédex** | Al eclosionar un huevo, `PMZ.Pokedex.registerCaught()` se llama con la especie, marcando el Pokémon como capturado/visto en la Pokédex |
| **Aprendizaje de movimientos: cambio por elección** | `learnNewMoves` antes hacía `p.moves.shift()` silencioso al llegar al límite. Ahora retorna `{learned, pending}` y los pendientes pueden resolverse vía `Scene_PMZ_MoveLearn`. `replaceMove(p, idx, newMove)` y `moveLimit()` añadidos como helpers. Plugin command `learnMove partyIndex=0 move=flamethrower` lo activa |
| **Captura con party llena: Pokémon se perdía** | `_onCaptureYesNo` usaba `PMZ.Party.add()` que retorna `false` silenciosamente al estar llena la party, perdiendo el Pokémon. Ahora usa `addToPartyOrPC()`: si hay espacio va al equipo, si no va al PC con mensaje "fue enviado al PC" |
| **Inconsistencia `maxPartySize` entre funciones** | `addToPartyOrPC` chequeaba `party.maxSize \|\| 6` (propiedad inexistente en el Array, siempre caía a 6), mientras que `PMZ.Party.add/isFull` leían `config.json > maxPartySize`. Con `maxPartySize: 3` o `: 12`, la función ignoraba el config. Ahora las 3 referencias leen `PMZ.Data.configValue('maxPartySize')` consistentemente |
| **Evolución/breeding solo miraba slot 0** | `Evolution.checkItem` y `Daycare.produceEgg` solo chequeaban `heldItems[0]`. Con `equipSlots > 1`, un Everstone en slot 1+ no se detectaba para heredar naturaleza en cría. Ahora ambas iteran el array completo con `indexOf()` |
| **Bayas: data duplicada entre JSON y JS** | `PMZ.Berries._data` tenía hardcoded `{cheri, chesto, pecha, ...}` mientras `items.json` ya tenía los mismos datos en `cheriberry`, `chestoberry`, etc. con campos `berryCure`/`berryHeal`. La data JSON se ignoraba. Refactorizado: bayas se leen 100% de `items.json` (`berryCure`, `berryHeal`, `berryHealPercent`, `berryHealPp`, `berryThreshold`, `berryConfuses`). El campo `_legacyData` se mantiene solo como fallback para berries custom en JS |
| **Hold items: branches hardcoded por nombre** | `modifyAttack`/`speedMultiplier`/`afterAttack` usaban `if (data.effect === 'choice_band')`, `=== 'choice_specs'`, `=== 'choice_scarf'`. Ahora todos comparten `effect: "choice"` y se diferencian por `data.stat` (`attack`/`spAttack`/`speed`). La data en `items.json` se simplificó, el código se redujo de 3 branches a 1 |
| **4 hold items en JSON pero ignorados por el código** | `quick_claw`, `kings_rock`, `focus_band`, `bright_powder` estaban en `items.json` con `chance`/`flinchChance`/`evasionMult` pero el código no los aplicaba. Ahora: Quick Claw da first-strike (20%) en la cola; King's Rock aplica flinch (10%) al objetivo; Focus Band salva del KO con 1 HP (10%); Bright Powder multiplica la evasión (1.1x). Todo data-driven desde JSON |
| **Accuracy de movimiento ignorada** | El campo `accuracy` en `moves.json` no se chequeaba — los movimientos siempre acertaban. Añadido `PMZ.Battle.checkHit(attacker, defender, moveData)` que usa `move.accuracy` + accuracy/evasion stat stages + Bright Powder evasion mult + No-Guard ability. Aplicado en player attack y enemy attack. Ahora movimientos de 70 acc fallan 30%, etc. |
| **Never-miss flag nunca se copiaba al Pokémon** | 5 lugares creaban moves con `accuracy: md.accuracy \|\| 100`, lo cual rompía el `accuracy: 0` (Swift era tratado como 100%). Ahora todos los call sites usan `md.accuracy !== undefined ? md.accuracy : 100` y copian también `neverMiss: !!md.neverMiss`. Aplicado en `assignMoves`, `learnNewMoves`, `replaceMove`, `gainExp/level-up`, `learnMove` plugin command, `Transform`, `Mimic`, `createEgg moves` |
| **`accuracy: 0` no distinguía never-miss de 100%** | Swift estaba como `accuracy: 100` aunque el canon dice que ignora evasión. Añadido flag `neverMiss: true` en JSON. `checkHit` ahora chequea `moveData.neverMiss === true` **antes** del cálculo, y también acepta `accuracy: 0` como legacy. Swift actualizado: `{"accuracy": 0, "neverMiss": true}`. Para añadir Aerial Ace, Shock Wave, Vital Throw, etc. solo se necesita `{"effect": "...", "neverMiss": true}` en moves.json |
| **Magical Leaf no estaba nunca** | Move Gen 2 añadido a `moves.json` (id 176, Grass, 60 BP, special, `neverMiss: true`, accuracy 0) — útil como "never-miss" example de movimiento de daño puro. Total ahora 176 moves |
| **40 habilidades huérfanas en `abilities.json`** | 40 abilities estaban en JSON (`sandveil`, `rivalry`, `magicguard`, `tintedlens`, `sturdy`, `filter`, `moldbreaker`, `adaptability`, `sniper`, `technician`, `reckless`, `ironfist`, `rockhead`, `soundproof`, `scrappy`, `sturdy`, `shellarmor`, `magicguard`, `swift_swim`, `cloud_nine`, `overcoat`, `hydration`, `chlorophyll`, etc.) sin lógica en `PMZ.Abilities`. Añadidas las 40 entries (total ahora 81) y verificado que no haya huérfanas |
| **Ability logic no implementada en código** | 15+ abilities ahora funcionales en `calcDamage`, `Status.tick`, `_applyWeatherDamage`, `_processLeechSeed`, `_processBindDamage`: `thick_fat` (0.5x fire/ice), `filter`/`solid_rock` (0.75x super-efectivo), `tinted_lens` (2x super-efectivo), `adaptability` (STAB 1.5→2x), `sniper` (crit 1.5→2.25x), `technician` (1.5x moves ≤60 BP), `reckless` (1.2x recoil moves), `iron_fist` (1.2x punch), `mold_breaker` (bypass type_immunity/absorb/levitate), `soundproof` (bloquea sound moves), `scrappy` (normal/fighting hits ghost), `sturdy` (sobrevive KO con 1 HP), `shell_armor`/`battle_armor` (no crits), `rock_head` (no recoil), `magic_guard` (no daño indirecto: poison/burn/weather/leech/bind/confusion-self), `cloud_nine` (cancela weather), `swift_swim`/`chlorophyll` (speed ×2 en rain/sun), `sand_rush`/`slush_rush` (speed ×2 en sandstorm/hail), `hydration` (cura status en rain), `overcoat`/`safety_goggles` (immune weather) |
| **Nature system: solo texto en summary** | `PMZ.Pokemon._natureMods` ya tenía los 25 natures y `natureModifier` aplicaba 1.1/0.9 en `calculateStats`, pero el visual en summary era solo el nombre. Ahora el tab "Info" del summary muestra `↑Atk`/`↓Vel` con colores verde/rojo al lado del nombre, y el texto incluye los modificadores. Helper `PMZ.Pokemon.natureUpDown(nature)` añadido para integraciones |
| **Evolution stones incompletos** | Solo 5 stones (Fire/Water/Thunder/Leaf/Moon) en `items.json`. Añadidos 4 más: `sunstone` (35), `duskstone` (36), `dawnstone` (37), `shinystone` (38). Total ahora 9 evolution stones. Los nuevos son para evoluciones Gen 2-4 — sin efecto en este proyecto (solo Gen 1), pero quedan listos si se expande el Pokédex |
| **TM system inexistente** | No había TMs en `items.json`. Implementado el sistema completo: 50 TMs (Gen 1-3 style) + 5 HMs ya existentes (Surf, Cut, Fly, Strength, Flash) + handler en `PMZ.Items.useItem` que enseña el movimiento al Pokémon objetivo. Si el Pokémon tiene slot libre, aprende directo; si está lleno, abre `Scene_PMZ_MoveLearn` y solo consume el TM al olvidar. Helpers añadidos: `PMZ.Pokemon.canLearn(p, moveKey)` (chequea level-up, egg moves, y `tmMoves` array con fallback por tipo si no está definido), `PMZ.Pokemon.teachMove(p, moveKey)` (centraliza la lógica de enseñar). Plugin command `giveTM tm="tm13" amount="1"` para entregar TMs como recompensa |
| **TMs referenciaban moves inexistentes** | 29 TMs apuntaban a moves Gen 2-4 que no están en `moves.json`. Redirigidos a alternativas existentes: TM01→submission, TM02→slash, TM03→watergun, TM04→meditate, TM08→growth, TM09→razorleaf, TM10/TM40→swift, TM12→screech, TM17→barrier, TM19→megadrain, TM20→mist, TM21→rage, TM23→bite, TM27→doubleedge, TM30→nightshade, TM31→seismictoss, TM34→thundershock, TM36→sludge, TM39→rockthrow, TM41→disable, TM42→takedown, TM45→charm, TM46→payday, TM47→wingattack, TM48→transform, TM49→thief, TM50→fireblast. 3 moves nuevos añadidos a `moves.json` (charm, secretpower, thief) para cubrir los huecos |
| **Filtro mochila sin categoría TMs/MO** | El filtro horizontal tenía 8 columnas (Todos/Bolas/Medicina/Bayas/Equipar/Campo/Evol/Objetos). Añadida categoría "TMs" entre "Campo" y "Evol", "Objetos" renombrado a "Otros". `maxCols` actualizado a 9. Ahora los 50 TMs + 5 HMs aparecen en su propia categoría y también en "Todos" |
| **`learnMove` plugin command duplicaba lógica de inserción** | El command tenía su propio código de insert move en vez de delegar a un helper central. Refactorizado para usar `PMZ.Pokemon.teachMove(p, moveKey)` que retorna `{success, learned, needReplace, msg}`. Misma lógica que usa el item-use path, evitando divergencia futura |
| **HM Surf: no había integración overworld** | `hmsurf` existía como item y enseñaba el movimiento, pero el jugador no podía surfear en el mapa. Implementado `PMZ.Overworld` con `isOnWater()`, `hasSurfPokemon()`, `isSurfing()`, `startSurf()`, `endSurf()`. Usa el montaje nativo de MZ (`getOnVehicle`/`getOffVehicle`) para el vehículo configurado en Database → Sistema → Imágenes de vehículos. El jugador da un paso adelante, el sprite se oculta y reaparece al bajar. Velocidad configurable (`surfSpeed`) y opción de usar Barco en vez de Bote (`surfVehicle`). Auto-trigger en `Game_Player.checkEventTriggerThere` con auto-dismount. Plugin command `PMZ_Core useSurf` para usar desde un evento con Show Choices. Config flag `disableAutoSurfPrompt` en `config.json` |
|:---|---|
| **Surf: "Aqui no hay agua" estando frente al agua** | `isOnWater()` chequeaba la tile del jugador en vez de la tile de enfrente. Cambiado a `roundXWithDirection` para detectar el agua correctamente |
| **Huevo: error `undefined.png` al abrir menú** | `PMZ.Icons.getBitmap` no manejaba `id: null/undefined` de los huevos. Añadido `if (id == null) id = 'egg'` para cargar `egg.png` |
| **Pokédex: congelada al seleccionar un Pokémon** | `Window_Selectable.processOk()` llama `deactivate()` nativamente, dejando la lista inactiva sin responder a input. `PokedexList.processOk()` overridden para omitir el `deactivate()` |
| **Huida fallida: juego congelado** | `tryFlee()` cambiaba a `_state = 'opponentAttack'` sin ocultar la ventana de comandos. Al volver a `playerCommand`, `updatePlayerCommand()` no detectaba el cambio y la ventana quedaba desactivada. Añadido `_cmdWindow.hide()` en ambos branches de `tryFlee()` |
| **Pokémon moves duplicados al evolucionar** | `evolve()` no limpiaba `p.moves = []` antes de `assignMoves`, duplicando moves del nivel base. `assignMoves` ahora tiene guard `alreadyHas` en ambos code paths |
| **15 trainer move typos corregidos** | nightbash→nightslash, dizzywhirl→teeterdance, shadowpunch añadido a moves.json |
| **8 badges Hoenn añadidos** | stone→rain en badges.json — 24 medallas total (8 Kanto + 8 Johto + 8 Hoenn) |

## PMZ Editor (`PMZ_Editor.html`)

Editor visual autónomo para todos los archivos JSON del proyecto. Se abre directamente en el navegador sin servidor.

**Características:**
- **Carga por carpeta** — selecciona la carpeta raíz del proyecto, carga todos los JSON vía File System Access API
- **Pestañas**: Pokémon, Movimientos, Objetos, Habilidades, **Mecánicas**, Entrenadores, Encuentros
- **Pokémon**: tarjetas visuales con sprite (carga lazy desde BW/), tipos, stats con barras, habilidades, movimientos por nivel, evoluciones
- **Movimientos**: tabla editable con tipo, categoría, poder, precisión, PP, efecto
- **Objetos**: tabla editable con tipo, precio + columna "Efecto/Mecánica" que muestra qué mecánica activa cada objeto (verde si vinculado). Modal de edición con selector de mecánica + **campos de transformación** (`megaSuffix`, `megaTo`, `megaTypes`) que aparecen al vincular mega/primal
- **Mecánicas** (`mechanics.json`): tabla con clave, nombre, trigger, stat boost, stats, sprites/icono, objetos vinculados. Modal de edición con todos los campos (trigger, statBoost, stats checkboxes, overrideTypes, suffixField, suffixSprite/icon, descripción, mensaje)
- **Habilidades**: tabla editable con hook de activación
- **Entrenadores**: modal de edición con pokémon/movimientos/niveles
- **Encuentros**: vista de zonas y especies
- **Búsqueda** en tiempo real por nombre/clave
- **Paginación** (50 ítems por página)
- **Guardar** — escribe los cambios directamente a los archivos
- **Exportar** — descarga como ZIP
- **Diseño oscuro** minimalista con estadísticas en vivo en la barra lateral
- **Sprites**: carga lazy uno a uno desde `img/enemies/Black-White/BW/`

**Bugfixes aplicados al editor:**
| Issue | Solución |
|---|---|
| **Ruta duplicada `PMZ/PMZ/pokemon.json`** | `_rj()` ahora recibe `dir` directamente en vez de concatenar `dir.name` |
| **AsyncIterator roto en sprite loading** | `sub.values()` no es un Promise; reemplazado con función `next()` recursiva |
| **Sprite placeholder desaparecía al fallar** | `img.onerror` ahora limpia URL creada pero no remueve el placeholder |
| **Tablas ilegibles** | `td` ahora con `color:var(--tx)` explícito, inputs con fondo `var(--cd)` y borde, números centrados y bold |
| **Cards Pokémon: inputs de nivel y evolución poco visibles** | Labels "Lv"/"Item" en color accent, inputs con fondo/borde, espaciado mejorado |
| **Pestaña Mecánicas añadida** | Tabla con clave, nombre, trigger, stat boost, stats, sprites/icono, objetos vinculados. Modal de edición con todos los campos |
| **Objetos vinculados a mecánicas** | Columna "Efecto / Mecánica" en la tabla de objetos. Al hacer clic en un objeto se abre modal para elegir qué mecánica activa (mega, primal, etc.) con selector de `triggerItemEffect` |
| **Cuerda Huida (Escape Rope) usable en batalla** | Nuevo handler en `onBagOk()` para `effect: 'escape'`: consume el item y huye del combate (excepto vs entrenadores). Filtro `showBag()` ampliado para mostrar items con `effect: 'escape'` independientemente de su tipo. En overworld: ahora teletransporta al último Centro Pokémon + cura al equipo |
| **Pokédex: celda vacía si no se ha visto el Pokémon** | Cuando `!seen`, el detail window retorna temprano y solo muestra '???' — no intenta cargar icono ni dibujar datos del Pokémon no avistado |
| **Tienda: freeze en buy path** | `Scene_PMZ_Shop.onItemOk` ahora llama `_listWindow.activate()` en TODOS los paths de compra (exitoso, sin stock, sin dinero, item inválido). Mismo patrón que el fix de Pokédex: `processOk()` desactivaba nativamente y la ruta de compra no reactivaba. Venta delega a `onSell()` que sí reactiva |
| **Status (poison/burn/confusion) inmortalizaban al Pokémon** | `PMZ.Status.tick` aplicaba el daño con `Math.max(1, ...)` que forzaba HP mínimo a 1 — un Pokémon con 1 HP y quemado/envenenado nunca podía morir, solo se quedaba en 1 HP para siempre. Cambiado a `Math.max(0, ...)` y agregados los hooks `PMZ.HoldItems.surviveKO()` y `PMZ.Abilities.preventKO()` después del daño para que Sturdy/Focus Band/Focus Sash sigan salvando con 1 HP |
| **EXP solo iba al último Pokémon en el campo** | Cualquier participante anterior (los que entraron al campo y se fueron por switch o KO) no recibía EXP. Sistema de tracking de participantes agregado a `PMZ.Battle` (`_participants`/`addParticipant`/`getParticipants`), hooks en los 6 puntos donde un Pokémon del jugador entra al campo (startWild/StartTrainer/StartDoubleWild/StartDoubleTrainer/onPartyOk/checkDefeat). Distribución: 1.0× al killer, 0.5× a otros participantes vivos, 0 a fainted/no-participant. EVs solo al killer. Queue unificado `_pendingMoveLearns` para manejar level-ups múltiples con `Scene_PMZ_MoveLearn` |
| **No había forma de branch en eventos según el resultado de batalla** | Plugin commands de batalla aceptaban solo args del combate, sin output al game state. Añadidos 6 args a `startBattle`/`startTrainer`/`startDoubleWild`/`startDoubleTrainer`/`wildEncounterList`: `winSwitch`/`loseSwitch`/`fleeSwitch`/`catchSwitch`/`defeatSwitch` (todos `@type switch`, 0 = desactivado) + `defeatTarget` (string, e.g. `"mewtwo"`). State layer en `PMZ.Battle` con `_result`/`_resultSwitches`/`_defeatedThisBattle`/`_battleInitialSpecies`. `applyResultSwitches` limpia los switches configurados antes de prender el correcto (sin stale state entre batallas). Nuevo plugin command `resetBattleResult` para limpieza manual. API JS: `getOutcome()`/`getResult()`/`clearResult()` |
| **3 typos en pokemon.json referenciaban moves inexistentes** | `furysattack` (doduo/dodrio) → `furyattack`; `takeedown` (tauros) → `takedown`; `megaplunch` (kangaskhan) → `megapunch`. 0 invalid move refs ahora |
| **3 moves faltantes en moves.json** | `magnitude` (id 173, ground 80 BP), `powdersnow` (id 174, ice 40 BP freeze_chance), `ancientpower` (id 175, rock 60 BP) añadidos. Total ahora 175 moves |
| **pokemon.json muy verboso (7889 líneas / 121 KB)** | Reformat a single-line arrays y objects para los campos no-canon (moves, types, abilities, eggGroups, baseStats, evYields). 58% reducción de líneas, 24% reducción de tamaño. 3291 líneas / 91.5 KB. JSON válido, cobertura de campos intacta |
| **Wild HP mostrando "??" en batalla** | `Window_PMZ_WildHP.refresh()` (PMZ_Battle.js línea 630) leía `p.currentHp` y `p.maxHp` sin validar — si un Pokémon salvaje era creado sin estos campos (p. ej. datos incompletos del JSON), el cálculo `curHp / maxHp` daba `NaN` y se renderizaba como "??". Añadido defensive guard: `var curHp = (typeof p.currentHp === 'number' && !isNaN(p.currentHp)) ? p.currentHp : 0; var maxHp = (typeof p.maxHp === 'number' && !isNaN(p.maxHp) && p.maxHp > 0) ? p.maxHp : 1;`. Aplica también a los slots de doble batalla |
| **Sturdy salvaba de quemadura/veneno en 1 HP** | Bug grave: `PMZ.Abilities.preventKO()` se llamaba desde `Status.tick` (poison/burn) y desde el confusion self-hit, así que un Pokémon con Sturdy a 1 HP recibía Quemadura y se "salvaba" con 1 HP por Sturdy — sin posibilidad de morir de status. **Fix:** Sturdy/Focus Band/Focus Sash hooks eliminados de `Status.tick` (PMZ_Core.js: poison línea 660, burn línea 678, confusion línea 724). Sturdy reactivado solo en attack flow con `wasFullHp` requirement: `PMZ.Abilities.preventKO(target, wasFullHp)` ahora requiere `wasFullHp === true` (capturado como `wasFullHp1`/`wasFullHp2` ANTES del daño en PMZ_Battle.js líneas 2111/2332). Resultado: status siempre puede KO, Sturdy solo salva de attacking moves y solo si el target estaba a full HP |
| **Oponente atacaba varias veces por turno (Leech Seed/Bind end-of-turn)** | Los efectos end-of-turn (weather, leech seed, bind, bide) en `updateOpponentAttack` step 3 terminaban con `break;` sin reasignar `this._state` — quedaba en `'opponentAttack'` con `_enemyStep=0`, así que el frame siguiente el oponente "atacaba" otra vez con un step 0 (ataque vacío) antes de que la cola se re-ejecutara. **Fix:** nuevo helper `_resolveEndTurnState()` (PMZ_Battle.js líneas 1663-1686) que decide el próximo state tras end-of-turn: `trainerSendOut` (trainer battle + enemigos fainted), `victory` (wild + enemigos fainted), `defeat` (player fainted), o `playerCommand` (sino). Aplicado a weather/línea 2424, leech seed/línea 2452, bind/línea 2464, bide/línea 2476 |
| **Trainer send-out: nueva variable de timer** | `updateTrainerSendOut` decrementaba `this._trainerNextTimer` (inexistente) en vez de `this._enemyNextTimer` — el handler nunca disparaba, y el segundo Pokémon del trainer nunca salía. Renombrado en PMZ_Battle.js línea 3454-3456. La variable la setean los triggers al detectar fainted (líneas 2184, 2209, 2403) |
| **Trainer battle: victoria prematura con segundo Pokémon vivo** | `updatePlayerAttack` step 3 chequeaba `if (!target \|\| PMZ.Pokemon.isFainted(target))` en CADA step, no solo al inicio. Cuando step 2 mataba al target y step 3 corría con `target` ya fainted, la condición `allEnemiesFainted()===true` (asumía erróneamente que ambos enemigos estaban KO) se cumplía y forzaba transición a `'victory'` ANTES de que el switch de case 3 evaluara `trainerSendOut`. **Fix:** el early fainted check ahora solo se ejecuta cuando `this._attackStep === 0` (línea 2045-2052). Mismo fix preventivo aplicado a `updateOpponentAttack` con `this._enemyStep === 0` (línea 2242-2245) |
| **Battle result switches no se activaban** | `applyResultSwitches` usaba `$gameSwitches._data[id] = true` — pero `_data` empieza como `[]` (length 0), por lo que `id < $.length` siempre era false y el switch nunca se seteaba. **Fix:** reemplazado por `$gameSwitches.setValue(id, true)` (PMZ_Core.js), que sí valida con `$dataSystem.switches.length`. Ahora win/lose/flee/catch/defeat switches se prenden correctamente tras la batalla |
| **`defeatTarget` se perdía entre batallas** | `setBattleSwitches` copiaba `winSwitch`/`loseSwitch`/etc. al nuevo `_resultSwitches` pero NO copiaba `_defeatTargetKey`, por lo que `applyResultSwitches` nunca encontraba el target a matchear. **Fix:** añadido `if (sw._defeatTargetKey !== undefined) { this._resultSwitches._defeatTargetKey = sw._defeatTargetKey; }` para preservar el string del target entre batallas |
| **`startDoubleTrainer` plugin command: llamaba a `startTrainer` (1v1)** | El plugin command `startDoubleTrainer` (PMZ_Battle.js:3892) llamaba a `PMZ.Battle.startTrainer(trainer)` en vez de `PMZ.Battle.startDoubleTrainer(trainer)`. Resultado: aunque el evento decía "double trainer", la batalla se configuraba como 1v1 — `_wildPokemon2` y `_playerPokemon2` nunca se asignaban, y `_doubleBattle` quedaba en `false`. **Fix:** cambiado el call site a `startDoubleTrainer`. Ahora el comando `startDoubleTrainer` sí configura los 2 slots |
| **Trainer send-out: solo 1 pokemon en batalla doble, 3º+ no aparecía** | En batalla doble, cuando el jugador KOeaba al último wild en field, el `trainerSendOut` handler solo enviaba UN nuevo pokemon al slot `_wildPokemon` (nunca al slot `_wildPokemon2`). Si ambos wild estaban fainted, el slot 2 quedaba vacío y la batalla continuaba 1v2 con un slot fantasma. Además, el "next" pokemon podía ser el mismo que ya estaba en slot 2 (duplicado). **Fix:** refactor de `sendNextTrainerPokemon(excludePkmn)` (PMZ_Core.js:3523) que ahora solo retorna el siguiente pokemon vivo (sin auto-setear `_wildPokemon`) y acepta un `exclude` para evitar duplicados. `updateTrainerSendOut` (PMZ_Battle.js:3475) reescrito: chequea `slot1Empty`/`slot2Empty` y envía 1 o 2 nuevos pokemon al slot correcto, excluyendo al pokemon del otro slot. Si no quedan más reemplazos pero el otro slot sigue vivo, continúa 1vN (no victory) |
| **Trainer send-out: `console.log` diagnostic** | En `sendNextTrainerPokemon` y `updateTrainerSendOut` se añadieron logs de debug con el estado de los slots y qué pokemon se envió. Útiles para verificar que el flujo de reemplazos funciona en batallas dobles |

## Optimizaciones de Rendimiento (v0.9.8)

| Área | Cambio | Archivo | Impacto |
|------|--------|---------|---------|
| **Data accessors** | Eliminado `String(key).toLowerCase()` en `PMZ.Data.pokemon/move/item/trainer/type/ability/speciesId` — las keys ya vienen en minúsculas desde origen | `PMZ_Core.js:498-508` | ~30-100+ llamadas a función ahorradas por acción de batalla |
| **Config caching** | `PMZ.Config.get()` y `PMZ.Data.configValue()` ahora cachean valores tras primera lectura con `key in cache` check | `PMZ_Core.js:353-369, 510-517` | Elimina lookup redundante en cada HP refresh y acceso a config |
| **Party methods** | `firstAlive`, `firstAliveIndex`, `allFainted` ahora cachean `$gamePMZ.party()` en variable local | `PMZ_Core.js:1652-1671` | 66% menos llamadas a función por query de party |
| **`calcExp`** | `Math.pow(level, 3)` → `level * level * level` (~3× más rápido) + early return si `level <= 0` | `PMZ_Core.js:1386-1398` | Exp curve ~3× más rápida |
| **`gainExp`** | `base` lookup movido fuera del `while` loop; `calcExp` cacheado en variables locales | `PMZ_Core.js:1515-1547` | 1 lookup en vez de N por subida de nivel |
| **Encounter `_getData`** | `enc.byType` resuelto una sola vez en vez de 3 accesos con `|| {}` | `PMZ_Core.js:2628-2667` | Menos garbage collection en encuentros |
| **Battle sort por speed** | Pre-calcula `_speed` en todos los queue items antes del sort (forEach) en vez de recalcular 2-3× por comparación | `PMZ_Battle.js:1596-1608` | Sort de velocidad ~3× más rápido |
| **Battle `_buildAllPokemonList`** | Nuevo helper que construye el array una sola vez, reutilizado en weather/leech/bind/bide end-of-turn | `PMZ_Battle.js:3709-3717` | 4 arrays → 1 por turno |
| **Leech Seed O(n²)** | Nested loop `for j in allPoke` reemplazado por lookup map O(1) via `pokeById[_battleId]` | `PMZ_Battle.js:3759-3795` | Leech seed ~4× más rápido |
| **Update loop** | `.update()` solo llamado en ventanas visibles (`_cmdWindow`, `_fightWindow`, `_bagWindow`, `_partyWindow`, `_targetWindow`) | `PMZ_Battle.js:1345-1357` | Menos CPU por frame en batalla |
| **`playCry`** | `String(id).padStart(3,'0')` → aritmética `id < 10 ? '00'+id : ...` | `PMZ_Battle.js:1338-1342` | Sin allocation de string temporal |
| **Enemy move filter** | `.filter()` → `for` loop (evita creación de array temporal) | `PMZ_Battle.js:2296-2299` | Menos GC por turno enemigo |
| **HP window `isStatEvolution`** | Cacheado en `initialize()` en vez de lookup cada refresh | `PMZ_Battle.js:574-578` | 1 lookup ahorrado por HP refresh |
| **`_updateArrows` (MoveLearn)** | No recrea Sprite+Bitmap si el texto del contador no cambió (`_lastPosText`) | `PMZ_Menu.js:2916-2934` | Evita GC thrash en cada cursor move |
| **Shop `updateDetail`** | Solo redibuja cuando cambia el índice de la lista (movido dentro del `if`) | `PMZ_Menu.js:1698-1710` | ~70 draw calls ahorrados por frame |
| **Summary windows** | 5 ventanas skip `refresh()` si es el mismo Pokémon (`Stats`, `StatsIV`, `Moves`, `Data`, `Info`) | `PMZ_Menu.js:453-457, 586-590, 632-636, 705-709, 776-780` | Evita clear+redraw redundante |
| **PC Scene `boxCount`** | `PMZ.PC.allBoxes().length` cacheado en `create()`, reusado en navegación | `PMZ_Menu.js:2547-2558, 2600-2610` | Sin lookup repetido en prev/next box |
| **Shop `onSell`** | Eliminados checks redundantes de TM/HM; `continue` temprano si `!data` o tipo TM/HM | `PMZ_Menu.js:1527-1550` | Menos iteraciones en venta |

## Mejoras UI Recientes

| Componente | Cambio |
|---|---|
| **Tienda Pokemon: layout reorganizado** | Header 60px (título dorado + dinero + línea separadora) → Lista 384px (~8 items a 44px) → Detalle 120px (3 líneas: nombre grande, precio+stock+hint, mensaje de transacción) → Comandos 60px (horizontal 1×3: Comprar/Vender/Salir). Lista muestra nombre+precio+stock inline; rojo si sin dinero, gris si agotado. Detalle usa colores: dorado para precios, verde para OK, rojo para errores, gris para hints |
| **Tienda: filtro de TMs/HMs en venta** | `onSell` ahora ignora keys con prefijo `tm`/`hm` o `data.type === 'tm'`, evitando que el jugador venda TMs/HMs del inventario |
| **Tienda: mensajes de transacción** | Campo `_msgText`/`_msgColor` con auto-clear al cambiar item o modo. Comprado/Vendido/Sin stock/Sin dinero se muestran en línea 3 del detalle (verde/rojo) en vez de sobrescribir el detalle del item |
| **HP windows (batalla)** | Más grandes (68px alto, 42% ancho, opacidad 180) |
| **Command/moves windows** | 44px item height, 24px font |
| **Move type badges** | Fill de color según tipo con texto blanco |
| **Battle bag** | 32px item height, name + x count + description |
| **Battle party panel** | 40px item height, mini HP bars |
| **Safari command** | 44px items, 24px font |
| **Message window** | 22px font, blanco |
| **Wild sprite** | Escala 1.3 → 1.1 (más lejano), y=100 |
| **Player HP window** | y `0.60` → `0.56` |
| **Wild HP window** | Movido a y=4 |
| **Summary sprite** | 40px más a la izquierda (`x = Graphics.boxWidth - 260`) |
| **Summary layout** | Header 48px, tabs en `boxHeight - 48`, contenido fill `boxHeight - 96` |
| **PC list** | 2 columnas, 48px items, muestra #ID + name + Lv + type badges |
| **PC commands** | 5 columnas horizontales, 36px items, compacto en parte inferior |
| **Bag filter** | Horizontal 7 columnas, itemHeight 30, 16px font |
| **Party list** | `maxItems()` = `Math.max(2, party.length)` — oculta slots vacíos |
| **Equip auto-return** | `Scene_PMZ_EquipSelect` auto-pops tras 500ms en equip exitoso |
| **Mega sprite/icono** | Al megaevolucionar, el sprite de batalla cambia a `{id}{suffix} BW.png` y el icono a `{id}{suffix}.png`. Al terminar combate se restaura la forma normal |
| **Tarjeta entrenador rediseñada** | Grid 4×2 de medallas — nombre + líder del gimnasio. Obtenidas en dorado con líder visible, faltantes como `???` en gris. Contador `MEDALLAS X/8`. Main menu muestra `MEDALLAS X/8` |
| **Mecánicas de combate** | Sistema genérico `PMZ.Battle.Mechanics` + `mechanics.json`. Mega evolución migrada. Cualquier mecánica custom (primal, ultra, etc.) se añade solo con JSON |
| **Party held-item badge** | `Window_PMZ_PartyList.drawItem()` muestra una "M" dorada para megastones, "E" azul para hold items normales |
| **Mega/primal sprite/icono** | Al activar una mecánica, sprite e icono cambian a la forma con sufijo (`-mega`, `-primal`, etc.). Al terminar combate se restaura la forma base |
| **Botones de mecánica dinámicos** | `Window_PMZ_BattleFight` lee `mechanics.json` y muestra un botón por cada mecánica que el Pokémon pueda activar — sin strings hardcodeadas |
| **Doble batalla: selección objetivo funcional** | `_targetWindow` añadido al `update()` del Scene; `_targetSelectStep` avanza a 1 en vez de resetearse a 0 cada frame |
| **Doble batalla: jugador 2 muestra moves correctos** | `showFight()` y `onFightOk()` resuelven qué Pokémon está actuando (`_playerPokemon` vs `_playerPokemon2`) |
| **Doble batalla: cola no corrompe referencias** | `_currentAttacker`/`_currentTarget` temporales en `_executeNextAction`; `_playerPokemon`/`_playerPokemon2` globales intactos entre turnos |
| **Doble batalla: selección objetivo para objetos** | `useHealItemOn()`/`useBattleItemOn()` toman un `target` explícito; `onPartyOk()` detecta `_itemTargetPending` y redirige al uso indicado |
| **Doble batalla: selección objetivo para captura** | `_targetWindow` reutilizado para elegir enemigo al lanzar bola; handlers reemplazados temporalmente durante la captura |
| **Doble batalla trainer: send-out slot-aware** | `updateTrainerSendOut` (PMZ_Battle.js:3475) detecta `slot1Empty`/`slot2Empty` y envía 1 o 2 nuevos pokemon al slot correcto, excluyendo duplicados. Si no quedan reemplazos pero el otro slot sigue vivo, continúa 1vN. `sendNextTrainerPokemon(excludePkmn)` refactorizado para retornar sin auto-setear `_wildPokemon` |
| **Doble batalla trainer: 2 pokemon simultáneos al KOear ambos** | Si el jugador KOea ambos wild en el mismo turno, el trainer envía 2 nuevos pokemon a la vez (uno a cada slot). Mensaje combinado: "Pidgey salio al combate! Caterpie salio al combate!" |
| **Doble batalla trainer: continuar 1vN si no quedan más** | Cuando el trainer no tiene más pokemon para enviar pero el otro slot sigue vivo, la batalla continúa con 1 wild vs 2 del jugador (no victory). Solo termina cuando ambos slots están vacíos y el trainer no tiene reemplazos |
| **Derrota con teletransporte** | `_defeatOccurred` flag + `$gamePlayer.reserveTransfer()` al último centro + cura automática. Configurable con `healOnDefeat` en `config.json` |
| **EXP compartida entre participantes** | Mensaje combinado: "Pidgey gano 7 EXP! Pikachu gano 14 EXP! Subio a Lv7!" — los participantes anteriores (los que salieron al campo y se fueron) reciben 0.5× mientras que el killer recibe 1.0×. Si varios suben de nivel con nuevos moves, la escena MoveLearn se abre secuencialmente para cada uno |
| **Battle result switches** | 5 nuevos args en los comandos de batalla (`winSwitch`/`loseSwitch`/`fleeSwitch`/`catchSwitch`/`defeatSwitch`/`defeatTarget`) más plugin command `resetBattleResult`. Los switches se limpian automáticamente al iniciar la siguiente batalla (sin stale state). UI de MZ plugin manager muestra dropdowns de switches directamente en el editor de eventos |

## Lo que NO incluye (y está bien que no incluya)

Esto es un **plugin**, no un juego completo. El game designer debe proveer:

- Sprites en `img/enemies/Black-White/BW/` (ya incluidos en el repo) o `img/pokemon/`
- Sprites de formas alternativas: `{id}-mega BW.png`, `{id}-mega-x BW.png`, `{id}-primal BW.png`, etc. (si se usan mecánicas custom)
- Iconos de formas alternativas: `{id}-mega.png`, `{id}-mega-x.png`, `{id}-primal.png`, etc.
- `audio/se/{id}Cry.ogg` … `151Cry.ogg` — gritos
- `audio/bgm/` — música de batalla, gimnasio, centro
- Mapas en el editor RPG Maker MZ
- Eventos de gimnasios, NPCs, guardería, centro, tienda
- Animaciones en la base de datos de MZ (`$dataAnimations`)

## Estado del Motor y Roadmap

### ✅ Listo para v0.9.8 Beta pública
El motor está completo y estable. Se puede crear contenido, mapas, eventos y publicar una primera versión jugable.

### Roadmap hacia v1.0 Final

**v0.9.7 — Polish Beta Pública (entregada)**
- ✅ Motor completo, todas las mecánicas Gen 1 jugables
- ✅ TM system (50 TMs + 5 HMs)
- ✅ Evolution stones (9, incluyendo Gen 2-4 para expansión futura)
- ✅ Nature system con visual ↑↓
- ✅ Hold items (Choice, Life Orb, Type-boost, Quick Claw, King's Rock, Focus Band, Bright Powder, Leftovers)
- ✅ Abilities (81 entries, 15+ implementadas en código)
- ✅ **Status pueden causar KO** (fix del bug de inmortalidad)
- ✅ **Sturdy/Focus Band semantics correctas** (wasFullHp requirement + solo attacking moves)
- ✅ **EXP compartida entre participantes** (estilo Gen 6+)
- ✅ **Battle result switches** (branching de eventos por resultado)
- ✅ pokemon.json 100% cobertura canónica (12/12 campos), 0 invalid refs

**v0.9.8 — Battle depth & state machine (ahora)**
- ✅ **Doble batalla funcional end-to-end**: `startDoubleTrainer` plugin command, slot-aware trainer send-out, ambos wild pueden ser reemplazados
- ✅ **Trainer send-out slot-aware**: detecta `slot1Empty`/`slot2Empty`, envía 1 o 2 nuevos pokemon al slot correcto, excluye duplicados, continúa 1vN si no quedan reemplazos
- ✅ **Sturdy/Focus Band semantics correctas** (wasFullHp requirement + solo attacking moves)
- ✅ **Leech Seed/Bind end-of-turn state machine** (helper `_resolveEndTurnState()`, evita double-attack bug)
- ✅ **Battle result switches robustos** (`$gameSwitches.setValue()` fix + `defeatTarget` preservation)
- ✅ Wild HP defensive guard (fix "??")
- ✅ 176 moves (incluido magicalleaf como never-miss example)

**v0.9.8 — Polish visual + AI (1-2 semanas)**
- [ ] AI mejorado (move scoring, switch logic básico)
- [ ] Stat change visualization (popup +Atk)
- [ ] Type effectiveness indicator en summary
- [ ] Ability description tooltip
- [ ] Pinch berries (Liechi, Salac, Petaya, Ganlon)
- [ ] 10-15 abilities más (intimidate, huge_power, drought, drizzle, etc.)
- [ ] Egg moves y tmMoves en pokemon.json (datos)

**v0.9.9 — Battle depth (2-3 semanas)**
- [ ] Switch Pokémon (free switch, mid-battle)
- [ ] Items in battle (X-items, status heals)
- [ ] Field hazards (Spikes, Stealth Rock)
- [ ] Terrain (Electric, Grassy, Misty, Psychic)
- [ ] Status extendido (Toxic, Encore, Taunt, Attract, Curse)

**v1.0 — Final release (4-6 semanas)**
- [ ] 30+ abilities implementadas (más usadas en competitivo)
- [ ] AI competitivo (Showdown-style)
- [ ] Held items completos (Assault Vest, Eviolite, Rocky Helmet, Red Card)
- [ ] Battle animations pack
- [ ] 2+ mapas demo completos
- [ ] Documentación para usuarios
- [ ] Video tutorial de setup

### Métricas del motor (no datos)
- **Battle core:** 98% (state machine + Leech/Bind end-of-turn fix + early victory guard + slot-aware trainer send-out + double battle trainer funcional)
- **Items engine:** 90%
- **Stats/Calcs:** 90% (gainExp con level-up + newMoves queue)
- **Evolution engine:** 90%
- **Type system:** 95%
- **Berry engine:** 90%
- **Weather:** 80%
- **Breeding:** 70%
- **Held items en batalla:** 72% (Focus Band/Sturdy saves con wasFullHp semántica correcta, solo attacking moves)
- **Status conditions:** 85% (KO bug arreglado, Sturdy/Focus Band no triggerean desde status)
- **EXP distribution:** 90% (shared con participantes, EVs al killer, queue de move learns)
- **Abilities engine:** 45% (98 abilities en JSON, 25+ implementadas en código, 3 nuevas: Serene Grace, Shield Dust, Skill Link)
- **AI:** 20%
- **UI/UX polish:** 55%
- **Data coverage:** 251 especies, 276 movimientos, 139 objetos, 98 habilidades, 38 entrenadores, 16 medallas, 18 zonas
- **TOTAL MOTOR:** ~82%

### ✅ Gen 2 (Johto) — COMPLETADO

| Componente | Estado |
|---|---|
| **100 especies Johto** (#152 Chikorita → #251 Celebi) | ✅ Datos completos (stats, tipos, habilidades, movimientos, grupos huevo, EV yields) |
| **Movimientos Gen 2** | ✅ 100 nuevos movimientos (Crunch, Shadow Ball, Brick Break, Dragon Dance, Extreme Speed, etc.) |
| **Objetos nuevos** | ✅ Dragon Scale, Upgrade, Berserk Gene, Leppa Berry |
| **Habilidades nuevas** | ✅ 17 nuevas habilidades (Solar Power, Super Luck, Shadow Tag, Inner Focus, Huge Power, etc.) |
| **Evoluciones retroactivas** | ✅ Golbat→Crobat, Eevee→Espeon/Umbreon, Porygon→Porygon2, Chansey→Blissey, Gloom→Bellossom, Poliwhirl→Politoed, Slowpoke→Slowking, Onix→Steelix, Scyther→Scizor, Seadra→Kingdra |
| **Entrenadores Johto** | ✅ 8 líderes (Falkner→Clair) + Elite Four (Will, Karen) + Campeón Lance + 5 entrenadores regulares |
| **Medallas Johto** | ✅ Zéfiro, Colmena, Llano, Niebla, Tormenta, Mineral, Glaciar, Ascenso (16 medallas total) |
| **Zonas de encuentro** | ✅ 6 nuevas zonas (grass_johto_early/mid/late, cave_johto, water_johto_surf/fish) |
| **Cross-references** | ✅ 100% validadas (habilidades, movimientos, objetos, evoluciones, encuentros, entrenadores) |
| **Total JSON** | 8 archivos, ~270KB, sintaxis 100% válida |

### ✅ EffectRegistry + Data-Driven Effects — COMPLETADO

Refactor mayor del sistema de efectos de movimientos y habilidades.

| Componente | Cambio |
|---|---|
| **PMZ.Effects** (nuevo) | Sistema de registro de efectos con `register()`, `normalize()`, `run()` |
| **moves.json** | `effect` de string → objeto parametrizado (276 movimientos migrados) |
| **applyMoveEffects** | If/else de ~300 líneas reemplazado por dispatch por tipo de efecto |
| **Efectos parametrizables** | `status_chance`, `stat_stage`, `drain`, `recoil`, `heal`, `screen`, `weather`, `multi_hit`, `fixed_damage` — todos con parámetros en JSON |
| **PMZ.Battle.statStageMsg** (nuevo) | Helper unificado para mensajes de cambio de stats |
| **Serene Grace** | ✅ Implementado: duplica chance de efectos secundarios |
| **Shield Dust** (block_secondary_effects) | ✅ Implementado: bloquea efectos secundarios en el defensor |
| **Skill Link** | ✅ Implementado: multi-hit siempre da golpe máximo |

**Beneficio:** ahora se pueden crear nuevos movimientos combinando efectos existentes sin tocar código JavaScript. Ejemplo — un movimiento con efecto quemar+stat_drop se define solo en JSON.

### ✅ 7 métodos faltantes de Abilities definidos — COMPLETADO

Se implementaron 7 métodos de `PMZ.Abilities` que existían como llamadas en el código pero no tenían definición, causando errores runtime:

| Método | Función |
|--------|---------|
| `weatherSpeedMult(pokemon)` | Chlorophyll/Swift Swim/Sand Rush/Slush Rush (speed ×2 en clima) |
| `preventKO(pokemon, wasFullHp)` | Sturdy (full HP → sobrevive con 1 HP) + Focus Sash |
| `preventCrit(pokemon)` | Shell Armor/Battle Armor (vía hook `onCritCheck`) |
| `cloudNine(pokemon)` | Cloud Nine (cancela clima) |
| `immuneIndirect(pokemon)` | Magic Guard (inmune a daño indirecto) |
| `immuneRecoil(pokemon)` | Rock Head + Magic Guard (sin retroceso) |
| `modifyDefense(attacker, defender, moveData, damage)` | Punto de entrada unificado para hooks de modificación de daño |

### ✅ Hook System expandido — 8 nuevos hooks

Se registraron 8 hooks que antes existían en `abilities.json` pero no tenían handler:

| Hook | Habilidades | Lógica |
|------|-------------|--------|
| **`onWeather`** | overcoat, solarpower, raindish, dryskin | Inmunidad a clima, boost SpAtk en sol, curación en lluvia |
| **`onAccuracy`** | compoundeyes, noguard, hustle, sandveil, snowcloak | Multiplicadores de precisión/evasión, No Guard always-hit |
| **`onEntry`** | intimidate | Baja Attack del oponente al entrar |
| **`onContact`** | contact_paralyze, contact_burn, contact_poison, roughskin | Efectos al recibir golpe de contacto |
| **`onTurnEnd`** | shedskin, speedboost, raindish, dryskin | Cura de status, boost de Speed, curación en clima |
| **`onSecondaryEffect`** | shielddust, serenegrace | Bloqueo o duplicación de chances secundarias |
| **`onPreventFlinch`** | innerfocus, steadfast | Inmunidad a flinch |
| **`onOverride`** | moldbreaker | Ignora habilidades del defensor |

### ✅ Damage modifiers movidos a hook `onDamageCalc`

Toda la lógica de modificación de daño que antes estaba hardcodeada en `calcDamage()` ahora se resuelve vía hook:

| Habilidad | Efecto |
|-----------|--------|
| adaptability | STAB 2.0× en vez de 1.5× |
| thick_fat | Daño Fire/Ice reducido 50% |
| filter / solid_rock | Daño super-efectivo reducido 25% |
| tinted_lens | Daño no-muy-efectivo duplicado 2.0× |
| technician | Movimientos ≤60 BP ×1.5 |
| reckless | Movimientos recoil ×1.2 |
| iron_fist | Movimientos de puño ×1.2 |
| type_boost_low_hp | Overgrow/Blaze/Torrent/Swarm: ×1.5 cuando PS < 33% |

### ✅ EffectRegistry — Damage/Hit computation

4 nuevos registros para efectos antes hardcodeados en el flujo de batalla:

| Registro | Handler | Reemplaza |
|----------|---------|-----------|
| `registerDamage('fixed_damage')` | `computeDamage()` | Dragon Rage, Sonic Boom, Seismic Toss, Night Shade, Super Fang |
| `registerDamage('psywave')` | `computeDamage()` | Psywave |
| `registerDamage('ohko')` | `computeDamage()` | Guillotine, Horn Drill, Fissure |
| `registerHit('multi_hit')` | `getHitParams()` | Double Slap, Fury Attack, Bullet Seed (Skill Link: golpe máximo) |

### ✅ Battle.js — Bloques hardcodeados reemplazados

| Antes | Ahora |
|-------|-------|
| `if (effType === 'fixed_damage') { ... } else if (effType === 'psywave') { ... }` | `PMZ.Effects.computeDamage(move.effect, player, target)` |
| `if (effType === 'multi_hit' && !this._multiHitSteps) { ... }` | `PMZ.Effects.getHitParams(move.effect, player)` |
| `moveData.effect === 'critical_high'` | `PMZ.Effects.isMarker(moveData.effect, 'critical_high')` |
| `PMZ.Abilities.hasEffect(wild, 'intimidate')` + duplicado player | `PMZ.Abilities.triggerHook('onEntry', ...)` |
| `PMZ.Abilities.hasEffect(attacker, 'sniper')` en crits | `PMZ.Abilities.triggerHook('onCritCheck', ...)` |

**Total hooks activos:** 11 (onDamageCalc, onStatusCheck, onCritCheck + 8 nuevos)
**Total efectos de movimiento registrados:** 42 (38 originales + 4 damage/hit)
**Métodos de PMZ.Abilities definidos:** 28 (21 originales + 7 nuevos)
**Archivos JSON:** `"_doc"` añadido a `moves.json` y `abilities.json` con documentación en español

### ✅ Gen 3 (Hoenn) — COMPLETADO

Generación 3 completa: 135 especies nuevas (#252 Treecko → #386 Deoxys).

| Componente | Estado | Detalle |
|------------|--------|---------|
| **135 Pokémon** (#252-386) | ✅ | Stats, tipos, habilidades, movimientos level-up, evoluciones, grupos huevo, EV yields, género, captura, exp, felicidad |
| **Habilidades nuevas** | ✅ | 15 nuevas: truant, forecast, colorchange, plus, minus, purepower, normalize, stall, simple, tangledfeet, arenatrap, anticipation, icebody, lightmetal, whitesmoke |
| **Movimientos nuevos** | ✅ | 41 nuevos: leafblade, blastburn, hydrocannon, mudshot, blazekick, bulkup, calmmind, dragonclaw, aerialace, shockwave, overheat, facade, featherdance, waterspout, eruption, fakeout, armthrust, covet, muddywater, sandtomb, silverwind, needlearm, poisonfang, weatherball, meteormash, encore, detect, dragonbreath, cosmicpower, waterpulse, dazzlinggleam, nightslash, extrasensory, grudge, shadowpunch, foulplay, ironhead, rockblast, hammerarm, whirlpool, teeterdance |
| **Objetos nuevos** | ✅ | 24 nuevos: 14 type-boost items (Silk Scarf, Miracle Seed, etc.), Shell Bell, Sea/Lax Incense, White/Mental Herb, DeepSeaTooth/Scale, 5 pinch berries (Liechi, Ganlon, Salac, Petaya, Apicot) |
| **Entrenadores Hoenn** | ✅ | 8 líderes (Roxanne→Juan), Elite 4 (Sidney, Phoebe, Glacia, Drake), Campeón Steven, 9 regulares (Magma/Aqua admins, Winstrate, Rich Boy, Lady, Tuber, Triathlete) |
| **Zonas de encuentro** | ✅ | 10 zonas (early/mid/late grass, forest, cave, safari, surf/fish) |
| **Evoluciones** | ✅ | Clamperl→Huntail (deepseatooth), Clamperl→Gorebyss (deepseascale), Feebas→Milotic (trade), Wynaut→Wobbuffet (level 15), más todas las cadenas evolutivas internas de Hoenn |
| **Tipos nuevos** | — | No se añadieron tipos nuevos (Dark/Steel ya existían de Gen 2) |
| **Hooks para Gen 3** | ✅ | Las 15 habilidades nuevas tienen hooks en `onDamageCalc`, `onWeather`, `onAccuracy`, `onUtility` |
| **Cross-references** | ✅ | 100% validadas: 386 especies, 316 movimientos, 163 objetos, 113 habilidades, 60 entrenadores, zonas de encuentro |

**Nuevas mecánicas disponibles desde JSON:**
- Type-boost items: 14 items con `effect: "type_boost"` + `stat: "fire"/"water"/etc.` + `multiplier: 1.2`
- Pinch berries: 5 berries con `effect: "berry"` + `berryStatBoost` + `berryCondition: "low_hp"`
- Nuevos efectos de habilidad: `purepower` (doble Attack), `plus`/`minus` (boost con compañero), `simple` (estadísticas ×2), `icebody` (cura en granizo)

### PMZ_HGSS.js v0.3 — Render 2.5D estilo HeartGold/SoulSilver

Plugin que añade perspectiva 2.5D y cámara suave al mapa.

**Características:**
- **CSS 3D perspective**: `perspective()` + `rotateX()` en el canvas del juego. Solo activo durante Scene_Map (se desactiva en batallas, menús, etc.). Params: `perspectiveDeg` (0-10°) y `perspectiveDistance` (200-3000px)
- **Cámara suave**: lerp de `_displayX/_displayY` hacia el jugador con `smoothSpeed` (0.02-0.2). Desactiva edge-scrolling nativo
- **Configurable**: Plugin Manager params + `PMZ/config.json` sección `hgss` (leída en Scene_Boot)
- **Bugfix v0.3**: reemplazado PIXI.Filter GLSL (incompatible con Tilemap custom renderer de RPG Maker MZ) por CSS transforms

**Orden de carga:** `PMZ_Core.js` → `PMZ_Menu.js` → `PMZ_Battle.js` → `PMZ_HGSS.js`

### Para expandir a Gen 4+
Los sistemas están listos. Solo falta añadir datos.
