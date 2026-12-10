//=============================================================================
// PMZ_BattleEBDX_Transitions.js
// Transiciones de entrada a combate estilo EBDX (traduccion de Entry_Animations_*.rb)
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.0.0 Transiciones de entrada EBDX: salvajes (exterior, interior, cueva, agua, nivel alto, legendarios, Regis) y de entrenador (anim1-3, arcoiris).
 * @author PMZ Team (original Ruby: Elite Battle DX)
 * @orderAfter PMZ_BattleEBDX_Anim
 *
 * @param enabled
 * @text Activar transiciones
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param trainerStyle
 * @text Estilo contra entrenadores
 * @desc random = elige anim1/anim2/anim3 al azar (como EBDX).
 * @type select
 * @option Al azar (anim1-3)
 * @value random
 * @option anim1 (bola que gira y pantalla que se parte)
 * @value anim1
 * @option anim2 (dos bolas)
 * @value anim2
 * @option anim3 (barras con bolas)
 * @value anim3
 * @option Arcoiris
 * @value rainbow
 * @option Ninguna
 * @value none
 * @default random
 *
 * @param wildStyle
 * @text Estilo contra salvajes
 * @desc auto = segun lugar y especie (como EBDX).
 * @type select
 * @option Automatico
 * @value auto
 * @option Exterior
 * @value outdoor
 * @option Exterior (variante)
 * @value outdoorVariant
 * @option Interior
 * @value indoor
 * @option Cueva
 * @value cave
 * @option Agua
 * @value water
 * @option Ninguna
 * @value none
 * @default auto
 *
 * @param minorLegendary
 * @text Legendarios menores
 * @desc Especies (id o nombre, separadas por coma) con la transicion amarilla/destello.
 * @default
 *
 * @param bwLegendary
 * @text Legendarios B/W (rayos)
 * @desc Especies con la transicion de rayos.
 * @default
 *
 * @param bwLegendary2
 * @text Legendarios B/W (barra y brillo)
 * @desc Especies con la transicion de barra y destello.
 * @default
 *
 * @param skipSwitch
 * @text Interruptor para saltar
 * @desc Si este interruptor esta ON no se juega ninguna transicion. 0 = nunca.
 * @type switch
 * @default 0
 *
 * @param caveSwitch
 * @text Interruptor "cueva"
 * @desc Si esta ON se considera una cueva. Tambien vale la nota de mapa <ebdx:cave>.
 * @type switch
 * @default 0
 *
 * @param waterSwitch
 * @text Interruptor "agua"
 * @desc Si esta ON se considera agua. Tambien vale la nota de mapa <ebdx:water>.
 * @type switch
 * @default 0
 *
 * @param indoorSwitch
 * @text Interruptor "interior"
 * @desc Si esta ON se considera interior. Tambien vale la nota de mapa <ebdx:indoor>.
 * @type switch
 * @default 0
 *
 * @command next
 * @text Forzar la siguiente transicion
 * @desc Fuerza el estilo de la proxima transicion (una sola vez).
 *
 * @arg style
 * @text Estilo
 * @type select
 * @option outdoor
 * @option outdoorVariant
 * @option indoor
 * @option cave
 * @option water
 * @option overlevel
 * @option minorLegendary
 * @option minorLegendarySpecial
 * @option bwLegendary
 * @option bwLegendary2
 * @option regiRock
 * @option regiSteel
 * @option regiIce
 * @option regiGigas
 * @option anim1
 * @option anim2
 * @option anim3
 * @option rainbow
 * @option none
 * @default outdoor
 *
 * @help PMZ_BattleEBDX_Transitions.js
 * ============================================================================
 * Traduce a JS las transiciones de entrada de Elite Battle DX
 * (Entry_Animations_Wild.rb y la parte basica de Entry_Animations_Trainer.rb).
 *
 * ORDEN DE PLUGINS
 *   PMZ_Battle -> PMZ_BattleEBDX -> PMZ_BattleEBDX_Anim -> este plugin
 *
 * COMO DECIDE LA TRANSICION (salvajes, igual que EBDX)
 *   1. Regirock / Registeel / Regice / Regigigas -> animacion de Regis.
 *   2. Especies de las listas de legendarios.
 *   3. Pokemon con nivel mayor que el primero de tu equipo -> "overlevel".
 *   4. Agua, cueva, interior o exterior (por nota de mapa o interruptor).
 *
 * NOTAS DE MAPA
 *   <ebdx:cave>   <ebdx:water>   <ebdx:indoor>   <ebdx:outdoor>
 *
 * GRAFICOS OPCIONALES (img/EBDX/Transitions/...)
 *   Common/ball, Common/glow, Common/zoomStreak, Common/zoomSphere,
 *   Common/hStreak, Common/shine, Common/shine2, Species/regi
 *   Si falta alguno se dibuja un reemplazo: nunca da error.
 *
 * PENDIENTE (siguiente entrega)
 *   Pantallas VS (Sun/Moon, clasica), Team Skull / Evil Team y los fondos
 *   animados de las pantallas VS.
 * ============================================================================
 */

