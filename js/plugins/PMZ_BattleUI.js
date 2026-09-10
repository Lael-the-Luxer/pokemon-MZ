//=============================================================================
// PMZ_BattleUI.js
// Pokemon MZ Essential - Sprite-based Battle Style (Opcional)
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Pokemon MZ Essential - Estilo visual de combate basado en sprites (opcional).
 * @author PMZ Team
 * @help
 * ============================================================================
 * PMZ BattleUI - Estilo visual de combate alternativo.
 * Dependencia: PMZ_Core.js, PMZ_Battle.js
 * ============================================================================
 *
 * @param Active
 * @text Active
 * @desc Activa el estilo visual basado en sprites.
 * @type boolean
 * @default false
 *
 * @param BattleStyle
 * @text Estilo de Batalla
 * @desc 1 = UI Clásico (battle_ui), 2 = UI Nuevo (Battel_UI2)
 * @type select
 * @option 1
 * @option 2
 * @default 1
 *
 */

var PMZ = PMZ || {};

PMZ.BattleUI = {
    _assets: null,
    _active: false,
    _patched: false,
    _loadedCount: 0,
    _totalAssets: 0,
    _layers: {},
    _style: '2',
    _config: null,

    activate: function() { this._active = true; this.init(); },
    deactivate: function() { this._active = false; },
    isActive: function() { return this._active === true; },

    cfg: function(path, def) {
        var obj = this.style();
        if (!obj) return def;
        var parts = path.split('.');
        for (var i = 0; i < parts.length; i++) {
            if (obj === undefined || obj === null) return def;
            obj = obj[parts[i]];
        }
        return obj !== undefined && obj !== null ? obj : def;
    },

    // Restaura la config a { style, styles[] }, envolviendo configs planas viejas.
    normalizeConfig: function(cfg) {
        if (!cfg || typeof cfg !== 'object') return { style: 0, styles: [] };
        if (Array.isArray(cfg.styles) && cfg.styles.length > 0) {
            var idx = typeof cfg.style === 'number' ? cfg.style : 0;
            if (idx < 0) idx = 0;
            if (idx >= cfg.styles.length) idx = cfg.styles.length - 1;
            return { style: idx, styles: cfg.styles };
        }
        var flat = {};
        for (var k in cfg) { if (k !== 'style' && k !== 'styles') flat[k] = cfg[k]; }
        var first = { name: 'base' };
        for (var kk in flat) { if (flat.hasOwnProperty(kk)) first[kk] = flat[kk]; }
        return { style: 0, styles: [first] };
    },

    styleIndex: function() {
        if (!this._config) return -1;
        var idx = typeof this._config.style === 'number' ? this._config.style : 0;
        if (!this._config.styles || idx < 0) return 0;
        if (idx >= this._config.styles.length) return this._config.styles.length - 1;
        return idx;
    },

    style: function() {
        if (!this._config || !Array.isArray(this._config.styles) || this._config.styles.length === 0) return null;
        var idx = this.styleIndex();
        return this._config.styles[idx] || null;
    },

    getStyles: function() {
        return this._config && Array.isArray(this._config.styles) ? this._config.styles : [];
    },

    getStyleName: function(idx) {
        var s = this.getStyles();
        if (typeof idx === 'undefined') idx = this.styleIndex();
        var st = s[idx];
        return st && st.name ? st.name : null;
    },

    setStyle: function(idx) {
        if (!this._config || !Array.isArray(this._config.styles)) return false;
        if (idx < 0 || idx >= this._config.styles.length) return false;
        this._config.style = idx;
        return true;
    },

    getLayer: function(name) {
        return this._layers[name] || null;
    },

    init: function() {
        if (this._totalAssets > 0) return;
        this._assets = {};
        try {
            var params = PluginManager.parameters('PMZ_BattleUI');
            if (params && params.Active === 'true') this._active = true;
            if (params && params.BattleStyle) this._style = params.BattleStyle;
        } catch (e) {}
        this._loadConfig();
        if (this._active) {
            this._loadAssets();
            var self = this;
            var retries = 0;
            var tryPatch = function() {
                if (typeof Scene_PMZ_Battle !== 'undefined' && !self._patched) {
                    self.patch();
                } else if (!self._patched && retries < 50) {
                    retries++;
                    setTimeout(tryPatch, 100);
                }
            };
            setTimeout(tryPatch, 0);
        }
    },

    _loadConfig: function() {
        var self = this;
        var paths = ['PMZ/battleui_config.json', 'pmz/battleui_config.json'];
        for (var i = 0; i < paths.length; i++) {
            try {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', paths[i], false);
                xhr.send();
                if (xhr.status === 200 || xhr.status === 0) {
                    self._config = self.normalizeConfig(JSON.parse(xhr.responseText));
                    console.log('[PMZ.BattleUI] Config loaded from ' + paths[i]);
                    return;
                }
            } catch (e) {}
        }
        console.log('[PMZ.BattleUI] No config found, using defaults');
    },

    _loadAssets: function() {
        var style = this._style;
        var folder = style === '2' ? 'img/pictures/Battel_UI2/' : 'img/pictures/battle_ui/';
        var names;

        if (style === '2') {
            names = [
                'battleFoeBoxS', 'battleFoeBoxD',
                'battlePlayerBoxS', 'battlePlayerBoxD',
                'battleCommand', 'battleCommandButtons', 'battleCommandButtons+',
                'battleFight', 'battleFightButtons',
                'battleMessage', 'abilityMessage',
                'battle1', 'mochila', 'pokemons', 'huirpng'
            ];
        } else {
            names = [
                'hp_window_left', 'hp_window_right',
                'pokeball_level',
                'btn_fight', 'btn_bag', 'btn_pokemon', 'btn_run', 'btn_ball', 'btn_back'
            ];
        }

        this._totalAssets = names.length;
        this._loadedCount = 0;
        for (var i = 0; i < names.length; i++) {
            var name = names[i];
            var bmp = Bitmap.load(folder + name + '.png');
            this._assets[name] = bmp;
            if (bmp && bmp.addLoadListener) {
                var self = this;
                bmp.addLoadListener(function() { self._loadedCount++; });
            } else {
                this._loadedCount++;
            }
        }
    },

    getAsset: function(name) {
        if (!this._assets) this.init();
        return this._assets[name] || new Bitmap(1, 1);
    },

    isReady: function() {
        return this._active && this._loadedCount >= this._totalAssets;
    },

    createLayers: function(scene) {
        if (this._layers.bg) return;
        this._layers.bg = new Sprite();
        this._layers.pokemon = new Sprite();
        this._layers.ui = new Sprite();
        this._layers.text = new Sprite();
        scene.addChild(this._layers.bg);
        scene.addChild(this._layers.pokemon);
        scene.addChild(this._layers.ui);
        scene.addChild(this._layers.text);
    },

    resetLayers: function() {
        this._layers = {};
    }
};

