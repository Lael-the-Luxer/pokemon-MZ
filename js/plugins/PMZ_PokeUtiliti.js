// ============================================================================
// PMZ_PokeUtiliti.js - Pokemon Utility Systems
// Extracted from PMZ_Core.js v0.9.16
// Load order: PMZ_Core → PMZ_PokeUtiliti → PMZ_BattleCore
// Dependencies: PMZ.Data, PMZ.Config, PMZ.Pokemon, PMZ.Time, PMZ.Status,
//               PMZ.Items, PMZ.Party (all from PMZ_Core)
// ============================================================================

// ============================================================================
// PMZ.HoldItems - Sistema de objetos equipados
// ============================================================================
PMZ.HoldItems = {
    maxSlots: function() {
        var cfg = PMZ.Data.config();
        return cfg ? (cfg.equipSlots || 1) : 1;
    },
    canEquip: function(pokemon) {
        var held = pokemon.heldItems || [];
        return held.length < this.maxSlots();
    },
    equip: function(pokemon, itemKey) {
        var held = pokemon.heldItems || [];
        if (held.length >= this.maxSlots()) return false;
        var data = PMZ.Data.item(itemKey);
        if (!data || (data.type !== 'hold' && data.type !== 'megastone')) return false;
        if (held.indexOf(itemKey) >= 0) return false;
        held.push(itemKey);
        pokemon.heldItems = held;
        PMZ.Items.remove(itemKey);
        return true;
    },
    unequip: function(pokemon, itemKey) {
        var held = pokemon.heldItems || [];
        var idx = held.indexOf(itemKey);
        if (idx < 0) return false;
        held.splice(idx, 1);
        pokemon.heldItems = held;
        PMZ.Items.add(itemKey);
        return true;
    },
    hasItem: function(pokemon, itemKey) {
        var held = pokemon.heldItems || [];
        return held.indexOf(itemKey) >= 0;
    },
    heldItems: function(pokemon) {
        return pokemon.heldItems || [];
    },
    getItemData: function(itemKey) {
        return PMZ.Data.item(itemKey);
    },
    // Apply held item effects to damage calculation
    // Data-driven: lee `stat`, `category`, `type`, `multiplier`, `damageMult` de items.json
    modifyAttack: function(attacker, defender, moveData, damage) {
        var items = this.heldItems(attacker);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (!data) continue;
            // Choice items (band/specs): boost damage when stat matches category
            if (data.effect === 'choice' && data.multiplier) {
                if ((data.stat === 'attack' && moveData.category === 'physical') ||
                    (data.stat === 'spAttack' && moveData.category === 'special')) {
                    damage = Math.floor(damage * data.multiplier);
                }
            }
            // Type-boost items (Charcoal, Mystic Water, etc.): boost if move.type matches
            if (data.effect === 'type_boost' && data.type === moveData.type && data.multiplier) {
                damage = Math.floor(damage * data.multiplier);
            }
            // Life Orb: flat damage multiplier
            if (data.effect === 'life_orb' && data.damageMult) {
                damage = Math.floor(damage * data.damageMult);
            }
        }
        return damage;
    },
    // Apply held item recoil/penalty after attacking
    afterAttack: function(attacker) {
        var items = this.heldItems(attacker);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (!data) continue;
            if (data.effect === 'life_orb' && data.recoil) {
                var recoil = Math.max(1, Math.floor(attacker.maxHp * data.recoil));
                attacker.currentHp = Math.max(0, attacker.currentHp - recoil);
            }
        }
    },
    // Get held item speed multiplier (e.g., Choice Scarf)
    speedMultiplier: function(pokemon) {
        var items = this.heldItems(pokemon);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (data && data.stat === 'speed' && data.effect === 'choice' && data.multiplier) {
                return data.multiplier;
            }
        }
        return 1;
    },
    // Apply held item effects at end of turn
    endOfTurn: function(pokemon) {
        var items = this.heldItems(pokemon);
        var consumed = [];
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (!data) continue;
            if (data.effect === 'leftovers' && pokemon.currentHp > 0 && pokemon.currentHp < pokemon.maxHp) {
                var heal = Math.max(1, Math.floor(pokemon.maxHp / 16));
                pokemon.currentHp = Math.min(pokemon.maxHp, pokemon.currentHp + heal);
            }
            if (data.effect === 'berry') {
                if (PMZ.Berries.apply(pokemon, items[i])) consumed.push(items[i]);
            }
        }
        for (var j = 0; j < consumed.length; j++) {
            var idx = pokemon.heldItems.indexOf(consumed[j]);
            if (idx >= 0) pokemon.heldItems.splice(idx, 1);
        }
        return consumed;
    },

    // Focus Band: chance to survive a KO hit with 1 HP
    // Returns true if item saved the pokemon (caller must NOT register KO)
    surviveKO: function(pokemon) {
        if (!pokemon || pokemon.currentHp > 0) return false;
        var items = this.heldItems(pokemon);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (data && data.effect === 'focus_band') {
                var ch = data.chance || 0.1;
                if (Math.random() < ch) {
                    pokemon.currentHp = 1;
                    return true;
                }
            }
        }
        return false;
    },

    // King's Rock / Razor Fang: chance to flinch the target on hit
    // Returns true if the target should flinch this turn
    tryFlinchOnHit: function(attacker) {
        if (!attacker) return false;
        var items = this.heldItems(attacker);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (data && data.effect === 'kings_rock' && data.flinchChance) {
                if (Math.random() < data.flinchChance) return true;
            }
        }
        return false;
    },

    // Bright Powder: multiplicative evasion boost (e.g. 1.1 = +10% evasion)
    evasionMultiplier: function(pokemon) {
        if (!pokemon) return 1;
        var items = this.heldItems(pokemon);
        for (var i = 0; i < items.length; i++) {
            var data = this.getItemData(items[i]);
            if (data && data.effect === 'bright_powder' && data.evasionMult) {
                return data.evasionMult;
            }
        }
        return 1;
    }
};

