// PMZ_TrainerLines.js
// ----------------------------------------------------------------------------
// Frases de entrenador: inicio de combate, victoria y derrota.
//
// QUE HACE YA EL MOTOR (y por que este plugin existe):
//
//   1. El dato YA esta. Los 60 entrenadores de PMZ/trainers.json tienen
//      "dialogue": { "intro": ..., "win": ..., "lose": ... }.
//
//   2. El motor SOLO lee una de las tres frases. PMZ_Battle.js busca
//          tData.dialogue.intro
//      y las otras dos no las lee nadie: "Victoria!" y "Has sido derrotado..."
//      estan escritas a pelo en PMZ_Battle.js. Es decir, el "win" y el "lose"
//      de los 60 entrenadores son datos muertos.
//
//   3. PEOR: esa lectura de "intro" no tiene guarda. Si un entrenador no
//      tiene "dialogue", PMZ_Battle.js revienta con
//          TypeError: Cannot read properties of undefined (reading 'intro')
//      al empezar el combate. Y el boton "+ Nuevo" del PMZ Editor crea
//      justo un entrenador sin "dialogue": uno creado desde el editor deja la
//      batalla colgada al empezar. tools/validate.js solo lo avisa por
//      consola ("TRAINER X sin dialogue"), no lo impide.
//
// QUE AÑADE ESTE PLUGIN:
//
//   - Usa las tres frases del entrenador. La de victoria sustituye a
//     "Victoria!" y la de derrota a "Has sido derrotado...", ambas escritas a
//     pelo en PMZ_Battle.js. La de inicio ya la leia el motor, pero con
//     guarda: si falta, se usa un texto por defecto en vez de petarse.
//
// QUE NO TOCA: no modifica ningun archivo base. Solo envuelve tres metodos
// de Scene_PMZ_Battle (startBattle, updateVictory, updateDefeat) y guarda los
// originales, asi que quitar el plugin devuelve el comportamiento del motor.
// Las recompensas (dinero y medalla) siguen mostrando sus mensajes propios.
// ----------------------------------------------------------------------------
/*:
 * @target MZ
 * @plugindesc v1.0.0 Usa las frases de victoria y derrota de los entrenadores.
 * @author PMZ
 * @orderAfter PMZ_Core
 * @orderAfter PMZ_Battle
 *
 * @param defaultIntro
 * @text Texto por defecto (sin frase de inicio)
 * @desc Se usa cuando el entrenador no tiene "dialogue.intro". Es el mismo
 * texto que ponia el motor.
 * @default Entrenador quiere luchar!
 *
 * @param onlyTrainer
 * @text Solo en combates de entrenador
 * @desc Las frases de victoria y derrota solo se aplican si hay entrenador
 * enemigo. En un combate salvaje se deja el texto del motor.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @help
 * Los entrenadores de PMZ/trainers.json ya traian tres frases en "dialogue":
 * intro (inicio del combate), win (tras ganar) y lose (tras perder). El motor
 * solo leia la primera: las otras dos no se usaban para nada y la lectura de
 * "intro" podia petar si un entrenador venia sin "dialogue".
 *
 * Este plugin usa las tres, y si faltan usa el texto de @param defaultIntro
 * en vez de fallar. Quitarlo devuelve el comportamiento original del motor.
 *
 * Edita las frases visualmente desde PMZ_Editor.html, en la pestaña
 * "Entrenadores": el boton de cada fila abre Clave, Nombre, Clase, Medalla,
 * Dinero, Pokemon y las tres frases.
 */