// ============================================================================
// Sprite_BattleUI_HpBar
// ============================================================================
function Sprite_BattleUI_HpBar() { this.initialize.apply(this, arguments); }
Sprite_BattleUI_HpBar.prototype = Object.create(Sprite.prototype);
Sprite_BattleUI_HpBar.prototype.constructor = Sprite_BattleUI_HpBar;

Sprite_BattleUI_HpBar.prototype.initialize = function(wild) {
    Sprite.prototype.initialize.call(this);
    this._wild = wild || false;
    this._pkmn = null;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this._textDirty = true;
    this._isStatEvolution = PMZ.Config.isStatEvolution();
    this._createParts();
};

Sprite_BattleUI_HpBar.prototype._createParts = function() {
    var BUI = PMZ.BattleUI;
    var bgBmp = BUI.getAsset(this._wild ? 'hp_window_right' : 'hp_window_left');
    var sc = BUI.cfg('hpWindow.bgScale', 0.45);

    this._bgSprite = new Sprite();
    this._bgSprite.bitmap = bgBmp;
    this._bgSprite.scale.x = sc;
    this._bgSprite.scale.y = sc;
    this.addChild(this._bgSprite);

    var pbSc = BUI.cfg('hpWindow.pokeballScale', 0.25);
    this._pokeballSprite = new Sprite();
    this._pokeballSprite.bitmap = BUI.getAsset('pokeball_level');
    this._pokeballSprite.scale.x = pbSc;
    this._pokeballSprite.scale.y = pbSc;
    this._pokeballSprite.x = this._wild ? BUI.cfg('pokeball.wildX', 65) : BUI.cfg('pokeball.playerX', 25);
    this._pokeballSprite.y = BUI.cfg('pokeball.y', 34);
    this._pokeballSprite.visible = this._wild;
    this.addChild(this._pokeballSprite);

    var hpFW = BUI.cfg('hpFill.width', 135), hpFH = BUI.cfg('hpFill.height', 14);
    this._hpFill = new Sprite();
    this._hpFill.bitmap = new Bitmap(hpFW, hpFH);
    this._hpFill.x = BUI.cfg('hpFill.x', 25);
    this._hpFill.y = BUI.cfg('hpFill.y', 30);
    this.addChild(this._hpFill);

    var tsW = BUI.cfg('textSprite.width', 145), tsH = BUI.cfg('textSprite.height', 60);
    this._textSprite = new Sprite();
    this._textSprite.bitmap = new Bitmap(tsW, tsH);
    this._textSprite.x = BUI.cfg('textSprite.x', 25);
    this._textSprite.y = BUI.cfg('textSprite.y', 0);
    this.addChild(this._textSprite);

    var xpFW = BUI.cfg('xpFill.width', 135), xpFH = BUI.cfg('xpFill.height', 6);
    this._xpFill = new Sprite();
    this._xpFill.bitmap = new Bitmap(xpFW, xpFH);
    this._xpFill.x = BUI.cfg('xpFill.x', 25);
    this._xpFill.y = BUI.cfg('xpFill.y', 48);
    this._xpFill.visible = !this._wild;
    this.addChild(this._xpFill);
};

Sprite_BattleUI_HpBar.prototype.setPokemon = function(pkmn) {
    this._pkmn = pkmn;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this._textDirty = true;
    this.refresh();
};

Sprite_BattleUI_HpBar.prototype._currentRatio = function() {
    var p = this._pkmn;
    return p && p.maxHp > 0 ? p.currentHp / p.maxHp : 0;
};

Sprite_BattleUI_HpBar.prototype.animateHp = function() {
    if (!this._pkmn) return;
    this._hpTarget = this._currentRatio();
    if (this._hpShown === null) this._hpShown = this._hpTarget;
    this._hpAnimating = true;
};

Sprite_BattleUI_HpBar.prototype.refresh = function() {
    if (!this._pkmn) return;
    var target = this._currentRatio();
    this._hpTarget = target;
    if (this._hpShown === null) {
        this._hpShown = target;
        this._hpAnimating = false;
    } else {
        this._hpAnimating = true;
    }
    this._textDirty = true;
    this._drawText();
    this._drawHpBar();
    this._drawXpBar();
};

Sprite_BattleUI_HpBar.prototype.update = function() {
    Sprite.prototype.update.call(this);
    if (!this._hpAnimating || !this._pkmn) return;
    var diff = this._hpTarget - this._hpShown;
    if (Math.abs(diff) < 0.008) {
        this._hpShown = this._hpTarget;
        this._hpAnimating = false;
        this._textDirty = true;
    } else {
        this._hpShown += diff * 0.22;
    }
    this._drawHpBar();
    if (this._textDirty) {
        this._drawText();
        this._textDirty = false;
    }
};

