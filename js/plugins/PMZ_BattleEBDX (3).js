//=============================================================================
// PMZ_BattleEBDX.js
// Combate horizontal estilo EBDX (traduccion del script de Maryn para Essentials)
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.1.0 Apariencia de batalla estilo EBDX: cajas de datos, menu de comandos y menu de ataques.
 * @author PMZ Team (original Ruby: Maryn)
 * @orderAfter PMZ_Battle
 * @orderAfter PMZ_BattleUI
 *
 * @param enabled
 * @text Activar apariencia
 * @desc Si esta en No, la batalla se ve como antes.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param folder
 * @text Carpeta de graficos de batalla (BATTLE_ROUTE)
 * @desc Donde estan battleFoeBoxS, battlePlayerBoxS, battleCommandButtons, battleFightButtons, etc.
 * @default img/pictures/Battel_UI2/
 *
 * @param typesFile
 * @text Archivo de iconos de tipo (sin .png)
 * @desc Equivale a Graphics/Pictures/battle/types_ico
 * @default img/pictures/Battle/types_ico
 *
 * @param picturesFolder
 * @text Carpeta de imagenes sueltas
 * @desc Donde estan shiny.png y teraTypes.png (Graphics/Pictures/).
 * @default img/pictures/
 *
 * @param uiScale
 * @text Escala del arte
 * @desc 0 = automatica (ancho de pantalla / 512, como Essentials). 1 = tamano original sin escalar.
 * @type number
 * @decimals 2
 * @min 0
 * @default 0
 *
 * @param hideMessage
 * @text Ocultar mensaje al elegir
 * @desc Oculta la ventana de mensaje mientras estan los menus de comandos / ataques.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdText
 * @text Texto en los botones de comando
 * @desc CMD_BUTTON_TEXT: dibuja el nombre sobre cada boton. Ponlo en No si tus botones ya traen el texto.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param coloredType
 * @text Sombra del movimiento segun su tipo
 * @desc COLOREDTYPE: toma el color de sombra del propio boton del tipo.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param typeOrder
 * @text Orden de los tipos en las hojas
 * @desc Orden de las filas de types_ico y battleFightButtons, separado por comas (vacio = orden de Essentials con ???).
 * @default
 *
 * @param nameFont
 * @text Fuente del nombre (px de diseno)
 * @type number
 * @default 22
 *
 * @param smallFont
 * @text Fuente pequena (px de diseno)
 * @type number
 * @default 18
 *
 * @param hpGaugeX
 * @text HPGAUGE_X
 * @type number
 * @min -500
 * @default 100
 *
 * @param hpGaugeY
 * @text HPGAUGE_Y
 * @type number
 * @min -500
 * @default 40
 *
 * @param hpGaugeSize
 * @text HPGAUGESIZE
 * @type number
 * @default 100
 *
 * @param expGaugeX
 * @text EXPGAUGE_X
 * @type number
 * @min -500
 * @default -4
 *
 * @param expGaugeY
 * @text EXPGAUGE_Y
 * @type number
 * @min -500
 * @default 58
 *
 * @param expGaugeSize
 * @text EXPGAUGESIZE
 * @type number
 * @default 200
 *
 * @param cmdOffsetX
 * @text [Comandos] Mover menu en X
 * @desc Mueve TODO el menu de comandos (botones + texto). Negativo = izquierda, positivo = derecha.
 * @type number
 * @min -1000
 * @default 0
 *
 * @param cmdOffsetY
 * @text [Comandos] Mover menu en Y
 * @desc Mueve TODO el menu de comandos (botones + texto). Negativo = arriba, positivo = abajo.
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdTextX
 * @text [Comandos] Mover texto en X
 * @desc Mueve SOLO el texto de los botones (Luchar, Equipo, Bolsa, Huir). Negativo = izquierda.
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdTextY
 * @text [Comandos] Mover texto en Y
 * @desc Mueve SOLO el texto de los botones. Negativo = arriba, positivo = abajo.
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdTextSize
 * @text [Comandos] Tamano del texto
 * @desc 0 = usar la fuente pequena. Cualquier otro valor = tamano propio (px de diseno).
 * @type number
 * @min 0
 * @default 0
 *
 * @param cmdIndividual
 * @text ---- Textos individuales de los botones ----
 * @desc Solo es un titulo (no hace nada). Debajo: cada boton de battleCommandButtons con su propio interruptor, texto y posicion.
 * @default
 *
 * @param cmdFightShow
 * @text [Luchar] Mostrar texto
 * @desc Activa o desactiva el texto de este boton. Si "Texto en los botones de comando" esta en No, no se muestra ninguno.
 * @parent cmdIndividual
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdFightLabel
 * @text [Luchar] Texto a mostrar
 * @desc Vacio = "Luchar". Escribe otro nombre si quieres cambiarlo (ej: Batalla, Mochila).
 * @parent cmdIndividual
 * @type string
 * @default
 *
 * @param cmdFightX
 * @text [Luchar] Mover texto en X
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdFightY
 * @text [Luchar] Mover texto en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdBagShow
 * @text [Bolsa / Mochila] Mostrar texto
 * @desc Activa o desactiva el texto de este boton. Si "Texto en los botones de comando" esta en No, no se muestra ninguno.
 * @parent cmdIndividual
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdBagLabel
 * @text [Bolsa / Mochila] Texto a mostrar
 * @desc Vacio = "Bolsa". Escribe otro nombre si quieres cambiarlo (ej: Batalla, Mochila).
 * @parent cmdIndividual
 * @type string
 * @default
 *
 * @param cmdBagX
 * @text [Bolsa / Mochila] Mover texto en X
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdBagY
 * @text [Bolsa / Mochila] Mover texto en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdMonShow
 * @text [Equipo / Pokemon] Mostrar texto
 * @desc Activa o desactiva el texto de este boton. Si "Texto en los botones de comando" esta en No, no se muestra ninguno.
 * @parent cmdIndividual
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdMonLabel
 * @text [Equipo / Pokemon] Texto a mostrar
 * @desc Vacio = "Equipo". Escribe otro nombre si quieres cambiarlo (ej: Batalla, Mochila).
 * @parent cmdIndividual
 * @type string
 * @default
 *
 * @param cmdMonX
 * @text [Equipo / Pokemon] Mover texto en X
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdMonY
 * @text [Equipo / Pokemon] Mover texto en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdRunShow
 * @text [Huir] Mostrar texto
 * @desc Activa o desactiva el texto de este boton. Si "Texto en los botones de comando" esta en No, no se muestra ninguno.
 * @parent cmdIndividual
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdRunLabel
 * @text [Huir] Texto a mostrar
 * @desc Vacio = "Huir". Escribe otro nombre si quieres cambiarlo (ej: Batalla, Mochila).
 * @parent cmdIndividual
 * @type string
 * @default
 *
 * @param cmdRunX
 * @text [Huir] Mover texto en X
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdRunY
 * @text [Huir] Mover texto en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdBallShow
 * @text [Ball (captura)] Mostrar texto
 * @desc Activa o desactiva el texto de este boton. Si "Texto en los botones de comando" esta en No, no se muestra ninguno.
 * @parent cmdIndividual
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param cmdBallLabel
 * @text [Ball (captura)] Texto a mostrar
 * @desc Vacio = "Ball". Escribe otro nombre si quieres cambiarlo (ej: Batalla, Mochila).
 * @parent cmdIndividual
 * @type string
 * @default
 *
 * @param cmdBallX
 * @text [Ball (captura)] Mover texto en X
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param cmdBallY
 * @text [Ball (captura)] Mover texto en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @parent cmdIndividual
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightOffsetX
 * @text [Ataques] Mover menu en X
 * @desc Mueve TODO el menu de ataques (botones, texto, icono y PP).
 * @type number
 * @min -1000
 * @default 0
 *
 * @param fightOffsetY
 * @text [Ataques] Mover menu en Y
 * @desc Mueve TODO el menu de ataques (botones, texto, icono y PP).
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightText
 * @text [Ataques] Mostrar nombre del ataque
 * @desc Dibuja el nombre sobre cada boton de ataque. Ponlo en No si tus botones ya traen el texto.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param fightTextX
 * @text [Ataques] Mover nombre en X
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightTextY
 * @text [Ataques] Mover nombre en Y
 * @desc Negativo = arriba, positivo = abajo.
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightTextSize
 * @text [Ataques] Tamano del nombre
 * @desc 0 = usar la fuente pequena.
 * @type number
 * @min 0
 * @default 0
 *
 * @param fightTypeIcon
 * @text [Ataques] Mostrar icono de tipo
 * @desc Icono ancho de tipo que aparece bajo el ataque seleccionado.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param fightTypeX
 * @text [Ataques] Mover icono de tipo en X
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightTypeY
 * @text [Ataques] Mover icono de tipo en Y
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightPP
 * @text [Ataques] Mostrar PP
 * @desc Texto "PP: 10/15" que aparece bajo el ataque seleccionado.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param fightPPX
 * @text [Ataques] Mover PP en X
 * @type number
 * @min -500
 * @default 0
 *
 * @param fightPPY
 * @text [Ataques] Mover PP en Y
 * @type number
 * @min -500
 * @default 0
 *
 * @param mechText
 * @text [Ataques] Texto del boton de mecanica
 * @desc Solo cuando no hay imagen de la mecanica (mega, tera, z...): dibuja el nombre en el boton sencillo.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param mechOffsetX
 * @text [Ataques] Mover boton de mecanica en X
 * @type number
 * @min -500
 * @default 0
 *
 * @param mechOffsetY
 * @text [Ataques] Mover boton de mecanica en Y
 * @type number
 * @min -500
 * @default 0
 *
 * @help PMZ_BattleEBDX.js
 * ============================================================================
 * Traduccion a MZ del script "Combate horizontal estilo EBDX" (Maryn).
 * Es SOLO apariencia: no toca la logica de PMZ_Battle / PMZ_BattleCore.
 *
 * QUE REEMPLAZA (en Scene_PMZ_Battle)
 *   - Cajas de datos de los Pokemon (nombre, genero, nivel, vida, estado,
 *     iconos de tipo, shiny, barra de EXP).
 *   - Menu de comandos horizontal (Luchar / Bolsa / Pokemon / Huir, con
 *     Ball cuando se puede capturar).
 *   - Menu de ataques con botones por tipo, icono de tipo y PP con color.
 *
 * ORDEN DE PLUGINS
 *   Debajo de PMZ_Battle (y de PMZ_BattleUI si lo usas). Esta apariencia
 *   tiene prioridad sobre PMZ_BattleUI mientras "Activar apariencia" = Si.
 *
 * GRAFICOS (los mismos del Ruby, con img en vez de Graphics)
 *   <carpeta>/battleFoeBoxS, battleFoeBoxD, battlePlayerBoxS, battlePlayerBoxD
 *   <carpeta>/battleCommandButtons   (2 columnas: normal | seleccionado)
 *   <carpeta>/battleFightButtons     (2 columnas, una fila por tipo)
 *   <carpeta>/battleStatuses         (opcional, 44x16 por estado)
 *   <carpeta>/battleMegaEvoBox, battleBoxOwned   (opcionales)
 *   <carpeta>/battleMegaEvo, battleUltraBurst, battleTerastal, battleZMove,
 *             battleDynamax          (opcionales, boton de mecanica)
 *   img/pictures/shiny, img/pictures/teraTypes   (opcionales)
 *   img/pictures/Battle/types_ico
 *   Si falta una imagen opcional, simplemente no se dibuja (no da error).
 *   Funciona con .png y .PNG (importa en Linux).
 *
 * MENU DE ATAQUES
 *   Izquierda / Derecha: cambia de ataque.  OK: usar.  Cancelar: volver.
 *   Arriba: pasa al boton de mecanica (mega, tera, z...) si el Pokemon
 *   tiene alguna disponible; Abajo: vuelve a los ataques.
 *
 * ACTIVAR / DESACTIVAR Y MOVER TEXTOS (v1.1.0)
 *   Menu de comandos (battleCommandButtons)
 *     - "Texto en los botones de comando": interruptor general de todos los textos.
 *     - Textos individuales: Luchar, Bolsa, Equipo, Huir y Ball tienen cada uno
 *       su interruptor, su texto (se puede renombrar) y su posicion X / Y.
 *     - Los desplazamientos individuales se SUMAN al desplazamiento general.
 *     - Mover texto en X / Y: desplaza SOLO el texto (arriba/abajo/izq/der).
 *     - Mover menu en X / Y: desplaza el menu entero (botones + texto).
 *     - Tamano del texto.
 *   Menu de ataques (las divisiones/botones de ataque)
 *     - Mostrar nombre del ataque + mover X/Y + tamano.
 *     - Mostrar icono de tipo + mover X/Y.
 *     - Mostrar PP + mover X/Y.
 *     - Boton de mecanica: texto activable y movible.
 *     - Mover menu en X / Y: desplaza el menu entero.
 *   Valores negativos = arriba / izquierda. Todo en pixeles de 512x384.
 *   Con todo en 0 y los interruptores en Si, se ve igual que antes.
 *
 * AJUSTES
 *   Las constantes del Ruby (HPGAUGE_X, HPGAUGESIZE, EXPGAUGE_X...) son
 *   parametros. Todo se mide en pixeles de 512x384 y se escala solo.
 * ============================================================================
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------
    // Nombre del plugin y parametros
    // ------------------------------------------------------------------
    var PLUGIN_NAME = 'PMZ_BattleEBDX';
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
    function folder() {
        var f = str('folder', 'img/pictures/Battel_UI2/');
        return f.charAt(f.length - 1) === '/' ? f : f + '/';
    }
    function picsFolder() {
        var f = str('picturesFolder', 'img/pictures/');
        return f.charAt(f.length - 1) === '/' ? f : f + '/';
    }

    // ------------------------------------------------------------------
    // Constantes (equivalentes a PokeBattle_SceneConstants)
    // ------------------------------------------------------------------
    var C = {
        MESSAGEBASE: '#ffffff', MESSAGESHADOW: '#202020',
        MENUBASE: '#ffffff', MENUSHADOW: '#202020', MENUSHADOWACTIVE: '#202020',
        BOXTEXTBASE: '#ffffff', BOXTEXTSHADOW: '#202020',
        // PP: [base, sombra] por fraccion (blanco, blanco, amarillo, naranja, rojo)
        PP: [['#ffffff', '#202020'], ['#ffffff', '#202020'], ['#f8c000', '#906800'],
             ['#f88820', '#904818'], ['#f84848', '#883030']],
        // HP: [oscuro, claro] por zona (verde, amarillo, rojo)
        HP: [['#009000', '#18c020'], ['#b08800', '#f8b800'], ['#901010', '#f84848']],
        EXPSHADOW: '#4890d8', EXPBASE: '#40c8f8',
        MALE: '#3060d8', FEMALE: '#f85828'
    };

    var TYPE_ORDER_DEFAULT = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug',
        'ghost', 'steel', 'qmarks', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice',
        'dragon', 'dark', 'fairy'];
    function typeOrder() {
        var s = str('typeOrder', '');
        if (!s) return TYPE_ORDER_DEFAULT;
        return s.split(',').map(function (t) { return t.trim().toLowerCase(); });
    }
    function typeIndex(t) {
        var order = typeOrder();
        var i = order.indexOf(String(t || 'normal').toLowerCase());
        if (i >= 0) return i;
        var q = order.indexOf('qmarks');
        return q >= 0 ? q : 0;
    }
    // Fila de battleStatuses por estado (orden de Essentials: dormido, veneno, quemado, paralisis, helado)
    var STATUS_ROW = { sleep: 0, poison: 1, toxic: 1, burn: 2, paralyze: 3, paralysis: 3, freeze: 4, frozen: 4 };
    var STATUS_TEXT = { sleep: 'SLP', poison: 'PSN', toxic: 'PSN', burn: 'BRN', paralyze: 'PAR', paralysis: 'PAR', freeze: 'FRZ', frozen: 'FRZ' };

    // ------------------------------------------------------------------
    // Imagenes: .png o .PNG, sin dar error si faltan
    // ------------------------------------------------------------------
    var pics = {};
    function pic(path) {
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
    function picOk(e) { return picState(e) === true; }

    // ------------------------------------------------------------------
    // Utilidades de dibujo (coordenadas de diseno 512x384 -> pantalla)
    // ------------------------------------------------------------------
    function S() {
        var u = num('uiScale', 0);
        if (u > 0) return u;
        return Math.min(Graphics.boxWidth / 512, Graphics.boxHeight / 384);
    }
    function crisp(bmp) {
        try {
            if (bmp._ensureCanvas) bmp._ensureCanvas();
            bmp.context.imageSmoothingEnabled = false;
        } catch (e) { /* sin suavizado no pasa nada */ }
        return bmp;
    }
    function newBmp(w, h) {
        return crisp(new Bitmap(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))));
    }
    function fontFace() {
        return (typeof $gameSystem !== 'undefined' && $gameSystem && $gameSystem.mainFontFace)
            ? $gameSystem.mainFontFace() : 'sans-serif';
    }
    function rgbaToHex(c) { return c; }

    /** Dibuja parte de una imagen escalada. Devuelve true si estaba lista. */
    function blit(dst, e, sx, sy, sw, sh, dx, dy, k) {
        if (!picOk(e)) return false;
        var b = e.bitmap;
        if (sw < 0) sw = b.width - sx;
        if (sh < 0) sh = b.height - sy;
        if (sw <= 0 || sh <= 0 || sx + sw > b.width || sy + sh > b.height) return false;
        dst.blt(b, sx, sy, sw, sh, Math.round(dx * k), Math.round(dy * k),
            Math.round(sw * k), Math.round(sh * k));
        return true;
    }

    /** Texto con contorno. align: 'left' | 'right' | 'center'. x,y en diseno. */
    function text(dst, s, x, y, align, base, shadow, size, k, outline) {
        var fs = size * k, lh = Math.round(fs * 1.4), w = Math.round(260 * k);
        var px = x * k, py = y * k - (lh - fs) / 2;
        if (align === 'right') px -= w;
        else if (align === 'center') px -= w / 2;
        dst.fontFace = fontFace();
        dst.fontSize = Math.round(fs);
        if (outline === undefined) outline = 3;
        if (outline > 0) {
            dst.outlineColor = shadow;
            dst.outlineWidth = Math.max(2, Math.round(outline * k));
        } else {
            dst.outlineColor = 'rgba(0,0,0,0)';
            dst.outlineWidth = 0;
            dst.textColor = shadow;
            dst.drawText(s, Math.round(px + k), Math.round(py + k), w, lh, align);
        }
        dst.textColor = base;
        dst.drawText(s, Math.round(px), Math.round(py), w, lh, align);
    }
    function measure(dst, s, size, k) {
        dst.fontFace = fontFace();
        dst.fontSize = Math.round(size * k);
        return dst.measureTextWidth(s) / k;
    }
    /** Equivale a drawFormattedTextEx2: centrado, con salto de linea por palabras. */
    function formattedText(dst, s, x, y, width, height, base, shadow, size, k, outline) {
        var words = String(s).split(/\s+/).filter(function (w) { return w.length; });
        var lines = [''], total = 0, count = 0;
        dst.fontFace = fontFace();
        dst.fontSize = Math.round(size * k);
        words.forEach(function (word) {
            word += ' ';
            var ww = dst.measureTextWidth(word) / k;
            if (total + ww > width) { count++; lines.push(''); total = ww; }
            else total += ww;
            lines[count] += word;
        });
        var multi = lines.length > 1;
        lines.forEach(function (line, i) {
            var cy = multi ? y + 22 * i : y + height / 2 - 22;
            text(dst, line.trim(), x + width / 2, cy, 'center', base, shadow, size, k, outline);
        });
    }

    // ------------------------------------------------------------------
    // Datos del Pokemon (lectura defensiva)
    // ------------------------------------------------------------------
    function pName(p) { return String(p.name || p.nickname || p.species || '???'); }
    function pTypes(p) {
        if (Array.isArray(p.types) && p.types.length) return p.types;
        try {
            var d = PMZ.Data.species(p.species);
            if (d && Array.isArray(d.types) && d.types.length) return d.types;
        } catch (e) { /* sigue */ }
        return ['normal'];
    }
    function pGender(p) {
        var g = p.gender;
        if (typeof g === 'string') {
            g = g.toLowerCase();
            if (g === 'male' || g === 'm' || g === '\u2642') return 0;
            if (g === 'female' || g === 'f' || g === '\u2640') return 1;
        }
        return -1;
    }
    function pShiny(p) { return !!(p.shiny || p.isShiny); }
    function pOwned(p) {
        if (p.owned === true) return true;
        try {
            var names = ['isCaught', 'isOwned', 'hasCaught', 'caught'];
            for (var i = 0; i < names.length; i++) {
                if (PMZ.Pokedex && typeof PMZ.Pokedex[names[i]] === 'function') {
                    return !!PMZ.Pokedex[names[i]](p.species);
                }
            }
        } catch (e) { /* sin dato */ }
        return false;
    }
    function pBadge(p) {
        if (p.isMega || p.mega || p._mega) return 'mega';
        if (p.isUltra || p.ultra) return 'ultra';
        if (p.isPrimal || p.primal) return 'primal';
        if (p.isTera || p.tera) return 'tera';
        return null;
    }
    function isDouble() {
        try { return !!PMZ.Battle._doubleBattle; } catch (e) { return false; }
    }
    function hideLevel() {
        try { return !!PMZ.Config.isStatEvolution(); } catch (e) { return false; }
    }
    function hpOf(p) {
        var cur = (typeof p.currentHp === 'number' && !isNaN(p.currentHp)) ? p.currentHp : 0;
        var max = (typeof p.maxHp === 'number' && !isNaN(p.maxHp) && p.maxHp > 0) ? p.maxHp : 1;
        return { cur: cur, max: max };
    }

    // Gestion de imagenes pendientes: cuando una carga, se vuelve a dibujar.
    function Waiter() { this.list = []; }
    Waiter.prototype.reset = function () { this.list = []; };
    Waiter.prototype.need = function (e) {
        if (picState(e) === false && this.list.indexOf(e) < 0) this.list.push(e);
    };
    Waiter.prototype.changed = function () {
        for (var i = 0; i < this.list.length; i++) {
            if (picState(this.list[i]) !== false) return true;
        }
        return false;
    };

    // ==================================================================
    // Caja de datos (PokemonDataBox)
    // ==================================================================
    function Sprite_EBDX_DataBox() { this.initialize.apply(this, arguments); }
    Sprite_EBDX_DataBox.prototype = Object.create(Sprite.prototype);
    Sprite_EBDX_DataBox.prototype.constructor = Sprite_EBDX_DataBox;

    Sprite_EBDX_DataBox.prototype.initialize = function (isPlayer, slot) {
        Sprite.prototype.initialize.call(this);
        this._player = !!isPlayer;
        this._slot = slot || 0;
        this._pkmn = null;
        this._hpShown = null;
        this._hpTarget = null;
        this._anim = false;
        this._double = false;
        this._waiter = new Waiter();
        this._failed = false;
    };

    Sprite_EBDX_DataBox.prototype.show = function () { this.visible = true; };
    Sprite_EBDX_DataBox.prototype.hide = function () { this.visible = false; };

    Sprite_EBDX_DataBox.prototype.boxEntry = function () {
        return pic(folder() + (this._player ? 'battlePlayerBox' : 'battleFoeBox') + (this._double ? 'D' : 'S'));
    };

    Sprite_EBDX_DataBox.prototype.setPokemon = function (p) {
        this._pkmn = p || null;
        this._hpShown = null;
        this._hpTarget = null;
        this._anim = false;
        this._double = isDouble();
        this.refresh();
    };

    Sprite_EBDX_DataBox.prototype.currentRatio = function () {
        var p = this._pkmn;
        if (!p) return 0;
        var h = hpOf(p);
        return h.cur / h.max;
    };

    Sprite_EBDX_DataBox.prototype.animateHp = function () {
        if (!this._pkmn) return;
        this._hpTarget = this.currentRatio();
        if (this._hpShown === null) this._hpShown = this._hpTarget;
        this._anim = true;
    };

    Sprite_EBDX_DataBox.prototype.refresh = function () {
        if (!this._pkmn) { this.redraw(); return; }
        var t = this.currentRatio();
        this._hpTarget = t;
        if (this._hpShown === null) { this._hpShown = t; this._anim = false; }
        else this._anim = true;
        this.redraw();
    };

    Sprite_EBDX_DataBox.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this._waiter.changed()) { this.redraw(); return; }
        if (!this._anim || !this._pkmn) return;
        var diff = this._hpTarget - this._hpShown;
        if (Math.abs(diff) < 0.008) { this._hpShown = this._hpTarget; this._anim = false; }
        else this._hpShown += diff * 0.22;
        this.redraw();
    };

    /** Posicion en pantalla (Essentials: jugador abajo-derecha, rival arriba-izquierda). */
    Sprite_EBDX_DataBox.prototype.place = function (k, bh) {
        var W = Graphics.boxWidth, H = Graphics.boxHeight;
        var gap = 2 * k;
        if (!this._double) {
            if (this._player) { this.x = W - 244 * k; this.y = H - 192 * k; }
            else { this.x = -16 * k; this.y = 36 * k; }
            return;
        }
        var h = bh * k;
        if (this._player) {
            this.x = W - 244 * k;
            var base = H - 96 * k - h;                 // justo encima del menu de comandos
            this.y = this._slot === 0 ? base - h - gap : base;
        } else {
            this.x = -16 * k;
            this.y = (this._slot === 0 ? 6 * k : 6 * k + h + gap);
        }
    };

    Sprite_EBDX_DataBox.prototype.redraw = function () {
        try { this.redrawBox(); }
        catch (e) {
            if (!this._failed) { this._failed = true; console.error(LOG + 'caja de datos:', e); }
        }
    };

    Sprite_EBDX_DataBox.prototype.redrawBox = function () {
        var p = this._pkmn, k = S();
        this._waiter.reset();
        var box = this.boxEntry();
        this._waiter.need(box);
        if (!p) { if (this.bitmap) this.bitmap.clear(); return; }
        if (!picOk(box)) return;                         // se redibuja al cargar

        var bw = box.bitmap.width, bh = box.bitmap.height;
        var W = Math.round(bw * k), H = Math.round(bh * k);
        if (!this.bitmap || this.bitmap.width !== W || this.bitmap.height !== H) {
            this.bitmap = newBmp(W, H);
        }
        this.place(k, bh);
        var bmp = this.bitmap;
        bmp.clear();
        blit(bmp, box, 0, 0, -1, -1, 0, 0, k);

        var player = this._player;
        var sbX = player ? 34 : 16;                      // @spritebaseX
        var base = C.BOXTEXTBASE, shadow = C.BOXTEXTSHADOW;
        var nameSize = num('nameFont', 22), small = num('smallFont', 18);
        var w = this._waiter;
        var name = pName(p);

        // --- Imagenes: shiny, mega/ultra/tera, "capturado" ---
        var badge = pBadge(p);
        if (pShiny(p)) {
            var shiny = pic(picsFolder() + 'shiny'); w.need(shiny);
            blit(bmp, shiny, 0, 0, -1, -1, sbX + (player ? -6 : 206), 36, k);
        }
        if (badge === 'mega') {
            var mb = pic(folder() + 'battleMegaEvoBox'); w.need(mb);
            blit(bmp, mb, 0, 0, -1, -1, sbX + 8, 34, k);
        } else if (badge === 'ultra') {
            var ub = pic(folder() + 'battleUltraBurstBox'); w.need(ub);
            blit(bmp, ub, 0, 0, -1, -1, sbX + 140, 4, k);
        } else if (badge === 'primal') {
            var pb = pic(folder() + 'battlePrimal' + name + 'Box'); w.need(pb);
            blit(bmp, pb, 0, 0, -1, -1, sbX + 140, 4, k);
        } else if (badge === 'tera') {
            var tb = pic(picsFolder() + 'teraTypes'); w.need(tb);
            blit(bmp, tb, 0, typeIndex(pTypes(p)[0]) * 32, 32, 32, sbX + 140, 4, k);
        }
        if (!player && pOwned(p)) {
            var ow = pic(folder() + 'battleBoxOwned'); w.need(ow);
            blit(bmp, ow, 0, 0, -1, -1, sbX + 8, 36, k);
        }

        // --- Nombre y genero ---
        text(bmp, name, sbX + 8, 6, 'left', base, shadow, nameSize, k);
        var g = pGender(p);
        if (g >= 0) {
            var gx = sbX + 14 + measure(bmp, name, nameSize, k);
            text(bmp, g === 0 ? '\u2642' : '\u2640', gx, 6, 'left',
                g === 0 ? C.MALE : C.FEMALE, shadow, nameSize, k);
        }

        // --- Nivel y HP numerico ---
        text(bmp, 'Nv. ' + (hideLevel() ? '???' : p.level), sbX + 202, 8, 'right', base, shadow, small, k);
        var hp = hpOf(p);
        var shownHp = this._hpShown === null ? hp.cur : Math.round(this._hpShown * hp.max);
        if (player) {
            text(bmp, shownHp + '/' + hp.max, sbX + 188, 48, 'right', base, shadow, small, k);
        }

        // --- Estado o tipos ---
        var st = p.status ? String(p.status).toLowerCase() : '';
        if (st && STATUS_ROW[st] !== undefined && !(PMZ.Pokemon && PMZ.Pokemon.isFainted && PMZ.Pokemon.isFainted(p))) {
            var se = pic(folder() + 'battleStatuses'); w.need(se);
            if (!blit(bmp, se, 0, STATUS_ROW[st] * 16, 44, 16, sbX + 24, 36, k)) {
                if (picState(se) === 'fail') {
                    text(bmp, STATUS_TEXT[st] || st.toUpperCase(), sbX + 46, 36, 'center', '#f8a030', shadow, small, k);
                }
            }
        } else {
            var ti = pic(str('typesFile', 'img/pictures/Battle/types_ico')); w.need(ti);
            var types = pTypes(p);
            var t1 = typeIndex(types[0]), t2 = typeIndex(types.length > 1 ? types[1] : types[0]);
            var ty = player ? 40 : 36, tx = player ? 50 : 34;
            if (t1 === t2) {
                blit(bmp, ti, 0, t1 * 28, 24, 28, tx, ty, k);
            } else {
                blit(bmp, ti, 0, t1 * 28, 24, 28, tx - 14, ty, k);
                blit(bmp, ti, 0, t2 * 28, 24, 28, tx + 14, ty, k);
            }
        }

        // --- Barra de HP (2 px oscuros + 4 px claros) ---
        var size = num('hpGaugeSize', 100);
        var ratio = Math.max(0, Math.min(1, this._hpShown === null ? hp.cur / hp.max : this._hpShown));
        var gauge = Math.round(ratio * size);
        if (gauge === 0 && hp.cur > 0) gauge = 2;
        var zone = ratio <= 0.25 ? 2 : (ratio <= 0.5 ? 1 : 0);
        var hx = (sbX + num('hpGaugeX', 100)) * k, hy = num('hpGaugeY', 40) * k;
        if (gauge > 0) {
            bmp.fillRect(Math.round(hx), Math.round(hy), Math.round(gauge * k), Math.max(1, Math.round(2 * k)), C.HP[zone][0]);
            bmp.fillRect(Math.round(hx), Math.round(hy + 2 * k), Math.round(gauge * k), Math.max(1, Math.round(4 * k)), C.HP[zone][1]);
        }

        // --- Barra de EXP (solo jugador) ---
        if (player) {
            var expToNext = p.expToNext || 100;
            var er = expToNext > 0 ? Math.min(1, (p.exp || 0) / expToNext) : 0;
            var ew = Math.round(Math.max(0, er) * num('expGaugeSize', 200));
            if (ew > 0) {
                var ex = (sbX + num('expGaugeX', -4)) * k, ey = num('expGaugeY', 58) * k;
                bmp.fillRect(Math.round(ex), Math.round(ey), Math.round(ew * k), Math.max(1, Math.round(2 * k)), C.EXPSHADOW);
                bmp.fillRect(Math.round(ex), Math.round(ey + 2 * k), Math.round(ew * k), Math.max(1, Math.round(4 * k)), C.EXPBASE);
            }
        }
    };

    // ==================================================================
    // Menu de comandos (CommandMenuButtons): 4 botones horizontales
    // ==================================================================
    var CMD_LABELS = ['Luchar', 'Equipo', 'Bolsa', 'Huir', 'Apoyo', 'Ball', 'Roca', 'Cebo', 'Ball'];
    // fila de battleCommandButtons -> prefijo de sus parametros individuales
    var CMD_KEYS = { 0: 'cmdFight', 1: 'cmdMon', 2: 'cmdBag', 3: 'cmdRun', 5: 'cmdBall' };

    function Sprite_EBDX_CommandMenu() { this.initialize.apply(this, arguments); }
    Sprite_EBDX_CommandMenu.prototype = Object.create(Sprite.prototype);
    Sprite_EBDX_CommandMenu.prototype.constructor = Sprite_EBDX_CommandMenu;

    Sprite_EBDX_CommandMenu.prototype.initialize = function (scene) {
        Sprite.prototype.initialize.call(this);
        this._scene = scene;
        this._index = 0;
        this._showCapture = false;
        this._handlers = {};
        this._active = false;
        this._waiter = new Waiter();
        this._failed = false;
        this.visible = false;
    };

    Sprite_EBDX_CommandMenu.prototype.setHandler = function (n, fn) { this._handlers[n] = fn; };
    Sprite_EBDX_CommandMenu.prototype.setShowCapture = function (v) {
        this._showCapture = !!v;
        if (this._index >= this.maxItems()) this._index = this.maxItems() - 1;
        this.redraw();
    };
    Sprite_EBDX_CommandMenu.prototype.maxItems = function () { return this._showCapture ? 5 : 4; };
    Sprite_EBDX_CommandMenu.prototype.index = function () { return this._index; };
    Sprite_EBDX_CommandMenu.prototype.select = function (i) {
        this._index = Math.max(0, Math.min(this.maxItems() - 1, i));
        this.redraw();
    };
    // cmdarray del Ruby: posicion -> fila de la hoja
    Sprite_EBDX_CommandMenu.prototype.cmdArray = function () {
        return this._showCapture ? [0, 2, 1, 5, 3] : [0, 2, 1, 3];
    };
    Sprite_EBDX_CommandMenu.prototype.activate = function () { this._active = true; this.redraw(); };
    Sprite_EBDX_CommandMenu.prototype.deactivate = function () { this._active = false; };
    Sprite_EBDX_CommandMenu.prototype.show = function () {
        this.visible = true;
        this.setMessageHidden(true);
        this.redraw();
    };
    Sprite_EBDX_CommandMenu.prototype.hide = function () {
        this.visible = false;
        this.setMessageHidden(false);
    };
    Sprite_EBDX_CommandMenu.prototype.setMessageHidden = function (hidden) {
        if (!bool('hideMessage', true)) return;
        var m = this._scene && this._scene._msgWindow;
        if (m) m.visible = !hidden;
    };

    /** Geometria de la hoja: 2 columnas (normal | seleccionado) x filas de comando. */
    Sprite_EBDX_CommandMenu.prototype.sheetGeo = function (e) {
        var b = e.bitmap;
        if (picOk(e)) {
            return { w: Math.floor(b.width / 2), h: Math.floor(b.height / 9) };
        }
        return { w: 123, h: 84 };
    };

    Sprite_EBDX_CommandMenu.prototype.box = function () {
        var k = S(), W = Graphics.boxWidth, H = Graphics.boxHeight;
        // + PAD abajo: margen extra para que el texto movido hacia abajo no se corte
        return { x: W - 512 * k + num('cmdOffsetX', 0) * k, y: H - 96 * k + num('cmdOffsetY', 0) * k,
                 w: 512 * k, h: (96 + 40) * k, k: k };
    };

    Sprite_EBDX_CommandMenu.prototype.slot = function (i, n, geo) {
        var step = Math.min(geo.w, 504 / n);
        return { x: 4 + i * step, y: 6, s: step / geo.w < 1 ? step / geo.w : 1 };
    };

    Sprite_EBDX_CommandMenu.prototype.redraw = function () {
        try { this.redrawMenu(); }
        catch (e) { if (!this._failed) { this._failed = true; console.error(LOG + 'menu de comandos:', e); } }
    };

    Sprite_EBDX_CommandMenu.prototype.redrawMenu = function () {
        var g = this.box(), k = g.k;
        this._waiter.reset();
        var sheet = pic(folder() + 'battleCommandButtons');
        this._waiter.need(sheet);
        if (!this.bitmap || this.bitmap.width !== Math.round(g.w) || this.bitmap.height !== Math.round(g.h)) {
            this.bitmap = newBmp(g.w, g.h);
        }
        this.x = g.x;
        this.y = g.y;
        var bmp = this.bitmap;
        bmp.clear();
        var arr = this.cmdArray(), n = arr.length, geo = this.sheetGeo(sheet);
        var showText = bool('cmdText', true);
        var small = num('cmdTextSize', 0) > 0 ? num('cmdTextSize', 0) : num('smallFont', 18);
        var tox = num('cmdTextX', 0), toy = num('cmdTextY', 0);
        var pass, i;
        for (pass = 0; pass < 2; pass++) {              // primero los inactivos, luego el activo
            for (i = 0; i < n; i++) {
                var active = (i === this._index);
                if ((pass === 0) === active) continue;
                var s = this.slot(i, n, geo);
                var kk = k * s.s;
                if (picOk(sheet)) {
                    bmp.blt(sheet.bitmap, active ? geo.w : 0, arr[i] * geo.h, geo.w, geo.h,
                        Math.round(s.x * k), Math.round(s.y * k),
                        Math.round(geo.w * kk), Math.round(geo.h * kk));
                }
                var key = CMD_KEYS[arr[i]];
                var showThis = showText && (!key || bool(key + 'Show', true));
                if (showThis) {
                    var label = (key && str(key + 'Label', '')) || CMD_LABELS[arr[i]] || '';
                    var bx = key ? num(key + 'X', 0) : 0, by = key ? num(key + 'Y', 0) : 0;
                    text(bmp, label.toUpperCase(),
                        s.x + (geo.w * s.s) / 2 + tox + bx, s.y + 30 * s.s + toy + by, 'center', C.MENUBASE,
                        active ? C.MENUSHADOWACTIVE : C.MENUSHADOW, small, k);
                }
            }
        }
    };

    Sprite_EBDX_CommandMenu.prototype.processOk = function () {
        if (!this._active) return;
        SoundManager.playOk();
        if (this._handlers.ok) this._handlers.ok();
    };
    Sprite_EBDX_CommandMenu.prototype.processCancel = function () {
        if (this._handlers.cancel) this._handlers.cancel();
    };

    Sprite_EBDX_CommandMenu.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this._waiter.changed()) this.redraw();
        if (!this._active) return;
        var n = this.maxItems();
        if (Input.isTriggered('left')) {
            SoundManager.playCursor();
            this._index = this._index > 0 ? this._index - 1 : n - 1;
            this.redraw();
        } else if (Input.isTriggered('right')) {
            SoundManager.playCursor();
            this._index = this._index < n - 1 ? this._index + 1 : 0;
            this.redraw();
        } else if (Input.isTriggered('ok')) {
            this.processOk();
            return;
        } else if (Input.isTriggered('cancel')) {
            this.processCancel();
            return;
        }
        if (TouchInput.isTriggered()) {
            var g = this.box(), sheet = pic(folder() + 'battleCommandButtons');
            var geo = this.sheetGeo(sheet);
            for (var i = 0; i < n; i++) {
                var s = this.slot(i, n, geo);
                var rx = g.x + s.x * g.k, ry = g.y + s.y * g.k;
                var rw = geo.w * s.s * g.k, rh = geo.h * s.s * g.k;
                if (TouchInput.x >= rx && TouchInput.x < rx + rw && TouchInput.y >= ry && TouchInput.y < ry + rh) {
                    this._index = i;
                    this.redraw();
                    this.processOk();
                    return;
                }
            }
        }
    };

    // ==================================================================
    // Menu de ataques (FightMenuButtons)
    // ==================================================================
    var UPPERGAP = 46;
    var MECH_SHEETS = [
        { re: /mega/i, file: 'battleMegaEvo' },
        { re: /ultra/i, file: 'battleUltraBurst' },
        { re: /tera/i, file: 'battleTerastal' },
        { re: /^z|zmove|z_move/i, file: 'battleZMove' },
        { re: /dyna|gigant/i, file: 'battleDynamax' }
    ];

    function Sprite_EBDX_FightMenu() { this.initialize.apply(this, arguments); }
    Sprite_EBDX_FightMenu.prototype = Object.create(Sprite.prototype);
    Sprite_EBDX_FightMenu.prototype.constructor = Sprite_EBDX_FightMenu;

    Sprite_EBDX_FightMenu.prototype.initialize = function (scene) {
        Sprite.prototype.initialize.call(this);
        this._scene = scene;
        this._moves = [];
        this._mechanics = [];
        this._index = 0;          // ataque seleccionado
        this._mechIndex = 0;      // mecanica seleccionada
        this._onMech = false;     // foco en el boton de mecanica
        this._handlers = {};
        this._active = false;
        this._waiter = new Waiter();
        this._failed = false;
        this.visible = false;
    };

    Sprite_EBDX_FightMenu.prototype.setHandler = function (n, fn) { this._handlers[n] = fn; };
    Sprite_EBDX_FightMenu.prototype.activate = function () { this._active = true; this.redraw(); };
    Sprite_EBDX_FightMenu.prototype.deactivate = function () { this._active = false; };
    Sprite_EBDX_FightMenu.prototype.show = function () {
        this.visible = true;
        this.setMessageHidden(true);
        this.redraw();
    };
    Sprite_EBDX_FightMenu.prototype.hide = function () {
        this.visible = false;
        this.setMessageHidden(false);
    };
    Sprite_EBDX_FightMenu.prototype.setMessageHidden = Sprite_EBDX_CommandMenu.prototype.setMessageHidden;

    Sprite_EBDX_FightMenu.prototype.setMoves = function (moves, pkmn) {
        this._moves = moves || [];
        this._pkmn = pkmn || null;
        this._mechanics = [];
        if (pkmn) {
            try {
                var list = PMZ.Battle.Mechanics.list();
                for (var i = 0; i < list.length; i++) {
                    if (PMZ.Battle.Mechanics.canActivate(pkmn, list[i].key)) this._mechanics.push(list[i]);
                }
            } catch (e) { this._mechanics = []; }
        }
        this._index = 0;
        this._mechIndex = 0;
        this._onMech = false;
        this.redraw();
    };

    // Compatibilidad con Window_PMZ_BattleFight (la escena usa estos metodos)
    Sprite_EBDX_FightMenu.prototype.maxItems = function () {
        return Math.max(4, this._moves.length + this._mechanics.length);
    };
    Sprite_EBDX_FightMenu.prototype.index = function () {
        return this._onMech ? this._moves.length + this._mechIndex : this._index;
    };
    Sprite_EBDX_FightMenu.prototype.select = function (i) {
        if (i >= this._moves.length && this._mechanics.length) {
            this._onMech = true;
            this._mechIndex = Math.min(this._mechanics.length - 1, i - this._moves.length);
        } else {
            this._onMech = false;
            this._index = Math.max(0, Math.min(Math.max(0, this.validCount() - 1), i));
        }
        this.redraw();
    };
    Sprite_EBDX_FightMenu.prototype.getMove = function () {
        if (this._onMech) return null;
        return this._moves[this._index] || null;
    };
    Sprite_EBDX_FightMenu.prototype.getSelectedMechanic = function () {
        return this._onMech ? (this._mechanics[this._mechIndex] || null) : null;
    };
    Sprite_EBDX_FightMenu.prototype.validCount = function () {
        var n = 0;
        for (var i = 0; i < this._moves.length; i++) if (this._moves[i]) n = i + 1;
        return Math.max(1, n);
    };

    Sprite_EBDX_FightMenu.prototype.box = function () {
        var k = S(), W = Graphics.boxWidth, H = Graphics.boxHeight;
        var h = 4 + UPPERGAP + 64 + 4 + 28 + 2;           // hasta debajo del icono de tipo
        var pad = 40;                                      // margen extra abajo para textos movidos
        return { x: W - 512 * k + num('fightOffsetX', 0) * k, y: H - h * k + num('fightOffsetY', 0) * k,
                 w: 512 * k, h: (h + pad) * k, k: k };
    };

    Sprite_EBDX_FightMenu.prototype.sheetGeo = function (e) {
        var b = e.bitmap;
        if (!picOk(e)) return { w: 125, h: 64 };
        var w = Math.floor(b.width / 2);
        var h = (b.height % 64 === 0) ? 64 : Math.floor(b.height / typeOrder().length);
        return { w: w, h: h };
    };

    Sprite_EBDX_FightMenu.prototype.redraw = function () {
        try { this.redrawMenu(); }
        catch (e) { if (!this._failed) { this._failed = true; console.error(LOG + 'menu de ataques:', e); } }
    };

    Sprite_EBDX_FightMenu.prototype.mechSheet = function (mech) {
        var key = String((mech && (mech.key || mech.name)) || '');
        for (var i = 0; i < MECH_SHEETS.length; i++) {
            if (MECH_SHEETS[i].re.test(key)) return pic(folder() + MECH_SHEETS[i].file);
        }
        return null;
    };

    Sprite_EBDX_FightMenu.prototype.redrawMenu = function () {
        var g = this.box(), k = g.k;
        this._waiter.reset();
        var sheet = pic(folder() + 'battleFightButtons');
        var types = pic(str('typesFile', 'img/pictures/Battle/types_ico'));
        this._waiter.need(sheet);
        this._waiter.need(types);
        if (!this.bitmap || this.bitmap.width !== Math.round(g.w) || this.bitmap.height !== Math.round(g.h)) {
            this.bitmap = newBmp(g.w, g.h);
        }
        this.x = g.x;
        this.y = g.y;
        var bmp = this.bitmap;
        bmp.clear();
        var geo = this.sheetGeo(sheet);
        var small = num('smallFont', 18);
        var nameSize = num('fightTextSize', 0) > 0 ? num('fightTextSize', 0) : small;
        var colored = bool('coloredType', true);
        var showName = bool('fightText', true), showIcon = bool('fightTypeIcon', true), showPP = bool('fightPP', true);
        var nx = num('fightTextX', 0), ny = num('fightTextY', 0);
        var ix = num('fightTypeX', 0), iy = num('fightTypeY', 0);
        var px = num('fightPPX', 0), py = num('fightPPY', 0);
        var sel = this._onMech ? -1 : this._index;
        var self = this;

        function shadowFor(typeRow) {
            if (colored && picOk(sheet)) {
                try { return sheet.bitmap.getPixel(9, typeRow * geo.h + 9); } catch (e) { /* normal */ }
            }
            return C.MENUSHADOW;
        }
        function drawMove(i, active) {
            var m = self._moves[i];
            if (!m) return;
            var row = typeIndex(m.type);
            var x = 2 + (geo.w + 2) * i, y = 4 + UPPERGAP;
            if (picOk(sheet)) {
                bmp.blt(sheet.bitmap, active ? geo.w : 0, row * geo.h, geo.w, geo.h,
                    Math.round(x * k), Math.round(y * k), Math.round(geo.w * k), Math.round(geo.h * k));
            }
            if (showName) {
                formattedText(bmp, m.name || '???', x + 6 + nx, y + 8 + ny, 124, 64, C.MENUBASE, shadowFor(row), nameSize, k);
            }
        }

        var i;
        for (i = 0; i < 4; i++) if (i !== sel) drawMove(i, false);
        if (sel >= 0 && this._moves[sel]) {
            drawMove(sel, true);
            var m = this._moves[sel], row = typeIndex(m.type);
            // Icono de tipo ancho y PP con color
            if (showIcon) blit(bmp, types, 0, row * 28, 64, 28, 183 + ix, 64 + UPPERGAP + 4 + iy, k);
            var total = m.maxPp || m.totalpp || 0;
            if (showPP && total > 0) {
                var frac = Math.ceil(4 * (m.pp || 0) / total);
                var c = C.PP[Math.max(0, Math.min(4, 4 - frac))];
                text(bmp, 'PP: ' + (m.pp || 0) + '/' + total, 292 + px, 62 + UPPERGAP + 4 + py, 'center', c[0], c[1], small, k, 0);
            }
        }

        // Boton de mecanica (mega / tera / z ...) arriba, en (200, 0) + ajuste
        if (this._mechanics.length) {
            var mx = 200 + num('mechOffsetX', 0), my = num('mechOffsetY', 0);
            var mech = this._mechanics[this._mechIndex];
            var ms = this.mechSheet(mech);
            if (ms) this._waiter.need(ms);
            var drawn = false;
            if (ms && picOk(ms)) {
                drawn = blit(bmp, ms, 0, (this._onMech ? 1 : 0) * 46, 96, 46, mx, my, k);
            }
            if (!drawn) {
                // Sin imagen: boton sencillo con el nombre
                bmp.fillRect(Math.round(mx * k), Math.round((my + 4) * k), Math.round(96 * k), Math.round(36 * k),
                    this._onMech ? '#f8d030' : '#605040');
                if (bool('mechText', true)) {
                    text(bmp, (mech && mech.name) || 'Mecanica', mx + 48, my + 10, 'center',
                        this._onMech ? '#202020' : '#ffffff', this._onMech ? '#f8f0b0' : '#202020', small, k, 0);
                }
            }
        }
    };

    Sprite_EBDX_FightMenu.prototype.processOk = function () {
        if (!this._active) return;
        SoundManager.playOk();
        if (this._handlers.ok) this._handlers.ok();
    };
    Sprite_EBDX_FightMenu.prototype.processCancel = function () {
        SoundManager.playCancel();
        if (this._handlers.cancel) this._handlers.cancel();
    };

    Sprite_EBDX_FightMenu.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this._waiter.changed()) this.redraw();
        if (!this._active) return;
        var n = this.validCount();
        if (Input.isTriggered('up') && !this._onMech && this._mechanics.length) {
            SoundManager.playCursor();
            this._onMech = true;
            this.redraw();
        } else if (Input.isTriggered('down') && this._onMech) {
            SoundManager.playCursor();
            this._onMech = false;
            this.redraw();
        } else if (Input.isTriggered('left') || Input.isTriggered('right')) {
            var d = Input.isTriggered('left') ? -1 : 1;
            SoundManager.playCursor();
            if (this._onMech) {
                var mn = this._mechanics.length;
                this._mechIndex = (this._mechIndex + d + mn) % mn;
            } else {
                this._index = (this._index + d + n) % n;
            }
            this.redraw();
        } else if (Input.isTriggered('ok')) {
            this.processOk();
            return;
        } else if (Input.isTriggered('cancel')) {
            this.processCancel();
            return;
        }
        if (TouchInput.isTriggered()) this.processTouch();
    };

    Sprite_EBDX_FightMenu.prototype.processTouch = function () {
        var g = this.box(), k = g.k, tx = TouchInput.x - g.x, ty = TouchInput.y - g.y;
        var geo = this.sheetGeo(pic(folder() + 'battleFightButtons'));
        var mx = 200 + num('mechOffsetX', 0), my = num('mechOffsetY', 0);
        if (this._mechanics.length && tx >= mx * k && tx < (mx + 96) * k && ty >= my * k && ty < (my + UPPERGAP) * k) {
            this._onMech = true;
            this.redraw();
            this.processOk();
            return;
        }
        for (var i = 0; i < 4; i++) {
            if (!this._moves[i]) continue;
            var x = 2 + (geo.w + 2) * i, y = 4 + UPPERGAP;
            if (tx >= x * k && tx < (x + geo.w) * k && ty >= y * k && ty < (y + geo.h) * k) {
                this._onMech = false;
                this._index = i;
                this.redraw();
                this.processOk();
                return;
            }
        }
    };

    // ==================================================================
    // Enganche con Scene_PMZ_Battle (por instancia: gana a PMZ_BattleUI
    // sin importar el orden de carga)
    // ==================================================================
    function ebdxCreateHPWindows() {
        this._playerHP = new Sprite_EBDX_DataBox(true, 0);
        this._wildHP = new Sprite_EBDX_DataBox(false, 0);
        this._playerHP2 = new Sprite_EBDX_DataBox(true, 1);
        this._wildHP2 = new Sprite_EBDX_DataBox(false, 1);
        this._playerHP2.visible = false;
        this._wildHP2.visible = false;
        this.addChild(this._wildHP);
        this.addChild(this._playerHP);
        this.addChild(this._wildHP2);
        this.addChild(this._playerHP2);
    }

    function ebdxCreateCommandWindow() {
        this._cmdWindow = new Sprite_EBDX_CommandMenu(this);
        this._cmdWindow.setHandler('ok', this.onCommandOk.bind(this));
        this._cmdWindow.setHandler('cancel', this.onCommandCancel.bind(this));
        this._cmdWindow.hide();
        this.addChild(this._cmdWindow);
    }

    function ebdxCreateFightWindow() {
        this._fightWindow = new Sprite_EBDX_FightMenu(this);
        this._fightWindow.setHandler('ok', this.onFightOk.bind(this));
        this._fightWindow.setHandler('cancel', this.onFightCancel.bind(this));
        this._fightWindow.hide();
        this.addChild(this._fightWindow);
    }

    var applied = false;
    function applyPatch() {
        if (applied) return true;
        if (typeof Scene_PMZ_Battle === 'undefined') return false;
        var _create = Scene_PMZ_Battle.prototype.create;
        Scene_PMZ_Battle.prototype.create = function () {
            if (bool('enabled', true)) {
                this.createHPWindows = ebdxCreateHPWindows;
                this.createCommandWindow = ebdxCreateCommandWindow;
                this.createFightWindow = ebdxCreateFightWindow;
            }
            return _create.apply(this, arguments);
        };
        applied = true;
        console.log(LOG + 'apariencia EBDX lista (v1.1.0).');
        return true;
    }

    window.PMZ_BattleEBDX = {
        DataBox: Sprite_EBDX_DataBox,
        CommandMenu: Sprite_EBDX_CommandMenu,
        FightMenu: Sprite_EBDX_FightMenu
    };

    if (!applyPatch()) {
        // PMZ_Battle se cargo despues: se reintenta cuando ya estan todos los plugins.
        var _bootStart = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            if (!applyPatch()) {
                console.warn(LOG + 'No se encontro Scene_PMZ_Battle. Activa PMZ_Battle y colocalo ANTES de este plugin.');
            }
            _bootStart.apply(this, arguments);
        };
    }
})();
