//=============================================================================
// PMZ_Core.js
// Pokemon MZ Essential - Core System v0.2.0
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Pokemon MZ Essential - Core System
 * @author PMZ Team
 * @url
 * @help
 * ============================================================================
 * PMZ Core - Sistema base para juego estilo Pokemon en RPG Maker MZ.
 * Carga datos de PMZ/*.json y gestiona: equipo, PC, items, encuentros.
 * ============================================================================
 * 
 * @command healParty
 * @text Heal Party
 * @desc Cura todos los Pokemon del equipo.
 * 
 * @command giveMoney
 * @text Give Money
 * @desc Da dinero al jugador.
 * @arg amount
 * @text Amount
 * @desc Cantidad de dinero a dar
 * @type number
 * @default 500
 * 
 * @command takeMoney
 * @text Take Money
 * @desc Quita dinero al jugador.
 * @arg amount
 * @text Amount
 * @desc Cantidad de dinero a quitar
 * @type number
 * @default 500
 * 
 * @command giveItem
 * @text Give Item
 * @desc Da un objeto al jugador.
 * @arg itemKey
 * @text Item Key
 * @desc Clave del objeto (ej: pokeball, potion)
 * @type string
 * @default pokeball
 * @arg amount
 * @text Amount
 * @desc Cantidad a dar
 * @type number
 * @default 1
 * 
 * @command takeItem
 * @text Take Item
 * @desc Quita un objeto al jugador.
 * @arg itemKey
 * @text Item Key
 * @desc Clave del objeto (ej: pokeball, potion)
 * @type string
 * @default pokeball
 * @arg amount
 * @text Amount
 * @desc Cantidad a quitar
 * @type number
 * @default 1
 * 
 * @command givePokemon
 * @text Give Pokemon
 * @desc Da un Pokemon al jugador (al equipo o PC).
 * @arg species
 * @text Species
 * @desc Especie del Pokemon (ej: charmander, pikachu)
 * @type string
 * @default charmander
 * @arg level
 * @text Level
 * @desc Nivel del Pokemon
 * @type number
 * @default 5
 *
 * @command giveEgg
 * @text Give Egg
 * @desc Da un huevo de un Pokemon al jugador (al equipo o PC).
 * @arg species
 * @text Species
 * @desc Especie del Pokemon que saldra del huevo (ej: charmander, pikachu)
 * @type string
 * @default charmander
 * @arg steps
 * @text Hatch Steps
 * @desc Pasos necesarios para eclosionar (default aleatorio 2560-3840)
 * @type number
 * @default 0
 * @arg message
 * @text Custom Message
 * @desc Mensaje personalizado al recibir el huevo. {name} se reemplaza por la especie. Vacio = usar el mensaje por defecto de config.json
 * @type string
 * @default
 * 
 * @command time
 * @text Time / Day-Night
 * @desc Reloj PMZ. mode=auto/day/night/set/pause/resume/speed/toggle/reset/show. day/night fuerza periodo; set pone hora; speed usa minutos juego por minuto real.
 * @arg mode
 * @text Mode
 * @desc auto, day, night, set, pause, resume, speed, toggle, reset, show
 * @type string
 * @default auto
 * @arg hour
 * @text Hour
 * @type number
 * @min 0
 * @max 23
 * @default 12
 * @arg minute
 * @text Minute
 * @type number
 * @min 0
 * @max 59
 * @default 0
 * @arg speed
 * @text Speed
 * @desc Minutos de juego por minuto real. 30 = 1 juego-minuto por 2 segundos. 0 pausa progresión.
 * @type number
 * @min 0
 * @default 30
 *
 * @command openCenter
 * @text Open Pokemon Center
 * @desc Abre el menu del Centro Pokemon.
 * 
 * @command openMart
 * @text Open Pokemon Mart
 * @desc Abre la tienda Pokemon.
 * 
 * @command openBag
 * @text Open Bag
 * @desc Abre la mochila fuera de combate.
 * 
 * @command startSafari
 * @text Start Safari Zone
 * @desc Inicia la zona Safari.
 * @arg type
 * @text Encounter Type
 * @desc Tipo de encuentro (grass, water, etc.)
 * @type string
 * @default grass
 * 
 * @command daycareCheckEgg
 * @text Daycare - Check Egg
 * @desc Verifica si hay un huevo en la guarderia.
 * 
 * @command daycarePickupEgg
 * @text Daycare - Pickup Egg
 * @desc Recoge el huevo de la guarderia.
 * 
 * @command forceEncounter
 * @text Force Encounter
 * @desc Fuerza un encuentro salvaje (debug).
 * @arg species
 * @text Species
 * @desc Especie (opcional, si se omite usa aleatoria)
 * @type string
 * @default 
 * @arg level
 * @text Level
 * @desc Nivel del Pokemon
 * @type number
 * @default 5
 * 
 * @command debugEncounter
 * @text Debug Encounter
 * @desc Muestra informacion de debug del sistema de encuentros.
 * 
 * @param maxPartySize
 * @text Max Party Size
 * @desc Maximo de Pokemon en equipo (default: 6)
 * @type number
 * @min 1
 * @max 99
 * @default 6
 * 
 * @param boxCount
 * @text PC Box Count
 * @desc Numero de cajas en el PC (default: 24)
 * @type number
 * @min 1
 * @max 255
 * @default 24
 * 
 * @param boxSize
 * @text Pokemon per Box
 * @desc Maximo de Pokemon por caja (default: 30)
 * @type number
 * @min 1
 * @max 999
 * @default 30
 * 
 * @param battleMovesLimit
 * @text Battle Move Limit
 * @desc Limite de movimientos en combate (default: 4)
 * @type number
 * @min 1
 * @max 10
 * @default 4
 * 
 * @param encounterRate
 * @text Encounter Rate %
 * @desc Probabilidad base de encuentro salvaje (default: 15)
 * @type number
 * @min 0
 * @max 100
 * @default 15
 * 
 * @command openCenter
 * @text Open Pokemon Center
 * @desc Abre el Centro Pokemon para curar el equipo.
 * 
 * @command openMart
 * @text Open Poke Mart
 * @desc Abre la Tienda Pokemon para comprar y vender objetos.
 * 
 * @command openBag
 * @text Open Bag
 * @desc Abre la Mochila para usar objetos fuera de combate.
 * 
 * @command healParty
 * @text Heal Party
 * @desc Cura todo el equipo Pokemon.
 * 
 * @command giveMoney
 * @text Give Money
 * @desc Da dinero al jugador.
 * @arg amount
 * @text Amount
 * @type number
 * @default 100
 * 
 * @command takeMoney
 * @text Take Money
 * @desc Quita dinero al jugador.
 * @arg amount
 * @text Amount
 * @type number
 * @default 100
 */

var PMZ = PMZ || {};

PMZ.version = '0.2.0';
PMZ.Utils = PMZ.Utils || {};

// ============================================================================
// PMZ.Engine - Auto-reparacion de modulos (PMZ_PokeUtiliti y amigos)
// Si un archivo de plugins no llego a ejecutarse en el navegador (ej. que
// PMZ_PokeUtiliti.js no cargara), el juego crasheaba con TypeErrors tipo
// "PMZ.Pokedex undefined" o "PMZ.Encounter undefined". Este bloque intenta
// recargar el archivo y, mientras tanto, instala stubs seguros para que el
// juego nunca se rompa (pokedex/menu/encuentros degradan a no-op seguros).
// ============================================================================
PMZ.Engine = PMZ.Engine || {
    _tried: false,

    ensurePokeUtiliti: function() {
        if (PMZ.Pokedex && PMZ.Encounter && typeof PMZ.Pokedex.allSpecies === 'function') {
            return; // modulos completos: todo en orden
        }
        this.installSafeStubs();
        if (!this._tried && typeof document !== 'undefined') {
            this._tried = true;
            var script = document.createElement('script');
            script.src = 'js/plugins/PMZ_PokeUtiliti.js';
            script.async = false;
            document.head.appendChild(script);
        }
    },

    installSafeStubs: function() {
        PMZ.Pokedex = PMZ.Pokedex || {
            allSpecies: function() { return []; },
            seen: function() { return 0; },
            caught: function() { return 0; },
            isSeen: function() { return false; },
            isCaught: function() { return false; },
            registerSeen: function() {},
            registerCaught: function() {},
            registerAllSeen: function() {},
            getDescription: function() { return 'No hay datos.'; },
            search: function() { return []; },
            getArea: function() { return []; }
        };
        PMZ.Encounter = PMZ.Encounter || {
            addStep: function() { return false; },
            rollWild: function() { return null; },
            rollFish: function() { return null; },
            _select: function() { return null; },
            endBattle: function() {},
            inBattle: false,
            stepsSinceLast: 0
        };
    }
};

if (typeof Scene_Boot !== 'undefined' && typeof Scene_Boot.prototype.start === 'function') {
    var _BootStart = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        _BootStart.call(this);
        PMZ.Engine.ensurePokeUtiliti();
    };
}

// ============================================================================
// MZ Compatibility Patch - Convierte args MV (x,y,w,h) a Rectangle de MZ
// ============================================================================
(function() {
    // Patch Window_Base to accept both styles
    var _BaseInit = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(rect) {
        if (typeof rect === 'number') {
            rect = new Rectangle(arguments[0] || 0, arguments[1] || 0, 
                                 arguments[2] || Graphics.boxWidth, 
                                 arguments[3] || Graphics.boxHeight);
        }
        _BaseInit.call(this, rect);
    };
    
    // Patch Window_Scrollable to pass MV-style args through
    var _ScrollInit = Window_Scrollable.prototype.initialize;
    Window_Scrollable.prototype.initialize = function(rect) {
        if (typeof rect === 'number') {
            rect = new Rectangle(arguments[0] || 0, arguments[1] || 0, 
                                 arguments[2] || Graphics.boxWidth, 
                                 arguments[3] || Graphics.boxHeight);
        }
        _ScrollInit.call(this, rect);
    };
    
    // Patch Window_Selectable to pass MV-style args through
    var _SelInit = Window_Selectable.prototype.initialize;
    Window_Selectable.prototype.initialize = function(rect) {
        if (typeof rect === 'number') {
            rect = new Rectangle(arguments[0] || 0, arguments[1] || 0, 
                                 arguments[2] || Graphics.boxWidth, 
                                 arguments[3] || Graphics.boxHeight);
        }
        _SelInit.call(this, rect);
    };
    
    // Patch Window_Command to handle MV-style (x, y, commands, width)
    var _CmdInit = Window_Command.prototype.initialize;
    Window_Command.prototype.commandName = function(index) {
        var cmd = this._list && this._list[index];
        return cmd ? cmd.name : '';
    };
    Window_Command.prototype.initialize = function(rect) {
        if (typeof rect === 'number') {
            var commands = arguments[2];
            var cmdWidth = typeof arguments[3] === 'number' ? arguments[3] : 0;
            var cmdHeight = typeof arguments[4] === 'number' ? arguments[4] : Graphics.boxHeight;
            rect = new Rectangle(arguments[0] || 0, arguments[1] || 0,
                                 cmdWidth || Graphics.boxWidth, cmdHeight);
            var self = this;
            var origMakeCmdList = this.makeCommandList;
            this.makeCommandList = function() {
                if (Array.isArray(commands)) {
                    for (var i = 0; i < commands.length; i++) {
                        self.addCommand(commands[i], commands[i]);
                    }
                }
            };
            _CmdInit.call(this, rect);
            this.makeCommandList = origMakeCmdList;
        } else {
            _CmdInit.call(this, rect);
        }
    };
    
    // Helper to make MV-style window creation cleaner
    PMZ.Utils.rect = function(x, y, w, h) {
        return new Rectangle(x || 0, y || 0, w || Graphics.boxWidth, h || Graphics.boxHeight);
    };

    // Guard window opacity when System.json lacks advanced.windowOpacity
    if (typeof Game_System !== 'undefined' && typeof Game_System.prototype.windowOpacity === 'function') {
        var _GameSystemWindowOpacity = Game_System.prototype.windowOpacity;
        Game_System.prototype.windowOpacity = function() {
            var value = _GameSystemWindowOpacity.call(this);
            return typeof value === 'number' ? value : 255;
        };
    }

    // Fix black title background: scale recomputed once the image loads
    if (typeof Scene_Title !== 'undefined' && typeof Bitmap !== 'undefined') {
        var _SceneTitleCreateBackground = Scene_Title.prototype.createBackground;
        Scene_Title.prototype.createBackground = function() {
            _SceneTitleCreateBackground.call(this);
            if (this._backSprite1) {
                this._backSprite1.bitmap.addLoadListener(this.adjustBackground.bind(this));
            }
            if (this._backSprite2) {
                this._backSprite2.bitmap.addLoadListener(this.adjustBackground.bind(this));
            }
        };
        var _SceneBaseScaleSprite = Scene_Base.prototype.scaleSprite;
        Scene_Base.prototype.scaleSprite = function(sprite) {
            var w = sprite.bitmap ? sprite.bitmap.width : 0;
            var h = sprite.bitmap ? sprite.bitmap.height : 0;
            if (w > 0 && h > 0) {
                _SceneBaseScaleSprite.call(this, sprite);
            } else {
                sprite.scale.x = 1;
                sprite.scale.y = 1;
            }
        };
    }
})();

// ============================================================================
// Sprite_PMZ_Pokemon - Carga sprites desde img/pokemon/{id}.png
// ============================================================================
function Sprite_PMZ_Pokemon() {
    this.initialize.apply(this, arguments);
}

Sprite_PMZ_Pokemon.prototype = Object.create(Sprite.prototype);
Sprite_PMZ_Pokemon.prototype.constructor = Sprite_PMZ_Pokemon;

Sprite_PMZ_Pokemon.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this._pokemon = null;
    this._back = false;
};

Sprite_PMZ_Pokemon.prototype.setPokemon = function(pkmn, back) {
    this._pokemon = pkmn;
    this._back = back || false;
    this.refresh();
};

