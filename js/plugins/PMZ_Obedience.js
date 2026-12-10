// PMZ_Obedience.js
// ----------------------------------------------------------------------------
// Niveles de obediencia configurables.
//
// QUE HACE YA EL MOTOR (no lo cambia este plugin):
//   PMZ_Core.js   -> PMZ.Badges.obeyCheck(pokemon)   decide si el Pokemon obedece
//   PMZ_Battle.js -> lo llama al elegir movimiento: si no obedece, hay un 50% de
//                    que se rebele, pierda el turno y salga el mensaje "no te
//                    obedece!".
// O sea: la obediencia YA esta activa y YA esta conectada a la batalla.
//
// QUE LE FALTA AL MOTOR:
//   1. Ningun interruptor. No hay forma de desactivarla desde los datos.
//   2. Ningun limite propio. El tope sale del NUMERO de medallas
//      (PMZ_Core.js -> PMZ.Badges.levelCap): se ordenan los levelCap de
//      badges.json y se coge el que toque por posicion. Como badges.json mezcla
//      Kanto + Johto + Hoenn (24 medallas), con 0 medallas el tope cae al
//      levelCap mas bajo (12) y hasta un salvaje de nivel 20 se rebela en la
//      primera batalla.
//   3. Ningun interruptor en Opciones.
//
// QUE AÑADE ESTE PLUGIN:
//   Un bloque "obedience" en PMZ/badges.json:
//
//     "obedience": {
//       "enabled": true,      // Si:False -> la obediencia nunca se aplica
//       "levelBase": 20,      // tope con 0 medallas
//       "levelPerBadge": 5,   // cuanto sube el tope por cada medalla
//       "levelMax": 100       // tope absoluto (nunca se rebela por encima)
//     }
//
//   El tope se calcula como:   levelBase + levelPerBadge * medallas obtenidas
//   y se limita a levelMax. Un Pokemon de nivel <= tope obedece siempre; por
//   encima, puede rebelarse (el 50% lo pone PMZ_Battle, no este plugin).
//   Poniendo levelPerBadge en 0 tienes un tope fijo, sin escalado por medallas.
//
//   Ademas anade el conmutador "Obediencia de niveles" ON/OFF en
//   Opciones -> General, que se guarda en la configuracion del juego (la misma
//   que los volumenes, se aplica a TODAS las partidas) y manda sobre el JSON.
//
// Es REVERSIBLE: no modifica PMZ_Core.js ni PMZ_Battle.js, solo redefine
// PMZ.Badges.obeyCheck y anade un comando a Window_Options. Si quitas el plugin,
// la obediencia vuelve a ser la del motor (tope por numero de medallas).
// ----------------------------------------------------------------------------
/*:
 * @target MZ
 * @plugindesc v1.0.0 Niveles de obediencia configurables (lee PMZ/badges.json).
 * @author PMZ
 * @orderAfter PMZ_Core
 * @orderAfter PMZ_Battle
 *
 * @param option
 * @text Mostrar conmutador en Opciones
 * @desc Anade "Obediencia de niveles" ON/OFF en Opciones -> General. El valor
 * con el que arranca se toma de "enabled" del bloque obedience de badges.json.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @help
 * El motor ya trae obediencia por numero de medallas, pero sin interruptor ni
 * limites propios. Este plugin la sustituye por una regla configurable que se
 * lee del bloque "obedience" de PMZ/badges.json:
 *
 *   "obedience": {
 *     "enabled": true,
 *     "levelBase": 20,
 *     "levelPerBadge": 5,
 *     "levelMax": 100
 *   }
 *
 *   tope = levelBase + levelPerBadge * medallas obtenidas (acotado a levelMax)
 *
 * Con esos valores: 0 medallas -> tope 20, 1 -> 25, 2 -> 30 ... 16 -> tope 100
 * (a partir de ahi ya no hay rebelion porque topa con levelMax).
 *
 * - Pokemon con nivel igual o menor que el tope: obedece siempre.
 * - Por encima del tope: se rebela con un 50% de probabilidad (lo decide el
 *   motor, no este plugin), pierde el turno y sale "no te obedece!".
 * - levelPerBadge: 0 = tope fijo, sin escalado por medallas.
 * - levelMax: 100 = ninguna rebelion por muy alto que sea el nivel.
 *
 * Ademas puedes apagar la obediencia desde Opciones -> General sin tocar el
 * JSON: el interruptor "Obediencia de niveles" se guarda en la configuracion
 * del juego (junto a los volumenes), asi que se aplica a todas las partidas.
 *
 * Edita todo esto visualmente desde PMZ_Editor.html, pestana "Medallas".
 *
 * Si el bloque "obedience" no existe en badges.json se usan estos valores por
 * defecto: enabled true, levelBase 20, levelPerBadge 5, levelMax 100.
 */