Sprite_BattleUI_HpBar.prototype._drawText = function() {
    var p = this._pkmn;
    if (!p) return;
    var bmp = this._textSprite.bitmap;
    bmp.clear();
    if (bmp._ensureCanvas) bmp._ensureCanvas();
    var ctx = bmp.context;
    if (!ctx) return;
    var BUI = PMZ.BattleUI;
    var txt = BUI.cfg('text', {});

    ctx.save();
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';

    var nameCfg = txt.name || {};
    ctx.font = nameCfg.font || 'bold 12px GameFont';
    ctx.fillStyle = nameCfg.color || '#ffffff';
    ctx.strokeStyle = nameCfg.outline || 'rgba(0,0,0,0.7)';
    ctx.lineWidth = nameCfg.outlineWidth || 3;
    ctx.strokeText(p.name, nameCfg.x || 5, nameCfg.y || 5);
    ctx.fillText(p.name, nameCfg.x || 5, nameCfg.y || 5);

    var hpLCfg = txt.hpLabel || {};
    ctx.font = hpLCfg.font || '9px GameFont';
    ctx.fillStyle = hpLCfg.color || '#aaaaaa';
    ctx.strokeStyle = hpLCfg.outline || 'rgba(0,0,0,0.5)';
    ctx.lineWidth = hpLCfg.outlineWidth || 2;
    ctx.strokeText('HP', hpLCfg.x || 5, hpLCfg.y || 21);
    ctx.fillText('HP', hpLCfg.x || 5, hpLCfg.y || 21);

    var curHp = (typeof p.currentHp === 'number' && !isNaN(p.currentHp)) ? p.currentHp : 0;
    var maxHp = (typeof p.maxHp === 'number' && !isNaN(p.maxHp) && p.maxHp > 0) ? p.maxHp : 1;
    var numCfg = txt.hpNumbers || {};
    ctx.font = numCfg.font || '10px GameFont';
    ctx.fillStyle = numCfg.color || '#ffffff';
    ctx.strokeStyle = numCfg.outline || 'rgba(0,0,0,0.7)';
    ctx.lineWidth = numCfg.outlineWidth || 3;
    ctx.strokeText(curHp + '/' + maxHp, numCfg.x || 22, numCfg.y || 20);
    ctx.fillText(curHp + '/' + maxHp, numCfg.x || 22, numCfg.y || 20);

    var lvText = this._isStatEvolution ? '???' : 'Lv.' + p.level;
    var lvCfg = txt.level || {};
    ctx.font = lvCfg.font || '9px GameFont';
    ctx.fillStyle = lvCfg.color || '#aaaaaa';
    ctx.strokeStyle = lvCfg.outline || 'rgba(0,0,0,0.5)';
    ctx.lineWidth = lvCfg.outlineWidth || 2;
    ctx.strokeText(lvText, lvCfg.x || 5, lvCfg.y || 44);
    ctx.fillText(lvText, lvCfg.x || 5, lvCfg.y || 44);

    var stCfg = txt.status || {};
    if (PMZ.Pokemon.isFainted(p)) {
        ctx.fillStyle = stCfg.faintedColor || '#f85858';
        ctx.fillText('FNT', stCfg.x || 35, stCfg.y || 44);
    } else if (p.status) {
        ctx.fillStyle = stCfg.statusColor || '#f8a030';
        ctx.fillText(String(p.status).toUpperCase(), stCfg.x || 35, stCfg.y || 44);
    }

    ctx.restore();
    if (bmp._baseTexture && bmp._baseTexture.update) bmp._baseTexture.update();
};

Sprite_BattleUI_HpBar.prototype._drawHpBar = function() {
    var bmp = this._hpFill.bitmap;
    bmp.clear();
    var ratio = Math.max(0, Math.min(1, this._hpShown || 0));
    var BUI = PMZ.BattleUI;
    var hpFW = BUI.cfg('hpFill.width', 135);
    var hpFH = BUI.cfg('hpFill.height', 14);
    var hpC = BUI.cfg('hpFill.colors', {});
    var barW = Math.floor(hpFW * ratio);
    var hTh = hpC.highThreshold || 0.5;
    var lTh = hpC.lowThreshold || 0.25;
    var color = ratio > hTh ? (hpC.high || '#48c848') : (ratio > lTh ? (hpC.mid || '#f8d030') : (hpC.low || '#f85858'));
    if (barW > 0) bmp.fillRect(0, 0, barW, hpFH, color);
    if (bmp._baseTexture && bmp._baseTexture.update) bmp._baseTexture.update();
};

Sprite_BattleUI_HpBar.prototype._drawXpBar = function() {
    var p = this._pkmn;
    if (!p || this._wild) return;
    var bmp = this._xpFill.bitmap;
    bmp.clear();
    var expToNext = p.expToNext || 100;
    var expRatio = expToNext > 0 ? Math.min(1, (p.exp || 0) / expToNext) : 0;
    expRatio = Math.max(0, Math.min(1, expRatio));
    var BUI = PMZ.BattleUI;
    var xpFW = BUI.cfg('xpFill.width', 135);
    var xpFH = BUI.cfg('xpFill.height', 6);
    var barW = Math.floor(xpFW * expRatio);
    if (barW > 0) bmp.fillRect(0, 0, barW, xpFH, BUI.cfg('xpFill.color', '#4890c8'));
    if (bmp._baseTexture && bmp._baseTexture.update) bmp._baseTexture.update();
};

// ============================================================================
// Sprite_BattleUI_CommandMenu
// ============================================================================
function Sprite_BattleUI_CommandMenu() { this.initialize.apply(this, arguments); }
Sprite_BattleUI_CommandMenu.prototype = Object.create(Sprite.prototype);
Sprite_BattleUI_CommandMenu.prototype.constructor = Sprite_BattleUI_CommandMenu;

Sprite_BattleUI_CommandMenu.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this._selectedIndex = 0;
    this._showCapture = false;
    this._commands = [];
    this._buttons = [];
    this._handlers = {};
    this._active = false;
    this._createButtons();
};

Sprite_BattleUI_CommandMenu.prototype._createButtons = function() {
    var BUI = PMZ.BattleUI;
    var btnDefs = [
        { name: 'btn_fight',  label: 'LUCHAR' },
        { name: 'btn_bag',    label: 'MOCHILA' },
        { name: 'btn_pokemon',label: 'POKEMON' },
        { name: 'btn_run',    label: 'HUIR' }
    ];
    var gap = BUI.cfg('commands.gap', 10);
    var btnSc = BUI.cfg('commands.scale', 0.62);
    var fontSize = BUI.cfg('commands.fontSize', 14);
    var textY = BUI.cfg('commands.textY', 18);
    var textOL = BUI.cfg('commands.textOutline', 3);
    var rawW = 0;
    for (var i = 0; i < btnDefs.length; i++) {
        var bmp = BUI.getAsset(btnDefs[i].name);
        if (bmp && bmp.width > rawW) rawW = bmp.width;
    }
    if (rawW <= 0) rawW = 250;
    var btnW = Math.floor(rawW * btnSc);
    var totalW = btnW * btnDefs.length + gap * (btnDefs.length - 1);
    var startX = Math.floor((Graphics.boxWidth - totalW) / 2);
    var curX = startX;

    for (var i = 0; i < btnDefs.length; i++) {
        var def = btnDefs[i];
        var btn = new Sprite();
        btn.bitmap = BUI.getAsset(def.name);
        btn.scale.x = btnSc;
        btn.scale.y = btnSc;
        btn.x = curX;
        btn.y = 0;
        btn.visible = false;
        btn._cmdName = def.name;
        this._buttons.push(btn);
        this.addChild(btn);

        var txt = new Sprite();
        txt.bitmap = new Bitmap(btnW, 35);
        txt.bitmap.fontSize = fontSize;
        txt.bitmap.textColor = '#ffffff';
        txt.bitmap.outlineColor = 'rgba(0,0,0,0.8)';
        txt.bitmap.outlineWidth = textOL;
        txt.bitmap.drawText(def.label, 0, 0, btnW, 35, 'center');
        txt.x = curX;
        txt.y = textY;
        txt.visible = false;
        txt._cmdName = def.name + '_txt';
        this._buttons.push(txt);
        this.addChild(txt);

        curX += btnW + gap;
    }

    this._ballBtn = new Sprite();
    this._ballBtn.bitmap = BUI.getAsset('btn_ball');
    this._ballBtn.scale.x = btnSc;
    this._ballBtn.scale.y = btnSc;
    this._ballBtn.x = curX;
    this._ballBtn.y = 0;
    this._ballBtn.visible = false;
    this._ballBtn._cmdName = 'btn_ball';
    this._buttons.push(this._ballBtn);
    this.addChild(this._ballBtn);

    var ballTxt = new Sprite();
    ballTxt.bitmap = new Bitmap(btnW, 35);
    ballTxt.bitmap.fontSize = fontSize;
    ballTxt.bitmap.textColor = '#ffffff';
    ballTxt.bitmap.outlineColor = 'rgba(0,0,0,0.8)';
    ballTxt.bitmap.outlineWidth = textOL;
    ballTxt.bitmap.drawText('POKEBALL', 0, 0, btnW, 35, 'center');
    ballTxt.x = curX;
    ballTxt.y = textY;
    ballTxt.visible = false;
    ballTxt._cmdName = 'btn_ball_txt';
    this._buttons.push(ballTxt);
    this.addChild(ballTxt);

    this._selector = new Sprite();
    this._selector.bitmap = new Bitmap(20, 12);
    this._drawSelector();
    this._selector.visible = false;
    this.addChild(this._selector);
};