Sprite_PMZ_Pokemon.prototype.refresh = function() {
    this.bitmap = null;
    if (!this._pokemon) return;
    var id = this._pokemon.id || 1;
    var suffix = this._pokemon._formSuffix || this._pokemon._megaForm || '';
    var pad = String(id).padStart(3, '0');
    var path = PMZ.Sprites ? PMZ.Sprites.getPath(id, this._back, suffix) : 'img/pokemon/' + pad + (this._back ? 'b' : '') + '.png';
    this.bitmap = Bitmap.load(path);
};

// ============================================================================
// Sprite_PMZ_Icon - Muestra icono de Pokemon desde img/pictures/Gen 1-6 Icons
// ============================================================================
function Sprite_PMZ_Icon() {
    this.initialize.apply(this, arguments);
}

Sprite_PMZ_Icon.prototype = Object.create(Sprite.prototype);
Sprite_PMZ_Icon.prototype.constructor = Sprite_PMZ_Icon;

Sprite_PMZ_Icon.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this._pokemon = null;
};

Sprite_PMZ_Icon.prototype.setPokemon = function(pkmn) {
    this._pokemon = pkmn;
    this.refresh();
};

Sprite_PMZ_Icon.prototype.refresh = function() {
    if (!this._pokemon || this._pokemon.isEgg) return;
    var suffix = this._pokemon._formSuffix || this._pokemon._megaForm || '';
    var bmp = PMZ.Icons.getBitmap(this._pokemon.id, suffix);
    // No borra el icono anterior si la carga falla (bitmap en error)
    if (bmp && !bmp.isError()) {
        this.bitmap = bmp;
    }
};

// ============================================================================
// PMZ.Config - Acceso a configuracion
// ============================================================================
PMZ.Config = {
    _cache: {},
    get: function(key, def) {
        if (key in this._cache) return this._cache[key];
        var cfg = PMZ.Data._cache.config;
        var val = cfg && cfg[key] !== undefined ? cfg[key] : def;
        this._cache[key] = val;
        return val;
    },
    isStatEvolution: function() { return this.get('evolutionMode', 'level') === 'stats'; },
    isOneShotCapture: function() { return this.get('captureMode', 'weak') === 'oneshot'; },
    megaPerBattle: function() { return this.get('megaPerBattle', 1); },
    equipSlots: function() { return this.get('equipSlots', 1); },
    spriteStyle: function() { return this.get('spriteStyle', 'auto'); },
    enableMechanics: function() { return this.get('enableMechanics', true); },
    healOnDefeat: function() { return this.get('healOnDefeat', true); }
};

// ============================================================================
// PMZ.Sprites - Resolucion de rutas de sprites con fallback
// ============================================================================
PMZ.Sprites = {
    styles: ['bw', 'frlg'],

    _getPriority: function() {
        var style = PMZ.Config.spriteStyle();
        if (style === 'bw') return ['bw'];
        if (style === 'frlg') return ['frlg'];
        return this.styles;
    },

    getPath: function(id, back, suffix) {
        suffix = suffix || '';
        var pad = String(id).padStart(3, '0');
        var priority = this._getPriority();
        // First try with suffix
        for (var i = 0; i < priority.length; i++) {
            var path = this._buildPath(priority[i], id, pad, back, suffix);
            if (this._fileExists(path)) return path;
        }
        // Fallback to normal (no suffix) if suffix version doesn't exist
        if (suffix) {
            for (var i = 0; i < priority.length; i++) {
                var path = this._buildPath(priority[i], id, pad, back, '');
                if (this._fileExists(path)) return path;
            }
        }
        return 'img/pokemon/' + pad + (back ? 'b' : '') + '.png';
    },

    _buildPath: function(style, id, pad, back, suffix) {
        suffix = suffix || '';
        if (style === 'bw') {
            return back
                ? 'img/enemies/Black-White/BW Back/' + id + suffix + ' BW-B.png'
                : 'img/enemies/Black-White/BW/' + id + suffix + ' BW.png';
        }
        if (style === 'frlg') {
            return back
                ? 'img/enemies/Fire Red- Leaf Green/FRLG Backs/FRLG-B ' + id + suffix + '.png'
                : 'img/enemies/Fire Red- Leaf Green/FRLG/' + id + suffix + ' FRLG.png';
        }
        return 'img/pokemon/' + pad + suffix + (back ? 'b' : '') + '.png';
    },

    _fileExists: function(url) {
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, false);
            xhr.send(null);
            return xhr.status === 0 || xhr.status === 200;
        } catch (e) {
            return false;
        }
    }
};

// ============================================================================
// PMZ.Data - Carga y acceso a datos de JSON
// ============================================================================
PMZ.Data = {
    _loaded: false,
    _cache: {},
    
    files: ['config', 'pokemon', 'moves', 'items', 'trainers', 'types', 'encounters', 'abilities', 'badges', 'mechanics', 'natures'],
    
    loadAll: function() {
        this.files.forEach(function(name) {
            this._loadFile(name);
        }, this);
        this._preloadTypeImages();
        this._loaded = true;
        console.log('[PMZ] All data loaded');
    },
    
    _typeImageCache: {},
    
    _typeImageMap: {
        'normal': 'Normal', 'fire': 'Fire', 'water': 'Water', 'electric': 'Electric',
        'grass': 'Grass', 'ice': 'Ice', 'fighting': 'Fight', 'poison': 'Poison',
        'ground': 'Ground', 'flying': 'Flying', 'psychic': 'Psychic', 'bug': 'Bug',
        'rock': 'Rock', 'ghost': 'Ghost', 'dragon': 'Dragon', 'dark': 'Dark',
        'steel': 'Steel', 'fairy': 'Fairy', 'question': 'Question'
    },
    
    _preloadTypeImages: function() {
        var td = this._cache.types;
        if (!td || !td._meta || !td._meta.imageFolder) return;
        var folder = td._meta.imageFolder;
        var self = this;
        Object.keys(this._typeImageMap).forEach(function(key) {
            var fileName = self._typeImageMap[key];
            var bmp = ImageManager.loadPicture(folder + '/' + fileName);
            self._typeImageCache[key] = bmp;
        });
        console.log('[PMZ] Type images preloaded from ' + folder);
    },
    
    typeImage: function(typeKey) {
        typeKey = String(typeKey || '').toLowerCase();
        return this._typeImageCache[typeKey] || null;
    },
    
    _loadFile: function(name) {
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', 'PMZ/' + name + '.json', false);
            xhr.overrideMimeType('application/json');
            xhr.send(null);
            
            if (xhr.status === 0 || xhr.status === 200) {
                this._cache[name] = JSON.parse(xhr.responseText);
                console.log('[PMZ] Loaded: ' + name + '.json');
            } else {
                console.warn('[PMZ] Failed: ' + name + '.json (status ' + xhr.status + ')');
            }
        } catch(e) {
            console.warn('[PMZ] Error loading ' + name + ': ' + e.message);
        }
    },
    
    get: function(name) {
        return this._cache[name] || null;
    },
    
    pokemon: function(key) { return this._cache.pokemon ? this._cache.pokemon[key] : null; },
    move: function(key) { return this._cache.moves ? this._cache.moves[key] : null; },
    item: function(key) { return this._cache.items ? this._cache.items[key] : null; },
    trainer: function(key) { return this._cache.trainers ? this._cache.trainers[key] : null; },
    type: function(key) { return this._cache.types ? this._cache.types[key] : null; },
    encounter: function() { return this._cache.encounters || null; },
    config: function() { return this._cache.config || null; },
    ability: function(key) { return this._cache.abilities ? this._cache.abilities[key] : null; },
    badges: function() { return this._cache.badges || null; },
    mechanics: function() { return this._cache.mechanics || null; },
    natures: function() { return this._cache.natures || null; },
    speciesId: function(key) { var p = this.pokemon(key); return p ? p.id : null; },
    
    configValue: function(key) {
        if (!this._configCache) this._configCache = {};
        if (key in this._configCache) return this._configCache[key];
        var c = this.config();
        var val = c ? c[key] : null;
        this._configCache[key] = val;
        return val;
    }
};

// ============================================================================
// Game_PMZ - Datos de guardado (Save/Load compatible)
// ============================================================================
function Game_PMZ() {
    this.initialize.apply(this, arguments);
}

Game_PMZ.prototype.initialize = function() {
    this._party = [];
    this._boxes = [];
    this._itemBag = {};
    this._steps = 0;
    this._money = 0;
    this._lastPokeCenter = null;
    this._badges = [];
    this._safariBalls = 0;
    this._safariSteps = 0;
    this._daycare = { pokemon: [null, null], egg: null };
    this._daycareSteps = 0;
    this._pokedexSeen = {};
    this._pokedexCaught = {};
    this._pokedexSeenAt = {};
    this._pokedexCaughtAt = {};
    this._shopBought = {};
    this._startTime = Date.now();
    
    var cfg = PMZ.Data.config();
    var boxCount = cfg ? (cfg.boxCount || 24) : 24;
    var boxSize = cfg ? (cfg.maxBoxPokemon || 30) : 30;
    
    for (var i = 0; i < boxCount; i++) {
        this._boxes.push({ name: 'Box ' + (i + 1), pokemon: [] });
    }
    
    this._itemBag = { pokeball: 5, potion: 3 };
    this._money = cfg ? (cfg.startingMoney || 3000) : 3000;
};

Game_PMZ.prototype.party = function() { return this._party; };
Game_PMZ.prototype.money = function() { return this._money || 0; };
Game_PMZ.prototype.addMoney = function(v) { this._money = Math.max(0, (this._money || 0) + v); };
Game_PMZ.prototype.removeMoney = function(v) { this._money = Math.max(0, (this._money || 0) - v); };
Game_PMZ.prototype.boxes = function() { return this._boxes; };
Game_PMZ.prototype.itemBag = function() { return this._itemBag; };
Game_PMZ.prototype.steps = function() { return this._steps; };
Game_PMZ.prototype.addStep = function() { this._steps++; };
Game_PMZ.prototype.lastPokeCenter = function() { return this._lastPokeCenter; };
Game_PMZ.prototype.setLastPokeCenter = function(v) { this._lastPokeCenter = v; };
Game_PMZ.prototype.badges = function() { return this._badges; };
Game_PMZ.prototype.hasBadge = function(key) { return this._badges.indexOf(key) >= 0; };
Game_PMZ.prototype.giveBadge = function(key) { if (this._badges.indexOf(key) < 0) this._badges.push(key); };
Game_PMZ.prototype.badgeCount = function() { return this._badges.length; };
Game_PMZ.prototype.safariBalls = function() { return this._safariBalls; };
Game_PMZ.prototype.setSafariBalls = function(v) { this._safariBalls = Math.max(0, v); };
Game_PMZ.prototype.safariSteps = function() { return this._safariSteps; };
Game_PMZ.prototype.setSafariSteps = function(v) { this._safariSteps = Math.max(0, v); };
Game_PMZ.prototype.daycare = function() { return this._daycare; };
Game_PMZ.prototype.pokedexSeen = function() { return this._pokedexSeen; };
Game_PMZ.prototype.pokedexCaught = function() { return this._pokedexCaught; };
// Ultimo mapa donde se vio / se capturo cada especie (nombre interno del mapa).
Game_PMZ.prototype.pokedexSeenAt = function() {
    if (!this._pokedexSeenAt) this._pokedexSeenAt = {};
    return this._pokedexSeenAt;
};
Game_PMZ.prototype.pokedexCaughtAt = function() {
    if (!this._pokedexCaughtAt) this._pokedexCaughtAt = {};
    return this._pokedexCaughtAt;
};
Game_PMZ.prototype.setSeenAt = function(key, place) {
    if (!key || !place) return;
    this.pokedexSeenAt()[String(key).toLowerCase()] = place;
};
Game_PMZ.prototype.setCaughtAt = function(key, place) {
    if (!key || !place) return;
    this.pokedexCaughtAt()[String(key).toLowerCase()] = place;
};
Game_PMZ.prototype.seenAt = function(key) { return this.pokedexSeenAt()[String(key).toLowerCase()] || ''; };
Game_PMZ.prototype.caughtAt = function(key) { return this.pokedexCaughtAt()[String(key).toLowerCase()] || ''; };
Game_PMZ.prototype.seenCount = function() { return Object.keys(this._pokedexSeen).length; };
Game_PMZ.prototype.caughtCount = function() { return Object.keys(this._pokedexCaught).length; };
Game_PMZ.prototype.playTime = function() { return Math.floor((Date.now() - (this._startTime || Date.now())) / 1000); };
Game_PMZ.prototype.pc = function() {
    // Return the first storage box (PC box 1)
    if (this._boxes && this._boxes.length > 0) return this._boxes[0].pokemon;
    return [];
};
Game_PMZ.prototype.addToPartyOrPC = function(pkmn) {
    var party = this._party;
    // Register species as caught in Pokedex
    if (pkmn && pkmn.species) PMZ.Pokedex.registerCaught(pkmn.species);
    var max = PMZ.Data.configValue('maxPartySize') || 6;
    if (party.length < max) {
        party.push(pkmn);
        return 'party';
    }
    var box1 = this.pc();
    if (box1) {
        box1.push(pkmn);
        return 'pc';
    }
    return null;
};

// ============================================================================
// PMZ.Money - Sistema de dinero
// ============================================================================
PMZ.Money = {
    get: function() { return $gamePMZ ? $gamePMZ.money() : 0; },
    add: function(v) { if ($gamePMZ) $gamePMZ.addMoney(v); },
    remove: function(v) { if ($gamePMZ) $gamePMZ.removeMoney(v); },
    has: function(v) { return this.get() >= v; }
};