// ============================================================================
// PMZ.Berries - Sistema de bayas
// ============================================================================
PMZ.Berries = {
    _legacyData: {
        leppa:  { berryHealPp: 10 },
        figy:   { berryHealPercent: 0.125, berryThreshold: 0.25, berryConfuses: true },
        wiki:   { berryHealPercent: 0.125, berryThreshold: 0.25, berryConfuses: true },
        mago:   { berryHealPercent: 0.125, berryThreshold: 0.25, berryConfuses: true },
        aguav:  { berryHealPercent: 0.125, berryThreshold: 0.25, berryConfuses: true },
        iapapa: { berryHealPercent: 0.125, berryThreshold: 0.25, berryConfuses: true }
    },

    apply: function(pokemon, berryKey) {
        if (!berryKey) return false;
        // Read from items.json first (data-driven path)
        var itemData = PMZ.Data.item(berryKey);
        var cfg = null;
        if (itemData && itemData.effect === 'berry') {
            cfg = {
                berryCure:        itemData.berryCure || null,
                berryHeal:        itemData.berryHeal || 0,
                berryHealPercent: itemData.berryHealPercent || 0,
                berryHealPp:      itemData.berryHealPp || itemData.berryRestorePP || 0,
                berryThreshold:   itemData.berryThreshold || 0.5,
                berryConfuses:    !!itemData.berryConfuses
            };
        } else {
            // Fallback: legacy JS data (e.g. leppa, figy, wiki, mago, aguav, iapapa)
            var lookupKey = berryKey.replace(/berry$/, '');
            if (this._legacyData[lookupKey]) cfg = this._legacyData[lookupKey];
        }
        if (!cfg) return false;

        var ate = false;

        // Status cure branch
        if (cfg.berryCure) {
            if (cfg.berryCure === 'all' && pokemon.status) {
                pokemon.status = null; ate = true;
            } else if (pokemon.status === cfg.berryCure) {
                pokemon.status = null; ate = true;
            }
        }

        // HP heal branch (fixed or percent)
        if (cfg.berryHeal > 0 || cfg.berryHealPercent > 0) {
            var threshold = cfg.berryThreshold || 0.5;
            if (pokemon.currentHp > 0 && pokemon.currentHp < pokemon.maxHp * threshold) {
                var heal = cfg.berryHealPercent > 0
                    ? Math.floor(pokemon.maxHp * cfg.berryHealPercent)
                    : cfg.berryHeal;
                pokemon.currentHp = Math.min(pokemon.maxHp, pokemon.currentHp + heal);
                ate = true;
                if (cfg.berryConfuses) PMZ.Status.apply(pokemon, 'confusion');
            }
        }

        // PP heal branch
        if (cfg.berryHealPp > 0 && pokemon.moves) {
            for (var i = 0; i < pokemon.moves.length; i++) {
                if (pokemon.moves[i].pp < pokemon.moves[i].maxPp) {
                    pokemon.moves[i].pp = Math.min(pokemon.moves[i].maxPp, pokemon.moves[i].pp + cfg.berryHealPp);
                    ate = true;
                    break;
                }
            }
        }
        return ate;
    },

    consume: function(pokemon, berryKey) {
        if (!pokemon.heldItems) return;
        var idx = pokemon.heldItems.indexOf(berryKey);
        if (idx >= 0) pokemon.heldItems.splice(idx, 1);
    }
};