Sprite_BattleUI_CommandMenu.prototype._drawSelector = function() {
    var bmp = this._selector.bitmap;
    bmp.clear();
    var w = bmp.width;
    var h = bmp.height;
    var cx = Math.floor(w / 2);
    if (bmp._ensureCanvas) bmp._ensureCanvas();
    var ctx = bmp.context;
    if (!ctx) {
        bmp.fillRect(0, 0, w, h, 'rgba(255,255,255,0.9)');
        return;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx, h);
    ctx.lineTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();
    if (bmp._baseTexture && bmp._baseTexture.update) bmp._baseTexture.update();
};

Sprite_BattleUI_CommandMenu.prototype.setHandler = function(name, method) { this._handlers[name] = method; };
Sprite_BattleUI_CommandMenu.prototype.setShowCapture = function(val) {
    this._showCapture = val;
    if (this._selectedIndex >= this.maxItems()) {
        this._selectedIndex = this.maxItems() - 1;
    }
    this._refreshButtons();
};
Sprite_BattleUI_CommandMenu.prototype.maxItems = function() { return this._showCapture ? 5 : 4; };
Sprite_BattleUI_CommandMenu.prototype.index = function() { return this._selectedIndex; };
Sprite_BattleUI_CommandMenu.prototype.select = function(idx) { this._selectedIndex = idx; this._updateSelector(); };
Sprite_BattleUI_CommandMenu.prototype.processOk = function() { if (!this._active) return; if (this._handlers['ok']) this._handlers['ok'](); };
Sprite_BattleUI_CommandMenu.prototype.processCancel = function() { if (this._handlers['cancel']) this._handlers['cancel'](); };

Sprite_BattleUI_CommandMenu.prototype._refreshButtons = function() {
    var BUI = PMZ.BattleUI;
    var order = this._showCapture
        ? ['btn_fight', 'btn_bag', 'btn_pokemon', 'btn_ball', 'btn_run']
        : ['btn_fight', 'btn_bag', 'btn_pokemon', 'btn_run'];
    for (var i = 0; i < this._buttons.length; i++) this._buttons[i].visible = false;
    var btnSc = BUI.cfg('commands.scale', 0.62);
    var rawW = 0;
    for (var i = 0; i < order.length; i++) {
        var bmp = BUI.getAsset(order[i]);
        if (bmp && bmp.width > rawW) rawW = bmp.width;
    }
    if (rawW <= 0) rawW = 250;
    var btnW = Math.floor(rawW * btnSc);
    var gap = BUI.cfg('commands.gap', 10);
    var textY = BUI.cfg('commands.textY', 18);
    var totalW = btnW * order.length + gap * (order.length - 1);
    var startX = Math.floor((Graphics.boxWidth - totalW) / 2);
    var curX = startX;
    for (var i = 0; i < order.length; i++) {
        var btn = this._getBtn(order[i]);
        if (btn) { btn.visible = true; btn.x = curX; btn.y = 0; }
        var txt = this._getBtn(order[i] + '_txt');
        if (txt) { txt.visible = true; txt.x = curX; txt.y = textY; }
        curX += btnW + gap;
    }
    this._commands = order;
    this._btnW = btnW;
    this._updateSelector();
};

Sprite_BattleUI_CommandMenu.prototype._getBtn = function(name) {
    for (var i = 0; i < this._buttons.length; i++) {
        if (this._buttons[i]._cmdName === name) return this._buttons[i];
    }
    return null;
};

Sprite_BattleUI_CommandMenu.prototype._updateSelector = function() {
    if (!this._active || this._selectedIndex >= this._commands.length) return;
    var btn = this._getBtn(this._commands[this._selectedIndex]);
    if (btn && btn.visible) {
        this._selector.x = btn.x + Math.floor((this._btnW - 20) / 2);
        this._selector.y = PMZ.BattleUI.cfg('commands.selectorY', 62);
        this._selector.visible = true;
    } else {
        this._selector.visible = false;
    }
};

Sprite_BattleUI_CommandMenu.prototype.activate = function() {
    this._active = true;
    this._selectedIndex = 0;
    this._refreshButtons();
    this._updateSelector();
};

Sprite_BattleUI_CommandMenu.prototype.deactivate = function() { this._active = false; this._selector.visible = false; };
Sprite_BattleUI_CommandMenu.prototype.show = function() { this.visible = true; this._refreshButtons(); };
Sprite_BattleUI_CommandMenu.prototype.hide = function() { this.visible = false; this._selector.visible = false; };