// ============================================================================
// PMZ.Status - Estados en combate
// ============================================================================
PMZ.Status = {
    _sleepTurns: {},
    _confuseTurns: {},

    canApply: function(pokemon, status, attacker) {
        // Hook generico de habilidades: immunity, limber, insomnia, owntempo,
        // magmaarmor, waterveil, vitalspirit... (cualquier estado, incluido
        // 'toxic' cuando se anada). Los checks de abajo se mantienen por si
        // PMZ.Abilities todavia no esta disponible.
        if (!pokemon) return false;
        if (PMZ.Abilities && PMZ.Abilities.hasEffect && PMZ.Abilities.hasEffect(pokemon, 'full_immunity') &&
                !(attacker && PMZ.Abilities.ignoreDefAbilities && PMZ.Abilities.ignoreDefAbilities(attacker))) return false;
        if (PMZ.Abilities && PMZ.Abilities.statusBlocked) {
            if (PMZ.Abilities.statusBlocked(pokemon, status, attacker)) return false;
        }
        var blockedBy = function(effect) {
            return PMZ.Abilities && PMZ.Abilities.defAbilityActive ?
                PMZ.Abilities.defAbilityActive(attacker, pokemon, 'status_immunity', effect) :
                PMZ.Abilities.hasEffect(pokemon, 'status_immunity', effect);
        };
        if (status === 'poison' && blockedBy('poison')) return false;
        if (status === 'paralyze' && blockedBy('paralyze')) return false;
        if (status === 'sleep' && blockedBy('sleep')) return false;
        if (status === 'burn' && blockedBy('burn')) return false;
        if (status === 'freeze' && blockedBy('freeze')) return false;
        if (status === 'confusion' && blockedBy('confusion')) return false;
        return true;
    },

    apply: function(pokemon, status, attacker) {
        if (!pokemon || pokemon.status) return false;
        if (!this.canApply(pokemon, status, attacker)) return false;
        pokemon.status = status;
        if (status === 'sleep') this._sleepTurns[pokemon._battleId] = Math.floor(Math.random() * 3) + 1;
        if (status === 'confusion') this._confuseTurns[pokemon._battleId] = Math.floor(Math.random() * 4) + 2;
        return true;
    },

    cure: function(pokemon) {
        if (!pokemon) return;
        pokemon.status = null;
        delete this._sleepTurns[pokemon._battleId];
        delete this._confuseTurns[pokemon._battleId];
    },

    hasStatus: function(pokemon, status) {
        return pokemon && pokemon.status === status;
    },

    // Apply status tick (poison/burn damage, sleep countdown, etc.)
    tick: function(pokemon) {
        if (!pokemon || pokemon.currentHp <= 0) return { damaged: false, msg: '' };

        // Hydration: cures status at end of turn if weather is rain
        if (PMZ.Abilities && PMZ.Abilities.hasEffect && PMZ.Abilities.hasEffect(pokemon, 'hydration') &&
            pokemon.status && PMZ.Weather && PMZ.Weather.is && PMZ.Weather.is('rain')) {
            var oldStatus = pokemon.status;
            this.cure(pokemon);
            return { damaged: false, msg: pokemon.name + ' se curo de ' + oldStatus + ' por Hydration!' };
        }

        if (pokemon.status === 'poison' || pokemon.status === 'toxic') {
            // Poison Heal recupera PS en vez de perderlos; Magic Guard no perjudica.
            if (PMZ.Abilities && PMZ.Abilities.hasEffect(pokemon, 'poisonheal')) {
                var poisonHeal = Math.max(1, Math.floor(pokemon.maxHp / 8));
                pokemon.currentHp = Math.min(pokemon.maxHp, pokemon.currentHp + poisonHeal);
                return { damaged: false, msg: pokemon.name + ' recupera PS con Poison Heal!' };
            }
            // Magic Guard: immune to indirect damage
            if (PMZ.Abilities && PMZ.Abilities.immuneIndirect && PMZ.Abilities.immuneIndirect(pokemon)) {
                return { damaged: false, msg: pokemon.name + ' no se ve afectado por el veneno (Magic Guard)!' };
            }
            var dmg = Math.max(1, Math.floor(pokemon.maxHp / 8));
            pokemon.currentHp = Math.max(0, pokemon.currentHp - dmg);
            // NOTE: Sturdy / Focus Band / Focus Sash do NOT trigger from status damage
            // (poison/toxic/burn/confusion). They only trigger from attacking moves.
            return { damaged: true, msg: pokemon.name + ' sufre dano por veneno!' };
        }

        if (pokemon.status === 'burn') {
            if (PMZ.Abilities && PMZ.Abilities.immuneIndirect && PMZ.Abilities.immuneIndirect(pokemon)) {
                return { damaged: false, msg: pokemon.name + ' no se ve afectado por la quemadura (Magic Guard)!' };
            }
            var dmg2 = Math.max(1, Math.floor(pokemon.maxHp / 16));
            pokemon.currentHp = Math.max(0, pokemon.currentHp - dmg2);
            // NOTE: Sturdy / Focus Band / Focus Sash do NOT trigger from status damage.
            return { damaged: true, msg: pokemon.name + ' sufre dano por quemadura!' };
        }

        if (pokemon.status === 'sleep') {
            if (this._sleepTurns[pokemon._battleId] !== undefined) {
                var sleepStep = PMZ.Abilities.hasEffect(pokemon, 'early_bird') ? 2 : 1;
                this._sleepTurns[pokemon._battleId] -= sleepStep;
                if (this._sleepTurns[pokemon._battleId] <= 0) {
                    this.cure(pokemon);
                    return { damaged: false, msg: pokemon.name + ' desperto!' };
                }
            }
            return { damaged: false, msg: pokemon.name + ' esta dormido...' };
        }

        if (pokemon.status === 'freeze') {
            if (Math.random() < 0.2) {
                this.cure(pokemon);
                return { damaged: false, msg: pokemon.name + ' se descongelo!' };
            }
            return { damaged: false, msg: pokemon.name + ' esta congelado!' };
        }

        if (pokemon.status === 'confusion') {
            if (this._confuseTurns[pokemon._battleId] !== undefined) {
                this._confuseTurns[pokemon._battleId]--;
                if (this._confuseTurns[pokemon._battleId] <= 0) {
                    this.cure(pokemon);
                    return { damaged: false, msg: pokemon.name + ' ya no esta confundido!' };
                }
            }
            // Check if hits itself
            if (Math.random() < 0.33) {
                if (PMZ.Abilities && PMZ.Abilities.immuneIndirect && PMZ.Abilities.immuneIndirect(pokemon)) {
                    return { damaged: false, msg: pokemon.name + ' resiste la confusion (Magic Guard)!' };
                }
                var selfDmg = Math.max(1, Math.floor(pokemon.maxHp / 10));
                pokemon.currentHp = Math.max(0, pokemon.currentHp - selfDmg);
                // NOTE: Sturdy / Focus Band / Focus Sash do NOT trigger from confusion self-hit.
                return { damaged: true, confusedHit: true, msg: pokemon.name + ' se golpea por confusion!' };
            }
            return { damaged: false, msg: pokemon.name + ' esta confundido!' };
        }

        return { damaged: false, msg: '' };
    },

    // Check if a Pokémon can act based on status
    canAct: function(pokemon) {
        if (!pokemon) return false;
        if (pokemon.status === 'sleep') return false;
        if (pokemon.status === 'freeze') return false;
        if (pokemon.status === 'paralyze') {
            // 25% chance of being fully paralyzed
            if (Math.random() < 0.25) return false;
        }
        // Attract: 50% de no actuar mientras dura la infatuacion.
        if (pokemon._infatuated && Math.random() < 0.5) return false;
        // Flinch (set by King's Rock / Razor Fang / flinch_chance effect)
        if (pokemon._flinchNextTurn) {
            pokemon._flinchNextTurn = false;
            return false;
        }
        return true;
    },

    // Set flinch flag for next turn (called by King's Rock, Razor Fang, flinch_chance)
    setFlinch: function(pokemon) {
        if (pokemon) pokemon._flinchNextTurn = true;
    },

    // Modifier for speed based on status
    speedMod: function(pokemon) {
        if (!pokemon) return 1;
        if (PMZ.Abilities && PMZ.Abilities.hasEffect(pokemon, 'quick_feet')) {
            return pokemon.status ? 1.5 : 1;
        }
        if (pokemon.status === 'paralyze') return 0.5;
        return 1;
    },

    cleanBattle: function() {
        this._sleepTurns = {};
        this._confuseTurns = {};
    }
};

PMZ.AI = {
    chooseMove: function(attacker, defender, availMoves) {
        if (!attacker || !attacker.moves || attacker.moves.length === 0) return null;
        var moves = availMoves || attacker.moves.filter(function(m) { return m.pp > 0; });
        if (moves.length === 0) return null;

        var scored = moves.map(function(move) {
            var score = 0;
            var md = PMZ.Data.move(move.key);
            if (!md) return { move: move, score: -999 };

            // Power score
            score += (md.power || 0) * 0.5;

            // STAB
            if (attacker.types.indexOf(md.type) >= 0) score += 15;

            // Type effectiveness
            var eff = PMZ.Battle.typeEffectiveness(md.type, defender.types);
            if (eff > 1) score += 25;
            else if (eff === 0) score -= 50;
            else if (eff < 1) score -= 10;

            // Status moves
            if (md.category === 'status') {
                if (md.effect === 'sleep' || md.effect === 'paralyze' || md.effect === 'poison' ||
                    md.effect === 'burn' || md.effect === 'confuse' || md.effect === 'freeze') {
                    if (!defender.status) score += 20;
                    else score -= 10;
                }
                if (md.effect === 'raise_attack_2' || md.effect === 'raise_defense_2' ||
                    md.effect === 'lower_defense' || md.effect === 'lower_attack') {
                    score += 10;
                }
            }

            // Accuracy
            score += (md.accuracy || 100) * 0.2;

            // Win percentage (prefer finishing move if defender is low HP)
            if (defender.currentHp > 0 && (md.power || 0) > 0) {
                var estDmg = PMZ.Battle.calcDamage(attacker, defender, md);
                if (estDmg >= defender.currentHp) score += 40;
            }

            return { move: move, score: score, moveData: md };
        });

        // Add randomness so AI isn't perfectly predictable
        scored.forEach(function(s) { s.score += Math.random() * 10; });

        // Sort by score descending
        scored.sort(function(a, b) { return b.score - a.score; });
        var best = scored[0];
        return best ? best.move : null;
    },

    shouldSwitch: function(attacker, defender, trainerParty) {
        // If current Pokémon is at a big type disadvantage, consider switching
        if (!attacker || !defender) return false;
        if (!trainerParty || trainerParty.length <= 1) return false;

        // Check if current Pokémon is fainted or very low HP
        if (attacker.currentHp <= 0 || attacker.currentHp < attacker.maxHp * 0.3) {
            return true;
        }

        return false;
    },

    chooseSwitch: function(current, defender, trainerParty) {
        if (!trainerParty || trainerParty.length === 0) return null;
        var best = null;
        var bestScore = -999;

        for (var i = 0; i < trainerParty.length; i++) {
            var p = trainerParty[i];
            if (p.currentHp <= 0 || p === current) continue;

            var score = 0;
            // Check type advantage against defender
            var bestMove = this.chooseMove(p, defender);
            if (bestMove) {
                var md = PMZ.Data.move(bestMove.key);
                if (md) {
                    var eff = PMZ.Battle.typeEffectiveness(md.type, defender.types);
                    if (eff > 1) score += 30;
                    if (eff === 0) score -= 30;
                }
            }
            score += p.level * 2;
            score += p.currentHp / p.maxHp * 20;

            if (score > bestScore) {
                bestScore = score;
                best = p;
            }
        }
        return best;
    }
};

// ============================================================================
// DataManager hooks - Save/Load
// ============================================================================
(function() {
    var aliasCreate = DataManager.createGameObjects;
    DataManager.createGameObjects = function() {
        aliasCreate.call(this);
        $gamePMZ = new Game_PMZ();
    };
    
    var aliasMake = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        var contents = aliasMake.call(this);
        contents.pmz = $gamePMZ;
        return contents;
    };
    
    var aliasExtract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        aliasExtract.call(this, contents);
        $gamePMZ = contents.pmz || new Game_PMZ();
    };
})();

// ============================================================================
// PMZ.Pokemon - Creacion y gestion de Pokemon
// ============================================================================
PMZ.Pokemon = {
    create: function(speciesKey, level) {
        if (!PMZ.Data.pokemon(speciesKey)) return null;
        return new Game_Pokemon(speciesKey, level);
    },
    generateIVs: function() { return Game_Pokemon.prototype.generateIVs(); },
    randomNature: function() { return Game_Pokemon.prototype.randomNature(); },
    natureModifier: function(nature, stat) { return Game_Pokemon.natureModifier(nature, stat); },
    natureUpDown: function(nature) { return Game_Pokemon.natureUpDown(nature); },
    getGender: function(species) { return Game_Pokemon.getGender(species); },
    moveLimit: function() { return Game_Pokemon.moveLimit(); },
    calcExp: function(level, rate) { return Game_Pokemon.prototype.calcExp(level, rate); },
    calculateStats: function(p, base) { if (p) p.calculateStats(base); },
    assignMoves: function(p, base) { if (p) p.assignMoves(base); },
    heal: function(p) { if (p) p.heal(); },
    isEgg: function(p) { return !!(p && p.isEgg); },
    isFainted: function(p) { return p ? (p.isEgg ? false : p.isFainted()) : true; },
    gainEVs: function(p, defeatedSpecies) { if (p) p.gainEVs(defeatedSpecies); },
    gainExp: function(p, amount) { return p ? p.gainExp(amount) : { leveled: false, evolved: false, newMoves: [], pendingMoves: [] }; },
    learnNewMoves: function(p, base) { return p ? p.learnNewMoves(base) : { learned: [], pending: [] }; },
    replaceMove: function(p, index, newMove) { return p ? p.replaceMove(index, newMove) : false; },
    canLearn: function(p, moveKey) { return p ? p.canLearn(moveKey) : false; },
    teachMove: function(p, moveKey) { return p ? p.teachMove(moveKey) : { success: false, msg: 'Invalid' }; },
    forceTeachMove: function(p, moveKey) { return p ? p.forceTeachMove(moveKey) : false; },
    _pushMove: function(p, moveKey, moveData) { if (p) p._pushMove(moveKey, moveData); },
};

