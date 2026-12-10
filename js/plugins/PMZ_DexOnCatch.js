// PMZ_DexOnCatch.js
// ----------------------------------------------------------------------------
// Pokédex: al capturar una especie NUEVA (que todavía no tenías registrada
// como capturada) la Pokédex se abre automáticamente en la ficha de ese
// Pokémon ("Nueva entrada"), UNA VEZ TERMINADO el combate (al volver al mapa).
//
// Configurable desde Opciones del juego:
//   - Pokédex: Info al capturar (nuevo)   [ON/OFF]
//
// Es REVERSIBLE: no toca ningún archivo base, solo parchea prototipos con
// guards defensivos. Si lo desactivas en el plugin manager, vuelve al
// comportamiento original (capturar y seguir sin ventanas).
// ----------------------------------------------------------------------------
/*:
 * @target MZ
 * @plugindesc Pokédex: muestra la entrada al capturar una especie nueva (Opciones).
 * @author PMZ
 *
 * @help
 * Al capturar un Pokémon cuya especie aún no tenías capturada en la Pokédex y
 * con la opción "Pokédex: Info al capturar (nuevo)" en ON, el juego termina la
 * batalla con normalidad (Victoria!) y, AL VOLVER AL MAPA, abre la Pokédex
 * directamente en la ficha de esa especie ("Nueva entrada").
 *
 * Pulsa ESC para cerrarla y seguir jugando. Las re-capturas de especies ya
 * registradas no muestran la ventana. Todo se puede desactivar en Opciones.
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------------
    // Configuración persistente (Opciones)
    // ------------------------------------------------------------------------
    if (typeof ConfigManager !== 'undefined') {
        var _applyData = ConfigManager.applyData;
        ConfigManager.applyData = function (config) {
            _applyData.call(this, config);
            if (this.pmzDexOnCatch === undefined) this.pmzDexOnCatch = true;
        };

        var _makeData = ConfigManager.makeData;
        ConfigManager.makeData = function () {
            var config = _makeData.call(this);
            config.pmzDexOnCatch = this.pmzDexOnCatch;
            return config;
        };
    }

    // ------------------------------------------------------------------------
    // Opciones: conmutador booleano (ON/OFF en el menú de Opciones)
    // ------------------------------------------------------------------------
    if (typeof Window_Options !== 'undefined' &&
        typeof Window_Options.prototype.makeCommandList === 'function') {
        var _makeCmd = Window_Options.prototype.makeCommandList;
        Window_Options.prototype.makeCommandList = function () {
            _makeCmd.call(this);
            this.addCommand('Pokédex: Info al capturar (nuevo)', 'pmzDexOnCatch');
        };
    }

    // ------------------------------------------------------------------------
    // Batalla: detectar captura de especie nueva y abrir la Pokédex
    // DESPUÉS de terminar el combate (al volver al mapa), no durante la
    // victoria con el combate aún abierto.
    // ------------------------------------------------------------------------
    if (typeof Scene_PMZ_Battle !== 'undefined') {
        var _updateCaptured = Scene_PMZ_Battle.prototype.updateCaptured;
        Scene_PMZ_Battle.prototype.updateCaptured = function () {
            var wild = PMZ.Battle ? PMZ.Battle._wildPokemon : null;
            var isNew = !!(wild && wild.species && PMZ.Pokedex &&
                PMZ.Pokedex.isCaught && !PMZ.Pokedex.isCaught(wild.species));
            _updateCaptured.call(this);
            if (isNew && (!ConfigManager || ConfigManager.pmzDexOnCatch !== false) &&
                typeof Scene_PMZ_Pokedex !== 'undefined') {
                this._pendingDexAfterCatch = wild.species;
            }
        };

        // Al terminar la batalla se guarda la clave pendiente; el mapa la abre.
        var _updateEndBattle = Scene_PMZ_Battle.prototype.updateEndBattle;
        Scene_PMZ_Battle.prototype.updateEndBattle = function () {
            _updateEndBattle.call(this);
            if (this._pendingDexAfterCatch) {
                Scene_PMZ_Pokedex._openRegistrationKey = this._pendingDexAfterCatch;
                this._pendingDexAfterCatch = null;
            }
        };
    }

    // ------------------------------------------------------------------------
    // Mapa: al volver de la batalla, si hay una captura nueva pendiente, se
    // abre la Pokédex en la ficha ("Nueva entrada"). Solo se dispara cuando la
    // clave existe (captura nueva con la opción activada), así el resto de la
    // partida no cambia su comportamiento.
    // ------------------------------------------------------------------------
    if (typeof Scene_Map !== 'undefined' && Scene_Map.prototype) {
        var _mapStart = Scene_Map.prototype.start;
        Scene_Map.prototype.start = function () {
            if (_mapStart) _mapStart.call(this);
            if (Scene_PMZ_Pokedex && Scene_PMZ_Pokedex._openRegistrationKey) {
                SceneManager.push(Scene_PMZ_Pokedex);
            }
        };
    }

    // ------------------------------------------------------------------------
    // Pokédex: modo "nueva entrada" (abre directo en la ficha de la especie)
    // ------------------------------------------------------------------------
    if (typeof Scene_PMZ_Pokedex !== 'undefined') {
        Scene_PMZ_Pokedex._openRegistrationKey = null;

        var _create = Scene_PMZ_Pokedex.prototype.create;
        Scene_PMZ_Pokedex.prototype.create = function () {
            var regKey = Scene_PMZ_Pokedex._openRegistrationKey;
            Scene_PMZ_Pokedex._openRegistrationKey = null;
            _create.call(this);
            if (!regKey) return;
            var idx = this._speciesList ? this._speciesList.indexOf(regKey) : -1;
            if (idx < 0) idx = 0;
            this._selectedIndex = idx;
            this._registrationMode = true;
            this._pageMode = true;
            this._scroll = 0;
            if (this._listWindow && this._listWindow.deactivate) this._listWindow.deactivate();
            this._warmIcons();
            this.updateDetail();
            this.refreshFooter();
        };

        var _refreshFooter = Scene_PMZ_Pokedex.prototype.refreshFooter;
        Scene_PMZ_Pokedex.prototype.refreshFooter = function () {
            if (this._registrationMode) {
                if (this._footer) {
                    this._footer.contents.clear();
                    this._footer.contents.fontSize = 18;
                    this._footer.drawText('NUEVA ENTRADA EN LA POKEDEX \u00B7 ESC continuar',
                        10, 4, this._footer.width - 20, 'left');
                    this._footer.contents.fontSize = 28;
                }
                return;
            }
            _refreshFooter.call(this);
        };

        var _updatePageInput = Scene_PMZ_Pokedex.prototype.updatePageInput;
        Scene_PMZ_Pokedex.prototype.updatePageInput = function () {
            if (this._registrationMode) {
                if (Input.isTriggered('cancel')) {
                    Input.clear();
                    this.popScene();
                    return;
                }
                _updatePageInput.call(this);
                return;
            }
            _updatePageInput.call(this);
        };
    }

    // Expuesto para depuración / otros plugins
    if (typeof window !== 'undefined') {
        window.PMZ_DexOnCatch = { version: '0.9.23' };
    }
})();