Sprite_BattleUI_CommandMenu.prototype.update = function() {
    Sprite.prototype.update.call(this);
    if (!this._active) return;
    if (Input.isRepeated('right')) {
        this._selectedIndex = Math.min(this._selectedIndex + 1, this.maxItems() - 1);
        this._updateSelector();
    } else if (Input.isRepeated('left')) {
        this._selectedIndex = Math.max(this._selectedIndex - 1, 0);
        this._updateSelector();
    } else if (Input.isTriggered('ok')) {
        this.processOk();
        return;
    } else if (Input.isTriggered('cancel')) {
        this.processCancel();
        return;
    }
    if (TouchInput.isTriggered()) {
        var tx = TouchInput.x - this.x;
        var ty = TouchInput.y - this.y;
        for (var i = 0; i < this._commands.length; i++) {
            var btn = this._getBtn(this._commands[i]);
            if (btn && btn.visible) {
                var bw = this._btnW || 155;
                var bh = PMZ.BattleUI.cfg('commands.touchHeight', 74);
                if (tx >= btn.x && tx < btn.x + bw && ty >= btn.y && ty < btn.y + bh) {
                    this._selectedIndex = i;
                    this._updateSelector();
                    this.processOk();
                    return;
                }
            }
        }
    }
};

// ============================================================================
// Patch
// ============================================================================
PMZ.BattleUI.patch = function() {
    if (this._patched) return;
    if (typeof Scene_PMZ_Battle === 'undefined') return;

    try {
        var _origCreate = Scene_PMZ_Battle.prototype.create;
        Scene_PMZ_Battle.prototype.create = function() {
            PMZ.BattleUI.resetLayers();
            PMZ.BattleUI.createLayers(this);
            _origCreate.call(this);
        };

        var _origCreateHP = Scene_PMZ_Battle.prototype.createHPWindows;
        Scene_PMZ_Battle.prototype.createHPWindows = function() {
            if (!PMZ.BattleUI.isActive()) return _origCreateHP.call(this);

            var w = Graphics.boxWidth;
            var h = Graphics.boxHeight;
            var BUI = PMZ.BattleUI;
            var isUI2 = BUI._style === '2';
            var evalExpr = function(v, w, h) {
                if (typeof v !== 'string') return Number(v) || 0;
                if (!v || !v.trim()) return 0;
                return Function('w', 'h', 'return ' + v)(w, h);
            };
            var hpW = BUI.cfg('hpWindow', {});

            if (isUI2) {
                var wildHPCfg = hpW.wildHP || {};
                this._wildHP = new Sprite_BattleUI2_FoeBox(
                    Math.floor(evalExpr(wildHPCfg.x, w, h)),
                    wildHPCfg.y || 0
                );
                PMZ.BattleUI.getLayer('ui').addChild(this._wildHP);

                var playerHPCfg = hpW.playerHP || {};
                this._playerHP = new Sprite_BattleUI2_PlayerBox(
                    Math.floor(evalExpr(playerHPCfg.x, w, h)),
                    Math.floor(evalExpr(playerHPCfg.y, w, h))
                );
                PMZ.BattleUI.getLayer('ui').addChild(this._playerHP);

                // Dummy placeholders for dual battle support (prevents null crashes)
                var dummy = { visible: false, x: 0, y: 0, setPokemon: function(){}, refresh: function(){}, update: function(){}, animateHp: function(){} };
                this._wildHP2 = dummy;
                this._playerHP2 = dummy;
            } else {
                var wildHPCfg = hpW.wildHP || {};
                this._wildHP = new Sprite_BattleUI_HpBar(true);
                this._wildHP.x = Math.floor(evalExpr(wildHPCfg.x, w, h));
                this._wildHP.y = wildHPCfg.y || 0;
                PMZ.BattleUI.getLayer('ui').addChild(this._wildHP);

                var playerHPCfg = hpW.playerHP || {};
                this._playerHP = new Sprite_BattleUI_HpBar(false);
                this._playerHP.x = playerHPCfg.x || 0;
                this._playerHP.y = Math.floor(evalExpr(playerHPCfg.y, w, h));
                PMZ.BattleUI.getLayer('ui').addChild(this._playerHP);

                var wildHP2Cfg = hpW.wildHP2 || {};
                this._wildHP2 = new Sprite_BattleUI_HpBar(true);
                this._wildHP2.x = Math.floor(evalExpr(wildHP2Cfg.x, w, h));
                this._wildHP2.y = wildHP2Cfg.y || 0;
                this._wildHP2.visible = false;
                PMZ.BattleUI.getLayer('ui').addChild(this._wildHP2);

                var playerHP2Cfg = hpW.playerHP2 || {};
                this._playerHP2 = new Sprite_BattleUI_HpBar(false);
                this._playerHP2.x = Math.floor(evalExpr(playerHP2Cfg.x, w, h));
                this._playerHP2.y = Math.floor(evalExpr(playerHP2Cfg.y, w, h));
                this._playerHP2.visible = false;
                PMZ.BattleUI.getLayer('ui').addChild(this._playerHP2);
            }
        };

        var _origCreateCmd = Scene_PMZ_Battle.prototype.createCommandWindow;
        Scene_PMZ_Battle.prototype.createCommandWindow = function() {
            if (!PMZ.BattleUI.isActive()) return _origCreateCmd.call(this);
            var w = Graphics.boxWidth;
            var h = Graphics.boxHeight;
            var BUI = PMZ.BattleUI;
            var isUI2 = BUI._style === '2';
            var evalExpr = function(v, w, h) {
                if (typeof v !== 'string') return Number(v) || 0;
                if (!v || !v.trim()) return 0;
                return Function('w', 'h', 'return ' + v)(w, h);
            };
            if (isUI2) {
                this._cmdWindow = new Sprite_BattleUI2_CommandMenu();
            } else {
                this._cmdWindow = new Sprite_BattleUI_CommandMenu();
            }
            var cmdX = BUI.cfg('commands.x', 0);
            this._cmdWindow.x = typeof cmdX === 'string' ? Math.floor(evalExpr(cmdX, w, h)) : (cmdX || 0);
            this._cmdWindow.y = Math.floor(evalExpr(BUI.cfg('commands.y', 'h * 0.68'), w, h));
            this._cmdWindow.setHandler('ok', this.onCommandOk.bind(this));
            this._cmdWindow.setHandler('cancel', this.onCommandCancel.bind(this));
            this._cmdWindow.hide();
            PMZ.BattleUI.getLayer('ui').addChild(this._cmdWindow);
            if (this._msgWindow) {
                var msgW = Number(BUI.cfg('message.width', this._msgWindow.width)) || this._msgWindow.width;
                var msgH = Number(BUI.cfg('message.height', this._msgWindow.height)) || this._msgWindow.height;
                this._msgWindow.width = msgW;
                this._msgWindow.height = msgH;
                if (this._msgWindow.createContents) this._msgWindow.createContents();
                var msgX = BUI.cfg('message.x', 0);
                if (msgX === 'center' || msgX === 'centered') {
                    this._msgWindow.x = Math.floor((w - msgW) / 2);
                } else {
                    this._msgWindow.x = typeof msgX === 'string' ? Math.floor(evalExpr(msgX, w, h)) : (msgX || 0);
                }
                this._msgWindow.y = Math.floor(evalExpr(BUI.cfg('message.y', 'h * 0.80'), w, h));
            }
        };

        var _origCreateBG = Scene_PMZ_Battle.prototype.createBackground;
        Scene_PMZ_Battle.prototype.createBackground = function() {
            if (!PMZ.BattleUI.isActive()) return _origCreateBG.call(this);
            this._bgSprite = new Sprite();
            this._bgSprite.bitmap = ImageManager.loadBattleback1(this._bgFRLG[this._bgType || 'grass'] || 'BB1 FRLG Grass ');
            PMZ.BattleUI.getLayer('bg').addChild(this._bgSprite);
        };

        var _origUpdateBG = Scene_PMZ_Battle.prototype.updateBackground;
        Scene_PMZ_Battle.prototype.updateBackground = function() {
            if (!PMZ.BattleUI.isActive()) return _origUpdateBG.call(this);
            if (this._bgSprite) {
                this._loadBattleback(this._bgType || 'grass');
            }
        };

        this._patched = true;
        console.log('[PMZ.BattleUI] Patch applied with layer system');
    } catch (e) {
        console.error('[PMZ.BattleUI] Patch failed:', e);
        this._patched = false;
    }
};

