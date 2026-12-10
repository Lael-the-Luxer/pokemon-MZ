//=============================================================================
// PMZ_BattleEBDX_Anim.js
// Animaciones de batalla estilo EBDX (traduccion de los scripts Ruby de Elite Battle DX)
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.1.0 Animaciones EBDX: entrada, retirada, desmayo, captura, stats, objetos y mega evolucion.
 * @author PMZ Team (original Ruby: Elite Battle DX)
 * @orderAfter PMZ_Battle
 * @orderAfter PMZ_BattleEBDX
 *
 * @param enabled
 * @text Activar animaciones
 * @desc Si esta en No, la batalla se comporta como antes.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param folder
 * @text Carpeta de graficos EBDX
 * @desc Equivale a Graphics/EBDX/. Ahi dentro: Animations/Ballburst, Animations/Moves, Pictures/Pokeballs, Pictures/impact.
 * @default img/EBDX/
 *
 * @param animFps
 * @text Velocidad de diseno (ticks por segundo)
 * @desc EBDX esta pensado a 40. Sube para animaciones mas rapidas, baja para mas lentas.
 * @type number
 * @default 40
 *
 * @param animIntro
 * @text Entrada al iniciar combate
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animSendout
 * @text Lanzar Pokebola al sacar un Pokemon
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animRecall
 * @text Retirada al cambiar de Pokemon
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animFaint
 * @text Desmayo
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animHit
 * @text Parpadeo al recibir dano
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animStats
 * @text Particulas al subir / bajar stats
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animItem
 * @text Animacion al curar con objetos
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animMega
 * @text Mega evolucion y cambios de forma
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param animCapture
 * @text Captura (lanzamiento, absorcion y escape)
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param screenShake
 * @text Temblor de pantalla al caer
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param seSendout
 * @text SE al lanzar la bola
 * @desc Nombre de un SE de audio/se (sin extension). Vacio = sin sonido.
 * @default
 *
 * @param seRelease
 * @text SE al salir el Pokemon
 * @default
 *
 * @param seRecall
 * @text SE al retirar
 * @default
 *
 * @param seFaint
 * @text SE de desmayo
 * @default
 *
 * @param seHit
 * @text SE de golpe
 * @default
 *
 * @param seStatUp
 * @text SE de subida de stat
 * @default
 *
 * @param seStatDown
 * @text SE de bajada de stat
 * @default
 *
 * @param seHeal
 * @text SE de curacion
 * @default
 *
 * @param seMega
 * @text SE de mega evolucion
 * @default
 *
 * @help PMZ_BattleEBDX_Anim.js
 * ============================================================================
 * Segunda version (animada) de la apariencia EBDX para PMZ.
 * Traduce a JS las animaciones de los Ruby de Elite Battle DX:
 *   Battler_Sendout_Player / Opponent  -> entrada con Pokebola, rafaga y caida
 *   Battler_Recall                     -> retirada del Pokemon
 *   Scene_Ball_Burst / Dust_Particles  -> rafaga de la bola y polvo
 *   Animation_Core (desmayo, dano)     -> hundimiento y parpadeo al golpe
 *   STATUP / STATDOWN / USEITEM        -> particulas de stats y de objetos
 *   MEGAEVOLUTION / FORMCHANGE         -> mega evolucion y cambios de forma
 *   Battler_Capture                    -> lanzamiento, absorcion y escape
 *
 * NO toca la logica de PMZ_Battle / PMZ_BattleCore: solo engancha la
 * parte visual. Funciona con la apariencia PMZ_BattleEBDX (recomendado) o
 * con las ventanas originales.
 *
 * ORDEN DE PLUGINS
 *   PMZ_Battle -> PMZ_BattleEBDX -> PMZ_BattleEBDX_Anim
 *
 * GRAFICOS (los mismos del Ruby, con img en vez de Graphics)
 *   img/EBDX/Pictures/Pokeballs/<BALL>.png            hoja de 41x40 por cuadro
 *   img/EBDX/Animations/Ballburst/<BALL>_ray / _shine / _particle / _eff
 *   img/EBDX/Animations/Moves/ebItem1, ebShiny3, ebDustParticle, ebStar
 *   img/EBDX/Animations/Moves/ebMegaBg, ebMega001..006
 *   img/EBDX/Pictures/impact
 *   Si falta alguno, se dibuja un reemplazo sencillo: nunca da error.
 *   Funciona con .png y .PNG (importa en Linux).
 *
 * SONIDOS
 *   Por seguridad no se usa ningun SE por defecto (un SE que no existe hace
 *   fallar el juego). Pon el nombre de los tuyos en los parametros "SE ...".
 *
 * NO INCLUYE (por ahora)
 *   Las pantallas de transicion de entrada (VS, fondos de entrenador), las
 *   animaciones propias de cada ataque y el cambio visual de Sustituto.
 * ============================================================================
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------
    // Parametros
    // ------------------------------------------------------------------
    var PLUGIN_NAME = 'PMZ_BattleEBDX_Anim';
    try {
        var cs = document.currentScript;
        if (cs && cs.src) {
            var f = decodeURIComponent(cs.src.split('?')[0]).split('/').pop();
            PLUGIN_NAME = f.replace(/\.js$/i, '') || PLUGIN_NAME;
        }
    } catch (e) { /* nombre por defecto */ }
    var LOG = '[' + PLUGIN_NAME + '] ';

    function P() {
        try { return PluginManager.parameters(PLUGIN_NAME) || {}; } catch (e) { return {}; }
    }
    function str(n, d) { var v = P()[n]; return (v !== undefined && v !== '') ? String(v) : d; }
    function num(n, d) { var v = parseFloat(P()[n]); return isNaN(v) ? d : v; }
    function bool(n, d) { var v = P()[n]; if (v === undefined || v === '') return d; return v === 'true'; }
    function root() {
        var f = str('folder', 'img/EBDX/');
        return f.charAt(f.length - 1) === '/' ? f : f + '/';
    }
    function sfx(param) {
        var name = str(param, '');
        if (!name) return;
        try { AudioManager.playSe({ name: name, volume: 80, pitch: 100, pan: 0 }); }
        catch (e) { /* sin sonido */ }
    }

    // ------------------------------------------------------------------
    // Utilidades
    // ------------------------------------------------------------------
    function rnd(n) { return Math.floor(Math.random() * n); }
    function deg(a) { return a * Math.PI / 180; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function pick(arr) { return arr[rnd(arr.length)]; }
    function U() { return Math.min(Graphics.boxWidth / 512, Graphics.boxHeight / 384); }
    function tone(sp, v) { sp.setColorTone([v, v, v, 0]); }

    /** Curva cuadratica de Bezier, como calculateCurve de Essentials. */
    function curve(x1, y1, x2, y2, x3, y3, n) {
        var out = [];
        for (var i = 0; i < n; i++) {
            var t = n > 1 ? i / (n - 1) : 1, u = 1 - t;
            out.push([u * u * x1 + 2 * u * t * x2 + t * t * x3,
                      u * u * y1 + 2 * u * t * y2 + t * t * y3]);
        }
        return out;
    }

    function circleBmp(d, color) {
        var b = new Bitmap(Math.max(2, Math.round(d)), Math.max(2, Math.round(d)));
        b.drawCircle(b.width / 2, b.height / 2, b.width / 2, color);
        return b;
    }
    function rectBmp(w, h, color) {
        var b = new Bitmap(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
        b.fillRect(0, 0, b.width, b.height, color);
        return b;
    }

    // ------------------------------------------------------------------
    // Imagenes: .png / .PNG, con reemplazo si no existen
    // ------------------------------------------------------------------
    var pics = {};
    function picEntry(path) {
        var e = pics[path];
        if (!e) {
            e = pics[path] = { tries: [path + '.png', path + '.PNG'], i: 0, bitmap: null };
            e.bitmap = Bitmap.load(e.tries[0]);
        }
        return e;
    }
    /** true = lista, false = cargando, 'fail' = no existe. */
    function picState(e) {
        if (e.bitmap.isError() && e.i < e.tries.length - 1) {
            e.i++;
            e.bitmap = Bitmap.load(e.tries[e.i]);
        }
        if (e.bitmap.isReady()) return true;
        if (e.bitmap.isError() && e.i >= e.tries.length - 1) return 'fail';
        return false;
    }

    /** Sprite que prueba varias rutas y, si ninguna existe, usa un bitmap generado. */
    function AssetSprite() { this.initialize.apply(this, arguments); }
    AssetSprite.prototype = Object.create(Sprite.prototype);
    AssetSprite.prototype.constructor = AssetSprite;
    AssetSprite.prototype.initialize = function (paths, fallback) {
        Sprite.prototype.initialize.call(this);
        this._paths = (paths || []).slice();
        this._fallback = fallback || null;
        this._pi = 0;
        this._entry = null;
        this._usedFallback = false;
        this.pickNext();
    };
    AssetSprite.prototype.pickNext = function () {
        var path = this._paths[this._pi];
        if (path) {
            this._entry = picEntry(path);
            this.bitmap = this._entry.bitmap;
        } else {
            this._entry = null;
            this._usedFallback = true;
            this.bitmap = this._fallback ? this._fallback() : null;
        }
    };
    AssetSprite.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (!this._entry) return;
        var st = picState(this._entry);
        if (this.bitmap !== this._entry.bitmap) this.bitmap = this._entry.bitmap;
        if (st === 'fail') { this._pi++; this.pickNext(); }
    };
    AssetSprite.prototype.isDone = function () {
        if (!this._entry) return true;
        var st = picState(this._entry);
        return st === true || (st === 'fail' && this._pi >= this._paths.length - 1);
    };

    // ------------------------------------------------------------------
    // Motor de animaciones: corrutinas (generadores) avanzadas por "ticks"
    // ------------------------------------------------------------------
    function Runner(scene) {
        this.scene = scene;
        this.tasks = [];
        this.fx = [];
    }
    Runner.prototype.tickPerFrame = function () { return Math.max(0.1, num('animFps', 40) / 60); };

    /** Inserta un sprite de efectos por debajo de las ventanas. */
    Runner.prototype.addFx = function (sp) {
        var sc = this.scene, idx = sc.children.length;
        try {
            if (sc._windowLayer) idx = Math.max(0, sc.children.indexOf(sc._windowLayer));
        } catch (e) { /* al final */ }
        if (sc.addChildAt) sc.addChildAt(sp, Math.min(idx, sc.children.length));
        else sc.addChild(sp);
        this.fx.push(sp);
        return sp;
    };
    Runner.prototype.removeFx = function (sp) {
        var i = this.fx.indexOf(sp);
        if (i >= 0) this.fx.splice(i, 1);
        try { if (sp.parent) sp.parent.removeChild(sp); } catch (e) { /* ya quitado */ }
    };
    Runner.prototype.play = function (genFn, blocking, name) {
        var task = { gen: genFn(), wait: 0, done: false, blocking: blocking !== false, name: name || '' };
        this.tasks.push(task);
        return task;
    };
    Runner.prototype.busy = function () {
        for (var i = 0; i < this.tasks.length; i++) {
            if (this.tasks[i].blocking && !this.tasks[i].done) return true;
        }
        return false;
    };
    Runner.prototype.update = function () {
        var dt = this.tickPerFrame();
        for (var k = 0; k < this.fx.length; k++) {
            if (this.fx[k].update) this.fx[k].update();
        }
        for (var i = 0; i < this.tasks.length; i++) {
            var t = this.tasks[i];
            if (t.done) continue;
            t.wait -= dt;
            var guard = 0;
            while (t.wait <= 0 && !t.done && guard++ < 4) {
                var r;
                try { r = t.gen.next(); }
                catch (e) {
                    console.error(LOG + 'error en la animacion "' + t.name + '":', e);
                    t.done = true;
                    break;
                }
                if (r.done) { t.done = true; break; }
                t.wait += Math.max(1, +r.value || 1);
            }
        }
        if (this.tasks.length) {
            this.tasks = this.tasks.filter(function (t) { return !t.done; });
        }
    };

    // ------------------------------------------------------------------
    // Geometria de sprites de Pokemon (en PMZ el ancla es la esquina)
    // ------------------------------------------------------------------
    function bitmapReady(sp) {
        return !!(sp && sp.bitmap && sp.bitmap.isReady && sp.bitmap.isReady() && sp.bitmap.width > 0);
    }
    function homeOf(sp) {
        if (!sp._ebdxHome) {
            sp._ebdxHome = { x: sp.x, y: sp.y, sx: sp.scale.x || 1, sy: sp.scale.y || 1 };
        }
        return sp._ebdxHome;
    }
    function homeSize(sp) {
        var h = homeOf(sp);
        return { w: (sp.bitmap ? sp.bitmap.width : 0) * h.sx, h: (sp.bitmap ? sp.bitmap.height : 0) * h.sy };
    }
    /** Mueve el ancla sin que el sprite se desplace visualmente. */
    function setPivot(sp, ax, ay) {
        var w = (sp.bitmap ? sp.bitmap.width : 0) * sp.scale.x;
        var h = (sp.bitmap ? sp.bitmap.height : 0) * sp.scale.y;
        var tlx = sp.x - sp.anchor.x * w, tly = sp.y - sp.anchor.y * h;
        sp.anchor.set(ax, ay);
        sp.x = tlx + ax * w;
        sp.y = tly + ay * h;
    }
    function restoreSprite(sp) {
        var h = homeOf(sp);
        sp.anchor.set(0, 0);
        sp.x = h.x; sp.y = h.y;
        sp.scale.set(h.sx, h.sy);
        sp.rotation = 0;
        sp.opacity = 255;
        sp.visible = true;
        try { sp.mask = null; } catch (e) { /* sin mascara */ }
        tone(sp, 0);
        sp._fxHome = null;
    }
    function centerOf(sp) {
        var h = homeOf(sp), s = homeSize(sp);
        return { x: h.x + s.w / 2, y: h.y + s.h / 2 };
    }
    function isPlayerSprite(scene, sp) {
        return sp === scene._playerSprite || sp === scene._playerSprite2;
    }
    function pokemonOfSprite(scene, sp) {
        if (sp === scene._playerSprite) return PMZ.Battle._playerPokemon;
        if (sp === scene._playerSprite2) return PMZ.Battle._playerPokemon2;
        if (sp === scene._wildSprite) return PMZ.Battle._wildPokemon;
        if (sp === scene._wildSprite2) return PMZ.Battle._wildPokemon2;
        return null;
    }
    function waitBitmap(sp, max) {
        // generador auxiliar: espera a que el bitmap del sprite este listo
        return (function* () {
            var n = 0;
            while (!bitmapReady(sp) && n++ < (max || 90)) yield 1;
        })();
    }

    // ------------------------------------------------------------------
    // Cajas de datos (PMZ_BattleEBDX o ventanas originales)
    // ------------------------------------------------------------------
    function boxBase(box) {
        if (typeof box._bx === 'number') return { x: box._bx, y: box._by };
        if (!box._ebdxBase) box._ebdxBase = { x: box.x, y: box.y };
        return box._ebdxBase;
    }
    function boxOffset(box, dx, dy) {
        if (!box) return;
        var b = boxBase(box);
        box.fxDX = dx; box.fxDY = dy;
        box.x = b.x + dx;
        box.y = b.y + dy;
    }
    function boxAlpha(box, a) {
        if (!box) return;
        if (box._ebdxA0 === undefined) box._ebdxA0 = (typeof box.opacity === 'number') ? box.opacity : 255;
        var v = clamp(a, 0, 255);
        if ('contentsOpacity' in box) {
            box.contentsOpacity = v;
            box.opacity = box._ebdxA0 * v / 255;
        } else {
            box.opacity = v;
        }
    }
    function boxRest(box) {
        if (!box) return;
        boxOffset(box, 0, 0);
        if ('contentsOpacity' in box) { box.contentsOpacity = 255; box.opacity = box._ebdxA0 !== undefined ? box._ebdxA0 : box.opacity; }
        else box.opacity = 255;
    }
    function boxOf(scene, pokemon) {
        try { return scene._getTargetHP(pokemon); } catch (e) { return null; }
    }
    /** Entrada de la caja de datos (slide + fundido). */
    function* boxAppear(scene, box, fromPlayer) {
        if (!box) return;
        var dir = fromPlayer ? 1 : -1, dist = 150 * U();
        boxAlpha(box, 0);
        boxOffset(box, dir * dist, 0);
        box.visible = true;
        for (var i = 1; i <= 14; i++) {
            var t = i / 14, e = 1 - (1 - t) * (1 - t);
            boxOffset(box, dir * dist * (1 - e), 0);
            boxAlpha(box, 255 * e);
            yield 1;
        }
        boxRest(box);
    }

    // ------------------------------------------------------------------
    // Rafaga de la Pokebola (Scene_Ball_Burst.rb)
    // ------------------------------------------------------------------
    function ballFile(ball) { return String(ball || 'POKEBALL').toUpperCase(); }

    function BallBurst(runner, x, y, factor, ball) {
        var name = ballFile(ball), dir = root() + 'Animations/Ballburst/';
        this.r = runner;
        this.factor = factor;
        this.x = x; this.y = y;
        this.index = 0;
        this.tone = 255;
        this.catching = false;
        this.isRecall = false;
        this.szoom = []; this.pzoom = []; this.poy = []; this.rangl = []; this.rad = [];
        this.fp = {};
        var fp = this.fp, j, k;
        function make(suffix, fb) {
            return new AssetSprite([dir + name + '_' + suffix, dir + 'POKEBALL_' + suffix], fb);
        }
        for (j = 0; j < 8; j++) {
            var s = fp['s' + j] = make('ray', function () { return rectBmp(72, 8, '#ffffff'); });
            s.anchor.set(0, 0.5);
            s.scale.set(0, 0);
            tone(s, 255);
            s.x = x; s.y = y;
            s.rotation = deg(rnd(360));
            this.szoom.push(pick([1.0, 1.25, 0.75, 0.5]) * factor);
            runner.addFx(s);
        }
        var cir = fp.cir = make('shine', function () { return circleBmp(72, '#ffffff'); });
        cir.anchor.set(0.5, 0.5);
        cir.scale.set(0, 0);
        tone(cir, 255);
        cir.x = x; cir.y = y;
        runner.addFx(cir);
        for (k = 0; k < 16; k++) {
            var suffix = pick(['particle', 'eff']);
            var p = fp['p' + k] = make(suffix, function () { return circleBmp(14, '#ffffff'); });
            p.anchor.set(0.5, 0.5);
            this.pzoom.push(pick([1.0, 0.3, 0.75, 0.5]) * factor);
            p.scale.set(factor, factor);
            tone(p, 255);
            p.x = x; p.y = y;
            p.opacity = 0;
            p.rotation = deg(rnd(360));
            this.rangl.push(rnd(360));
            this.poy.push(rnd(4) + 3);
            this.rad.push(0);
            runner.addFx(p);
        }
    }
    BallBurst.prototype.setTones = function () {
        var t = Math.round(this.tone), j, k;
        for (j = 0; j < 8; j++) tone(this.fp['s' + j], t);
        for (k = 0; k < 16; k++) tone(this.fp['p' + k], t);
        tone(this.fp.cir, t);
    };
    BallBurst.prototype.update = function () {
        if (this.catching) return this.reverse();
        var fp = this.fp, i = this.index, f = this.factor, j, k;
        for (j = 0; j < 8; j++) {
            if (i < 4 || j > Math.floor((i - 4) / 2)) continue;
            var s = fp['s' + j];
            s.scale.x += this.szoom[j] * 0.1;
            s.scale.y += this.szoom[j] * 0.1;
            if (s.scale.x >= 1) s.opacity -= 8;
        }
        for (k = 0; k < 16; k++) {
            if (i < 4 || k > (i - 4)) continue;
            var p = fp['p' + k];
            if (i < 22) p.opacity += 25.5;
            p.scale.x -= (p.scale.x - this.pzoom[k]) * 0.1;
            p.scale.y -= (p.scale.y - this.pzoom[k]) * 0.1;
            this.rad[k] += this.poy[k] * f;
            var a = deg(this.rangl[k]), r = this.rad[k];
            p.x = this.x + r * Math.cos(a);
            p.y = this.y - r * Math.sin(a);
            p.rotation += deg(4);
        }
        if (i >= 22) {
            for (j = 0; j < 8; j++) fp['s' + j].opacity -= 26;
            for (k = 0; k < 16; k++) fp['p' + k].opacity -= 26;
            fp.cir.opacity -= 26;
        }
        if (i >= 4 && this.tone > 0) this.tone = Math.max(0, this.tone - 25.5);
        this.setTones();
        fp.cir.scale.x += (f * 1.5 - fp.cir.scale.x) * 0.06;
        fp.cir.scale.y += (f * 1.5 - fp.cir.scale.y) * 0.06;
        fp.cir.rotation -= deg(4);
        this.index++;
    };
    BallBurst.prototype.reverse = function () {
        var fp = this.fp, i = this.index, f = this.factor, j, k;
        if (i >= 4 && this.tone > 0) this.tone = Math.max(0, this.tone - 25.5);
        for (j = 0; j < 8; j++) {
            if (i < 4 || j > Math.floor((i - 4) / 2) || this.isRecall) continue;
            var s = fp['s' + j];
            s.scale.x += this.szoom[j] * 0.1;
            s.scale.y += this.szoom[j] * 0.1;
            if (s.scale.x >= 1) s.opacity -= 8;
        }
        if (i >= 22) for (j = 0; j < 8; j++) fp['s' + j].opacity -= 26;
        for (j = 0; j < 8; j++) tone(fp['s' + j], Math.round(this.tone));
        for (k = 0; k < 16; k++) {
            var a = deg(k * 22.5 + 11.5 + i * 4), r = 128 * f - i * 8 * f;
            var p = fp['p' + k];
            p.x = this.x + r * Math.cos(a);
            p.y = this.y - r * Math.sin(a);
            p.rotation += deg(8);
            if (i < 8) p.opacity += 32; else p.opacity -= 32;
        }
        tone(fp.cir, Math.round(this.tone));
        fp.cir.scale.x -= (fp.cir.scale.x - 0.5 * f) * 0.06;
        fp.cir.scale.y -= (fp.cir.scale.y - 0.5 * f) * 0.06;
        if (i < 16) fp.cir.opacity += 25.5; else fp.cir.opacity -= 16;
        fp.cir.rotation -= deg(4);
        this.index++;
    };
    BallBurst.prototype.startCatching = function () {
        this.catching = true;
        var f = this.factor, k;
        for (k = 0; k < 16; k++) {
            var a = deg(k * 22.5 + 11.5), r = 128 * f, p = this.fp['p' + k];
            p.x = this.x + r * Math.cos(a);
            p.y = this.y - r * Math.sin(a);
            tone(p, 0);
            p.opacity = 0;
        }
        this.fp.cir.scale.set(2 * f, 2 * f);
    };
    BallBurst.prototype.recall = function () { this.isRecall = true; this.startCatching(); };
    BallBurst.prototype.dispose = function () {
        for (var k in this.fp) this.r.removeFx(this.fp[k]);
        this.fp = {};
    };

    // ------------------------------------------------------------------
    // Polvo al caer un Pokemon pesado (Scene_Dust_Particles.rb)
    // ------------------------------------------------------------------
    function Dust(runner, cx, groundY, halfW, factor) {
        this.r = runner;
        this.x = cx;
        this.fp = [];
        var max = 16 + Math.floor(halfW / (16 * factor)), j;
        this.index = 0;
        for (j = 0; j < max; j++) {
            var s = new AssetSprite([root() + 'Animations/Moves/ebDustParticle'],
                function () { return circleBmp(20, 'rgba(190,170,140,0.9)'); });
            s.anchor.set(0.5, 0.5);
            s.opacity = 0;
            s.rotation = deg(rnd(360));
            s.x = cx - halfW + rnd(Math.max(2, halfW * 2));
            s.y = groundY - 16 * factor + rnd(Math.max(2, 32 * factor));
            var z = pick([1, 0.8, 0.9, 0.7]) * factor;
            s.scale.set(z, z);
            runner.addFx(s);
            this.fp.push(s);
        }
    }
    Dust.prototype.update = function () {
        var i = this.index;
        for (var j = 0; j < this.fp.length; j++) {
            var s = this.fp[j];
            if (i < 10) s.opacity += 25.5;
            if (i >= 14) s.opacity -= 25.5;
            if (s.x >= this.x) { s.rotation += deg(4); s.x += 2; }
            else { s.rotation -= deg(4); s.x -= 2; }
        }
        this.index++;
    };
    Dust.prototype.dispose = function () {
        for (var j = 0; j < this.fp.length; j++) this.r.removeFx(this.fp[j]);
        this.fp = [];
    };

    // ------------------------------------------------------------------
    // Pokebola (hoja de 41x40 por cuadro, como en EBDX)
    // ------------------------------------------------------------------
    function ballOf(p) {
        var b = p && (p.ball || p.pokeball || p.caughtBall || p.pokeBall || p.poke_ball);
        return ballFile(b || 'POKEBALL');
    }
    function makeBall(runner, name) {
        var dir = root() + 'Pictures/Pokeballs/';
        var sp = new AssetSprite([dir + name, dir + 'POKEBALL'],
            function () {
                var b = new Bitmap(40, 40);
                b.drawCircle(20, 20, 18, '#e03030');
                b.fillRect(2, 20, 36, 18, '#f0f0f0');
                b.drawCircle(20, 20, 6, '#404040');
                return b;
            });
        sp.anchor.set(0.5, 0.5);
        sp.opacity = 0;
        sp.setBallFrame = function (i) {
            var b = this.bitmap;
            if (!b || !b.isReady() || this._usedFallback) return;
            var rows = Math.floor(b.height / 40);
            if (rows < 1) return;
            this.setFrame(0, (i % rows) * 40, Math.min(41, b.width), 40);
        };
        runner.addFx(sp);
        return sp;
    }

    // ------------------------------------------------------------------
    // Temblor de pantalla
    // ------------------------------------------------------------------
    function sceneShakeTargets(scene) {
        var list = [scene._bgSprite, scene._playerSprite, scene._playerSprite2, scene._wildSprite, scene._wildSprite2];
        return list.filter(function (s) { return !!s; });
    }
    function* shakeScene(scene, mult) {
        if (!bool('screenShake', true)) return;
        var targets = sceneShakeTargets(scene), j, t;
        for (j = 0; j < 8; j++) {
            var dy = (j < 4 ? 2 : -2) * mult * U();
            for (t = 0; t < targets.length; t++) targets[t].y += dy;
            yield 1;
        }
    }
    function weightKg(p) {
        try {
            var d = PMZ.Data.species(p.species) || {};
            var w = d.weight || d.weightKg || p.weight;
            return typeof w === 'number' ? w : 0;
        } catch (e) { return 0; }
    }

    // ------------------------------------------------------------------
    // Brillo de Pokemon variocolor (Shiny)
    // ------------------------------------------------------------------
    function* shinySparkle(scene, sp) {
        var r = scene._ebdx, c = centerOf(sp), s = homeSize(sp), parts = [], j;
        for (j = 0; j < 12; j++) {
            var z = pick([1, 0.75, 1.25, 0.5]) * U();
            var star = new AssetSprite([root() + 'Animations/Moves/ebShiny3'],
                function () { return circleBmp(16, '#fff8b0'); });
            star.anchor.set(0.5, 0.5);
            star.opacity = 0;
            star.scale.set(z, z);
            star.x = c.x - s.w / 3 + rnd(Math.max(2, s.w * 0.66));
            star.y = c.y - s.h / 3 + rnd(Math.max(2, s.h * 0.66));
            r.addFx(star);
            parts.push(star);
        }
        for (var i = 0; i < 32; i++) {
            for (var k = 0; k < 12; k++) {
                if (k > i) continue;
                var p = parts[k];
                p.opacity += 51;
                if (p.opacity >= 255 && p.scale.x > 0) {
                    p.scale.x -= p.scale.x * 0.25;
                    p.scale.y -= p.scale.y * 0.25;
                }
            }
            yield 1;
        }
        parts.forEach(function (p) { r.removeFx(p); });
    }

    // ==================================================================
    // ENTRADA (Battler_Sendout_Player / Opponent)
    // ==================================================================
    function* sendoutAnim(scene, sp, opts) {
        opts = opts || {};
        var r = scene._ebdx, pk = pokemonOfSprite(scene, sp);
        var player = isPlayerSprite(scene, sp);
        var ui = U();
        var home = homeOf(sp);
        var box = pk ? boxOf(scene, pk) : null;
        var ghost = opts.ghost || null;

        // Preparar: sprite oculto hasta que salga de la bola
        sp.visible = false;
        yield* waitBitmap(sp, 90);
        restoreSprite(sp);
        sp.visible = false;
        var size = homeSize(sp);
        var drop = (player ? 120 : 50) * ui;
        var C = { x: home.x + size.w / 2, y: home.y + size.h - drop - size.h / 2 };
        setPivot(sp, 0.5, 0.5);
        sp.x = C.x; sp.y = C.y;
        sp.scale.set(0, 0);
        tone(sp, 255);
        if (box) { boxAlpha(box, 0); box.visible = true; }

        // Retirada previa (cambio de Pokemon del jugador)
        if (ghost) yield* recallAnim(scene, ghost, opts.ghostPokemon, true);

        var ball = makeBall(r, ballOf(pk));
        var bz = 0.75 * 2 * ui;
        ball.scale.set(bz, bz);
        var frame = 0, path, steps;
        if (player) {
            path = curve(C.x - 100 * ui, C.y + 50 * ui, C.x - 40 * ui, C.y - 50 * ui, C.x, C.y, 28);
            steps = 48;
        } else {
            path = curve(C.x, C.y, C.x, C.y - 50 * ui, C.x, C.y, 30);
            steps = 30;
        }
        sfx('seSendout');
        var j;
        for (j = 0; j < steps; j++) {
            frame = (frame + 1) % 8;
            ball.setBallFrame(frame);
            var pt = path[Math.min(j, path.length - 1)];
            ball.x = pt[0]; ball.y = pt[1];
            ball.opacity += player ? 42 : 51;
            yield 1;
        }

        // Liberacion
        sp.visible = true;
        if (box) r.play(function () { return boxAppear(scene, box, player); }, false, 'boxAppear');
        var burst = new BallBurst(r, ball.x, ball.y, player ? ui : ui, ballOf(pk));
        sfx('seRelease');
        var zs = curve(0, 0, 1, 20, 2, 10, 20);
        for (j = 0; j < 20; j++) {
            burst.update();
            if (j >= 4) {
                ball.opacity -= 51;
                var zf = zs[j][1] / 10;
                sp.scale.set(home.sx * zf, home.sy * zf);
            }
            yield 1;
        }
        for (j = 0; j < 22; j++) {
            burst.update();
            if (j === 21) burst.dispose();
            if (j >= 8) {
                var t0 = (255 - (j - 7) * 51);
                tone(sp, Math.max(0, t0));
            }
            yield 1;
        }
        r.removeFx(ball);

        // Caida al suelo
        sp.scale.set(home.sx, home.sy);
        tone(sp, 0);
        var step = (player ? 12 : 5) * ui;
        for (j = 1; j <= 10; j++) { sp.y += step; yield 1; }
        sp.y = home.y + size.h / 2;

        // Temblor y polvo si es pesado
        var kg = pk ? weightKg(pk) : 0, heavy = kg >= 291;
        var dust = heavy ? new Dust(r, sp.x, home.y + size.h, size.w / 2 - 16 * ui, ui) : null;
        yield* shakeScene(scene, heavy ? 2 : 1);
        if (dust) {
            for (j = 0; j <= 24; j++) { dust.update(); yield 1; }
            dust.dispose();
        }

        restoreSprite(sp);
        if (box) boxRest(box);
        if (pk && (pk.shiny || pk.isShiny)) yield* shinySparkle(scene, sp);
    }

    // Aparicion de un Pokemon salvaje (sin bola)
    function* wildEntryAnim(scene, sp) {
        var r = scene._ebdx, pk = pokemonOfSprite(scene, sp), home = homeOf(sp);
        var box = pk ? boxOf(scene, pk) : null;
        sp.visible = false;
        yield* waitBitmap(sp, 90);
        restoreSprite(sp);
        var dx = 90 * U(), i;
        if (box) { boxAlpha(box, 0); box.visible = true; }
        tone(sp, 255);
        sp.opacity = 0;
        sp.x = home.x + dx;
        for (i = 1; i <= 26; i++) {
            var t = i / 26, e = 1 - Math.pow(1 - t, 3);
            sp.x = home.x + dx * (1 - e);
            sp.opacity = 255 * Math.min(1, t * 2);
            if (i > 10) tone(sp, Math.max(0, 255 - (i - 10) * 16));
            yield 1;
        }
        restoreSprite(sp);
        if (box) {
            yield* boxAppear(scene, box, false);
        }
    }

    // ==================================================================
    // RETIRADA (Battler_Recall.rb)
    // ==================================================================
    function makeGhost(scene, sp) {
        if (!sp || !bitmapReady(sp) || !sp.visible) return null;
        var g = new Sprite(sp.bitmap);
        var h = homeOf(sp), s = homeSize(sp);
        g.anchor.set(0.5, 0.5);
        g.scale.set(h.sx, h.sy);
        g.x = h.x + s.w / 2;
        g.y = h.y + s.h / 2;
        scene._ebdx.addFx(g);
        return g;
    }
    function* recallAnim(scene, ghost, pokemon, hideBox) {
        var r = scene._ebdx, ui = U();
        var z0x = ghost.scale.x, z0y = ghost.scale.y;
        var burst = new BallBurst(r, ghost.x, ghost.y, ghost.scale.x * 1, ballOf(pokemon));
        burst.recall();
        sfx('seRecall');
        for (var i = 0; i < 32; i++) {
            if (i < 20) {
                tone(ghost, Math.min(255, Math.round(25.5 * (i + 1))));
                ghost.scale.x = Math.max(0, ghost.scale.x - z0x / 20);
                ghost.scale.y = Math.max(0, ghost.scale.y - z0y / 20);
            } else {
                ghost.visible = false;
            }
            burst.update();
            yield 1;
        }
        burst.dispose();
        r.removeFx(ghost);
    }

    // ==================================================================
    // DESMAYO (pbFaintBattler)
    // ==================================================================
    function* faintAnim(scene, sp) {
        var r = scene._ebdx, pk = pokemonOfSprite(scene, sp), box = pk ? boxOf(scene, pk) : null;
        var home = homeOf(sp), size = homeSize(sp), i;
        restoreSprite(sp);
        sp._fxHome = { x: home.x, y: home.y, scaleX: home.sx, scaleY: home.sy, rotation: 0, opacity: 255 };
        sfx('seFaint');
        var mask = null;
        try {
            if (typeof PIXI !== 'undefined' && PIXI.Graphics) {
                mask = new PIXI.Graphics();
                mask.beginFill(0xffffff);
                mask.drawRect(home.x - 40, home.y - size.h, size.w + 80, size.h * 2 + 2 - 0);
                mask.endFill();
                // La mascara corta justo en la "linea del suelo" (parte baja del sprite)
                mask.clear();
                mask.beginFill(0xffffff);
                mask.drawRect(home.x - 40, home.y - size.h * 2, size.w + 80, size.h * 2 + size.h);
                mask.endFill();
                mask.clear();
                mask.beginFill(0xffffff);
                mask.drawRect(home.x - 40, 0, size.w + 80, home.y + size.h);
                mask.endFill();
                sp.mask = mask;
            }
        } catch (e) { mask = null; }
        for (i = 0; i < 16; i++) {
            if (mask) {
                sp.y += 7 * U() * (size.h / Math.max(1, size.h)); // hundimiento
            } else {
                // Sin mascara: se aplasta contra el suelo
                setPivot(sp, 0.5, 1);
                sp.scale.y = Math.max(0.02, home.sy * (1 - (i + 1) / 16));
                sp.x = home.x + size.w / 2; sp.y = home.y + size.h;
            }
            sp.opacity = Math.max(0, 255 - 16 * (i + 1));
            if (box) boxAlpha(box, 255 - 32 * (i + 1));
            yield 1;
        }
        // Estado final: oculto, listo para que _resetSprite lo restaure
        sp.visible = false;
        sp.opacity = 0;
        try { sp.mask = null; } catch (e) { /* ok */ }
        sp.anchor.set(0, 0);
        sp.x = home.x; sp.y = home.y;
        sp.scale.set(home.sx, home.sy);
        if (box) { boxRest(box); }
    }

    // ==================================================================
    // GOLPE RECIBIDO (ebDamageStateAnim)
    // ==================================================================
    function* hitAnim(scene, sp, effectiveness) {
        var pk = pokemonOfSprite(scene, sp), box = pk ? boxOf(scene, pk) : null;
        var player = isPlayerSprite(scene, sp);
        var mult = effectiveness === 0 ? 2 : (effectiveness === 1 ? 1 : 3);
        var cycles = effectiveness === 2 ? 3 : 2;
        sfx('seHit');
        var t = 0, k, i;
        for (k = 1; k <= cycles; k++) {
            for (i = 0; i < 8; i++) {
                if (i < 2) { t = Math.max(-255, t - 255 * (mult / 3)); tone(sp, Math.round(t)); }
                else if (i < 4) { t = 255 * (mult / 3); tone(sp, Math.round(t)); }
                else if (i < 6) { sp.visible = false; t = 0; tone(sp, 0); }
                else sp.visible = true;
                if (k === 1 && box) {
                    var d = mult * (i < 4 ? 1 : -1) * (player ? 1 : -1) * U();
                    boxOffset(box, (box.fxDX || 0) + d, (box.fxDY || 0) - d);
                }
                yield 1;
            }
        }
        sp.visible = true;
        tone(sp, 0);
        if (box) boxOffset(box, 0, 0);
    }

    // ==================================================================
    // STATUP / STATDOWN (particulas)
    // ==================================================================
    function* statAnim(scene, sp, up) {
        var r = scene._ebdx, ui = U(), size = homeSize(sp), home = homeOf(sp);
        var cx = home.x + size.w / 2, bottom = home.y + size.h, top = home.y;
        var pt = [], rx = [], ry = [], tn = [], tm = [], sd = [], i, j;
        var colors = up
            ? ['rgb(238,83,17)', 'rgb(236,112,19)', 'rgb(242,134,36)']
            : ['rgb(128,183,238)', 'rgb(74,128,208)', 'rgb(54,141,228)'];
        var spread = Math.max(24 * ui, size.w * 0.4);
        var endY = top - size.h * (isPlayerSprite(scene, sp) ? 0.5 : 0.25);
        sfx(up ? 'seStatUp' : 'seStatDown');
        for (i = 0; i < 64; i++) {
            var s = rnd(2) ? 1 : -1, yy = rnd(64) + 1;
            var sprite = new Sprite(circleBmp(14 * ui, pick(colors)));
            sprite.anchor.set(0.5, 0.5);
            sprite.x = cx + rnd(Math.max(2, spread)) * s;
            var rr = pick([1, 0.9, 0.95, 0.85]) * 0.84 * ui;
            sprite.scale.set(rr, rr);
            sprite.opacity = 0;
            tone(sprite, 128);
            if (up) {
                sprite.y = bottom;
                ry.push(endY - yy * ui);
            } else {
                sprite.y = endY - rnd(Math.max(2, size.h * 0.25) | 0) * ui;
                ry.push(bottom);
            }
            rx.push(sprite.x + rnd(32) * ui * s);
            tn.push(128); tm.push(0);
            sd.push((rnd(50) + 1) * 0.002);
            r.addFx(sprite);
            pt.push(sprite);
        }
        for (i = 0; i < 64; i++) {
            for (j = 0; j < 64; j++) {
                if (j > i * 2) continue;
                var p = pt[j];
                tm[j]++;
                p.x += (rx[j] - p.x) * sd[j];
                p.y -= (p.y - ry[j]) * sd[j];
                if (tn[j] > 0) tn[j] -= 8;
                tone(p, Math.max(0, tn[j]));
                p.rotation += deg(4);
                var base = 0.025 * ui;
                if (tm[j] > 8) {
                    p.opacity -= 8;
                    if (p.scale.x > 0) { p.scale.x = Math.max(0, p.scale.x - 0.02 * ui); p.scale.y = Math.max(0, p.scale.y - 0.02 * ui); }
                } else {
                    if (p.opacity < 200) p.opacity += 25;
                    p.scale.x += base; p.scale.y += base;
                }
            }
            yield 1;
        }
        pt.forEach(function (p) { r.removeFx(p); });
    }

    // ==================================================================
    // USEITEM (curacion con objeto)
    // ==================================================================
    function* itemAnim(scene, sp) {
        var r = scene._ebdx, ui = U(), c = centerOf(sp), size = homeSize(sp), i, j, k;
        var rings = [], z0 = (size.w / 64) * 2;
        sfx('seHeal');
        for (j = 0; j < 3; j++) {
            var ring = new AssetSprite([root() + 'Animations/Moves/ebItem1'],
                function () {
                    var b = new Bitmap(96, 96);
                    b.drawCircle(48, 48, 46, 'rgba(120,230,160,0.9)');
                    b.drawCircle(48, 48, 36, 'rgba(0,0,0,0)');
                    return b;
                });
            ring.anchor.set(0.5, 0.5);
            ring.x = c.x; ring.y = c.y;
            ring.scale.set(z0, z0);
            ring.opacity = 0;
            r.addFx(ring);
            rings.push(ring);
        }
        for (i = 0; i < 48; i++) {
            for (j = 0; j < 3; j++) {
                if (Math.floor(i / 6) < j) continue;
                var q = rings[j];
                q.scale.x = Math.max(0, q.scale.x - z0 / 32);
                q.scale.y = Math.max(0, q.scale.y - z0 / 32);
                q.opacity += 16 * (q.scale.x > z0 / 2 ? 1 : -1);
            }
            yield 1;
        }
        rings.forEach(function (q) { r.removeFx(q); });
        var sparks = [];
        for (j = 0; j < 12; j++) {
            var z = pick([1, 0.75, 1.25, 0.5]) * ui;
            var sp2 = new AssetSprite([root() + 'Animations/Moves/ebShiny3'],
                function () { return circleBmp(14, '#b8ffd0'); });
            sp2.anchor.set(0.5, 0.5);
            sp2.opacity = 0;
            sp2.scale.set(z, z);
            sp2.x = c.x - 32 * ui + rnd(64) * ui;
            sp2.y = c.y - 32 * ui + rnd(64) * ui;
            r.addFx(sp2);
            sparks.push(sp2);
        }
        for (i = 0; i < 32; i++) {
            for (k = 0; k < 12; k++) {
                if (k > i) continue;
                var s2 = sparks[k];
                s2.opacity += 51;
                if (s2.opacity >= 255 && s2.scale.x > 0) {
                    s2.scale.x -= s2.scale.x * 0.25;
                    s2.scale.y -= s2.scale.y * 0.25;
                }
            }
            yield 1;
        }
        sparks.forEach(function (q) { r.removeFx(q); });
    }

    // ==================================================================
    // MEGA EVOLUCION (MEGAEVOLUTION.rb) y cambio de forma (FORMCHANGE.rb)
    // ==================================================================
    function* megaAnim(scene, sp, pokemon, applyForm) {
        var r = scene._ebdx, ui = U(), c = centerOf(sp), size = homeSize(sp);
        var boxes = [scene._playerHP, scene._wildHP, scene._playerHP2, scene._wildHP2], vis = [], i, j;
        boxes.forEach(function (b, n) { vis[n] = b ? b.visible : false; if (b) b.visible = false; });
        var oldMsg = scene._msgWindow ? scene._msgWindow.visible : true;
        var fp = {}, factor = Math.max(0.5, size.w / 96);
        sfx('seMega');

        // fondo (ebMegaBg) a pantalla completa
        var bg = fp.bg = new AssetSprite([root() + 'Animations/Moves/ebMegaBg'],
            function () { return rectBmp(Graphics.boxWidth, Graphics.boxHeight, 'rgba(255,255,255,0.45)'); });
        bg.opacity = 0;
        r.addFx(bg);
        for (j = 0; j < 16; j++) {
            var cp = fp['c' + j] = new AssetSprite(
                [root() + 'Animations/Moves/ebMega' + ('00' + (rnd(4) + 1)).slice(-3)],
                function () { return circleBmp(16, '#ffffff'); });
            cp.anchor.set(0.5, 0.5);
            cp.scale.set(ui, ui);
            cp.opacity = 0;
            r.addFx(cp);
        }
        var rangle = [];
        for (j = 0; j < 8; j++) rangle.push((360 / 8) * j + 15);
        for (j = 0; j < 8; j++) {
            var ray = fp['r' + j] = new AssetSprite([root() + 'Animations/Moves/ebMega005'],
                function () { return rectBmp(96, 10, '#ffffff'); });
            ray.anchor.set(0, 0.5);
            ray.opacity = 0;
            ray.scale.set(0, 0);
            ray.x = c.x; ray.y = c.y;
            var ai = rnd(rangle.length);
            ray.rotation = deg(rangle[ai]);
            rangle.splice(ai, 1);
            r.addFx(ray);
        }
        for (j = 0; j < 3; j++) {
            var rp = fp['v' + j] = new AssetSprite([root() + 'Animations/Moves/ebMega006'],
                function () { return circleBmp(120, 'rgba(255,255,255,0.35)'); });
            rp.anchor.set(0.5, 0.5);
            rp.x = c.x; rp.y = c.y;
            rp.opacity = 0;
            rp.scale.set(2 * ui, 2 * ui);
            r.addFx(rp);
        }
        var circ = fp.circle = new Sprite(circleBmp(Math.max(32, size.w * 1.25), '#ffffff'));
        circ.anchor.set(0.5, 0.5);
        circ.x = c.x; circ.y = c.y;
        circ.scale.set(0, 0);
        r.addFx(circ);

        var z = 0.02, tn = 0;
        for (i = 0; i < 128; i++) {
            bg.opacity += 8;
            if (tn < 255) { tn = Math.min(255, tn + 8); tone(sp, tn); }
            for (j = 0; j < 16; j++) {
                if (j > Math.floor(i / 8)) continue;
                var p = fp['c' + j];
                if (p.opacity === 0 && i < 72) {
                    p.opacity = 255;
                    var ang = deg(rnd(360)), rad = 96 * factor * ui * (0.5 + Math.random() * 0.5);
                    p.x = c.x + rad * Math.cos(ang);
                    p.y = c.y + rad * Math.sin(ang);
                }
                p.x += (c.x - p.x) * 0.1;
                p.y += (c.y - p.y) * 0.1;
                p.opacity -= 16;
            }
            for (j = 0; j < 8; j++) {
                var q = fp['r' + j];
                if (q.opacity === 0 && j <= Math.floor((i % 128) / 16) && i < 96) {
                    q.opacity = 255; q.scale.set(0, 0);
                }
                q.opacity -= 4;
                q.scale.x += 0.05 * ui; q.scale.y += 0.05 * ui;
            }
            var cs = circ.scale;
            var unit = Math.max(0.5, size.w / Math.max(1, circ.bitmap.width));
            if (i < 48) { /* espera */ }
            else if (i < 64) { cs.x += unit / 16; cs.y += unit / 16; }
            else if (i >= 124) { cs.x += unit; cs.y += unit; }
            else { if ((i - 96) % 4 === 0) z *= -1; cs.x += z; cs.y += z; }
            if (i >= 24) {
                for (j = 0; j < 3; j++) {
                    if (j > Math.floor((i - 32) / 8)) continue;
                    var v = fp['v' + j];
                    if (v.scale.x <= 0) continue;
                    v.opacity += 16;
                    v.scale.x -= 0.05 * ui; v.scale.y -= 0.05 * ui;
                }
            }
            yield 1;
        }

        // Destello final y cambio de forma
        for (var key in fp) r.removeFx(fp[key]);
        var flash = new Sprite(rectBmp(Graphics.boxWidth, Graphics.boxHeight, '#ffffff'));
        flash.opacity = 255;
        r.addFx(flash);
        tone(sp, 0);
        if (applyForm) applyForm();
        var impact = new AssetSprite([root() + 'Pictures/impact'],
            function () { return circleBmp(Math.max(64, size.w * 1.5), 'rgba(255,255,255,0.9)'); });
        impact.anchor.set(0.5, 0.5);
        impact.x = c.x; impact.y = c.y;
        impact.opacity = 0;
        impact.scale.set(ui, ui);
        r.addFx(impact);
        var k = -2, targets = sceneShakeTargets(scene);
        for (i = 0; i < 24; i++) {
            impact.opacity += 64;
            if (i % 4 === 0) impact.rotation += deg(180);
            if (i % 4 === 0) k *= -1;
            if (i > 1) flash.opacity -= 16;
            if (bool('screenShake', true)) {
                for (j = 0; j < targets.length; j++) targets[j].y += k * ui;
            }
            yield 1;
        }
        // deshacer el temblor
        if (bool('screenShake', true)) {
            var net = k > 0 ? 0 : 0;
            for (j = 0; j < targets.length; j++) targets[j].y += net;
        }
        r.removeFx(flash);
        for (i = 0; i < 16; i++) { impact.opacity -= 64; if (i % 4 === 0) impact.rotation += deg(180); yield 1; }
        r.removeFx(impact);

        boxes.forEach(function (b, n) { if (b && vis[n]) b.visible = true; });
        if (scene._msgWindow) scene._msgWindow.visible = oldMsg;
    }

    function* formChangeAnim(scene, sp, color, applyForm) {
        var i, t = 0;
        for (i = 0; i < 10; i++) { t = Math.min(255, t + 51); tone(sp, t); yield 1; }
        if (applyForm) applyForm();
        yield 1;
        for (i = 0; i < 10; i++) { t = Math.max(0, t - 51); tone(sp, t); yield 1; }
        tone(sp, 0);
    }

    // ==================================================================
    // CAPTURA (Battler_Capture.rb)
    // ==================================================================
    function* captureThrowAnim(scene, ball) {
        var ui = U(), end = { x: ball.x, y: ball.y };
        var s0 = ball.scale.x || 1;
        var path = curve(end.x - 260 * ui, end.y + 60 * ui, end.x - 60 * ui, end.y - 100 * ui, end.x, end.y, 24);
        ball.visible = true;
        sfx('seSendout');
        for (var i = 0; i < 24; i++) {
            ball.x = path[i][0];
            ball.y = path[i][1];
            ball.rotation += deg(40);
            var z = s0 * (1 + 2 * (1 - i / 23));
            ball.scale.set(z, z);
            yield 1;
        }
        ball.x = end.x; ball.y = end.y; ball.rotation = 0; ball.scale.set(s0, s0);
    }

    function* captureAbsorbAnim(scene, sp, ball, ballKey) {
        var r = scene._ebdx, ui = U(), home = homeOf(sp), size = homeSize(sp);
        var burst = new BallBurst(r, ball.x, ball.y, ui, ballFile(ballKey));
        burst.startCatching();
        setPivot(sp, 0.5, 0.5);
        var zx = sp.scale.x, zy = sp.scale.y, sx0 = sp.x, sy0 = sp.y;
        for (var i = 0; i < 32; i++) {
            if (i < 20) {
                var t = (i + 1) / 20;
                sp.scale.set(Math.max(0, zx * (1 - t)), Math.max(0, zy * (1 - t)));
                tone(sp, Math.min(255, Math.round(255 * t * 1.4)));
                sp.x = sx0 + (ball.x - sx0) * t;
                sp.y = sy0 + (ball.y - sy0) * t;
            } else if (i === 20) {
                sp.visible = false;
            }
            burst.update();
            yield 1;
        }
        burst.dispose();
        restoreSprite(sp);
        sp.visible = false;
    }

    function* captureEscapeAnim(scene, sp, ball, ballKey) {
        var r = scene._ebdx, ui = U(), home = homeOf(sp), size = homeSize(sp), i;
        var burst = new BallBurst(r, ball.x, ball.y, ui, ballFile(ballKey));
        var C = { x: home.x + size.w / 2, y: home.y + size.h / 2 };
        setPivot(sp, 0.5, 0.5);
        sp.x = C.x; sp.y = C.y;
        sp.scale.set(0, 0);
        tone(sp, 255);
        sp.visible = true;
        sfx('seRelease');
        for (i = 0; i < 32; i++) {
            burst.update();
            if (i < 20) {
                var t = (i + 1) / 20;
                sp.scale.set(home.sx * t, home.sy * t);
                tone(sp, Math.max(0, Math.round(255 * (1 - t))));
                sp.x = ball.x + (C.x - ball.x) * t;
                sp.y = ball.y + (C.y - ball.y) * t;
            }
            yield 1;
        }
        burst.dispose();
        restoreSprite(sp);
    }

    // ==================================================================
    // Enganche con Scene_PMZ_Battle
    // ==================================================================
    var queue = [];                       // eventos de stats / objetos
    function activeScene() {
        var sc = (typeof SceneManager !== 'undefined') ? SceneManager._scene : null;
        return (sc && typeof Scene_PMZ_Battle !== 'undefined' && sc instanceof Scene_PMZ_Battle && sc._ebdx) ? sc : null;
    }

    var API = null;
    var applied = false;
    function applyPatch() {
        if (applied) return true;
        if (typeof Scene_PMZ_Battle === 'undefined') return false;
        var S = Scene_PMZ_Battle.prototype;
        function on() { return bool('enabled', true); }

        // --- create: runner + posiciones base ---
        var _create = S.create;
        S.create = function () {
            var ret = _create.apply(this, arguments);
            if (on()) {
                this._ebdx = new Runner(this);
                [this._playerSprite, this._playerSprite2, this._wildSprite, this._wildSprite2].forEach(function (sp) {
                    if (sp) homeOf(sp);
                });
                queue = [];
            }
            return ret;
        };

        // --- update: corre las animaciones y detiene la logica mientras duran ---
        var _update = S.update;
        S.update = function () {
            var rn = this._ebdx;
            if (rn && on()) {
                if (queue.length && !rn.busy()) {
                    var ev = queue.shift();
                    this._ebdxPlayEvent(ev);
                }
                rn.update();
                if (rn.busy()) this._waitCount = Math.max(this._waitCount || 0, 1);
            }
            return _update.apply(this, arguments);
        };

        S._ebdxPlayEvent = function (ev) {
            var sc = this, sp = ev.pokemon ? this._getTargetSprite(ev.pokemon) : null;
            if (!sp || !sp.visible) return;
            if (ev.type === 'stat') {
                this._ebdx.play(function () { return statAnim(sc, sp, ev.up); }, true, 'stat');
            } else if (ev.type === 'item') {
                this._ebdx.play(function () { return itemAnim(sc, sp); }, true, 'item');
            }
        };

        // --- entrada ---
        var _sendIn = S._animateSendIn;
        S._animateSendIn = function (sprite, fromTop) {
            if (!on() || !this._ebdx || !bool('animSendout', true) || !sprite) return _sendIn.apply(this, arguments);
            var sc = this, ghost = this._ebdxGhost || null, gp = this._ebdxGhostPokemon || null;
            this._ebdxGhost = null; this._ebdxGhostPokemon = null;
            this._cancelTweens(sprite);
            sprite.visible = false;
            this._ebdx.play(function () { return sendoutAnim(sc, sprite, { ghost: ghost, ghostPokemon: gp }); }, true, 'sendout');
        };

        // --- retirada al cambiar de Pokemon ---
        var _onPartyOk = S.onPartyOk;
        S.onPartyOk = function () {
            try {
                if (on() && this._ebdx && bool('animRecall', true) && bool('animSendout', true)) {
                    var idx = this._partyWindow.index(), pk = $gamePMZ.party()[idx];
                    var will = !this._itemTargetPending && pk && idx !== PMZ.Battle._activePlayerIndex &&
                        !PMZ.Pokemon.isFainted(pk);
                    if (will) {
                        this._ebdxGhost = makeGhost(this, this._playerSprite);
                        this._ebdxGhostPokemon = PMZ.Battle._playerPokemon;
                    }
                }
            } catch (e) { this._ebdxGhost = null; }
            return _onPartyOk.apply(this, arguments);
        };

        // --- desmayo ---
        var _faint = S._animateFaint;
        S._animateFaint = function (sprite) {
            if (!on() || !this._ebdx || !bool('animFaint', true) || !sprite) return _faint.apply(this, arguments);
            var sc = this;
            this._cancelTweens(sprite);
            this._ebdx.play(function () { return faintAnim(sc, sprite); }, true, 'faint');
        };

        // --- golpe recibido ---
        var _playMove = S.playMoveAnimation;
        S.playMoveAnimation = function (moveData, targetSprite, attackerSprite) {
            var ret = _playMove.apply(this, arguments);
            try {
                if (on() && this._ebdx && bool('animHit', true) && moveData && moveData.category !== 'status' &&
                    targetSprite && targetSprite !== attackerSprite && !(API && API.suppressHit)) {
                    var sc = this;
                    this._ebdx.play(function () {
                        return (function* () {
                            for (var w = 0; w < 10; w++) yield 1;            // tras la embestida
                            yield* hitAnim(sc, targetSprite, 0);
                        })();
                    }, false, 'hit');
                }
            } catch (e) { console.error(LOG + 'golpe:', e); }
            return ret;
        };

        // --- mecanicas (mega, tera, formas...) ---
        var _mech = S.activateMechanic;
        S.activateMechanic = function (mech, pkmn) {
            if (!on() || !this._ebdx || !bool('animMega', true)) return _mech.apply(this, arguments);
            if (!pkmn) {
                if (PMZ.Battle._doubleBattle && this._playerAction && !this._playerAction2) {
                    pkmn = PMZ.Battle._playerPokemon2 || PMZ.Battle._playerPokemon;
                } else {
                    pkmn = PMZ.Battle._playerPokemon;
                }
            }
            if (!pkmn || !mech) return;
            var result = PMZ.Battle.Mechanics.activate(pkmn, mech.key);
            if (!result) return;
            var meta = PMZ.Battle.Mechanics.get(mech.key) || {};
            var sprite = this._getTargetSprite(pkmn), sc = this;
            var hpBox = this._getTargetHP(pkmn);
            var apply = function () {
                try { sprite.setPokemon(pkmn, true); } catch (e) { /* sin sprite */ }
                if (hpBox) { hpBox.setPokemon(pkmn); hpBox.refresh(); }
            };
            var isMega = /mega|primal|ultra/i.test(String(mech.key || '') + ' ' + String(mech.name || ''));
            var task = this._ebdx;
            if (sprite) {
                task.play(function () {
                    return isMega ? megaAnim(sc, sprite, pkmn, apply)
                                  : formChangeAnim(sc, sprite, meta.animColor, apply);
                }, true, 'mechanic');
            } else apply();
            var msg = mech.message ? mech.message.replace('{name}', pkmn.name) : pkmn.name + ' activo ' + mech.name + '!';
            this._msgWindow.setText(msg);
            this._fightWindow.hide();
            this._fightWindow.deactivate();
            this._waitCount = 70;
            if (PMZ.Battle._doubleBattle) {
                if (!this._playerAction) this._playerAction = { _mechanic: true };
                else this._playerAction2 = { _mechanic: true };
            }
            this._state = 'playerCommand';
        };

        // --- inicio del combate ---
        var _start = S.startBattle;
        S.startBattle = function () {
            var ret = _start.apply(this, arguments);
            try {
                if (on() && this._ebdx && bool('animIntro', true) && this._state === 'intro') {
                    // Los plugins de transicion (VS, entrenador, salvaje) se enganchan aqui:
                    // devuelven un generador que se ejecuta ANTES de la entrada de los Pokemon.
                    var pre = null;
                    try { pre = API.hooks.preIntro ? API.hooks.preIntro(this) : null; }
                    catch (e2) { console.error(LOG + 'transicion:', e2); pre = null; }
                    if (pre) {
                        var scT = this;
                        this._ebdx.play(function () {
                            return (function* () {
                                yield* pre;
                                scT._ebdxIntro();
                            })();
                        }, true, 'transition');
                    } else {
                        this._ebdxIntro();
                    }
                }
            } catch (e) { console.error(LOG + 'entrada:', e); }
            return ret;
        };
        S._ebdxIntro = function () {
            var sc = this, r = this._ebdx;
            var isTrainer = false, isDouble = false;
            try { isTrainer = PMZ.Battle.isTrainerBattle(); isDouble = !!PMZ.Battle._doubleBattle; } catch (e) { /* silvestre */ }
            var wilds = [this._wildSprite], players = [];
            if (!this._safariMode && PMZ.Battle._playerPokemon) players.push(this._playerSprite);
            if (isDouble) {
                if (this._wildSprite2 && PMZ.Battle._wildPokemon2) wilds.push(this._wildSprite2);
                if (this._playerSprite2 && PMZ.Battle._playerPokemon2) players.push(this._playerSprite2);
            }
            wilds.forEach(function (sp) {
                if (!sp || !pokemonOfSprite(sc, sp)) return;
                var b = boxOf(sc, pokemonOfSprite(sc, sp)); if (b) boxAlpha(b, 0);
                r.play(function () {
                    return isTrainer && bool('animSendout', true) ? sendoutAnim(sc, sp, {}) : wildEntryAnim(sc, sp);
                }, true, 'intro-wild');
            });
            players.forEach(function (sp) {
                var b = boxOf(sc, pokemonOfSprite(sc, sp)); if (b) boxAlpha(b, 0);
                r.play(function () { return sendoutAnim(sc, sp, {}); }, true, 'intro-player');
            });
        };

        // --- captura ---
        var _capture = S.updateCapture;
        S.updateCapture = function () {
            if (!on() || !this._ebdx || !bool('animCapture', true)) return _capture.apply(this, arguments);
            var step = this._captureStep || 0, sc = this;
            var ws = null;
            try { ws = this._getTargetSprite(PMZ.Battle._wildPokemon); } catch (e) { ws = null; }
            var ball = this._ballSprite;

            if (step === 1 && !this._ebdxAbsorb && ws && ball) {
                this._ebdxAbsorb = true;
                var key = this._usedBallKey;
                this._ebdx.play(function () { return captureAbsorbAnim(sc, ws, ball, key); }, true, 'absorb');
                return;
            }
            var ret = _capture.apply(this, arguments);
            ball = this._ballSprite;
            if (step === 0 && this._captureStep === 1 && ball && ball.visible) {
                this._ebdxAbsorb = false;
                this._ebdx.play(function () { return captureThrowAnim(sc, ball); }, true, 'throw');
            } else if (step === 5 && ws && ball) {
                var key2 = this._usedBallKey;
                this._ebdx.play(function () { return captureEscapeAnim(sc, ws, ball, key2); }, true, 'escape');
            }
            return ret;
        };

        // --- stats (PMZ.Battle.boostStat) y objetos ---
        try {
            if (PMZ.Battle && typeof PMZ.Battle.boostStat === 'function' && !PMZ.Battle._ebdxBoost) {
                var _boost = PMZ.Battle.boostStat;
                PMZ.Battle.boostStat = function (pokemon, stat, stages) {
                    var change = _boost.apply(this, arguments);
                    try {
                        if (change && bool('enabled', true) && bool('animStats', true) && activeScene()) {
                            queue.push({ type: 'stat', pokemon: pokemon, up: change > 0 });
                        }
                    } catch (e) { /* sin animacion */ }
                    return change;
                };
                PMZ.Battle._ebdxBoost = true;
            }
        } catch (e) { console.error(LOG + 'boostStat:', e); }

        var _heal = S.useHealItemOn;
        S.useHealItemOn = function (key, itemData, target) {
            var hp0 = target ? target.currentHp : 0;
            var ret = _heal.apply(this, arguments);
            try {
                if (on() && this._ebdx && bool('animItem', true) && target) {
                    queue.push({ type: 'item', pokemon: target });
                }
            } catch (e) { /* sin animacion */ }
            return ret;
        };

        applied = true;
        console.log(LOG + 'animaciones EBDX listas (v1.1.0).');
        return true;
    }

    // API publica: la comparten PMZ_BattleEBDX_Transitions / _Moves / _Extras
    API = window.PMZ_BattleEBDX_Anim = {
        version: '1.1.0',
        hooks: { preIntro: null },        // function(scene) -> generador | null
        // utilidades
        P: P, str: str, num: num, bool: bool, root: root, sfx: sfx,
        rnd: rnd, deg: deg, clamp: clamp, pick: pick, U: U, tone: tone,
        circleBmp: circleBmp, rectBmp: rectBmp,
        AssetSprite: AssetSprite, picEntry: picEntry, picState: picState,
        // geometria / cajas
        homeOf: homeOf, homeSize: homeSize, setPivot: setPivot, restoreSprite: restoreSprite,
        centerOf: centerOf, isPlayerSprite: isPlayerSprite, pokemonOfSprite: pokemonOfSprite,
        bitmapReady: bitmapReady, waitBitmap: waitBitmap,
        boxOf: boxOf, boxAlpha: boxAlpha, boxOffset: boxOffset, boxRest: boxRest,
        shakeScene: shakeScene,
        activeScene: activeScene,
        pushEvent: function (ev) { queue.push(ev); },
        LOG: LOG,
        // clases / animaciones ya traducidas
        Runner: Runner,
        BallBurst: BallBurst,
        curve: curve,
        sendoutAnim: sendoutAnim,
        recallAnim: recallAnim,
        faintAnim: faintAnim,
        hitAnim: hitAnim,
        statAnim: statAnim,
        playStat: function (up) {
            var sc = activeScene();
            if (sc) queue.push({ type: 'stat', pokemon: PMZ.Battle._playerPokemon, up: !!up });
        }
    };

    if (!applyPatch()) {
        var _bootStart = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            if (!applyPatch()) {
                console.warn(LOG + 'No se encontro Scene_PMZ_Battle. Activa PMZ_Battle y colocalo ANTES de este plugin.');
            }
            _bootStart.apply(this, arguments);
        };
    }
})();