(function () {
    'use strict';

    var PLUGIN_NAME = 'PMZ_TrainerLines';

    var params = (typeof PluginManager !== 'undefined' && PluginManager.parameters)
        ? (PluginManager.parameters(PLUGIN_NAME) || {})
        : {};
    // El motor decia exactamente esto cuando no habia frase de inicio.
    var defaultIntro = params.defaultIntro !== undefined && params.defaultIntro !== ''
        ? params.defaultIntro : 'Entrenador quiere luchar!';
    var onlyTrainer = params.onlyTrainer !== undefined ? params.onlyTrainer === 'true' : true;

    if (typeof PMZ === 'undefined') return;

    // =========================================================================
    // Lectura de las frases (con guardas: aqui no se peta nada nunca)
    // =========================================================================
    PMZ.TrainerLines = {
        version: '1.0.0',

        /** El entrenador enemigo actual, o null. */
        trainer: function () {
            return PMZ.Battle && PMZ.Battle._enemyTrainer ? PMZ.Battle._enemyTrainer : null;
        },

        /** ¿Hay combate de entrenador ahora mismo? */
        inTrainerBattle: function () {
            return !!(PMZ.Battle && typeof PMZ.Battle.isTrainerBattle === 'function'
                && PMZ.Battle.isTrainerBattle());
        },

        /**
         * La frase del entrenador en uno de los tres momentos.
         * moment: 'intro' | 'win' | 'lose'
         * Devuelve '' si el entrenador no la tiene: el motor pone entonces
         * su propio texto, que es lo que se quiere.
         */
        phrase: function (moment) {
            var t = this.trainer();
            if (!t || !t.dialogue) return '';
            var line = t.dialogue[moment];
            return typeof line === 'string' ? line : '';
        },

        /** El trainer actual, pero con "dialogue" garantizado (nunca undefined). */
        safeTrainer: function () {
            var t = this.trainer();
            if (!t) return null;
            if (!t.dialogue || typeof t.dialogue !== 'object') t.dialogue = {};
            return t;
        },

        /** Frase de inicio, o el texto por defecto del plugin si no hay. */
        introText: function () {
            return this.phrase('intro') || defaultIntro;
        }
    };

    if (typeof Scene_PMZ_Battle === 'undefined') return;

    var Scene = Scene_PMZ_Battle.prototype;

    // =========================================================================
    // 1) Inicio del combate.
    //    El motor lee tData.dialogue.intro SIN GUARDA (PMZ_Battle.js). Hay que
    //    asegurarse de que exista ANTES de que corra el original, y poner el
    //    texto por defecto despues, porque si no el combate abre en blanco.
    // =========================================================================
    var _startBattle = Scene.startBattle;
    if (typeof _startBattle === 'function') {
        Scene.startBattle = function () {
            if (PMZ.TrainerLines.inTrainerBattle()) {
                // Antes del original: que .dialogue exista o el motor peta.
                PMZ.TrainerLines.safeTrainer();
            }
            _startBattle.apply(this, arguments);
            if (PMZ.TrainerLines.inTrainerBattle()) {
                // Despues: si el motor no encontro frase, ponemos la nuestra.
                if (!PMZ.TrainerLines.phrase('intro')) {
                    if (this._msgWindow) this._msgWindow.setText(defaultIntro);
                }
            }
        };
    }

    // =========================================================================
    // 2) Victoria. El motor escribe "Victoria!" en el paso 2 de updateVictory.
    //    Se deja correr el original (la maquina de estados no se toca) y solo
    //    se sustituye el texto visible.
    // =========================================================================
    var _updateVictory = Scene.updateVictory;
    if (typeof _updateVictory === 'function') {
        Scene.updateVictory = function () {
            // Solo ese paso escribe "Victoria!": en el resto no se toca nada.
            var isVictoryStep = this._victoryStep === 2;
            _updateVictory.apply(this, arguments);
            if (!isVictoryStep) return;
            if (onlyTrainer && !PMZ.TrainerLines.inTrainerBattle()) return;
            var line = PMZ.TrainerLines.phrase('win');
            if (line && this._msgWindow) this._msgWindow.setText(line);
        };
    }

    // =========================================================================
    // 3) Derrota. El motor escribe "Has sido derrotado..." en el paso 0 de
    //    updateDefeat. Mismo criterio: texto propio, estados intactos.
    // =========================================================================
    var _updateDefeat = Scene.updateDefeat;
    if (typeof _updateDefeat === 'function') {
        Scene.updateDefeat = function () {
            var isDefeatStep = !this._defeatStep;
            _updateDefeat.apply(this, arguments);
            if (!isDefeatStep) return;
            if (onlyTrainer && !PMZ.TrainerLines.inTrainerBattle()) return;
            var line = PMZ.TrainerLines.phrase('lose');
            if (line && this._msgWindow) this._msgWindow.setText(line);
        };
    }

    // Para depuracion y para otros plugins
    if (typeof window !== 'undefined') {
        window.PMZ_TrainerLines = PMZ.TrainerLines;
    }
})();