// ============================================================================
// PMZ.Party - Equipo
// ============================================================================
PMZ.Party = {
    add: function(p) {
        var max = PMZ.Data.configValue('maxPartySize') || 6;
        if ($gamePMZ.party().length >= max) return false;
        $gamePMZ.party().push(p);
        return true;
    },
    remove: function(i) {
        if (i < 0 || i >= $gamePMZ.party().length) return null;
        return $gamePMZ.party().splice(i, 1)[0];
    },
    get: function(i) { return $gamePMZ.party()[i]; },
    all: function() { return $gamePMZ.party(); },
    count: function() { return $gamePMZ.party().length; },
    isFull: function() {
        var max = PMZ.Data.configValue('maxPartySize') || 6;
        return $gamePMZ.party().length >= max;
    },
    healAll: function() {
        $gamePMZ.party().forEach(function(p) { PMZ.Pokemon.heal(p); });
    },
    firstAlive: function() {
        var party = $gamePMZ.party();
        for (var i = 0; i < party.length; i++) {
            if (party[i].currentHp > 0) return party[i];
        }
        return null;
    },
    firstAliveIndex: function() {
        var party = $gamePMZ.party();
        for (var i = 0; i < party.length; i++) {
            if (party[i].currentHp > 0) return i;
        }
        return -1;
    },
    allFainted: function() {
        var party = $gamePMZ.party();
        for (var i = 0; i < party.length; i++) {
            if (party[i].currentHp > 0) return false;
        }
        return true;
    }
};

// ============================================================================
// PMZ.PC - Banco / Cajas
// ============================================================================
PMZ.PC = {
    deposit: function(p) {
        var max = PMZ.Data.configValue('maxBoxPokemon') || 30;
        var boxes = $gamePMZ.boxes();
        for (var i = 0; i < boxes.length; i++) {
            if (boxes[i].pokemon.length < max) {
                boxes[i].pokemon.push(p);
                return true;
            }
        }
        return false;
    },
    withdraw: function(boxIdx, slotIdx) {
        var boxes = $gamePMZ.boxes();
        if (!boxes[boxIdx] || slotIdx < 0 || slotIdx >= boxes[boxIdx].pokemon.length) return null;
        return boxes[boxIdx].pokemon.splice(slotIdx, 1)[0];
    },
    box: function(i) { return $gamePMZ.boxes()[i] || null; },
    allBoxes: function() { return $gamePMZ.boxes(); },
    renameBox: function(i, name) {
        if ($gamePMZ.boxes()[i]) $gamePMZ.boxes()[i].name = name;
    }
};

// ============================================================================
// PMZ.Items - Bolsa / Inventario
// ============================================================================
PMZ.Items = {
    add: function(key, amount) {
        amount = amount || 1;
        key = key.toLowerCase();
        var bag = $gamePMZ.itemBag();
        bag[key] = (bag[key] || 0) + amount;
        return true;
    },
    remove: function(key, amount) {
        if (amount !== undefined && amount < 1) return false;
        amount = amount || 1;
        key = key.toLowerCase();
        var bag = $gamePMZ.itemBag();
        if (!bag[key] || bag[key] < amount) return false;
        bag[key] -= amount;
        if (bag[key] <= 0) delete bag[key];
        return true;
    },
    has: function(key, amount) {
        amount = amount || 1;
        key = key.toLowerCase();
        return ($gamePMZ.itemBag()[key] || 0) >= amount;
    },
    count: function(key) {
        key = key.toLowerCase();
        return $gamePMZ.itemBag()[key] || 0;
    },
    all: function() { return $gamePMZ.itemBag(); },
    
    useItem: function(key, target) {
        var itemData = PMZ.Data.item(key);
        if (!itemData) return { success: false, msg: 'Item not found' };
        if (!PMZ.Items.has(key)) return { success: false, msg: 'Item not in bag' };
        if (target && PMZ.Pokemon.isFainted(target) && itemData.effect !== 'revive') {
            return { success: false, msg: 'Cannot use on fainted Pokemon' };
        }
        if (itemData.type === 'medicine') {
            if (!target) return { success: false, msg: 'Select a Pokemon' };
            if (itemData.effect === 'heal') {
                if (target.currentHp >= target.maxHp) return { success: false, msg: 'HP is already full' };
                var healAmt = itemData.power === 'full' ? target.maxHp : itemData.power;
                target.currentHp = Math.min(target.maxHp, target.currentHp + healAmt);
                PMZ.Items.remove(key);
                return { success: true, msg: 'Used ' + itemData.name };
            }
            if (itemData.effect === 'full_heal') {
                target.currentHp = target.maxHp;
                target.status = null;
                PMZ.Items.remove(key);
                return { success: true, msg: 'Fully restored ' + target.name };
            }
            if (itemData.effect === 'cure_status') {
                if (!target.status || target.status !== itemData.status) return { success: false, msg: 'No effect' };
                target.status = null;
                PMZ.Items.remove(key);
                return { success: true, msg: 'Cured ' + target.name };
            }
            if (itemData.effect === 'cure_all_status') {
                if (!target.status) return { success: false, msg: 'No status to cure' };
                target.status = null;
                PMZ.Items.remove(key);
                return { success: true, msg: 'Cured ' + target.name };
            }
            if (itemData.effect === 'revive') {
                if (!PMZ.Pokemon.isFainted(target)) return { success: false, msg: 'Not fainted' };
                var halfHp = Math.floor(target.maxHp / 2);
                target.currentHp = itemData.power === 'full' ? target.maxHp : halfHp;
                if (target.currentHp <= 0) target.currentHp = 1;
                PMZ.Items.remove(key);
                return { success: true, msg: 'Revived ' + target.name };
            }
            if (itemData.effect === 'restore_pp' || itemData.effect === 'restore_all_pp') {
                var restored = false;
                for (var j = 0; j < target.moves.length; j++) {
                    var m = target.moves[j];
                    var amount = itemData.power === 'full' ? m.maxPp : (itemData.power || 10);
                    if (m.pp < m.maxPp) {
                        m.pp = Math.min(m.maxPp, m.pp + amount);
                        restored = true;
                    }
                    if (itemData.effect === 'restore_pp' && restored) break;
                }
                if (!restored) return { success: false, msg: 'PP already full' };
                PMZ.Items.remove(key);
                return { success: true, msg: 'Restored PP' };
            }
            return { success: false, msg: 'Cannot use that item' };
        }
        if (itemData.type === 'evolution') {
            if (!target) return { success: false, msg: 'Select a Pokemon' };
            var evo = PMZ.Evolution.checkStone(target, key);
            if (evo) {
                PMZ.Evolution.evolve(target, evo);
                PMZ.Items.remove(key);
                return { success: true, msg: target.name + ' evolved!', evolved: true };
            }
            return { success: false, msg: 'Wont have any effect' };
        }
        if (itemData.type === 'candy') {
            if (!target) return { success: false, msg: 'Select a Pokemon' };
            if (itemData.effect === 'level_up') {
                var lvlBefore = target.level;
                target.level++;
                var base = PMZ.Data.pokemon(target.species);
                if (base) {
                    target.calculateStats();
                    target.maxHp = target.hp;
                    target.currentHp = Math.min(target.currentHp, target.maxHp);
                    var expNext = target.calcExp(target.level + 1, base.expRate);
                    var expCur = target.calcExp(target.level, base.expRate);
                    target.expToNext = expNext - expCur;
                    if (target.expToNext <= 0) target.expToNext = 100;
                    target.exp = 0;
                    target.learnNewMoves(base);
                }
                PMZ.Items.remove(key);
                var evo = PMZ.Evolution.checkAll(target);
                if (evo) {
                    PMZ.Evolution.evolve(target, evo);
                }
                var msg = target.name + ' grew to level ' + target.level + '!';
                return { success: true, msg: msg, levelUp: true, evolved: evo !== null };
            }
            return { success: false, msg: 'Cannot use that item' };
        }
        if (itemData.type === 'field') {
            if (itemData.effect === 'repel') {
                PMZ.Items.remove(key);
                return { success: true, msg: 'Used ' + itemData.name, repel: itemData.steps || 100 };
            }
            if (itemData.effect === 'escape') {
                PMZ.Items.remove(key);
                return { success: true, msg: 'Used Escape Rope', escape: true };
            }
            return { success: false, msg: 'Cannot use that here' };
        }
        if (itemData.effect === 'fish') {
            return { success: true, msg: 'Casting ' + itemData.name + '...', fish: itemData.rodTier || 'old' };
        }
        if (itemData.type === 'tm' || itemData.type === 'hm') {
            if (!target) return { success: false, msg: 'Select a Pokemon' };
            if (!itemData.move) return { success: false, msg: 'TM corrupted' };
            var moveData = PMZ.Data.move(itemData.move);
            if (!moveData) return { success: false, msg: 'Move not found' };
            if (!PMZ.Pokemon.canLearn(target, itemData.move)) {
                return { success: false, msg: target.name + ' no puede aprender ' + moveData.name };
            }
            var limit = PMZ.Pokemon.moveLimit();
            if (target.moves.length < limit) {
                PMZ.Pokemon._pushMove(target, itemData.move, moveData);
                PMZ.Items.remove(key);
                if (itemData.type === 'tm') {
                    return { success: true, learned: true, msg: target.name + ' aprendio ' + moveData.name + '! (TM consumido)' };
                } else {
                    return { success: true, learned: true, msg: target.name + ' aprendio ' + moveData.name + '!' };
                }
            }
            // Party full: open MoveLearn scene. TM is consumed only if learned.
            $gameTemp._pmzMoveLearn = { pokemon: target, newMove: itemData.move, tmKey: key };
            return { success: true, learned: false, needReplace: true, msg: target.name + ' debe olvidar un movimiento para aprender ' + moveData.name };
        }
        return { success: false, msg: 'Cannot use that item' };
    }
};





// ============================================================================
// genderRatio en pokemon.json: % macho (0=100% hembra, 100=100% macho, null=sin género)
// ============================================================================

PMZ.Pokemon.getGender = function(species) { return Game_Pokemon.getGender(species); };



