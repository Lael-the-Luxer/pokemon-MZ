// PMZ_Battle_Extender.js
// ----------------------------------------------------------------------------
// Extension de batalla: animacion idle ligera para los Pokemon, paneo de
// camara muy leve y sacudida de pantalla al recibir golpes.
//
// Todo es REVERSIBLE (no toca PMZ_Battle.js) y configurable desde el menu
// de Opciones -> apartado "Batalla":
//   - Batalla: Animacion idle     (flotacion vertical suave)
//   - Batalla: Paneo de camara    (deriva horizontal muy leve)
//   - Batalla: Sacudida al golpe  (sacudida al impactar el defensor)
//
// Autor: PMZ
// ----------------------------------------------------------------------------
/*:
 * @target MZ
 * @plugindesc Extension de batalla: idle, paneo de camara y sacudida (configurable en Opciones).
 * @author PMZ
 *
 * @param idleAmplitude
 * @text Amplitud idle (px)
 * @desc Pixeles de flotacion vertical de la animacion idle.
 * @default 3
 *
 * @param panAmplitude
 * @text Amplitud paneo (px)
 * @desc Pixeles de deriva horizontal del paneo de camara.
 * @default 2.5
 *
 * @param shakeDuration
 * @text Duracion sacudida (frames)
 * @desc Cuantos frames dura la sacudida tras un golpe.
 * @default 14
 *
 * @param shakeMagnitude
 * @text Magnitud sacudida (px)
 * @desc Pixeles maximos de la sacudida al golpe.
 * @default 6
 *
 * @help
 * Plugin de extension para las batallas PMZ. No requiere configuracion
 * adicional: usa el menu de Opciones del juego para activar/desactivar
 * cada efecto en vivo.
 */

