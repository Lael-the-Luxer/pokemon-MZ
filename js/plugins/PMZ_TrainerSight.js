// PMZ_TrainerSight.js
// ----------------------------------------------------------------------------
// Vigias de entrenador: el entrenador te ve, se acerca, habla y empieza el
// combate. Como en los juegos oficiales, pero configurable trainer por trainer
// desde el PMZ Editor.
//
// QUE HACE:
//   El evento del mapa corre el comando que ya usabas
//       PMZ_Battle / startTrainer  trainer=rocky
//   en un Proceso Paralelo. Este plugin lo intercepta: si ese entrenador tiene
//   el bloque "sight" activado, NO tira la batalla al instante, sino que
//   registra el evento como vigia y devuelve el control.
//
//   A partir de ahi, cada frame comprueba si el jugador ha entrado en su zona
//   de vision. Cuando entra:
//
//     1. bloquea al jugador (si "lock" esta activo),
//     2. el entrenador camina hacia el jugador, parandose a "stop" casillas,
//     3. se vuelve hacia el jugador,
//     4. dice la frase de "line" (si la tiene),
//     5. y ahi empieza el combate.
//
// COMO DECIDE QUE VE AL JUGADOR:
//   - Solo en la direccion hacia la que esta mirando (2=abajo, 4=izquierda,
//     6=derecha, 8=arriba). Cambiarle la direccion con "Cambiar direccion"
//     cambia lo que ve.
//   - Hasta "steps" casillas en esa linea recta (no es un cono: una fila o una
//     columna, como en los juegos oficiales).
//   - Sin paredes de por medio: si hay un tile infranqueable entre los dos, no
//     lo ve. El sprite del entrenador se vuelve a mover solo, porque
//     Sprite_Character.updatePosition() lee la posicion cada frame.
//
// DESPUES DE LA BATALLA:
//   Se puede huir con normalidad: no se toca nada del combate. El vigia queda
//   "gastado" hasta que el jugador sale de su zona de vision, para que no te
//   vuelva a saltar el combate una y otra vez.
//
// QUE NO TOCA: ningun archivo base. Intercepta Game_Interpreter.command357 (el
// unico punto por el que pasa un comando de plugin de un evento, y el unico que
// sabe que evento lo ejecuto), engancha un tic en Scene_Map.update y bloquea la
// entrada del jugador con un flag. Quitar el plugin devuelve el arranque
// inmediato del combate.
//
// USO EN EL MAPA:
//   Evento > Pagina nueva > Tipo de disparador: Proceso Paralelo, y dentro el
//   comando de plugin PMZ_Battle / startTrainer. Pon solo ese comando en el
//   proceso paralelo: nada mas, que el resto se ejecutaria cada frame.
//
// Edita la vision visualmente desde PMZ_Editor.html, en la pestaña
// "Entrenadores" (bloque "Vigia").
// ----------------------------------------------------------------------------
/*:
 * @target MZ
 * @plugindesc v1.0.1 Vigias: el entrenador te ve, se acerca, habla y combate.
 * @author PMZ
 * @orderAfter PMZ_Core
 * @orderAfter PMZ_Battle
 *
 * @param enabled
 * @text Activar el sistema
 * @desc En No, el comando startTrainer vuelve a arrancar el combate al
 * instante, como hacia el motor. Los entrenadores con "sight" activado se
 * ignoran.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param lockDefault
 * @text Bloquear al jugador por defecto
 * @desc Si el entrenador no indica "lock", el jugador queda bloqueado mientras
 * se acerca y habla.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @help
 * Da de alta vigias por entrenador. En PMZ/trainers.json, cada entrenador
 * puede llevar un bloque "sight":
 *
 *   "sight": {
 *     "enabled": true,   // es vigia
 *     "steps": 6,        // alcance en casillas hacia donde mira
 *     "stop": 1,         // a cuantas casillas del jugador se para
 *     "lock": true,      // bloquea al jugador mientras se acerca
 *     "line": "¡Hey, tu!"   // lo que dice al detectarte (opcional)
 *   }
 *
 * En el mapa, pon un evento con disparador "Proceso Paralelo" y dentro el
 * comando de plugin PMZ_Battle / startTrainer con el trainer. Nada mas.
 *
 * Si "line" esta vacio, el entrenador se acerca y empieza el combate sin decir
 * nada (la frase "dialogue.intro" la seguira poniendo el combate al empezar,
 * como siempre).
 *
 * Edita el bloque "sight" visualmente desde PMZ_Editor.html > Entrenadores.
 */

