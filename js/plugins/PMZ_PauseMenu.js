//=============================================================================
// PMZ_PauseMenu.js
// Menu de pausa modular estilo Pokemon (port de "Modular Pause Menu")
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.0.0 Menu de pausa modular estilo Pokemon. Independiente, con entradas configurables.
 * @author PMZ Team (port del script original de Luka S.J.)
 *
 * @help
 * ============================================================================
 * PMZ_PauseMenu - Menu de pausa modular
 * ============================================================================
 * Reemplaza el menu de pausa de RPG Maker MZ (tecla Esc / X / clic derecho /
 * evento "Abrir menu") por un menu lateral animado con entradas configurables.
 *
 * Es independiente: no necesita PMZ_Core ni PMZ_Menu. Las entradas que abren
 * escenas de otros plugins (Scene_PMZ_Party, Scene_PMZ_Bag...) solo aparecen
 * si esa escena existe en el juego.
 *
 * Para activarlo/desactivarlo:
 *  - Parametro "Activar menu" (o el interruptor de plugins del editor).
 *  - Durante el juego: comando de plugin "Activar / desactivar menu".
 *
 * ----------------------------------------------------------------------------
 * ORDEN DE PLUGINS
 * ----------------------------------------------------------------------------
 * Colocalo DEBAJO de PMZ_Core y PMZ_Menu en el administrador de plugins.
 * Si otro plugin tambien sobrescribe Scene_Map.callMenu, gana el que se
 * cargue al final.
 *
 * ----------------------------------------------------------------------------
 * GRAFICOS (todos opcionales)
 * ----------------------------------------------------------------------------
 * Carpeta por defecto: img/pictures/PauseMenu/   (cambiable en parametros)
 *
 *  bg.png           Fondo a pantalla completa (se estira al tamano del juego).
 *  sel.png          Boton de entrada con 2 frames lado a lado:
 *                   [normal | seleccionado]. Alto = alto del boton.
 *  scrollbar_bg.png Riel de la barra de scroll.
 *  scrollbar_kn.png Cursor de la barra (16 px de ancho, minimo 16x16).
 *  panorama.png     Imagen que se desplaza en bucle.
 *  partyBar.png     Barra de fondo del panel de informacion (izquierda).
 *
 * Iconos de entradas: 48x48 (se usa la esquina superior izquierda).
 * Se buscan, en este orden, en: la carpeta de iconos (por defecto
 * img/pictures/PauseMenu/icons/), la carpeta de graficos, su subcarpeta
 * icons/ o Icons/, img/pictures/ e img/icons/.
 * En modo prueba (NW.js) no importan mayusculas/minusculas.
 *  Ej.: menuPokedex.png, menuPokemon.png, menuBag.png, menuTrainer.png,
 *       menuSave.png, menuOptions.png, menuDebug.png, menuPokegear.png
 * Si un icono no se encuentra, la consola (F8) indica que rutas se
 * probaron y que archivos hay en la carpeta.
 *
 * ----------------------------------------------------------------------------
 * ESCALADO
 * ----------------------------------------------------------------------------
 *  - Escala del menu (%): 100 = tamano original; 150 = una vez y media.
 *  - Ajustar a la resolucion: multiplica ademas por (alto de pantalla /
 *    alto de referencia). Con 816x624 y referencia 384 el menu sale x1.625.
 *  - Escalado nitido: ideal para pixel art (sin suavizado).
 *  Todo (botones, iconos, texto, margenes, barra de scroll, panel) se
 *  redibuja al tamano final, asi el texto no se ve borroso.
 *
 * Si falta alguna imagen se dibuja un reemplazo simple por codigo, asi que el
 * menu funciona aunque todavia no tengas los graficos.
 *
 * Nota: si usas "Cifrar imagenes" al desplegar, no se puede comprobar si un
 * archivo existe; en ese caso asegurate de incluir todos los graficos o deja
 * vacios los nombres que no uses.
 *
 * ----------------------------------------------------------------------------
 * AUDIO
 * ----------------------------------------------------------------------------
 * Elige los SE en los parametros (carpeta audio/se/). Si dejas uno vacio se
 * usa el sonido de sistema de MZ (Ok / Cursor / Cancelar).
 *
 * ----------------------------------------------------------------------------
 * ENTRADAS DEL MENU
 * ----------------------------------------------------------------------------
 * Se editan en el parametro "Entradas del menu". Cada entrada tiene:
 *  - Referencia: identificador unico (POKEDEX, BAG...). Se usa en comandos.
 *  - Texto: nombre mostrado. Acepta \PN (nombre del entrenador = lider del
 *    grupo), \N[n], \V[n] y \G.
 *  - Icono: nombre del archivo (sin .png) en la carpeta de iconos.
 *  - Activada: apaga una entrada sin borrarla.
 *  - Accion:
 *      Abrir escena -> nombre de la clase, ej. Scene_PMZ_Bag
 *      Evento comun -> ID del evento comun (cierra el menu y lo ejecuta)
 *      Script JS    -> codigo; "menu" es la escena del menu.
 *  - Interruptor: si es > 0, la entrada solo aparece con ese interruptor ON.
 *  - Condicion JS: expresion que debe dar true para mostrar la entrada.
 *    Ej.: $gamePMZ.party().length > 0
 *
 * ----------------------------------------------------------------------------
 * PANEL DE INFORMACION (izquierda)
 * ----------------------------------------------------------------------------
 * El parametro "Lineas del panel" muestra barras con texto (acepta \V[n],
 * \N[n]). Util para Zona Safari / Concurso:  Pasos: \V[10]/600
 *
 * ----------------------------------------------------------------------------
 * API PARA OTROS PLUGINS / SCRIPTS (equivalente al ModularMenu de Ruby)
 * ----------------------------------------------------------------------------
 *  ModularMenu.addEntry("REF", "Texto", "iconoSinExtension", function(menu) {
 *      // codigo al seleccionar la entrada
 *  }, { index: 2, condition: function() { return true; } });
 *
 *  ModularMenu.addCondition("REF", function() { return $gameSwitches.value(5); });
 *  ModularMenu.removeEntry("REF");
 *  ModularMenu.addInfoLine(function() { return "Pasos: " + $gameVariables.value(10); });
 *
 * Dentro de una entrada, "menu" ofrece:
 *  menu.pushScene(Scene_Xxx)  Abre otra escena y vuelve al menu al salir.
 *  menu.requestClose()        Cierra el menu (con animacion).
 *  menu.refresh()             Vuelve a evaluar entradas visibles.
 *
 * Ejemplo (salir de la Zona Safari, script JS en una entrada):
 *  if (confirm("Salir del juego Safari?")) { $gameSwitches.setValue(20, true);
 *  menu.requestClose(); }
 *
 * ============================================================================
 *
 * @command open
 * @text Abrir menu
 * @desc Abre el menu de pausa desde un evento.
 *
 * @command setEnabled
 * @text Activar / desactivar menu
 * @desc Activa o desactiva este menu en la partida (se guarda en la partida).
 * @arg enabled
 * @text Activado
 * @type boolean
 * @on Activar
 * @off Desactivar
 * @default true
 *
 * @command setEntryVisible
 * @text Mostrar / ocultar entrada
 * @desc Oculta o muestra una entrada por su referencia (se guarda en la partida).
 * @arg ref
 * @text Referencia
 * @type string
 * @default POKEDEX
 * @arg visible
 * @text Visible
 * @type boolean
 * @on Mostrar
 * @off Ocultar
 * @default true
 *
 * @param enabled
 * @text Activar menu
 * @desc Si esta desactivado, se usa el menu normal de MZ.
 * @type boolean
 * @on Activado
 * @off Desactivado
 * @default true
 *
 * @param entries
 * @text Entradas del menu
 * @desc Lista ordenada de entradas del menu.
 * @type struct<MenuEntry>[]
 * @default ["{\"ref\":\"POKEDEX\",\"name\":\"Pokédex\",\"icon\":\"menuPokedex\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_PMZ_Pokedex\",\"switchId\":\"0\",\"condition\":\"\"}","{\"ref\":\"POKEMON\",\"name\":\"Pokémon\",\"icon\":\"menuPokemon\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_PMZ_Party\",\"switchId\":\"0\",\"condition\":\"$gamePMZ.party().length > 0\"}","{\"ref\":\"BAG\",\"name\":\"Mochila\",\"icon\":\"menuBag\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_PMZ_Bag\",\"switchId\":\"0\",\"condition\":\"\"}","{\"ref\":\"POKEGEAR\",\"name\":\"Pokégear\",\"icon\":\"menuPokegear\",\"enabled\":\"false\",\"action\":\"scene\",\"value\":\"Scene_PMZ_Pokegear\",\"switchId\":\"0\",\"condition\":\"\"}","{\"ref\":\"TRAINER\",\"name\":\"\\\\PN\",\"icon\":\"menuTrainer\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_PMZ_TrainerCard\",\"switchId\":\"0\",\"condition\":\"\"}","{\"ref\":\"SAVE\",\"name\":\"Guardar\",\"icon\":\"menuSave\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_Save\",\"switchId\":\"0\",\"condition\":\"$gameSystem.isSaveEnabled()\"}","{\"ref\":\"OPTIONS\",\"name\":\"Opciones\",\"icon\":\"menuOptions\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_Options\",\"switchId\":\"0\",\"condition\":\"\"}","{\"ref\":\"DEBUG\",\"name\":\"Debug\",\"icon\":\"menuDebug\",\"enabled\":\"true\",\"action\":\"scene\",\"value\":\"Scene_Debug\",\"switchId\":\"0\",\"condition\":\"$gameTemp.isPlaytest()\"}"]
 *
 * @param graphicsFolder
 * @text [Graficos] Carpeta
 * @desc Carpeta con los graficos del menu (relativa a la raiz del juego).
 * @type string
 * @default img/pictures/PauseMenu/
 *
 * @param iconFolder
 * @text [Graficos] Carpeta de iconos
 * @desc Carpeta con los iconos de las entradas (48x48).
 * @type string
 * @default img/pictures/PauseMenu/Icons/
 *
 * @param bgImage
 * @text [Graficos] Fondo
 * @desc Nombre del archivo (sin .png). Vacio = fondo generado.
 * @type string
 * @default bg
 *
 * @param selImage
 * @text [Graficos] Boton (2 frames)
 * @desc Nombre del archivo (sin .png). Vacio = boton generado.
 * @type string
 * @default sel
 *
 * @param trackImage
 * @text [Graficos] Riel de scroll
 * @desc Nombre del archivo (sin .png). Vacio = riel generado.
 * @type string
 * @default 
 *
 * @param knobImage
 * @text [Graficos] Cursor de scroll
 * @desc Nombre del archivo (sin .png). Vacio = cursor generado.
 * @type string
 * @default 
 *
 * @param panoramaImage
 * @text [Graficos] Panorama
 * @desc Nombre del archivo (sin .png). Vacio = sin panorama.
 * @type string
 * @default 
 *
 * @param infoBarImage
 * @text [Graficos] Barra de info
 * @desc Nombre del archivo (sin .png). Vacio = barra generada.
 * @type string
 * @default 
 *
 * @param panoramaSpeed
 * @text [Diseno] Velocidad panorama
 * @desc Pixeles por fotograma (puede ser negativo).
 * @type number
 * @min -20
 * @decimals 1
 * @default 1
 *
 * @param visibleCount
 * @text [Diseno] Entradas visibles
 * @desc Cuantas entradas se ven a la vez antes de hacer scroll.
 * @type number
 * @min 1
 * @max 12
 * @default 4
 *
 * @param spacing
 * @text [Diseno] Separacion
 * @desc Pixeles entre entradas.
 * @type number
 * @min 0
 * @default 12
 *
 * @param offsetX
 * @text [Diseno] Margen derecho
 * @desc Distancia entre las entradas y el borde derecho.
 * @type number
 * @min 0
 * @default 52
 *
 * @param offsetY
 * @text [Diseno] Desplazamiento vertical
 * @desc Mueve la lista hacia abajo (+) o arriba (-).
 * @type number
 * @min -999
 * @default 0
 *
 * @param menuScale
 * @text [Escala] Escala del menu (%)
 * @desc 100 = tamano original. Escala botones, iconos, letra, margenes, barra de scroll y panel.
 * @type number
 * @min 25
 * @max 600
 * @default 100
 *
 * @param autoScale
 * @text [Escala] Ajustar a la resolucion
 * @desc Multiplica la escala por (alto de pantalla / alto de referencia). Se combina con la escala (%).
 * @type boolean
 * @on Automatico
 * @off Manual
 * @default false
 *
 * @param autoRefHeight
 * @text [Escala] Alto de referencia
 * @desc Alto para el que se hicieron los graficos (384 = Essentials 512x384).
 * @type number
 * @min 100
 * @default 384
 *
 * @param sharpScaling
 * @text [Escala] Escalado nitido (pixel art)
 * @desc Sin suavizado al ampliar los graficos. Desactivalo si tus graficos son de alta resolucion.
 * @type boolean
 * @on Nitido
 * @off Suavizado
 * @default true
 *
 * @param iconSize
 * @text [Diseno] Tamano de icono (original)
 * @type number
 * @min 8
 * @default 48
 *
 * @param fontSize
 * @text [Diseno] Tamano de letra
 * @type number
 * @min 8
 * @default 22
 *
 * @param infoLines
 * @text Lineas del panel
 * @desc Cada linea es una barra en el panel izquierdo. Acepta \V[n] y \N[n].
 * @type string[]
 * @default []
 *
 * @param seOpen
 * @text [Audio] Abrir menu
 * @desc Vacio = sonido Ok del sistema.
 * @type file
 * @dir audio/se/
 * @require 1
 *
 * @param seClose
 * @text [Audio] Cerrar menu
 * @desc Vacio = sonido Cancelar del sistema.
 * @type file
 * @dir audio/se/
 * @require 1
 *
 * @param seCursor
 * @text [Audio] Mover cursor
 * @desc Vacio = sonido Cursor del sistema.
 * @type file
 * @dir audio/se/
 * @require 1
 *
 * @param seOk
 * @text [Audio] Elegir entrada
 * @desc Vacio = sonido Ok del sistema.
 * @type file
 * @dir audio/se/
 * @require 1
 *
 * @param seVolume
 * @text [Audio] Volumen
 * @type number
 * @min 0
 * @max 100
 * @default 80
 *
 * @param sePitch
 * @text [Audio] Tono
 * @type number
 * @min 50
 * @max 150
 * @default 100
 */