// ============================================================================
// ============================================================================
// PMZ.Time - Ciclo dia/noche
// ============================================================================
PMZ.Time = {
    // Reloj persistente. Sin `_pmzTimeMinutes`, cae al reloj antiguo basado
    // en frames; con `_pmzTimeHour`, respeta saves antiguos con hora fijada.
    _system: function() { return typeof $gameSystem !== 'undefined' ? $gameSystem : null; },
    _wrap: function(n, max) { var m = Number(n) || 0; max = max || 24; return ((m % max) + max) % max; },
    _clampSpeed: function(n) { var v = Number(n); if (!isFinite(v)) v = 30; return Math.max(0, v); },
    _rawTotalMinutes: function() {
        var sys = this._system(); if (!sys) return 12 * 60;
        if (sys._pmzTimeMinutes !== undefined) return this._wrap(sys._pmzTimeMinutes, 1440);
        if (sys._pmzTimeHour !== undefined) return this._wrap(sys._pmzTimeHour, 24) * 60;
        // Compatibilidad con el reloj original: 0 = 6am; 1 juego-minuto
        // por 2 segundos reales. Si no hay frames, salida mediodía.
        var frames = sys._frameCount || (typeof Graphics !== 'undefined' ? Graphics.frameCount : 0) || 0;
        var totalMinutes = Math.floor(frames / 60 / 2);
        return this._wrap(6 * 60 + totalMinutes, 1440);
    },

    _sync: function() {
        var sys = this._system(); if (!sys) return;
        sys._pmzTimeHour = this.getHour();
        sys._pmzTimeMinute = this.getMinute();
    },

    _checkTimeEvolutions: function() {
        if (typeof PMZ !== 'undefined' && PMZ.Evolution && PMZ.Evolution.checkTimeEvolutions) PMZ.Evolution.checkTimeEvolutions();
    },

    getHour: function() { return Math.floor(this._rawTotalMinutes() / 60); },
    getMinute: function() { return Math.floor(this._rawTotalMinutes() % 60); },
    getDay: function() { var sys = this._system(); return sys ? Math.floor(Number(sys._pmzTimeDay) || 0) : 0; },

    getPeriod: function() {
        var sys = this._system();
        var mode = sys && (sys._pmzTimeMode || sys._pmzTimeDayNightMode);
        if (mode === 'day') return 'day';
        if (mode === 'night') return 'night';
        var h = this.getHour();
        if (h >= 5 && h < 10) return 'morning';
        if (h >= 10 && h < 17) return 'day';
        if (h >= 17 && h < 20) return 'evening';
        return 'night';
    },

    isNight: function() {
        var sys = this._system();
        var mode = sys && (sys._pmzTimeMode || sys._pmzTimeDayNightMode);
        if (mode === 'day') return false;
        if (mode === 'night') return true;
        var p = this.getPeriod();
        return p === 'night' || p === 'evening';
    },

    getDayNight: function() { return this.isNight() ? 'night' : 'day'; },
    getTime: function() {
        return { hour: this.getHour(), minute: this.getMinute(), day: this.getDay(), period: this.getPeriod(), dayNight: this.getDayNight(), isNight: this.isNight() };
    },
    formatTime: function() {
        var h = String(this.getHour()).padStart(2, '0');
        var m = String(this.getMinute()).padStart(2, '0');
        return 'Día ' + (this.getDay() + 1) + ' · ' + h + ':' + m + ' · ' + this.getDayNight();
    },

    getTint: function() {
        switch (this.getPeriod()) {
            case 'morning': return { r: 180, g: 180, b: 180, gray: 0 };
            case 'day': return { r: 0, g: 0, b: 0, gray: 0 };
            case 'evening': return { r: 140, g: 80, b: 40, gray: 20 };
            case 'night': return { r: 40, g: 40, b: 120, gray: 60 };
        }
    },

    applyTint: function() {
        if (typeof $gameScreen === 'undefined' || !$gameScreen || typeof $gameScreen.startTone !== 'function') return;
        var tint = this.getTint(); if (!tint) return;
        $gameScreen.startTone([tint.r - 128, tint.g - 128, tint.b - 128, tint.gray || 0], 30);
    },

    setTime: function(hour, minute, day) {
        var sys = this._system(); if (!sys) return;
        var h = Math.floor(Number(hour) || 0), m = Math.floor(Number(minute) || 0);
        var total = h * 60 + m; var dayCarry = Math.floor(total / 1440); var totalInDay = this._wrap(total, 1440);
        var baseDay = day !== undefined ? Math.floor(Number(day) || 0) : this.getDay();
        sys._pmzTimeMinutes = totalInDay; sys._pmzTimeDay = baseDay + dayCarry;
        sys._pmzTimeRemainder = 0; sys._pmzTimeLastRealTime = Date.now();
        this._sync(); this.applyTint(); this._checkTimeEvolutions(); return this.getTime();
    },
    setHour: function(h) { return this.setTime(h, 0); },
    setMinute: function(m) { return this.setTime(this.getHour(), m); },

    advanceMinutes: function(minutes) {
        var sys = this._system(); if (!sys) return this.getTime();
        var n = Number(minutes) || 0; if (!n) return this.getTime();
        var current = this._rawTotalMinutes(); var day = this.getDay();
        var next = current + n; var dayChange = Math.floor(next / 1440); var nextMinutes = this._wrap(next, 1440);
        var wasDayNight = this.getDayNight();
        sys._pmzTimeMinutes = nextMinutes; sys._pmzTimeDay = day + dayChange;
        this._sync(); if (wasDayNight !== this.getDayNight()) this._checkTimeEvolutions(); return this.getTime();
    },

    setDayNight: function(mode) {
        var sys = this._system(); if (!sys) return;
        mode = String(mode || 'auto').toLowerCase();
        if (mode === 'day') { sys._pmzTimeMode = 'day'; sys._pmzTimeMinutes = 12 * 60; }
        else if (mode === 'night') { sys._pmzTimeMode = 'night'; sys._pmzTimeMinutes = 0; }
        else { sys._pmzTimeMode = null; } // `auto` restaura natural
        if (mode === 'auto') { sys._pmzTimeMode = null; sys._pmzTimePaused = false; }
        sys._pmzTimeLastRealTime = Date.now(); this._sync(); this.applyTint(); this._checkTimeEvolutions(); return this.getTime();
    },
    setDay: function() { return this.setDayNight('day'); },
    setNight: function() { return this.setDayNight('night'); },
    setAuto: function() { return this.setDayNight('auto'); },
    toggleDayNight: function() { return this.setDayNight(this.isNight() ? 'day' : 'night'); },

    setPaused: function(paused) {
        var sys = this._system(); if (!sys) return; sys._pmzTimePaused = !!paused; sys._pmzTimeLastRealTime = Date.now(); sys._pmzTimeRemainder = 0; return this.getTime();
    },
    pause: function() { return this.setPaused(true); },
    resume: function() { return this.setPaused(false); },
    setSpeed: function(minutesPerRealMinute) { var sys = this._system(); if (!sys) return; sys._pmzTimeSpeed = this._clampSpeed(minutesPerRealMinute); return this.getTime(); },
    getSpeed: function() { var sys = this._system(); return sys && sys._pmzTimeSpeed !== undefined ? this._clampSpeed(sys._pmzTimeSpeed) : 30; },

    update: function() {
        var sys = this._system(); if (!sys) return;
        var now = Date.now(); var last = sys._pmzTimeLastRealTime;
        if (sys._pmzTimeMinutes === undefined) {
            sys._pmzTimeMinutes = this._rawTotalMinutes();
            sys._pmzTimeDay = sys._pmzTimeDay || 0;
        }
        if (last === undefined) { sys._pmzTimeLastRealTime = now; this._sync(); return; }
        var delta = Math.max(0, now - last); sys._pmzTimeLastRealTime = now;
        if (sys._pmzTimePaused) { sys._pmzTimeRemainder = 0; this._sync(); return; }
        var speed = sys._pmzTimeSpeed !== undefined ? this._clampSpeed(sys._pmzTimeSpeed) : 30; // 1 juego-minuto por 2 s reales
        if (speed <= 0) { sys._pmzTimeRemainder = 0; this._sync(); return; }
        var totalMinutes = (sys._pmzTimeRemainder || 0) + (delta * speed / 60000);
        var whole = Math.floor(totalMinutes); sys._pmzTimeRemainder = totalMinutes - whole;
        if (whole > 0) this.advanceMinutes(whole); else this._sync();
    },

    resetToSystem: function() {
        var sys = this._system(); if (!sys) return;
        delete sys._pmzTimeHour; delete sys._pmzTimeMinute; delete sys._pmzTimeMinutes; delete sys._pmzTimeDay;
        delete sys._pmzTimeMode; delete sys._pmzTimeDayNightMode; delete sys._pmzTimePaused; delete sys._pmzTimeSpeed;
        delete sys._pmzTimeRemainder; delete sys._pmzTimeLastRealTime; this.applyTint();
    }
};

// ============================================================================
// PMZ.Weather - Clima en batalla
// ============================================================================
PMZ.Weather = {
    _weather: 'none',
    _duration: 0,
    
    get weather() { return this._weather; },
    get duration() { return this._duration; },
    
    set: function(w, dur) {
        this._weather = w;
        this._duration = dur || 5;
        if (PMZ.Abilities && PMZ.Abilities.syncForecastAll) PMZ.Abilities.syncForecastAll();
    },
    is: function(type) {
        return this._weather === type;
    },
    clear: function() {
        this._weather = 'none';
        this._duration = 0;
        if (PMZ.Abilities && PMZ.Abilities.syncForecastAll) PMZ.Abilities.syncForecastAll();
    },
    tick: function() {
        if (this._duration > 0) {
            this._duration--;
            if (this._duration <= 0) this._weather = 'none';
        }
        if (PMZ.Abilities && PMZ.Abilities.syncForecastAll) PMZ.Abilities.syncForecastAll();
    },
    getEffect: function() {
        switch (this._weather) {
            case 'rain': return {
                typeResist: { fire: 0.5, water: 1.5 },
                solarBeamFail: true,
                synthesisHeal: 0.25,
                thunderAcc: 1.3
            };
            case 'sun': return {
                typeResist: { fire: 1.5, water: 0.5 },
                solarBeamSkip: true,
                synthesisHeal: 0.667,
                thunderAcc: 0.5
            };
            case 'sandstorm': return {
                typeResist: { rock: 1.5, ground: 1.5 },
                endDamage: 1/16,
                rockSpDefBoost: true
            };
            case 'hail': return {
                endDamage: 1/16,
                iceDefBoost: true
            };
            default: return {};
        }
    },
    // Apply weather effects in the battle scene
    applyToBattleScene: function(scene) {
        var effect = this.getEffect();
        // Puede llamarse sin escena (desde PMZ.Effects, que recibe el core) o
        // con una escena sin ventana de mensajes: el clima ya esta aplicado.
        var setMsg = function (text) {
            if (scene && scene._msgWindow && typeof scene._msgWindow.setText === 'function') {
                scene._msgWindow.setText(text);
            }
        };
        if (this._weather === 'rain') setMsg('¡Esta lloviendo!');
        else if (this._weather === 'sun') setMsg('¡El sol brilla intensamente!');
        else if (this._weather === 'sandstorm') setMsg('¡Hay una tormenta de arena!');
        else if (this._weather === 'hail') setMsg('¡Esta granizando!');
    }
};

// ============================================================================
// PMZ.Overworld - HM Surf integration with MZ vehicle system
// ============================================================================
// Uses the native MZ 'boat' vehicle exactly as configured in Database → System.
// No sprite overrides — whatever you set for "Bote" in the database is what shows.
// Tiles marked as boat-passable in the tileset (A3 water) are where surf works.
PMZ.Overworld = {
    _surfing: false,

    // Returns true if the player is currently standing on a water tile.
    // Detection uses multiple strategies in priority order, configurable
    // via `config.json > surfDetection`:
    //   "boat"       — uses $gameMap.isBoatPassable (tile flag 0x0200)
    //   "ship"       — uses $gameMap.isShipPassable (tile flag 0x0400)
    //   "terrain1"   — uses terrainTag === 1
    //   "terrain2"   — uses terrainTag === 2
    //   "boat_or_ship" — either flag
    //   "all"        — any of the above (most permissive)
    isOnWater: function() {
        if (!$gamePlayer || !$gameMap) return false;
        var direction = $gamePlayer.direction();
        var x = $gameMap.roundXWithDirection($gamePlayer.x, direction);
        var y = $gameMap.roundYWithDirection($gamePlayer.y, direction);
        var mode = (PMZ.Config && PMZ.Config.configValue)
            ? (PMZ.Config.configValue('surfDetection') || 'all')
            : 'all';
        return this._checkWater(x, y, mode);
    },

    // Returns true if the tile at (x, y) is water (per the chosen detection mode)
    isWaterAt: function(x, y, mode) {
        if (!$gameMap) return false;
        mode = mode || ((PMZ.Config && PMZ.Config.configValue)
            ? (PMZ.Config.configValue('surfDetection') || 'all')
            : 'all');
        return this._checkWater(x, y, mode);
    },

    // Internal: check water at (x, y) using given mode
    _checkWater: function(x, y, mode) {
        if (!$gameMap.isValid(x, y)) return false;
        switch (mode) {
            case 'boat':       return $gameMap.isBoatPassable(x, y);
            case 'ship':       return $gameMap.isShipPassable(x, y);
            case 'terrain1':   return $gameMap.terrainTag(x, y) === 1;
            case 'terrain2':   return $gameMap.terrainTag(x, y) === 2;
            case 'boat_or_ship': return $gameMap.isBoatPassable(x, y) || $gameMap.isShipPassable(x, y);
            case 'all':
            default:
                return $gameMap.isBoatPassable(x, y)
                    || $gameMap.isShipPassable(x, y)
                    || $gameMap.terrainTag(x, y) === 1
                    || $gameMap.terrainTag(x, y) === 2;
        }
    },

    // Returns true if the player has a non-fainted pokemon that knows 'surf'
    hasSurfPokemon: function() {
        if (!$gamePMZ) return false;
        var party = $gamePMZ.party();
        for (var i = 0; i < party.length; i++) {
            var p = party[i];
            if (!p || PMZ.Pokemon.isFainted(p)) continue;
            if (!p.moves) continue;
            for (var j = 0; j < p.moves.length; j++) {
                if (p.moves[j].name === 'surf' || p.moves[j].key === 'surf') return true;
            }
        }
        return false;
    },

    // Returns true if the player is currently surfing
    isSurfing: function() {
        return $gamePlayer && ($gamePlayer.isInBoat() || $gamePlayer.isInShip());
    },

    // Returns the name of the pokemon carrying the player (first with surf)
    getSurfPokemonName: function() {
        if (!$gamePMZ) return 'Pokemon';
        var party = $gamePMZ.party();
        for (var i = 0; i < party.length; i++) {
            var p = party[i];
            if (!p || PMZ.Pokemon.isFainted(p) || !p.moves) continue;
            for (var j = 0; j < p.moves.length; j++) {
                if (p.moves[j].name === 'surf' || p.moves[j].key === 'surf') {
                    return p.nickname || p.name;
                }
            }
        }
        return 'Pokemon';
    },

    // Try to start surfing. Uses native MZ vehicle mounting:
    //  - places the vehicle on the water tile in front of the player
    //  - calls getOnVehicle() which steps forward, hides player, shows vehicle
    // Returns true on success, false otherwise.
    startSurf: function() {
        if (this.isSurfing()) return true;
        if (!this.hasSurfPokemon()) {
            if ($gameMessage) $gameMessage.add('Ningun Pokemon puede usar Surf.');
            return false;
        }
        if (!this.isOnWater()) {
            if ($gameMessage) $gameMessage.add('Aqui no hay agua.');
            return false;
        }
        var d = $gamePlayer.direction();
        var x2 = $gameMap.roundXWithDirection($gamePlayer.x, d);
        var y2 = $gameMap.roundYWithDirection($gamePlayer.y, d);
        var vehicleType = (PMZ.Config && PMZ.Config.configValue)
            ? (PMZ.Config.configValue('surfVehicle') || 'boat')
            : 'boat';
        var vehicle = $gameMap.vehicle(vehicleType);
        if (!vehicle) {
            if ($gameMessage) $gameMessage.add('No se puede usar Surf aqui.');
            return false;
        }
        // Reload settings from System.json to ensure correct sprite
        vehicle.loadSystemSettings();
        // Apply speed boost
        var speed = (PMZ.Config && PMZ.Config.configValue)
            ? (PMZ.Config.configValue('surfSpeed') || 5)
            : 5;
        vehicle.setMoveSpeed(Math.min(6, Math.max(4, speed)));
        // Place the vehicle on the water tile and mount natively
        vehicle.setLocation($gameMap.mapId(), x2, y2);
        vehicle.refresh();
        if ($gamePlayer.getOnVehicle()) {
            this._surfing = true;
            if ($gameMessage) {
                $gameMessage.add(this.getSurfPokemonName() + ' usa Surf!');
            }
            return true;
        }
        return false;
    },

    // Exit surfing. Uses native MZ dismounting:
    //  - calls getOffVehicle() which steps forward, shows player, hides vehicle
    endSurf: function() {
        if (!this.isSurfing()) return false;
        if ($gamePlayer.getOffVehicle()) {
            this._surfing = false;
            if ($gameMessage) {
                $gameMessage.add(this.getSurfPokemonName() + ' dejo de surfear.');
            }
            return true;
        }
        return false;
    }
};