// ============================================================================
// Sprite_BattleUI2_FoeBox
// ============================================================================
function Sprite_BattleUI2_FoeBox() { this.initialize.apply(this, arguments); }
Sprite_BattleUI2_FoeBox.prototype = Object.create(Sprite.prototype);
Sprite_BattleUI2_FoeBox.prototype.constructor = Sprite_BattleUI2_FoeBox;

Sprite_BattleUI2_FoeBox.prototype.initialize = function(x, y) {
    Sprite.prototype.initialize.call(this);
    this.move(x, y);
    this._pkmn = null;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this._createParts();
};

Sprite_BattleUI2_FoeBox.prototype._createParts = function() {
    var BUI = PMZ.BattleUI;
    this._bgSprite = new Sprite();
    this._bgSprite.bitmap = BUI.getAsset('battleFoeBoxS');
    this.addChild(this._bgSprite);

    var tw = 260, th = 62;
    this._textSprite = new Sprite();
    this._textSprite.bitmap = new Bitmap(tw, th);
    this.addChild(this._textSprite);

    var hw = 100, hh = 6;
    this._hpFill = new Sprite();
    this._hpFill.bitmap = new Bitmap(hw, hh);
    this._hpFill.x = 117;
    this._hpFill.y = 40.5;
    this.addChild(this._hpFill);
};

Sprite_BattleUI2_FoeBox.prototype.setPokemon = function(pkmn) {
    this._pkmn = pkmn;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this.refresh();
};

Sprite_BattleUI2_FoeBox.prototype.refresh = function() {
    if (!this._pkmn) return;
    this._hpTarget = this._pkmn.maxHp > 0 ? this._pkmn.currentHp / this._pkmn.maxHp : 0;
    if (this._hpShown === null) this._hpShown = this._hpTarget;
    this._drawText();
    this._drawHpBar();
};

Sprite_BattleUI2_FoeBox.prototype.animateHp = function() {
    if (!this._pkmn) return;
    this._hpTarget = this._pkmn.maxHp > 0 ? this._pkmn.currentHp / this._pkmn.maxHp : 0;
    if (this._hpShown === null) this._hpShown = this._hpTarget;
    this._hpAnimating = true;
};

Sprite_BattleUI2_FoeBox.prototype.update = function() {
    Sprite.prototype.update.call(this);
    if (!this._hpAnimating || !this._pkmn) return;
    var diff = this._hpTarget - this._hpShown;
    if (Math.abs(diff) < 0.008) {
        this._hpShown = this._hpTarget;
        this._hpAnimating = false;
    } else {
        this._hpShown += diff * 0.22;
    }
    this._drawHpBar();
};

Sprite_BattleUI2_FoeBox.prototype._drawText = function() {
    var p = this._pkmn;
    if (!p) return;
    var bmp = this._textSprite.bitmap;
    bmp.clear();
    var BUI = PMZ.BattleUI;
    var txt = BUI.cfg('text', {});
    var nameCfg = txt.name || {};
    var lvCfg = txt.level || {};
    var hpCfg = txt.hpNumbers || {};

    bmp.fontSize = 14;
    bmp.textColor = '#ffffff';
    bmp.outlineColor = 'rgba(0,0,0,0.7)';
    bmp.outlineWidth = 3;
    bmp.drawText(p.name, nameCfg.x || 120, nameCfg.y || 10, 240, 20, 'left');
    bmp.drawText('Lv.' + p.level, lvCfg.x || 190, lvCfg.y || 10, 240, 18, 'left');
    if (hpCfg.wildVisible !== false) {
        var curHp = p.currentHp || 0;
        var maxHp = p.maxHp || 1;
        bmp.drawText(curHp + '/' + maxHp, hpCfg.x || 180, hpCfg.y || 55, 240, 16, 'left');
    }
};

Sprite_BattleUI2_FoeBox.prototype._drawHpBar = function() {
    var bmp = this._hpFill.bitmap;
    bmp.clear();
    var ratio = Math.max(0, Math.min(1, this._hpShown || 0));
    var hw = 100, hh = 5.5;
    var barW = Math.floor(hw * ratio);
    var color = ratio > 0.5 ? '#48c848' : (ratio > 0.25 ? '#f8d030' : '#f85858');
    if (barW > 0) bmp.fillRect(0, 0, barW, hh, color);
};

// ============================================================================
// Sprite_BattleUI2_PlayerBox
// ============================================================================
function Sprite_BattleUI2_PlayerBox() { this.initialize.apply(this, arguments); }
Sprite_BattleUI2_PlayerBox.prototype = Object.create(Sprite.prototype);
Sprite_BattleUI2_PlayerBox.prototype.constructor = Sprite_BattleUI2_PlayerBox;

Sprite_BattleUI2_PlayerBox.prototype.initialize = function(x, y) {
    Sprite.prototype.initialize.call(this);
    this.move(x, y);
    this._pkmn = null;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this._createParts();
};