(function () {
    'use strict';

    var parameters = (typeof PluginManager !== 'undefined' && PluginManager.parameters)
        ? PluginManager.parameters('PMZ_Battle_Extender') : {};

    var PMZ_Battle_Extender = {
        idleAmp: parseFloat(parameters.idleAmplitude != null ? parameters.idleAmplitude : 3),
        panAmp: parseFloat(parameters.panAmplitude != null ? parameters.panAmplitude : 2.5),
        shakeDur: parseInt(parameters.shakeDuration != null ? parameters.shakeDuration : 14, 10),
        shakeMag: parseFloat(parameters.shakeMagnitude != null ? parameters.shakeMagnitude : 6)
    };

    // ------------------------------------------------------------------------
    // Configuracion persistente (Opciones)
    // ------------------------------------------------------------------------
    if (typeof ConfigManager !== 'undefined') {
        var _applyData = ConfigManager.applyData;
        ConfigManager.applyData = function (config) {
            _applyData.call(this, config);
            if (this.pmzIdleAnim === undefined) this.pmzIdleAnim = true;
            if (this.pmzCamPan === undefined) this.pmzCamPan = true;
            if (this.pmzHitShake === undefined) this.pmzHitShake = true;
        };

        var _makeData = ConfigManager.makeData;
        ConfigManager.makeData = function () {
            var config = _makeData.call(this);
            config.pmzIdleAnim = this.pmzIdleAnim;
            config.pmzCamPan = this.pmzCamPan;
            config.pmzHitShake = this.pmzHitShake;
            return config;
        };
    }

    // ------------------------------------------------------------------------
    // Menu de Opciones: grupo "Batalla"
    // ------------------------------------------------------------------------
    if (typeof Window_Options !== 'undefined') {
        var _makeCmd = Window_Options.prototype.makeCommandList;
        Window_Options.prototype.makeCommandList = function () {
            _makeCmd.call(this);
            this.addCommand('Batalla: Animación idle', 'pmzIdleAnim');
            this.addCommand('Batalla: Paneo de cámara', 'pmzCamPan');
            this.addCommand('Batalla: Sacudida al golpe', 'pmzHitShake');
        };
    }

    // ------------------------------------------------------------------------
    // Logica de animacion por sprite (delta-based, no pelea con los FX del juego)
    // ------------------------------------------------------------------------
    function phaseFor(sprite) {
        return (sprite.x * 0.013 + sprite.y * 0.017);
    }

    PMZ_Battle_Extender.triggerShake = function (sprite) {
        if (!sprite) return;
        if (sprite._pmzPhase === undefined) {
            sprite._pmzPhase = phaseFor(sprite);
            sprite._pmzBobLast = 0;
            sprite._pmzPanLast = 0;
            sprite._pmzShakeLast = 0;
        } else if (sprite._pmzShakeLast !== 0) {
            // limpia el residuo de una sacudida previa antes de reiniciar
            sprite.x -= sprite._pmzShakeLast;
            sprite.y -= sprite._pmzShakeLast;
            sprite._pmzShakeLast = 0;
        }
        sprite._pmzShakeT = PMZ_Battle_Extender.shakeDur;
        sprite._pmzShakeMag = PMZ_Battle_Extender.shakeMag;
    };

    PMZ_Battle_Extender.tick = function (scene) {
        if (!scene || !scene._playerSprite) return;
        var t = (Date.now() % 100000000) / 1000;
        var idleOn = ConfigManager.pmzIdleAnim !== false;
        var panOn = ConfigManager.pmzCamPan !== false;
        var sprites = [
            scene._playerSprite,
            scene._wildSprite,
            scene._wildSprite2,
            scene._playerSprite2
        ];
        for (var i = 0; i < sprites.length; i++) {
            var s = sprites[i];
            if (!s || !s.visible) continue;
            if (s._pmzPhase === undefined) {
                s._pmzPhase = phaseFor(s);
                s._pmzBobLast = 0;
                s._pmzPanLast = 0;
                s._pmzShakeLast = 0;
                s._pmzShakeT = 0;
            }

            // Flotacion idle (vertical)
            var bob = idleOn ? Math.sin(t * 2 + s._pmzPhase) * PMZ_Battle_Extender.idleAmp : 0;
            s.y += (bob - s._pmzBobLast);
            s._pmzBobLast = bob;

            // Paneo de camara (horizontal, muy leve)
            var panOff = panOn ? Math.sin(t * 0.5 + s._pmzPhase) * PMZ_Battle_Extender.panAmp : 0;
            s.x += (panOff - s._pmzPanLast);
            s._pmzPanLast = panOff;

            // Sacudida por impacto
            if (s._pmzShakeT > 0) {
                s._pmzShakeT--;
                var k = s._pmzShakeT / PMZ_Battle_Extender.shakeDur;
                var sh = Math.sin(Date.now() / 11) * s._pmzShakeMag * k;
                s.x += (sh - s._pmzShakeLast);
                s.y += (sh - s._pmzShakeLast);
                s._pmzShakeLast = sh;
            } else if (s._pmzShakeLast !== 0) {
                s.x -= s._pmzShakeLast;
                s.y -= s._pmzShakeLast;
                s._pmzShakeLast = 0;
            }
        }
    };

    // ------------------------------------------------------------------------
    // Enganche a la escena de batalla
    // ------------------------------------------------------------------------
    if (typeof Scene_PMZ_Battle !== 'undefined') {
        // update: ejecuta la logica original y luego nuestra animacion
        var _update = Scene_PMZ_Battle.prototype.update;
        Scene_PMZ_Battle.prototype.update = function () {
            _update.call(this);
            PMZ_Battle_Extender.tick(this);
        };

        // sacudida al impactar el defensor (playMoveAnimation)
        if (Scene_PMZ_Battle.prototype.playMoveAnimation) {
            var _playMove = Scene_PMZ_Battle.prototype.playMoveAnimation;
            Scene_PMZ_Battle.prototype.playMoveAnimation = function (moveData, targetSprite, attackerSprite) {
                _playMove.call(this, moveData, targetSprite, attackerSprite);
                if (ConfigManager.pmzHitShake !== false) {
                    PMZ_Battle_Extender.triggerShake(targetSprite);
                }
            };
        }
    }

    // Exponer para depuracion / otros plugins
    if (typeof window !== 'undefined') {
        window.PMZ_Battle_Extender = PMZ_Battle_Extender;
    }
})();