(function () {
    'use strict';

    var PLUGIN_NAME = 'PMZ_TrainerSight';

    var params = (typeof PluginManager !== 'undefined' && PluginManager.parameters)
        ? (PluginManager.parameters(PLUGIN_NAME) || {})
        : {};
    var systemEnabled = params.enabled !== undefined ? params.enabled === 'true' : true;
    var lockDefault = params.lockDefault !== undefined ? params.lockDefault === 'true' : true;

    if (typeof PMZ === 'undefined') return;

    // Direcciones de RPG Maker: 2=abajo, 4=izquierda, 6=derecha, 8=arriba.
    var DOWN = 2, LEFT = 4, RIGHT = 6, UP = 8;

    function num(v, fallback) {
        var n = Number(v);
        return isFinite(n) ? n : fallback;
    }

    // =========================================================================
    // PMZ.TrainerSight
    // =========================================================================
    PMZ.TrainerSight = {
        version: '1.0.1',

        DEFAULTS: {
            enabled: false,
            steps: 6,
            stop: 1,
            lock: true,
            line: ''
        },

        /** Cuantas veces se reintenta un paso bloqueado antes de rendirse. */
        MAX_STUCK: 14,

        /** Vigias dados de alta: { eventId, mapId, key, args, spent }. */
        _sentries: [],

        /** Secuencia en curso (acercar, girar, hablar, combatir) o null. */
        _active: null,

        /** Bloquea la entrada del jugador. */
        _lock: false,

        // ---------------------------------------------------------------------
        // Config
        // ---------------------------------------------------------------------

        /** El bloque "sight" del entrenador, normalizado (o null si no existe). */
        cfg: function (key) {
            if (!key || !PMZ.Data || typeof PMZ.Data.trainer !== 'function') return null;
            var t = PMZ.Data.trainer(key);
            if (!t || !t.sight || typeof t.sight !== 'object') return null;
            var s = t.sight, d = this.DEFAULTS;
            return {
                enabled: s.enabled === true,
                steps: Math.max(1, Math.floor(num(s.steps, d.steps))),
                stop: Math.max(1, Math.floor(num(s.stop, d.stop))),
                lock: s.lock !== undefined ? s.lock !== false : lockDefault,
                line: typeof s.line === 'string' ? s.line : d.line
            };
        },

        // ---------------------------------------------------------------------
        // Alta de vigias
        // ---------------------------------------------------------------------

        /** Da de alta (o refresca) el evento eventId como vigia. */
        register: function (eventId, key, args) {
            if (!eventId || !key) return;
            var mapId = (typeof $gameMap !== 'undefined' && $gameMap &&
                typeof $gameMap.mapId === 'function') ? $gameMap.mapId() : 0;
            for (var i = 0; i < this._sentries.length; i++) {
                if (this._sentries[i].eventId === eventId &&
                    this._sentries[i].mapId === mapId) {
                    this._sentries[i].key = key;
                    this._sentries[i].args = args || {};
                    return;
                }
            }
            this._sentries.push({
                eventId: eventId, mapId: mapId, key: key, args: args || {}, spent: false
            });
        },

        /**
         * El evento del vigia en el mapa ACTUAL, o null.
         * Se guarda el mapId al dar de alta: los ids de evento se repiten entre
         * mapas, asi que sin esto un vigia del Map002 podria colarse en el 15
         * de otro mapa (o quitarse al no encontrar su id).
         */
        _eventOf: function (s) {
            if (typeof $gameMap === 'undefined' || !$gameMap) return null;
            if (typeof $gameMap.mapId === 'function' && s.mapId !== $gameMap.mapId()) {
                return null;
            }
            return $gameMap.event(s.eventId) || null;
        },

        /**
         * ¿El evento esta "vivo"? Sin pagina activa no puede ser vigia.
         * Game_Event NO tiene "active" en este motor (lo tiene Window/Sprite),
         * asi que se comprueba _erased/_pageIndex, que es como el motor decide
         * si un evento tiene pagina. Si algun dia existiera active(), se usa.
         */
        _isLive: function (ev) {
            if (!ev) return false;
            if (typeof ev.active === 'function') return !!ev.active();
            if (ev._erased) return false;
            if (typeof ev._pageIndex === 'number' && ev._pageIndex < 0) return false;
            return true;
        },

        // ---------------------------------------------------------------------
        // Deteccion
        // ---------------------------------------------------------------------

        /**
         * ¿El jugador esta en la linea de vision del vigia?
         * Solo hacia donde mira, hasta cfg.steps casillas, sin paredes.
         */
        sees: function (char, cfg) {
            var p = (typeof $gamePlayer !== 'undefined') ? $gamePlayer : null;
            if (!char || !p || !cfg || !cfg.enabled) return false;
            var dx = $gameMap.deltaX(p.x(), char.x());
            var dy = $gameMap.deltaY(p.y(), char.y());
            var dir = char.direction ? char.direction() : DOWN;
            var dist;
            if (dir === RIGHT) {
                if (dy !== 0 || dx <= 0 || dx > cfg.steps) return false;
                dist = dx;
            } else if (dir === LEFT) {
                if (dy !== 0 || dx >= 0 || -dx > cfg.steps) return false;
                dist = -dx;
            } else if (dir === DOWN) {
                if (dx !== 0 || dy <= 0 || dy > cfg.steps) return false;
                dist = dy;
            } else if (dir === UP) {
                if (dx !== 0 || dy >= 0 || -dy > cfg.steps) return false;
                dist = -dy;
            } else {
                return false;
            }
            return this.lineOfSight(char, dir, dist);
        },

        /**
         * Sin tiles infranqueables entre el vigia y el jugador.
         * Repite lo que hace el motor al caminar (Game_CharacterBase.canPass):
         * en cada salto hay que poder SALIR del actual y ENTRAR en el siguiente
         * (para eso se usa la direccion contraria). Con banderas de un solo
         * sentido, solo mirar la salida dejaria pasar al vigia.
         */
        lineOfSight: function (char, dir, dist) {
            if (typeof $gameMap === 'undefined' || !$gameMap) return false;
            var dx = dir === RIGHT ? 1 : dir === LEFT ? -1 : 0;
            var dy = dir === DOWN ? 1 : dir === UP ? -1 : 0;
            var rev = dir === RIGHT ? LEFT : dir === LEFT ? RIGHT :
                dir === DOWN ? UP : DOWN;
            var x = char.x(), y = char.y();
            for (var i = 0; i < dist; i++) {
                if (typeof $gameMap.isValid === 'function' && !$gameMap.isValid(x, y)) {
                    return false;
                }
                if (!$gameMap.isPassable(x, y, dir)) return false;
                x += dx; y += dy;
                if (!$gameMap.isPassable(x, y, rev)) return false;
            }
            return true;
        },

        // ---------------------------------------------------------------------
        // Secuencia
        // ---------------------------------------------------------------------

        _begin: function (s, char, cfg) {
            s.spent = true;   // hasta que el jugador salga de la zona, no repite
            this._active = {
                eventId: s.eventId, mapId: s.mapId, key: s.key, args: s.args || {},
                cfg: cfg, char: char,
                phase: 'walk', timer: 6, stuck: 0
            };
            if (cfg.lock) this.lockPlayer(true);
        },

        /** Un paso de la maquina de estados. Se llama una vez por frame. */
        _step: function () {
            var a = this._active;
            if (!a) return;
            var player = (typeof $gamePlayer !== 'undefined') ? $gamePlayer : null;
            // El evento se vuelve a buscar cada frame en vez de fiarse de la
            // referencia guardada: si el evento se borra, cambia de pagina o
            // se cambia de mapa a mitad del acercamiento, la referencia vieja
            // seguiria "viva" y el entrenador andaria un fantasma.
            var ev = this._eventOf(a);
            if (!ev || ev !== a.char || !this._isLive(ev) || !player) {
                this._active = null;
                this.lockPlayer(false);
                return;
            }
            var char = ev;

            if (a.phase === 'walk') {
                if (char.isMoving()) return;
                var dist = $gameMap.distance(char.x(), char.y(), player.x(), player.y());
                if (dist <= a.cfg.stop || a.stuck >= this.MAX_STUCK) {
                    a.phase = 'turn'; a.timer = 14;
                    return;
                }
                var bx = char.x(), by = char.y();
                char.moveTowardCharacter(player);
                // Si no se ha movido de casilla es que el camino esta tapado:
                // se reintenta unas veces y si no, se habla desde ahi.
                if (char.x() === bx && char.y() === by) a.stuck++; else a.stuck = 0;
                return;
            }

            if (a.phase === 'turn') {
                if (a.timer-- > 0) return;
                char.turnTowardCharacter(player);
                a.phase = a.cfg.line ? 'say' : 'battle';
                a.timer = 8;
                return;
            }

            if (a.phase === 'say') {
                if (a.timer-- > 0) return;
                $gameMessage.add(a.cfg.line);
                a.phase = 'waiting';
                a.timer = 10;
                return;
            }

            if (a.phase === 'waiting') {
                if (a.timer-- > 0) return;
                if (typeof $gameMessage !== 'undefined' && $gameMessage.isBusy()) return;
                a.phase = 'battle';
                return;
            }

            if (a.phase === 'battle') {
                this._active = null;
                this.lockPlayer(false);
                this._startBattle(a);
            }
        },

        /**
         * Arranca el combate con los mismos parametros que el comando original.
         * Se pasa este objeto como "this" del manejador: el de startTrainer en
         * PMZ_Battle.js no usa "this" (solo args), asi que no importa.
         */
        _startBattle: function (a) {
            if (typeof PluginManager === 'undefined' ||
                typeof PluginManager.callCommand !== 'function') return;
            PluginManager.callCommand(this, 'PMZ_Battle', 'startTrainer', a.args || {});
        },

        // ---------------------------------------------------------------------
        // Bloqueo del jugador
        // ---------------------------------------------------------------------

        lockPlayer: function (on) {
            this._lock = !!on;
        },

        isLocked: function () {
            return this._lock;
        },

        // ---------------------------------------------------------------------
        // Tic por frame
        // ---------------------------------------------------------------------

        tick: function () {
            if (!systemEnabled) return;
            if (this._active) { this._step(); return; }
            var player = (typeof $gamePlayer !== 'undefined') ? $gamePlayer : null;
            if (!player) return;
            for (var i = 0; i < this._sentries.length; i++) {
                var s = this._sentries[i];
                var cfg = this.cfg(s.key);
                if (!cfg || !cfg.enabled) continue;
                var ev = this._eventOf(s);
                if (!ev) { this._sentries.splice(i, 1); i--; continue; }
                if (!this._isLive(ev)) continue;   // sin pagina activa: todavia
                if (this.sees(ev, cfg)) {
                    if (s.spent) continue;        // ya gasto su turno: espera a que salga
                    this._begin(s, ev, cfg);
                    return;
                }
                s.spent = false;                  // el jugador salio de la zona
            }
        },

        /** Para los tests y para recargar mapas. */
        reset: function () {
            this._sentries = [];
            this._active = null;
            this._lock = false;
        }
    };

    if (typeof Game_Interpreter === 'undefined') return;

    // =========================================================================
    // 1) Interceptar el comando de plugin del evento.
    //    Este es el punto que sabe que evento ejecuto el comando: command357
    //    es un metodo de Game_Interpreter, asi que "this" es el interprete.
    //    (PluginManager.callCommand de esta version es antiguo y no lo pasa.)
    // =========================================================================
    var _command357 = Game_Interpreter.prototype.command357;
    Game_Interpreter.prototype.command357 = function (params) {
        if (systemEnabled && params) {
            // Igual que el motor: el nombre del plugin puede venir con ruta.
            var name = (typeof Utils !== 'undefined' && Utils &&
                typeof Utils.extractFileName === 'function')
                ? Utils.extractFileName(params[0]) : params[0];
            var cmd = params[1];
            if (name === 'PMZ_Battle' && (cmd === 'startTrainer' || cmd === 'startDoubleTrainer')) {
                var args = params[3] || {};
                // La misma resolucion de clave que el motor (startDoubleTrainer
                // se llama con trainer1/trainer2 en el mapa).
                var raw = args.trainer || args.trainer1 || '';
                var key = String(raw).toLowerCase();
                var cfg = PMZ.TrainerSight.cfg(key);
                if (cfg && cfg.enabled) {
                    var eventId = typeof this.eventId === 'function' ? this.eventId() : 0;
                    // Alta como vigia y NO se tira la batalla todavia.
                    PMZ.TrainerSight.register(eventId, key, args);
                    return true;
                }
            }
        }
        return _command357.apply(this, arguments);
    };

    // =========================================================================
    // 2) Tic: se engancha DESPUES de updateScene, para que el movimiento de los
    //    personajes ya se haya aplicado este frame y el paso del vigia gane.
    // =========================================================================
    if (typeof Scene_Map !== 'undefined' && typeof Scene_Map.prototype.update === 'function') {
        var _mapUpdate = Scene_Map.prototype.update;
        Scene_Map.prototype.update = function () {
            _mapUpdate.apply(this, arguments);
            try {
                PMZ.TrainerSight.tick();
            } catch (e) {
                // Un fallo aqui no debe dejar el mapa colgado.
                PMZ.TrainerSight._active = null;
                PMZ.TrainerSight.lockPlayer(false);
                console.error('[PMZ.TrainerSight] error en el tic', e);
            }
        };
    }

    // =========================================================================
    // 3) Bloqueo del jugador: solo se ignora su entrada, el resto sigue igual
    //    (que termine el paso que tenga a medias, las colisiones, etc.).
    // =========================================================================
    if (typeof Game_Player !== 'undefined' &&
        typeof Game_Player.prototype.moveByInput === 'function') {
        var _moveByInput = Game_Player.prototype.moveByInput;
        Game_Player.prototype.moveByInput = function () {
            if (PMZ.TrainerSight.isLocked()) return;
            _moveByInput.apply(this, arguments);
        };
    }

    if (typeof window !== 'undefined') {
        window.PMZ_TrainerSight = PMZ.TrainerSight;
    }
})();