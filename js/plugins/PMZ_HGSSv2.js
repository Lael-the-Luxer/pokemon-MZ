//=============================================================================
// PMZ_HGSS.js — 2.5D falso (HeartGold/SoulSilver) v2.0
//=============================================================================
/*:
 * @target MZ
 * @plugindesc v2.0 PMZ HGSS 2.5D — inclinación sutil, sprites erguidos, niebla/tilt-shift, AO y sombras horneadas, paralaje de copas y cámara suave
 * @author Anomalyco
 *
 * @help
 * ============================================================================
 * PMZ_HGSS v2 — Cómo funciona
 * ============================================================================
 * No es 3D real. Es una suma de trucos pequeños que juntos dan la sensación
 * de profundidad, sin tocar el render del tilemap ni la prioridad de tiles:
 *
 * 1. Inclinación CSS del canvas (muy sutil por defecto, solo en Scene_Map).
 * 2. Sprites erguidos: compensa el aplastamiento de la inclinación para que
 *    los personajes se vean "de pie" y no aplastados (cálculo exacto, ya no
 *    hay escala por profundidad aproximada).
 * 3. Filtro de profundidad: niebla, desenfoque tilt-shift (efecto maqueta),
 *    desaturación y viñeta. Más fuerte arriba (lejos), nulo en el foco.
 * 4. AO + sombras horneadas: al cargar el mapa se genera, a partir de los
 *    datos de tiles, un mapa de alturas (paredes, rocas, troncos, copas) y de
 *    él se hornean oscurecimiento en la base de los objetos (AO) y sombras
 *    proyectadas. Se calcula UNA vez por mapa.
 * 5. Paralaje de altura: las copas/techos (tiles con ☆) se agrandan un poco
 *    desde el centro de la pantalla, así parecen estar más cerca de cámara.
 * 6. Cámara suave (interpolación), compatible con bucle, mapas pequeños,
 *    scroll por eventos y parallax.
 * 7. Opción "HGSS 2.5D" en el menú Opciones (se guarda en la config).
 *
 * ---- Cómo decide qué es "alto" (para AO y sombras) ----
 *   - Tiles A3/A4 impasables (paredes, techos de edificios) ... altura 1.0
 *   - Tiles B-E con ☆ (copas de árboles, techos) ............ altura 0.8
 *   - Tiles B-E impasables (rocas, troncos, carteles) ....... altura 0.6
 *   - Región "alta" (parámetro) fuerza altura 1.0; región "plana" fuerza 0.
 *   En mapas con bucle el AO/sombra se desactiva (el resto sí funciona).
 *
 * ---- Etiquetas de nota de EVENTO ----
 *   <no-upright>        El evento no se endereza (también vale <no-scale>).
 *
 * ---- Etiquetas de nota de MAPA ----
 *   <hgss:off>              Desactiva todo el efecto en ese mapa.
 *   <hgss-deg:3>            Ángulo de inclinación.
 *   <hgss-fog:0.4>          Fuerza de la niebla (0 a 1).
 *   <hgss-fogcolor:#c8d8f0> Color de la niebla.
 *   <hgss-blur:1.5>         Desenfoque máximo en píxeles.
 *   <hgss-sat:0.2>          Desaturación arriba (0 a 1).
 *   <hgss-vig:0.3>          Viñeta (0 a 1).
 *   <hgss-ao:0.5>           Fuerza del AO (0 a 1).
 *   <hgss-shadow:0.3>       Fuerza de las sombras (0 a 1).
 *   <hgss-parallax:0.02>    Paralaje de copas/techos (0 a 0.1).
 *
 * ---- Comandos de plugin ----
 *   Cambian valores en tiempo real y se guardan con la partida.
 *   En "Cambiar Profundidad" y "Cambiar Sombreado" un campo vacío significa
 *   "no cambiar". "Restablecer" vuelve a los parámetros.
 *   Si cambias tiles del mapa con eventos, usa "Recalcular Sombreado".
 *
 * ---- Consejos ----
 *   - Si algo se ve raro, empieza con Grados Perspectiva = 0 y ve subiendo.
 *   - Si el efecto de profundidad sale invertido (borroso abajo en vez de
 *     arriba), avísame: es un ajuste de una línea en el shader.
 *   - En móviles flojos pon niebla, desenfoque, desaturación y viñeta a 0:
 *     el filtro se apaga solo.
 *
 * Requiere: PMZ_Core.js (opcional: lee config.hgss si existe)
 * Orden de carga: PMZ_Core > PMZ_Menu > PMZ_Battle > PMZ_HGSS
 * ============================================================================
 *
 * @param enabled
 * @text Habilitado
 * @desc Activar mejoras visuales HGSS
 * @type boolean
 * @default true
 *
 * @param perspectiveDeg
 * @text Grados Perspectiva
 * @desc Inclinación del canvas (0=plano, 2.5=sutil, 6=pronunciado)
 * @type number
 * @default 2.5
 * @min 0
 * @max 15
 * @decimals 1
 *
 * @param keepUpright
 * @text Sprites Erguidos
 * @desc Compensa el aplastamiento de la inclinación en personajes/eventos
 * @type boolean
 * @default true
 *
 * @param flattenOnMessage
 * @text Aplanar en Mensajes
 * @desc Quita la inclinación mientras hay un mensaje en pantalla (evita ventanas torcidas)
 * @type boolean
 * @default false
 *
 * @param focusY
 * @text Foco (altura)
 * @desc Altura de pantalla nítida (0=arriba, 1=abajo). Sobre ella es "lejos".
 * @type number
 * @default 0.62
 * @min 0.2
 * @max 0.95
 * @decimals 2
 *
 * @param fog
 * @text Niebla
 * @desc Fuerza de la niebla en la parte lejana (0 a 1)
 * @type number
 * @default 0.25
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @param fogColor
 * @text Color de Niebla
 * @desc Color hexadecimal, ej. #c8d8f0
 * @type string
 * @default #c8d8f0
 *
 * @param blur
 * @text Desenfoque (px)
 * @desc Desenfoque tilt-shift máximo en píxeles (0 = apagado, 1 a 2 = sutil)
 * @type number
 * @default 1.2
 * @min 0
 * @max 4
 * @decimals 1
 *
 * @param saturation
 * @text Desaturación Lejana
 * @desc Cuánto se desatura la parte lejana (0 a 1)
 * @type number
 * @default 0.15
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @param vignette
 * @text Viñeta
 * @desc Oscurecimiento de esquinas (0 a 1)
 * @type number
 * @default 0.2
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @param ao
 * @text AO (oclusión ambiental)
 * @desc Oscurecimiento en la base de paredes/rocas/árboles (0 = apagado)
 * @type number
 * @default 0.45
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @param aoRadius
 * @text Radio AO (tiles)
 * @desc Cuánto se extiende el AO desde el objeto
 * @type number
 * @default 1
 * @min 0.3
 * @max 3
 * @decimals 1
 *
 * @param shadow
 * @text Sombras Proyectadas
 * @desc Fuerza de la sombra que cae junto a objetos altos (0 = apagado)
 * @type number
 * @default 0.30
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @param shadowAngle
 * @text Dirección Sombra (°)
 * @desc 90 = cae hacia abajo, 0 = hacia la derecha, 180 = izquierda
 * @type number
 * @default 70
 * @min 0
 * @max 360
 *
 * @param shadowLength
 * @text Largo Sombra (tiles)
 * @desc Largo máximo de la sombra (se escala por la altura del objeto)
 * @type number
 * @default 1.2
 * @min 0
 * @max 4
 * @decimals 1
 *
 * @param shadingColor
 * @text Color de Sombras
 * @desc Color hexadecimal para AO y sombras (mejor un violeta/azul oscuro que negro)
 * @type string
 * @default #1a1033
 *
 * @param parallax
 * @text Paralaje de Copas
 * @desc Cuánto se agrandan copas/techos (tiles ☆) desde el centro. 0 = apagado, 0.015 = sutil
 * @type number
 * @default 0.015
 * @min 0
 * @max 0.1
 * @decimals 3
 *
 * @param tallRegion
 * @text Región "Alta"
 * @desc ID de región que fuerza altura 1.0 en esos tiles (0 = no usar)
 * @type number
 * @default 0
 * @min 0
 * @max 255
 *
 * @param flatRegion
 * @text Región "Plana"
 * @desc ID de región que fuerza altura 0 (0 = no usar)
 * @type number
 * @default 0
 * @min 0
 * @max 255
 *
 * @param smoothCamera
 * @text Cámara Suave
 * @desc Desplazamiento suave de cámara (interpolación)
 * @type boolean
 * @default true
 *
 * @param smoothSpeed
 * @text Velocidad Cámara
 * @desc 0.02 = muy lento, 0.08 = normal, 0.15 = rápido
 * @type number
 * @default 0.08
 * @min 0.02
 * @max 0.2
 * @decimals 2
 *
 * @param maxLag
 * @text Retraso Máx. Cámara
 * @desc Distancia máxima (en tiles) que la cámara puede quedar detrás del jugador
 * @type number
 * @default 3
 * @min 0.5
 * @max 8
 * @decimals 1
 *
 * @command setEnabled
 * @text Activar / Desactivar HGSS
 * @desc Activa o desactiva todo el efecto HGSS.
 * @arg value
 * @text Activado
 * @type boolean
 * @default true
 *
 * @command setPerspective
 * @text Cambiar Perspectiva
 * @desc Cambia el ángulo de inclinación (con transición suave).
 * @arg deg
 * @text Grados
 * @type number
 * @min 0
 * @max 15
 * @decimals 1
 * @default 2.5
 *
 * @command setUpright
 * @text Cambiar Sprites Erguidos
 * @arg enabled
 * @text Activado
 * @type boolean
 * @default true
 *
 * @command setDepthFx
 * @text Cambiar Profundidad (niebla/desenfoque)
 * @desc Campos vacíos = no cambiar.
 * @arg fog
 * @text Niebla (0-1)
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @arg blur
 * @text Desenfoque px (0-4)
 * @type number
 * @min 0
 * @max 4
 * @decimals 1
 * @arg saturation
 * @text Desaturación (0-1)
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @arg vignette
 * @text Viñeta (0-1)
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 *
 * @command setShading
 * @text Cambiar Sombreado (AO/sombras/paralaje)
 * @desc Campos vacíos = no cambiar.
 * @arg ao
 * @text AO (0-1)
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @arg shadow
 * @text Sombras (0-1)
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @arg parallax
 * @text Paralaje (0-0.1)
 * @type number
 * @min 0
 * @max 0.1
 * @decimals 3
 *
 * @command refreshShading
 * @text Recalcular Sombreado
 * @desc Vuelve a hornear AO y sombras (úsalo si cambiaste tiles del mapa).
 *
 * @command setCamera
 * @text Cambiar Cámara Suave
 * @arg enabled
 * @text Activada
 * @type boolean
 * @default true
 * @arg speed
 * @text Velocidad
 * @type number
 * @min 0.02
 * @max 0.2
 * @decimals 2
 * @default 0.08
 *
 * @command reset
 * @text Restablecer
 * @desc Elimina los cambios hechos con comandos de plugin.
 */