Sprite_BattleUI2_PlayerBox.prototype._createParts = function() {
    var BUI = PMZ.BattleUI;
    this._bgSprite = new Sprite();
    this._bgSprite.bitmap = BUI.getAsset('battlePlayerBoxS');
    this.addChild(this._bgSprite);

    var tw = 260, th = 86;
    this._textSprite = new Sprite();
    this._textSprite.bitmap = new Bitmap(tw, th);
    this.addChild(this._textSprite);

    var hw = 100, hh = 6;
    this._hpFill = new Sprite();
    this._hpFill.bitmap = new Bitmap(hw, hh);
    this._hpFill.x = 134;
    this._hpFill.y = 40.5;
    this.addChild(this._hpFill);

    var xpCfg = BUI.cfg('xpFill', {});
    var xw = Number(xpCfg.width) || 200, xh = Number(xpCfg.height) || 6;
    this._xpFill = new Sprite();
    this._xpFill.bitmap = new Bitmap(xw, xh);
    this._xpFill.x = Number(xpCfg.x) || 30;
    this._xpFill.y = Number(xpCfg.y) || 58;
    this.addChild(this._xpFill);
};

Sprite_BattleUI2_PlayerBox.prototype.setPokemon = function(pkmn) {
    this._pkmn = pkmn;
    this._hpShown = null;
    this._hpTarget = null;
    this._hpAnimating = false;
    this.refresh();
};

Sprite_BattleUI2_PlayerBox.prototype.refresh = function() {
    if (!this._pkmn) return;
    this._hpTarget = this._pkmn.maxHp > 0 ? this._pkmn.currentHp / this._pkmn.maxHp : 0;
    if (this._hpShown === null) this._hpShown = this._hpTarget;
    this._drawText();
    this._drawHpBar();
    this._drawXpBar();
};

Sprite_BattleUI2_PlayerBox.prototype.animateHp = function() {
    if (!this._pkmn) return;
    this._hpTarget = this._pkmn.maxHp > 0 ? this._pkmn.currentHp / this._pkmn.maxHp : 0;
    if (this._hpShown === null) this._hpShown = this._hpTarget;
    this._hpAnimating = true;
};

Sprite_BattleUI2_PlayerBox.prototype.update = function() {
    Sprite.prototype.update.call(this);
    if (!this._hpAnimating || !this._pkmn) return;
    var diff = this._hpTarget - this._hpShown;
    if (Math.abs(diff) < 0.008) {
        this._hpShown = this._hpTarget;
        this._hpAnimating = false;
    } else {
        this._hpShown += diff * 0.22;
    }
    this._drawHpBar();
};

Sprite_BattleUI2_PlayerBox.prototype._drawText = function() {
    var p = this._pkmn;
    if (!p) return;
    var bmp = this._textSprite.bitmap;
    bmp.clear();
    var BUI = PMZ.BattleUI;
    var txt = BUI.cfg('text', {});
    var nameCfg = txt.name || {};
    var pNameCfg = (txt.player && txt.player.name) || nameCfg;
    var lvCfg = txt.level || {};
    var hpCfg = txt.hpNumbers || {};

    bmp.fontSize = 14;
    bmp.textColor = '#ffffff';
    bmp.outlineColor = 'rgba(0,0,0,0.7)';
    bmp.outlineWidth = 3;
    bmp.drawText(p.name, pNameCfg.x || 30, pNameCfg.y || 2, 240, 20, 'left');
    bmp.drawText('Lv.' + p.level, lvCfg.x || 20, lvCfg.y || 22, 240, 18, 'left');
    var curHp = p.currentHp || 0;
    var maxHp = p.maxHp || 1;
    bmp.drawText(curHp + '/' + maxHp, hpCfg.x || 55, hpCfg.y || 38, 240, 16, 'left');
};

Sprite_BattleUI2_PlayerBox.prototype._drawHpBar = function() {
    var bmp = this._hpFill.bitmap;
    bmp.clear();
    var ratio = Math.max(0, Math.min(1, this._hpShown || 0));
    var hw = 100, hh = 5.5;
    var barW = Math.floor(hw * ratio);
    var color = ratio > 0.5 ? '#48c848' : (ratio > 0.25 ? '#f8d030' : '#f85858');
    if (barW > 0) bmp.fillRect(0, 0, barW, hh, color);
};

Sprite_BattleUI2_PlayerBox.prototype._drawXpBar = function() {
    var p = this._pkmn;
    if (!p) return;
    var bmp = this._xpFill.bitmap;
    bmp.clear();
    var expToNext = p.expToNext || 100;
    var expRatio = expToNext > 0 ? Math.min(1, (p.exp || 0) / expToNext) : 0;
    var xpCfg = PMZ.BattleUI.cfg('xpFill', {});
    var xw = Number(xpCfg.width) || 200;
    var xh = Number(xpCfg.height) || 6;
    var xwUsed = Math.min(xw, bmp.width);
    var barW = Math.floor(xwUsed * Math.max(0, Math.min(1, expRatio)));
    if (barW > 0) bmp.fillRect(0, 0, barW, xh, xpCfg.color || '#4890c8');
};

// ============================================================================
// Sprite_BattleUI2_CommandMenu - Panel de comandos (imagen + botones)
// ============================================================================
function Sprite_BattleUI2_CommandMenu() { this.initialize.apply(this, arguments); }
Sprite_BattleUI2_CommandMenu.prototype = Object.create(Sprite.prototype);
Sprite_BattleUI2_CommandMenu.prototype.constructor = Sprite_BattleUI2_CommandMenu;

Sprite_BattleUI2_CommandMenu.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this._selectedIndex = 0;
    this._showCapture = false;
    this._handlers = {};
    this._active = false;
    this._btnW = 128;
    this._btnH = 44;
    this._gap = 8;
    this._buttonBoxes = this._buttonBitmaps();
    this._watchButtonBoxes();
    this._redraw();
};

Sprite_BattleUI2_CommandMenu.prototype._buttonName = function(i) {
    var map = PMZ.BattleUI.cfg('commands.face.images', {}) || {};
    return map[i] || map[String(i)] || map['0'] || 'battle1';
};

Sprite_BattleUI2_CommandMenu.prototype._buttonBitmap = function(i) {
    var box = PMZ.BattleUI.getAsset(this._buttonName(i));
    return (box && box.width > 1 && box.height > 1) ? box : null;
};

