/*:
 * @plugindesc v1.0 PMZ BattleCore - Logica pura del motor de batalla (sin graficos)
 * @author PMZ
 * @help
 * Modulo de logica del motor de batalla, separado de la escena grafica
 * (Scene_PMZ_Battle). Toda funcion aqui es pura o opera sobre estado de
 * PMZ.Battle, sin tocar windows, sprites ni SceneManager.
 *
 * Cubre: construccion de cola de turnos, resolucion de ataques, efectos
 * de fin de turno (clima, drenaje, ataduras, bide), captura, huida,
 * distribucion de EXP y recompensas de entrenador.
 *
 * Cargar DESPUES de PMZ_Core y PMZ_GamePokemon, ANTES de PMZ_Battle.
 */

var PMZ = PMZ || {};

PMZ.BattleCore = PMZ.BattleCore || {

    // Ultimo dano registrado por executeMove (usado por counter/mirrorcoat)
    _lastDamageTaken: 0,

    // Turnos de sueno (los efectos como Rest escriben aqui; PMZ.Status.tick
    // lee PMZ.Status._sleepTurns, por lo que esta tabla es solo informativa)
    _sleepTurns: {},

    // Confusion autoinfligida por efectos type self_status (outrage, thrash, etc.)
    _confusedUser: {},

    // ==========================================================================
    // Cola de turnos (doble batalla + orden por velocidad)
    // ==========================================================================
    // acts: { player, player2, enemy, enemy2, isDouble,
    //         playerAction, playerTarget, playerAction2, playerTarget2,
    //         enemyAction, enemyAction2 }
    // Devuelve la cola ordenada: [{ attacker, target, move, isPlayer, slot, _speed, quickClaw }]
    buildActionQueue: function(acts) {
        var queue = [];
        if (!acts) return queue;
        var pp = acts.player, pp2 = acts.player2;
        var wp = acts.enemy, wp2 = acts.enemy2;
        var isDouble = acts.isDouble;

        if (pp && acts.playerAction && !acts.playerAction._mechanic) {
            queue.push({ attacker: pp, target: acts.playerTarget || wp, move: acts.playerAction, isPlayer: true, slot: 1 });
        }
        if (isDouble && pp2 && acts.playerAction2 && !acts.playerAction2._mechanic) {
            queue.push({ attacker: pp2, target: acts.playerTarget2 || wp2 || wp, move: acts.playerAction2, isPlayer: true, slot: 2 });
        }
        if (wp && acts.enemyAction) {
            queue.push({ attacker: wp, target: acts.enemyAction.target || pp, move: acts.enemyAction.move, isPlayer: false, slot: 1 });
        }
        if (isDouble && wp2 && acts.enemyAction2) {
            queue.push({ attacker: wp2, target: acts.enemyAction2.target || pp2 || pp, move: acts.enemyAction2.move, isPlayer: false, slot: 2 });
        }

        // Quick Claw: 20% de probabilidad (o la de items.json) de atacar primero
        for (var qi = 0; qi < queue.length; qi++) {
            if (PMZ.HoldItems.hasItem(queue[qi].attacker, 'quickclaw')) {
                var ch = (PMZ.Data.item('quickclaw') || {}).chance || 0.2;
                if (Math.random() < ch) queue[qi].quickClaw = true;
            }
        }

        // Ordenar por velocidad (desc). Quick Claw va primero; empate -> jugador.
        queue.forEach(function(q) {
            q._speed = Math.floor(q.attacker.speed * PMZ.Status.speedMod(q.attacker) *
                PMZ.HoldItems.speedMultiplier(q.attacker) * PMZ.Abilities.weatherSpeedMult(q.attacker));
        });
        queue.sort(function(a, b) {
            if (a.quickClaw && !b.quickClaw) return -1;
            if (b.quickClaw && !a.quickClaw) return 1;
            if (a._speed !== b._speed) return b._speed - a._speed;
            if (a.isPlayer && !b.isPlayer) return -1;
            if (!a.isPlayer && b.isPlayer) return 1;
            return 0;
        });

        return queue;
    },

    // ==========================================================================
    // Acciones de IA enemigas (selecciona movimiento y objetivo)
    // ==========================================================================
    chooseEnemyActions: function() {
        var b = PMZ.Battle;
        var out = { enemyAction: null, enemyAction2: null };
        var wp = b._wildPokemon, wp2 = b._wildPokemon2;
        var pp = b._playerPokemon, pp2 = b._playerPokemon2;

        if (wp) {
            var target = pp;
            if (PMZ.Pokemon.isFainted(pp) && pp2 && !PMZ.Pokemon.isFainted(pp2)) target = pp2;
            out.enemyAction = { move: PMZ.AI.chooseMove(wp, target, wp.moves), target: target };
        }
        if (wp2) {
            var target2 = pp2 || pp;
            if (PMZ.Pokemon.isFainted(target2) && pp && !PMZ.Pokemon.isFainted(pp)) target2 = pp;
            out.enemyAction2 = { move: PMZ.AI.chooseMove(wp2, target2, wp2.moves), target: target2 };
        }
        return out;
    },

    // ==========================================================================
    // Resolucion de un ataque (golpe, dano, efectos, objetos)
    // ==========================================================================
    // opts.verbose: mensajes de efectividad de tipos (true = jugador)
    // opts.skipAccuracyIfStatus: no checkear precision en moves de estado (true = enemigo)
    // Devuelve: { protected, hit, miss, ohkoFailed, damage, msg, typeEff,
    //            surviveKO, flinched, lastDamageTaken }
    executeMove: function(attacker, target, moveData, opts) {
        var b = PMZ.Battle;
        opts = opts || {};
        var res = {
            protected: false, hit: false, miss: false, ohkoFailed: false,
            damage: 0, msg: '', typeEff: 1, surviveKO: false, flinched: false,
            lastDamageTaken: 0
        };
        if (!moveData || !target || PMZ.Pokemon.isFainted(target)) return res;

        // Protect (solo el jugador lo evalua al atacar; el enemigo no)
        if (opts.checkProtect !== false) {
            var tId = target._battleId;
            if (b._protect && b._protect[tId] && b._protect[tId].success) {
                res.protected = true;
                res.msg = 'Protegio!';
                b._protect[tId].turns--;
                if (b._protect[tId].turns <= 0) delete b._protect[tId];
                this.applyMoveEffects(attacker, target, moveData, 0);
                return res;
            }
        }

        // Chequeo de precision (los movimientos de estado enemigos no fallan)
        var isStatus = moveData.category === 'status';
        if (!(opts.skipAccuracyIfStatus && isStatus) && !b.checkHit(attacker, target, moveData)) {
            res.miss = true;
            res.msg = attacker.name + ' fallo el ataque!';
            return res;
        }

        res.hit = true;

        // Dano via EffectRegistry (fixed_damage, psywave, ohko)
        var damage = PMZ.Effects.computeDamage(moveData.effect, attacker, target);
        if (damage === null) {
            damage = b.calcDamage(attacker, target, moveData);
        } else if (damage === -1) {
            res.ohkoFailed = true;
            damage = 0;
        }
        res.damage = damage;

        if (res.ohkoFailed) {
            res.msg = 'Fallo!';
        } else if (damage > 0) {
            var wasFullHp = target.currentHp >= target.maxHp;
            target.currentHp = Math.max(0, target.currentHp - damage);
            res.typeEff = b.typeEffectiveness(moveData.type, target.types);
            if (opts.verbose === true) {
                if (res.typeEff === 0) {
                    res.msg = 'No afecta a ' + target.name + '...';
                } else if (res.typeEff > 1) {
                    res.msg = 'Es muy efectivo!';
                } else if (res.typeEff < 1) {
                    res.msg = 'No es muy efectivo...';
                } else {
                    res.msg = target.name + ' recibio ' + damage + ' de dano!';
                }
            } else {
                res.msg = target.name + ' recibio ' + damage + ' de dano!';
            }
            // Focus Band / Sturdy: sobrevivir al golpe de KO
            if (target.currentHp <= 0 && PMZ.HoldItems.surviveKO(target)) {
                res.surviveKO = true;
                res.msg = target.name + ' aguanto gracias a su objeto!';
            }
            if (target.currentHp <= 0 && PMZ.Abilities.preventKO(target, wasFullHp)) {
                res.surviveKO = true;
                res.msg = target.name + ' aguanto gracias a Sturdy!';
            }
        } else {
            // Movimiento de estado sin efecto: mensaje vacio (la escena lo
            // sustituye por su texto propio). Movimiento de dano -> 'No afecta'
            if (!(opts.skipAccuracyIfStatus && isStatus)) {
                res.msg = 'No afecta a ' + target.name + '...';
            }
        }

        // Efectos del movimiento (estado, stats, sustituto, bide, etc.)
        var effMsg = this.applyMoveEffects(attacker, target, moveData, damage);
        if (effMsg) res.msg = effMsg;

        // King's Rock / Razor Fang: flinch al golpear
        if (target.currentHp > 0 && PMZ.HoldItems.tryFlinchOnHit(attacker)) {
            if (!PMZ.Pokemon.isFainted(target)) {
                PMZ.Status.setFlinch(target);
                res.flinched = true;
            }
        }

        // Recoil de Life Orb
        PMZ.HoldItems.afterAttack(attacker);

        // Registro de dano para counter/mirrorcoat (el enemigo lo resetea a 0)
        if (opts.trackLastDamage === false) {
            this._lastDamageTaken = 0;
        } else {
            this._lastDamageTaken = damage;
        }
        res.lastDamageTaken = this._lastDamageTaken;
        return res;
    },

    // ==========================================================================
    // Efectos de movimiento (estados, stats, sustituto, pantallas, bide)
    // ==========================================================================
    applyMoveEffects: function(attacker, defender, moveData, damage) {
        if (!moveData || !defender || PMZ.Pokemon.isFainted(defender)) return '';
        var b = PMZ.Battle;
        var id = function(pk) { return pk._battleId; };
        var msg = '';

        // Registrar ultimo movimiento usado (para disable/mimic)
        b._lastMoveUsed[id(attacker)] = moveData.key;

        // Dispatch via EffectRegistry (b = BattleCore para counter/mirrorcoat)
        msg = PMZ.Effects.run(moveData.effect, attacker, defender, moveData, damage, this);

        // Sustituto: absorbe el dano (universal)
        if (damage > 0 && b._substitute && b._substitute[id(defender)] > 0) {
            b._substitute[id(defender)] = Math.max(0, b._substitute[id(defender)] - damage);
            if (b._substitute[id(defender)] <= 0) {
                msg = (msg ? msg + ' ' : '') + 'El sustituto de ' + defender.name + ' se rompio!';
            } else {
                msg = (msg ? msg + ' ' : '') + 'El sustituto absorbe el dano!';
            }
        }

        // Mist guard (universal)
        if (defender._guardSpec > 0) defender._guardSpec--;
        var mistSide = defender === b._playerPokemon ? 'player' : 'enemy';
        if (b._mist[mistSide] > 0) b._mist[mistSide]--;

        // Acumulacion de dano de Bide (universal)
        if (damage > 0 && b._bide && b._bide[id(defender)]) {
            b._bide[id(defender)].damage += damage;
        }

        return msg || '';
    },

    // ==========================================================================
    // Autogolpe por confusion (33% del maxHp/10)
    // ==========================================================================
    checkConfusionHit: function(pokemon) {
        if (!pokemon || pokemon.status !== 'confusion') return false;
        if (Math.random() < 0.33) {
            var dmg = Math.max(1, Math.floor(pokemon.maxHp * 0.1));
            pokemon.currentHp = Math.max(0, pokemon.currentHp - dmg);
            return dmg;
        }
        return false;
    },

    // ==========================================================================
    // Huida: chance segun velocidad / 128 + 30 (formula Pokemon)
    // ==========================================================================
    computeFlee: function(player, wild) {
        var playerSpeed = player ? Math.floor(player.speed * PMZ.Status.speedMod(player) *
            PMZ.HoldItems.speedMultiplier(player) * PMZ.Abilities.weatherSpeedMult(player)) : 1;
        var wildSpeed = wild ? Math.floor(wild.speed * PMZ.Status.speedMod(wild) *
            PMZ.HoldItems.speedMultiplier(wild) * PMZ.Abilities.weatherSpeedMult(wild)) : 1;
        var chance = Math.floor((playerSpeed * 128) / Math.max(1, wildSpeed) + 30);
        return {
            playerSpeed: playerSpeed,
            wildSpeed: wildSpeed,
            chance: chance,
            success: Math.random() * 256 < chance
        };
    },

    // ==========================================================================
    // Captura
    // ==========================================================================
    // Calcula el resultado (inicia la animacion). Escena usa result.shakes
    // para animar y result.captured para decidir.
    beginCapture: function(itemData, wild) {
        return PMZ.Battle.calcCapture(wild, itemData.captureRate || 1);
    },

    // Registra la captura (pokedex, equipo/PC, resultado de batalla).
    // Devuelve 'party' | 'pc'.
    registerCaptured: function(pokemon) {
        if (!pokemon) return null;
        PMZ.Pokedex.registerCaught(pokemon.species);
        var dest;
        if (!PMZ.Party.add(pokemon)) {
            PMZ.PC.deposit(pokemon);
            dest = 'pc';
        } else {
            dest = 'party';
        }
        PMZ.Battle.setResultOutcome('caught', {
            capturedSpecies: pokemon.species,
            species: PMZ.Battle._battleInitialSpecies
        });
        return dest;
    },

    // ==========================================================================
    // Estado del combate (veredictos fin de turno)
    // ==========================================================================
    allPokemonList: function() {
        var b = PMZ.Battle;
        var list = [];
        if (b._playerPokemon) list.push(b._playerPokemon);
        if (b._playerPokemon2) list.push(b._playerPokemon2);
        if (b._wildPokemon) list.push(b._wildPokemon);
        if (b._wildPokemon2) list.push(b._wildPokemon2);
        return list;
    },

    allEnemiesFainted: function() {
        var wp = PMZ.Battle._wildPokemon;
        var wp2 = PMZ.Battle._wildPokemon2;
        if (wp && !PMZ.Pokemon.isFainted(wp)) return false;
        if (PMZ.Battle._doubleBattle && wp2 && !PMZ.Pokemon.isFainted(wp2)) return false;
        return true;
    },

    // Veredicto tras efectos de fin de turno:
    // 'trainerSendOut' | 'victory' | 'defeat' | 'playerCommand'
    resolveEndTurn: function() {
        var b = PMZ.Battle;
        var pl1 = b._playerPokemon, pl2 = b._playerPokemon2;
        var pl1F = pl1 ? PMZ.Pokemon.isFainted(pl1) : true;
        var pl2F = pl2 ? PMZ.Pokemon.isFainted(pl2) : true;

        if (this.allEnemiesFainted()) {
            return b.isTrainerBattle() ? 'trainerSendOut' : 'victory';
        }
        if (pl1F) return 'defeat';
        if (pl2F && pl2 && pl1F) return 'defeat';
        return 'playerCommand';
    },

    // Resolucion de derrota / reemplazo de Pokemon del jugador.
    // Devuelve { defeated } o { defeated:false, next }.
    resolveDefeat: function() {
        if (PMZ.Party.allFainted()) return { defeated: true };
        var aliveIndex = PMZ.Party.firstAliveIndex();
        if (aliveIndex >= 0) {
            PMZ.Battle._activePlayerIndex = aliveIndex;
            PMZ.Battle._playerPokemon = PMZ.Party.get(aliveIndex);
            PMZ.Battle.addParticipant(PMZ.Battle._playerPokemon);
            return { defeated: false, next: PMZ.Battle._playerPokemon };
        }
        return { defeated: true };
    },

    // ==========================================================================
    // Efectos de fin de turno (clima, drenaje, ataduras, bide)
    // Cada uno devuelve el mensaje a mostrar (o '').
    // ==========================================================================
    weatherDamage: function(allPoke) {
        if (!PMZ.Weather || PMZ.Weather._weather === 'none') return '';
        var w = PMZ.Weather._weather;
        var msg = '';
        if (!allPoke) allPoke = this.allPokemonList();
        if (w === 'sandstorm' || w === 'hail') {
            var types = w === 'sandstorm' ? ['rock', 'ground', 'steel'] : ['ice'];
            for (var i = 0; i < allPoke.length; i++) {
                var p = allPoke[i];
                if (!p || PMZ.Pokemon.isFainted(p)) continue;
                if (PMZ.Abilities && PMZ.Abilities.cloudNine(p)) continue;
                if (PMZ.Abilities && PMZ.Abilities.immuneIndirect(p)) continue;
                var hasGoggles = false;
                if (p.heldItems) {
                    for (var g = 0; g < p.heldItems.length; g++) {
                        if (PMZ.HoldItems._itemEffect && PMZ.HoldItems._itemEffect(p.heldItems[g]) === 'safety_goggles') {
                            hasGoggles = true; break;
                        }
                    }
                }
                if (hasGoggles) continue;
                var immune = false;
                for (var j = 0; j < p.types.length; j++) {
                    if (types.indexOf(p.types[j]) >= 0) { immune = true; break; }
                }
                if (PMZ.Abilities.hasEffect(p, 'overcoat')) immune = true;
                if (!immune) {
                    var pDmg = Math.max(1, Math.floor(p.maxHp * 1 / 16));
                    p.currentHp = Math.max(0, p.currentHp - pDmg);
                    msg += p.name + ' recibe dano de la ' +
                        (w === 'sandstorm' ? 'tormenta de arena' : 'granizo') + '! ';
                }
            }
        }
        return msg;
    },

    leechSeed: function(allPoke) {
        var msg = '';
        var b = PMZ.Battle;
        if (!allPoke) allPoke = this.allPokemonList();

        var pokeById = {};
        for (var pi = 0; pi < allPoke.length; pi++) {
            pokeById[allPoke[pi]._battleId] = allPoke[pi];
        }

        for (var i = 0; i < allPoke.length; i++) {
            var p = allPoke[i];
            if (PMZ.Pokemon.isFainted(p)) continue;
            if (PMZ.Abilities && PMZ.Abilities.immuneIndirect(p)) {
                delete b._leechSeed[p._battleId];
                continue;
            }
            var attackerId = b._leechSeed[p._battleId];
            if (!attackerId) continue;
            var dmg = Math.max(1, Math.floor(p.maxHp * 0.125));
            p.currentHp = Math.max(0, p.currentHp - dmg);
            var attacker = pokeById[attackerId];
            if (attacker && !PMZ.Pokemon.isFainted(attacker)) {
                attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + dmg);
            }
            msg += p.name + ' pierde PS por Semilla! ';
        }
        for (var k = 0; k < allPoke.length; k++) {
            if (PMZ.Pokemon.isFainted(allPoke[k])) delete b._leechSeed[allPoke[k]._battleId];
        }
        return msg;
    },

    bindDamage: function(allPoke) {
        var msg = '';
        var b = PMZ.Battle;
        if (!allPoke) allPoke = this.allPokemonList();

        for (var i = 0; i < allPoke.length; i++) {
            var p = allPoke[i];
            if (PMZ.Pokemon.isFainted(p)) continue;
            if (PMZ.Abilities && PMZ.Abilities.immuneIndirect(p)) {
                delete b._bind[p._battleId];
                continue;
            }
            var bindData = b._bind[p._battleId];
            if (!bindData) continue;
            var dmg = Math.max(1, Math.floor(p.maxHp * 0.0625));
            p.currentHp = Math.max(0, p.currentHp - dmg);
            bindData.turns--;
            if (bindData.turns <= 0) {
                delete b._bind[p._battleId];
                msg += p.name + ' se libero! ';
            } else {
                msg += p.name + ' esta atrapado! ';
            }
        }
        return msg;
    },

    bide: function(allPoke) {
        var msg = '';
        var b = PMZ.Battle;
        if (!allPoke) allPoke = this.allPokemonList();

        for (var i = 0; i < allPoke.length; i++) {
            var p = allPoke[i];
            if (PMZ.Pokemon.isFainted(p)) continue;
            var bideData = b._bide[p._battleId];
            if (!bideData) continue;
            bideData.turns--;
            if (bideData.turns <= 0) {
                var releaseDmg = Math.max(1, bideData.damage * 2);
                var opponents = allPoke.filter(function(op) {
                    return op !== p && !PMZ.Pokemon.isFainted(op);
                });
                if (opponents.length > 0) {
                    var target = opponents[Math.floor(Math.random() * opponents.length)];
                    target.currentHp = Math.max(0, target.currentHp - releaseDmg);
                    msg += p.name + ' libera energia acumulada! ' +
                        target.name + ' recibe ' + releaseDmg + ' de dano! ';
                }
                delete b._bide[p._battleId];
            }
        }
        return msg;
    },

    // ==========================================================================
    // EXP de victoria (participantes vivos, killer 1.0x, resto 0.5x)
    // Devuelve { expResults, pendingMoveLearns, msg }
    // ==========================================================================
    distributeVictoryExp: function() {
        var b = PMZ.Battle;
        var wild = b._wildPokemon;
        var killer = b._playerPokemon;
        var out = { expResults: [], pendingMoveLearns: [], msg: '' };
        if (!wild) return out;

        var participants = b.getParticipants();
        var alive = [];
        for (var pi = 0; pi < participants.length; pi++) {
            if (!PMZ.Pokemon.isFainted(participants[pi])) alive.push(participants[pi]);
        }
        if (b._doubleBattle && b._playerPokemon2 && !PMZ.Pokemon.isFainted(b._playerPokemon2)) {
            if (alive.indexOf(b._playerPokemon2) < 0) alive.push(b._playerPokemon2);
        }
        if (alive.length === 0 || !killer) return out;

        var baseExp = Math.floor((wild.exp || 100) / 7) || 10;
        var expResults = [];
        for (var ai = 0; ai < alive.length; ai++) {
            var pm = alive[ai];
            var share = (pm === killer) ? 1.0 : 0.5;
            var amount = Math.max(1, Math.floor(baseExp * share));
            var result = PMZ.Pokemon.gainExp(pm, amount);
            if (pm === killer) PMZ.Pokemon.gainEVs(pm, wild.species);
            expResults.push({ pokemon: pm, amount: amount, result: result, isKiller: (pm === killer) });
        }
        out.expResults = expResults;

        var msg = '';
        for (var mi = 0; mi < expResults.length; mi++) {
            var er = expResults[mi];
            if (mi > 0) msg += ' ';
            msg += er.pokemon.name + ' gano ' + er.amount + ' EXP!';
            if (er.result.leveled) msg += ' Subio a Lv' + er.pokemon.level + '!';
            if (er.result.evolved) msg += ' Evoluciono!';
        }
        out.msg = msg;

        // Movimientos pendientes de aprender (secuenciales, con reemplazo)
        for (var qi = 0; qi < expResults.length; qi++) {
            var er2 = expResults[qi];
            if (er2.result.pendingMoves && er2.result.pendingMoves.length > 0) {
                for (var nj = 0; nj < er2.result.pendingMoves.length; nj++) {
                    out.pendingMoveLearns.push({ pokemon: er2.pokemon, newMove: er2.result.pendingMoves[nj] });
                }
            }
        }
        return out;
    },

    // ==========================================================================
    // Recompensas de entrenador (dinero + medalla). Aplica los efectos.
    // Devuelve { money, badge, badgeName }
    // ==========================================================================
    trainerVictoryRewards: function() {
        var tData = PMZ.Battle._enemyTrainer;
        if (!tData) return { money: 0, badge: null, badgeName: null };
        var money = tData.money || 0;
        if ($gamePMZ) $gamePMZ.addMoney(money);
        var badge = (tData.badge && $gamePMZ && !$gamePMZ.hasBadge(tData.badge)) ? tData.badge : null;
        var badgeName = badge;
        if (badge) {
            var badgeData = PMZ.Data.badges();
            if (badgeData && badgeData.badges) {
                for (var bi = 0; bi < badgeData.badges.length; bi++) {
                    if (badgeData.badges[bi].key === badge) {
                        badgeName = badgeData.badges[bi].name;
                        break;
                    }
                }
            }
            $gamePMZ.giveBadge(badge);
        }
        return { money: money, badge: badge, badgeName: badgeName };
    }
};