// ============================================================================
// PMZ.Evolution - Sistema de evolucion
// ============================================================================
PMZ.Evolution = {
    checkLevel: function(p) {
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.level && p.level >= evo.level) {
                // Check for a move precondition
                if (evo.move && !this._knowsMove(p, evo.move)) continue;
                // Check for time precondition
                if (evo.time && !this._checkTimeCondition(evo.time)) continue;
                // Check for location precondition (trigger: specific map displayName or terrainTag)
                if (evo.location && !this._checkLocation(evo.location)) continue;
                // Check for gender precondition
                if (evo.gender && p.gender !== evo.gender) continue;
                return evo;
            }
        }
        return null;
    },
    checkStone: function(p, itemKey) {
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.item === itemKey) return evo;
        }
        return null;
    },
    checkTrade: function(p, heldItem) {
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (!evo.trade) continue;
            if (evo.tradeItem && heldItem !== evo.tradeItem) continue;
            return evo;
        }
        return null;
    },
    checkHappiness: function(p) {
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.happiness && (p.happiness || 0) >= (evo.happinessValue || 220)) {
                if (evo.time && !this._checkTimeCondition(evo.time)) continue;
                if (evo.move && !this._knowsMove(p, evo.move)) continue;
                return evo;
            }
        }
        return null;
    },
    checkItem: function(p) {
        // Evolution by leveling up while holding a specific item
        // Check all held item slots, not just [0]
        if (!p.heldItems || p.heldItems.length === 0) return null;
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.holdItem && p.heldItems.indexOf(evo.holdItem) >= 0) {
                if (evo.time && !this._checkTimeCondition(evo.time)) continue;
                return evo;
            }
        }
        return null;
    },
    checkBeauty: function(p) {
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.beauty && (p.beauty || 0) >= (evo.beautyValue || 170)) return evo;
        }
        return null;
    },
    // Run all checks when a pokemon levels up
    checkStats: function(p) {
        // Stat-based evolution mode: pokemon evolves when its stats
        // reach the midpoint between current species and evolution
        var base = PMZ.Data.pokemon(p.species);
        if (!base || !base.evolutions) return null;
        var statNames = ['hp', 'attack', 'defense', 'spAttack', 'spDefense', 'speed'];
        for (var i = 0; i < base.evolutions.length; i++) {
            var evo = base.evolutions[i];
            if (evo.level) continue; // skip level-based evos in stat mode
            var evoBase = PMZ.Data.pokemon(evo.to);
            if (!evoBase) continue;
            var allMet = true;
            for (var s = 0; s < statNames.length; s++) {
                var st = statNames[s];
                var curBase = base.baseStats[st] || 50;
                var evoBaseStat = evoBase.baseStats[st] || 50;
                var midpoint = Math.floor((curBase + evoBaseStat) / 2);
                var pokemonStat = p[st] || 0;
                if (st === 'hp') pokemonStat = p.maxHp || 0;
                if (pokemonStat < midpoint) {
                    allMet = false;
                    break;
                }
            }
            if (allMet) return evo;
        }
        return null;
    },

    checkAll: function(p) {
        if (PMZ.Config.isStatEvolution()) {
            var evo = this.checkStats(p);
            if (evo) return evo;
        } else {
            var evo = this.checkLevel(p);
            if (evo) return evo;
        }
        evo = this.checkHappiness(p);
        if (evo) return evo;
        evo = this.checkItem(p);
        if (evo) return evo;
        evo = this.checkBeauty(p);
        if (evo) return evo;
        return null;
    },
    _knowsMove: function(p, moveName) {
        if (!p.moves) return false;
        for (var i = 0; i < p.moves.length; i++) {
            if (p.moves[i].name === moveName) return true;
        }
        return false;
    },
    _checkTimeCondition: function(time) {
        var hour = PMZ.Time ? PMZ.Time.getHour() : 12;
        var ranges = time.split('-');
        if (ranges.length === 2) {
            var start = parseInt(ranges[0]);
            var end = parseInt(ranges[1]);
            if (start <= end) return hour >= start && hour < end;
            return hour >= start || hour < end; // wraps around midnight
        }
        return true;
    },
    _checkLocation: function(location) {
        if (!$gameMap) return false;
        if (typeof location === 'string') {
            return $gameMap.displayName() === location;
        }
        if (typeof location === 'object') {
            // e.g., { terrainTag: n }
            var x = $gamePlayer.x;
            var y = $gamePlayer.y;
            if (location.terrainTag !== undefined) {
                return $gameMap.terrainTag(x, y) === location.terrainTag;
            }
            if (location.regionId !== undefined) {
                return $gameMap.regionId(x, y) === location.regionId;
            }
        }
        return false;
    },
    evolve: function(p, evoData) {
        var base = PMZ.Data.pokemon(evoData.to);
        if (!base) return null;
        p.species = evoData.to;
        p.name = base.name;
        p.types = base.types.slice();
        p.catchRate = base.catchRate || p.catchRate;
        p.id = base.id;
        PMZ.Pokemon.calculateStats(p, base);
        p.maxHp = p.hp;
        p.currentHp = Math.min(p.currentHp, p.maxHp);
        p.moves = [];
        PMZ.Pokemon.assignMoves(p, base);
        return p;
    }
};