Sprite_BattleUI2_CommandMenu.prototype._buttonBitmaps = function() {
    var boxes = {};
    for (var i = 0; i <= 4; i++) boxes[i] = this._buttonBitmap(i);
    return boxes;
};

Sprite_BattleUI2_CommandMenu.prototype._watchButtonBoxes = function() {
    var self = this;
    for (var i = 0; i <= 4; i++) {
        var box = PMZ.BattleUI.getAsset(this._buttonName(i));
        if (box && box.addLoadListener && !box._cmdMenuWatched) {
            box._cmdMenuWatched = true;
            box.addLoadListener(function() { self._redraw(); });
        }
    }
};

Sprite_BattleUI2_CommandMenu.prototype._labels = ['LUCHAR', 'MOCHILA', 'POKéMON', 'BALL', 'HUIR'];

Sprite_BattleUI2_CommandMenu.prototype._visibleItems = function() {
    return [0, 1, 2, 4];
};

Sprite_BattleUI2_CommandMenu.prototype._cols = function() { return 2; };

Sprite_BattleUI2_CommandMenu.prototype._cellRect = function(index) {
    var V = this._visibleItems();
    var k = Math.max(0, V.indexOf(index));
    var cols = this._cols();
    var col = k % cols;
    var row = Math.floor(k / cols);
    return {
        x: col * (this._btnW + this._gap),
        y: row * (this._btnH + this._gap),
        w: this._btnW,
        h: this._btnH
    };
};

Sprite_BattleUI2_CommandMenu.prototype._panelSize = function() {
    var cols = this._cols();
    return {
        w: cols * this._btnW + (cols - 1) * this._gap,
        h: 2 * this._btnH + this._gap
    };
};

Sprite_BattleUI2_CommandMenu.prototype._redraw = function() {
    var size = this._panelSize();
    var bmp = this.bitmap;
    if (!bmp || bmp.width !== size.w || bmp.height !== size.h) {
        this.bitmap = new Bitmap(size.w, size.h);
        bmp = this.bitmap;
    } else {
        bmp.clear();
    }
    var visible = this._visibleItems();
    for (var k = 0; k < visible.length; k++) {
        var index = visible[k];
        var r = this._cellRect(index);
        this._drawFace(bmp, r, index);
        if (index === this._selectedIndex) {
            bmp.fillRect(r.x, r.y, r.w, r.h, 'rgba(255,255,255,0.22)');
            bmp.fillRect(r.x, r.y, r.w, 2, 'rgba(255,255,255,0.9)');
            bmp.fillRect(r.x, r.y + r.h - 2, r.w, 2, 'rgba(255,255,255,0.9)');
            bmp.fillRect(r.x, r.y, 2, r.h, 'rgba(255,255,255,0.9)');
            bmp.fillRect(r.x + r.w - 2, r.y, 2, r.h, 'rgba(255,255,255,0.9)');
        }
        bmp.fontSize = 16;
        bmp.textColor = index === this._selectedIndex ? '#ffffff' : '#e0e0e0';
        bmp.outlineColor = 'rgba(0,0,0,0.8)';
        bmp.outlineWidth = 3;
        bmp.drawText(this._labels[index], r.x, r.y, r.w, r.h, 'center');
    }
};

Sprite_BattleUI2_CommandMenu.prototype._drawFace = function(bmp, r, index) {
    var box = this._buttonBoxes[index];
    if (!box || box.width <= 1 || box.height <= 1) box = this._buttonBitmap(index);
    if (!box) return;
    bmp.blt(box, 0, 0, box.width, box.height, r.x, r.y, r.w, r.h);
};

Sprite_BattleUI2_CommandMenu.prototype.setHandler = function(name, method) { this._handlers[name] = method; };
Sprite_BattleUI2_CommandMenu.prototype.setShowCapture = function(val) {
    this._showCapture = !!val;
    this._redraw();
};
Sprite_BattleUI2_CommandMenu.prototype.maxItems = function() { return this._showCapture ? 5 : 4; };
Sprite_BattleUI2_CommandMenu.prototype.index = function() { return this._selectedIndex; };
Sprite_BattleUI2_CommandMenu.prototype.select = function(idx) {
    this._selectedIndex = idx;
    this._redraw();
};
Sprite_BattleUI2_CommandMenu.prototype.processOk = function() { if (!this._active) return; if (this._handlers['ok']) this._handlers['ok'](); };
Sprite_BattleUI2_CommandMenu.prototype.processCancel = function() { if (this._handlers['cancel']) this._handlers['cancel'](); };

Sprite_BattleUI2_CommandMenu.prototype.activate = function() {
    this._active = true;
    this._selectedIndex = 0;
    this._redraw();
};

Sprite_BattleUI2_CommandMenu.prototype.deactivate = function() { this._active = false; };
Sprite_BattleUI2_CommandMenu.prototype.show = function() { this.visible = true; this._redraw(); };
Sprite_BattleUI2_CommandMenu.prototype.hide = function() { this.visible = false; };

Sprite_BattleUI2_CommandMenu.prototype._updateSelector = function() { this._redraw(); };

Sprite_BattleUI2_CommandMenu.prototype._moveNav = function(dx, dy) {
    var V = this._visibleItems();
    var k = Math.max(0, V.indexOf(this._selectedIndex));
    var cols = this._cols();
    var target = dy !== 0 ? k + dy * cols : k + dx;
    target = Math.max(0, Math.min(V.length - 1, target));
    this._selectedIndex = V[target];
    this._redraw();
};

Sprite_BattleUI2_CommandMenu.prototype.update = function() {
    Sprite.prototype.update.call(this);
    if (!this._active) return;
    if (Input.isTriggered('ok')) {
        this.processOk();
        return;
    }
    if (Input.isTriggered('cancel')) {
        this.processCancel();
        return;
    }
    if (Input.isRepeated('down')) {
        this._moveNav(0, 1);
    } else if (Input.isRepeated('up')) {
        this._moveNav(0, -1);
    } else if (Input.isRepeated('right')) {
        this._moveNav(1, 0);
    } else if (Input.isRepeated('left')) {
        this._moveNav(-1, 0);
    }
    if (TouchInput.isTriggered()) {
        var tx = TouchInput.x - this.x;
        var ty = TouchInput.y - this.y;
        var visible = this._visibleItems();
        for (var i = 0; i < visible.length; i++) {
            var index = visible[i];
            var r = this._cellRect(index);
            if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) {
                this._selectedIndex = index;
                this._redraw();
                this.processOk();
                return;
            }
        }
    }
};

PMZ.BattleUI.init();