// ============================================================================
// PMZ.Effects - Registro de efectos de movimientos (extraido de PMZ_Core.js)
// ============================================================================
PMZ.Effects = {
    _registry: {},

    register: function(type, handler) {
        this._registry[type] = handler;
    },

    normalize: function(effect) {
        if (!effect) return { type: 'none' };
        if (typeof effect === 'string') return { type: effect };
        return effect;
    },

    getType: function(effect) {
        return this.normalize(effect).type;
    },

    getParams: function(effect) {
        var e = this.normalize(effect);
        var p = {};
        for (var k in e) { if (k !== 'type') p[k] = e[k]; }
        return p;
    },

    run: function(effect, attacker, defender, moveData, damage, battle) {
        var e = this.normalize(effect);
        var handler = this._registry[e.type];
        if (handler) return handler(attacker, defender, moveData, e, damage, battle);
        return '';
    },

    init: function() {
        var self = this;
        var r = Math.random;

        self.register('none', function(){return'';});

        self.register('status', function(a,d,md,e,dam,b){
            var msgs={poison:'fue envenenado!',toxic:'fue gravemente envenenado!',paralyze:'fue paralizado!',sleep:'se durmio!',freeze:'fue congelado!',confusion:'se confundio!',burn:'fue quemado!'};
            if(PMZ.Status.apply(d,e.status)) return d.name+' '+msgs[e.status]; return'';
        });

        self.register('status_chance', function(a,d,md,e,dam,b){
            var sg=a&&PMZ.Abilities.hasEffect(a,'serene_grace'), sd=d&&PMZ.Abilities.hasEffect(d,'block_secondary_effects');
            var fc=sd?0:((e.chance||0.3)*(sg?2:1));
            if(r()<fc&&PMZ.Status.apply(d,e.status)) return d.name+' fue '+(e.status==='burn'?'quemado':e.status)+'!';
            return'';
        });

        self.register('flinch_chance', function(a,d,md,e){
            var sg=a&&PMZ.Abilities.hasEffect(a,'serene_grace'), sd=d&&PMZ.Abilities.hasEffect(d,'block_secondary_effects');
            if(!sd&&r()<((e.chance||0.3)*(sg?2:1))) return d.name+' retrocedio!';
            return'';
        });

        self.register('random_status', function(a,d,md,e){
            var list=e.statuses||['poison','burn','paralyze'];
            var st=list[Math.floor(r()*list.length)];
            if(PMZ.Status.apply(d,st)) return d.name+' quedo '+(st==='burn'?'quemado':st)+'!';
            return'';
        });

        self.register('self_status', function(a,d,md,e,dam,b){
            if(e.status==='confusion'&&PMZ.Status.apply(a,'confusion')){
                if(b) b._confusedUser[a._battleId]={turns:Math.floor(r()*2)+2,moveKey:md.key};
                return a.name+' se confundio por el ataque!';
            }
            return'';
        });

        self.register('self_faint', function(a){a.currentHp=0;return a.name+' se autodestruyo!';});

        self.register('sleep_absorb', function(a,d,md,e,dam){
            if(dam>0&&d.status==='sleep'){a.currentHp=Math.min(a.maxHp,a.currentHp+Math.floor(dam*0.5));return a.name+' absorbe sueno!';}
            return'';
        });

        self.register('recoil', function(a,d,md,e,dam){
            if(dam>0&&!PMZ.Abilities.immuneRecoil(a)){var rd=Math.max(1,Math.floor(dam*((e.percent||25)/100)));a.currentHp=Math.max(1,a.currentHp-rd);return a.name+' recibe dano residual!';}
            return'';
        });

        self.register('crash', function(a,d,md,e,dam){
            if(dam===0&&!PMZ.Abilities.immuneRecoil(a)){var cd=Math.max(1,Math.floor(a.maxHp*((e.percent||50)/100)));a.currentHp=Math.max(1,a.currentHp-cd);return a.name+' se estrello!';}
            return'';
        });

        self.register('recoil_crash', function(a,d,md,e,dam){
            if(dam===0&&!PMZ.Abilities.immuneRecoil(a)){a.currentHp=Math.max(1,a.currentHp-Math.max(1,Math.floor(a.maxHp*0.5)));return a.name+' se estrello!';}
            return'';
        });

        self.register('drain', function(a,d,md,e,dam){
            if(dam>0){a.currentHp=Math.min(a.maxHp,a.currentHp+Math.floor(dam*((e.percent||50)/100)));return a.name+' absorbe energia!';}
            return'';
        });

        self.register('heal', function(a,d,md,e){
            a.currentHp=Math.min(a.maxHp,a.currentHp+Math.floor(a.maxHp*((e.percent||50)/100)));
            return a.name+' recupero PS!';
        });

        self.register('heal_weather', function(a,d,md,e){
            var w=PMZ.Weather.current?PMZ.Weather.current.type:null,pct=e.base||50;
            if(w==='rain'||w==='sandstorm'||w==='hail')pct=e.rain||25;else if(w==='sun')pct=e.sun||67;
            a.currentHp=Math.min(a.maxHp,a.currentHp+Math.floor(a.maxHp*(pct/100)));
            return a.name+' recupero PS!';
        });

        self.register('rest', function(a,d,md,e,dam,b){
            if(!a.status){a.currentHp=a.maxHp;PMZ.Status.apply(a,'sleep');if(b)b._sleepTurns[a._battleId]=3;return a.name+' se durmio y recupero PS!';}
            return'';
        });

        self.register('stat_stage', function(a,d,md,e){
            var t=e.target==='self'?a:d,msg='';
            if(e.stat){var m=PMZ.Battle.statStageMsg(t,e.stat,e.stages||1);if(m)msg=m;}
            if(e.stat2){var m2=PMZ.Battle.statStageMsg(t,e.stat2,e.stages2||1);if(m2)msg=msg?msg+' '+m2:m2;}
            return msg;
        });

        self.register('stat_stage_chance', function(a,d,md,e){
            var sg=a&&PMZ.Abilities.hasEffect(a,'serene_grace'), sd=d&&PMZ.Abilities.hasEffect(d,'block_secondary_effects');
            if(e.target!=='self'&&sd)return'';
            if(r()<((e.chance||0.3)*(sg?2:1))) return PMZ.Battle.statStageMsg(e.target==='self'?a:d,e.stat,e.stages||-1);
            return'';
        });

        self.register('stat_stage_self', function(a,d,md,e){
            if(e.selfStat)PMZ.Battle.boostStat(a,e.selfStat,e.selfStages||-1);
            if(e.selfStat2)PMZ.Battle.boostStat(a,e.selfStat2,e.selfStages2||-1);
            return a.name+' modifico sus stats!';
        });

        self.register('reset_stats', function(a,d){
            if(a._statStages)for(var s in a._statStages)a._statStages[s]=0;
            if(d._statStages)for(var s2 in d._statStages)d._statStages[s2]=0;
            return'Todos los stats volvieron a la normalidad!';
        });

        self.register('shell_smash', function(a){
            PMZ.Battle.boostStat(a,'defense',-1);PMZ.Battle.boostStat(a,'spDefense',-1);
            PMZ.Battle.boostStat(a,'attack',2);PMZ.Battle.boostStat(a,'spAttack',2);PMZ.Battle.boostStat(a,'speed',2);
            return a.name+' uso Rompecascara!';
        });

        self.register('dragon_dance', function(a){
            PMZ.Battle.boostStat(a,'attack',1);PMZ.Battle.boostStat(a,'speed',1);
            return a.name+' Danza Dragon!';
        });

        self.register('screen', function(a,d,md,e){
            var side=a===PMZ.Battle._playerPokemon?'player':'enemy',t=e.turns||5;
            if(e.screen==='reflect')PMZ.Battle._reflect[side]=t;
            else if(e.screen==='light_screen')PMZ.Battle._lightScreen[side]=t;
            else if(e.screen==='mist')PMZ.Battle._mist[side]=t;
            var msgs={reflect:'Reflect protege al equipo!',light_screen:'Pantalla de luz protege!',mist:'Niebla protege stats!',safeguard:'Safeguard protege!'};
            return msgs[e.screen]||'Pantalla colocada!';
        });

        self.register('weather', function(a,d,md,e,dam,b){
            PMZ.Weather.set(e.weather||'rain',e.turns||5);
            if(b)PMZ.Weather.applyToBattleScene(b);
            var msgs={rain:'!Empezo a llover!',sun:'!El sol comenzo a brillar!',sandstorm:'!Se levanto tormenta de arena!',hail:'!Empezo a granizar!'};
            return msgs[e.weather]||'Clima cambiado!';
        });

        self.register('substitute', function(a){
            var sh=Math.max(1,Math.floor(a.maxHp*0.25));a.currentHp-=sh;
            PMZ.Battle._substitute[a._battleId]=sh;
            return a.name+' creo un sustituto!';
        });

        self.register('leech_seed', function(a,d){
            if(!PMZ.Battle._leechSeed[d._battleId]){PMZ.Battle._leechSeed[d._battleId]=a._battleId;return d.name+' fue sembrado!';}
            return'';
        });

        self.register('trap', function(a,d,md,e,dam){
            if(dam>0&&!PMZ.Battle._bind[d._battleId]){PMZ.Battle._bind[d._battleId]={turns:Math.floor(r()*3)+2,attackerId:a._battleId};return d.name+' fue atrapado!';}
            return'';
        });

        self.register('protect', function(a){
            PMZ.Battle._protect[a._battleId]={turns:1,success:Math.random()<0.5};
            return a.name+' se protege!';
        });

        self.register('bide', function(a){
            if(!PMZ.Battle._bide[a._battleId]){PMZ.Battle._bide[a._battleId]={turns:3,damage:0};return a.name+' aguanta el ataque!';}
            return'';
        });

        self.register('focus_energy', function(a){
            PMZ.Battle._focusEnergy[a._battleId]=true;
            return a.name+' concentra su energia!';
        });

        self.register('rage', function(a){PMZ.Battle._rage[a._battleId]=true;return'';});

        self.register('disable', function(a,d){
            if(d.moves&&d.moves.length>0){
                var lk=PMZ.Battle._lastMoveUsed[d._battleId];
                for(var i=0;i<d.moves.length;i++){if(d.moves[i].key===lk){PMZ.Battle._disable[d._battleId]={moveIndex:i,turns:Math.floor(r()*4)+2};return d.moves[i].name+' de '+d.name+' fue desactivado!';}}
            }
            return'';
        });

        self.register('transform', function(a,d){
            if(d.moves){a.types=d.types.slice();a.moves=[];for(var i=0;i<Math.min(d.moves.length,4);i++){var sm=d.moves[i];a.moves.push({key:sm.key,name:sm.name,pp:sm.maxPp||5,maxPp:sm.maxPp||5,power:sm.power||0,type:sm.type||'normal',category:sm.category||'status',accuracy:sm.accuracy!==undefined?sm.accuracy:100,neverMiss:!!sm.neverMiss,effect:sm.effect||{type:'none'}});}return a.name+' se transformo en '+d.name+'!';}
            return'';
        });

        self.register('counter', function(a,d,md,e,dam,b){
            if(b&&b._lastDamageTaken){d.currentHp=Math.max(0,d.currentHp-Math.floor(b._lastDamageTaken*2));return d.name+' recibe Contraataque!';}
            return'';
        });

        self.register('mirrorcoat', function(a,d,md,e,dam,b){
            if(b&&b._lastDamageTaken){d.currentHp=Math.max(0,d.currentHp-Math.floor(b._lastDamageTaken*2));return d.name+' recibe Espejo!';}
            return'';
        });

        self.register('conversion', function(a){
            if(a.moves&&a.moves.length>0){a.types=[a.moves[0].type||'normal'];return a.name+' se volvio tipo '+a.types[0]+'!';}
            return'';
        });

        self.register('mimic', function(a,d,md,e,dam,b){
            if(d.moves&&d.moves.length>0){var lk=PMZ.Battle._lastMoveUsed[d._battleId];if(lk){var m=PMZ.Data.move(lk);if(m&&a.moves){var mm={key:lk,name:m.name,pp:m.pp,maxPp:m.pp,power:m.power||0,type:m.type,category:m.category||'status',accuracy:m.accuracy!==undefined?m.accuracy:100,neverMiss:!!m.neverMiss,effect:m.effect||{type:'none'}};if(a.moves.length<4)a.moves.push(mm);else a.moves[0]=mm;return a.name+' copio '+m.name+'!';}}}
            return'';
        });

        self.register('never_miss', function(a,d,md){PMZ.Battle._lastMoveUsed[a._battleId]=md.key;return'';});

        self.register('money', function(a){PMZ.Money.add(5*a.level);return'Entrego dinero extra!';});

        self.registerDamage('fixed_damage', function(a,d,e){
            if(e.amount==='level')return a.level;
            if(e.amount==='half_hp')return Math.max(1,Math.floor(d.currentHp/2));
            return Number(e.amount)||0;
        });
        self.registerDamage('psywave', function(a){
            return Math.floor(a.level*(0.5+r()*0.5));
        });
        self.registerDamage('ohko', function(a,d){
            if(a.level>=d.level&&r()<0.3+(a.level-d.level)*0.01)return d.currentHp;
            return -1;
        });

        self.registerHit('multi_hit', function(a,e){
            var mn=e.min||2,mx=e.max||2;
            var sl=PMZ.Abilities.hasEffect(a,'skill_link');
            var h=sl?mx:(mn===mx?mn:(r()<0.375?2:(r()<0.5?3:(r()<0.5?4:5))));
            return Math.min(mx,Math.max(mn,h));
        });
    },

    _damageRegistry: {},
    registerDamage: function(type, handler){this._damageRegistry[type]=handler;},
    computeDamage: function(effect,attacker,defender){
        var e=this.normalize(effect);
        var h=this._damageRegistry[e.type];
        if(h)return h(attacker,defender,e);
        return null;
    },

    _hitRegistry: {},
    registerHit: function(type, handler){this._hitRegistry[type]=handler;},
    getHitParams: function(effect,attacker){
        var e=this.normalize(effect);
        var h=this._hitRegistry[e.type];
        if(h)return h(attacker,e);
        return null;
    },

    isMarker: function(effect,type){return this.normalize(effect).type===type;}
};