var PMZ = PMZ || {};

(() => {
    'use strict';

    const PLUGIN = 'PMZ_HGSS';
    const params = PluginManager.parameters(PLUGIN);

    const toBool = (v, d) => (v === undefined || v === '') ? d : v === 'true';
    const toNum  = (v, d) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
    const toStr  = (v, d) => (v === undefined || v === '') ? d : String(v);
    const clamp  = (v, a, b) => Math.max(a, Math.min(b, v));

    const PERSPECTIVE_RATIO = 1.6;  // distancia de perspectiva = ratio * alto del canvas
    const EASE = 0.12;              // suavizado de transiciones (ángulo y efectos)

    const HGSS = PMZ.HGSS = {
        enabled:          toBool(params.enabled, true),
        perspectiveDeg:   toNum(params.perspectiveDeg, 2.5),
        keepUpright:      toBool(params.keepUpright, true),
        flattenOnMessage: toBool(params.flattenOnMessage, false),
        focusY:           toNum(params.focusY, 0.62),
        fog:              toNum(params.fog, 0.25),
        fogColor:         toStr(params.fogColor, '#c8d8f0'),
        blur:             toNum(params.blur, 1.2),
        saturation:       toNum(params.saturation, 0.15),
        vignette:         toNum(params.vignette, 0.2),
        ao:               toNum(params.ao, 0.45),
        aoRadius:         toNum(params.aoRadius, 1),
        shadow:           toNum(params.shadow, 0.3),
        shadowAngle:      toNum(params.shadowAngle, 70),
        shadowLength:     toNum(params.shadowLength, 1.2),
        shadingColor:     toStr(params.shadingColor, '#1a1033'),
        parallax:         toNum(params.parallax, 0.015),
        tallRegion:       toNum(params.tallRegion, 0),
        flatRegion:       toNum(params.flatRegion, 0),
        smoothCamera:     toBool(params.smoothCamera, true),
        smoothSpeed:      toNum(params.smoothSpeed, 0.08),
        maxLag:           toNum(params.maxLag, 3),
        _curDeg: 0,
        _geom: null,
        _refresh: false,
        _fx: { on: false, upright: false, mix: 0, parallax: 0 }
    };

    const CONFIG_KEYS = Object.keys(HGSS).filter(k => k.charAt(0) !== '_');

    // ========================================================================
    // Helpers: overrides (comandos de plugin, guardados) y etiquetas de mapa
    // ========================================================================
    const override = key =>
        ($gameSystem && $gameSystem._pmzHgss) ? $gameSystem._pmzHgss[key] : undefined;

    const setOverride = (key, value) => {
        if (!$gameSystem._pmzHgss) $gameSystem._pmzHgss = {};
        $gameSystem._pmzHgss[key] = value;
    };

    const mapMeta = key =>
        ($dataMap && $dataMap.meta) ? $dataMap.meta[key] : undefined;

    const META = {
        perspectiveDeg: 'hgss-deg',   fog: 'hgss-fog',       fogColor: 'hgss-fogcolor',
        blur: 'hgss-blur',            saturation: 'hgss-sat', vignette: 'hgss-vig',
        ao: 'hgss-ao',                shadow: 'hgss-shadow',  parallax: 'hgss-parallax'
    };

    // Prioridad: comando de plugin > etiqueta de mapa > parámetro
    HGSS.get = function(key) {
        const o = override(key);
        if (o !== undefined) return o;
        const m = META[key] ? mapMeta(META[key]) : undefined;
        if (m !== undefined && m !== true) {
            return typeof this[key] === 'number' ? toNum(m, this[key]) : String(m);
        }
        return this[key];
    };

    const num = (key, d) => toNum(HGSS.get(key), d === undefined ? 0 : d);

    HGSS.isOn = function() {
        if (!this.enabled || !ConfigManager.hgssEnabled) return false;
        const o = override('enabled');
        if (o !== undefined) return o;
        return mapMeta('hgss') !== 'off';
    };

    HGSS.requestRefresh = function() { this._refresh = true; };

    const colorCache = {};
    function rgb01(hex, def) {
        const key = String(hex);
        if (colorCache[key]) return colorCache[key];
        const m = /^#?([0-9a-f]{6})$/i.exec(key.trim());
        const n = m ? parseInt(m[1], 16) : def;
        return (colorCache[key] = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
    }

    // ========================================================================
    // 0. Opciones: ConfigManager (con guardado) + Window_Options
    // ========================================================================
    ConfigManager.hgssEnabled = true;

    const _CM_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        const config = _CM_makeData.call(this);
        config.hgssEnabled = this.hgssEnabled;
        return config;
    };

    const _CM_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        _CM_applyData.call(this, config);
        this.hgssEnabled = config.hgssEnabled === undefined ? true : !!config.hgssEnabled;
    };

    const _WO_addGeneralOptions = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function() {
        _WO_addGeneralOptions.call(this);
        this.addCommand('HGSS 2.5D', 'hgssEnabled');
    };

    // ========================================================================
    // 1. Overrides desde PMZ.Data (después de cargar datos)
    // ========================================================================
    const _SceneBoot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        _SceneBoot_start.call(this);
        try {
            const cfg = PMZ.Data && PMZ.Data._cache && PMZ.Data._cache.config;
            if (cfg && cfg.hgss) {
                CONFIG_KEYS.forEach(k => {
                    if (cfg.hgss[k] !== undefined) HGSS[k] = cfg.hgss[k];
                });
            }
        } catch (e) { console.warn('[PMZ_HGSS] config.hgss inválida', e); }
    };

    // ========================================================================
    // 2. Perspectiva CSS
    //    transform: perspective(P) rotateX(θ) scale(s), origen abajo-centro.
    //    "s" hace que el borde superior siga cubriendo el canvas (sin bordes
    //    negros). El scale se aplica ANTES de la rotación/perspectiva.
    // ========================================================================
    function computeGeometry(deg, W, H) {
        const th = deg * Math.PI / 180;
        const sin = Math.sin(th), cos = Math.cos(th);
        const k = sin / PERSPECTIVE_RATIO;
        const s = 1 / (cos - k);
        return { th, sin, cos, k, s, W, H, P: PERSPECTIVE_RATIO * H };
    }

    let lastKey = '';
    function applyTilt(deg) {
        const canvas = Graphics._canvas;
        if (!canvas) return;
        if (deg < 0.01) {
            if (lastKey !== '') {
                canvas.style.transform = '';
                canvas.style.transformOrigin = '';
                lastKey = '';
            }
            HGSS._geom = null;
            return;
        }
        const cssH = parseFloat(canvas.style.height) || canvas.offsetHeight || Graphics.height;
        const key = deg.toFixed(3) + '|' + cssH;
        if (key === lastKey) return;
        lastKey = key;
        const g = HGSS._geom = computeGeometry(deg, Graphics.width, Graphics.height);
        canvas.style.transformOrigin = '50% 100%';
        canvas.style.transform =
            'perspective(' + (PERSPECTIVE_RATIO * cssH).toFixed(1) + 'px) ' +
            'rotateX(' + deg.toFixed(3) + 'deg) ' +
            'scale(' + g.s.toFixed(4) + ')';
    }

    // Una vez por paso de lógica: estado de efectos + transiciones suaves
    function updateFx() {
        const inMap = SceneManager._scene instanceof Scene_Map;
        const on = HGSS.isOn();
        const fx = HGSS._fx;
        fx.on = on && inMap;
        fx.upright = fx.on && !!HGSS.get('keepUpright');

        let target = fx.on ? clamp(num('perspectiveDeg'), 0, 15) : 0;
        if (fx.on && HGSS.flattenOnMessage && $gameMessage && $gameMessage.isBusy()) target = 0;
        const diff = target - HGSS._curDeg;
        HGSS._curDeg = Math.abs(diff) < 0.01 ? target : HGSS._curDeg + diff * EASE;
        applyTilt(HGSS._curDeg);

        // "mix": 0..1, entra/sale suave al cambiar de mapa o apagar el efecto
        const mt = fx.on ? 1 : 0;
        const md = mt - fx.mix;
        fx.mix = Math.abs(md) < 0.005 ? mt : fx.mix + md * EASE;
        fx.parallax = clamp(num('parallax'), 0, 0.1) * fx.mix;
    }

    const _SM_updateMain = SceneManager.updateMain;
    SceneManager.updateMain = function() {
        updateFx();
        _SM_updateMain.call(this);
    };

    // ------------------------------------------------------------------------
    // Corrección de ratón/táctil: inversa de la proyección aplicada.
    // Las coordenadas llegan ya en píxeles lógicos del canvas (sin transformar).
    // ------------------------------------------------------------------------
    function unproject(X, Y) {
        const g = HGSS._geom;
        if (!g) return { x: X, y: Y };
        const U = X - g.W / 2;
        const V = Y - g.H;
        const vp = V / (g.cos + V * g.sin / g.P);
        const up = U * (1 - vp * g.sin / g.P);
        return {
            x: Math.round(up / g.s + g.W / 2),
            y: Math.round(vp / g.s + g.H)
        };
    }

    ['_onTrigger', '_onCancel', '_onMove', '_onRelease', '_onHover'].forEach(name => {
        const orig = TouchInput[name];
        if (typeof orig !== 'function') return;
        TouchInput[name] = function(x, y) {
            if (typeof x === 'number' && typeof y === 'number') {
                const p = unproject(x, y);
                x = p.x; y = p.y;
            }
            return orig.call(this, x, y);
        };
    });

    // ========================================================================
    // 3. Sprites erguidos
    //    Con la inclinación, un punto a distancia V (sobre el borde inferior)
    //    se comprime en vertical por  f = s·cosθ·h²  y en horizontal por
    //    h_x = s·h,  con  h = 1/(1 - V_s·sinθ/P)  y  V_s = s·V.
    //    Para que un sprite "de pie" escale por igual en ambos ejes basta
    //    scale.y = h_x / f = 1/(cosθ·h) = (1 - V_s·sinθ/P) / cosθ.
    //    Se usa el ángulo ACTUAL (con transición), así siempre es coherente.
    // ========================================================================
    function isNoUpright(character) {
        if (character._pmzNoUpright === undefined) {
            let flag = false;
            if (character instanceof Game_Event) {
                const ev = character.event();
                const note = (ev && ev.note) || '';
                flag = note.indexOf('<no-upright>') >= 0 || note.indexOf('<no-scale>') >= 0;
            }
            character._pmzNoUpright = flag;
        }
        return character._pmzNoUpright;
    }

    HGSS.uprightScaleY = function(feetY) {
        const g = this._geom;
        if (!g) return 1;
        const vs = g.s * (feetY - g.H);
        return (1 - vs * g.sin / g.P) / g.cos;
    };

    const _SC_updatePosition = Sprite_Character.prototype.updatePosition;
    Sprite_Character.prototype.updatePosition = function() {
        _SC_updatePosition.call(this);
        let sy = 1;
        if (HGSS._fx.upright && HGSS._geom && this._character && !isNoUpright(this._character)) {
            sy = HGSS.uprightScaleY(this.y);
        }
        if (sy !== 1 || this._pmzUp) {
            this.scale.y = sy;
            this._pmzUp = (sy !== 1);
        }
    };

    // ========================================================================
    // 4. Mapa de alturas → AO + sombras horneadas
    // ========================================================================
    function tileHeight(id, flags) {
        const f = flags[id] || 0;
        const blocked = (f & 0x0f) === 0x0f;
        if (Tilemap.isTileA3(id) || Tilemap.isTileA4(id)) return blocked ? 1.0 : 0;
        if (id < Tilemap.TILE_ID_A5) {            // B, C, D, E
            if (f & 0x10) return 0.8;             // ☆ (copas, techos)
            if (blocked)  return 0.6;             // troncos, rocas
        }
        return 0;
    }

    function buildHeights() {
        const w = $dataMap.width, h = $dataMap.height, data = $dataMap.data;
        const flags = $gameMap.tilesetFlags();
        const tallR = num('tallRegion'), flatR = num('flatRegion');
        const T = new Float32Array(w * h);
        let any = false;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                let best = 0;
                for (let z = 0; z < 4; z++) {
                    const id = data[(z * h + y) * w + x];
                    if (id) best = Math.max(best, tileHeight(id, flags));
                }
                const region = data[(5 * h + y) * w + x];
                if (tallR > 0 && region === tallR) best = 1;
                if (flatR > 0 && region === flatR) best = 0;
                T[y * w + x] = best;
                if (best > 0) any = true;
            }
        }
        return any ? T : null;
    }

    // Hornea dos campos (AO y sombra) a S píxeles por tile. Valores 0..1.
    function bake(T, w, h, S, R, angleDeg, len) {
        const W = w * S, H = h * S;
        const ao = new Float32Array(W * H);
        const sh = new Float32Array(W * H);

        // celdas cercanas a algo alto: descarta rápido el resto del mapa
        const reach = Math.ceil(Math.max(R, len)) + 1;
        const near = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (T[y * w + x] <= 0) continue;
                const y1 = Math.min(h - 1, y + reach), x1 = Math.min(w - 1, x + reach);
                for (let yy = Math.max(0, y - reach); yy <= y1; yy++) {
                    for (let xx = Math.max(0, x - reach); xx <= x1; xx++) near[yy * w + xx] = 1;
                }
            }
        }

        const a = angleDeg * Math.PI / 180;
        const dx = Math.cos(a), dy = Math.sin(a);   // hacia dónde cae la sombra
        const STEPS = 8, step = len / STEPS;

        for (let py = 0; py < H; py++) {
            const y = (py + 0.5) / S, cy = Math.floor(y);
            for (let px = 0; px < W; px++) {
                const x = (px + 0.5) / S, cx = Math.floor(x);
                const ci = cy * w + cx;
                if (!near[ci] || T[ci] > 0) continue;   // dentro de un objeto no se pinta
                const o = py * W + px;

                if (R > 0) {
                    const x0 = Math.max(0, Math.floor(x - R)), x1 = Math.min(w - 1, Math.floor(x + R));
                    const y0 = Math.max(0, Math.floor(y - R)), y1 = Math.min(h - 1, Math.floor(y + R));
                    let s = 0;
                    for (let yy = y0; yy <= y1; yy++) {
                        for (let xx = x0; xx <= x1; xx++) {
                            const t = T[yy * w + xx];
                            if (t <= 0) continue;
                            const ex = Math.max(xx - x, 0, x - xx - 1);
                            const ey = Math.max(yy - y, 0, y - yy - 1);
                            const d = Math.sqrt(ex * ex + ey * ey);
                            if (d < R) { const k = 1 - d / R; s += k * k * t; }
                        }
                    }
                    ao[o] = Math.min(1, s * 0.6);
                }

                if (len > 0) {
                    let best = 0;
                    for (let k = 1; k <= STEPS; k++) {
                        const dist = k * step;
                        const qx = Math.floor(x - dx * dist), qy = Math.floor(y - dy * dist);
                        if (qx < 0 || qy < 0 || qx >= w || qy >= h) continue;
                        const t = T[qy * w + qx];
                        if (t > 0) {
                            const reachT = len * t;
                            if (dist < reachT) best = Math.max(best, 1 - dist / reachT);
                        }
                    }
                    sh[o] = best;
                }
            }
        }
        return { W, H, ao, sh };
    }

    function fieldToCanvas(field, W, H, rgb) {
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d');
        const img = ctx.createImageData(W, H);
        const d = img.data;
        const r = Math.round(rgb[0] * 255), g = Math.round(rgb[1] * 255), b = Math.round(rgb[2] * 255);
        for (let i = 0, n = W * H; i < n; i++) {
            const o = i * 4;
            d[o] = r; d[o + 1] = g; d[o + 2] = b;
            d[o + 3] = Math.round(clamp(field[i], 0, 1) * 255);
        }
        ctx.putImageData(img, 0, 0);
        return cv;
    }

    HGSS._internal = { tileHeight, bake, computeGeometry };

    // ========================================================================
    // 5. Filtro de profundidad (niebla + tilt-shift + desaturación + viñeta)
    //    Un solo pase de pantalla completa. "far" = 1 arriba (lejos), 0 en
    //    el foco; "near" crece hacia abajo con muy poco efecto.
    // ========================================================================
    const FRAG = [
        'precision mediump float;',
        'varying vec2 vTextureCoord;',
        'uniform sampler2D uSampler;',
        'uniform vec4 filterArea;',
        'uniform vec4 inputSize;',
        'uniform float uFocus;',
        'uniform float uBlur;',
        'uniform float uFog;',
        'uniform vec3 uFogColor;',
        'uniform float uSat;',
        'uniform float uVig;',
        'void main(void) {',
        '  vec2 frame = filterArea.xy * inputSize.zw;',
        '  vec2 uv = vTextureCoord / frame;',
        '  float far = clamp((uFocus - uv.y) / uFocus, 0.0, 1.0);',
        '  float near = clamp((uv.y - uFocus) / (1.0 - uFocus), 0.0, 1.0);',
        '  float coc = max(far * far, near * near * 0.5);',
        '  vec4 c = texture2D(uSampler, vTextureCoord);',
        '  if (uBlur > 0.0 && coc > 0.02) {',
        '    vec2 r = inputSize.zw * (uBlur * coc);',
        '    vec2 hi = frame - inputSize.zw * 0.5;',
        '    vec2 lo = vec2(0.0);',
        '    vec4 s = c;',
        '    s += texture2D(uSampler, clamp(vTextureCoord + vec2( r.x, 0.0), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + vec2(-r.x, 0.0), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + vec2(0.0,  r.y), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + vec2(0.0, -r.y), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + r * vec2( 0.7,  0.7), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + r * vec2(-0.7,  0.7), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + r * vec2( 0.7, -0.7), lo, hi));',
        '    s += texture2D(uSampler, clamp(vTextureCoord + r * vec2(-0.7, -0.7), lo, hi));',
        '    c = s / 9.0;',
        '  }',
        '  float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));',
        '  c.rgb = mix(c.rgb, vec3(lum), uSat * far);',
        '  c.rgb = mix(c.rgb, uFogColor * c.a, uFog * pow(far, 1.5));',
        '  float v = smoothstep(0.45, 0.95, length(uv - 0.5) * 1.414);',
        '  c.rgb *= 1.0 - uVig * v;',
        '  gl_FragColor = c;',
        '}'
    ].join('\n');

    function makeDepthFilter() {
        if (typeof PIXI === 'undefined' || !PIXI.Filter || parseInt(PIXI.VERSION, 10) < 5) return null;
        try {
            const f = new PIXI.Filter(undefined, FRAG, {
                uFocus: 0.62, uBlur: 0, uFog: 0, uFogColor: [0.78, 0.85, 0.94], uSat: 0, uVig: 0
            });
            f.enabled = false;
            return f;
        } catch (e) {
            console.warn('[PMZ_HGSS] no se pudo crear el filtro de profundidad', e);
            return null;
        }
    }

    // ========================================================================
    // 6. Spriteset_Map: engancha filtro y sombreado
    // ========================================================================
    const _SSM_createLowerLayer = Spriteset_Map.prototype.createLowerLayer;
    Spriteset_Map.prototype.createLowerLayer = function() {
        _SSM_createLowerLayer.call(this);
        this._pmzFilter = makeDepthFilter();
        if (this._pmzFilter) {
            const t = this._baseSprite || this;
            t.filters = (t.filters || []).concat([this._pmzFilter]);
            t.filterArea = new PIXI.Rectangle(0, 0, Graphics.width, Graphics.height);
        }
        this._pmzShade = null;
        this._pmzBuildShading();
    };

    Spriteset_Map.prototype._pmzClearShading = function() {
        const s = this._pmzShade;
        if (!s) return;
        [s.ao, s.sh].forEach(spr => {
            if (spr.parent) spr.parent.removeChild(spr);
            spr.destroy({ texture: true, baseTexture: true });
        });
        this._pmzShade = null;
    };

    Spriteset_Map.prototype._pmzBuildShading = function() {
        this._pmzClearShading();
        if (!HGSS.isOn() || !this._tilemap || !$dataMap) return;
        if ($gameMap.isLoopHorizontal() || $gameMap.isLoopVertical()) return;
        try {
            const T = buildHeights();
            if (!T) return;
            const w = $dataMap.width, h = $dataMap.height;
            let S = 8;
            while (w * S * h * S > 1500000 && S > 2) S >>= 1;
            const R = clamp(num('aoRadius', 1), 0.3, 3);
            const len = clamp(num('shadowLength', 1.2), 0, 4);
            const res = bake(T, w, h, S, R, num('shadowAngle', 70), len);
            const rgb = rgb01(HGSS.get('shadingColor'), 0x1a1033);
            const tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
            const make = (field, z) => {
                const tex = PIXI.Texture.from(fieldToCanvas(field, res.W, res.H, rgb));
                tex.baseTexture.scaleMode = PIXI.SCALE_MODES.LINEAR;
                const spr = new PIXI.Sprite(tex);
                spr.scale.set(tw / S, th / S);
                spr.z = z;           // entre el suelo (0) y los personajes (1+)
                spr.spriteId = 0;
                this._tilemap.addChild(spr);
                return spr;
            };
            this._pmzShade = { sh: make(res.sh, 0.4), ao: make(res.ao, 0.5) };
        } catch (e) {
            console.warn('[PMZ_HGSS] error al hornear AO/sombras', e);
            this._pmzClearShading();
        }
    };

    const _SSM_update = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function() {
        _SSM_update.call(this);
        if (HGSS._refresh) {
            HGSS._refresh = false;
            this._pmzBuildShading();
        }
        const fx = HGSS._fx, m = fx.mix;

        const f = this._pmzFilter;
        if (f) {
            const u = f.uniforms;
            u.uFocus = clamp(num('focusY', 0.62), 0.2, 0.95);
            u.uBlur  = clamp(num('blur'), 0, 4) * m;
            u.uFog   = clamp(num('fog'), 0, 1) * m;
            u.uSat   = clamp(num('saturation'), 0, 1) * m;
            u.uVig   = clamp(num('vignette'), 0, 1) * m;
            u.uFogColor = rgb01(HGSS.get('fogColor'), 0xc8d8f0);
            f.enabled = (u.uBlur + u.uFog + u.uSat + u.uVig) > 0.001;
        }

        const s = this._pmzShade;
        if (s) {
            const x = -Math.floor($gameMap.displayX() * $gameMap.tileWidth());
            const y = -Math.floor($gameMap.displayY() * $gameMap.tileHeight());
            s.ao.position.set(x, y);
            s.sh.position.set(x, y);
            s.ao.alpha = clamp(num('ao'), 0, 1) * m;
            s.sh.alpha = clamp(num('shadow'), 0, 1) * m;
            s.ao.visible = s.ao.alpha > 0.002;
            s.sh.visible = s.sh.alpha > 0.002;
        }
    };

    // ------------------------------------------------------------------------
    // Paralaje de altura: la capa superior del tilemap (tiles ☆) se escala
    // desde el centro de la pantalla. Si la API interna cambia, se omite.
    // ------------------------------------------------------------------------
    if (typeof Tilemap.prototype._updateLayerPositions === 'function') {
        const _TM_ulp = Tilemap.prototype._updateLayerPositions;
        Tilemap.prototype._updateLayerPositions = function(startX, startY) {
            _TM_ulp.call(this, startX, startY);
            const up = this._upperLayer;
            if (!up || !up.scale) return;
            const k = HGSS._fx.parallax;
            if (k < 0.0005) {
                if (up.scale.x !== 1) up.scale.set(1, 1);
                return;
            }
            const s = 1 + k;
            const cx = Graphics.width / 2;
            const cy = Graphics.height * clamp(num('focusY', 0.62), 0.2, 0.95);
            up.scale.set(s, s);
            up.x = Math.round(s * up.x + cx * (1 - s));
            up.y = Math.round(s * up.y + cy * (1 - s));
        };
    }

    // ========================================================================
    // 7. Cámara suave
    //    Sustituye Game_Player.updateScroll en lugar de anular scrollXxx:
    //    así el scroll por eventos, el parallax y los mapas con bucle
    //    siguen funcionando.
    // ========================================================================
    const _GP_updateScroll = Game_Player.prototype.updateScroll;
    Game_Player.prototype.updateScroll = function(lastScrolledX, lastScrolledY) {
        const smooth = HGSS.isOn() && HGSS.get('smoothCamera');
        if (!smooth) return _GP_updateScroll.call(this, lastScrolledX, lastScrolledY);
        if ($gameMap.isScrolling()) return;

        const speed = clamp(num('smoothSpeed', 0.08), 0.01, 1);
        const maxLag = Math.max(0.5, num('maxLag', 3));

        const tx = this._realX - this.centerX();
        const ty = this._realY - this.centerY();
        let dx = $gameMap.deltaX(tx, $gameMap.displayX());   // respeta bucle
        let dy = $gameMap.deltaY(ty, $gameMap.displayY());

        if (Math.abs(dx) < 0.002) dx = 0;                     // snap final
        if (Math.abs(dy) < 0.002) dy = 0;
        dx = clamp(dx, -maxLag, maxLag);                      // nunca perder al jugador
        dy = clamp(dy, -maxLag, maxLag);

        // setDisplayPos aplica límites de mapa, mapas pequeños, bucle y parallax
        $gameMap.setDisplayPos(tx - dx * (1 - speed), ty - dy * (1 - speed));
    };

    // ========================================================================
    // 8. Comandos de plugin
    // ========================================================================
    const setIfGiven = (key, raw, a, b) => {
        if (raw === undefined || raw === '') return;
        setOverride(key, clamp(toNum(raw, 0), a, b));
    };

    PluginManager.registerCommand(PLUGIN, 'setEnabled', args => {
        setOverride('enabled', args.value === 'true');
        HGSS.requestRefresh();
    });
    PluginManager.registerCommand(PLUGIN, 'setPerspective', args => {
        setOverride('perspectiveDeg', clamp(toNum(args.deg, 2.5), 0, 15));
    });
    PluginManager.registerCommand(PLUGIN, 'setUpright', args => {
        setOverride('keepUpright', args.enabled === 'true');
    });
    PluginManager.registerCommand(PLUGIN, 'setDepthFx', args => {
        setIfGiven('fog', args.fog, 0, 1);
        setIfGiven('blur', args.blur, 0, 4);
        setIfGiven('saturation', args.saturation, 0, 1);
        setIfGiven('vignette', args.vignette, 0, 1);
    });
    PluginManager.registerCommand(PLUGIN, 'setShading', args => {
        setIfGiven('ao', args.ao, 0, 1);
        setIfGiven('shadow', args.shadow, 0, 1);
        setIfGiven('parallax', args.parallax, 0, 0.1);
    });
    PluginManager.registerCommand(PLUGIN, 'refreshShading', () => {
        HGSS.requestRefresh();
    });
    PluginManager.registerCommand(PLUGIN, 'setCamera', args => {
        setOverride('smoothCamera', args.enabled === 'true');
        setOverride('smoothSpeed', clamp(toNum(args.speed, 0.08), 0.02, 0.2));
    });
    PluginManager.registerCommand(PLUGIN, 'reset', () => {
        $gameSystem._pmzHgss = {};
        HGSS.requestRefresh();
    });

    console.log('[PMZ_HGSS] v2.0 — inclinación ' + HGSS.perspectiveDeg + '°, erguidos: ' +
        HGSS.keepUpright + ', niebla ' + HGSS.fog + ', blur ' + HGSS.blur +
        ', AO ' + HGSS.ao + ', sombra ' + HGSS.shadow + ', cámara suave: ' + HGSS.smoothCamera);
})();