// ============================================================================
// PMZ.Daycare - Sistema de crianza / huevos
// ============================================================================
PMZ.Daycare = {
    // Simple egg group mapping for Gen 1
    _eggGroups: {
        'bulbasaur': ['monster', 'grass'], 'ivysaur': ['monster', 'grass'], 'venusaur': ['monster', 'grass'],
        'charmander': ['monster', 'dragon'], 'charmeleon': ['monster', 'dragon'], 'charizard': ['monster', 'dragon'],
        'squirtle': ['monster', 'water1'], 'wartortle': ['monster', 'water1'], 'blastoise': ['monster', 'water1'],
        'caterpie': ['bug'], 'metapod': ['bug'], 'butterfree': ['bug'],
        'weedle': ['bug'], 'kakuna': ['bug'], 'beedrill': ['bug'],
        'pidgey': ['flying'], 'pidgeotto': ['flying'], 'pidgeot': ['flying'],
        'rattata': ['field'], 'raticate': ['field'],
        'spearow': ['flying'], 'fearow': ['flying'],
        'ekans': ['field', 'dragon'], 'arbok': ['field', 'dragon'],
        'pikachu': ['field', 'fairy'], 'raichu': ['field', 'fairy'],
        'sandshrew': ['field'], 'sandslash': ['field'],
        'nidoranf': ['monster', 'field'], 'nidorina': ['monster', 'field'], 'nidoqueen': ['undiscovered'],
        'nidoranm': ['monster', 'field'], 'nidorino': ['monster', 'field'], 'nidoking': ['monster', 'field'],
        'clefairy': ['fairy'], 'clefable': ['fairy'],
        'vulpix': ['field'], 'ninetales': ['field'],
        'jigglypuff': ['fairy'], 'wigglytuff': ['fairy'],
        'zubat': ['flying'], 'golbat': ['flying'],
        'oddish': ['grass'], 'gloom': ['grass'], 'vileplume': ['grass'],
        'paras': ['bug', 'grass'], 'parasect': ['bug', 'grass'],
        'venonat': ['bug'], 'venomoth': ['bug'],
        'diglett': ['field'], 'dugtrio': ['field'],
        'meowth': ['field'], 'persian': ['field'],
        'psyduck': ['water1', 'field'], 'golduck': ['water1', 'field'],
        'mankey': ['field'], 'primeape': ['field'],
        'growlithe': ['field'], 'arcanine': ['field'],
        'poliwag': ['water1'], 'poliwhirl': ['water1'], 'poliwrath': ['water1'],
        'abra': ['humanlike'], 'kadabra': ['humanlike'], 'alakazam': ['humanlike'],
        'machop': ['humanlike'], 'machoke': ['humanlike'], 'machamp': ['humanlike'],
        'bellsprout': ['grass'], 'weepinbell': ['grass'], 'victreebel': ['grass'],
        'tentacool': ['water3'], 'tentacruel': ['water3'],
        'geodude': ['mineral'], 'graveler': ['mineral'], 'golem': ['mineral'],
        'ponyta': ['field'], 'rapidash': ['field'],
        'slowpoke': ['monster', 'water1'], 'slowbro': ['monster', 'water1'],
        'magnemite': ['mineral'], 'magneton': ['mineral'],
        'farfetchd': ['flying', 'field'],
        'doduo': ['flying'], 'dodrio': ['flying'],
        'seel': ['water1', 'field'], 'dewgong': ['water1', 'field'],
        'grimer': ['amorphous'], 'muk': ['amorphous'],
        'shellder': ['water3'], 'cloyster': ['water3'],
        'gastly': ['amorphous'], 'haunter': ['amorphous'], 'gengar': ['amorphous'],
        'onix': ['mineral'],
        'drowzee': ['humanlike'], 'hypno': ['humanlike'],
        'krabby': ['water3'], 'kingler': ['water3'],
        'voltorb': ['mineral'], 'electrode': ['mineral'],
        'exeggcute': ['grass'], 'exeggutor': ['grass'],
        'cubone': ['monster'], 'marowak': ['monster'],
        'hitmonlee': ['humanlike'], 'hitmonchan': ['humanlike'],
        'lickitung': ['monster'],
        'koffing': ['amorphous'], 'weezing': ['amorphous'],
        'rhyhorn': ['monster', 'field'], 'rhydon': ['monster', 'field'],
        'chansey': ['fairy'],
        'tangela': ['grass'],
        'kangaskhan': ['monster'],
        'horsea': ['water1', 'dragon'], 'seadra': ['water1', 'dragon'],
        'goldeen': ['water2'], 'seaking': ['water2'],
        'staryu': ['water3'], 'starmie': ['water3'],
        'mrmime': ['humanlike'],
        'scyther': ['bug'],
        'jynx': ['humanlike'],
        'electabuzz': ['humanlike'],
        'magmar': ['humanlike'],
        'pinsir': ['bug'],
        'tauros': ['field'],
        'magikarp': ['water2', 'dragon'], 'gyarados': ['water2', 'dragon'],
        'lapras': ['monster', 'water1'],
        'ditto': ['ditto'],
        'eevee': ['field'], 'vaporeon': ['field'], 'jolteon': ['field'], 'flareon': ['field'],
        'porygon': ['mineral'],
        'omanyte': ['water1', 'water3'], 'omastar': ['water1', 'water3'],
        'kabuto': ['water1', 'water3'], 'kabutops': ['water1', 'water3'],
        'aerodactyl': ['flying'],
        'snorlax': ['monster'],
        'articuno': ['undiscovered'], 'zapdos': ['undiscovered'], 'moltres': ['undiscovered'],
        'dratini': ['water1', 'dragon'], 'dragonair': ['water1', 'dragon'], 'dragonite': ['water1', 'dragon'],
        'mewtwo': ['undiscovered'], 'mew': ['undiscovered']
    },

    getEggGroups: function(species) {
        return this._eggGroups[species.toLowerCase()] || ['field'];
    },

    compatible: function(p1, p2) {
        if (!p1 || !p2) return false;
        if (p1.species === p2.species) return false;
        var g1 = this.getEggGroups(p1.species);
        var g2 = this.getEggGroups(p2.species);
        if (g1.indexOf('undiscovered') >= 0 || g2.indexOf('undiscovered') >= 0) return false;
        if (g1.indexOf('ditto') >= 0 || g2.indexOf('ditto') >= 0) return true;
        for (var i = 0; i < g1.length; i++) {
            if (g2.indexOf(g1[i]) >= 0) return true;
        }
        return false;
    },

    deposit: function(slot, pokemon) {
        if (slot < 0 || slot > 1) return false;
        this._daycare[slot] = pokemon;
        // Remove from party
        var idx = $gamePMZ.party().indexOf(pokemon);
        if (idx >= 0) $gamePMZ.party().splice(idx, 1);
        return true;
    },

    withdraw: function(slot) {
        var p = this._daycare[slot];
        if (!p) return null;
        this._daycare[slot] = null;
        return p;
    },

    daycarePokemon: function(slot) {
        return this._daycare[slot];
    },

    _daycare: [null, null],

    produceEgg: function() {
        var p1 = this._daycare[0];
        var p2 = this._daycare[1];
        if (!this.compatible(p1, p2)) return null;
        // Determine mother (female or non-Ditto)
        var father = p1, mother = p2;
        var p1Data = PMZ.Data.pokemon(p1.species);
        var p2Data = PMZ.Data.pokemon(p2.species);
        var p1Ratio = p1Data ? p1Data.genderRatio : undefined;
        var p2Ratio = p2Data ? p2Data.genderRatio : undefined;
        if (p1.species === 'ditto') { mother = p2; father = p1; }
        else if (p2.species === 'ditto') { mother = p1; father = p2; }
        else if (p2Ratio !== undefined && p2Ratio === 0) { mother = p2; father = p1; }
        else { mother = p1; father = p2; }
        // If both are the same species, first slot is mother
        if (p1.species === p2.species) { mother = p1; father = p2; }
        // Determine baby species
        var babySpecies = mother.species;
        // If mother is Nidoran♀ and father is Nidoran♂, baby is Nidoran♀
        if (mother.species === 'nidoranf' && father.species === 'nidoranm') babySpecies = 'nidoranf';
        // Create egg
        var egg = {
            species: babySpecies,
            name: 'Huevo',
            types: ['normal'],
            level: 1,
            hp: 10, maxHp: 10, attack: 5, defense: 5, spAttack: 5, spDefense: 5, speed: 5,
            moves: [{ key: 'splash', name: 'Splash', pp: 40, maxPp: 40, power: 0, type: 'normal', category: 'status', accuracy: 100, effect: 'none' }],
            exp: 0, expToNext: 100,
            status: null, currentHp: 10,
            ivs: PMZ.Pokemon.generateIVs(),
            evs: { hp: 0, attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 },
            nature: PMZ.Pokemon.randomNature(),
            catchRate: 45,
            gender: PMZ.Pokemon.getGender(babySpecies),
            shiny: false,
            happiness: 70,
            heldItems: [],
            isEgg: true,
            eggSteps: 0,
            hatchSteps: 2560 + Math.floor(Math.random() * 1280)
        };
        // Inherit some IVs from parents (3 random from either parent)
        var statNames = ['hp', 'attack', 'defense', 'spAttack', 'spDefense', 'speed'];
        for (var i = 0; i < 3; i++) {
            var stat = statNames[Math.floor(Math.random() * statNames.length)];
            var parent = Math.random() < 0.5 ? mother : father;
            egg.ivs[stat] = parent.ivs[stat];
        }
        // Inherit nature: only the parent holding Everstone passes nature; else random
        // Check all held item slots, not just [0]
        var motherHasEverstone = mother.heldItems && mother.heldItems.indexOf('everstone') >= 0;
        var fatherHasEverstone = father.heldItems && father.heldItems.indexOf('everstone') >= 0;
        if (motherHasEverstone) {
            egg.nature = mother.nature;
        } else if (fatherHasEverstone) {
            egg.nature = father.nature;
        }
        // If neither holds Everstone, egg.nature stays as PMZ.Pokemon.randomNature() (set above)
        // Egg moves: if father knows a move that the baby species can learn as egg move, pass it
        var base = PMZ.Data.pokemon(babySpecies);
        if (base && base.eggMoves && father && father.moves) {
            for (var mi = 0; mi < father.moves.length; mi++) {
                if (base.eggMoves.indexOf(father.moves[mi].key) >= 0 ||
                    base.eggMoves.indexOf(father.moves[mi].name) >= 0) {
                    // Add this move to egg's moves (up to 4)
                    if (egg.moves.length > 0 && egg.moves[0].key === 'splash') egg.moves = [];
                    if (egg.moves.length < 4) {
                        var moveData = PMZ.Data.move(father.moves[mi].key || father.moves[mi].name);
                        if (moveData) egg.moves.push({
                            key: moveData.key || moveData.name.toLowerCase().replace(/[^a-z]/g, ''),
                            name: moveData.name,
                            pp: moveData.pp || 20,
                            maxPp: moveData.pp || 20,
                            power: moveData.power || 0,
                            type: moveData.type || 'normal',
                            category: moveData.category || 'status',
                            accuracy: moveData.accuracy !== undefined ? moveData.accuracy : 100,
                            neverMiss: !!moveData.neverMiss,
                            effect: moveData.effect || 'none'
                        });
                    }
                }
            }
        }
        // Ability inheritance: 80% mother's ability, else father's
        var motherAbilities = PMZ.Data.pokemon(mother.species);
        var fatherAbilities = PMZ.Data.pokemon(father.species);
        if (motherAbilities && motherAbilities.abilities && motherAbilities.abilities.length > 0) {
            if (fatherAbilities && fatherAbilities.abilities && fatherAbilities.abilities.length > 0 && Math.random() < 0.2) {
                egg.ability = fatherAbilities.abilities[0];
            } else {
                egg.ability = motherAbilities.abilities[0];
            }
        }
        return egg;
    },

    hatchCheck: function(pokemon) {
        if (!pokemon.isEgg) return { hatched: false };
        pokemon.eggSteps = (pokemon.eggSteps || 0) + 1;
        if (pokemon.eggSteps >= (pokemon.hatchSteps || 2560)) {
            // Hatches!
            var base = PMZ.Data.pokemon(pokemon.species);
            if (base) {
                var hatched = PMZ.Pokemon.create(pokemon.species, 1);
                // Copy IVs and nature from egg
                hatched.ivs = pokemon.ivs;
                hatched.nature = pokemon.nature;
                hatched.shiny = pokemon.shiny;
                return { hatched: true, pokemon: hatched };
            }
        }
        return { hatched: false };
    },

    // Create an egg for a specific species (used by giveEgg plugin command and NPCs)
    createEgg: function(species, hatchSteps) {
        var base = PMZ.Data.pokemon(species);
        if (!base) return null;
        var steps = hatchSteps && hatchSteps > 0 ? hatchSteps : (2560 + Math.floor(Math.random() * 1280));
        return {
            species: species.toLowerCase(),
            name: 'Huevo',
            types: ['normal'],
            level: 1,
            hp: 10, maxHp: 10, attack: 5, defense: 5, spAttack: 5, spDefense: 5, speed: 5,
            moves: [{ key: 'splash', name: 'Splash', pp: 40, maxPp: 40, power: 0, type: 'normal', category: 'status', accuracy: 100, effect: 'none' }],
            exp: 0, expToNext: 100,
            status: null, currentHp: 10,
            ivs: PMZ.Pokemon.generateIVs(),
            evs: { hp: 0, attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 },
            nature: PMZ.Pokemon.randomNature(),
            catchRate: base.catchRate || 45,
            gender: PMZ.Pokemon.getGender(species),
            shiny: false,
            happiness: 70,
            heldItems: [],
            isEgg: true,
            eggSteps: 0,
            hatchSteps: steps
        };
    }
};