PMZ.Effects.init();

// ============================================================================
// PMZ.Abilities - Sistema de habilidades de batalla (extraido de PMZ_Core.js)
// ============================================================================
PMZ.Abilities = {
    _priority: {
        entry: { 'drizzle': 1, 'drought': 1, 'sandstream': 1, 'snowwarning': 1,
                 'intimidate': 10, 'trace': 20, 'download': 25 },
        contact: { 'static': 1, 'flamebody': 1, 'poisonpoint': 1, 'roughskin': 5 },
        faint: { 'aftermath': 1 },
        turnEnd: { 'raindish': 1, 'dryskin': 2, 'shedskin': 3 }
    },

    _hooks: {},

    registerHook: function(hookName, handler) {
        if (!this._hooks[hookName]) this._hooks[hookName] = [];
        this._hooks[hookName].push(handler);
    },

    triggerHook: function(hookName, context) {
        var hooks = this._hooks[hookName] || [];
        var results = [];
        for (var i = 0; i < hooks.length; i++) {
            var r = hooks[i](context);
            if (r) results.push(r);
        }
        return results;
    },

    getPriority: function(effect, category) {
        var cat = this._priority[category] || {};
        return cat[effect] || 50;
    },

    getAllAbilityNames: function(pokemon) {
        var keys = this.getAll(pokemon);
        return keys.map(function(k) {
            var d = PMZ.Data.ability(k);
            return d ? d.name || k : k;
        }).filter(function(n) { return n; });
    },

    getAll: function(pokemon) {
        var base = PMZ.Data.pokemon(pokemon.species);
        var keys = [];
        if (base && base.abilities) { keys = base.abilities; }
        return keys;
    },

    hasEffect: function(pokemon, effect, param) {
        var keys = this.getAll(pokemon);
        for (var i = 0; i < keys.length; i++) {
            var data = PMZ.Data.ability(keys[i]);
            if (data && data.effect === effect) {
                if (param !== undefined && data.status !== param) continue;
                return true;
            }
        }
        return false;
    },

    hasHook: function(pokemon, hookName) {
        var keys = this.getAll(pokemon);
        for (var i = 0; i < keys.length; i++) {
            var data = PMZ.Data.ability(keys[i]);
            if (data && data.hook === hookName) return true;
        }
        return false;
    },

    getAbilityData: function(pokemon, effect) {
        var keys = this.getAll(pokemon);
        for (var i = 0; i < keys.length; i++) {
            var data = PMZ.Data.ability(keys[i]);
            if (data && data.effect === effect) return data;
        }
        return null;
    },

    getAbilitiesByHook: function(pokemon, hookName) {
        var keys = this.getAll(pokemon);
        var result = [];
        for (var i = 0; i < keys.length; i++) {
            var data = PMZ.Data.ability(keys[i]);
            if (data && data.hook === hookName) result.push(data);
        }
        return result;
    },

    weatherSpeedMult: function(pokemon) {
        if (!pokemon) return 1;
        if (!PMZ.Weather||!PMZ.Weather.is) return 1;
        var w=PMZ.Weather.is('sun'),r=PMZ.Weather.is('rain'),s=PMZ.Weather.is('sandstorm'),h=PMZ.Weather.is('hail');
        if(this.hasEffect(pokemon,'chlorophyll')&&w)return 2;
        if(this.hasEffect(pokemon,'swiftswim')&&r)return 2;
        if(this.hasEffect(pokemon,'sandrush')&&s)return 2;
        if(this.hasEffect(pokemon,'slushrush')&&h)return 2;
        return 1;
    },

    preventKO: function(pokemon, wasFullHp) {
        if(!pokemon||pokemon.currentHp>0)return false;
        if(wasFullHp&&this.hasEffect(pokemon,'sturdy')){pokemon.currentHp=1;return true;}
        if(wasFullHp&&PMZ.HoldItems&&PMZ.HoldItems.hasItem&&PMZ.HoldItems.hasItem(pokemon,'focussash')){
            pokemon.currentHp=1;if(PMZ.HoldItems.consumeItem)PMZ.HoldItems.consumeItem(pokemon);return true;
        }
        return false;
    },

    preventCrit: function(pokemon) {
        if(!pokemon)return false;
        var ctx={defender:pokemon,attacker:null};
        var r=this.triggerHook('onCritCheck',ctx);
        for(var i=0;i<r.length;i++){if(r[i]&&r[i].preventCrit)return true;}
        return false;
    },

    cloudNine: function(pokemon){return pokemon&&this.hasEffect(pokemon,'cloudnine');},

    immuneIndirect: function(pokemon){return pokemon&&this.hasEffect(pokemon,'magicguard');},

    immuneRecoil: function(pokemon){return pokemon&&(this.hasEffect(pokemon,'rockhead')||this.hasEffect(pokemon,'magicguard'));},

    _lastModifyMsg: null,

    modifyDefense: function(attacker, defender, moveData, damage) {
        if(!defender||!moveData)return damage;
        this._lastModifyMsg=null;
        var ctx={attacker:attacker,defender:defender,moveData:moveData,damage:damage};
        var r=this.triggerHook('onDamageCalc',ctx);
        for(var i=0;i<r.length;i++){
            var o=r[i];
            if(o&&o.immune){
                if(o.msg)this._lastModifyMsg=o.msg;
                return o.damage!==undefined?o.damage:0;
            }
        }
        return damage;
    },

    getModifyMsg: function(){var m=this._lastModifyMsg;this._lastModifyMsg=null;return m;},

    initHooks: function() {
        var self = this;
        var r = Math.random;

        self.registerHook('onDamageCalc', function(ctx) {
            var a = ctx.attacker, d = ctx.defender, md = ctx.moveData, dam = ctx.damage;
            if (!d || !md) return null;
            if (self.hasEffect(d, 'type_immunity', md.type)) return { damage: 0, immune: true };
            if (self.hasEffect(d, 'type_absorb', md.type)) {
                var heal = Math.floor(dam * 0.25);
                d.currentHp = Math.min(d.maxHp, d.currentHp + heal);
                return { damage: 0, immune: true, msg: d.name + ' absorbe el ataque!' };
            }
            if (self.hasEffect(d, 'levitate') && md.type === 'ground') return { damage: 0, immune: true };
            if (self.hasEffect(d, 'soundproof') && md.isSound) return { damage: 0, immune: true };
            if (self.hasEffect(a, 'scrappy') && (md.type === 'normal' || md.type === 'fighting') &&
                d.types && d.types.indexOf('ghost') >= 0) { /* bypass */ }
            if (self.hasEffect(a, 'adaptability')) return { stabMult: 2.0 };
            if (self.hasEffect(d, 'thick_fat') && (md.type === 'fire' || md.type === 'ice')) {
                return { damageMult: 0.5 };
            }
            if (dam > 0 && (self.hasEffect(d, 'filter') || self.hasEffect(d, 'solid_rock'))) {
                return { damageMult: 0.75, condition: 'super_effective' };
            }
            if (self.hasEffect(a, 'tinted_lens')) {
                return { damageMult: 2.0, condition: 'not_very_effective' };
            }
            if (self.hasEffect(a, 'technician') && md.power && md.power <= 60) {
                return { damageMult: 1.5 };
            }
            if (self.hasEffect(a, 'reckless') && md.recoil) {
                return { damageMult: 1.2 };
            }
            if (self.hasEffect(a, 'iron_fist') && md.isPunch) {
                return { damageMult: 1.2 };
            }
            if (a && a.currentHp < a.maxHp * 0.33) {
                var ab = self.getAbilityData(a, 'type_boost_low_hp');
                if (ab && ab.type === md.type) {
                    return { damageMult: ab.multiplier || 1.5 };
                }
            }
            if (self.hasEffect(a, 'mold_breaker')) return null;
            return null;
        });

        self.registerHook('onStatusCheck', function(ctx) {
            if (!ctx.defender || !ctx.status) return null;
            if (self.hasEffect(ctx.defender, 'status_immunity', ctx.status)) {
                return { blocked: true, msg: ctx.defender.name + ' es inmune!' };
            }
            return null;
        });

        self.registerHook('onCritCheck', function(ctx) {
            if (!ctx.defender) return null;
            if (self.hasEffect(ctx.defender, 'shell_armor') || self.hasEffect(ctx.defender, 'battle_armor')) {
                return { preventCrit: true };
            }
            if (ctx.attacker && self.hasEffect(ctx.attacker, 'sniper')) {
                return { critMult: 2.25 };
            }
            return null;
        });

        self.registerHook('onWeather', function(ctx) {
            if (!ctx.pokemon) return null;
            if (self.hasEffect(ctx.pokemon, 'overcoat')) return { immune: true };
            if (self.hasEffect(ctx.pokemon, 'solarpower') && ctx.weather === 'sun') {
                return { spAtkBoost: 1.5, hpLoss: Math.floor(ctx.pokemon.maxHp / 8) };
            }
            if (self.hasEffect(ctx.pokemon, 'raindish') && ctx.weather === 'rain') {
                return { healPct: 0.0625 };
            }
            if (self.hasEffect(ctx.pokemon, 'dryskin') && ctx.weather === 'rain') {
                return { healPct: 0.0625 };
            }
            if (self.hasEffect(ctx.pokemon, 'sandrush') && ctx.weather === 'sandstorm') {
                return { spDefBoost: 1.5 };
            }
            return null;
        });

        self.registerHook('onAccuracy', function(ctx) {
            if (!ctx.attacker || !ctx.defender) return null;
            if (self.hasEffect(ctx.attacker, 'noguard') || self.hasEffect(ctx.defender, 'noguard')) {
                return { alwaysHit: true };
            }
            if (self.hasEffect(ctx.attacker, 'compoundeyes')) {
                return { accuracyMult: 1.3 };
            }
            if (self.hasEffect(ctx.attacker, 'hustle') && ctx.moveData && ctx.moveData.category === 'physical') {
                return { accuracyMult: 0.8 };
            }
            if (PMZ.Weather && PMZ.Weather.is) {
                if (self.hasEffect(ctx.defender, 'sandveil') && PMZ.Weather.is('sandstorm')) return { evasionMult: 1.25 };
                if (self.hasEffect(ctx.defender, 'snowcloak') && PMZ.Weather.is('hail')) return { evasionMult: 1.25 };
            }
            return null;
        });

        self.registerHook('onEntry', function(ctx) {
            if (!ctx.attacker || !ctx.defender) return null;
            if (self.hasEffect(ctx.attacker, 'intimidate') && !PMZ.Pokemon.isFainted(ctx.defender)) {
                var ch = PMZ.Battle.boostStat(ctx.defender, 'attack', -1);
                if (ch < 0) return { msg: 'Intimidate de ' + ctx.attacker.name + ' baja el Ataque!' };
            }
            return null;
        });

        self.registerHook('onContact', function(ctx) {
            if (!ctx.defender || !ctx.attacker) return null;
            if (PMZ.Pokemon.isFainted(ctx.attacker)) return null;
            if (self.hasEffect(ctx.defender, 'contact_paralyze') && r() < 0.3) {
                if (PMZ.Status.apply(ctx.attacker, 'paralyze')) return { msg: ctx.attacker.name + ' se paralizo por Static!' };
            }
            if (self.hasEffect(ctx.defender, 'contact_burn') && r() < 0.3) {
                if (PMZ.Status.apply(ctx.attacker, 'burn')) return { msg: ctx.attacker.name + ' se quemo!' };
            }
            if (self.hasEffect(ctx.defender, 'contact_poison') && r() < 0.3) {
                if (PMZ.Status.apply(ctx.attacker, 'poison')) return { msg: ctx.attacker.name + ' fue envenenado!' };
            }
            if (self.hasEffect(ctx.defender, 'roughskin')) {
                var rd = Math.max(1, Math.floor(ctx.attacker.maxHp * 0.125));
                ctx.attacker.currentHp = Math.max(1, ctx.attacker.currentHp - rd);
                return { msg: ctx.attacker.name + ' recibe dano por Rough Skin!' };
            }
            return null;
        });

        self.registerHook('onTurnEnd', function(ctx) {
            if (!ctx.pokemon || PMZ.Pokemon.isFainted(ctx.pokemon)) return null;
            if (self.hasEffect(ctx.pokemon, 'shedskin') && ctx.pokemon.status && r() < 0.3) {
                ctx.pokemon.status = null;
                return { msg: ctx.pokemon.name + ' se curo por Mudar Piel!' };
            }
            if (self.hasEffect(ctx.pokemon, 'speedboost')) {
                PMZ.Battle.boostStat(ctx.pokemon, 'speed', 1);
                return { msg: ctx.pokemon.name + ' aumento su Velocidad!' };
            }
            if (PMZ.Weather && PMZ.Weather.is && PMZ.Weather.is('rain')) {
                if (self.hasEffect(ctx.pokemon, 'raindish') || self.hasEffect(ctx.pokemon, 'dryskin')) {
                    ctx.pokemon.currentHp = Math.min(ctx.pokemon.maxHp, ctx.pokemon.currentHp + Math.floor(ctx.pokemon.maxHp / 16));
                    return { msg: ctx.pokemon.name + ' recupero PS por la lluvia!' };
                }
            }
            return null;
        });

        self.registerHook('onSecondaryEffect', function(ctx) {
            if (!ctx.defender) return null;
            if (self.hasEffect(ctx.defender, 'shielddust')) return { blocked: true };
            if (ctx.attacker && self.hasEffect(ctx.attacker, 'serenegrace')) return { chanceMult: 2.0 };
            return null;
        });

        self.registerHook('onPreventFlinch', function(ctx) {
            if (!ctx.defender) return null;
            if (self.hasEffect(ctx.defender, 'innerfocus') || self.hasEffect(ctx.defender, 'steadfast')) {
                return { preventFlinch: true };
            }
            return null;
        });

        self.registerHook('onOverride', function(ctx) {
            if (!ctx.attacker) return null;
            if (self.hasEffect(ctx.attacker, 'moldbreaker')) return { ignoreDefAbilities: true };
            return null;
        });
    }
};