// Aliases for cuttable trees, etc. (placeholder for future HMs)
PMZ.Overworld.canCut = function() { return false; };
PMZ.Overworld.canStrength = function() { return false; };



// Fishing
PMZ.Fishing = {
    useRod: function(rodKey) {
        var itemData = PMZ.Data.item(rodKey);
        if (!itemData || itemData.effect !== 'fish') return { ok: false, msg: 'No es una caña de pescar!' };
        
        var tier = itemData.rodTier || 'old';
        var wild = PMZ.Encounter.rollFish(tier);
        if (!wild) {
            return { ok: false, msg: 'No hay peces aqui!' };
        }
        return { ok: true, pokemon: wild, msg: 'Un ' + wild.name + ' salvaje mordio el anzuelo!' };
    }
};

// ============================================================================
// PMZ.Badges - Sistema de medallas
// ============================================================================
PMZ.Badges = {
    list: function() {
        var data = PMZ.Data._cache.badges;
        return data && data.badges ? data.badges : [];
    },
    get: function(key) {
        var list = this.list();
        for (var i = 0; i < list.length; i++) {
            if (list[i].key === key) return list[i];
        }
        return null;
    },
    levelCap: function() {
        var caps = this.list().map(function(b) { return b.levelCap || 100; });
        caps.sort(function(a, b) { return a - b; });
        var count = $gamePMZ ? $gamePMZ.badgeCount() : 0;
        if (count <= 0) return Math.min(caps[0] || 20, 20);
        var index = Math.min(count - 1, caps.length - 1);
        return caps[index];
    },
    canUseHM: function(hmKey) {
        if (!hmKey) return true;
        var list = this.list();
        for (var i = 0; i < list.length; i++) {
            if (list[i].hm === hmKey) {
                return $gamePMZ ? $gamePMZ.hasBadge(list[i].key) : false;
            }
        }
        return false;
    },
    obeyCheck: function(pokemon) {
        // Returns true if the Pokémon obeys based on badges
        var cap = PMZ.Badges.levelCap();
        return pokemon.level <= cap;
    }
};

// ============================================================================
// PMZ.FieldMoves - acciones de MO en el mapa
// ============================================================================
PMZ.FieldMoves = {
    aliases: {
        hmcut: 'cut', hmfly: 'fly', hmsurf: 'surf', hmstrength: 'strength',
        hmflash: 'flash', hmrocksmash: 'rocksmash', hmwaterfall: 'waterfall',
        hmdive: 'dive', hmwhirlpool: 'whirlpool', rock_smash: 'rocksmash'
    },

    _key: function(moveKey) {
        var key = String(moveKey || '').toLowerCase();
        return this.aliases[key] || key;
    },

    _msg: function(text) { if ($gameMessage) $gameMessage.add(text); },

    _triggerFrontEvent: function(moveKey) {
        if ($gameTemp) {
            $gameTemp._pmzFieldMove = moveKey;
            $gameTemp._pmzFieldMoveOnce = moveKey;
        }
        if ($gamePlayer && typeof $gamePlayer.checkEventTriggerThere === 'function') {
            $gamePlayer.checkEventTriggerThere([0, 1, 2]);
        }
    },

    _transferTo: function(dest) {
        if (!dest || !$gamePlayer || typeof $gamePlayer.reserveTransfer !== 'function') return false;
        var mapId = Number(dest.mapId || dest.map || dest.mapIdx) || 0;
        if (!mapId) return false;
        var x = Number(dest.x); if (!isFinite(x)) x = 0;
        var y = Number(dest.y); if (!isFinite(y)) y = 0;
        var direction = Number(dest.direction || dest.dir) || 0;
        var fadeType = dest.fadeType !== undefined ? Number(dest.fadeType) : 2;
        $gamePlayer.reserveTransfer(mapId, Math.floor(x), Math.floor(y), direction, fadeType);
        return true;
    },

    _argsDestination: function(args) {
        args = args || {};
        var mapId = Number(args.mapId || args.map || args.destinationMapId) || 0;
        if (args.mapName && typeof $gameMapInfos !== 'undefined' && $gameMapInfos) {
            var wanted = String(args.mapName).toLowerCase();
            for (var i = 1; i < $gameMapInfos.length; i++) {
                var info = $gameMapInfos[i];
                if (info && String(info.name || '').toLowerCase() === wanted) { mapId = info.id; break; }
            }
        }
        if (!mapId) return null;
        return { mapId: mapId, x: args.x || 0, y: args.y || 0, direction: args.direction || args.dir || 0 };
    },

    use: function(moveKey, user, args) {
        args = args || {};
        var key = this._key(moveKey);
        if (!key) return { used: false, msg: 'Falta el nombre de la MO.' };

        var force = args.force === true || args.force === 'true';
        if (!force && PMZ.HM && PMZ.HM.canUse) {
            var check = PMZ.HM.canUse(key);
            if (!check.can) return { used: false, msg: check.reason || 'No puedes usar esa MO ahora.' };
        }

        switch (key) {
        case 'cut':
            this._triggerFrontEvent(key); return { used: true, msg: 'Se usa Cut.' };
        case 'rocksmash':
            this._triggerFrontEvent(key); return { used: true, msg: 'Se usa Rock Smash.' };
        case 'strength':
            this._triggerFrontEvent(key); return { used: true, msg: 'Se usa Strength.' };
        case 'waterfall':
            this._triggerFrontEvent(key); return { used: true, msg: 'Se usa Waterfall.' };
        case 'whirlpool':
            this._triggerFrontEvent(key); return { used: true, msg: 'Se usa Whirlpool.' };
        case 'flash':
            this._triggerFrontEvent(key);
            if (typeof $gameScreen !== 'undefined' && $gameScreen) {
                if (typeof $gameScreen.startFlash === 'function') $gameScreen.startFlash([255, 255, 255, 255], 30);
                if ($gameTemp) $gameTemp._pmzFlash = true;
                $gameScreen._brightness = 255;
            }
            return { used: true, msg: 'Se usa Flash.' };
        case 'surf':
            if (PMZ.Overworld) {
                if (PMZ.Overworld.isSurfing && PMZ.Overworld.isSurfing()) {
                    PMZ.Overworld.endSurf(); return { used: true, msg: 'Se baja de Surf.' };
                }
                if (PMZ.Overworld.startSurf) {
                    var surfOk = PMZ.Overworld.startSurf();
                    return { used: surfOk, msg: surfOk ? 'Se usa Surf.' : '' };
                }
            }
            return { used: false, msg: 'No se puede usar Surf aqui.' };
        case 'fly': {
            var dest = this._argsDestination(args);
            if (!dest && $gamePMZ && typeof $gamePMZ.lastPokeCenter === 'function') dest = $gamePMZ.lastPokeCenter();
            if (!this._transferTo(dest)) return { used: false, msg: 'Fly necesita destino (mapId,x,y) o un Pokecenter registrado.' };
            return { used: true, msg: 'Se usa Fly.' };
        }
        case 'dive': {
            var diveDest = this._argsDestination(args);
            if (!diveDest && $gamePlayer && $gamePlayer._pmzDiveReturn) diveDest = $gamePlayer._pmzDiveReturn;
            if (!diveDest) return { used: false, msg: 'Dive necesita destino (mapId,x,y); no hay retorno registrado.' };
            if ($gamePlayer && $gamePlayer._pmzDiveReturn && !this._argsDestination(args)) {
                var returnDest = $gamePlayer._pmzDiveReturn; $gamePlayer._pmzDiveReturn = null; this._transferTo(returnDest);
            } else {
                if ($gamePlayer) $gamePlayer._pmzDiveReturn = { mapId: $gameMap._mapId, x: $gamePlayer.x, y: $gamePlayer.y };
                this._transferTo(diveDest);
            }
            return { used: true, msg: 'Se usa Dive.' };
        }
        default:
            return { used: false, msg: 'MO no reconocida: ' + key };
        }
    }
};

// ============================================================================
// PMZ.HM - Movimientos de MO (campo)
// ============================================================================
PMZ.HM = {
    isHM: function(moveKey) {
        var md = PMZ.Data.move(moveKey);
        return md && md.hm === true;
    },
    isHMMove: function(move) {
        return move && move.key && this.isHM(move.key);
    },
    canUse: function(moveKey) {
        // Check if any party Pokémon knows this HM and player has the badge
        var md = PMZ.Data.move(moveKey);
        if (!md || !md.hm) return { can: false, reason: '' };
        // Find badge required
        var badges = PMZ.Badges.list();
        var requiredBadge = '';
        for (var i = 0; i < badges.length; i++) {
            if (badges[i].hm === moveKey) { requiredBadge = badges[i].key; break; }
        }
        if (requiredBadge && $gamePMZ && !$gamePMZ.hasBadge(requiredBadge)) {
            return { can: false, reason: 'Necesitas la Medalla ' + (PMZ.Badges.get(requiredBadge) ? PMZ.Badges.get(requiredBadge).name : requiredBadge) + '!' };
        }
        // Find a Pokémon that knows this move
        var party = $gamePMZ ? $gamePMZ.party() : [];
        for (var j = 0; j < party.length; j++) {
            var pkmn = party[j];
            if (!pkmn || pkmn.currentHp <= 0) continue;
            for (var k = 0; k < pkmn.moves.length; k++) {
                if (pkmn.moves[k].key === moveKey) {
                    return { can: true, pokemon: pkmn, reason: '' };
                }
            }
        }
        return { can: false, reason: 'Ningun Pokemon conoce ese MO!' };
    },
    useHM: function(moveKey, user, args) {
        return PMZ.FieldMoves.use(moveKey, user, args || {});
    },

    // Un solo comando de plugin para tener todas las MO disponibles.
    // Añade todos los objetos MO, enseña todas las MO posibles y concede
    // medallas. Con los 4 slots normales por Pokemon, reemplaza el ultimo slot
    // si hace falta; no toca TMs ni movimientos ya aprendidos.
    unlockAllMO: function() {
        var items = (PMZ.Data && PMZ.Data._cache && PMZ.Data._cache.items) || {};
        var hmItemKeys = Object.keys(items).filter(function(key) { return items[key] && items[key].type === 'hm'; });
        var hmMoves = [];
        hmItemKeys.forEach(function(key) {
            var moveKey = items[key].move;
            if (moveKey && hmMoves.indexOf(moveKey) < 0 && PMZ.Data.move(moveKey)) hmMoves.push(moveKey);
        });

        var itemsAdded = 0;
        hmItemKeys.forEach(function(key) {
            if (PMZ.Items && PMZ.Items.has && PMZ.Items.has(key)) return;
            if (PMZ.Items && PMZ.Items.add) { PMZ.Items.add(key, 1); itemsAdded++; }
        });

        var movesTaught = 0;
        var party = (typeof $gamePMZ !== 'undefined' && $gamePMZ) ? $gamePMZ.party() : [];
        (party || []).forEach(function(pokemon) {
            if (!pokemon) return;
            hmMoves.forEach(function(moveKey) {
                if (PMZ.Pokemon.forceTeachMove(pokemon, moveKey)) movesTaught++;
            });
        });

        var badgesGranted = 0;
        if (PMZ.Badges && PMZ.Badges.list && typeof $gamePMZ !== 'undefined' && $gamePMZ) {
            PMZ.Badges.list().forEach(function(badge) {
                if (!badge || !badge.key || $gamePMZ.hasBadge(badge.key)) return;
                $gamePMZ.giveBadge(badge.key); badgesGranted++;
            });
        }

        var result = { itemsAdded: itemsAdded, hmItems: hmItemKeys.length, hmMoves: hmMoves.length,
            movesTaught: movesTaught, badgesGranted: badgesGranted };
        if (PMZ.Menu) PMZ.Menu._unlockAllMO = result;
        return result;
    }
};

PMZ.HM.unlockAllHM = PMZ.HM.unlockAllMO;

// ============================================================================
// PMZ.Safari - Zona Safari
// ============================================================================
PMZ.Safari = {
    start: function(type) {
        $gamePMZ.setSafariBalls(30);
        $gamePMZ.setSafariSteps(500);
    },
    
    encounter: function() {
        var enc = PMZ.Data.encounter();
        if (!enc) return null;
        var data = enc.byType ? (enc.byType['safari_grass'] || enc.byType['safari_water']) : null;
        if (!data || !data.pokemon || data.pokemon.length === 0) return null;
        var chosen = PMZ.Encounter._select(data.pokemon);
        if (!chosen) return null;
        var level = chosen.minLevel + Math.floor(Math.random() * (chosen.maxLevel - chosen.minLevel + 1));
        return PMZ.Pokemon.create(chosen.species, level);
    },
    
    calcCapture: function(pokemon, baitCount, rockCount) {
        var a = pokemon.catchRate || 45;
        var hpMax = pokemon.maxHp;
        var hpCur = pokemon.currentHp;
        // Safari formula: ((3*max - 2*cur) * rate) / (3*max) * bait/rock modifiers
        var baitMod = baitCount > 0 ? Math.pow(0.9, baitCount) : 1;
        var rockMod = rockCount > 0 ? Math.pow(1.1, rockCount) : 1;
        var rate = Math.floor(((3 * hpMax - 2 * hpCur) * a * 1.5) / (3 * hpMax) * baitMod * rockMod);
        if (rate >= 255) return { rate: 255, shakes: 4, captured: true };
        var shake = Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, rate))));
        var shakes = 0;
        for (var i = 0; i < 4; i++) {
            if (Math.floor(Math.random() * 65536) < shake) shakes++;
        }
        return { rate: rate, shakes: shakes, captured: shakes >= 4 };
    },
    
    step: function() {
        var steps = $gamePMZ.safariSteps();
        if (steps <= 0) return { over: true, msg: 'Se acabo el tiempo en la Zona Safari!' };
        $gamePMZ.setSafariSteps(steps - 1);
        if ($gamePMZ.safariSteps() <= 0) return { over: true, msg: 'Se acabo el tiempo en la Zona Safari!' };
        return { over: false };
    },
    
    fleeChance: function(pokemon, baitCount) {
        return Math.min(50, 10 + baitCount * 5 + Math.floor((50 - pokemon.catchRate) / 5));
    },
    
    stepCheck: function() {
        var result = this.step();
        if (result.over) {
            PMZ.Encounter.endBattle();
        }
        return result;
    }
};