/*~struct~MenuEntry:
 * @param ref
 * @text Referencia
 * @desc Identificador unico (ej. POKEDEX).
 * @type string
 * @default NUEVA
 *
 * @param name
 * @text Texto
 * @desc Nombre mostrado. Acepta \PN, \N[n], \V[n].
 * @type string
 * @default Nueva
 *
 * @param icon
 * @text Icono
 * @desc Archivo (sin .png) en la carpeta de iconos.
 * @type string
 *
 * @param enabled
 * @text Activada
 * @type boolean
 * @on Si
 * @off No
 * @default true
 *
 * @param action
 * @text Accion
 * @type select
 * @option Abrir escena
 * @value scene
 * @option Evento comun
 * @value commonEvent
 * @option Script JS
 * @value script
 * @default scene
 *
 * @param value
 * @text Valor de la accion
 * @desc Escena: nombre de clase. Evento comun: ID. Script: codigo JS.
 * @type string
 *
 * @param switchId
 * @text Interruptor requerido
 * @desc 0 = ninguno.
 * @type switch
 * @default 0
 *
 * @param condition
 * @text Condicion JS
 * @desc Expresion que debe dar true para mostrar la entrada. Vacio = siempre.
 * @type string
 */

(() => {
    "use strict";

    //=========================================================================
    // Parametros
    //=========================================================================
    const PLUGIN_NAME = (() => {
        const s = document.currentScript;
        if (s && s.src) {
            const m = s.src.match(/([^\/\\]+)\.js(?:\?.*)?$/);
            if (m) return decodeURIComponent(m[1]);
        }
        return "PMZ_PauseMenu";
    })();
    const P = PluginManager.parameters(PLUGIN_NAME);

    function toBool(v, d) { return (v === undefined || v === "") ? d : String(v) === "true"; }
    function toInt(v, d) { const n = parseInt(v, 10); return isNaN(n) ? d : n; }
    function toNum(v, d) { const n = parseFloat(v); return isNaN(n) ? d : n; }
    function toFolder(v, d) {
        let f = String(v === undefined ? d : v).trim().replace(/\\/g, "/");
        if (f && !f.endsWith("/")) f += "/";
        return f;
    }
    function parseJSON(v, d) { try { return JSON.parse(v); } catch (e) { return d; } }

    const CFG = {
        enabled: toBool(P.enabled, true),
        graphicsFolder: toFolder(P.graphicsFolder, "img/pictures/PauseMenu/"),
        iconFolder: toFolder(P.iconFolder, "img/pictures/PauseMenu/Icons/"),
        bgImage: String(P.bgImage === undefined ? "bg" : P.bgImage).trim(),
        selImage: String(P.selImage === undefined ? "sel" : P.selImage).trim(),
        trackImage: String(P.trackImage === undefined ? "" : P.trackImage).trim(),
        knobImage: String(P.knobImage === undefined ? "" : P.knobImage).trim(),
        panoramaImage: String(P.panoramaImage === undefined ? "" : P.panoramaImage).trim(),
        infoBarImage: String(P.infoBarImage === undefined ? "" : P.infoBarImage).trim(),
        panoramaSpeed: toNum(P.panoramaSpeed, 1),
        visibleCount: Math.max(1, toInt(P.visibleCount, 4)),
        spacing: Math.max(0, toInt(P.spacing, 12)),
        offsetX: Math.max(0, toInt(P.offsetX, 52)),
        offsetY: toInt(P.offsetY, 0),
        iconSize: Math.max(8, toInt(P.iconSize, 48)),
        menuScale: Math.max(25, toNum(P.menuScale, 100)),
        autoScale: toBool(P.autoScale, false),
        autoRefHeight: Math.max(100, toNum(P.autoRefHeight, 384)),
        sharpScaling: toBool(P.sharpScaling, true),
        fontSize: Math.max(8, toInt(P.fontSize, 22)),
        infoLines: parseJSON(P.infoLines, []),
        seOpen: String(P.seOpen || ""),
        seClose: String(P.seClose || ""),
        seCursor: String(P.seCursor || ""),
        seOk: String(P.seOk || ""),
        seVolume: toInt(P.seVolume, 80),
        sePitch: toInt(P.sePitch, 100)
    };

    //=========================================================================
    // Utilidades
    //=========================================================================
    function trainerName() {
        const leader = $gameParty && $gameParty.leader();
        if (leader) return leader.name();
        const a = $gameActors && $gameActors.actor(1);
        return a ? a.name() : "";
    }

    function expandText(t) {
        t = String(t === undefined || t === null ? "" : t);
        t = t.replace(/\\PN/gi, () => trainerName());
        t = t.replace(/\\V\[(\d+)\]/gi, (_, n) => String($gameVariables.value(Number(n))));
        t = t.replace(/\\N\[(\d+)\]/gi, (_, n) => {
            const a = $gameActors.actor(Number(n));
            return a ? a.name() : "";
        });
        t = t.replace(/\\G/g, TextManager.currencyUnit);
        return t;
    }

    function resolveClass(name) {
        name = String(name || "").trim();
        if (!/^[A-Za-z_$][\w$]*$/.test(name)) return null;
        if (typeof window[name] === "function") return window[name];
        try {
            // Alcanza tambien clases declaradas con class/let/const a nivel global
            const c = new Function("return typeof " + name + " !== 'undefined' ? " + name + " : null;")();
            return typeof c === "function" ? c : null;
        } catch (e) {
            return null;
        }
    }

    function playSE(kind) {
        const map = { open: CFG.seOpen, close: CFG.seClose, cursor: CFG.seCursor, ok: CFG.seOk };
        const name = map[kind];
        if (name) {
            AudioManager.playSe({ name: name, volume: CFG.seVolume, pitch: CFG.sePitch, pan: 0 });
            return;
        }
        if (kind === "cursor") SoundManager.playCursor();
        else if (kind === "close") SoundManager.playCancel();
        else SoundManager.playOk();
    }

    function sysState() {
        if (!$gameSystem._pmzPauseMenu) $gameSystem._pmzPauseMenu = { enabled: true, hidden: {} };
        return $gameSystem._pmzPauseMenu;
    }

    // ---- Busqueda de imagenes -------------------------------------------------
    // Evita el error fatal de MZ al faltar un PNG y busca en varias carpetas.
    const _dirCache = {};
    const _urlCache = {};
    const _warned = {};

    // Lista una carpeta (solo NW.js). null = no se puede listar; [] = no existe.
    function listDir(folder) {
        if (folder in _dirCache) return _dirCache[folder];
        let files = null;
        try {
            if (Utils.isNwjs()) {
                const fs = require("fs"), path = require("path");
                const base = path.dirname(process.mainModule.filename);
                files = fs.readdirSync(path.join(base, folder));
            }
        } catch (e) {
            files = (e && e.code === "ENOENT") ? [] : null;
        }
        _dirCache[folder] = files;
        return files;
    }

    function probe(url) {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }

    function uniq(arr) { return arr.filter((v, i) => v && arr.indexOf(v) === i); }

    // Devuelve una promesa con la URL real del PNG, o null si no existe
    function findImageUrl(folders, name) {
        name = String(name || "").trim().replace(/\.png$/i, "");
        if (!name) return Promise.resolve(null);
        folders = uniq(folders);
        const key = folders.join("|") + "#" + name;
        if (key in _urlCache) return Promise.resolve(_urlCache[key]);
        const done = url => { _urlCache[key] = url; return url; };

        // Con imagenes cifradas no se puede comprobar: se asume que existe
        if (Utils.hasEncryptedImages()) return Promise.resolve(done(folders[0] + name + ".png"));

        // 1) Listado de carpeta (NW.js): ignora mayusculas/minusculas
        const wanted = (name + ".png").toLowerCase();
        for (const f of folders) {
            const files = listDir(f);
            const hit = files && files.find(fn => fn.toLowerCase() === wanted);
            if (hit) return Promise.resolve(done(f + hit));
        }
        if (folders.every(f => listDir(f) !== null)) return Promise.resolve(done(null));

        // 2) Sondeo carpeta por carpeta (navegador)
        const tryNext = i => {
            if (i >= folders.length) return Promise.resolve(done(null));
            const url = folders[i] + name + ".png";
            return probe(url).then(ok => ok ? done(url) : tryNext(i + 1));
        };
        return tryNext(0);
    }

    function loadImage(folders, name) {
        return findImageUrl(folders, name).then(url => url ? ImageManager.loadBitmapFromUrl(url) : null);
    }

    function iconFolders() {
        const g = CFG.graphicsFolder;
        return uniq([CFG.iconFolder, g, g + "icons/", g + "Icons/", "img/pictures/", "img/icons/"]);
    }

    function warnMissingIcon(name, folders) {
        if (!name || _warned[name]) return;
        _warned[name] = true;
        const lines = ["[PMZ_PauseMenu] No se encontro el icono '" + name + ".png'. Carpetas buscadas:"];
        folders.forEach(f => {
            const files = listDir(f);
            let info = "";
            if (files === null) info = " (no se puede listar en este modo)";
            else if (files.length === 0) info = " -> no existe o esta vacia";
            else info = " -> contiene: " + files.slice(0, 15).join(", ") + (files.length > 15 ? ", ..." : "");
            lines.push("  - " + f + info);
        });
        console.warn(lines.join("\n"));
    }

    //=========================================================================
    // ModularMenu (registro de entradas, equivalente al modulo Ruby)
    //=========================================================================
    const ModularMenu = {
        _defs: {},
        _order: [],
        _conditions: {},
        _infoFns: [],
        _lastIndex: 0,
        _returning: false,

        addEntry(ref, name, icon, handler, options) {
            if (typeof handler !== "function") {
                throw new Error("ModularMenu: no hay funcion definida para la entrada " + ref);
            }
            options = options || {};
            this._defs[ref] = { name: name, icon: icon, handler: handler };
            if (typeof options.condition === "function") this._conditions[ref] = options.condition;
            if (!this._order.includes(ref)) {
                const idx = options.index;
                if (typeof idx === "number" && idx >= 0 && idx <= this._order.length) {
                    this._order.splice(idx, 0, ref);
                } else {
                    this._order.push(ref);
                }
            }
        },

        addCondition(ref, fn) {
            if (typeof fn !== "function") {
                throw new Error("ModularMenu: no hay condicion definida para la entrada " + ref);
            }
            this._conditions[ref] = fn;
        },

        removeEntry(ref) {
            delete this._defs[ref];
            delete this._conditions[ref];
            this._order = this._order.filter(r => r !== ref);
        },

        name(ref) { return expandText(this._defs[ref].name); },
        icon(ref) { return String(this._defs[ref].icon || ""); },
        keys() { return this._order.slice(); },

        run(ref, scene) { this._defs[ref].handler.call(scene, scene); },

        isAvailable(ref) {
            if (!this._defs[ref]) return false;
            if (sysState().hidden[ref]) return false;
            const c = this._conditions[ref];
            if (!c) return true;
            try { return !!c(); } catch (e) { return false; }
        },

        availableKeys() { return this._order.filter(r => this.isAvailable(r)); },
        elements() { return this.availableKeys().length; },

        addInfoLine(fn) { if (typeof fn === "function") this._infoFns.push(fn); },

        infoLines() {
            const out = [];
            for (const l of CFG.infoLines) {
                const t = expandText(l);
                if (t) out.push(t);
            }
            for (const fn of this._infoFns) {
                try {
                    const t = fn();
                    if (t) out.push(expandText(t));
                } catch (e) { /* linea ignorada */ }
            }
            return out.slice(0, 6);
        },

        isActive() { return CFG.enabled && sysState().enabled; },

        open() {
            this._returning = false;
            SceneManager.push(Scene_PMZ_PauseMenu);
        }
    };
    window.ModularMenu = ModularMenu;
    window.PMZ = window.PMZ || {};
    window.PMZ.PauseMenu = ModularMenu;

    //=========================================================================
    // Entradas definidas en los parametros
    //=========================================================================
    function makeCondition(d) {
        const sw = toInt(d.switchId, 0);
        const expr = String(d.condition || "").trim();
        const action = d.action || "scene";
        const value = String(d.value || "").trim();
        let fn = null;
        if (expr) {
            try { fn = new Function("return (" + expr + ");"); }
            catch (e) { console.error("[PMZ_PauseMenu] Condicion invalida en " + d.ref + ":", e); }
        }
        return () => {
            if (!toBool(d.enabled, true)) return false;
            if (sw > 0 && !$gameSwitches.value(sw)) return false;
            if (action === "scene" && !resolveClass(value)) return false;
            if (expr) {
                if (!fn) return false;
                try { return !!fn(); } catch (e) { return false; }
            }
            return true;
        };
    }

    function makeHandler(d) {
        const action = d.action || "scene";
        const value = String(d.value || "").trim();
        if (action === "commonEvent") {
            return menu => {
                const id = toInt(value, 0);
                if (id > 0) {
                    $gameTemp.reserveCommonEvent(id);
                    menu.requestClose();
                } else {
                    SoundManager.playBuzzer();
                }
            };
        }
        if (action === "script") {
            let fn = null;
            try { fn = new Function("menu", value); }
            catch (e) { console.error("[PMZ_PauseMenu] Script invalido en " + d.ref + ":", e); }
            return menu => {
                if (!fn) { SoundManager.playBuzzer(); return; }
                try { fn.call(menu, menu); }
                catch (e) { console.error("[PMZ_PauseMenu] Error en script de " + d.ref + ":", e); }
            };
        }
        return menu => {
            const cls = resolveClass(value);
            if (!cls) {
                console.warn("[PMZ_PauseMenu] La escena '" + value + "' no existe.");
                SoundManager.playBuzzer();
                return;
            }
            menu.pushScene(cls);
        };
    }

    parseJSON(P.entries, []).forEach(raw => {
        const d = typeof raw === "string" ? parseJSON(raw, null) : raw;
        if (!d || !d.ref) return;
        ModularMenu.addEntry(d.ref, d.name || d.ref, d.icon || "", makeHandler(d), {
            condition: makeCondition(d)
        });
    });

    //=========================================================================
    // Scene_PMZ_PauseMenu
    //=========================================================================
    function Scene_PMZ_PauseMenu() {
        this.initialize(...arguments);
    }
    Scene_PMZ_PauseMenu.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_PMZ_PauseMenu.prototype.constructor = Scene_PMZ_PauseMenu;
    window.Scene_PMZ_PauseMenu = Scene_PMZ_PauseMenu;

    Scene_PMZ_PauseMenu.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
        this._instant = ModularMenu._returning;   // vuelve de otra escena: sin animacion de entrada
        ModularMenu._returning = false;
        this._phase = this._instant ? "idle" : "opening";
        this._phaseCount = 0;
        this._graceFrames = 3;
        this._closeRequested = false;
        this._assetsLoaded = false;
        this._terminated = false;
        this._assets = {};
        this._icons = {};
        this._entries = [];
        this._items = [];
        this._own = [];
        this._index = ModularMenu._lastIndex || 0;
        this._infoKey = null;
        this._infoTick = 0;
        this._s = this.calcScale();
        this._sc = v => Math.round(v * this._s);
    };

    // --- Carga de recursos --------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.loadAssets();
    };

    Scene_PMZ_PauseMenu.prototype.loadAssets = function() {
        const gf = [CFG.graphicsFolder];
        const jobs = [
            ["bg", CFG.bgImage], ["sel", CFG.selImage], ["track", CFG.trackImage],
            ["knob", CFG.knobImage], ["panorama", CFG.panoramaImage], ["infoBar", CFG.infoBarImage]
        ];
        const tasks = jobs.map(([key, name]) =>
            loadImage(gf, name).then(b => { this._assets[key] = b; })
        );
        tasks.push(this.loadIcons(ModularMenu.keys()));
        Promise.all(tasks)
            .catch(e => console.error("[PMZ_PauseMenu] Error cargando graficos:", e))
            .then(() => { this._assetsLoaded = true; });
    };

    Scene_PMZ_PauseMenu.prototype.loadIcons = function(refs) {
        const folders = iconFolders();
        return Promise.all(refs.map(ref => {
            const name = ModularMenu.icon(ref);
            return loadImage(folders, name).then(b => {
                this._icons[ref] = b;
                if (!b && name) warnMissingIcon(name, folders);
            });
        }));
    };

    Scene_PMZ_PauseMenu.prototype.isReady = function() {
        return this._assetsLoaded && Scene_MenuBase.prototype.isReady.call(this);
    };

    Scene_PMZ_PauseMenu.prototype.createButtons = function() {
        Scene_MenuBase.prototype.createButtons.call(this);
        if (this._cancelButton) this._cancelButton.setClickHandler(this.onCancel.bind(this));
    };

    // --- Construccion de la interfaz -----------------------------------------
    Scene_PMZ_PauseMenu.prototype.start = function() {
        Scene_MenuBase.prototype.start.call(this);
        this.buildUI();
        this.refresh();
        // Mantiene el boton tactil de cancelar por encima
        this.addChild(this._windowLayer);
    };

    Scene_PMZ_PauseMenu.prototype.styleBitmap = function(bmp, size) {
        bmp.fontFace = $gameSystem.mainFontFace();
        bmp.fontSize = size || this._sc(CFG.fontSize);
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "rgba(64, 64, 64, 1)";
        bmp.outlineWidth = Math.max(2, this._sc(4));
    };

    // Escala final del menu
    Scene_PMZ_PauseMenu.prototype.calcScale = function() {
        let s = CFG.menuScale / 100;
        if (CFG.autoScale) s *= Graphics.height / CFG.autoRefHeight;
        return Math.max(0.25, Math.min(8, s));
    };

    // Copia escalada de un bitmap origen dentro de otro destino
    Scene_PMZ_PauseMenu.prototype.blitScaled = function(dst, src, sx, sy, sw, sh, dx, dy, dw, dh) {
        const ctx = dst.context || dst._context;
        if (ctx && CFG.sharpScaling) ctx.imageSmoothingEnabled = false;
        dst.blt(src, sx, sy, sw, sh, dx, dy, dw, dh);
        if (ctx) ctx.imageSmoothingEnabled = true;
    };

    Scene_PMZ_PauseMenu.prototype.scaledCopy = function(src) {
        const w = Math.max(1, Math.round(src.width * this._s));
        const h = Math.max(1, Math.round(src.height * this._s));
        const b = this.ownBitmap(w, h);
        this.blitScaled(b, src, 0, 0, src.width, src.height, 0, 0, w, h);
        return b;
    };

    Scene_PMZ_PauseMenu.prototype.ownBitmap = function(w, h) {
        const b = new Bitmap(w, h);
        this._own.push(b);
        return b;
    };

    Scene_PMZ_PauseMenu.prototype.buildUI = function() {
        const W = Graphics.width, H = Graphics.height, A = this._assets;
        const s = this._s, sc = this._sc;

        this._root = new Sprite();
        this._root.opacity = this._instant ? 255 : 0;
        this.addChild(this._root);

        // Medidas (ya escaladas)
        const vis = CFG.visibleCount;
        const nfw = A.sel ? Math.floor(A.sel.width / 2) : 208;
        const nfh = A.sel ? A.sel.height : 54;
        this._fw = sc(nfw);
        this._fh = sc(nfh);
        this._step = this._fh + sc(CFG.spacing);
        this._listH = vis * this._step - sc(CFG.spacing);
        this._top = Math.round((H - this._listH) / 2) + sc(CFG.offsetY);
        this._baseX = W - this._fw - sc(CFG.offsetX);
        this._nudge = Math.max(1, sc(2));
        this._pop = Math.max(2, sc(6));

        // Fondo
        const bg = new Sprite();
        if (A.bg) {
            bg.bitmap = A.bg;
            bg.scale.set(W / A.bg.width, H / A.bg.height);
        } else {
            const b = this.ownBitmap(W, H);
            b.fillRect(0, 0, W, H, "rgba(0, 0, 0, 0.25)");
            const gx = Math.floor(W * 0.4);
            b.gradientFillRect(gx, 0, W - gx, H, "rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.7)", false);
            bg.bitmap = b;
        }
        this._root.addChild(bg);

        // Panorama
        if (A.panorama) {
            const ts = new TilingSprite();
            ts.bitmap = A.panorama;
            ts.move(0, 0, W, H);
            if (ts.tileScale) ts.tileScale.set(s, s);
            this._panorama = ts;
            this._root.addChild(ts);
        }

        // Riel de scroll
        const track = new Sprite();
        if (A.track) {
            const tb = this.scaledCopy(A.track);
            this._trackImgH = tb.height;
            track.bitmap = tb;
            track.x = W - sc(28);
        } else {
            this._trackImgH = this._listH;
            const tb = this.ownBitmap(sc(16), this._trackImgH);
            tb.fillRect(sc(5), 0, sc(6), this._trackImgH, "rgba(0, 0, 0, 0.45)");
            track.bitmap = tb;
            track.x = W - sc(32);
        }
        this._trackY = Math.floor((H - this._trackImgH) / 2);
        track.y = this._trackY;
        this._root.addChild(track);

        // Panel de informacion
        this._info = new Sprite();
        this._info.x = this._instant ? 0 : -W;
        this._info.y = sc(56);
        this._infoTargetX = 0;
        this._root.addChild(this._info);

        // Cursor de scroll
        this._thumb = new Sprite();
        this._thumb.x = W - sc(32);
        this._root.addChild(this._thumb);

        // Capa de entradas
        this._itemLayer = new Sprite();
        this._root.addChild(this._itemLayer);
    };

    // --- Entradas ------------------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.clearItems = function() {
        for (const s of this._items) {
            const bmp = s.bitmap;
            this._itemLayer.removeChild(s);
            s.destroy();
            if (bmp) bmp.destroy();
        }
        this._items = [];
    };

    Scene_PMZ_PauseMenu.prototype.refresh = function() {
        if (!this._root || this._terminated) return;
        this.clearItems();
        this._entries = ModularMenu.availableKeys();
        const n = this._entries.length;
        this._index = n === 0 ? 0 : this._index.clamp(0, n - 1);

        // Iconos de entradas anadidas despues de abrir el menu
        const missing = this._entries.filter(r => !(r in this._icons));
        if (missing.length > 0) {
            this.loadIcons(missing).then(() => this.refresh());
        }

        const j = this.firstVisible();
        for (let i = 0; i < n; i++) {
            const s = new Sprite(this.makeItemBitmap(this._entries[i]));
            s.setFrame(i === this._index ? this._fw : 0, 0, this._fw, this._fh);
            s._selState = (i === this._index);
            s._gray = s._selState ? 0 : 255;
            s.setColorTone([0, 0, 0, s._gray]);
            s.x = this._baseX;
            s.y = this._instant ? this._top + (i - j) * this._step : this._top + i * this._step;
            const inView = i >= j && i <= j + CFG.visibleCount - 1;
            s.opacity = (this._instant && inView) ? 255 : 128;
            this._itemLayer.addChild(s);
            this._items.push(s);
        }
        this.rebuildScroll();
        this._infoKey = null;
    };

    Scene_PMZ_PauseMenu.prototype.firstVisible = function() {
        const n = this._entries.length, vis = CFG.visibleCount;
        return n <= vis ? 0 : Math.max(0, this._index - (vis - 1));
    };

    Scene_PMZ_PauseMenu.prototype.makeItemBitmap = function(ref) {
        const fw = this._fw, fh = this._fh, sc = this._sc;
        const size = sc(CFG.iconSize);
        const bmp = new Bitmap(fw * 2, fh);
        const sel = this._assets.sel;
        if (sel) {
            this.blitScaled(bmp, sel, 0, 0, sel.width, sel.height, 0, 0, fw * 2, fh);
        } else {
            const b = Math.max(1, sc(2));
            bmp.fillRect(b, b, fw - b * 2, fh - b * 2, "rgba(30, 30, 40, 0.85)");
            bmp.strokeRect(b, b, fw - b * 2, fh - b * 2, "rgba(255, 255, 255, 0.35)");
            bmp.gradientFillRect(fw + b, b, fw - b * 2, fh - b * 2, "#f25c4b", "#b3261e", false);
            bmp.strokeRect(fw + b, b, fw - b * 2, fh - b * 2, "#ffffff");
        }
        this.styleBitmap(bmp);
        const icon = this._icons[ref];
        const text = ModularMenu.name(ref);
        const iconX = sc(18), textX = iconX + size + sc(12);
        const iconY = Math.floor((fh - size) / 2);
        const lineH = sc(36);

        for (let j = 0; j < 2; j++) {
            const ox = j * fw;
            bmp.paintOpacity = j === 0 ? 155 : 255;
            if (icon && icon.isReady()) {
                const sw = Math.min(CFG.iconSize, icon.width), sh = Math.min(CFG.iconSize, icon.height);
                this.blitScaled(bmp, icon, 0, 0, sw, sh, ox + iconX, iconY, size, size);
            } else {
                this.drawFallbackIcon(bmp, ref, ox + iconX, iconY, size);
            }
            bmp.paintOpacity = 255;
            this.styleBitmap(bmp);
            bmp.drawText(text, ox + textX, Math.floor((fh - lineH) / 2), fw - textX - sc(12), lineH, "left");
        }
        return bmp;
    };

    Scene_PMZ_PauseMenu.prototype.drawFallbackIcon = function(bmp, ref, x, y, size) {
        let hash = 0;
        for (let i = 0; i < ref.length; i++) hash = (hash * 31 + ref.charCodeAt(i)) % 360;
        const r = Math.floor(size / 2);
        bmp.drawCircle(x + r, y + r, r - 2, "hsl(" + hash + ", 65%, 60%)");
        bmp.fontSize = Math.floor(size * 0.5);
        bmp.textColor = "#202020";
        bmp.outlineColor = "rgba(0, 0, 0, 0)";
        bmp.drawText(ref.charAt(0), x, y, size, size, "center");
    };

    // --- Barra de scroll -----------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.rebuildScroll = function() {
        const sc = this._sc;
        const n = this._entries.length, vis = CFG.visibleCount, K = this._assets.knob;
        const span = Math.max(1, n - (vis - 1));
        this._trackH = Math.max(sc(16), this._trackImgH - sc(16));
        this._thumbStep = this._trackH / span;
        let h = span === 1 ? this._trackImgH : Math.floor(this._thumbStep) + sc(16);
        h = Math.max(sc(24), h);
        const tw = Math.max(2, sc(16));

        const old = this._thumb.bitmap;
        this._thumb.bitmap = null;
        if (old) old.destroy();

        const bmp = new Bitmap(tw, h);
        if (K && K.width >= 16 && K.height >= 16) {
            const ct = Math.max(1, sc(6)), cb = Math.max(1, sc(8));
            this.blitScaled(bmp, K, 0, 0, 16, 6, 0, 0, tw, ct);
            this.blitScaled(bmp, K, 0, 6, 16, 1, 0, ct, tw, Math.max(1, h - ct - cb));
            this.blitScaled(bmp, K, 0, 8, 16, 8, 0, h - cb, tw, cb);
        } else {
            const bw = Math.max(2, Math.round(tw / 2));
            const bx = Math.round((tw - bw) / 2);
            bmp.fillRect(bx, 0, bw, h, "rgba(255, 255, 255, 0.9)");
            bmp.strokeRect(bx, 0, bw, h, "rgba(0, 0, 0, 0.5)");
        }
        this._thumb.bitmap = bmp;
        this._thumb.y = this.thumbTargetY();
    };

    Scene_PMZ_PauseMenu.prototype.thumbTargetY = function() {
        const n = this._entries.length, vis = CFG.visibleCount;
        const k = n < vis ? 0 : Math.max(0, this._index - (vis - 1));
        return this._trackY + this._sc(8) + this._thumbStep * k;
    };

    // --- Panel de informacion --------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.updateInfo = function() {
        if (this._infoTick-- > 0) return;
        this._infoTick = 10;
        const lines = ModularMenu.infoLines();
        const key = lines.join("\n");
        if (key === this._infoKey) return;
        this._infoKey = key;

        const old = this._info.bitmap;
        this._info.bitmap = null;
        if (old) old.destroy();
        if (lines.length === 0) return;

        const sc = this._sc;
        const bar = this._assets.infoBar;
        const bw = bar ? sc(bar.width) : sc(220), bh = bar ? sc(bar.height) : sc(40), gap = sc(10);
        const bmp = new Bitmap(bw, lines.length * (bh + gap));
        this.styleBitmap(bmp, sc(18));
        lines.forEach((t, i) => {
            const y = i * (bh + gap);
            if (bar) this.blitScaled(bmp, bar, 0, 0, bar.width, bar.height, 0, y, bw, bh);
            else bmp.gradientFillRect(0, y, bw, bh, "rgba(0, 0, 0, 0.65)", "rgba(0, 0, 0, 0)", false);
            bmp.drawText(t, sc(16), y, bw - sc(24), bh, "left");
        });
        this._info.bitmap = bmp;
    };

    // --- Actualizacion -----------------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.update = function() {
        Scene_MenuBase.prototype.update.call(this);
        if (!this._root || this._phase === "done") return;
        this.updatePhase();
        this.updateInfo();
        this.updateOverlay();
        this.updatePanorama();
        this.updateScroll();
        this.updateItems();
        if (this._phase === "idle") {
            if (this._graceFrames > 0) this._graceFrames--;
            else this.updateInput();
        }
    };

    Scene_PMZ_PauseMenu.prototype.updatePhase = function() {
        if (this._phase === "opening") {
            this._root.opacity = Math.min(255, this._root.opacity + 32);
            if (++this._phaseCount >= 8) { this._root.opacity = 255; this._phase = "idle"; }
        } else if (this._phase === "closing") {
            this._root.opacity = Math.max(0, this._root.opacity - 32);
            if (++this._phaseCount >= 8) { this._phase = "done"; this.popScene(); }
        } else if (this._phase === "idle" && this._closeRequested) {
            this.startClose();
        }
    };

    Scene_PMZ_PauseMenu.prototype.updateOverlay = function() {
        const k = this._phase === "closing" ? 0.2 : 0.4;
        this._info.x += (this._infoTargetX - this._info.x) * k;
    };

    Scene_PMZ_PauseMenu.prototype.updatePanorama = function() {
        if (this._panorama) this._panorama.origin.x += CFG.panoramaSpeed * this._s;
    };

    Scene_PMZ_PauseMenu.prototype.updateScroll = function() {
        if (!this._thumb.bitmap) return;
        this._thumb.y += (this.thumbTargetY() - this._thumb.y) * 0.2;
    };

    Scene_PMZ_PauseMenu.prototype.updateItems = function() {
        const n = this._items.length, vis = CFG.visibleCount;
        const j = this.firstVisible();
        for (let i = 0; i < n; i++) {
            const s = this._items[i];
            const ty = this._top + (i - j) * this._step;
            s.y -= (s.y - ty) * 0.1;
            if (Math.abs(s.y - ty) < 0.5) s.y = ty;

            const sel = i === this._index;
            if (s._selState !== sel) {
                s._selState = sel;
                s.setFrame(sel ? this._fw : 0, 0, this._fw, this._fh);
            }
            if (s.x < this._baseX) s.x = Math.min(this._baseX, s.x + this._nudge);

            if (i >= j && i <= j + vis - 1) {
                if (s.opacity < 255) s.opacity = Math.min(255, s.opacity + 15);
            } else if (s.opacity > 128) {
                s.opacity = Math.max(128, s.opacity - 15);
            }

            const goal = sel ? 0 : 255;
            if (s._gray !== goal) {
                s._gray = sel ? Math.max(0, s._gray - 51) : Math.min(255, s._gray + 51);
                s.setColorTone([0, 0, 0, s._gray]);
            }
        }
    };

    // --- Entrada -----------------------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.updateInput = function() {
        const n = this._entries.length;
        if (Input.isTriggered("cancel") || TouchInput.isCancelled()) {
            this.onCancel();
            return;
        }
        if (n === 0) return;
        if (Input.isRepeated("down") || TouchInput.wheelY > 0) {
            this.moveIndex(1);
        } else if (Input.isRepeated("up") || TouchInput.wheelY < 0) {
            this.moveIndex(-1);
        } else if (Input.isTriggered("ok")) {
            this.activate();
        } else if (TouchInput.isTriggered()) {
            this.processTouch();
        }
    };

    Scene_PMZ_PauseMenu.prototype.moveIndex = function(dir) {
        const n = this._entries.length;
        this.setIndex((this._index + dir + n) % n);
    };

    Scene_PMZ_PauseMenu.prototype.setIndex = function(i) {
        if (i === this._index) return;
        this._index = i;
        ModularMenu._lastIndex = i;
        this._items[i].x -= this._pop;   // pequeno "empujon" al seleccionar
        playSE("cursor");
    };

    Scene_PMZ_PauseMenu.prototype.processTouch = function() {
        const x = TouchInput.x, y = TouchInput.y;
        const j = this.firstVisible();
        for (let i = j; i <= j + CFG.visibleCount - 1 && i < this._items.length; i++) {
            const s = this._items[i];
            if (x >= s.x && x < s.x + this._fw && y >= s.y && y < s.y + this._fh) {
                if (i === this._index) this.activate();
                else this.setIndex(i);
                return;
            }
        }
    };

    Scene_PMZ_PauseMenu.prototype.activate = function() {
        const ref = this._entries[this._index];
        if (!ref) return;
        playSE("ok");
        try {
            ModularMenu.run(ref, this);
        } catch (e) {
            console.error("[PMZ_PauseMenu] Error en la entrada " + ref + ":", e);
            SoundManager.playBuzzer();
        }
    };

    // --- API disponible para las entradas -------------------------------------------
    Scene_PMZ_PauseMenu.prototype.pushScene = function(sceneClass) {
        ModularMenu._returning = true;
        SceneManager.push(sceneClass);
    };

    Scene_PMZ_PauseMenu.prototype.requestClose = function() {
        this._closeRequested = true;
    };

    // --- Cierre ------------------------------------------------------------------------
    Scene_PMZ_PauseMenu.prototype.onCancel = function() {
        if (this._phase === "idle") this.startClose();
    };

    Scene_PMZ_PauseMenu.prototype.startClose = function() {
        if (this._phase === "closing" || this._phase === "done") return;
        this._phase = "closing";
        this._phaseCount = 0;
        this._infoTargetX = -Graphics.width;
        playSE("close");
    };

    Scene_PMZ_PauseMenu.prototype.terminate = function() {
        Scene_MenuBase.prototype.terminate.call(this);
        this._terminated = true;
        // Libera los bitmaps propios (los de ImageManager se gestionan solos)
        if (this._items) this.clearItems();
        if (this._thumb && this._thumb.bitmap) {
            const t = this._thumb.bitmap;
            this._thumb.bitmap = null;
            t.destroy();
        }
        if (this._info && this._info.bitmap) {
            const t = this._info.bitmap;
            this._info.bitmap = null;
            t.destroy();
        }
        for (const b of this._own) b.destroy();
        this._own = [];
    };

    //=========================================================================
    // Integracion con el juego
    //=========================================================================
    const _Scene_Map_callMenu = Scene_Map.prototype.callMenu;
    Scene_Map.prototype.callMenu = function() {
        if (!ModularMenu.isActive()) {
            _Scene_Map_callMenu.call(this);
            return;
        }
        playSE("open");
        ModularMenu._returning = false;
        SceneManager.push(Scene_PMZ_PauseMenu);
        $gameTemp.clearDestination();
        this._mapNameWindow.hide();
        this._waitCount = 2;
    };

    // Evento "Abrir menu" de los comandos de evento
    const _Game_Interpreter_command351 = Game_Interpreter.prototype.command351;
    Game_Interpreter.prototype.command351 = function() {
        if (ModularMenu.isActive() && !$gameParty.inBattle()) {
            ModularMenu.open();
            return true;
        }
        return _Game_Interpreter_command351.call(this);
    };

    //=========================================================================
    // Comandos de plugin
    //=========================================================================
    PluginManager.registerCommand(PLUGIN_NAME, "open", () => {
        ModularMenu.open();
    });

    PluginManager.registerCommand(PLUGIN_NAME, "setEnabled", args => {
        sysState().enabled = toBool(args.enabled, true);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "setEntryVisible", args => {
        const ref = String(args.ref || "").trim();
        if (!ref) return;
        const hidden = sysState().hidden;
        if (toBool(args.visible, true)) delete hidden[ref];
        else hidden[ref] = true;
    });

    console.log("[PMZ_PauseMenu] cargado");
})();
