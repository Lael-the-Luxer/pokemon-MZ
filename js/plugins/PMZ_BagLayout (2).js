//=============================================================================
// PMZ_BagLayout.js
// Mochila estilo Pokemon Essentials - v2.3.0 (INDEPENDIENTE)
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v2.3.0 Mochila estilo Essentials conectada al inventario PMZ. Independiente de PMZ_Menu.
 * @author PMZ Team
 *
 * @command open
 * @text Abrir mochila
 * @desc Abre la mochila estilo Essentials.
 *
 * @param folder
 * @text Carpeta de imagenes
 * @desc Carpeta con bagbg1..8, bag1..8, bagbg_frame, icon_pocket, etc.
 * @default img/pictures/Bag/
 *
 * @param useFemaleBag
 * @text Usar mochila femenina
 * @desc Usa bag1f..bag8f en lugar de bag1..bag8.
 * @type boolean
 * @on Si
 * @off No
 * @default false
 *
 * @param replaceMenuBag
 * @text Reemplazar mochila antigua
 * @desc Si esta en Si, cuando el juego abra Scene_PMZ_Bag (de PMZ_Menu) se abre esta en su lugar.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param autoConnect
 * @text Conectar al inventario PMZ
 * @desc Lee el inventario real ($gamePMZ.itemBag) y permite usar/equipar objetos. Ponlo en No solo para probar con objetos de demostracion.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param itemsScript
 * @text Script del inventario (avanzado)
 * @desc Opcional. Expresion JS que devuelve la lista de objetos y tiene prioridad sobre la conexion automatica. Vacio = automatico.
 * @default
 *
 * @param iconFolder
 * @text Carpeta de iconos de objetos
 * @desc Opcional. Carpeta con un PNG por objeto (nombre = icono del objeto). Vacio = usar IconSet si hay iconIndex.
 * @default
 *
 * @param showDemo
 * @text Mostrar objetos de demostracion
 * @desc Solo si NO hay inventario conectado: Si = muestra objetos de prueba, No = mochila vacia.
 * @type boolean
 * @on Si
 * @off No
 * @default false
 *
 * @param listIcons
 * @text Iconos en la lista
 * @desc Dibuja el icono del objeto a la izquierda de su nombre.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param pocketIconsShow
 * @text Mostrar iconos de bolsillo
 * @desc Pon No para ocultar la fila de iconos de bolsillo.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param descIconSize
 * @text [Layout] Tamano icono de descripcion
 * @type number
 * @default 36
 *
 * @param pocketSelRow
 * @text Fila del icono de bolsillo seleccionado
 * @desc Solo se usa si el plugin no logra detectar cual fila es la seleccionada (normalmente la de celdas mas grandes). 0 = arriba, 1 = abajo.
 * @type number
 * @min 0
 * @max 1
 * @default 0
 *
 * @param pocketShowOthers
 * @text Dibujar bolsillos no seleccionados
 * @desc Si tu fondo ya trae dibujados los iconos, ponlo en No.
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param pocketIconStep
 * @text [Layout] Separacion iconos de bolsillo
 * @type number
 * @default 22
 *
 * @param listColor
 * @text Color del texto de la lista
 * @default #585850
 *
 * @param listShadow
 * @text Sombra del texto de la lista
 * @default #a8b8b8
 *
 * @param nameColor
 * @text Color del nombre del bolsillo
 * @default #f8f8f8
 *
 * @param nameShadow
 * @text Sombra del nombre del bolsillo
 * @default #505050
 *
 * @param descColor
 * @text Color de la descripcion
 * @default #404040
 *
 * @param descShadow
 * @text Sombra de la descripcion
 * @default #d8d8d0
 *
 * @param listFont
 * @text Tamano fuente lista (px de diseno)
 * @type number
 * @default 20
 *
 * @param nameFont
 * @text Tamano fuente bolsillo
 * @type number
 * @default 22
 *
 * @param descFont
 * @text Tamano fuente descripcion
 * @type number
 * @default 18
 *
 * @param listX
 * @text [Layout] Lista X
 * @type number
 * @min -2000
 * @default 196
 *
 * @param listY
 * @text [Layout] Lista Y
 * @type number
 * @min -2000
 * @default 45
 *
 * @param listW
 * @text [Layout] Lista ancho
 * @type number
 * @default 272
 *
 * @param rowH
 * @text [Layout] Alto de fila
 * @type number
 * @default 32
 *
 * @param rows
 * @text [Layout] Filas visibles
 * @type number
 * @default 7
 *
 * @param bagX
 * @text [Layout] Mochila X
 * @type number
 * @min -2000
 * @default 30
 *
 * @param bagY
 * @text [Layout] Mochila Y
 * @type number
 * @min -2000
 * @default 20
 *
 * @param nameX
 * @text [Layout] Nombre bolsillo X (centro)
 * @type number
 * @min -2000
 * @default 94
 *
 * @param nameY
 * @text [Layout] Nombre bolsillo Y
 * @type number
 * @min -2000
 * @default 186
 *
 * @param pocketX
 * @text [Layout] Iconos de bolsillo X
 * @type number
 * @min -2000
 * @default 0
 *
 * @param pocketY
 * @text [Layout] Iconos de bolsillo Y
 * @type number
 * @min -2000
 * @default 224
 *
 * @param arrowLX
 * @text [Layout] Flecha izquierda X
 * @type number
 * @min -2000
 * @default -4
 *
 * @param arrowLY
 * @text [Layout] Flecha izquierda Y
 * @type number
 * @min -2000
 * @default 76
 *
 * @param arrowRX
 * @text [Layout] Flecha derecha X
 * @type number
 * @min -2000
 * @default 150
 *
 * @param arrowRY
 * @text [Layout] Flecha derecha Y
 * @type number
 * @min -2000
 * @default 76
 *
 * @param descIconX
 * @text [Layout] Icono descripcion X (centro)
 * @type number
 * @min -2000
 * @default 48
 *
 * @param descIconY
 * @text [Layout] Icono descripcion Y (centro)
 * @type number
 * @min -2000
 * @default 336
 *
 * @param descTextX
 * @text [Layout] Texto descripcion X
 * @type number
 * @min -2000
 * @default 72
 *
 * @param descTextY
 * @text [Layout] Texto descripcion Y
 * @type number
 * @min -2000
 * @default 288
 *
 * @param descTextW
 * @text [Layout] Texto descripcion ancho
 * @type number
 * @default 416
 *
 * @param sliderX
 * @text [Layout] Barra de scroll X
 * @type number
 * @min -2000
 * @default 490
 *
 * @param sliderY
 * @text [Layout] Barra de scroll Y
 * @type number
 * @min -2000
 * @default 74
 *
 * @param sliderW
 * @text [Layout] Barra de scroll ancho
 * @type number
 * @default 14
 *
 * @param sliderH
 * @text [Layout] Barra de scroll alto (recorrido)
 * @type number
 * @default 168
 *
 * @help PMZ_BagLayout.js  (v2.3.0, independiente)
 * ============================================================================
 * Mochila estilo Pokemon Essentials con los graficos de img/pictures/Bag.
 *
 * NO modifica PMZ_Menu ni ningun otro plugin. Es una escena nueva:
 *   - Comando de plugin:  PMZ_BagLayout > Abrir mochila
 *   - Script:             PMZ_BagLayout.open()
 *   - (opcional) parametro "Reemplazar mochila del menu"
 *
 * CONTROLES
 *   Izquierda / Derecha (o Q / W)  cambia de bolsillo
 *   Arriba / Abajo                 mueve el selector
 *   OK                             elegir objeto
 *   Cancelar                       salir
 *   Raton: rueda, clic en fila, clic en icono de bolsillo, clic derecho.
 *
 * BOLSILLOS (8, coinciden con bagbg1..8 / bag1..8)
 *   1 Objetos  2 Medicina  3 Pokeballs  4 MT/MO
 *   5 Bayas    6 Campo     7 Equipar    8 Evolucion
 *
 * INVENTARIO (conectado automaticamente)
 *   Con "Conectar al inventario PMZ" en Si (por defecto) la mochila lee
 *   $gamePMZ.itemBag() y los datos de PMZ.Data.item(). Muestra tus objetos
 *   reales, sin objetos de demostracion, y no necesita PMZ_Menu.
 *   Solo requiere PMZ_Core (donde viven $gamePMZ y PMZ.Items).
 *
 *   Al pulsar OK sobre un objeto:
 *     - Medicina / piedras / MT / MO / bolas: elige un Pokemon del equipo.
 *     - Repelente y Cuerda Huida: se usan directamente.
 *     - Objetos para equipar: elige el Pokemon que lo llevara.
 *     - Objetos de combate: avisa que solo se usan en combate.
 *   (La seleccion de Pokemon esta integrada en esta misma escena.)
 *   Si una MT necesita olvidar un movimiento, se abre Scene_PMZ_MoveLearn
 *   (de PMZ_Menu) si esta cargado; si no, se muestra un aviso.
 *
 *   Fuentes alternativas (tienen prioridad sobre la automatica):
 *   a) Parametro "Script del inventario": expresion que devuelve un array.
 *   b) Desde otro plugin o consola:
 *        PMZ_BagLayout.setItemsProvider(function () { return [...]; });
 *   Cada entrada puede ser { key, count, data:{name,description,type,
 *   effect,iconIndex} }  o  { name, description, qty, type }.
 *   Solo si no hay ninguna fuente y "Mostrar objetos de demostracion" = Si
 *   se ven objetos de prueba (etiqueta DEMO).
 *
 * ABRIR LA MOCHILA
 *   Desde el menu de pausa: entrada BAG con la escena Scene_PMZBagEss.
 *   Con "Reemplazar mochila antigua" = Si tambien se abre esta cuando
 *   cualquier otro plugin pida Scene_PMZ_Bag.
 *
 * ICONOS
 *   Si el objeto trae iconIndex se usa IconSet. Si trae "icon" (texto) y
 *   defines "Carpeta de iconos", se usa esa imagen. Para cualquier otro
 *   sistema:  PMZ_BagLayout.setIconProvider(function (entry) {
 *                 return bitmap;   // un Bitmap ya cargado, o null
 *             });
 *
 * ACCION AL ELEGIR OBJETO
 *   PMZ_BagLayout.onItemOk = function (entry, scene) { ... };
 *   (si lo defines, sustituye al uso automatico de objetos)
 *
 * AJUSTE FINO
 *   Las posiciones [Layout] estan en pixeles de una pantalla de 512x384
 *   (como Essentials) y se escalan solas al tamano real del juego.
 * ============================================================================
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------
    // Nombre del plugin (deducido del archivo para que los parametros
    // funcionen aunque lo hayas renombrado)
    // ------------------------------------------------------------------
    var PLUGIN_NAME = 'PMZ_BagLayout';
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
    function str(name, def) {
        var v = P()[name];
        return (v !== undefined && v !== '') ? String(v) : def;
    }
    // El editor guarda en plugins.js los valores de la v2.0 y pisan los
    // nuevos por defecto. Si el valor guardado es EXACTAMENTE el antiguo
    // por defecto, se usa el nuevo.
    var OLD_DEFAULTS = { listX: 184, listY: 8, listW: 282, sliderX: 488, sliderY: 12, sliderH: 216 };
    function num(name, def) {
        var n = parseFloat(P()[name]);
        if (isNaN(n)) return def;
        if (OLD_DEFAULTS[name] === n && def !== n) return def;
        return n;
    }
    function bool(name, def) {
        var v = P()[name];
        if (v === undefined || v === '') return def;
        return v === 'true';
    }

    // ------------------------------------------------------------------
    // Bolsillos (8, en el orden de los graficos bagbg1..8 / bag1..8).
    // Cambia nombres o secciones aqui si quieres otro reparto.
    // ------------------------------------------------------------------
    var POCKETS = [
        { name: 'Objetos',          sections: ['other'] },
        { name: 'Medicina',         sections: ['medicine'] },
        { name: 'Pok\u00e9 Balls',  sections: ['ball'] },
        { name: 'MT / MO',          sections: ['tm'] },
        { name: 'Bayas',            sections: ['berry'] },
        { name: 'Campo',            sections: ['field'] },
        { name: 'Equipar',          sections: ['hold'] },
        { name: 'Evoluci\u00f3n',   sections: ['evolution'] }
    ];
    var TM_POCKET = 3; // usa bagbg_TMFrame en este bolsillo

    /** Misma regla de clasificacion que usaba la mochila original. */
    function sectionOf(d) {
        if (!d) return 'other';
        if (d.effect === 'berry') return 'berry';
        if (d.type === 'tm' || d.type === 'hm') return 'tm';
        if (d.type === 'ball' || d.type === 'medicine' || d.type === 'hold' ||
            d.type === 'field' || d.type === 'evolution') return d.type;
        return 'other';
    }
    function pocketOf(section) {
        for (var i = 0; i < POCKETS.length; i++) {
            if (POCKETS[i].sections.indexOf(section) >= 0) return i;
        }
        return 0;
    }

    // ------------------------------------------------------------------
    // Datos del inventario (solo lectura)
    // ------------------------------------------------------------------
    var provider = null;

    // ------------------------------------------------------------------
    // Conexion con el nucleo PMZ (PMZ_Core). NO depende de PMZ_Menu.
    // ------------------------------------------------------------------
    function pmzOk() {
        try {
            return typeof PMZ !== 'undefined' && !!PMZ && typeof $gamePMZ !== 'undefined' &&
                !!$gamePMZ && typeof $gamePMZ.itemBag === 'function';
        } catch (e) { return false; }
    }
    function pmzLookup(key) {
        try { return PMZ.Data.item(key) || null; } catch (e) { return null; }
    }
    function pmzCan(path) {   // p.ej. pmzCan('Items.useItem')
        try {
            var o = PMZ, parts = path.split('.');
            for (var i = 0; i < parts.length; i++) o = o[parts[i]];
            return typeof o === 'function';
        } catch (e) { return false; }
    }
    function pmzInventory() {
        if (!bool('autoConnect', true) || !pmzOk()) return null;
        var bag = null;
        try { bag = $gamePMZ.itemBag(); } catch (e) { console.error(LOG + 'itemBag():', e); }
        if (!bag) return null;
        var out = [];
        for (var key in bag) {
            if (Object.prototype.hasOwnProperty.call(bag, key) && bag[key] > 0) {
                out.push({ key: key, count: bag[key], data: pmzLookup(key) });
            }
        }
        return out;
    }
    function pmzParty() {
        try {
            var p = $gamePMZ.party();
            return Array.isArray(p) ? p.filter(Boolean) : [];
        } catch (e) { return []; }
    }
    function pmzIconName(e) {
        try {
            if (e.key && PMZ.ItemIcons && typeof PMZ.ItemIcons.iconName === 'function' &&
                typeof PMZ.ItemIcons.drawIcon === 'function') {
                return PMZ.ItemIcons.iconName(e.key, e.data || pmzLookup(e.key)) || null;
            }
        } catch (err) { /* sin icono */ }
        return null;
    }

    var DEMO = [
        { key: 'potion', iconIndex: 176, count: 3, data: { name: 'Poci\u00f3n', type: 'medicine', description: 'Restaura 20 PS de un Pok\u00e9mon.' } },
        { key: 'antidote', iconIndex: 177, count: 2, data: { name: 'Ant\u00eddoto', type: 'medicine', description: 'Cura el envenenamiento de un Pok\u00e9mon.' } },
        { key: 'superpotion', iconIndex: 178, count: 1, data: { name: 'Superpoci\u00f3n', type: 'medicine', description: 'Restaura 60 PS de un Pok\u00e9mon.' } },
        { key: 'pokeball', iconIndex: 160, count: 10, data: { name: 'Pok\u00e9 Ball', type: 'ball', description: 'Una bola que sirve para capturar Pok\u00e9mon salvajes.' } },
        { key: 'greatball', iconIndex: 161, count: 4, data: { name: 'Super Ball', type: 'ball', description: 'Una bola de buen rendimiento con mayor tasa de captura que la Pok\u00e9 Ball.' } },
        { key: 'oran', iconIndex: 192, count: 5, data: { name: 'Baya Aranja', effect: 'berry', description: 'Una baya que restaura 10 PS si se le da a un Pok\u00e9mon.' } },
        { key: 'cheri', iconIndex: 193, count: 2, data: { name: 'Baya Zanama', effect: 'berry', description: 'Una baya que cura la par\u00e1lisis.' } },
        { key: 'tm01', iconIndex: 224, count: 1, data: { name: 'MT01 Pu\u00f1o Mach', type: 'tm', description: 'Un golpe r\u00e1pido que siempre ataca primero.' } },
        { key: 'repel', iconIndex: 180, count: 6, data: { name: 'Repelente', type: 'field', description: 'Evita que aparezcan Pok\u00e9mon salvajes d\u00e9biles durante un tiempo.' } },
        { key: 'escape', iconIndex: 181, count: 24, data: { name: 'Cuerda Huida', type: 'field', description: 'Una cuerda larga y resistente. Sirve para escapar de una cueva al instante.' } },
        { key: 'leftovers', iconIndex: 182, count: 1, data: { name: 'Restos', type: 'hold', description: 'Un objeto que restaura PS poco a poco en combate.' } },
        { key: 'firestone', iconIndex: 183, count: 1, data: { name: 'Piedra Fuego', type: 'evolution', description: 'Hace evolucionar a ciertos Pok\u00e9mon.' } },
        { key: 'map', iconIndex: 184, count: 1, data: { name: 'Mapa', description: 'Un mapa de la regi\u00f3n.' } }
    ];

    function firstNum() {
        for (var i = 0; i < arguments.length; i++) {
            if (typeof arguments[i] === 'number' && !isNaN(arguments[i])) return arguments[i];
        }
        return null;
    }

    function normalize(raw) {
        if (!raw) return null;
        var d = raw.data;
        if (!d && raw.key) d = pmzLookup(raw.key);
        var hasData = !!d;
        d = d || raw;
        return {
            key: raw.key || d.key || d.id || null,
            data: hasData ? d : null,
            name: String(d.name || raw.name || raw.key || '???'),
            desc: String(d.description || d.desc || d.help || d.info || d.descripcion ||
                raw.description || raw.desc || ''),
            qty: firstNum(raw.count, raw.qty, raw.quantity, raw.amount, raw.num, raw.n),
            iconIndex: typeof d.iconIndex === 'number' ? d.iconIndex
                : (typeof raw.iconIndex === 'number' ? raw.iconIndex : null),
            iconName: (typeof d.icon === 'string' && d.icon) ? d.icon
                : ((typeof raw.icon === 'string' && raw.icon) ? raw.icon : null),
            pocket: pocketOf(sectionOf(d)),
            raw: raw
        };
    }

    /** Devuelve { items: [...normalizados], demo: bool } */
    function fetchItems() {
        var list = null, demo = false;
        try {
            if (typeof provider === 'function') {
                list = provider();
            } else if (str('itemsScript', '')) {
                list = (0, eval)(str('itemsScript', ''));
            }
        } catch (e) {
            console.error(LOG + 'error leyendo el inventario:', e);
            list = null;
        }
        if (!Array.isArray(list)) list = pmzInventory();   // conexion automatica
        if (!Array.isArray(list)) {
            list = bool('showDemo', true) ? DEMO : [];
            demo = bool('showDemo', true);
            if (!fetchItems._warned) {
                fetchItems._warned = true;
                console.warn(LOG + 'Sin inventario conectado (' +
                    (pmzOk() ? 'autoConnect desactivado' : '$gamePMZ no disponible: falta PMZ_Core o aun no hay partida') +
                    '). ' + (demo ? 'Se muestran objetos de DEMOSTRACION.' : 'Mochila vacia.'));
            }
        }
        var items = [];
        for (var i = 0; i < list.length; i++) {
            var n = normalize(list[i]);
            if (n) items.push(n);
        }
        return { items: items, demo: demo };
    }

    function buildPockets(items) {
        var lists = [];
        for (var i = 0; i < POCKETS.length; i++) lists.push([]);
        items.forEach(function (it) { lists[it.pocket].push(it); });
        lists.forEach(function (l) {
            l.sort(function (a, b) { return a.name.localeCompare(b.name, 'es'); });
        });
        return lists;
    }

    // ------------------------------------------------------------------
    // Carga de imagenes (tolera .png / .PNG: en Linux importa)
    // ------------------------------------------------------------------
    var picCache = {};
    function getPic(name) {
        var folder = str('folder', 'img/pictures/Bag/');
        if (folder.charAt(folder.length - 1) !== '/') folder += '/';
        var key = folder + name;
        var e = picCache[key];
        if (!e) {
            e = picCache[key] = {
                tries: [folder + name + '.png', folder + name + '.PNG'],
                i: 0, bitmap: null
            };
            e.bitmap = Bitmap.load(e.tries[0]);
        }
        return e;
    }
    function checkPic(e) {
        if (e.bitmap.isError() && e.i < e.tries.length - 1) {
            e.i++;
            e.bitmap = Bitmap.load(e.tries[e.i]);
        }
        if (e.bitmap.isReady() && !e.smoothSet) {
            e.smoothSet = true;
            e.bitmap.smooth = false; // pixel art nitido
        }
    }

    function PicSprite() { Sprite.call(this); this._e = null; }
    PicSprite.prototype = Object.create(Sprite.prototype);
    PicSprite.prototype.constructor = PicSprite;
    PicSprite.prototype.setPic = function (name) {
        this._e = name ? getPic(name) : null;
        this.bitmap = this._e ? this._e.bitmap : null;
    };
    PicSprite.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this._e) {
            checkPic(this._e);
            if (this.bitmap !== this._e.bitmap) this.bitmap = this._e.bitmap;
        }
    };
    PicSprite.prototype.isDone = function () {
        if (!this._e) return true;
        var b = this._e.bitmap;
        return b.isReady() || (b.isError() && this._e.i >= this._e.tries.length - 1);
    };
    PicSprite.prototype.isOk = function () {
        return !!(this._e && this._e.bitmap.isReady());
    };

    // ------------------------------------------------------------------
    // Utilidades de texto
    // ------------------------------------------------------------------
    function drawT(bmp, text, x, y, w, h, align, color, shadow, size, off) {
        bmp.fontSize = Math.max(8, Math.round(size));
        bmp.outlineColor = 'rgba(0,0,0,0)';
        bmp.outlineWidth = 0;
        if (shadow) {
            bmp.textColor = shadow;
            bmp.drawText(text, x + off, y + off, w, h, align);
        }
        bmp.textColor = color;
        bmp.drawText(text, x, y, w, h, align);
    }
    function wrap(bmp, text, maxW) {
        var out = [];
        String(text).split('\n').forEach(function (para) {
            var words = para.split(' '), line = '';
            words.forEach(function (w) {
                var t = line ? line + ' ' + w : w;
                if (line && bmp.measureTextWidth(t) > maxW) { out.push(line); line = w; }
                else line = t;
            });
            out.push(line);
        });
        return out;
    }

    // ------------------------------------------------------------------
    // Iconos de objetos
    // ------------------------------------------------------------------
    var iconProvider = null;
    var iconPics = {};
    /** { bmp, sx, sy, sw, sh, ready } o null si el objeto no tiene icono. */
    function iconSource(e) {
        var b = null;
        if (typeof iconProvider === 'function') {
            try { b = iconProvider(e); } catch (err) { b = null; }
            if (b && b.width !== undefined) {
                return { bmp: b, sx: 0, sy: 0, sw: b.width, sh: b.height, ready: b.isReady() };
            }
        }
        var folder = str('iconFolder', '');
        if (e.iconName && folder) {
            if (folder.charAt(folder.length - 1) !== '/') folder += '/';
            var url = folder + e.iconName + '.png';
            var pic = iconPics[url] || (iconPics[url] = Bitmap.load(url));
            return { bmp: pic, sx: 0, sy: 0, sw: pic.width, sh: pic.height, ready: pic.isReady() };
        }
        if (pmzIconName(e)) return { pmz: true, ready: true };
        if (e.iconIndex !== null && e.iconIndex !== undefined) {
            var sheet = ImageManager.loadSystem('IconSet');
            var pw = ImageManager.iconWidth || 32, ph = ImageManager.iconHeight || 32;
            return {
                bmp: sheet, sw: pw, sh: ph, ready: sheet.isReady(),
                sx: (e.iconIndex % 16) * pw, sy: Math.floor(e.iconIndex / 16) * ph
            };
        }
        return null;
    }

    // ------------------------------------------------------------------
    // Memoria entre aperturas
    // ------------------------------------------------------------------
    var memory = { pocket: 0, index: [], top: [] };

    // ==================================================================
    // Escena
    // ==================================================================
    function Scene_PMZBagEss() { this.initialize.apply(this, arguments); }
    Scene_PMZBagEss.prototype = Object.create(Scene_Base.prototype);
    Scene_PMZBagEss.prototype.constructor = Scene_PMZBagEss;

    Scene_PMZBagEss.prototype.initialize = function () {
        Scene_Base.prototype.initialize.call(this);
        this._pocket = memory.pocket || 0;
        this._dirty = true;
        this._iconDirty = false;
        this._lists = [];
        this._demo = false;
        this._mode = 'list';        // 'list' | 'target'
        this._target = null;
        this._party = [];
        this._msg = '';
        this._msgTimer = 0;
        this._escapeTimer = 0;
        this._iconRetry = {};
        this._targetIconsPending = false;
        this._targetRetry = {};
    };

    Scene_PMZBagEss.prototype.create = function () {
        Scene_Base.prototype.create.call(this);
        var data = fetchItems();
        this._demo = data.demo;
        this._lists = buildPockets(data.items);
        this.createSprites();
        this.applyPocketPics();
    };

    Scene_PMZBagEss.prototype.start = function () {
        Scene_Base.prototype.start.call(this);
        if (this.startFadeIn) this.startFadeIn(this.fadeSpeed ? this.fadeSpeed() : 24, false);
    };

    Scene_PMZBagEss.prototype.createSprites = function () {
        var W = Graphics.width, H = Graphics.height;
        this._bg = new PicSprite();
        this._frame = new PicSprite();
        this._bag = new PicSprite();
        this._sheet = new PicSprite();   // icon_pocket (solo su bitmap)
        this._sheet.setPic('icon_pocket');
        this._sheet.visible = false;
        this._pocketIcons = new Sprite(new Bitmap(W, H));
        this._arrowL = new PicSprite();
        this._arrowR = new PicSprite();
        this._arrowL.setPic('icon_arrow');
        this._arrowR.setPic('icon_arrow');
        this._cursor = new PicSprite();
        this._cursor.setPic('bagSel');
        this._slider = new PicSprite();
        this._slider.setPic('bagSlider');
        this._overlay = new Sprite(new Bitmap(W, H));
        this._panel = new Sprite(new Bitmap(W, H));   // seleccion de Pokemon
        this._panel.visible = false;

        var order = [this._bg, this._frame, this._bag, this._sheet, this._pocketIcons,
            this._arrowL, this._arrowR, this._cursor, this._slider, this._overlay, this._panel];
        for (var i = 0; i < order.length; i++) this.addChild(order[i]);
    };

    Scene_PMZBagEss.prototype.applyPocketPics = function () {
        var p = this._pocket;
        this._bg.setPic('bagbg' + (p + 1));
        this._frame.setPic(p === TM_POCKET ? 'bagbg_TMFrame' : 'bagbg_frame');
        this._bag.setPic('bag' + (p + 1) + (bool('useFemaleBag', false) ? 'f' : ''));
        this._dirty = true;
    };

    Scene_PMZBagEss.prototype.allDone = function () {
        var s = [this._bg, this._frame, this._bag, this._sheet, this._arrowL,
            this._arrowR, this._cursor, this._slider];
        for (var i = 0; i < s.length; i++) if (!s[i].isDone()) return false;
        return true;
    };

    // ------------------------------------------------------------------
    // Geometria (coordenadas de diseno 512x384 -> pantalla real)
    // ------------------------------------------------------------------
    Scene_PMZBagEss.prototype.geo = function () {
        var W = Graphics.width, H = Graphics.height;
        var g = { W: W, H: H, kx: W / 512, ky: H / 384, ax: W / 512, ay: H / 384 };
        if (this._bg.isOk()) {
            g.ax = W / this._bg.bitmap.width;
            g.ay = H / this._bg.bitmap.height;
        }
        g.listX = num('listX', 196); g.listY = num('listY', 45);
        g.listW = num('listW', 272); g.rowH = Math.max(8, num('rowH', 32));
        g.rows = Math.max(1, Math.floor(num('rows', 7)));
        return g;
    };

    Scene_PMZBagEss.prototype.layout = function () {
        var g = this._g = this.geo();

        if (this._bg.isOk()) this._bg.scale.set(g.ax, g.ay);
        if (this._frame.isOk()) {
            this._frame.scale.set(g.W / this._frame.bitmap.width, g.H / this._frame.bitmap.height);
        }
        if (this._bag.isOk()) {
            this._bag.x = num('bagX', 30) * g.kx;
            this._bag.y = num('bagY', 20) * g.ky;
            this._bag.scale.set(g.ax, g.ay);
        }

        // Flechas (icon_arrow = mitad izquierda / mitad derecha)
        if (this._arrowL.isOk()) {
            var aw = Math.floor(this._arrowL.bitmap.width / 2), ah = this._arrowL.bitmap.height;
            this._arrowL.setFrame(0, 0, aw, ah);
            this._arrowR.setFrame(aw, 0, aw, ah);
            this._arrowL.scale.set(g.ax, g.ay);
            this._arrowR.scale.set(g.ax, g.ay);
        }
        this._arrowBase = {
            lx: num('arrowLX', -4) * g.kx, ly: num('arrowLY', 76) * g.ky,
            rx: num('arrowRX', 150) * g.kx, ry: num('arrowRY', 76) * g.ky
        };
        this._arrowL.y = this._arrowBase.ly;
        this._arrowR.y = this._arrowBase.ry;

        // Iconos de bolsillo
        this._pocketIcons.x = num('pocketX', 0) * g.kx;
        this._pocketIcons.y = num('pocketY', 224) * g.ky;
        this.drawPocketIcons();

        // Selector y slider
        if (this._cursor.isOk()) {
            this._cursor.scale.set(
                ((g.listW + 8) * g.kx) / this._cursor.bitmap.width,
                (g.rowH * g.ky) / this._cursor.bitmap.height);
        }
        if (this._slider.isOk()) {
            this._slider.x = num('sliderX', 490) * g.kx;
        }
    };

    /** Tramos consecutivos de 'true': [{ s: inicio, n: largo }, ...] */
    function runs(flags) {
        var out = [], st = -1;
        for (var i = 0; i < flags.length; i++) {
            if (flags[i] && st < 0) st = i;
            if (!flags[i] && st >= 0) { out.push({ s: st, n: i - st }); st = -1; }
        }
        if (st >= 0) out.push({ s: st, n: flags.length - st });
        return out;
    }

    /**
     * Lee los pixeles de icon_pocket.png y localiza las dos filas de 8 iconos
     * (por zonas no transparentes). Devuelve
     *   { rows: [ { y, h, cells: [ {x, w} x8 ] }, { ... } ] }  o null.
     */
    function analyzeSheet(bmp) {
        if (bmp._pmzSheet !== undefined) return bmp._pmzSheet;
        var info = null;
        try {
            var w = bmp.width, h = bmp.height;
            var d = bmp.context.getImageData(0, 0, w, h).data;
            var rowOn = [], x, y;
            for (y = 0; y < h; y++) {
                var on = false;
                for (x = 0; x < w && !on; x++) on = d[(y * w + x) * 4 + 3] > 16;
                rowOn.push(on);
            }
            var bands = runs(rowOn);
            if (bands.length === 2) {
                var rows = [];
                for (var b = 0; b < 2; b++) {
                    var colOn = [];
                    for (x = 0; x < w; x++) {
                        var c = false;
                        for (y = bands[b].s; y < bands[b].s + bands[b].n && !c; y++) {
                            c = d[(y * w + x) * 4 + 3] > 16;
                        }
                        colOn.push(c);
                    }
                    var cols = runs(colOn), cells = [];
                    if (cols.length === POCKETS.length) {
                        cells = cols.map(function (r) { return { x: r.s, w: r.n }; });
                    } else if (cols.length > 0) {
                        // celdas pegadas: se reparte el ancho total a partes iguales
                        var x0 = cols[0].s, x1 = cols[cols.length - 1].s + cols[cols.length - 1].n;
                        var cw = (x1 - x0) / POCKETS.length;
                        for (var k = 0; k < POCKETS.length; k++) {
                            cells.push({ x: Math.round(x0 + k * cw), w: Math.round(cw) });
                        }
                    } else { throw new Error('fila vacia'); }
                    rows.push({ y: bands[b].s, h: bands[b].n, cells: cells });
                }
                info = { rows: rows };
            }
        } catch (e) { info = null; }
        bmp._pmzSheet = info;
        return info;
    }

    Scene_PMZBagEss.prototype.drawPocketIcons = function () {
        var g = this._g, bmp = this._pocketIcons.bitmap;
        bmp.clear();
        if (!this._sheet.isOk()) return;
        if (!bool('pocketIconsShow', true)) return;
        var sheet = this._sheet.bitmap;
        var showOthers = bool('pocketShowOthers', true);
        var step = num('pocketIconStep', 22);
        var info = analyzeSheet(sheet);
        var i;

        if (info) {
            // La fila con celdas mas grandes es la del icono seleccionado.
            var r0 = info.rows[0], r1 = info.rows[1];
            var area0 = r0.h * r0.cells[0].w, area1 = r1.h * r1.cells[0].w;
            var selIdx = area0 === area1 ? (num('pocketSelRow', 0) ? 1 : 0) : (area0 > area1 ? 0 : 1);
            for (i = 0; i < POCKETS.length; i++) {
                var sel = (i === this._pocket);
                if (!sel && !showOthers) continue;
                var row = info.rows[sel ? selIdx : 1 - selIdx], cell = row.cells[i];
                // Centrado en el mismo punto, como en Essentials.
                var cx = (16 + i * step) * g.kx, cy = 16 * g.ky;
                var dw = cell.w * g.ax, dh = row.h * g.ay;
                bmp.blt(sheet, cell.x, row.y, cell.w, row.h,
                    Math.round(cx - dw / 2), Math.round(cy - dh / 2), Math.round(dw), Math.round(dh));
            }
            return;
        }

        // Plan B: disposicion clasica de Essentials (224x48: 28x28 arriba, 20x20 abajo)
        var u = sheet.width / 224;
        for (i = 0; i < POCKETS.length; i++) {
            if (i === this._pocket) {
                bmp.blt(sheet, Math.floor(i * 28 * u), 0, Math.floor(28 * u), Math.floor(28 * u),
                    (2 + i * step) * g.kx, 2 * g.ky, 28 * g.kx, 28 * g.ky);
            } else if (showOthers) {
                bmp.blt(sheet, Math.floor(i * 20 * u), Math.floor(28 * u), Math.floor(20 * u), Math.floor(20 * u),
                    (6 + i * step) * g.kx, 6 * g.ky, 20 * g.kx, 20 * g.ky);
            }
        }
    };

    // ------------------------------------------------------------------
    // Estado de la lista
    // ------------------------------------------------------------------
    Scene_PMZBagEss.prototype.list = function () { return this._lists[this._pocket] || []; };
    Scene_PMZBagEss.prototype.index = function () {
        var v = memory.index[this._pocket];
        var n = this.list().length;
        return Math.max(0, Math.min(typeof v === 'number' ? v : 0, Math.max(0, n - 1)));
    };
    Scene_PMZBagEss.prototype.top = function () { return memory.top[this._pocket] || 0; };
    Scene_PMZBagEss.prototype.currentEntry = function () { return this.list()[this.index()] || null; };

    Scene_PMZBagEss.prototype.fixScroll = function () {
        var rows = this._g ? this._g.rows : 7, n = this.list().length, i = this.index();
        var t = this.top();
        if (i < t) t = i;
        if (i >= t + rows) t = i - rows + 1;
        t = Math.max(0, Math.min(t, Math.max(0, n - rows)));
        memory.top[this._pocket] = t;
    };

    // ------------------------------------------------------------------
    // Dibujo
    // ------------------------------------------------------------------
    Scene_PMZBagEss.prototype.refresh = function () {
        this.fixScroll();
        this.refreshText();
        this.refreshCursorAndSlider();
    };

    /** Dibuja el icono del objeto centrado en (cx, cy) con 'size' px de pantalla. */
    Scene_PMZBagEss.prototype.drawIcon = function (bmp, e, cx, cy, size) {
        var src = iconSource(e);
        if (!src) return false;
        if (src.pmz) {
            var self = this, key = e.key;
            try {
                PMZ.ItemIcons.drawIcon(bmp, key, e.data || pmzLookup(key),
                    Math.round(cx - size / 2), Math.round(cy - size / 2), Math.round(size), Math.round(size),
                    function () { self.onIconLoaded(key); });
            } catch (err) { return false; }
            return true;
        }
        if (!src.ready) { this._iconsPending = true; return true; }
        var k = Math.min(size / src.sw, size / src.sh);
        var dw = Math.round(src.sw * k), dh = Math.round(src.sh * k);
        bmp.blt(src.bmp, src.sx, src.sy, src.sw, src.sh,
            Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
        return true;
    };

    Scene_PMZBagEss.prototype.updateIconsPending = function () {
        if (!this._iconsPending) return;
        this._iconsPending = false;   // refreshText lo vuelve a marcar si falta alguno
        this.refreshText();
    };

    Scene_PMZBagEss.prototype.refreshText = function () {
        var g = this._g, bmp = this._overlay.bitmap;
        bmp.clear();
        this._iconsPending = false;
        bmp.fontFace = (typeof $gameSystem !== 'undefined' && $gameSystem.mainFontFace)
            ? $gameSystem.mainFontFace() : 'sans-serif';
        var off = Math.max(1, Math.round(g.kx));
        var list = this.list(), top = this.top();

        // Nombre del bolsillo
        var nw = 180 * g.kx, nh = 32 * g.ky;
        drawT(bmp, POCKETS[this._pocket].name, num('nameX', 94) * g.kx - nw / 2, num('nameY', 186) * g.ky,
            nw, nh, 'center', str('nameColor', '#f8f8f8'), str('nameShadow', '#505050'),
            num('nameFont', 22) * g.ky, off);

        // Lista
        var lf = num('listFont', 20) * g.ky;
        var lc = str('listColor', '#585850'), ls = str('listShadow', '#a8b8b8');
        var x = g.listX * g.kx, w = g.listW * g.kx, h = g.rowH * g.ky;
        if (list.length === 0) {
            drawT(bmp, '(vac\u00edo)', x, g.listY * g.ky, w, h, 'left', lc, ls, lf, off);
        }
        var withIcons = bool('listIcons', true) && list.some(function (it) { return iconSource(it) !== null; });
        var iconBox = withIcons ? 26 * g.kx : 0;
        for (var r = 0; r < g.rows; r++) {
            var i = top + r;
            if (i >= list.length) break;
            var e = list[i], y = (g.listY + r * g.rowH) * g.ky;
            var qtyW = (e.qty !== null) ? 64 * g.kx : 0;
            if (withIcons) this.drawIcon(bmp, e, x + 12 * g.kx, y + h / 2, 24 * g.ky);
            drawT(bmp, e.name, x + iconBox, y, w - qtyW - iconBox, h, 'left', lc, ls, lf, off);
            if (e.qty !== null) drawT(bmp, 'x' + e.qty, x, y, w, h, 'right', lc, ls, lf, off);
        }

        // Descripcion
        var cur = this.currentEntry();
        if (cur) {
            this.drawIcon(bmp, cur, num('descIconX', 48) * g.kx, num('descIconY', 336) * g.ky, num('descIconSize', 36) * g.ky);
        }
        var descText = this._msg || (cur ? cur.desc : '');
        if (descText) {
            var df = num('descFont', 18) * g.ky;
            bmp.fontSize = Math.round(df);
            var dw = num('descTextW', 416) * g.kx;
            var lines = wrap(bmp, descText, dw), lh = df * 1.35;
            for (var k = 0; k < lines.length && k < 4; k++) {
                drawT(bmp, lines[k], num('descTextX', 72) * g.kx, num('descTextY', 288) * g.ky + k * lh,
                    dw, lh, 'left', str('descColor', '#404040'), str('descShadow', '#d8d8d0'), df, off);
            }
        }

        if (this._demo) {
            drawT(bmp, 'DEMO', g.W - 70 * g.kx, 2 * g.ky, 66 * g.kx, 20 * g.ky, 'right',
                '#ffd030', '#000000', 14 * g.ky, off);
        }
    };

    Scene_PMZBagEss.prototype.refreshCursorAndSlider = function () {
        var g = this._g, list = this.list(), n = list.length;
        var row = this.index() - this.top();
        this._cursor.visible = n > 0 && this._cursor.isOk();
        this._cursor.x = (g.listX - 4) * g.kx;
        this._cursor.y = (g.listY + row * g.rowH) * g.ky;

        var show = n > g.rows && this._slider.isOk();
        this._slider.visible = show;
        if (show) {
            var sb = this._slider.bitmap, trackH = num('sliderH', 168), sy = num('sliderY', 74);
            var thumbH = Math.max(20, trackH * g.rows / n);
            var frac = this.top() / Math.max(1, n - g.rows);
            this._slider.scale.set((num('sliderW', 14) * g.kx) / sb.width, (thumbH * g.ky) / sb.height);
            this._slider.y = (sy + (trackH - thumbH) * frac) * g.ky;
        }
    };

    // ------------------------------------------------------------------
    // Actualizacion
    // ------------------------------------------------------------------
    Scene_PMZBagEss.prototype.update = function () {
        Scene_Base.prototype.update.call(this);
        if (this._dirty) {
            if (this.allDone()) {
                this._dirty = false;
                this.layout();
                this.refresh();
            }
            return;
        }
        if (this._escapeTimer > 0) {
            if (--this._escapeTimer === 0) this.escapeToCenter();
            return;
        }
        if (this._mode === 'target') {
            this.updateTarget();
        } else {
            this.updateInput();
            this.updateTouch();
        }
        this.updateArrows();
        this.updateIconsPending();
        this.updateMessage();
    };

    Scene_PMZBagEss.prototype.updateArrows = function () {
        var b = this._arrowBase, g = this._g;
        if (!b) return;
        var bounce = Math.abs(Math.sin(Graphics.frameCount / 12)) * 3 * g.kx;
        this._arrowL.x = b.lx - bounce;
        this._arrowR.x = b.rx + bounce;
    };

    Scene_PMZBagEss.prototype.updateInput = function () {
        if (Input.isRepeated('down')) this.moveIndex(1);
        else if (Input.isRepeated('up')) this.moveIndex(-1);
        else if (Input.isTriggered('right') || Input.isTriggered('pagedown')) this.changePocket(1);
        else if (Input.isTriggered('left') || Input.isTriggered('pageup')) this.changePocket(-1);
        else if (Input.isTriggered('ok')) this.onOk();
        else if (Input.isTriggered('cancel')) this.onCancel();
    };

    Scene_PMZBagEss.prototype.updateTouch = function () {
        var g = this._g;
        if (TouchInput.wheelY > 0) this.moveIndex(1);
        else if (TouchInput.wheelY < 0) this.moveIndex(-1);
        if (TouchInput.isCancelled()) { this.onCancel(); return; }
        if (!TouchInput.isTriggered()) return;
        var x = TouchInput.x, y = TouchInput.y;

        // Iconos de bolsillo
        var px = this._pocketIcons.x, py = this._pocketIcons.y;
        if (y >= py && y <= py + 32 * g.ky && x >= px) {
            var pi = Math.floor((x - px) / (22 * g.kx));
            if (pi >= 0 && pi < POCKETS.length && pi !== this._pocket) { this.setPocket(pi); return; }
        }
        // Filas de la lista
        var lx = g.listX * g.kx, ly = g.listY * g.ky;
        if (x >= lx && x <= lx + g.listW * g.kx && y >= ly && y < ly + g.rows * g.rowH * g.ky) {
            var idx = this.top() + Math.floor((y - ly) / (g.rowH * g.ky));
            if (idx >= 0 && idx < this.list().length) {
                if (idx === this.index()) this.onOk();
                else { memory.index[this._pocket] = idx; SoundManager.playCursor(); this.refresh(); }
            }
        }
    };

    Scene_PMZBagEss.prototype.moveIndex = function (d) {
        var n = this.list().length;
        if (n === 0) return;
        var i = this.index(), ni = Math.max(0, Math.min(n - 1, i + d));
        if (ni === i) return;
        this._msg = '';
        memory.index[this._pocket] = ni;
        SoundManager.playCursor();
        this.refresh();
    };

    Scene_PMZBagEss.prototype.changePocket = function (d) {
        this.setPocket((this._pocket + d + POCKETS.length) % POCKETS.length);
    };

    Scene_PMZBagEss.prototype.setPocket = function (p) {
        this._pocket = p;
        this._msg = '';
        memory.pocket = p;
        SoundManager.playCursor();
        this.applyPocketPics();   // marca _dirty: se redibuja al cargar
    };

    Scene_PMZBagEss.prototype.onOk = function () {
        var e = this.currentEntry();
        if (!e) { SoundManager.playBuzzer(); return; }
        if (typeof API.onItemOk === 'function') {          // gancho propio del usuario
            SoundManager.playOk();
            try { API.onItemOk(e, this); } catch (err) { console.error(LOG + 'onItemOk:', err); }
            return;
        }
        if (this._demo || !pmzOk() || !pmzCan('Items.useItem')) {
            SoundManager.playBuzzer();
            return;
        }
        this.useEntry(e);
    };

    Scene_PMZBagEss.prototype.onCancel = function () {
        SoundManager.playCancel();
        try { if ($gameTemp) $gameTemp._pmzPartyRefresh = true; } catch (e) { /* sin $gameTemp */ }
        this.popScene();
    };

    // ------------------------------------------------------------------
    // Uso de objetos (replica de Scene_PMZ_Bag, sin depender de PMZ_Menu)
    // ------------------------------------------------------------------
    Scene_PMZBagEss.prototype.showMessage = function (text) {
        this._msg = String(text || '');
        this._msgTimer = 240;
        if (this._g) this.refreshText();
    };

    Scene_PMZBagEss.prototype.updateMessage = function () {
        if (this._msg && --this._msgTimer <= 0) {
            this._msg = '';
            this.refreshText();
        }
    };

    Scene_PMZBagEss.prototype.onIconLoaded = function (key) {
        var n = this._iconRetry[key] = (this._iconRetry[key] || 0) + 1;
        if (n <= 3) this._iconsPending = true;   // limite: evita redibujar sin fin
    };

    Scene_PMZBagEss.prototype.reloadItems = function () {
        var data = fetchItems();
        this._demo = data.demo;
        this._lists = buildPockets(data.items);
        this.refresh();
    };

    Scene_PMZBagEss.prototype.useEntry = function (e) {
        var data = e.data || pmzLookup(e.key);
        if (!data) { SoundManager.playBuzzer(); return; }
        var t = data.type;

        if (t === 'field' && (data.effect === 'repel' || data.effect === 'escape')) {
            this.useField(e, data);
        } else if (t === 'medicine' || t === 'evolution' || t === 'ball' || t === 'field' ||
                   t === 'tm' || t === 'hm') {
            this.startTarget(e, 'use');
        } else if (t === 'hold' || t === 'megastone') {
            if (pmzCan('HoldItems.equip')) this.startTarget(e, 'equip');
            else SoundManager.playBuzzer();
        } else if (t === 'battle') {
            SoundManager.playBuzzer();
            this.showMessage('Solo usable en combate.');
        } else {
            SoundManager.playBuzzer();
        }
    };

    /** Repelente / Cuerda Huida: se usan sin elegir Pokemon. */
    Scene_PMZBagEss.prototype.useField = function (e, data) {
        var res = null;
        try { res = PMZ.Items.useItem(e.key, null); } catch (err) { console.error(LOG + 'useItem:', err); }
        if (res && res.success) {
            SoundManager.playOk();
            this.showMessage(res.msg || '');
            this.reloadItems();
            if (data.effect === 'escape') this._escapeTimer = 30;
        } else {
            SoundManager.playBuzzer();
            if (res && res.msg) this.showMessage(res.msg);
        }
    };

    /** Cuerda Huida: cura, vuelve al ultimo Centro Pokemon y sale al mapa. */
    Scene_PMZBagEss.prototype.escapeToCenter = function () {
        try {
            if (pmzCan('Party.healAll')) PMZ.Party.healAll();
            var c = $gamePMZ.lastPokeCenter ? $gamePMZ.lastPokeCenter() : null;
            if (c) $gamePlayer.reserveTransfer(c.mapId, c.x, c.y, 2);
        } catch (err) { console.error(LOG + 'cuerda huida:', err); }
        SceneManager.clearStack();
        SceneManager.goto(Scene_Map);
    };

    // --- Seleccion de Pokemon ---------------------------------------
    Scene_PMZBagEss.prototype.startTarget = function (e, kind) {
        this._party = pmzParty();
        if (this._party.length === 0) {
            SoundManager.playBuzzer();
            this.showMessage('No tienes ning\u00fan Pok\u00e9mon.');
            return;
        }
        this._target = { entry: e, kind: kind, index: 0, msg: '' };
        this._mode = 'target';
        this._targetRetry = {};
        SoundManager.playOk();
        this.drawTarget();
    };

    Scene_PMZBagEss.prototype.endTarget = function () {
        this._mode = 'list';
        this._target = null;
        this._panel.visible = false;
        this._panel.bitmap.clear();
    };

    Scene_PMZBagEss.prototype.moveTarget = function (d) {
        var n = this._party.length;
        if (n === 0) return;
        this._target.index = (this._target.index + d + n) % n;
        this._target.msg = '';
        SoundManager.playCursor();
        this.drawTarget();
    };

    Scene_PMZBagEss.prototype.updateTarget = function () {
        if (!this._target) { this.endTarget(); return; }
        if (Input.isRepeated('down') || TouchInput.wheelY > 0) this.moveTarget(1);
        else if (Input.isRepeated('up') || TouchInput.wheelY < 0) this.moveTarget(-1);
        else if (Input.isTriggered('ok')) this.confirmTarget();
        else if (Input.isTriggered('cancel') || TouchInput.isCancelled()) {
            SoundManager.playCancel();
            this.endTarget();
        } else if (TouchInput.isTriggered()) this.touchTarget();
        if (this._targetIconsPending && this._mode === 'target') {
            this._targetIconsPending = false;
            this.drawTarget();
        }
    };

    Scene_PMZBagEss.prototype.touchTarget = function () {
        var tg = this._tg;
        if (!tg) return;
        var x = TouchInput.x, y = TouchInput.y;
        if (x < tg.px || x > tg.px + tg.pw) return;
        var i = Math.floor((y - tg.py - tg.hh) / tg.rh);
        if (i < 0 || i >= this._party.length) return;
        if (i === this._target.index) this.confirmTarget();
        else { this._target.index = i; this._target.msg = ''; SoundManager.playCursor(); this.drawTarget(); }
    };

    Scene_PMZBagEss.prototype.confirmTarget = function () {
        var t = this._target, pk = this._party[t.index], e = t.entry, res = null;
        if (!pk) { SoundManager.playBuzzer(); return; }

        if (t.kind === 'equip') {
            var ok = false;
            try { ok = PMZ.HoldItems.equip(pk, e.key); } catch (err) { console.error(LOG + 'equip:', err); }
            if (ok) {
                SoundManager.playOk();
                this.endTarget();
                this.showMessage('Equipado: ' + e.name);
                this.reloadItems();
            } else {
                SoundManager.playBuzzer();
                var can = true;
                try { can = PMZ.HoldItems.canEquip(pk); } catch (err2) { can = true; }
                t.msg = can ? 'No se puede equipar.' : '\u00a1Slots llenos! Desequipa primero.';
                this.drawTarget();
            }
            return;
        }

        try { res = PMZ.Items.useItem(e.key, pk); } catch (err3) { console.error(LOG + 'useItem:', err3); }
        if (res && res.success) {
            SoundManager.playOk();
            this.endTarget();
            this.showMessage(res.msg || '');
            this.reloadItems();
            try { $gameTemp._pmzPartyRefresh = true; } catch (err4) { /* sin $gameTemp */ }
            if (res.evolved) {
                setTimeout(function () {
                    try { $gameTemp._pmzEvolutionMsg = pk.name + ' evoluciono!'; } catch (x) { /* nada */ }
                }, 100);
            } else if (res.needReplace) {
                if (typeof Scene_PMZ_MoveLearn !== 'undefined') {
                    setTimeout(function () { SceneManager.push(Scene_PMZ_MoveLearn); }, 80);
                } else {
                    this.showMessage('\u00bfOlvidar un movimiento? Requiere la pantalla de PMZ_Menu (Scene_PMZ_MoveLearn).');
                }
            }
        } else {
            SoundManager.playBuzzer();
            t.msg = (res && res.msg) ? res.msg : 'No tendr\u00eda efecto.';
            this.drawTarget();
        }
    };

    // --- Dibujo del panel de equipo -----------------------------------
    function pkIsEgg(pk) { try { return !!PMZ.Pokemon.isEgg(pk); } catch (e) { return false; } }
    function pkIsFainted(pk) {
        try { return !!PMZ.Pokemon.isFainted(pk); } catch (e) { return !!(pk && pk.currentHp <= 0); }
    }

    Scene_PMZBagEss.prototype.drawTarget = function () {
        var g = this._g, t = this._target;
        if (!g || !t) return;
        var self = this, bmp = this._panel.bitmap, party = this._party;
        bmp.clear();
        this._panel.visible = true;
        bmp.fontFace = (typeof $gameSystem !== 'undefined' && $gameSystem.mainFontFace)
            ? $gameSystem.mainFontFace() : 'sans-serif';
        var off = Math.max(1, Math.round(g.kx));

        var px = Math.round(180 * g.kx), py = Math.round(16 * g.ky), pw = Math.round(324 * g.kx);
        var hh = Math.round(28 * g.ky), rh = Math.round(40 * g.ky), fh = Math.round(24 * g.ky);
        var ph = hh + rh * 6 + fh;
        this._tg = { px: px, py: py, pw: pw, hh: hh, rh: rh };

        bmp.fillRect(px, py, pw, ph, 'rgba(20, 28, 44, 0.95)');
        bmp.strokeRect(px, py, pw, ph, '#e8e8e8');
        var verb = t.kind === 'equip' ? 'Equipar ' : 'Usar ';
        drawT(bmp, verb + t.entry.name + ' en...', px + 8 * g.kx, py, pw - 16 * g.kx, hh,
            'left', '#f8f8f8', '#000000', 18 * g.ky, off);

        for (var i = 0; i < party.length && i < 6; i++) {
            var pk = party[i], ry = py + hh + i * rh;
            if (i === t.index) bmp.fillRect(px + 4 * g.kx, ry, pw - 8 * g.kx, rh - 2, 'rgba(90, 150, 230, 0.55)');
            var isz = Math.round(32 * g.ky), ix = px + 10 * g.kx, iy = ry + (rh - isz) / 2;
            var tx = ix + isz + 8 * g.kx, tw = pw - (tx - px) - 10 * g.kx;

            if (pkIsEgg(pk)) {
                drawT(bmp, 'Huevo', tx, ry, tw, rh, 'left', '#f8d030', '#000000', 18 * g.ky, off);
                continue;
            }
            try {
                PMZ.Icons.drawIcon(bmp, pk.id, Math.round(ix), Math.round(iy), isz, isz,
                    (pk._formSuffix || pk._megaForm || ''),
                    function () {
                        var k = pk.id, n = self._targetRetry[k] = (self._targetRetry[k] || 0) + 1;
                        if (n <= 3) self._targetIconsPending = true;
                    });
            } catch (err) { /* sin icono de Pokemon */ }

            var fainted = pkIsFainted(pk);
            var lv = 'Nv' + pk.level;
            try { if (PMZ.Config.isStatEvolution()) lv = '???'; } catch (err2) { /* normal */ }
            drawT(bmp, String(pk.nickname || pk.name || '???'), tx, ry - 6 * g.ky, tw - 70 * g.kx, rh * 0.7,
                'left', '#ffffff', '#000000', 17 * g.ky, off);
            drawT(bmp, lv, tx, ry - 6 * g.ky, tw, rh * 0.7, 'right',
                fainted ? '#f85858' : '#f8d030', '#000000', 15 * g.ky, off);

            // Barra de PS
            var bx = tx, by = ry + rh * 0.62, bw = 120 * g.kx, bh = Math.max(3, Math.round(6 * g.ky));
            var ratio = pk.maxHp > 0 ? Math.max(0, Math.min(1, pk.currentHp / pk.maxHp)) : 0;
            bmp.fillRect(bx, by, bw, bh, '#303040');
            bmp.fillRect(bx, by, Math.round(bw * ratio), bh,
                ratio > 0.5 ? '#48d048' : (ratio > 0.2 ? '#f0c828' : '#f04830'));
            drawT(bmp, pk.currentHp + '/' + pk.maxHp, bx + bw + 8 * g.kx, by - 8 * g.ky, 80 * g.kx, 20 * g.ky,
                'left', '#d0d0d0', '#000000', 13 * g.ky, off);
            if (fainted) {
                drawT(bmp, 'KO', tx, by - 8 * g.ky, tw, 20 * g.ky, 'right', '#f85858', '#000000', 13 * g.ky, off);
            } else if (pk.status) {
                drawT(bmp, String(pk.status).toUpperCase(), tx, by - 8 * g.ky, tw, 20 * g.ky,
                    'right', '#f8a030', '#000000', 13 * g.ky, off);
            }
        }

        if (t.msg) {
            drawT(bmp, t.msg, px + 8 * g.kx, py + hh + rh * 6, pw - 16 * g.kx, fh,
                'left', '#ffb0a0', '#000000', 15 * g.ky, off);
        }
    };

    // ==================================================================
    // API publica y comando de plugin (no se parchea nada ajeno)
    // ==================================================================
    var API = {
        open: function () { SceneManager.push(Scene_PMZBagEss); },
        setItemsProvider: function (fn) { provider = fn; },
        setIconProvider: function (fn) { iconProvider = fn; },
        onItemOk: null,
        isConnected: function () { return pmzOk() && bool('autoConnect', true); },
        refresh: function () {
            var s = SceneManager._scene;
            if (s instanceof Scene_PMZBagEss && s._g) s.reloadItems();
        },
        POCKETS: POCKETS,
        Scene: Scene_PMZBagEss
    };
    window.PMZ_BagLayout = API;
    window.Scene_PMZBagEss = Scene_PMZBagEss;

    if (typeof PluginManager.registerCommand === 'function') {
        PluginManager.registerCommand(PLUGIN_NAME, 'open', function () { API.open(); });
    }

    // Opcional (desactivado por defecto): abrir esta escena cuando el juego
    // pida Scene_PMZ_Bag. Solo envuelve SceneManager.push/goto; no toca
    // ninguna clase ni archivo de otros plugins.
    function swap(sceneClass) {
        if (bool('replaceMenuBag', true) && typeof Scene_PMZ_Bag !== 'undefined' &&
            sceneClass === Scene_PMZ_Bag) return Scene_PMZBagEss;
        return sceneClass;
    }
    var _push = SceneManager.push;
    SceneManager.push = function (sceneClass) {
        return _push.call(this, swap(sceneClass));
    };
    var _goto = SceneManager.goto;
    SceneManager.goto = function (sceneClass) {
        return _goto.call(this, swap(sceneClass));
    };
})();