// ============================================================================
// PMZ.Utils
// ============================================================================
PMZ.Utils = {
    capitalize: function(s) {
        if (!s) return '';
        return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    },
    
    typeColor: function(t) {
        var td = PMZ.Data.type(t);
        return td ? td.color : '#A8A878';
    },
    
    drawTypeBadge: function(contents, typeKey, x, y, w, h, onReady) {
        var bmp = PMZ.Data.typeImage(typeKey);
        if (bmp && bmp.isReady()) {
            contents.blt(bmp, 0, 0, bmp.width, bmp.height, x, y, w, h);
        } else {
            // Placeholder mientras carga. Sin listener la insignia se quedaria
            // en un rectangulo de color para siempre, aunque la imagen ya este
            // lista: se avisa UNA vez por bitmap para que el panel se repinte.
            var tc = this.typeColor(typeKey);
            contents.fillRect(x, y, w, h, tc);
            if (bmp && !bmp.isError() && typeof onReady === 'function') {
                bmp.addLoadListener(function(loaded) {
                    if (loaded && loaded.isReady()) {
                        try { onReady(); } catch (e) {}
                    }
                });
            }
        }
    },
    
    getConfigText: function(key, fallback) {
        var cfg = PMZ.Data.config();
        if (!cfg || !cfg.textSettings) return fallback;
        return cfg.textSettings[key] || fallback;
    }
};

// ============================================================================
// PMZ.Icons - Carga y cache de iconos de Pokemon desde img/pictures/Gen 1-6 Icons
// ============================================================================
PMZ.Icons = {
    _folder: 'Gen 1-6 Icons',
    _cache: {},
    
    getBitmap: function(id, suffix) {
        if (id == null) id = 'egg';
        suffix = suffix || '';
        var key = String(id) + suffix;
        if (this._cache[key]) return this._cache[key];
        if (key === 'egg') {
            this._cache[key] = ImageManager.loadPicture(this._folder + '/egg');
        } else {
            this._cache[key] = ImageManager.loadPicture(this._folder + '/' + key);
        }
        return this._cache[key];
    },
    
    drawIcon: function(contents, id, x, y, w, h, suffix, onReady) {
        var bmp = this.getBitmap(id, suffix);
        if (bmp.isReady()) {
            contents.blt(bmp, 0, 0, bmp.width, bmp.height, x, y, w, h);
        } else if (!bmp.isError()) {
            if (typeof onReady === 'function') {
                // La pagina/lista que pidio el icono quiere REPINTARSE cuando
                // este cargue (asi el icono nunca se queda fijo ni se dibuja
                // el icono de una especie en otra). Se llama SOLO una vez por
                // bitmap en el callback; no hace su propio blt.
                bmp.addLoadListener(function(loaded) {
                    if (loaded && loaded.isReady() && typeof onReady === 'function') {
                        try { onReady(); } catch (e) {}
                    }
                });
            } else {
                // Modo antiguo: dibuja SOLO el icono cuando este listo (blt
                // directo). No se redibuja el contenedor completo: con listas
                // grandes (pokedex 386) un refresh por carga encadena cientos
                // de refrescos y congela el juego. Los bitmaps que fallaron
                // (icono inexistente) no registran listener, evitando acumular
                // callbacks muertos en cada refresh.
                bmp.addLoadListener(function(loaded) {
                    if (contents && loaded && loaded.isReady()) {
                        try { contents.blt(loaded, 0, 0, loaded.width, loaded.height, x, y, w, h); } catch (e) {}
                    }
                });
            }
        }
    }
};

// ============================================================================
// PMZ.ItemIcons - Iconos de objetos desde img/pictures/Gen 1-6 Items.
// Cada item puede definir "icon": "nombre" (sin extension) en items.json;
// si no lo define, se intenta con el key del item. Cuando el icono no existe
// en la carpeta (carga fallida), se cae a un fallback de color por tipo.
// ============================================================================
PMZ.ItemIcons = {
    _folder: 'Gen 1-6 Items',
    _cache: {},
    // Keys cuyo archivo no coincide con el nombre del item
    // ("Caña Vieja" -> old-rod, "TwistedSpoon" -> twisted-spoon, ...)
    _aliases: {
        'kingsrock': 'kings-rock',
        'guardspec': 'guard-spec',
        'oldrod': 'old-rod',
        'goodrod': 'good-rod',
        'superrod': 'super-rod',
        'cheriberry': 'cheri-berry',
        'oranberry': 'oran-berry',
        'sitrusberry': 'sitrus-berry',
        'lumberry': 'lum-berry',
        'rawstberry': 'rawst-berry',
        'aspearberry': 'aspear-berry',
        'pechaberry': 'pecha-berry',
        'persimberry': 'persim-berry',
        'chestoberry': 'chesto-berry',
        'leppaberry': 'leppa-berry',
        'redorb': 'red-orb',
        'blueorb': 'blue-orb',
        'upgrade': 'up-grade',
        'twistedspoon': 'twisted-spoon',
        'silverpowder': 'silver-powder',
        'blackglasses': 'black-glasses',
        'deepseatooth': 'deep-sea-tooth',
        'deepseascale': 'deep-sea-scale'
    },
    // Items sin arte en la carpeta; no intentar cargar
    _noArt: { 'miracleberry': true, 'berserkgene': true },

    // "Super Potion" -> "super-potion", "X Attack" -> "x-attack", "Poké Ball" -> "poke-ball"
    _slug: function(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    },

    iconName: function(key, itemData) {
        var d = itemData || PMZ.Data.item(key);
        if (!d) return null;
        if (d.icon) return d.icon;
        if (this._aliases[key]) return this._aliases[key];
        // TMs/HMs: el archivo se nombra por el tipo del movimiento
        if (d.type === 'tm' || d.type === 'hm') {
            var mv = PMZ.Data.move ? PMZ.Data.move(d.move) : null;
            var mt = (mv && mv.type) ? String(mv.type).toLowerCase() : '';
            if (mt) return (d.type === 'hm' ? 'hm-' : 'tm-') + mt;
        }
        var slug = this._slug(d.name);
        if (slug) return slug;
        return this._slug(key);
    },

    // Devuelve la ruta del archivo (con o sin sufijo -B)
    resolvePath: function(name) {
        var base = 'img/pictures/' + this._folder + '/' + name;
        return base;
    },

    getBitmap: function(key, itemData) {
        var name = this.iconName(key, itemData);
        if (!name) return null;
        if (this._noArt[key]) return null;
        var cacheKey = name;
        if (this._cache[cacheKey]) return this._cache[cacheKey];
        var bmp = ImageManager.loadPicture(this._folder + '/' + name + '-B');
        if (!bmp || !bmp.isReady || bmp.isError()) {
            bmp = ImageManager.loadPicture(this._folder + '/' + name);
        }
        this._cache[cacheKey] = bmp;
        return bmp;
    },

    drawIcon: function(contents, key, itemData, x, y, w, h, onReady) {
        var bmp = this.getBitmap(key, itemData);
        if (!bmp) return;
        if (bmp.isReady()) {
            contents.blt(bmp, 0, 0, bmp.width, bmp.height, x, y, w, h);
        } else if (onReady) {
            bmp.addLoadListener(function() { onReady(); });
        }
    }
};
// ============================================================================
// Hooks a Game_Player - Pasos y encuentros
// ============================================================================
(function() {
    var _increaseSteps = Game_Player.prototype.increaseSteps;
    Game_Player.prototype.increaseSteps = function() {
        _increaseSteps.call(this);
        
        if (PMZ.Encounter && PMZ.Encounter.addStep) {
            if (PMZ.Encounter.addStep()) {
                $gameTemp._pmzEncounter = true;
            }
        }
    };
    
    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        
        if ($gameTemp._pmzEncounter) {
            $gameTemp._pmzEncounter = false;
            this._startPmzEncounter();
        }
    };
    
    // Process daycare eggs each step
    var _Game_Player_increaseSteps = Game_Player.prototype.increaseSteps;
    Game_Player.prototype.increaseSteps = function() {
        _Game_Player_increaseSteps.call(this);
        var party = $gamePMZ ? $gamePMZ.party() : [];
        // Daycare egg hatching
        for (var i = 0; i < party.length; i++) {
            if (party[i] && party[i].isEgg) {
                var close = party[i].hatchSteps && party[i].eggSteps >= party[i].hatchSteps - 100;
                var result = PMZ.Daycare.hatchCheck(party[i]);
                if (result && result.hatched) {
                    var species = party[i].species;
                    var speciesName = (PMZ.Data.pokemon(species) && PMZ.Data.pokemon(species).name) || species;
                    party[i] = result.pokemon;
                    $gameTemp._pmzEggHatched = true;
                    $gameTemp._pmzEggHatchedName = speciesName;
                    $gameTemp._pmzEggHatchedSpecies = species;
                    // Register the hatched Pokemon in the Pokedex (caught + seen)
                    PMZ.Pokedex.registerCaught(species);
                    // Queue notification messages (shown on next free moment)
                    if ($gameMessage) {
                        var hatchedMsg = PMZ.Utils.getConfigText('eggHatchedMsg', '¡{name} salio del huevo!');
                        $gameMessage.add(hatchedMsg.replace(/\{name\}/g, speciesName));
                    }
                } else if (close && !party[i]._crackingNotified) {
                    // Egg is getting close to hatching (last 100 steps) - show message once
                    party[i]._crackingNotified = true;
                    if ($gameMessage) {
                        var crackingMsg = PMZ.Utils.getConfigText('eggCrackingMsg', '¡El huevo se esta agrietando!');
                        $gameMessage.add(crackingMsg);
                    }
                }
            }
            // Happiness gain for walking
            if (party[i] && !party[i].isEgg && !PMZ.Pokemon.isFainted(party[i])) {
                party[i].happiness = Math.min(255, (party[i].happiness || 70) + 1);
            }
        }
        // Safari step tracking
        if ($gamePMZ && $gamePMZ.safariBalls() > 0 && $gamePMZ.safariSteps() > 0) {
            var result2 = PMZ.Safari.stepCheck();
            if (result2.over && !PMZ.Encounter.inBattle) {
                $gamePMZ.setSafariBalls(0);
                $gamePMZ.setSafariSteps(0);
            }
        }
    };
    
    // Day/Night tint on map
    var _Scene_Map_update2 = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update2.call(this);
        if (PMZ.Time && PMZ.Time.update) PMZ.Time.update();
        if (PMZ.Evolution && PMZ.Evolution.processPendingOnMap) PMZ.Evolution.processPendingOnMap();
        if (PMZ.Time && Graphics.frameCount % 120 === 0) PMZ.Time.applyTint();
    };
    
    Scene_Map.prototype._startPmzEncounter = function() {
        var isSafari = $gamePMZ && $gamePMZ.safariBalls() > 0 && $gamePMZ.safariSteps() > 0;
        var wild = isSafari ? PMZ.Safari.encounter() : PMZ.Encounter.rollWild();
        if (wild && typeof PMZ.Battle !== 'undefined') {
            PMZ.Pokedex.registerSeen(wild.species);
            PMZ.Battle.startWild(wild.species, wild.level);
            if (typeof Scene_PMZ_Battle !== 'undefined') {
                SceneManager.push(Scene_PMZ_Battle);
            }
        }
    };
})();

// ============================================================================
// Replace default MZ menu with Pokemon main menu
// ============================================================================
(function() {
    var _push = SceneManager.push;
    SceneManager.push = function(sceneClass) {
        if (sceneClass === Scene_Menu && typeof Scene_PMZ_MainMenu !== 'undefined' && $gamePMZ) {
            sceneClass = Scene_PMZ_MainMenu;
        }
        _push.call(this, sceneClass);
    };
})();

// ============================================================================
// Boot - Cargar datos al iniciar
// ============================================================================
(function() {
    var _Scene_Boot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        _Scene_Boot_start.call(this);
        
        var params = PluginManager.parameters('PMZ_Core');
        PMZ._params = params;
        
        PMZ.Data.loadAll();
        console.log('[PMZ] Core v' + PMZ.version + ' initialized');
    };
})();