(function () {
    'use strict';

    var PLUGIN_NAME = 'PMZ_BattleEBDX_Transitions';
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

    var A = window.PMZ_BattleEBDX_Anim;
    if (!A || !A.hooks) {
        console.warn(LOG + 'Falta PMZ_BattleEBDX_Anim (v1.1.0 o superior). Colocalo ANTES de este plugin.');
        return;
    }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function deg(a) { return a * Math.PI / 180; }
    function rnd(n) { return Math.floor(Math.random() * n); }

    // ------------------------------------------------------------------
    // Bitmaps de reemplazo
    // ------------------------------------------------------------------
    function ballBmp(d) {
        var b = new Bitmap(d, d), c = b.context, r = d / 2;
        try {
            c.save();
            c.beginPath(); c.arc(r, r, r - 1, Math.PI, 2 * Math.PI); c.closePath();
            c.fillStyle = '#d83030'; c.fill();
            c.beginPath(); c.arc(r, r, r - 1, 0, Math.PI); c.closePath();
            c.fillStyle = '#f4f4f4'; c.fill();
            c.fillStyle = '#202020'; c.fillRect(0, r - d * 0.04, d, d * 0.08);
            c.beginPath(); c.arc(r, r, d * 0.14, 0, 2 * Math.PI);
            c.fillStyle = '#f4f4f4'; c.fill();
            c.lineWidth = d * 0.04; c.strokeStyle = '#202020'; c.stroke();
            c.restore();
            b._baseTexture.update();
        } catch (e) { /* queda en blanco */ }
        return b;
    }
    function glowBmp(d) {
        var b = new Bitmap(d, d), c = b.context, r = d / 2;
        try {
            var g = c.createRadialGradient(r, r, r * 0.55, r, r, r);
            g.addColorStop(0, 'rgba(255,255,255,0)');
            g.addColorStop(0.7, 'rgba(255,200,255,0.55)');
            g.addColorStop(1, 'rgba(160,200,255,0)');
            c.fillStyle = g; c.fillRect(0, 0, d, d);
            b._baseTexture.update();
        } catch (e) { /* vacio */ }
        return b;
    }
    function softBmp(d, rgb) {
        var b = new Bitmap(d, d), c = b.context, r = d / 2;
        try {
            var g = c.createRadialGradient(r, r, 0, r, r, r);
            g.addColorStop(0, 'rgba(' + rgb + ',1)');
            g.addColorStop(1, 'rgba(' + rgb + ',0)');
            c.fillStyle = g; c.fillRect(0, 0, d, d);
            b._baseTexture.update();
        } catch (e) { /* vacio */ }
        return b;
    }

    // ------------------------------------------------------------------
    // Anfitrion: capa superior con todos los elementos de la transicion
    // ------------------------------------------------------------------
    function Host(scene) {
        this.scene = scene;
        this.W = Graphics.width;
        this.H = Graphics.height;
        this.bmp = this.takeSnap();
        this.root = new Sprite();
        this.cover = new Sprite(A.rectBmp(this.W, this.H, '#000000'));
        this.cover.opacity = 0;
        this.tintSp = new Sprite(A.rectBmp(this.W, this.H, '#ffffff'));
        this.tintSp.opacity = 0;
        this.root.addChild(this.cover);
        this.root.addChild(this.tintSp);
        this.endMode = 'black';
        this.extra = [];
        scene.addChild(this.root);
    }
    Host.prototype.takeSnap = function () {
        var W = this.W, H = this.H;
        try {
            var bb = SceneManager.backgroundBitmap ? SceneManager.backgroundBitmap() : null;
            if (bb && bb.width === W && bb.height === H && bb.isReady()) return bb;
        } catch (e) { /* sigue */ }
        try { return Bitmap.snap(this.scene); } catch (e2) { /* sigue */ }
        return A.rectBmp(W, H, '#000000');
    };
    /** Captura el estado actual (incluida esta capa). */
    Host.prototype.snapNow = function () {
        try { return Bitmap.snap(this.scene); } catch (e) { return this.bmp; }
    };
    Host.prototype.copyBmp = function (src) {
        var nb = new Bitmap(this.W, this.H);
        try { nb.blt(src, 0, 0, this.W, this.H, 0, 0); } catch (e) { /* vacio */ }
        return nb;
    };
    Host.prototype.blurred = function (src, times) {
        var nb = this.copyBmp(src);
        try { for (var i = 0; i < (times || 1); i++) nb.blur(); } catch (e) { /* sin desenfoque */ }
        return nb;
    };
    Host.prototype.add = function (sp) {
        this.root.addChildAt(sp, Math.max(0, this.root.children.length - 2));
        return sp;
    };
    Host.prototype.rect = function (w, h, color) {
        return new Sprite(A.rectBmp(w, h, color || '#000000'));
    };
    /** Sprite con una porcion de una imagen. */
    Host.prototype.piece = function (x, y, w, h, bmp) {
        var sp = new Sprite(bmp || this.bmp);
        sp.setFrame(x, y, w, h);
        return sp;
    };
    Host.prototype.asset = function (name, fallback) {
        return new A.AssetSprite([A.root() + 'Transitions/' + name], fallback);
    };
    Host.prototype.tint = function (r, g, b, a) {
        this.tintSp.setBlendColor([clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255), 255]);
        this.tintSp.opacity = clamp(a, 0, 255);
    };
    Host.prototype.clear = function () {
        var keep = [this.cover, this.tintSp];
        var kids = this.root.children.slice();
        for (var i = 0; i < kids.length; i++) {
            if (keep.indexOf(kids[i]) < 0) this.root.removeChild(kids[i]);
        }
    };
    /** Termina en negro (o en blanco si endMode = 'white'). */
    Host.prototype.black = function () {
        this.clear();
        if (this.endMode === 'white') {
            this.cover.opacity = 0;
            this.tint(255, 255, 255, 255);
        } else {
            this.cover.opacity = 255;
            this.tint(0, 0, 0, 0);
        }
    };
    Host.prototype.dispose = function () {
        try { if (this.root.parent) this.root.parent.removeChild(this.root); } catch (e) { /* ya quitado */ }
    };

    function* wait(n) { for (var i = 0; i < n; i++) yield 1; }
    /** Espera a que los graficos esten listos (o a que se use el reemplazo). */
    function* waitAssets(list, max) {
        var n = 0, i, pending;
        do {
            pending = false;
            for (i = 0; i < list.length; i++) {
                list[i].update();
                if (!list[i].isDone() || !list[i].bitmap) pending = true;
            }
            if (pending) yield 1;
        } while (pending && n++ < (max || 90));
        for (i = 0; i < list.length; i++) list[i].update();
    }
    function ctr(sp, x, y) { sp.anchor.set(0.5, 0.5); sp.x = x; sp.y = y; return sp; }
    function tn(sp, v) { v = clamp(v, 0, 255); sp.setColorTone([v, v, v, 0]); }

    // ==================================================================
    // SALVAJES (EliteBattle_BasicWildAnimations)
    // ==================================================================

    // --- exterior: serpiente de rectangulos ---
    function* outdoor(h, variant) {
        var hz = 8, vz = 6, w = h.W / hz, ht = h.H / vz, total = hz * vz, sps = [], i, j;
        if (variant) h.add(h.rect(h.W, h.H, '#000000'));
        for (j = 0; j < total; j++) {
            var pat = j < total / 2 ? (Math.floor(j / hz) % 2 === 0) : (Math.floor(j / hz) % 2 === 1);
            var x = pat ? (w / 2 + w * (j % hz)) : (h.W - w / 2 - w * (j % hz));
            var y = ht * Math.floor(j / hz);
            var sp = variant ? h.piece(x - w / 2, y, w, ht) : h.rect(w, ht, '#000000');
            sp.anchor.set(0.5, 0);
            sp.x = x; sp.y = y;
            sp.scale.x = variant ? 1 : 0;
            h.add(sp);
            sps.push(sp);
        }
        for (i = 0; i < 40; i++) {
            for (j = 0; j < total; j++) {
                var k = j < total / 2 ? j : total - j;
                if (k > i * 0.75) continue;
                var s = sps[j];
                if (variant) { if (s.scale.x > 0) s.scale.x = Math.max(0, s.scale.x - 0.15); }
                else if (s.scale.x < 1) s.scale.x = Math.min(1, s.scale.x + 0.15);
            }
            yield 1;
        }
        h.black();
    }

    // --- interior: franjas horizontales ---
    function* indoor(h) {
        var scr = new Sprite(new Bitmap(h.W, h.H));
        h.add(scr);
        var w = h.W, ht = h.H / 16, i, j;
        for (i = 1; i <= 16; i++) {
            for (j = 0; j < 16; j++) {
                var x = (j % 2 === 0) ? 0 : w - i * (w / 16);
                scr.bitmap.fillRect(x, j * ht, i * (w / 16), ht, '#000000');
            }
            yield 1;
        }
        h.black();
        yield* wait(10);
    }

    // --- cueva: cuadrados que crecen en diagonal ---
    function* cave(h) {
        var w = h.W / 4, ht = h.H / 4, sp = [], i, j;
        for (i = 0; i < 16; i++) {
            var s = ctr(h.rect(w, ht, '#000000'), w / 2 + w * (i % 4), h.H - ht / 2 - ht * Math.floor(i / 4));
            s.scale.set(0, 0);
            h.add(s);
            sp.push(s);
        }
        var seq = [[0], [4, 1], [8, 5, 2], [12, 9, 6, 3], [13, 10, 7], [14, 11], [15]];
        for (i = 0; i < seq.length; i++) {
            for (var t = 0; t < 5; t++) {
                for (j = 0; j < seq[i].length; j++) {
                    var q = sp[seq[i][j]];
                    q.scale.x += 0.2; q.scale.y += 0.2;
                }
                yield 1;
            }
            for (j = 0; j < seq[i].length; j++) sp[seq[i][j]].scale.set(1, 1);
        }
        h.black();
        yield 1;
    }

    // --- agua: la pantalla se ondula y se oscurece ---
    function* water(h) {
        var split = 12, n = Math.floor(h.H / split), i, f;
        h.add(h.rect(h.W, h.H, '#000000'));
        var rows = [];
        for (i = 0; i < n; i++) {
            var sp = h.piece(0, i * split, h.W, split);
            sp.anchor.set(0.5, 0);
            sp.x = h.W / 2; sp.y = i * split;
            sp._a = 0;
            h.add(sp);
            rows.push(sp);
        }
        for (f = 0; f < 64; f++) {
            for (i = 0; i < n; i++) {
                var o = Math.sin(f - i * 0.5);
                if (f >= i) rows[i].x = h.W / 2 + 16 * o;
                if (rows[i]._a < 255 && f >= (64 - (48 - i))) {
                    rows[i]._a = Math.min(255, rows[i]._a + 25.5);
                    rows[i].setBlendColor([0, 0, 0, rows[i]._a]);
                }
            }
            yield 1;
        }
        h.black();
    }

    // --- Pokemon de nivel superior al de tu equipo ---
    function* overlevel(h) {
        var backdrop = h.add(h.piece(0, 0, h.W, h.H));
        var spr = h.add(new Sprite(new Bitmap(h.W, h.H)));
        var hh = h.H / 4, ww = h.W / 10, order = [0, 2, 1, 3], t = 0, i, j;
        for (j = 0; j < 4; j++) {
            for (i = 1; i <= 10; i++) {
                spr.bitmap.fillRect(0, hh * order[j], ww * i, hh, '#ffffff');
                t += 3; tn(backdrop, t);
                yield 1;
            }
        }
        for (i = 0; i < 10; i++) { h.cover.opacity = clamp(h.cover.opacity + 25.5, 0, 255); yield 1; }
        h.black();
    }

    // --- legendario menor: repeticion con zoom y color ---
    function* minorLegendary(h, special) {
        var max = 50, amax = 4, zoom = 1, angle = 0, frames = [], i;
        var c = special ? [64, 64, 64] : [255, 255, 155], ca = 0;
        h.tint(c[0], c[1], c[2], 0);
        for (i = 0; i < 20; i++) { ca += 2; h.tint(c[0], c[1], c[2], ca); yield 1; }
        ca = 40; h.tint(c[0], c[1], c[2], ca);
        for (i = 0; i < max + 20; i++) {
            if (i % 2 !== 0) {
                zoom += (i > max * 0.75) ? 0.3 : -0.01;
                if (i % 3 === 0) angle = rnd(amax * 2) - amax;
                var fr = ctr(h.piece(0, 0, h.W, h.H), h.W / 2, h.H / 2);
                fr.rotation = -deg(angle);
                fr.scale.set(zoom, zoom);
                tn(fr, Math.floor(i / 4));
                fr.opacity = 30;
                h.add(fr);
                frames.push(fr);
            }
            if (i >= max) {
                ca = clamp(ca + 12, 0, 255);
                if (special) { c[0] -= 3.2; c[1] -= 3.2; c[2] -= 3.2; }
                else if (c[2] < 255) c[2] += 5;
            }
            h.tint(c[0], c[1], c[2], ca);
            yield 1;
        }
        if (frames.length) tn(frames[frames.length - 1], 255);
        yield* wait(10);
        for (i = 0; i < 10; i++) {
            if (!special) { c[0] -= 25.5; c[1] -= 25.5; c[2] -= 25.5; h.tint(c[0], c[1], c[2], ca); }
            yield 1;
        }
        h.black();
    }

    // --- legendario B/W: rayos de zoom ---
    function* bwLegendary(h) {
        var n = 10, i, j, streaks = [];
        var bg = h.add(h.rect(h.W, h.H, '#000000')); bg.opacity = 0;
        var sph = h.add(ctr(h.asset('Common/zoomSphere', function () { return softBmp(256, '255,255,255'); }), h.W / 2, h.H / 2));
        sph.scale.set(0, 0); sph.opacity = 0;
        for (i = 0; i < n; i++) {
            var s = h.asset('Common/zoomStreak', function () { return A.rectBmp(Math.round(h.W * 0.6), 96, 'rgba(255,255,255,0.85)'); });
            h.add(s); streaks.push(s);
        }
        yield* waitAssets(streaks.concat([sph]), 90);
        var bw = streaks[0].bitmap.width, bh = streaks[0].bitmap.height, tone = 0;
        for (i = 0; i < n; i++) {
            s = streaks[i];
            s._fx = 0; s._fw = bw; s._ang = i * (360 / n); s._t = 0;
            s.pivot.set(bw + h.W / 2, Math.min(48, bh / 2));
            s.x = h.W / 2; s.y = h.H / 2;
            s.rotation = -deg(s._ang);
        }
        var vt = 0;
        for (j = 0; j < 48; j++) {
            for (i = 0; i < n; i++) {
                s = streaks[i];
                if (j < 8) {
                    s.pivot.x -= h.W / 16;
                } else if (j < 16) {
                    s._fw = Math.max(1, s._fw - bw / 8);
                    s._fx += bw / 8;
                    s.setFrame(s._fx, 0, s._fw, bh);
                    s.pivot.x -= bw / 8;
                    s.scale.y = Math.max(0, s.scale.y - 0.125);
                    s._t += 32; tn(s, s._t);
                }
                if (j < 16) { s._ang -= 4; s.rotation = -deg(s._ang); }
            }
            if (j >= 8) vt += (j < 32) ? 4 : -32;
            h.tint(255, 255, 255, clamp(vt, 0, 255));
            if (j >= 16 && j < 32) {
                sph.scale.x += 0.2; sph.scale.y += 0.2;
                sph.opacity = clamp(sph.opacity + 32, 0, 255);
            }
            bg.opacity = clamp(bg.opacity + 16, 0, 255);
            yield 1;
        }
        h.black();
    }

    // --- legendario B/W (2): barra horizontal y destello ---
    function* bwLegendary2(h) {
        var i;
        var bg = h.add(h.rect(h.W, h.H, '#000000')); bg.opacity = 0;
        var bar = h.add(h.asset('Common/hStreak', function () { return A.rectBmp(h.W, 28, 'rgba(255,255,255,0.9)'); }));
        var s1 = h.add(h.asset('Common/shine2', function () { return softBmp(160, '255,255,255'); }));
        var s2 = h.add(h.asset('Common/shine', function () { return softBmp(256, '255,255,255'); }));
        yield* waitAssets([bar, s1, s2], 90);
        bar.anchor.set(0, 0.5); bar.y = h.H / 2; bar.x = -h.W;
        ctr(s1, h.W / 2, h.H / 2); s1.scale.set(0, 0);
        ctr(s2, h.W / 2, h.H / 2); s2.scale.set(0, 0); s2.opacity = 0;
        for (i = 0; i < 4; i++) { bg.opacity += 64; bar.x += h.W / 4; yield 1; }
        bar.x = 0;
        for (i = 0; i < 8; i++) { bar.scale.y -= 0.125; bar.opacity -= 8; yield 1; }
        bar.scale.y = 0;
        var ang = 0;
        for (i = 0; i < 8; i++) {
            var z = s1.scale.x + (i < 4 ? 0.25 : -0.25);
            s1.scale.set(Math.max(0, z), Math.max(0, z));
            ang += 8; s1.rotation = -deg(ang);
            yield 1;
        }
        s1.scale.set(0, 0);
        var ta = 0;
        for (i = 0; i < 16; i++) {
            s2.scale.x += 0.25; s2.scale.y += 0.25;
            s2.opacity = clamp(s2.opacity + 32, 0, 255);
            if (i >= 8) ta += 32;
            h.tint(255, 255, 255, ta);
            yield 1;
        }
        h.tint(255, 255, 255, 255);
        yield* wait(16);
        h.clear();
        for (i = 1; i <= 16; i++) { var v = 255 - 8 * i * 2; h.tint(v, v, v, 255); yield 1; }
        h.black();
        yield* wait(2);
    }

    // --- Regis: puntos que se iluminan ---
    var REGI_X = [
        [0.5, 0.25, 0.75, 0.25, 0.75, 0.25, 0.75],
        [0.5, 0.3, 0.7, 0.15, 0.85, 0.3, 0.7],
        [0.5, 0.325, 0.675, 0.5, 0.5, 0.15, 0.85],
        [0.5, 0.5, 0.5, 0.5, 0.35, 0.65, 0.5]
    ];
    var REGI_Y = [
        [0.5, 0.5, 0.5, 0.25, 0.75, 0.75, 0.25],
        [0.5, 0.25, 0.75, 0.5, 0.5, 0.75, 0.25],
        [0.5, 0.5, 0.5, 0.25, 0.75, 0.5, 0.5],
        [0.9, 0.74, 0.58, 0.4, 0.25, 0.25, 0.1]
    ];
    function* regi(h, index) {
        var W = h.W, H = h.H, i, j;
        var back = h.add(new Sprite(h.blurred(h.bmp, 2)));
        var c = index < 3 ? 0 : 255, ba = 128 * (index < 3 ? 1 : 2);
        back.setBlendColor([c, c, c, clamp(ba, 0, 255)]);
        back.opacity = 0;
        var dots = [];
        var mkDot = function (col) {
            return h.asset('Species/regi', function () { return softBmp(72, col); });
        };
        for (j = 0; j < 14; j++) {
            var d = mkDot(j < 7 ? '90,90,110' : '255,255,255');
            d.opacity = 0;
            h.add(d); dots.push(d);
        }
        yield* waitAssets(dots, 90);
        for (j = 0; j < 14; j++) {
            d = dots[j];
            if (!d._usedFallback) d.setFrame(96 * Math.floor(j / 7), 100 * index, 96, 100);
            ctr(d, W * REGI_X[index][j % 7], H * REGI_Y[index][j % 7]);
        }
        for (i = 0; i < 8; i++) { back.opacity = clamp(back.opacity + 32, 0, 255); yield 1; }
        back.opacity = 255;
        var k = -2;
        for (i = 0; i < 72; i++) {
            if (index < 3) { if (i % 8 === 0) k += 2; }
            else if (i % 4 === 0) k += (k === 3 ? 2 : 1);
            if (k > 6) k = 6;
            for (j = 0; j <= k; j++) {
                dots[j].opacity = clamp(dots[j].opacity + 32, 0, 255);
                if (dots[j].opacity >= 255) dots[j + 7].opacity = clamp(dots[j + 7].opacity + 26, 0, 255);
                dots[j].visible = dots[j + 7].opacity < 255;
            }
            if (ba < 255) { ba = Math.min(255, ba + 2); back.setBlendColor([c, c, c, ba]); }
            yield 1;
        }
        for (i = 0; i < 8; i++) { h.cover.opacity = clamp(h.cover.opacity + 32, 0, 255); yield 1; }
        h.black();
    }

    // ==================================================================
    // ENTRENADORES (EliteBattle_BasicTrainerAnimations)
    // ==================================================================
    function ballAsset(h, size) {
        return h.asset('Common/ball', function () { return ballBmp(size || 96); });
    }

    // --- anim1: bola que gira y la pantalla se parte en dos ---
    function* anim1(h) {
        var ball = h.add(ctr(ballAsset(h), h.W / 2, h.H / 2));
        yield* waitAssets([ball], 90);
        ball.scale.set(0, 0);
        var i;
        for (i = 0; i < 16; i++) {
            ball.rotation -= deg(22.5);
            ball.scale.x += 0.0625; ball.scale.y += 0.0625;
            yield 1;
        }
        ball.rotation = 0; ball.scale.set(1, 1);
        yield 1;
        var shot = h.snapNow();                   // incluye la bola, como en el Ruby
        yield* wait(8);
        h.clear();
        h.add(h.rect(h.W, h.H, '#000000'));
        var f1 = h.add(h.piece(0, 0, h.W, h.H / 2, shot));
        var f2 = h.add(h.piece(0, h.H / 2, h.W, h.H / 2, shot));
        f2.y = h.H / 2;
        for (i = 0; i < 16; i++) { f1.x -= h.W / 16; f2.x += h.W / 16; yield 1; }
        h.black();
    }

    // --- anim2: dos bolas cruzan y la pantalla se abre en diagonal ---
    function* anim2(h) {
        var i;
        h.add(h.rect(h.W, h.H, '#000000'));
        var f1 = h.add(h.piece(0, 0, h.W, h.H / 2));
        var f2 = h.add(h.piece(0, h.H / 2, h.W, h.H / 2)); f2.y = h.H / 2;
        var b1 = h.add(ballAsset(h)), b2 = h.add(ballAsset(h));
        yield* waitAssets([b1, b2], 90);
        var bw = b1.bitmap.width;
        ctr(b1, h.W + bw / 2, h.H / 4); b1.scale.set(0.5, 0.5);
        ctr(b2, -bw / 2, (h.H / 4) * 3); b2.scale.set(0.5, 0.5);
        for (i = 0; i < 16; i++) { b1.x -= h.W / 8; b2.x += h.W / 8; yield 1; }
        for (i = 0; i < 32; i++) {
            f1.x -= h.W / 16; f1.y -= h.H / 32;
            f2.x += h.W / 16; f2.y += h.H / 32;
            yield 1;
        }
        h.black();
    }

    // --- anim3: seis barras con bolas ---
    function* anim3(h) {
        var rects = [], balls = [], i, j, bh = h.H / 6;
        for (i = 0; i < 6; i++) {
            var rc = h.rect(2, bh, '#000000');
            rc.anchor.set(i % 2 === 0 ? 0 : 1, 0);
            rc.x = (i % 2 === 0) ? -32 : h.W + 32;
            rc.y = bh * i;
            rc.scale.x = 0;
            h.add(rc); rects.push(rc);
            var bl = h.add(ballAsset(h));
            balls.push(bl);
        }
        yield* waitAssets(balls, 90);
        for (i = 0; i < 6; i++) {
            var sc = bh / Math.max(1, balls[i].bitmap.width);
            ctr(balls[i], rects[i].x, rects[i].y + bh / 2);
            balls[i].scale.set(sc, sc);
        }
        for (j = 0; j < 28; j++) {
            for (i = 0; i < 6; i++) {
                balls[i].x += (i % 2 === 0) ? 24 : -24;
                balls[i].rotation -= deg((i % 2 === 0) ? 32 : -32);
                rects[i].scale.x += 12;
            }
            yield 1;
        }
        h.black();
    }

    // --- arcoiris: zoom con anillos de color; termina en blanco ---
    function* rainbow(h) {
        var i;
        h.endMode = 'white';
        var bg1 = h.add(ctr(h.piece(0, 0, h.W, h.H), h.W / 2, h.H / 2));
        var bg2 = h.add(ctr(new Sprite(h.blurred(h.bmp, 3)), h.W / 2, h.H / 2));
        bg2.opacity = 0;
        var g1 = h.add(ctr(h.asset('Common/glow', function () { return glowBmp(512); }), h.W / 2, h.H / 2));
        var g2 = h.add(ctr(h.asset('Common/glow', function () { return glowBmp(512); }), h.W / 2, h.H / 2));
        g1.scale.set(0.35, 0.35); g2.scale.set(0.1, 0.1);
        g1.opacity = 0; g2.opacity = 0;
        var t = 0;
        for (i = 0; i < 32; i++) {
            bg1.scale.x += 0.02; bg1.scale.y += 0.02;
            bg2.scale.x += 0.02; bg2.scale.y += 0.02;
            bg2.opacity = clamp(bg2.opacity + 12, 0, 255);
            if (i >= 16) { t += 16; tn(bg2, t); }
            if (i >= 28) {
                g1.opacity = clamp(g1.opacity + 64, 0, 255);
                g1.scale.x += 0.02; g1.scale.y += 0.02;
            }
            yield 1;
        }
        var ta = 0;
        for (i = 0; i < 48; i++) {
            g1.scale.x += 0.02; g1.scale.y += 0.02;
            if (i >= 8) {
                g2.opacity = clamp(g2.opacity + 64, 0, 255);
                g2.scale.x += 0.02; g2.scale.y += 0.02;
            }
            if (i >= 32) { ta += 16; h.tint(255, 255, 255, ta); }
            yield 1;
        }
        h.black();
    }

    // ==================================================================
    // Seleccion de la transicion
    // ==================================================================
    var forced = null;                       // fijada con el comando de plugin

    function list(name) {
        return str(name, '').toLowerCase().split(',').map(function (s) { return s.trim(); })
            .filter(function (s) { return s.length; });
    }
    function keysOf(p) {
        var keys = [];
        try {
            if (!p) return keys;
            keys.push(String(p.species).toLowerCase());
            var d = (PMZ.Data && PMZ.Data.species) ? PMZ.Data.species(p.species) : null;
            if (d) {
                ['id', 'key', 'name', 'identifier'].forEach(function (k) { if (d[k] != null) keys.push(String(d[k]).toLowerCase()); });
            }
            if (p.name) keys.push(String(p.name).toLowerCase());
        } catch (e) { /* sin datos */ }
        return keys;
    }
    function inList(keys, name) {
        var l = list(name);
        for (var i = 0; i < keys.length; i++) if (l.indexOf(keys[i]) >= 0) return true;
        return false;
    }
    function regiIndex(keys) {
        var names = ['regirock', 'registeel', 'regice', 'regigigas'];
        for (var i = 0; i < keys.length; i++) {
            for (var j = 0; j < names.length; j++) if (keys[i].indexOf(names[j]) >= 0) return j;
        }
        return -1;
    }
    function sw(name) {
        var id = num(name, 0);
        try { return id > 0 && $gameSwitches.value(id); } catch (e) { return false; }
    }
    function mapKind() {
        var kind = null;
        try { if ($dataMap && $dataMap.meta && $dataMap.meta.ebdx) kind = String($dataMap.meta.ebdx).toLowerCase().trim(); }
        catch (e) { /* sin nota */ }
        if (sw('waterSwitch')) return 'water';
        if (sw('caveSwitch')) return 'cave';
        if (sw('indoorSwitch')) return 'indoor';
        return kind || 'outdoor';
    }

    function byName(name) {
        switch (name) {
            case 'outdoor': return function (h) { return outdoor(h, false); };
            case 'outdoorVariant': return function (h) { return outdoor(h, true); };
            case 'indoor': return indoor;
            case 'cave': return cave;
            case 'water': return water;
            case 'overlevel': return overlevel;
            case 'minorLegendary': return function (h) { return minorLegendary(h, false); };
            case 'minorLegendarySpecial': return function (h) { return minorLegendary(h, true); };
            case 'bwLegendary': return bwLegendary;
            case 'bwLegendary2': return bwLegendary2;
            case 'regiRock': return function (h) { return regi(h, 0); };
            case 'regiSteel': return function (h) { return regi(h, 1); };
            case 'regiIce': return function (h) { return regi(h, 2); };
            case 'regiGigas': return function (h) { return regi(h, 3); };
            case 'anim1': return anim1;
            case 'anim2': return anim2;
            case 'anim3': return anim3;
            case 'rainbow': return rainbow;
        }
        return null;
    }

    function choose() {
        if (forced) {
            var f = forced; forced = null;
            return f === 'none' ? null : byName(f);
        }
        if (sw('skipSwitch')) return null;
        var trainer = false;
        try { trainer = PMZ.Battle.isTrainerBattle(); } catch (e) { trainer = false; }
        if (trainer) {
            var ts = str('trainerStyle', 'random');
            if (ts === 'none') return null;
            if (ts === 'random') ts = ['anim1', 'anim2', 'anim3'][rnd(3)];
            return byName(ts);
        }
        var ws = str('wildStyle', 'auto');
        if (ws === 'none') return null;
        if (ws !== 'auto') return byName(ws);
        var wp = null;
        try { wp = PMZ.Battle._wildPokemon; } catch (e2) { wp = null; }
        var keys = keysOf(wp);
        var ri = regiIndex(keys);
        if (ri >= 0) return byName(['regiRock', 'regiSteel', 'regiIce', 'regiGigas'][ri]);
        if (inList(keys, 'minorLegendary')) return byName('minorLegendary');
        if (inList(keys, 'bwLegendary')) return byName('bwLegendary');
        if (inList(keys, 'bwLegendary2')) return byName('bwLegendary2');
        try {
            var lead = $gamePMZ.party()[0];
            if (wp && lead && wp.level > lead.level) return byName('overlevel');
        } catch (e3) { /* sin comparacion */ }
        var kind = mapKind();
        if (kind === 'water') return byName('water');
        if (kind === 'cave') return byName('cave');
        if (kind === 'indoor') return byName('indoor');
        return byName('outdoor');
    }

    // ------------------------------------------------------------------
    // Ejecucion: la cubierta queda negra y se desvanece mientras entran
    // ------------------------------------------------------------------
    function* fadeOut(h) {
        var i;
        if (h.endMode === 'white') {
            for (i = 0; i < 16; i++) { h.tintSp.opacity = clamp(h.tintSp.opacity - 16, 0, 255); yield 1; }
        } else {
            for (i = 0; i < 16; i++) { h.cover.opacity = clamp(h.cover.opacity - 16, 0, 255); yield 1; }
        }
        h.dispose();
    }

    function* run(scene, fn) {
        var h = new Host(scene);
        try {
            yield* fn(h);
        } catch (e) {
            console.error(LOG + 'error en la transicion:', e);
        }
        h.black();
        scene._ebdx.play(function () { return fadeOut(h); }, false, 'transition-fade');
    }

    A.hooks.preIntro = function (scene) {
        if (!bool('enabled', true)) return null;
        var fn = choose();
        if (!fn) return null;
        return run(scene, fn);
    };

    try {
        PluginManager.registerCommand(PLUGIN_NAME, 'next', function (args) {
            forced = String(args.style || 'outdoor');
        });
    } catch (e) { /* version de MZ sin comandos */ }

    window.PMZ_BattleEBDX_Transitions = {
        version: '1.0.0',
        Host: Host,
        run: run,
        force: function (name) { forced = name; },
        list: ['outdoor', 'outdoorVariant', 'indoor', 'cave', 'water', 'overlevel', 'minorLegendary',
            'minorLegendarySpecial', 'bwLegendary', 'bwLegendary2', 'regiRock', 'regiSteel', 'regiIce',
            'regiGigas', 'anim1', 'anim2', 'anim3', 'rainbow'],
        register: function (name, genFn) {
            // permite que otros plugins (VS, Team Skull...) anadan transiciones
            var old = byName;
            byName = function (n) { return n === name ? genFn : old(n); };
        }
    };
    console.log(LOG + 'transiciones EBDX listas (v1.0.0).');
})();