// ============================================================================
// PMZ.Encounter - Sistema de encuentros salvajes
// ============================================================================
PMZ.Encounter = {
    inBattle: false,
    stepsSinceLast: 0,

    addStep: function() {
        if (this.inBattle) return null;
        this.stepsSinceLast++;

        try {
            var enc = PMZ.Data.encounter();
            var rate = enc ? (enc.settings.stepRate || 15) : 15;

            if ($gamePMZ && PMZ.Party.count() > 0 && Math.random() * 100 < rate) {
                console.log('[PMZ] Encounter rate passed, attempting rollWild...');
                this.stepsSinceLast = 0;
                return true;
            }
        } catch (e) {
            console.warn('[PMZ] Encounter step error:', e.message);
        }
        return false;
    },

    rollWild: function(forcedType) {
        this.inBattle = true;
        var data = this._getData(forcedType);

        if (!data || !data.pokemon || data.pokemon.length === 0) return null;

        var chosen = this._select(data.pokemon);
        if (!chosen) return null;

        var level = chosen.minLevel + Math.floor(Math.random() * (chosen.maxLevel - chosen.minLevel + 1));
        return PMZ.Pokemon.create(chosen.species, level);
    },

    _getData: function(forcedType) {
        var enc = PMZ.Data.encounter();
        if (!enc) return null;

        if (forcedType) {
            return enc.byType ? enc.byType[forcedType] : null;
        }

        // 1. Por nombre de mapa (displayName del editor)
        if ($gameMap && $gameMap.displayName) {
            var name = $gameMap.displayName();
            var byMap = enc.byMap || {};
            if (byMap[name] && byMap[name].pokemon && byMap[name].pokemon.length > 0) {
                return byMap[name];
            }
        }

        if (!$gamePlayer) return null;
        var x = $gamePlayer.x, y = $gamePlayer.y;

        var byType = enc.byType || {};

        // 2. Por Region ID (capa R del editor)
        var rid = $gameMap.regionId(x, y);
        if (rid > 0) {
            var rMap = enc.regionMap || {};
            var type = rMap[String(rid)];
            if (type) return byType[type] || null;
        }

        // 3. Por Terrain Tag (etiqueta T de tileset)
        var tag = $gameMap.terrainTag(x, y);
        if (tag > 0) {
            var tMap = enc.regionMap || {};
            var type2 = tMap[String(tag)];
            if (type2) return byType[type2] || null;
        }

        return null;
    },

    _select: function(list) {
        var total = 0;
        for (var i = 0; i < list.length; i++) total += list[i].rate;
        var r = Math.random() * total;
        for (var j = 0; j < list.length; j++) {
            r -= list[j].rate;
            if (r <= 0) return list[j];
        }
        return list[list.length - 1];
    },

    endBattle: function() {
        this.inBattle = false;
    },

    // Fishing encounter
    rollFish: function(rodTier) {
        this.inBattle = true;
        var enc = PMZ.Data.encounter();
        if (!enc) return null;
        var data = enc.byType ? enc.byType['water_fish'] : null;
        if (!data || !data.pokemon || data.pokemon.length === 0) return null;

        // Filter by rod tier
        var available = data.pokemon.filter(function(p) {
            if (rodTier === 'super') return true;
            if (rodTier === 'good') return (p.minLevel || 1) <= 25;
            // old rod: low level only
            return (p.minLevel || 1) <= 10;
        });
        if (available.length === 0) available = data.pokemon;

        var chosen = this._select(available);
        if (!chosen) return null;
        var level = chosen.minLevel + Math.floor(Math.random() * (chosen.maxLevel - chosen.minLevel + 1));
        return PMZ.Pokemon.create(chosen.species, level);
    }
};