// ============================================================================
// Plugin Command Registration
// ============================================================================
(function() {
    PluginManager.registerCommand('PMZ_Core', 'openCenter', function(args) {
        if (typeof Scene_PMZ_Center !== 'undefined') {
            SceneManager.push(Scene_PMZ_Center);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'openMart', function(args) {
        if (typeof Scene_PMZ_Shop !== 'undefined') {
            SceneManager.push(Scene_PMZ_Shop);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'openBag', function(args) {
        if (typeof Scene_PMZ_Bag !== 'undefined') {
            SceneManager.push(Scene_PMZ_Bag);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'time', function(args) {
        args = args || {};
        var mode = String(args.mode || 'auto').toLowerCase();
        var time = PMZ.Time;
        if (mode === 'day') time.setDayNight('day');
        else if (mode === 'night') time.setDayNight('night');
        else if (mode === 'auto' || mode === 'automatic') time.setDayNight('auto');
        else if (mode === 'set' || mode === 'settime') {
            var hour = Number(args.hour); if (!isFinite(hour)) hour = 12;
            var minute = Number(args.minute); if (!isFinite(minute)) minute = 0;
            time.setTime(hour, minute);
        } else if (mode === 'pause' || mode === 'paused') time.pause();
        else if (mode === 'resume' || mode === 'unpause') time.resume();
        else if (mode === 'speed') {
            var speed = Number(args.speed); if (!isFinite(speed)) speed = 30;
            time.setSpeed(speed);
        } else if (mode === 'toggle') time.toggleDayNight();
        else if (mode === 'reset') time.resetToSystem();
        // mode=show y cualquier modo conocido muestran el estado; no se ejecuta silenciosamente.
        if ($gameMessage) {
            var info = time.formatTime ? time.formatTime() : (time.getHour() + ':' + time.getMinute());
            $gameMessage.add(info + ' · velocidad ' + (time.getSpeed ? time.getSpeed() : 30));
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'healParty', function(args) {
        PMZ.Party.healAll();
        if ($gameMessage) {
            $gameMessage.add('¡Tus Pokémon han sido curados!');
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'useSurf', function(args) {
        // Triggered by the player (button/action) when adjacent to a water tile.
        // Returns silently with a message if the conditions aren't met.
        if (typeof PMZ === 'undefined' || !PMZ.Overworld) return;
        if (PMZ.Overworld.isSurfing()) {
            // Already surfing — try to dismount
            PMZ.Overworld.endSurf();
            return;
        }
        if (!PMZ.Overworld.hasSurfPokemon()) {
            if ($gameMessage) $gameMessage.add('Ningun Pokemon puede usar Surf.');
            return;
        }
        if (!PMZ.Overworld.isOnWater()) {
            if ($gameMessage) $gameMessage.add('Aqui no hay agua.');
            return;
        }
        PMZ.Overworld.startSurf();
    });

    PluginManager.registerCommand('PMZ_Core', 'giveMoney', function(args) {
        var amount = Number(args.amount) || 0;
        PMZ.Money.add(amount);
    });

    PluginManager.registerCommand('PMZ_Core', 'takeMoney', function(args) {
        var amount = Number(args.amount) || 0;
        PMZ.Money.remove(amount);
    });

    PluginManager.registerCommand('PMZ_Core', 'giveItem', function(args) {
        var key = String(args.itemKey || '').toLowerCase().replace(/\s+/g, '_');
        var amount = Number(args.amount) || 1;
        if (!key) {
            console.warn('[PMZ] giveItem: no itemKey specified');
            return;
    }
    PMZ.Items.add(key, amount);
    var itemName = (PMZ.Data.item(key) && PMZ.Data.item(key).name) || key;
        var cfg = PMZ.Data.config();
        var msg = (cfg && cfg.textSettings && cfg.textSettings.giveItemMsg) || '¡Recibiste {item} x{count}!';
        msg = msg.replace('{item}', itemName).replace('{count}', amount);
        if ($gameMessage) $gameMessage.add(msg);
        console.log('[PMZ] giveItem: ' + key + ' x' + amount);
    });

    PluginManager.registerCommand('PMZ_Core', 'takeItem', function(args) {
        var key = String(args.itemKey || '').toLowerCase().replace(/\s+/g, '_');
        var amount = Number(args.amount) || 1;
        if (!key) {
            console.warn('[PMZ] takeItem: no itemKey specified');
            return;
    }
    PMZ.Items.remove(key, amount);
        var itemName = (PMZ.Data.item(key) && PMZ.Data.item(key).name) || key;
        var cfg = PMZ.Data.config();
        var msg = (cfg && cfg.textSettings && cfg.textSettings.takeItemMsg) || 'Se quitó {item} x{count} de la mochila.';
        msg = msg.replace('{item}', itemName).replace('{count}', amount);
        if ($gameMessage) $gameMessage.add(msg);
        console.log('[PMZ] takeItem: ' + key + ' x' + amount);
    });

    PluginManager.registerCommand('PMZ_Core', 'startSafari', function(args) {
        var type = String(args.type || 'grass').toLowerCase();
        PMZ.Safari.start(type);
        $gamePMZ.setSafariSteps(500);
        $gamePMZ.setSafariBalls(30);
        var result = PMZ.Safari.encounter();
        if (result) {
            PMZ.Battle.startWild(result.species, result.level);
            $gamePMZ._wildPokemon = result;
            SceneManager.push(Scene_PMZ_Battle);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'daycareDeposit', function(args) {
        var slot = Number(args.slot) || 0;
        var partyIndex = Number(args.partyIndex) || 0;
        var pkmn = $gamePMZ.party()[partyIndex];
        if (pkmn) PMZ.Daycare.deposit(slot, pkmn);
    });

    PluginManager.registerCommand('PMZ_Core', 'daycareWithdraw', function(args) {
        var slot = Number(args.slot) || 0;
        var pkmn = PMZ.Daycare.withdraw(slot);
        if (pkmn) $gamePMZ.party().push(pkmn);
    });

    PluginManager.registerCommand('PMZ_Core', 'daycareCheck', function(args) {
        var p1 = PMZ.Daycare.daycarePokemon(0);
        var p2 = PMZ.Daycare.daycarePokemon(1);
        if (p1 && p2 && PMZ.Daycare.compatible(p1, p2)) {
            $gameTemp._daycareEggReady = true;
            console.log('[PMZ] Daycare: Egg available!');
        } else {
            $gameTemp._daycareEggReady = false;
            console.log('[PMZ] Daycare: No egg');
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'daycarePickupEgg', function(args) {
        var egg = PMZ.Daycare.produceEgg();
        if (egg) {
            var dest = $gamePMZ.addToPartyOrPC(egg);
            if (dest === 'party' && $gameMessage) {
                $gameMessage.add('Recibiste un huevo!');
            } else if (dest === 'pc' && $gameMessage) {
                $gameMessage.add('El huevo fue enviado al PC porque tu equipo esta lleno.');
            }
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'givePokemon', function(args) {
        var species = String(args.species || '').toLowerCase();
        var level = Number(args.level) || 5;
        if (!species) {
            console.warn('[PMZ] givePokemon: no species specified');
            return;
        }
        var pkmn = PMZ.Pokemon.create(species, level);
        if (pkmn && $gamePMZ) {
            var dest = $gamePMZ.addToPartyOrPC(pkmn);
            if (dest === 'party' && $gameMessage) {
                $gameMessage.add('Recibiste a ' + (pkmn.nickname || pkmn.name) + '!');
            } else if (dest === 'pc' && $gameMessage) {
                $gameMessage.add(pkmn.name + ' fue enviado al PC!');
            }
            console.log('[PMZ] givePokemon: ' + species + ' Lv.' + level + ' -> ' + dest);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'giveEgg', function(args) {
        var species = String(args.species || '').toLowerCase();
        var steps = Number(args.steps) || 0;
        var customMsg = String(args.message || '').trim();
        if (!species) {
            console.warn('[PMZ] giveEgg: no species specified');
            return;
        }
        var egg = PMZ.Daycare.createEgg(species, steps);
        if (egg && $gamePMZ) {
            var dest = $gamePMZ.addToPartyOrPC(egg);
            var baseName = PMZ.Data.pokemon(species);
            var name = baseName ? baseName.name : species;
            if ($gameMessage) {
                if (customMsg) {
                    // Designer provided a custom message - use it (with {name} substitution)
                    $gameMessage.add(customMsg.replace(/\{name\}/g, name));
                } else if (dest === 'party') {
                    var msg = PMZ.Utils.getConfigText('giveEggMsg', 'Recibiste un huevo de {name}!');
                    $gameMessage.add(msg.replace(/\{name\}/g, name));
                } else if (dest === 'pc') {
                    var msgPC = PMZ.Utils.getConfigText('giveEggPcMsg', 'El huevo de {name} fue enviado al PC porque tu equipo esta lleno.');
                    $gameMessage.add(msgPC.replace(/\{name\}/g, name));
                }
            }
            console.log('[PMZ] giveEgg: ' + species + ' -> ' + dest);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'forceEncounter', function(args) {
        var species = String(args.species || '').toLowerCase();
        var level = Number(args.level) || 5;
        var pkmn;
        if (species) {
            pkmn = PMZ.Pokemon.create(species, level);
        } else if ($gamePMZ && $gamePMZ.party().length > 0) {
            // Pick a random species from encounter data or pokedex
            var enc = PMZ.Data.encounter();
            var allPkmn = [];
            if (enc && enc.byType) {
                for (var t in enc.byType) {
                    var list = enc.byType[t].pokemon || [];
                    for (var i = 0; i < list.length; i++) {
                        if (allPkmn.indexOf(list[i].species) < 0) allPkmn.push(list[i].species);
                    }
                }
            }
            if (allPkmn.length === 0) {
                allPkmn = ['pikachu', 'charmander', 'bulbasaur', 'squirtle', 'pidgey', 'rattata'];
            }
            var randSpecies = allPkmn[Math.floor(Math.random() * allPkmn.length)];
            pkmn = PMZ.Pokemon.create(randSpecies, 5 + Math.floor(Math.random() * 10));
        }
        if (pkmn && typeof PMZ.Battle !== 'undefined') {
            PMZ.Pokedex.registerSeen(pkmn.species);
            PMZ.Battle.startWild(pkmn.species, pkmn.level);
            if (typeof Scene_PMZ_Battle !== 'undefined' && SceneManager) {
                SceneManager.push(Scene_PMZ_Battle);
            }
            console.log('[PMZ] Force encounter: ' + pkmn.species + ' Lv.' + pkmn.level);
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'debugEncounter', function(args) {
        var info = [];
        info.push('--- PMZ Encounter Debug ---');
        info.push('Party count: ' + (PMZ.Party.count ? PMZ.Party.count() : 0));
        info.push('In battle: ' + PMZ.Encounter.inBattle);
        info.push('Steps since last: ' + PMZ.Encounter.stepsSinceLast);
        try {
            info.push('Map name: ' + ($gameMap && $gameMap.displayName ? $gameMap.displayName() : 'N/A'));
            if ($gameMap && $gamePlayer) {
                info.push('Player pos: (' + $gamePlayer.x + ', ' + $gamePlayer.y + ')');
                info.push('Region ID: ' + $gameMap.regionId($gamePlayer.x, $gamePlayer.y));
                info.push('Terrain tag: ' + $gameMap.terrainTag($gamePlayer.x, $gamePlayer.y));
            }
        } catch (e) {
            info.push('Error getting map info: ' + e.message);
        }
        var enc = PMZ.Data.encounter();
        info.push('Encounter data loaded: ' + (enc ? 'yes' : 'no'));
        if (enc) {
            info.push('byMap keys: ' + Object.keys(enc.byMap || {}).join(', '));
            info.push('regionMap keys: ' + Object.keys(enc.regionMap || {}).join(', '));
            info.push('byType keys: ' + Object.keys(enc.byType || {}).join(', '));
        }
        info.forEach(function(line) { console.log('[PMZ] ' + line); });
        if ($gameMessage) {
            $gameMessage.add('Debug info written to console (F8)');
        }
    });

    PluginManager.registerCommand('PMZ_Core', 'pokedexSeenAll', function(args) {
        PMZ.Pokedex.registerAllSeen();
        console.log('[PMZ] Todos los Pokemon marcados como vistos en la Pokedex.');
        if ($gameMessage) {
            $gameMessage.add('Todos los Pokemon han sido registrados en la Pokedex!');
        }
    });

    PMZ.Utils.buildEncounterTable = function(arr) {
        if (!Array.isArray(arr)) return '[]';
        var result = [];
        var totalProb = 0;
        for (var i = 0; i < arr.length && i < 12; i++) {
            var e = arr[i];
            var prob = Number(e.probability) || 0;
            if (prob <= 0) continue;
            totalProb += prob;
            result.push({
                species: String(e.species || 'rattata').toLowerCase(),
                levelMin: Number(e.levelMin) || Number(e.level) || 1,
                levelMax: Number(e.levelMax) || Number(e.levelMin) || Number(e.level) || 1,
                probability: prob
            });
        }
        if (totalProb > 100) {
            var scale = 100 / totalProb;
            for (var i = 0; i < result.length; i++) {
                result[i].probability = Math.round(result[i].probability * scale);
            }
        }
        return JSON.stringify(result);
    };
})();

// ============================================================================
// Game_Player override: auto-offer Surf when player faces a water tile
// ============================================================================
// When the player presses OK while facing a water tile, this auto-triggers
// surf. To use a custom "Show Choices" event instead, set
// `config.pmzAutoSurfPrompt = false` in config.json and call
// `PMZ_Overworld useSurf` from the event's "Yes" branch.
(function() {
    // Preserve original
    if (!Game_Player.prototype._pmzOrigCheckEventTriggerThere) {
        Game_Player.prototype._pmzOrigCheckEventTriggerThere =
            Game_Player.prototype.checkEventTriggerThere;
    }
    Game_Player.prototype.checkEventTriggerThere = function(triggers) {
        // Run the original event check first
        var result = this._pmzOrigCheckEventTriggerThere(triggers);
        if (result) return true;
        // Auto-surf (skip if disabled in config)
        if (typeof PMZ === 'undefined' || !PMZ.Overworld) return false;
        if (PMZ.Config && PMZ.Config.configValue && PMZ.Config.configValue('disableAutoSurfPrompt')) return false;
        // While surfing: pressing OK on land dismounts
        if (PMZ.Overworld.isSurfing()) {
            if (!Input.isTriggered('ok')) return false;
            var d = this.direction();
            var x2 = $gameMap.roundXWithDirection(this.x, d);
            var y2 = $gameMap.roundYWithDirection(this.y, d);
            if (!PMZ.Overworld.isWaterAt(x2, y2)) {
                if (PMZ.Overworld.endSurf()) return true;
                return false;
            }
            return false;
        }
        // On land: check for water in front to start surfing
        if (!PMZ.Overworld.hasSurfPokemon()) return false;
        if (!Input.isTriggered('ok')) return false;
        var d = this.direction();
        var x2 = $gameMap.roundXWithDirection(this.x, d);
        var y2 = $gameMap.roundYWithDirection(this.y, d);
        if (!PMZ.Overworld.isWaterAt(x2, y2)) return false;
        if ($gameMap.boat().pos(x2, y2) || $gameMap.ship().pos(x2, y2)) return false;
        if ($gameMap.eventsXy(x2, y2).length > 0) return false;
        PMZ.Overworld.startSurf();
        return true;
    };
})();

console.log('[PMZ] Plugin loaded: PMZ_Core v' + PMZ.version);