PMZ.Abilities.initHooks();

// ============================================================================
// PMZ.Battle - Calculos de combate (extraido de PMZ_Core.js)
// ============================================================================
PMZ.Battle = {

    // Battle type
    _battleType: 'wild', // 'wild' or 'trainer'
    _enemyTrainer: null,
    _trainerParty: [],
    _trainerActiveIndex: 0,
    _battleIdCounter: 0,

    // Battle tracking data for effects
    _leechSeed: {},     // targetBattleId: attackerBattleId
    _bind: {},          // targetBattleId: {turns, attackerId}
    _confusedUser: {},  // pokemonBattleId: {turns, moveKey}
    _recharge: {},      // pokemonBattleId: true
    _substitute: {},    // pokemonBattleId: hp
    _disable: {},       // pokemonBattleId: {moveIndex, turns}
    _mist: { player: 0, enemy: 0 },
    _lightScreen: { player: 0, enemy: 0 },
    _reflect: { player: 0, enemy: 0 },
    _bide: {},          // pokemonBattleId: {stored, turn}
    _protect: {},       // pokemonBattleId: true
    _focusEnergy: {},   // pokemonBattleId: true
    _rage: {},          // pokemonBattleId: true (attack boosts when hit)
    _lastMoveUsed: {},  // pokemonBattleId: moveKey

    // Battle result tracking (for plugin command switches)
    _result: null,       // {outcome, species, level, trainer, capturedSpecies, defeatedSpecies}
    _resultSwitches: { win: 0, lose: 0, flee: 0, catch: 0, defeatTarget: 0 },
    _defeatedThisBattle: [],   // species of enemies fainted in this battle
    _battleInitialSpecies: null,  // the species the battle was started against (for trainer / wild lead)

    setBattleSwitches: function(sw) {
        // Called by plugin commands to configure which switches to set on each outcome
        this._resultSwitches = {
            win: Number(sw.win) || 0,
            lose: Number(sw.lose) || 0,
            flee: Number(sw.flee) || 0,
            catch: Number(sw.catch) || 0,
            defeatTarget: Number(sw.defeatTarget) || 0
        };
        // Preserve defeat-target key for species matching
        if (sw._defeatTargetKey !== undefined) {
            this._resultSwitches._defeatTargetKey = sw._defeatTargetKey;
        }
        this._defeatedThisBattle = [];
        this._result = null;
    },

    addDefeatedSpecies: function(species) {
        if (!species) return;
        var key = String(species).toLowerCase();
        if (this._defeatedThisBattle.indexOf(key) === -1) {
            this._defeatedThisBattle.push(key);
        }
    },

    setResultOutcome: function(outcome, extras) {
        // Called from scene when outcome is known. extras may include capturedSpecies, species, level, trainer
        if (!this._result) this._result = {};
        this._result.outcome = outcome;
        if (extras) {
            for (var k in extras) {
                if (extras.hasOwnProperty(k)) this._result[k] = extras[k];
            }
        }
        if (!this._result.defeatedSpecies) {
            this._result.defeatedSpecies = this._defeatedThisBattle.slice();
        }
    },

    getResult: function() {
        return this._result;
    },

    getOutcome: function() {
        return this._result ? this._result.outcome : null;
    },

    clearResult: function() {
        this._result = null;
        this._defeatedThisBattle = [];
        this._battleInitialSpecies = null;
    },

    applyResultSwitches: function() {
        // Set the configured switches based on outcome. Called from trainerEndBattle.
        // First clears ALL configured switches (so a previous battle's state doesn't leak)
        // then sets only the ones that match the current outcome.
        if (!$gameSwitches) return;
        if (!this._resultSwitches) return;
        var sw = this._resultSwitches;
        var r = this._result;
        function setSwitch(id) {
            if (id > 0) $gameSwitches.setValue(id, true);
        }
        function clearSwitch(id) {
            if (id > 0) $gameSwitches.setValue(id, false);
        }
        // Clear all configured switches first
        clearSwitch(sw.win); clearSwitch(sw.lose); clearSwitch(sw.flee);
        clearSwitch(sw.catch); clearSwitch(sw.defeatTarget);
        if (!r) return;
        if (r.outcome === 'won' && sw.win) setSwitch(sw.win);
        if (r.outcome === 'lost' && sw.lose) setSwitch(sw.lose);
        if (r.outcome === 'fled' && sw.flee) setSwitch(sw.flee);
        if (r.outcome === 'caught' && sw.catch) setSwitch(sw.catch);
        if (sw.defeatTarget && r.defeatedSpecies && sw._defeatTargetKey) {
            for (var i = 0; i < r.defeatedSpecies.length; i++) {
                if (r.defeatedSpecies[i] === sw._defeatTargetKey) {
                    setSwitch(sw.defeatTarget);
                    break;
                }
            }
        }
    },

    initBattleTracking: function() {
        this._leechSeed = {};
        this._bind = {};
        this._confusedUser = {};
        this._recharge = {};
        this._substitute = {};
        this._disable = {};
        this._mist = { player: 0, enemy: 0 };
        this._lightScreen = { player: 0, enemy: 0 };
        this._reflect = { player: 0, enemy: 0 };
        this._bide = {};
        this._protect = {};
        this._focusEnergy = {};
        this._rage = {};
        this._lastMoveUsed = {};
        this.initParticipants();
    },

    // Participant tracking for EXP distribution
    // Any pokemon that entered the field at any point during the battle gets a share
    initParticipants: function() {
        this._participants = [];
        this._participantIds = [];
    },
    addParticipant: function(pokemon) {
        if (!pokemon) return;
        if (!this._participants) this.initParticipants();
        var id = pokemon._battleId;
        if (id !== undefined && this._participantIds.indexOf(id) >= 0) return;
        this._participants.push(pokemon);
        if (id !== undefined) this._participantIds.push(id);
    },
    getParticipants: function() {
        if (!this._participants) this.initParticipants();
        return this._participants;
    },

    hasSubstitute: function(p) { return this._substitute[p._battleId] > 0; },
    getSubstituteHp: function(p) { return this._substitute[p._battleId] || 0; },

    startWild: function(species, level) {
        this._battleType = 'wild';
        PMZ.Encounter.inBattle = true;
        this._enemyTrainer = null;
        this._trainerParty = [];
        this._trainerActiveIndex = 0;
        this.Mechanics.clearCounts();
        this._doubleBattle = false;
        this._playerPokemon2 = null;
        this._wildPokemon2 = null;
        this.initBattleTracking();
        var wild = PMZ.Pokemon.create(species, level);
        this._wildPokemon = wild;
        this._activePlayerIndex = PMZ.Party.firstAliveIndex();
        this._playerPokemon = PMZ.Party.get(this._activePlayerIndex);
        if (this._playerPokemon) this._playerPokemon._battleId = ++this._battleIdCounter;
        this.addParticipant(this._playerPokemon);
        if (wild) wild._battleId = ++this._battleIdCounter;
        this._battleInitialSpecies = String(species || '').toLowerCase();
    },

    startDoubleWild: function(species1, level1, species2, level2) {
        this.startWild(species1, level1);
        this._doubleBattle = true;
        var wild2 = PMZ.Pokemon.create(species2, level2);
        this._wildPokemon2 = wild2;
        if (wild2) wild2._battleId = ++this._battleIdCounter;
        // Second player pokemon (first alive after current)
        var party = PMZ.Party.all();
        var idx1 = party.indexOf(this._playerPokemon);
        for (var i = idx1 + 1; i < party.length; i++) {
            if (party[i] && !PMZ.Pokemon.isFainted(party[i]) && this._playerPokemon2 !== party[i]) {
                this._playerPokemon2 = party[i];
                this._playerPokemon2._battleId = ++this._battleIdCounter;
                break;
            }
        }
        if (!this._playerPokemon2 && party.length > 0) {
            this._playerPokemon2 = party[0];
            this._playerPokemon2._battleId = ++this._battleIdCounter;
        }
        this.addParticipant(this._playerPokemon2);
    },

    startDoubleTrainer: function(trainerKey) {
        var tData = this.startTrainer(trainerKey);
        if (!tData) return null;
        this._doubleBattle = true;
        // Second trainer pokemon
        if (this._trainerParty.length > 1) {
            this._wildPokemon2 = this._trainerParty[1];
            if (this._wildPokemon2) this._wildPokemon2._battleId = ++this._battleIdCounter;
        }
        // Second player pokemon
        var party = PMZ.Party.all();
        for (var i = 0; i < party.length; i++) {
            if (party[i] && !PMZ.Pokemon.isFainted(party[i]) && party[i] !== this._playerPokemon && party[i] !== this._playerPokemon2) {
                this._playerPokemon2 = party[i];
                this._playerPokemon2._battleId = ++this._battleIdCounter;
                break;
            }
        }
        this.addParticipant(this._playerPokemon2);
        return tData;
    },

    startTrainer: function(trainerKey) {
        var tData = PMZ.Data.trainer(trainerKey);
        if (!tData) return null;
        this._battleType = 'trainer';
        PMZ.Encounter.inBattle = true;
        this._enemyTrainer = tData;
        this._trainerParty = [];
        this._trainerActiveIndex = 0;
        this.Mechanics.clearCounts();
        this._doubleBattle = false;
        this._playerPokemon2 = null;
        this._wildPokemon2 = null;
        this.initBattleTracking();
        for (var i = 0; i < tData.pokemon.length; i++) {
            var pd = tData.pokemon[i];
            var pkmn = PMZ.Pokemon.create(pd.species, pd.level);
            if (pkmn) {
                // Override moves if specified
                if (pd.moves && pd.moves.length > 0) {
                    pkmn.moves = [];
                    var limit = PMZ.Data.configValue('battleMovesLimit') || 4;
                    for (var j = 0; j < Math.min(pd.moves.length, limit); j++) {
                        var md = PMZ.Data.move(pd.moves[j]);
                        if (md) {
                            pkmn.moves.push({
                                key: pd.moves[j].toLowerCase(),
                                name: md.name,
                                pp: md.pp || 5,
                                maxPp: md.pp || 5,
                                power: md.power || 0,
                                type: md.type || 'normal',
                                category: md.category || 'physical',
                                accuracy: md.accuracy !== undefined ? md.accuracy : 100,
                                neverMiss: !!md.neverMiss,
                                effect: md.effect || 'none'
                            });
                        }
                    }
                }
                pkmn._battleId = ++this._battleIdCounter;
                this._trainerParty.push(pkmn);
            }
        }
        this._wildPokemon = this._trainerParty[0];
        // Register all trainer pokemon as seen in Pokedex
        for (var k = 0; k < this._trainerParty.length; k++) {
            if (this._trainerParty[k] && this._trainerParty[k].species) {
                PMZ.Pokedex.registerSeen(this._trainerParty[k].species);
            }
        }
        this._activePlayerIndex = PMZ.Party.firstAliveIndex();
        this._playerPokemon = PMZ.Party.get(this._activePlayerIndex);
        if (this._playerPokemon) this._playerPokemon._battleId = ++this._battleIdCounter;
        this.addParticipant(this._playerPokemon);
        this._battleInitialSpecies = (this._trainerParty[0] && this._trainerParty[0].species) || null;
        return tData;
    },

    isTrainerBattle: function() {
        return this._battleType === 'trainer';
    },

    getTrainerNextPokemon: function() {
        for (var i = 0; i < this._trainerParty.length; i++) {
            if (this._trainerParty[i].currentHp > 0) {
                this._trainerActiveIndex = i;
                return this._trainerParty[i];
            }
        }
        return null;
    },

    trainerAllFainted: function() {
        for (var i = 0; i < this._trainerParty.length; i++) {
            if (this._trainerParty[i].currentHp > 0) return false;
        }
        return true;
    },

    getTrainerMoney: function() {
        if (!this._enemyTrainer) return 0;
        var mult = 1;
        // Add per-Pokemon level scaling
        return this._enemyTrainer.money || 0;
    },

    sendNextTrainerPokemon: function(excludePkmn) {
        console.log('[PMZ] sendNextTrainerPokemon trainerPartyLen=' + (this._trainerParty ? this._trainerParty.length : 0) + ' exclude=' + (excludePkmn ? excludePkmn.species : 'none'));
        if (!this._trainerParty) return null;
        for (var i = 0; i < this._trainerParty.length; i++) {
            if (excludePkmn && this._trainerParty[i] === excludePkmn) continue;
            console.log('[PMZ] sendNextTrainerPokemon i=' + i + ' species=' + this._trainerParty[i].species + ' hp=' + this._trainerParty[i].currentHp);
            if (this._trainerParty[i].currentHp > 0) {
                var pkmn = this._trainerParty[i];
                pkmn._battleId = ++this._battleIdCounter;
                PMZ.Battle.initStatStages(pkmn);
                return pkmn;
            }
        }
        return null;
    },

    trainerEndBattle: function() {
        // Apply any battle-result switches BEFORE clearing state
        this.applyResultSwitches();
        this._battleType = 'wild';
        this._enemyTrainer = null;
        this._trainerParty = [];
        this._wildPokemon = null;
        this._playerPokemon = null;
        this._activePlayerIndex = 0;
        this._trainerActiveIndex = 0;
        // Clear all active mechanics on party pokemon
        var party = $gamePMZ ? $gamePMZ.party() : [];
        for (var i = 0; i < party.length; i++) {
            PMZ.Battle.Mechanics.clearAll(party[i]);
        }
        PMZ.Battle.Mechanics.clearCounts();
        // Keep _result and _defeatedThisBattle for the event to query (via getResult/getOutcome).
        // They are cleared at the start of the next battle (setBattleSwitches) or via resetBattleResult.
    },

    // Stat stages for battle
    initStatStages: function(pokemon) {
        if (!pokemon) return;
        pokemon._statStages = { attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0, accuracy: 0, evasion: 0 };
        this.Mechanics.clearAll(pokemon);
        pokemon._guardSpec = 0;
    },

    statMultiplier: function(stage) {
        if (stage >= 0) return (2 + stage) / 2;
        return 2 / (2 - stage);
    },

    // Accuracy check: returns true if move hits
    // Considers move.accuracy, attacker accuracy stage, defender evasion stage,
    // defender Bright Powder (evasion mult), and No-Guard ability.
    // Moves with neverMiss:true (Swift, Aerial Ace, etc.) bypass ALL evasion.
    checkHit: function(attacker, defender, moveData) {
        if (!moveData) return true;
        // Never-miss flag (Swift, Aerial Ace, Shock Wave, Vital Throw, etc.)
        if (moveData.neverMiss === true) return true;
        // Legacy: accuracy === 0 also treated as never-miss
        if (moveData.accuracy === 0) return true;
        // No-Guard: both always hit
        if (PMZ.Abilities && PMZ.Abilities.hasEffect) {
            if (PMZ.Abilities.hasEffect(attacker, 'no_guard') ||
                PMZ.Abilities.hasEffect(defender, 'no_guard')) return true;
        }
        var baseAcc = moveData.accuracy;
        var accStage = this.getStatStage(attacker, 'accuracy') || 0;
        var evaStage = this.getStatStage(defender, 'evasion') || 0;
        var accMult = this.statMultiplier(accStage);
        var evaMult = this.statMultiplier(evaStage);
        var finalAcc = baseAcc * accMult / evaMult;
        // Bright Powder: multiplicative evasion on top
        var brightMult = (PMZ.HoldItems && PMZ.HoldItems.evasionMultiplier) ? PMZ.HoldItems.evasionMultiplier(defender) : 1;
        finalAcc = finalAcc / brightMult;
        return Math.random() * 100 < finalAcc;
    },

    getStatStage: function(pokemon, stat) {
        if (!pokemon._statStages) this.initStatStages(pokemon);
        return pokemon._statStages[stat] || 0;
    },

    boostStat: function(pokemon, stat, stages) {
        if (!pokemon._statStages) this.initStatStages(pokemon);
        var current = pokemon._statStages[stat] || 0;
        var newStage = Math.max(-6, Math.min(6, current + stages));
        pokemon._statStages[stat] = newStage;
        return newStage - current; // actual change
    },

    statStageMsg: function(pokemon, stat, stages) {
        var change = this.boostStat(pokemon, stat, stages);
        if (change === 0) return '';
        var statNames = { attack: 'Ataque', defense: 'Defensa', spAttack: 'At.Esp.', spDefense: 'Def.Esp.',
            speed: 'Velocidad', accuracy: 'Precision', evasion: 'Evasion', crit: 'Critico' };
        var sname = statNames[stat] || stat;
        var verb = change > 0 ? 'subio' : 'bajo';
        var intens = Math.abs(change) >= 2 ? ' mucho' : '';
        return pokemon.name + ' ' + sname + ' ' + verb + intens + '!';
    },

    // ============================================================================
    // PMZ.Battle.Mechanics - Sistema generico de mecanicas de combate (mega, primal, formas, etc.)
    // ============================================================================
    Mechanics: {
        _counts: {},

        list: function() {
            var md = PMZ.Data.mechanics();
            return md && md.mechanics ? md.mechanics : [];
        },

        get: function(key) {
            var list = this.list();
            for (var i = 0; i < list.length; i++) {
                if (list[i].key === key) return list[i];
            }
            return null;
        },

        canActivate: function(pokemon, mechanicKey) {
            if (!PMZ.Config.enableMechanics()) return false;
            var mech = this.get(mechanicKey);
            if (!mech) return false;
            if (!pokemon) return false;
            if (pokemon._megaEvolved) return false;
            if (pokemon._activeMechanics && pokemon._activeMechanics[mechanicKey]) return false;
            if ((this._counts[mechanicKey] || 0) >= (mech.maxPerBattle || 1)) return false;

            if (mech.trigger === 'holdItem') {
                if (!pokemon.heldItems || pokemon.heldItems.length === 0) return false;
                for (var i = 0; i < pokemon.heldItems.length; i++) {
                    var data = PMZ.Data.item(pokemon.heldItems[i]);
                    if (data && data.effect === mech.triggerItemEffect) return true;
                }
            }
            return false;
        },

        getActivationData: function(pokemon, mechanicKey) {
            var mech = this.get(mechanicKey);
            if (!mech) return null;
            if (mech.trigger === 'holdItem') {
                if (!pokemon.heldItems) return null;
                for (var i = 0; i < pokemon.heldItems.length; i++) {
                    var data = PMZ.Data.item(pokemon.heldItems[i]);
                    if (data && data.effect === mech.triggerItemEffect) return data;
                }
            }
            return null;
        },

        activate: function(pokemon, mechanicKey) {
            if (!PMZ.Config.enableMechanics()) return false;
            var mech = this.get(mechanicKey);
            var data = this.getActivationData(pokemon, mechanicKey);
            if (!mech || !data) return false;
            if ((this._counts[mechanicKey] || 0) >= (mech.maxPerBattle || 1)) return false;

            // Save original stats/types for later restoration
            if (!pokemon._mechanicBackup) pokemon._mechanicBackup = {};
            var backup = pokemon._mechanicBackup;

            if (!pokemon._activeMechanics) pokemon._activeMechanics = {};
            pokemon._activeMechanics[mechanicKey] = true;
            pokemon._megaEvolved = true;

            var suffixField = mech.suffixField || 'suffix';
            var suffix = data[suffixField] || ('-' + mechanicKey);
            pokemon._formSuffix = suffix;
            pokemon._megaForm = suffix;

            this._counts[mechanicKey] = (this._counts[mechanicKey] || 0) + 1;

            if (mech.overrideTypes && mech.typesField) {
                if (!backup.types) backup.types = pokemon.types ? pokemon.types.slice() : null;
                var types = data[mech.typesField];
                if (types) pokemon.types = types.slice();
            }

            var stats = mech.stats || ['attack', 'defense', 'spAttack', 'spDefense', 'speed'];
            var mult = 1 + (mech.statBoost || 0);
            stats.forEach(function(s) {
                if (pokemon[s] !== undefined && backup[s] === undefined) backup[s] = pokemon[s];
                if (pokemon[s]) pokemon[s] = Math.floor(pokemon[s] * mult);
            });
            if (stats.indexOf('hp') >= 0) {
                if (backup.maxHp === undefined) backup.maxHp = pokemon.maxHp;
                if (backup.hp === undefined) backup.hp = pokemon.hp;
                pokemon.maxHp = pokemon.hp;
            }

            return true;
        },

        clearAll: function(pokemon) {
            if (!pokemon) return;
            if (pokemon._mechanicBackup) {
                var backup = pokemon._mechanicBackup;
                if (backup.types !== undefined) pokemon.types = backup.types;
                ['attack', 'defense', 'spAttack', 'spDefense', 'speed', 'hp', 'maxHp'].forEach(function(s) {
                    if (backup[s] !== undefined) pokemon[s] = backup[s];
                });
                pokemon._mechanicBackup = null;
            }
            pokemon._activeMechanics = null;
            pokemon._megaEvolved = false;
            pokemon._formSuffix = null;
            pokemon._megaForm = null;
        },

        clearCounts: function() {
            this._counts = {};
        }
    },

    canMegaEvolve: function(pokemon) {
        return this.Mechanics.canActivate(pokemon, 'mega');
    },

    getMegaData: function(pokemon) {
        return this.Mechanics.getActivationData(pokemon, 'mega');
    },

    megaEvolve: function(pokemon) {
        return this.Mechanics.activate(pokemon, 'mega');
    },

    typeEffectiveness: function(attackType, defenderTypes) {
        var mult = 1;

        for (var i = 0; i < defenderTypes.length; i++) {
            var def = PMZ.Data.type(defenderTypes[i]);
            if (!def) continue;

            if (def.immunities && def.immunities.indexOf(attackType) >= 0) mult *= 0;
            else if (def.resistances && def.resistances.indexOf(attackType) >= 0) mult *= 0.5;
            else if (def.weaknesses && def.weaknesses.indexOf(attackType) >= 0) mult *= 2;
        }

        return mult;
    },

    calcDamage: function(attacker, defender, moveData) {
        if (!moveData || !moveData.power || moveData.power === 0) return 0;

        var isSpecial = moveData.category === 'special';
        var atkStage = PMZ.Battle.getStatStage(attacker, isSpecial ? 'spAttack' : 'attack');
        var defStage = PMZ.Battle.getStatStage(defender, isSpecial ? 'spDefense' : 'defense');
        var rawAtk = isSpecial ? attacker.spAttack : attacker.attack;
        var rawDef = isSpecial ? defender.spDefense : defender.defense;
        var atkStat = Math.floor(rawAtk * PMZ.Battle.statMultiplier(atkStage));
        var defStat = Math.floor(rawDef * PMZ.Battle.statMultiplier(defStage));

        var level = attacker.level || 50;

        var damage = Math.floor(
            Math.floor(
                Math.floor(2 * level / 5 + 2) * moveData.power * atkStat / defStat
            ) / 50 + 2
        );

        // Critical hit (focus_energy x2, Shell Armor previene, Sniper x2.25)
        var critChance = PMZ.Effects.isMarker(moveData.effect, 'critical_high') ? 0.125 : 0.0625;
        if (PMZ.Battle._focusEnergy && PMZ.Battle._focusEnergy[attacker._battleId]) critChance *= 2;
        var defenderHasShellArmor = defender && PMZ.Abilities && PMZ.Abilities.preventCrit && PMZ.Abilities.preventCrit(defender);
        var isCrit = !defenderHasShellArmor && Math.random() < critChance;
        if (isCrit) {
            var critCtx = { attacker: attacker, defender: defender };
            var critResults = PMZ.Abilities.triggerHook('onCritCheck', critCtx);
            var critMult = 1.5;
            for (var ci = 0; ci < critResults.length; ci++) {
                if (critResults[ci] && critResults[ci].critMult) critMult = critResults[ci].critMult;
            }
            damage = Math.floor(damage * critMult);
        }

        // Modificador de clima (fuego/agua reforzado o debilitado, Solar Beam en sol)
        if (PMZ.Weather && PMZ.Weather._weather !== 'none') {
            var wEffect = PMZ.Weather.getEffect();
            if (moveData.type === 'fire' && wEffect.typeResist && wEffect.typeResist.fire) {
                damage = Math.floor(damage * wEffect.typeResist.fire);
            }
            if (moveData.type === 'water' && wEffect.typeResist && wEffect.typeResist.water) {
                damage = Math.floor(damage * wEffect.typeResist.water);
            }
            if (moveData.key === 'solarbeam' && PMZ.Weather._weather === 'sun') {
                damage = Math.floor(damage * 1.5);
            }
        }

        // STAB: 1.5x, o 2x con Adaptability
        var hasStab = attacker.types && attacker.types.indexOf(moveData.type) >= 0;
        var stab = hasStab ? (PMZ.Abilities.hasEffect(attacker, 'adaptability') ? 2.0 : 1.5) : 1;

        // Type effectiveness
        var typeEff = this.typeEffectiveness(moveData.type, defender.types);

        // Hold items (Choice, tipo, Life Orb)
        damage = PMZ.HoldItems.modifyAttack(attacker, defender, moveData, damage);

        // Random factor
        var random = 0.85 + Math.random() * 0.15;

        damage = Math.floor(damage * stab * typeEff * random);

        if (typeEff === 0) return 0;

        // Ability: type_immunity / type_absorb / levitate / soundproof (defender side)
        var abilityZero = PMZ.Abilities.modifyDefense(attacker, defender, moveData, damage);
        if (abilityZero === 0) return 0;
        damage = abilityZero;

        // Ability: thick_fat (defender): 0.5x damage from fire/ice
        if (PMZ.Abilities.hasEffect(defender, 'thick_fat') &&
            (moveData.type === 'fire' || moveData.type === 'ice')) {
            damage = Math.floor(damage * 0.5);
        }

        // Ability: filter / solid_rock (defender): 0.75x super-effective damage
        if (typeEff > 1 &&
            (PMZ.Abilities.hasEffect(defender, 'filter') || PMZ.Abilities.hasEffect(defender, 'solid_rock'))) {
            damage = Math.floor(damage * 0.75);
        }

        // Ability: tinted_lens (attacker): 2x super-effective damage
        if (typeEff > 1 && PMZ.Abilities.hasEffect(attacker, 'tinted_lens')) {
            damage = Math.floor(damage * 2.0);
        }

        // Ability: technician (attacker): 1.5x for moves with power <= 60
        if (PMZ.Abilities.hasEffect(attacker, 'technician') && moveData.power <= 60) {
            damage = Math.floor(damage * 1.5);
        }

        // Ability: reckless (attacker): 1.2x for recoil moves
        if (PMZ.Abilities.hasEffect(attacker, 'reckless') && moveData.recoil) {
            damage = Math.floor(damage * 1.2);
        }

        // Ability: iron_fist (attacker): 1.2x for punch moves
        if (PMZ.Abilities.hasEffect(attacker, 'iron_fist') && moveData.isPunch) {
            damage = Math.floor(damage * 1.2);
        }

        // Ability: type_boost_low_hp (Overgrow, Blaze, Torrent, Swarm)
        if (attacker.currentHp < attacker.maxHp * 0.33) {
            var abilityBoost = PMZ.Abilities.getAbilityData(attacker, 'type_boost_low_hp');
            if (abilityBoost && abilityBoost.type === moveData.type) {
                damage = Math.floor(damage * abilityBoost.multiplier);
            }
        }

        return Math.max(1, damage);
    },

    calcCapture: function(pokemon, ballMultiplier) {
        var a = pokemon.catchRate || 45;
        var hpMax = pokemon.maxHp;
        var hpCur = pokemon.currentHp;
        var statusMul = 1;

        if (pokemon.status === 'sleep' || pokemon.status === 'freeze') statusMul = 2.5;
        else if (pokemon.status) statusMul = 1.5;

        var rate = Math.floor(((3 * hpMax - 2 * hpCur) * a * (ballMultiplier || 1)) / (3 * hpMax) * statusMul);

        if (rate >= 255) return { rate: rate, shakes: 4, captured: true };

        var shake = Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, rate))));
        var shakes = 0;
        for (var i = 0; i < 4; i++) {
            if (Math.floor(Math.random() * 65536) < shake) shakes++;
        }

        return { rate: rate, shakes: shakes, captured: shakes >= 4 };
    }
};

if (typeof PluginManager !== 'undefined') {
    PluginManager.registerCommand('PMZ_BattleCore', '_noop', function() {});
}

console.log('[PMZ] Plugin loaded: PMZ_BattleCore v1.0');