// ============================================================================
// PMZ.Pokedex - Enciclopedia Pokemon
// ============================================================================
PMZ.Pokedex = {
    _descriptions: {
        'bulbasaur': 'Un Pokemon de tipo Planta/Veneno. La semilla en su lomo crece absorbiendo nutrientes.',
        'charmander': 'Un Pokemon de tipo Fuego. La llama en su cola indica su vitalidad y emocion.',
        'squirtle': 'Un Pokemon de tipo Agua. Su caparazon lo protege y puede lanzar potentes chorros de agua.',
        'pikachu': 'Un Pokemon de tipo Electrico. Las bolsas de sus mejillas almacenan electricidad estatica.',
        'mewtwo': 'Un Pokemon legendario de tipo Psiquico, creado por manipulacion genetica de Mew.',
        'mew': 'Un Pokemon legendario de tipo Psiquico que contiene el ADN de todas las especies.',
        'ditto': 'Un Pokemon de tipo Normal con la capacidad de transformarse en cualquier otra especie.'
    },

    isSeen: function(key) { return $gamePMZ && !!$gamePMZ.pokedexSeen()[key.toLowerCase()]; },

    isCaught: function(key) { return $gamePMZ && !!$gamePMZ.pokedexCaught()[key.toLowerCase()]; },

    registerSeen: function(key) {
        if (!$gamePMZ) return;
        key = key.toLowerCase();
        $gamePMZ.pokedexSeen()[key] = true;
    },

    registerCaught: function(key) {
        if (!$gamePMZ) return;
        key = key.toLowerCase();
        $gamePMZ.pokedexCaught()[key] = true;
        $gamePMZ.pokedexSeen()[key] = true;
    },

    getDescription: function(key) {
        var base = PMZ.Data.pokemon(key);
        if (!base) return 'No hay datos.';
        var k = key.toLowerCase();
        if (this._descriptions[k]) return this._descriptions[k];
        return base.name + ' es un Pokemon de tipo ' + (base.types || ['normal']).join('/') + '.';
    },

    search: function(query) {
        query = query.toLowerCase().trim();
        if (!query) return this.allSpecies();
        var cache = PMZ.Data._cache.pokemon;
        if (!cache) return [];
        return Object.keys(cache).filter(function(k) {
            return k.indexOf(query) >= 0 || (cache[k].name || '').toLowerCase().indexOf(query) >= 0;
        }).sort(function(a, b) {
            return (cache[a].id || 0) - (cache[b].id || 0);
        });
    },

    registerAllSeen: function() {
        if (!$gamePMZ) return;
        var cache = PMZ.Data._cache.pokemon;
        if (!cache) return;
        var seen = $gamePMZ.pokedexSeen();
        Object.keys(cache).forEach(function(k) { seen[k] = true; });
    },

    getArea: function(key) {
        // Search encounter data for this species
        var enc = PMZ.Data.encounter();
        if (!enc) return [];
        var areas = [];
        var k = key.toLowerCase();
        // Check byMap
        if (enc.byMap) {
            for (var mapName in enc.byMap) {
                var list = enc.byMap[mapName].pokemon || [];
                for (var i = 0; i < list.length; i++) {
                    if (list[i].species === k) {
                        areas.push({ map: mapName, type: enc.byMap[mapName].type || 'grass', levels: list[i].minLevel + '-' + list[i].maxLevel });
                    }
                }
            }
        }
        // Check byType
        if (enc.byType) {
            for (var type in enc.byType) {
                var tList = enc.byType[type].pokemon || [];
                for (var j = 0; j < tList.length; j++) {
                    if (tList[j].species === k) {
                        areas.push({ map: 'Tipo ' + type, type: type, levels: tList[j].minLevel + '-' + tList[j].maxLevel });
                    }
                }
            }
        }
        return areas;
    },

    allSpecies: function() {
        var cache = PMZ.Data._cache.pokemon;
        if (!cache) return [];
        return Object.keys(cache).sort(function(a, b) {
            return (cache[a].id || 0) - (cache[b].id || 0);
        });
    },

    seen: function() { return $gamePMZ ? $gamePMZ.seenCount() : 0; },

    caught: function() { return $gamePMZ ? $gamePMZ.caughtCount() : 0; }
};