(function () {
    'use strict';

    var PLUGIN_NAME = 'PMZ_Obedience';

    var params = (typeof PluginManager !== 'undefined' && PluginManager.parameters)
        ? (PluginManager.parameters(PLUGIN_NAME) || {})
        : {};
    // El parametro no definido se trata como "Si": el conmutador aparece.
    var showOption = params.option !== undefined ? params.option === 'true' : true;

    if (typeof PMZ === 'undefined') return;

    /** Convierte a numero, con respaldo si falta o no es valido. */
    function num(value, fallback) {
        var n = Number(value);
        return isFinite(n) ? n : fallback;
    }

    // =========================================================================
    // PMZ.Obedience - la regla configurable
    // =========================================================================
    PMZ.Obedience = {
        version: '1.0.0',

        DEFAULTS: {
            enabled: true,
            levelBase: 20,
            levelPerBadge: 5,
            levelMax: 100
        },

        /** El bloque "obedience" tal cual esta en badges.json (o null). */
        raw: function () {
            if (!PMZ.Data || typeof PMZ.Data.badges !== 'function') return null;
            var data = PMZ.Data.badges();
            return data && data.obedience ? data.obedience : null;
        },

        /** El bloque ya normalizado, con los valores por defecto rellenados. */
        config: function () {
            var r = this.raw() || {};
            return {
                enabled: typeof r.enabled === 'boolean' ? r.enabled : this.DEFAULTS.enabled,
                levelBase: num(r.levelBase, this.DEFAULTS.levelBase),
                levelPerBadge: num(r.levelPerBadge, this.DEFAULTS.levelPerBadge),
                levelMax: num(r.levelMax, this.DEFAULTS.levelMax)
            };
        },

        /** Valor con el que arranca el conmutador de Opciones. */
        configEnabled: function () {
            return this.config().enabled;
        },

        /** Si la obediencia esta activa ahora mismo (Opciones manda sobre el JSON). */
        isEnabled: function () {
            if (typeof ConfigManager !== 'undefined' && ConfigManager.pmzObedience !== undefined) {
                return ConfigManager.pmzObedience !== false;
            }
            return this.configEnabled();
        },

        /** Medallas obtenidas en la partida. */
        badgeCount: function () {
            if (typeof $gamePMZ === 'undefined' || !$gamePMZ) return 0;
            if (typeof $gamePMZ.badgeCount === 'function') return $gamePMZ.badgeCount() || 0;
            return ($gamePMZ._badges || []).length;
        },

        /** Tope de nivel actual: levelBase + levelPerBadge * medallas, acotado. */
        levelCap: function () {
            var c = this.config();
            var cap = c.levelBase + c.levelPerBadge * this.badgeCount();
            return Math.max(1, Math.min(c.levelMax, cap));
        },

        /** true = obedece. Sustituye a PMZ.Badges.obeyCheck. */
        obeyCheck: function (pokemon) {
            if (!pokemon) return true;
            if (!this.isEnabled()) return true;
            return (pokemon.level || 0) <= this.levelCap();
        }
    };

    // =========================================================================
    // El motor decide cuando se comprueba, aqui solo se cambia el "si/no"
    // =========================================================================
    if (PMZ.Badges) {
        PMZ.Badges._obeyCheckEngine = PMZ.Badges.obeyCheck;
        PMZ.Badges.obeyCheck = function (pokemon) {
            return PMZ.Obedience.obeyCheck(pokemon);
        };
    }

    // =========================================================================
    // Opciones -> General: conmutador ON/OFF, guardado con la partida
    // =========================================================================
    if (typeof ConfigManager !== 'undefined') {
        var _applyData = ConfigManager.applyData;
        ConfigManager.applyData = function (config) {
            _applyData.call(this, config);
            // Sin valor guardado todavia: se inicializa desde el JSON.
            if (this.pmzObedience === undefined) {
                this.pmzObedience = PMZ.Obedience.configEnabled();
            }
        };

        var _makeData = ConfigManager.makeData;
        ConfigManager.makeData = function () {
            var config = _makeData.call(this);
            config.pmzObedience = this.pmzObedience;
            return config;
        };
    }

    if (showOption && typeof Window_Options !== 'undefined' &&
        typeof Window_Options.prototype.makeCommandList === 'function') {
        var _makeCmd = Window_Options.prototype.makeCommandList;
        Window_Options.prototype.makeCommandList = function () {
            _makeCmd.call(this);
            this.addCommand('Obediencia de niveles', 'pmzObedience');
        };
    }

    // Para depuracion y para otros plugins
    if (typeof window !== 'undefined') {
        window.PMZ_Obedience = PMZ.Obedience;
    }
})();