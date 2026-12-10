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
    // Prioridad de movimiento y movimientos de 2 turnos (charge/recharge)
    // ==========================================================================
    // Prioridad efectiva del movimiento. Lee el campo "priority" de moves.json
    // (acepta la clave o la entrada del movimiento). Por compatibilidad, un
    // efecto type:"priority" sin valor cuenta como +1.
    getMovePriority: function(moveOrKey) {
        var key = (typeof moveOrKey === 'string') ? moveOrKey : (moveOrKey && moveOrKey.key);
        var data = key ? PMZ.Data.move(key) : null;
        if (data && typeof data.priority === 'number') return data.priority;
        var eff = (data && data.effect) || (moveOrKey && moveOrKey.effect);
        if (eff && eff.type === 'priority') return 1;
        return 0;
    },

    // Movimiento de reserva cuando no queda PP en ningun movimiento. No gasta
    // PP (pp indefinido) y se resuelve con los datos reales de "struggle".
    struggleEntry: function() {
        var d = PMZ.Data.move('struggle') || {};
        return { key: 'struggle', name: d.name || 'Struggle', pp: undefined, maxPp: undefined };
    },

    isChargeMove: function(moveData) {
        return !!(moveData && moveData.effect && moveData.effect.type === 'charge');
    },

    isRechargeMove: function(moveData) {
        return !!(moveData && moveData.effect && moveData.effect.type === 'recharge');
    },

    getCharging: function(pkmn) {
        if (!pkmn || !PMZ.Battle._charging) return null;
        return PMZ.Battle._charging[pkmn._battleId] || null;
    },

    isCharging: function(pkmn, moveKey) {
        var c = this.getCharging(pkmn);
        return !!(c && (!moveKey || c.moveKey === moveKey));
    },

    startCharge: function(pkmn, moveKey) {
        if (!pkmn) return;
        if (!PMZ.Battle._charging) PMZ.Battle._charging = {};
        PMZ.Battle._charging[pkmn._battleId] = { moveKey: moveKey };
    },

    clearCharge: function(pkmn) {
        if (!pkmn || !PMZ.Battle._charging) return;
        delete PMZ.Battle._charging[pkmn._battleId];
    },

    needsRecharge: function(pkmn) {
        return !!(pkmn && PMZ.Battle._recharge && PMZ.Battle._recharge[pkmn._battleId]);
    },

    setRecharge: function(pkmn) {
        if (!pkmn) return;
        if (!PMZ.Battle._recharge) PMZ.Battle._recharge = {};
        PMZ.Battle._recharge[pkmn._battleId] = true;
    },

    clearRecharge: function(pkmn) {
        if (!pkmn || !PMZ.Battle._recharge) return;
        delete PMZ.Battle._recharge[pkmn._battleId];
    },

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

        if (pp && acts.playerAction && !acts.playerAction._mechanic && !acts.playerAction._skip) {
            queue.push({ attacker: pp, target: acts.playerTarget || wp, move: acts.playerAction, isPlayer: true, slot: 1 });
        }
        if (isDouble && pp2 && acts.playerAction2 && !acts.playerAction2._mechanic && !acts.playerAction2._skip) {
            queue.push({ attacker: pp2, target: acts.playerTarget2 || wp2 || wp, move: acts.playerAction2, isPlayer: true, slot: 2 });
        }
        // El enemigo puede quedarse sin movimientos con PP (chooseMove devuelve
        // null); en ese caso no se encola accion para no romper la ejecucion.
        if (wp && acts.enemyAction && acts.enemyAction.move) {
            queue.push({ attacker: wp, target: acts.enemyAction.target || pp, move: acts.enemyAction.move, isPlayer: false, slot: 1 });
        }
        if (isDouble && wp2 && acts.enemyAction2 && acts.enemyAction2.move) {
            queue.push({ attacker: wp2, target: acts.enemyAction2.target || pp2 || pp, move: acts.enemyAction2.move, isPlayer: false, slot: 2 });
        }

        // Quick Claw: 20% de probabilidad (o la de items.json) de atacar primero
        for (var qi = 0; qi < queue.length; qi++) {
            if (PMZ.HoldItems.hasItem(queue[qi].attacker, 'quickclaw')) {
                var ch = (PMZ.Data.item('quickclaw') || {}).chance || 0.2;
                if (Math.random() < ch) queue[qi].quickClaw = true;
            }
        }

        // Orden: Quick Claw > prioridad de movimiento > velocidad (desc).
        // Empate -> jugador primero.
        var core = this;
        queue.forEach(function(q) {
            var slowStartSpeed = PMZ.Abilities.hasEffect(q.attacker, 'slow_start') && q.attacker._slowStartTurns > 0 ? 0.5 : 1;
            var unburdenSpeed = PMZ.Abilities.hasEffect(q.attacker, 'unburden') && q.attacker._unburden ? 2 : 1;
            q._speed = Math.floor(q.attacker.speed * PMZ.Status.speedMod(q.attacker) *
                PMZ.HoldItems.speedMultiplier(q.attacker) * PMZ.Abilities.weatherSpeedMult(q.attacker) * slowStartSpeed * unburdenSpeed);
            q._priority = core.getMovePriority(q.move);
            q._stall = PMZ.Abilities.hasEffect(q.attacker, 'stall');
        });
        queue.sort(function(a, b) {
            if (a.quickClaw && !b.quickClaw) return -1;
            if (b.quickClaw && !a.quickClaw) return 1;
            if (a._priority !== b._priority) return b._priority - a._priority;
            if (a._stall && !b._stall) return 1;
            if (b._stall && !a._stall) return -1;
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

        var usables = function(pkmn) {
            if (!pkmn || !pkmn.moves) return [];
            return pkmn.moves.filter(function(m) { return m && (m.pp === undefined || m.pp > 0); });
        };

        // Sin PP en ningun movimiento -> Struggle (evita que el turno se quede
        // bloqueado sin que nadie pueda actuar).
        var moveFor = function(pkmn, target) {
            // Rollout obliga a repetir el movimiento hasta 5 golpes o fallo.
            if (pkmn && (pkmn._rolloutTurns || 0) > 0 && pkmn.moves) {
                for (var ri = 0; ri < pkmn.moves.length; ri++) {
                    if (pkmn.moves[ri] && pkmn.moves[ri].key === 'rollout') return pkmn.moves[ri];
                }
            }
            return PMZ.AI.chooseMove(pkmn, target, usables(pkmn)) || PMZ.BattleCore.struggleEntry();
        };

        if (wp) {
            var target = pp;
            if (PMZ.Pokemon.isFainted(pp) && pp2 && !PMZ.Pokemon.isFainted(pp2)) target = pp2;
            out.enemyAction = { move: moveFor(wp, target), target: target };
        }
        if (wp2) {
            var target2 = pp2 || pp;
            if (PMZ.Pokemon.isFainted(target2) && pp && !PMZ.Pokemon.isFainted(pp)) target2 = pp;
            out.enemyAction2 = { move: moveFor(wp2, target2), target: target2 };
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
        if (!moveData || !target || PMZ.Pokemon.isFainted(target)) {
            if (attacker && moveData && PMZ.Effects.getType(moveData.effect) === 'rollout') attacker._rolloutTurns = 0;
            return res;
        }
        if (PMZ.Battle) PMZ.Battle._lastCritical = false;

        var originalEffectType = PMZ.Effects.getType(moveData.effect);
        // Magic Coat devuelve movimientos de estado reflejables contra su autor.
        if (!opts.skipMagicCoat && target._magicCoat && moveData.category === 'status') {
            var reflectable = ['status','status_chance','random_status','stat_stage','stat_stage_chance',
                'stat_stage_self','leech_seed','disable','mean_look','attract','curse','yawn',
                'encore','spite','lock_on','spikes'];
            if (reflectable.indexOf(originalEffectType) >= 0 && attacker && !PMZ.Pokemon.isFainted(attacker)) {
                target._magicCoat = false;
                var reflectedOpts = Object.assign({}, opts, { skipMagicCoat: true });
                return PMZ.BattleCore.executeMove(target, attacker, moveData, reflectedOpts);
            }
        }
        var allPokemon = PMZ.BattleCore.allPokemonList ? PMZ.BattleCore.allPokemonList() : [];
        // Damp impide Self-Destruct, Explosion y demas movimientos que se
        // autodestruyen en el campo.
        if (originalEffectType === 'self_faint') {
            for (var dp = 0; dp < allPokemon.length; dp++) {
                if (allPokemon[dp] && !PMZ.Pokemon.isFainted(allPokemon[dp]) &&
                        PMZ.Abilities.hasEffect(allPokemon[dp], 'damp')) {
                    res.msg = allPokemon[dp].name + ' previene la explosion!';
                    return res;
                }
            }
        }
        // Fake Out solo funciona el primer turno del Pokemon en el campo.
        if (originalEffectType === 'fake_out' && (attacker._turnsOnField || 0) > 0) {
            res.msg = 'Pero fallo!';
            return res;
        }

        // Copia local: no mutamos los datos compartidos de moves.json.
        var effectiveMove = moveData;
        var wantsCopy = PMZ.Abilities.hasEffect(attacker, 'normalize') ||
            originalEffectType === 'weather_ball' || originalEffectType === 'facade' ||
            originalEffectType === 'knockoff' || originalEffectType === 'fake_out';
        if (wantsCopy) effectiveMove = Object.assign({}, moveData);

        if (PMZ.Abilities.hasEffect(attacker, 'normalize')) effectiveMove.type = 'normal';

        if (originalEffectType === 'weather_ball') {
            var w = PMZ.Weather ? PMZ.Weather._weather : 'none';
            var wType = w === 'sun' ? 'fire' : w === 'rain' ? 'water' :
                w === 'sandstorm' ? 'rock' : w === 'hail' ? 'ice' : 'normal';
            effectiveMove.type = wType;
            if (wType !== 'normal') effectiveMove.power = (effectiveMove.power || 50) * 2;
        }
        if (originalEffectType === 'facade' &&
                ['poison','toxic','burn','paralyze'].indexOf(attacker.status || '') >= 0) {
            effectiveMove.power = (effectiveMove.power || 0) * 2;
        }
        if (originalEffectType === 'knockoff') {
            var held = target.heldItems || [];
            if (held.length > 0 && !PMZ.Abilities.hasEffect(target, 'sticky_hold')) effectiveMove.power = (effectiveMove.power || 0) * 1.5;
        }
        moveData = effectiveMove;

        // Protect (solo el jugador lo evalua al atacar; el enemigo no)
        if (opts.checkProtect !== false) {
            var tId = target._battleId;
            if (b._protect && b._protect[tId] && b._protect[tId].success) {
                res.protected = true;
                res.msg = 'Protegio!';
                if (originalEffectType === 'rollout') attacker._rolloutTurns = 0;
                b._protect[tId].turns--;
                if (b._protect[tId].turns <= 0) delete b._protect[tId];
                return res;
            }
        }

        // Chequeo de precision (los movimientos de estado enemigos no fallan)
        var isStatus = moveData.category === 'status';
        if (!(opts.skipAccuracyIfStatus && isStatus) && !b.checkHit(attacker, target, moveData)) {
            res.miss = true;
            res.msg = attacker.name + ' fallo el ataque!';
            if (originalEffectType === 'rollout') attacker._rolloutTurns = 0;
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
            res.typeEff = moveData.key === 'struggle' ? 1 : b.typeEffectiveness(moveData.type, target.types, attacker);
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
            if (target.currentHp <= 0 && target._endure) {
                target.currentHp = 1;
                res.surviveKO = true;
                res.msg = target.name + ' aguanto el golpe!';
            }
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
        if (originalEffectType === 'rollout' && target.currentHp <= 0) attacker._rolloutTurns = 0;

        // Al debilitarse: habilidades onFaint (Aftermath). Solo si la caida es
        // definitiva (Sturdy / Focus Sash ya se resolvieron arriba).
        // Anger Point: recibir un critico sube el Ataque al maximo.
        if (PMZ.Battle._lastCritical && target.currentHp > 0 && PMZ.Abilities.hasEffect(target, 'anger_point')) {
            PMZ.Battle.ensureStatStages(target);
            target._statStages.attack = 6;
            res.msg = (res.msg ? res.msg + ' ' : '') + target.name + ' pierde el control!';
        }
        // Color Change cambia el tipo tras recibir un movimiento si sigue en pie.
        if (target.currentHp > 0 && PMZ.Abilities.hasEffect(target, 'color_change') && moveData.type) {
            if (!target.types || target.types.length !== 1 || target.types[0] !== moveData.type) {
                target.types = [moveData.type];
            }
        }
        if (target.currentHp <= 0) {
            // Destiny Bond: si el objetivo cae, su rival tambien cae.
            if (target._destinyBond && attacker && !PMZ.Pokemon.isFainted(attacker)) {
                attacker.currentHp = 0;
                res.msg = (res.msg ? res.msg + ' ' : '') + attacker.name + ' cae por Destiny Bond!';
            }
            var faintMsg = PMZ.Abilities.onFaint(target, attacker);
            if (faintMsg) res.msg = faintMsg;
        }

        // Stench puede hacer retroceder al rival tras un ataque.
        if (target.currentHp > 0 && PMZ.Abilities.hasEffect(attacker, 'stench') &&
                Math.random() < 0.1 && !PMZ.Abilities.preventFlinch(target)) {
            PMZ.Status.setFlinch(target); res.flinched = true;
        }

        // King's Rock / Razor Fang: flinch al golpear
        if (target.currentHp > 0 && PMZ.HoldItems.tryFlinchOnHit(attacker)) {
            if (!PMZ.Pokemon.isFainted(target) && !PMZ.Abilities.preventFlinch(target)) {
                PMZ.Status.setFlinch(target);
                res.flinched = true;
            }
        }

        // Recoil de Life Orb, Shell Bell y otros efectos tras atacar.
        PMZ.HoldItems.afterAttack(attacker, damage);

        // Fake Out / Truant etc.: contar acciones reales del Pokemon.
        attacker._turnsOnField = (attacker._turnsOnField || 0) + 1;
        // Registro de dano para counter/mirrorcoat (el enemigo lo resetea a 0)
        if (opts.trackLastDamage === false) {
            this._lastDamageTaken = 0;
        } else {
            this._lastDamageTaken = damage;
        }
        res.lastDamageTaken = this._lastDamageTaken;
        return res;
    },

    // Aplica un problema de estado y dispara Synchronize cuando corresponde.
    applyStatusWithSynchronize: function(attacker, defender, status) {
        if (!PMZ.Status.apply(defender, status, attacker)) return false;
        if (attacker && defender &&
                ['poison','toxic','burn','paralyze'].indexOf(status) >= 0 &&
                PMZ.Abilities.defAbilityActive(attacker, defender, 'synchronize')) {
            PMZ.Status.apply(attacker, status === 'toxic' ? 'poison' : status);
        }
        return true;
    },

    // Baton Pass completo: transfiere stats y volátiles propios, no solo etapas.
    transferBatonPassState: function(from, to) {
        if (!from || !to || from === to) return false;
        var battle = PMZ.Battle;
        var statKeys = ['attack','defense','spAttack','spDefense','speed','accuracy','evasion'];
        var emptyStages = {};
        statKeys.forEach(function(k) { emptyStages[k] = 0; });

        var passedStages = Object.assign({}, emptyStages, from._statStages || {});
        to._statStages = passedStages;
        from._statStages = Object.assign({}, emptyStages);

        var boolFields = [
            '_infatuated', '_trapped', '_cursed', '_magicCoat',
            '_destinyBond', '_endure', '_lockOn', '_defenseCurl',
            '_flashFire', '_flinchNextTurn'
        ];
        boolFields.forEach(function(field) {
            to[field] = !!from[field];
            from[field] = false;
        });

        var numericFields = ['_perishTurns', '_yawn', '_rolloutTurns'];
        numericFields.forEach(function(field) {
            to[field] = Number(from[field]) || 0;
            from[field] = 0;
        });

        // Encore / Disable tienen cuenta atrás + payload propio.
        ['_encore', '_disable'].forEach(function(field) {
            if (from[field]) to[field] = Object.assign({}, from[field]); else to[field] = null;
            from[field] = null;
        });

        var fromId = from._battleId, toId = to._battleId;
        if (battle && fromId !== undefined && toId !== undefined) {
            // Substitute, Focus Energy, Leech Seed, Bind, Bide y Protect por battleId.
            if (battle._substitute && battle._substitute[fromId]) {
                battle._substitute[toId] = battle._substitute[fromId];
                delete battle._substitute[fromId];
            }
            if (battle._focusEnergy && battle._focusEnergy[fromId]) {
                battle._focusEnergy[toId] = battle._focusEnergy[fromId];
                delete battle._focusEnergy[fromId];
            }
            if (battle._leechSeed && battle._leechSeed[fromId] !== undefined) {
                battle._leechSeed[toId] = battle._leechSeed[fromId];
                delete battle._leechSeed[fromId];
            }
            if (battle._bind && battle._bind[fromId]) {
                battle._bind[toId] = Object.assign({}, battle._bind[fromId]);
                delete battle._bind[fromId];
            }
            if (battle._bide && battle._bide[fromId]) {
                battle._bide[toId] = Object.assign({}, battle._bide[fromId]);
                delete battle._bide[fromId];
            }
            if (battle._protect && battle._protect[fromId]) {
                battle._protect[toId] = Object.assign({}, battle._protect[fromId]);
                delete battle._protect[fromId];
            }
        }

        // En PMZ Confusion comparte el campo `status`; transferirla no debe
        // pisar un estado principal que el receptor ya tuviera.
        if (from.status === 'confusion') {
            var confusionTurns = (PMZ.Status && PMZ.Status._confuseTurns[fromId]) || 1;
            if (!to.status) {
                to.status = 'confusion';
                if (PMZ.Status) PMZ.Status._confuseTurns[toId] = confusionTurns;
            }
            if (PMZ.Status) delete PMZ.Status._confuseTurns[fromId];
            from.status = null;
        }
        return true;
    },

    // ==========================================================================
    // Efectos de movimiento (estados, stats, sustituto, pantallas, bide)
    // ==========================================================================
    applyMoveEffects: function(attacker, defender, moveData, damage) {
        if (!moveData || !defender) return '';
        var b = PMZ.Battle;
        var id = function(pk) { return pk._battleId; };
        var msg = '';

        if (PMZ.Pokemon.isFainted(defender)) {
            // El drenaje recoge PS incluso si el ataque deja KO al objetivo;
            // los efectos que requieren que el objetivo siga vivo se omiten.
            if (PMZ.Effects.getType(moveData.effect) === 'drain') {
                return PMZ.Effects.run(moveData.effect, attacker, defender, moveData, damage, this) || '';
            }
            return '';
        }

        // Registrar ultimo movimiento usado (para disable/mimic/copycat/sketch)
        b._lastMoveUsed[id(attacker)] = moveData.key;
        b._lastMoveKey = moveData.key;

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
        var pl1F = !pl1 || PMZ.Pokemon.isFainted(pl1);
        var pl2F = !pl2 || PMZ.Pokemon.isFainted(pl2);

        if (this.allEnemiesFainted()) {
            return b.isTrainerBattle() ? 'trainerSendOut' : 'victory';
        }
        // En dobles basta con que uno de los dos activos siga en pie.
        var anyPlayerAlive = !pl1F || (b._doubleBattle && !pl2F);
        if (!anyPlayerAlive) return 'defeat';
        return 'playerCommand';
    },

    // Resolucion de derrota / reemplazo de Pokemon del jugador.
    // Devuelve { defeated } o { defeated:false, next, next2?, survivor? }.
    // En dobles nunca elige como reemplazo a un Pokemon que ya ocupa el otro
    // slot activo: antes podia poner el mismo Pokemon en los dos slots.
    resolveDefeat: function() {
        var b = PMZ.Battle;
        if (PMZ.Party.allFainted()) return { defeated: true };
        var party = PMZ.Party.all();
        var isDouble = !!b._doubleBattle;
        var p1 = b._playerPokemon, p2 = isDouble ? b._playerPokemon2 : null;
        var p1F = !p1 || PMZ.Pokemon.isFainted(p1);
        var p2F = isDouble && (!p2 || PMZ.Pokemon.isFainted(p2));

        // Reservas: vivos que no esten ya ocupando un slot activo sano.
        var used = {};
        if (!p1F && p1 && p1._battleId !== undefined) used[p1._battleId] = true;
        if (isDouble && !p2F && p2 && p2._battleId !== undefined) used[p2._battleId] = true;
        var picks = [];
        for (var i = 0; i < party.length; i++) {
            var cand = party[i];
            if (!cand || cand.currentHp <= 0) continue;
            if (cand === p1 || cand === p2) continue;
            if (cand._battleId !== undefined && used[cand._battleId]) continue;
            picks.push(cand);
            if (cand._battleId !== undefined) used[cand._battleId] = true;
        }

        var next = null, next2 = null;
        if (p1F) next = picks.shift() || null;
        if (isDouble && p2F) next2 = picks.shift() || null;

        var slot1Replaced = false;
        if (next) {
            b._playerPokemon = next;
            b._activePlayerIndex = party.indexOf(next);
            b.addParticipant(next);
            slot1Replaced = true;
        }
        if (next2) {
            b._playerPokemon2 = next2;
            b.addParticipant(next2);
        }

        // Si el slot 1 sigue sin Pokemon y el slot 2 esta sano, el
        // superviviente pasa al slot 1 y se libera el 2.
        if (isDouble && (!b._playerPokemon || PMZ.Pokemon.isFainted(b._playerPokemon)) &&
                b._playerPokemon2 && !PMZ.Pokemon.isFainted(b._playerPokemon2)) {
            b._playerPokemon = b._playerPokemon2;
            b._playerPokemon2 = null;
            b._activePlayerIndex = party.indexOf(b._playerPokemon);
            return { defeated: false, next: b._playerPokemon, survivor: true };
        }

        if (!b._playerPokemon || PMZ.Pokemon.isFainted(b._playerPokemon)) {
            return { defeated: true };
        }
        return { defeated: false, next: next || b._playerPokemon, next2: next2 || null, slot1Replaced: slot1Replaced };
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
        for (var wi = 0; wi < allPoke.length; wi++) {
            // Habilidades de clima (Overcoat, Ice Body, Dish, Dry Skin...):
            // antes este hook existia pero nunca se invoco.
            var wr = PMZ.Abilities.applyWeather(allPoke[wi], w);
            if (wr && wr.msg) msg += wr.msg + ' ';
        }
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
            var attacker = pokeById[attackerId];
            if (PMZ.Abilities.hasEffect(p, 'liquid_ooze')) {
                // Liquid Ooze convierte el drenado en dano al que intenta absorber.
                p.currentHp = Math.max(0, p.currentHp - dmg);
                if (attacker && !PMZ.Pokemon.isFainted(attacker)) attacker.currentHp = Math.max(0, attacker.currentHp - dmg);
                msg += p.name + ' causa dano con Liquid Ooze! ';
            } else {
                p.currentHp = Math.max(0, p.currentHp - dmg);
                if (attacker && !PMZ.Pokemon.isFainted(attacker)) {
                    attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + dmg);
                }
                msg += p.name + ' pierde PS por Semilla! ';
            }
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

        // La base de EXP por especie no esta en los datos, asi que se estima
        // con las stats totales del salvaje (BST/5, limitado a 40..200) y se
        // escala con su nivel: base x nivel / 7 (formula oficial).
        // Antes se usaba wild.exp, que es la EXP ACUMULADA del salvaje (crece
        // con el cubo del nivel) y en niveles altos pagaba miles de EXP: hasta
        // ~10 niveles de golpe en la primera batalla.
        var wildSpecies = PMZ.Data.pokemon(wild.species) || {};
        var bst = 0;
        if (wildSpecies.baseStats) {
            for (var bsk in wildSpecies.baseStats) {
                if (wildSpecies.baseStats.hasOwnProperty(bsk)) bst += wildSpecies.baseStats[bsk] || 0;
            }
        }
        var baseExp = bst > 0 ? Math.round(bst / 5) : 100;
        baseExp = Math.max(40, Math.min(200, baseExp));
        var baseExpTotal = Math.floor(baseExp * (wild.level || 1) / 7);
        var expResults = [];
        for (var ai = 0; ai < alive.length; ai++) {
            var pm = alive[ai];
            var share = (pm === killer) ? 1.0 : 0.5;
            var amount = Math.max(1, Math.floor(baseExpTotal * share));
            var result = PMZ.Pokemon.gainExp(pm, amount);
            if (pm === killer) PMZ.Pokemon.gainEVs(pm, wild.species);
            expResults.push({ pokemon: pm, amount: amount, result: result, isKiller: (pm === killer) });
        }
        out.expResults = expResults;
        out.pendingEvolutions = PMZ.Evolution.takePendingEvolutions();

        var msg = '';
        for (var mi = 0; mi < expResults.length; mi++) {
            var er = expResults[mi];
            if (mi > 0) msg += ' ';
            msg += er.pokemon.name + ' gano ' + er.amount + ' EXP!';
            if (er.result.leveled) msg += ' Subio a Lv' + er.pokemon.level + '!';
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

    // Pickup: al terminar el combate, Pokemon con la habilidad pueden recoger
    // un objeto si no llevan ninguno. No requiere que el objeto haya estado en
    // una mochila previa; se genera un objeto recuperado sencillo.
    applyPickup: function() {
        var list = this.allPokemonList();
        var candidates = ['potion','superpotion','antidote','paralyzeheal','awakening','iceheal','burnheal','pokeball','revive','ether'];
        var found = [];
        for (var i = 0; i < list.length; i++) {
            var p = list[i]; if (!p) continue;
            var canPickup = PMZ.Abilities.hasEffect(p, 'pickup');
            var canHoney = PMZ.Abilities.hasEffect(p, 'honeygather');
            if (!canPickup && !canHoney) continue;
            if (p.heldItems && p.heldItems.length > 0) continue;
            var valid = canHoney ? ['honey'] : candidates.filter(function(k) { return !!PMZ.Data.item(k); });
            if (canPickup && canHoney) valid = valid.concat(candidates.filter(function(k) { return !!PMZ.Data.item(k); }));
            valid = valid.filter(function(k) { return !!PMZ.Data.item(k); });
            if (valid.length === 0) continue;
            var key = valid[Math.floor(Math.random() * valid.length)];
            if (PMZ.Items && PMZ.Items.add) PMZ.Items.add(key);
            found.push({ pokemon: p, item: key });
        }
        return found;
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

        // Movimientos de 2 turnos: el comportamiento vive en la escena
        // (PMZ_Battle._executeNextAction); aqui solo se marcan como conocidos.
        self.register('charge', function(){return'';});
        self.register('recharge', function(){return'';});

        self.register('status', function(a,d,md,e,dam,b){
            var msgs={poison:'fue envenenado!',toxic:'fue gravemente envenenado!',paralyze:'fue paralizado!',sleep:'se durmio!',freeze:'fue congelado!',confusion:'se confundio!',burn:'fue quemado!'};
            if(PMZ.BattleCore.applyStatusWithSynchronize(a,d,e.status)) return d.name+' '+msgs[e.status]; return'';
        });

        self.register('status_chance', function(a,d,md,e,dam,b){
            var sg=a&&PMZ.Abilities.hasEffect(a,'serene_grace'), sd=d&&PMZ.Abilities.hasEffect(d,'block_secondary_effects');
            var fc=sd?0:((e.chance||0.3)*(sg?2:1));
            if(r()<fc&&PMZ.BattleCore.applyStatusWithSynchronize(a,d,e.status)) return d.name+' fue '+(e.status==='burn'?'quemado':e.status)+'!';
            return'';
        });

        self.register('flinch_chance', function(a,d,md,e){
            var sg=a&&PMZ.Abilities.hasEffect(a,'serene_grace'), sd=d&&PMZ.Abilities.hasEffect(d,'block_secondary_effects');
            if(PMZ.Abilities.preventFlinch(d))return'';
            if(!sd&&r()<((e.chance||0.3)*(sg?2:1))) {
                PMZ.Status.setFlinch(d);
                return d.name+' retrocedio!';
            }
            return'';
        });

        self.register('random_status', function(a,d,md,e){
            var list=e.statuses||['poison','burn','paralyze'];
            var st=list[Math.floor(r()*list.length)];
            if(PMZ.BattleCore.applyStatusWithSynchronize(a,d,st)) return d.name+' quedo '+(st==='burn'?'quemado':st)+'!';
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


        // Silver Wind / Razor Wind / Air Cutter: sube At. Esp. y Vel. +1.
        // En el JSON solo declara type:'silver_wind', asi que se aplican los dos
        // stats que sube el movimiento en la region.
        self.register('silver_wind', function(a) {
            PMZ.Battle.boostStat(a, 'spAttack', 1);
            PMZ.Battle.boostStat(a, 'speed', 1);
            return a.name + ' aumento su At. Esp. y Velocidad!';
        });

        // Foresight / Odor Sleuth: el objetivo pierde la evasion y no puede
        // ser cambiado. La evasion va a -6 (el minimo del motor).
        self.register('foresight', function(a, d) {
            if (!d) return '';
            PMZ.Battle.boostStat(d, 'evasion', -6);
            return d.name + ' ya no puede escapar!';
        });

        // --- Efectos que solo reaprovechan lo que el motor ya tiene ---
        // (sin estado nuevo, sin tocar el flujo de batalla)

        // Psych Up: copia las etapas de stats del objetivo.
        self.register('psych_up', function(a, d) {
            if (!a || !d) return '';
            var src = PMZ.Battle.ensureStatStages(d);
            var dst = PMZ.Battle.ensureStatStages(a);
            var copiados = [];
            for (var k in src) {
                if (k === 'crit') continue;
                if (src[k] && src[k] !== dst[k]) { dst[k] = src[k]; copiados.push(k); }
            }
            return copiados.length ? a.name + ' copio los stats de ' + d.name + '!' : '';
        });

        // Sweet Scent: baja la evasion de ambos.
        self.register('sweet_scent', function(a, d) {
            PMZ.Battle.boostStat(a, 'evasion', -2);
            if (d) PMZ.Battle.boostStat(d, 'evasion', -2);
            return 'Un aroma dulce baja la evasion!';
        });

        // Helping Hand: sube el Ataque del aliado. En combate simple no hay
        // aliado al que ayudar, asi que no hace nada (como en el juego).
        self.register('helping_hand', function(a, d) {
            var ally = a && a.ally ? a.ally : null;
            if (!ally) return '';
            PMZ.Battle.boostStat(ally, 'attack', 1);
            return ally.name + ' recibio ayuda!';
        });

        // Pain Split: ambos comparten la media de sus PS actuales (sin pasar
        // de su maximo). Antes cada uno quedaba a la mitad de SU maximo, que
        // no reparte el dano en absoluto.
        self.register('pain_split', function(a, d) {
            if (!a || !d) return '';
            var media = Math.max(1, Math.floor((a.currentHp + d.currentHp) / 2));
            a.currentHp = Math.min(a.maxHp, media);
            d.currentHp = Math.min(d.maxHp, media);
            return a.name + ' y ' + d.name + ' comparten el dolor!';
        });

        // Present: mitad de las veces cura, mitad hace dano fijo.
        self.register('present', function(a, d) {
            if (!d) return '';
            if (r() < 0.5) {
                var heal = Math.max(1, Math.floor(d.maxHp / 4));
                d.currentHp = Math.min(d.maxHp, d.currentHp + heal);
                return a.name + ' entrego un regalo!';
            }
            var dmg = Math.max(1, Math.floor(d.maxHp / 4));
            d.currentHp = Math.max(0, d.currentHp - dmg);
            return d.name + ' recibio un mal regalo!';
        });

        // Secret Power: efecto secundario aleatorio.
        self.register('secret_power', function(a, d) {
            if (!d) return '';
            var opciones = [
                function () { PMZ.Battle.boostStat(d, 'attack', -1); return ' bajo el Ataque!'; },
                function () { PMZ.Battle.boostStat(d, 'defense', -1); return ' bajo la Defensa!'; },
                function () { PMZ.Battle.boostStat(d, 'spAttack', -1); return ' bajo el At. Esp.!'; },
                function () { PMZ.Battle.boostStat(d, 'speed', -1); return ' bajo la Velocidad!'; },
                function () { PMZ.Status.apply(d, 'paralyze', a); return ' quedo paralizado!'; }
            ];
            return d.name + opciones[Math.floor(r() * opciones.length)]();
        });

        // Mirror Move: repite el ultimo movimiento del objetivo.
        self.register('mirror_move', function(a, d) {
            var lk = PMZ.Battle._lastMoveUsed[d && d._battleId];
            if (!lk) return '';
            var m = PMZ.Data.move(lk);
            if (!m) return '';
            PMZ.Battle._lastMoveUsed[a._battleId] = lk;
            return a.name + ' uso ' + m.name + '!';
        });

        // Heal Bell / Rainbow Dance: cura los estados del equipo.
        self.register('heal_bell', function(a) {
            var curados = 0;
            var lista = (PMZ.Party && PMZ.Party.all) ? PMZ.Party.all() : [];
            for (var i = 0; i < lista.length; i++) {
                if (lista[i].status) { PMZ.Status.cure(lista[i]); curados++; }
            }
            return curados ? 'El equipo recupero la salud!' : '';
        });

        // Power Split / Guard Split: promedian una stat con el rival.
        function _splitStat(a, d, stat, label) {
            if (!a || !d) return '';
            var sa = PMZ.Battle.ensureStatStages(a);
            var sd = PMZ.Battle.ensureStatStages(d);
            var medio = Math.floor((sa[stat] + sd[stat]) / 2);
            sa[stat] = medio;
            sd[stat] = medio;
            return a.name + ' y ' + d.name + ' compartieron ' + label + '!';
        }
        self.register('power_split', function(a, d) { return _splitStat(a, d, 'attack', 'el Ataque'); });
        self.register('guard_split', function(a, d) { return _splitStat(a, d, 'defense', 'la Defensa'); });

        // Mean Look NO se implementa aqui: bloquear el cambio de Pokemon exige
        // un estado "trapped" y una comprobacion en el flujo de cambio, que
        // todavia no existen. Es trabajo de plomeria, no un handler suelto.

        // Swagger: sube el Ataque y confunde.
        self.register('swagger', function(a, d) {
            if (!d) return '';
            PMZ.Battle.boostStat(d, 'attack', 2);
            PMZ.Status.apply(d, 'confusion', a);
            return d.name + ' esta confundido y su Ataque subio!';
        });

        self.register('reset_stats', function(a,d){
            if(a._statStages)for(var s in a._statStages)a._statStages[s]=0;
            if(d._statStages)for(var s2 in d._statStages)d._statStages[s2]=0;
            return'Todos los stats volvieron a la normalidad!';
        });

        // Rompecascara: -2 Def / -2 Def. Esp. a cambio de +2 Atq / At.Esp. / Vel.
        // Bajaba solo 1 antes (no era el valor del juego).
        self.register('shell_smash', function(a){
            PMZ.Battle.boostStat(a,'defense',-2);PMZ.Battle.boostStat(a,'spDefense',-2);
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
            var sh=Math.max(1,Math.floor(a.maxHp*0.25));
            if(a.currentHp<=sh) return a.name+' no tiene suficientes PS!';
            a.currentHp-=sh;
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

        // ------------------------------
        // Movimientos de combate completados
        // ------------------------------
        self.register('endure', function(a){
            a._endure = true;
            return a.name + ' se prepara para resistir!';
        });

        self.register('thief', function(a,d){
            if (!a || !d || a.pokemon === d) return '';
            a.heldItems = a.heldItems || []; d.heldItems = d.heldItems || [];
            if (a.heldItems.length > 0 || d.heldItems.length === 0) return '';
            if (PMZ.Abilities.hasEffect(d, 'sticky_hold')) return d.name + ' conserva su objeto!';
            var item = d.heldItems.shift();
            a.heldItems.push(item);
            var data = PMZ.Data.item(item);
            return a.name + ' robo ' + (data ? data.name : item) + '!';
        });

        self.register('knockoff', function(a,d){
            if (!d || !d.heldItems || d.heldItems.length === 0) return '';
            if (PMZ.Abilities.hasEffect(d, 'sticky_hold')) return d.name + ' conserva su objeto!';
            var item = d.heldItems.shift();
            var data = PMZ.Data.item(item);
            return a.name + ' quito ' + (data ? data.name : item) + '!';
        });

        self.register('spite', function(a,d){
            if (!d || !d.moves) return '';
            var lk = PMZ.Battle._lastMoveUsed[d._battleId];
            for (var i = 0; i < d.moves.length; i++) {
                if (d.moves[i].key === lk) {
                    d.moves[i].pp = Math.max(0, (d.moves[i].pp || 0) - 4);
                    return d.moves[i].name + ' pierde 4 PP!';
                }
            }
            return '';
        });

        self.register('curse', function(a,d){
            if (!a || !d) return '';
            if (a.types && a.types.indexOf('ghost') >= 0) {
                var cost = Math.max(1, Math.floor(a.maxHp / 2));
                a.currentHp = Math.max(0, a.currentHp - cost);
                d._cursed = true;
                return d.name + ' fue maldecido!';
            }
            PMZ.Battle.boostStat(a, 'attack', 1);
            PMZ.Battle.boostStat(a, 'defense', 1);
            PMZ.Battle.boostStat(a, 'speed', -1);
            return a.name + ' convierte la maldicion!';
        });

        self.register('attract', function(a,d){
            if (!a || !d || PMZ.Abilities.hasEffect(d, 'oblivious')) return '';
            var ga = a.gender, gd = d.gender;
            if (!ga || !gd || ga === 'genderless' || gd === 'genderless' || ga === gd) return '';
            if (PMZ.HoldItems && PMZ.HoldItems.hasItem(d, 'mentalherb')) {
                if (PMZ.HoldItems.consumeItem) PMZ.HoldItems.consumeItem(d, 'mentalherb', 'mental_herb');
                return d.name + ' se libero con Mental Herb!';
            }
            d._infatuated = true;
            return d.name + ' se enamoro!';
        });

        self.register('mean_look', function(a,d){
            if (!d) return '';
            d._trapped = true;
            return d.name + ' no puede escapar!';
        });

        self.register('yawn', function(a,d){
            if (!d || d.status) return '';
            d._yawn = 2;
            return d.name + ' se siente somnoliento!';
        });

        self.register('destiny_bond', function(a){
            a._destinyBond = true;
            return a.name + ' juro la ruina!';
        });

        self.register('perish_song', function(a){
            var list = PMZ.BattleCore.allPokemonList ? PMZ.BattleCore.allPokemonList() : [a];
            for (var i = 0; i < list.length; i++) {
                if (list[i] && !PMZ.Pokemon.isFainted(list[i])) list[i]._perishTurns = 3;
            }
            return 'Todos oiran el son de su fin!';
        });

        self.register('spikes', function(a){
            if (!PMZ.Battle._spikes) PMZ.Battle._spikes = { player: 0, enemy: 0 };
            var side = (a === PMZ.Battle._playerPokemon || a === PMZ.Battle._playerPokemon2) ? 'enemy' : 'player';
            PMZ.Battle._spikes[side] = Math.min(3, (PMZ.Battle._spikes[side] || 0) + 1);
            return 'Se esparcieron puas!';
        });

        self.register('lock_on', function(a){
            a._lockOn = true;
            return a.name + ' fija su punteria!';
        });

        self.register('sketch', function(a,d){
            if (!a || !a.moves) return '';
            var lk = PMZ.Battle._lastMoveUsed[d._battleId];
            if (!lk || lk === 'sketch') return '';
            var md = PMZ.Data.move(lk); if (!md) return '';
            var sketchIndex = -1;
            for (var i = 0; i < a.moves.length; i++) if (a.moves[i].key === 'sketch') sketchIndex = i;
            if (sketchIndex < 0) return '';
            a.moves[sketchIndex] = { key:lk,name:md.name,pp:md.pp||5,maxPp:md.pp||5,power:md.power||0,type:md.type||'normal',category:md.category||'status',accuracy:md.accuracy!==undefined?md.accuracy:100,neverMiss:!!md.neverMiss,effect:md.effect||{type:'none'} };
            return a.name + ' aprendio ' + md.name + '!';
        });

        self.register('facade', function(){return'';});
        self.register('fake_out', function(a,d){
            if ((a._turnsOnField || 0) === 0) PMZ.Status.setFlinch(d);
            return '';
        });
        self.register('weather_ball', function(){return'';});
        self.register('flee', function(){return'';});
        self.register('metronome', function(){return'';});
        self.register('copycat', function(){return'';});
        self.register('magic_coat', function(a){
            a._magicCoat = true;
            return a.name + ' se cubre con Reflejo Magico!';
        });
        self.register('encore', function(a,d){
            if (!d || !d.moves) return '';
            var lk = PMZ.Battle._lastMoveUsed[d._battleId];
            if (!lk || lk === 'encore') return '';
            var known = false;
            for (var i = 0; i < d.moves.length; i++) if (d.moves[i].key === lk) known = true;
            if (!known) return '';
            d._encore = { key: lk, turns: 3 };
            return d.name + ' recibe Encore!';
        });
        self.register('baton_pass', function(){return'';});
        self.register('sleep_talk', function(){return'';});
        self.register('rollout', function(a,d,md,e,dam){
            if (dam > 0) {
                a._rolloutTurns = Math.min(5, (a._rolloutTurns || 0) + 1);
                if (a._rolloutTurns >= 5) a._rolloutTurns = 0;
            } else {
                a._rolloutTurns = 0;
            }
            return '';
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
        // Flail / Reversal: el dano depende de los PS que le quedan al atacante
        // (120 como maximo, 1 como minimo). Se declara como dano del registro,
        // igual que fixed_damage.
        self.registerDamage('flail', function(a, d) {
            if (!a || !a.maxHp) return 1;
            var ratio = Math.max(0, Math.min(1, a.currentHp / a.maxHp));
            return Math.max(1, Math.floor(120 * ratio));
        });

        self.registerDamage('psywave', function(a){            return Math.floor(a.level*(0.5+r()*0.5));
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
    _effCache: Object.create(null),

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

    _activeKey: function(pokemon) {
        if (!pokemon) return null;
        // Habilidad individual; `ability_override` p. ej. Mega/Primal/Trace.
        // Los saves antiguos sin campo usan la primera habilidad valida.
        if (pokemon.ability_override) return pokemon.ability_override;
        if (pokemon.ability_key) return pokemon.ability_key;
        var base = PMZ.Data.pokemon(pokemon.species);
        var keys = base && base.abilities ? base.abilities : [];
        if (keys.length === 0) return null;
        if (pokemon.ability && keys.indexOf(pokemon.ability) >= 0) return pokemon.ability;
        // Habilidad persistida que ya no existe: volver a la primera valida.
        return keys[0] || null;
    },

    getAll: function(pokemon) {
        var key = this._activeKey(pokemon);
        return key ? [key] : [];
    },

    // El motor historico escribia efectos sin guiones ('rockhead') y el JSON
    // usa guiones ('rock_head'). Normaliza ambos lados. Los nombres de efecto
    // son pocos y repetidos: cachear evita regex repetidos en combate.
    _effKey: function(s) {
        var raw = String(s || '');
        if (!raw) return '';
        if (this._effCache[raw] !== undefined) return this._effCache[raw];
        var key = raw.toLowerCase().replace(/_/g, '');
        this._effCache[raw] = key;
        return key;
    },

    hasEffect: function(pokemon, effect, param) {
        var want = this._effKey(effect);
        var key = this._activeKey(pokemon); if (!key) return false;
        var data = PMZ.Data.ability(key);
        if (!data || this._effKey(data.effect) !== want) return false;
        if (param !== undefined && data.status !== param && data.type !== param) return false;
        return true;
    },

    hasHook: function(pokemon, hookName) {
        var key = this._activeKey(pokemon); if (!key) return false;
        var data = PMZ.Data.ability(key);
        return !!(data && data.hook === hookName);
    },

    getAbilityData: function(pokemon, effect) {
        var want = this._effKey(effect);
        var key = this._activeKey(pokemon); if (!key) return null;
        var data = PMZ.Data.ability(key);
        return data && this._effKey(data.effect) === want ? data : null;
    },

    getAbilitiesByHook: function(pokemon, hookName) {
        var key = this._activeKey(pokemon);
        var result = []; if (!key) return result;
        var data = PMZ.Data.ability(key);
        if (data && data.hook === hookName) result.push(data);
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
            pokemon.currentHp=1;if(PMZ.HoldItems.consumeItem)PMZ.HoldItems.consumeItem(pokemon,'focussash');return true;
        }
        return false;
    },

    // innerfocus, steadfast: el objetivo no puede temblar. Dispara el hook
    // onPreventFlinch (antes no tenia call site y la habilidad no hacia nada).
    preventFlinch: function(pokemon) {
        if (!pokemon || !this.triggerHook) return false;
        var r = this.triggerHook('onPreventFlinch', { defender: pokemon });
        for (var i = 0; i < r.length; i++) {
            if (r[i] && r[i].preventFlinch) return true;
        }
        return false;
    },

    // ¿Este Pokemon no puede recibir ese estado? El flujo de batalla (PMZ.Status)
    // solo pregunta aqui: las reglas viven en este modulo, no en la escena.
    // Cubre el hook onStatusCheck (immunity, limber...) y las reglas que
    // dependen del clima (Leaf Guard).
    statusBlocked: function(pokemon, status, attacker) {
        if (!pokemon) return false;
        if (this.triggerHook) {
            var res = this.triggerHook('onStatusCheck', { defender: pokemon, status: status, attacker: attacker || null });
            for (var i = 0; i < res.length; i++) {
                if (res[i] && res[i].blocked) return true;
            }
        }
        // Leaf Guard: inmune a los estados mientras hay clima activo.
        var w = (typeof PMZ.Weather !== 'undefined' && PMZ.Weather._weather) ? PMZ.Weather._weather : 'none';
        if (w !== 'none' && this.defAbilityActive(attacker, pokemon, 'leaf_guard')) return true;
        return false;
    },

    // Fin de turno por Pokemon. Dispara onTurnEnd (que antes no tenia call
    // site): Mudar Piel, Boost de Velocidad, Dish/Dry Skin con lluvia.
    // El handler aplica la cura y el boost; aqui se aplica la curacion que
    // devuelve como healPct y se devuelve el mensaje para mostrarlo.
    endTurn: function(pokemon) {
        if (!pokemon || PMZ.Pokemon.isFainted(pokemon) || !this.triggerHook) return null;
        var res = this.triggerHook('onTurnEnd', {
            pokemon: pokemon,
            weather: (typeof PMZ.Weather !== 'undefined' && PMZ.Weather._weather) || 'none'
        });
        var msgs = [];
        for (var i = 0; i < res.length; i++) {
            var o = res[i];
            if (!o) continue;
            if (o.healPct) {
                pokemon.currentHp = Math.min(pokemon.maxHp,
                    pokemon.currentHp + Math.floor(pokemon.maxHp * o.healPct));
            }
            if (o.msg) msgs.push(o.msg);
        }
        return msgs.length ? msgs.join(' ') : null;
    },

    // Efectos de clima por habilidad. Solo lo que NO implica curacion ni
    // dano (inmunidad, immunity flag): la curacion por clima (Dish, Dry Skin,
    // Ice Body) vive en endTurn, que corre una vez por turno. Antes se curaba
    // aqui Y en endTurn, con lo que el Pokemon se curaba dos veces.
    applyWeather: function(pokemon, weather) {
        if (!pokemon || PMZ.Pokemon.isFainted(pokemon) || !this.triggerHook) return null;
        var res = this.triggerHook('onWeather', { pokemon: pokemon, weather: weather });
        var msg = null, immune = false, statusImmune = false;
        for (var i = 0; i < res.length; i++) {
            var o = res[i];
            if (!o) continue;
            if (o.immune) immune = true;
            if (o.statusImmune) statusImmune = true;
            if (!msg && o.msg) msg = o.msg;
        }
        return { immune: immune, statusImmune: statusImmune, msg: msg };
    },

    preventCrit: function(pokemon) {        if(!pokemon)return false;
        var ctx={defender:pokemon,attacker:null};
        var r=this.triggerHook('onCritCheck',ctx);
        for(var i=0;i<r.length;i++){if(r[i]&&r[i].preventCrit)return true;}
        return false;
    },

    cloudNine: function(pokemon){return pokemon&&this.hasEffect(pokemon,'cloudnine');},

    ignoreDefAbilities: function(pokemon) {
        return !!pokemon && this.hasEffect(pokemon, 'moldbreaker');
    },

    // Habilidad defensiva activa. Mold Breaker anula las del rival, pero no
    // las del propio atacante (Compound Eyes, Hustle, etc.).
    defAbilityActive: function(attacker, defender, effect, param) {
        if (!defender) return false;
        if (attacker && this.ignoreDefAbilities(attacker)) return false;
        return !!this.hasEffect(defender, effect, param);
    },

    // Forecast (Castform): tipo + forma + sprite/icono segun el clima.
    syncForecast: function(pokemon) {
        if (!pokemon || !this.hasEffect(pokemon, 'forecast')) return;
        if (!pokemon._forecastOriginalTypes) pokemon._forecastOriginalTypes = (pokemon.types || ['normal']).slice();
        var w = (typeof PMZ.Weather !== 'undefined' && PMZ.Weather._weather) || 'none';
        var type = w === 'sun' ? 'fire' : w === 'rain' ? 'water' : w === 'hail' ? 'ice' : 'normal';
        var form = type === 'fire' ? 'sunny' : type === 'water' ? 'rainy' : type === 'ice' ? 'snowy' : 'normal';
        pokemon.types = [type];
        pokemon._form = form;
        pokemon._forecastForm = form;
        pokemon._formSuffix = type === 'fire' ? '-sunny' : type === 'water' ? '-rainy' : type === 'ice' ? '-snowy' : '';
    },
    syncForecastAll: function() {
        if (!PMZ.BattleCore || !PMZ.BattleCore.allPokemonList) return;
        var list = PMZ.BattleCore.allPokemonList();
        var hasForecast = false;
        for (var i = 0; i < list.length; i++) {
            if (!list[i] || !this.hasEffect(list[i], 'forecast')) continue;
            this.syncForecast(list[i]); hasForecast = true;
        }
        if (!hasForecast) return;

        // Refrescar sprites/iconos montados, no solo los tipos. Si no hay
        // Forecast en campo, no tocamos los sprites ni invalidamos bitmaps.
        if (typeof SceneManager !== 'undefined' && SceneManager._scene) {
            var scene = SceneManager._scene;
            var sprites = [scene._playerSprite, scene._playerSprite2, scene._wildSprite, scene._wildSprite2];
            for (var s = 0; s < sprites.length; s++) {
                var sprite = sprites[s]; if (!sprite) continue;
                if (typeof sprite.refresh === 'function') sprite.refresh();
                else if (typeof sprite.setPokemon === 'function' && sprite._pokemon) sprite.setPokemon(sprite._pokemon, sprite._back);
            }
            var hpWindows = [scene._playerHP, scene._playerHP2, scene._wildHP, scene._wildHP2];
            for (var h = 0; h < hpWindows.length; h++) {
                if (hpWindows[h] && typeof hpWindows[h].refresh === 'function') hpWindows[h].refresh();
            }
        }
    },

    // Multitype / Arceus-style plates. Sin plate, Normal; con plate, su tipo.
    // Peso efectivo (Light Metal/Heavy Metal). `weightKg` viene en kilogramos;
    // se conservan aliases `weight`, `weightKg` en instancia/especie.
    getWeight: function(pokemon) {
        if (!pokemon) return 1;
        var base = PMZ.Data.pokemon(pokemon.species) || {};
        var weight = pokemon.weightKg || pokemon.weight || base.weightKg || base.weight || 1;
        if (this.hasEffect(pokemon, 'light_metal')) weight *= 0.5;
        if (this.hasEffect(pokemon, 'heavy_metal')) weight *= 2;
        return Math.max(0.1, weight);
    },

    syncMultitype: function(pokemon) {
        if (!pokemon || !this.hasEffect(pokemon, 'multitype')) return;
        var plateTypes = {
            plainplate:'normal', fistplate:'fighting', skyplate:'flying', toxicplate:'poison', earthplate:'ground',
            stoneplate:'rock', insectplate:'bug', spookyplate:'ghost', ironplate:'steel',
            flameplate:'fire', splashplate:'water', meadowplate:'grass', zapplate:'electric',
            mindplate:'psychic', icicleplate:'ice', dracoplate:'dragon', dreadplate:'dark',
            pixieplate:'fairy'
        };
        var held = pokemon.heldItems || [];
        var type = 'normal'; var plate = null;
        for (var i = 0; i < held.length; i++) if (plateTypes[held[i]]) { type = plateTypes[held[i]]; plate = held[i]; break; }
        pokemon.types = [type];
        pokemon._form = type;
        pokemon._multitypePlate = plate;
    },

    immuneIndirect: function(pokemon){return pokemon&&this.hasEffect(pokemon,'magicguard');},

    immuneRecoil: function(pokemon){return pokemon&&(this.hasEffect(pokemon,'rockhead')||this.hasEffect(pokemon,'magicguard'));},

    _lastModifyMsg: null,

    // Al debilitarse: Aftermath y similares (onFaint no existia como handler).
    onFaint: function(pokemon, attacker) {
        if (!pokemon || !this.triggerHook) return null;
        var r = this.triggerHook('onFaint', { pokemon: pokemon, attacker: attacker });
        for (var i = 0; i < r.length; i++) {
            if (r[i] && r[i].msg) return r[i].msg;
        }
        return null;
    },

    // Punteria: aplica onAccuracy (Compound Eyes, Hustle, Sand Veil, Snow Cloak,
    // Keen Eye, Tangled Feet). Devuelve la precision final ajustada.
    modifyAccuracy: function(attacker, defender, moveData, accuracy) {
        if (!this.triggerHook) return accuracy;
        var r = this.triggerHook('onAccuracy', {
            attacker: attacker, defender: defender, moveData: moveData
        });
        var acc = accuracy, accMult = 1, evaMult = 1;
        for (var i = 0; i < r.length; i++) {
            var o = r[i];
            if (!o) continue;
            if (o.alwaysHit) return 1000; // nunca falla
            if (o.accuracyMult) accMult *= o.accuracyMult;
            if (o.evasionMult) evaMult *= o.evasionMult;
        }
        if (accMult !== 1 || evaMult !== 1) acc = acc * accMult / evaMult;
        // Sin techo: checkHit compara 'random*100 < acc', asi que un valor >100
        // es legitimo (Compound Eyes 1.3x sobre una precision de 100 = 130).
        return Math.max(0, acc);
    },

    modifyDefense: function(attacker, defender, moveData, damage, typeEff, stab) {
        if(!defender||!moveData)return damage;
        this._lastModifyMsg=null;
        var ctx={attacker:attacker,defender:defender,moveData:moveData,damage:damage,typeEff:typeEff,stab:stab};
        var r=this.triggerHook('onDamageCalc',ctx);
        // Antes solo se honraba 'immune': los damageMult/stabMult que devolvian
        // los handlers se descartaban, y por eso las reglas estaban duplicadas a
        // mano en calcDamage. Ahora se acumulan y se aplican aqui una vez.
        var mult=1;
        for(var i=0;i<r.length;i++){
            var o=r[i];
            if(!o) continue;
            if(o&&o.immune){
                if(o.msg)this._lastModifyMsg=o.msg;
                return o.damage!==undefined?o.damage:0;
            }
            if(o.damageMult) mult*=o.damageMult;
            if(o.stabMult) mult*=o.stabMult;
        }
        if(mult!==1) return Math.floor(damage*mult);
        return damage;
    },

    getModifyMsg: function(){var m=this._lastModifyMsg;this._lastModifyMsg=null;return m;},

    initHooks: function() {
        var self = this;
        var r = Math.random;
        var defAbility = function(defender, effect, param, attacker) {
            return self.defAbilityActive(attacker, defender, effect, param);
        };

        self.registerHook('onDamageCalc', function(ctx) {
            var a = ctx.attacker, d = ctx.defender, md = ctx.moveData, dam = ctx.damage;
            if (!d || !md) return null;
            var eff = ctx.typeEff === undefined ? 1 : ctx.typeEff;
            if (defAbility(d, 'type_immunity', md.type, a)) return { damage: 0, immune: true };
            if (md.type === 'fire' && defAbility(d, 'flash_fire', undefined, a)) {
                d._flashFire = true;
                return { damage: 0, immune: true, msg: d.name + ' absorbe Fuego!' };
            }
            if (md.type === 'electric' && defAbility(d, 'lightning_rod', undefined, a)) {
                PMZ.Battle.boostStat(d, 'spAttack', 1);
                return { damage: 0, immune: true, msg: d.name + ' atrae la electricidad!' };
            }
            if (md.type === 'water' && defAbility(d, 'stormdrain', undefined, a)) {
                PMZ.Battle.boostStat(d, 'spAttack', 1);
                return { damage: 0, immune: true, msg: d.name + ' atrae el agua!' };
            }
            if (md.type === 'electric' && defAbility(d, 'motordrive', undefined, a)) {
                PMZ.Battle.boostStat(d, 'speed', 1);
                return { damage: 0, immune: true, msg: d.name + ' acelera!' };
            }
            if (defAbility(d, 'type_absorb', md.type, a)) {
                var heal = Math.floor(dam * 0.25);
                d.currentHp = Math.min(d.maxHp, d.currentHp + heal);
                return { damage: 0, immune: true, msg: d.name + ' absorbe el ataque!' };
            }
            if (defAbility(d, 'type_immunity', 'ground', a) && md.type === 'ground') return { damage: 0, immune: true };
            if (defAbility(d, 'soundproof', undefined, a) && md.isSound) return { damage: 0, immune: true };

            // === Multiplicadores del atacante ===
            // OJO: antes cada 'return' cortaba la cadena, asi que un Pokemon
            // con dos de estas habilidades solo recibia la primera. Ahora se
            // acumula todo en 'mult' y modifyDefense lo aplica una vez.
            var mult = 1, msg = null;

            // Huge Power / Pure Power: duplican el Ataque.
            if (self.hasEffect(a, 'huge_power') || self.hasEffect(a, 'pure_power')) mult *= 2;
            // Guts: 1.5x Ataque con problema de estado.
            if (self.hasEffect(a, 'guts') && a && a.status) mult *= 1.5;
            // Rivalry: 1.25x contra el mismo genero, 0.75x contra el opuesto.
            if (self.hasEffect(a, 'rivalry') && a && d && a.gender !== 'genderless' && d.gender !== 'genderless') {
                if (a.gender === d.gender) mult *= 1.25;
                else if (a.gender && d.gender && a.gender !== d.gender) mult *= 0.75;
            }
            // Plus / Minus: 1.5x At. Esp. en doble batalla si el aliado tiene la otra.
            if (a && md && md.category === 'special') {
                var allyHasMinus = false, allyHasPlus = false;
                if (typeof a.ally !== 'undefined' && a.ally) {
                    allyHasMinus = self.hasEffect(a.ally, 'minus');
                    allyHasPlus = self.hasEffect(a.ally, 'plus');
                }
                if (self.hasEffect(a, 'plus') && allyHasMinus) mult *= 1.5;
                if (self.hasEffect(a, 'minus') && allyHasPlus) mult *= 1.5;
            }
            // Adaptability: el STAB pasa de 1.5x a 2x. NO es multiplicar el dano
            // entero, asi que se corrige por el STAB que ya se aplico: el
            // factor real es 2/stab (1.333 si venia de 1.5).
            if (self.hasEffect(a, 'adaptability') && ctx.stab && ctx.stab > 1) {
                mult *= 2 / ctx.stab;
            }
            // Technician: 1.5x en movimientos de potencia <= 60.
            if (self.hasEffect(a, 'technician') && md.power && md.power <= 60) mult *= 1.5;
            // Reckless: 1.2x con retroceso.
            if (self.hasEffect(a, 'reckless') && md.recoil) mult *= 1.2;
            // Iron Fist: 1.2x con golpes de puño.
            if (self.hasEffect(a, 'iron_fist') && md.isPunch) mult *= 1.2;
            // Overgrow/Blaze/Torrent/Swarm: 1.5x de su tipo con menos de 1/3 PS.
            if (a && a.currentHp < a.maxHp * 0.33) {
                var ab = self.getAbilityData(a, 'type_boost_low_hp');
                if (ab && ab.type === md.type) mult *= ab.multiplier || 1.5;
            }

            // === Multiplicadores del defensor ===
            // Thick Fat: 0.5x contra fuego y hielo. Heatproof reduce Fuego.
            if (defAbility(d, 'thick_fat', undefined, a) && (md.type === 'fire' || md.type === 'ice')) mult *= 0.5;
            if (defAbility(d, 'heatproof', undefined, a) && md.type === 'fire') mult *= 0.5;
            // Filter / Solid Rock: 0.75x SOLO si el golpe es supereficaz.
            if (eff > 1 && (defAbility(d, 'filter', undefined, a) || defAbility(d, 'solid_rock', undefined, a))) mult *= 0.75;
            // Tinted Lens: 2x SOLO si el golpe es poco eficaz.
            if (eff < 1 && self.hasEffect(a, 'tinted_lens')) mult *= 2;
            // Multiscale: 0.5x con los PS a tope.
            if (defAbility(d, 'multi_scale', undefined, a) && d.currentHp >= d.maxHp) mult *= 0.5;
            // Wonder Guard: solo le golpean los movimientos supereficaces.
            if (defAbility(d, 'wonder_guard', undefined, a) && eff <= 1) {
                return { damage: 1, immune: true, msg: d.name + ' no ha sido afectado!' };
            }

            if (mult !== 1) {
                return { damageMult: mult, message: msg };
            }
            return null;
        });

        self.registerHook('onStatusCheck', function(ctx) {
            if (!ctx.defender || !ctx.status) return null;
            if (defAbility(ctx.defender, 'status_immunity', ctx.status, ctx.attacker)) {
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
            var w = ctx.weather;
            // NOTA: aqui NO se cura nadie. La curacion por clima (Dish, Dry
            // Skin, Ice Body) va en onTurnEnd, una sola vez por turno. Antes
            // estaba en los dos sitios y el Pokemon se curaba el doble.
            if (self.hasEffect(ctx.pokemon, 'overcoat')) return { immune: true };
            // Leaf Guard: inmune a los estados mientras hay clima (NO al dano
            // de la tormenta: por eso no devuelve immune).
            if (w && w !== 'none' && self.hasEffect(ctx.pokemon, 'leaf_guard')) {
                return { statusImmune: true };
            }
            if (self.hasEffect(ctx.pokemon, 'solar_power') && w === 'sun') {
                return { spAtkBoost: 1.5, hpLoss: Math.floor(ctx.pokemon.maxHp / 8) };
            }
            if (self.hasEffect(ctx.pokemon, 'sand_rush') && w === 'sandstorm') {
                return { spDefBoost: 1.5 };
            }
            return null;
        });

        self.registerHook('onAccuracy', function(ctx) {
            if (!ctx.attacker || !ctx.defender) return null;
            // Los effects se consultan por su nombre SEMANTICO (el que declara
            // abilities.json), no por el nombre de la habilidad: el handler
            // pedia 'compoundeyes' y el dato dice 'boost_accuracy'.
            if (self.hasEffect(ctx.attacker, 'no_guard') || defAbility(ctx.defender, 'no_guard', undefined, ctx.attacker)) {
                return { alwaysHit: true };
            }
            if (defAbility(ctx.defender, 'prevent_accuracy_loss', undefined, ctx.attacker)) {
                return { accuracyMult: 0, alwaysHit: true }; // Keen Eye: no fallar
            }
            var accMult = 1, evaMult = 1;
            if (self.hasEffect(ctx.attacker, 'boost_accuracy')) accMult *= 1.3;   // Compound Eyes
            if (self.hasEffect(ctx.attacker, 'illuminate')) accMult *= 1.3;
            if (self.hasEffect(ctx.attacker, 'hustle') && ctx.moveData && ctx.moveData.category === 'physical') {
                accMult *= 0.8; // Hustle: menos certero en fisico
            }
            if (self.hasEffect(ctx.attacker, 'tangled_feet') && ctx.attacker.status) {
                accMult *= 0.5; // Tangled Feet
            }
            var w = (PMZ.Weather && PMZ.Weather._weather) || 'none';
            if (defAbility(ctx.defender, 'sand_veil', undefined, ctx.attacker) && w === 'sandstorm') evaMult *= 1.25;
            if (defAbility(ctx.defender, 'arena_veil', undefined, ctx.attacker) && w === 'sandstorm') evaMult *= 1.5;
            if (defAbility(ctx.defender, 'snow_cloak', undefined, ctx.attacker) && w === 'hail') evaMult *= 1.25;
            if (accMult !== 1 || evaMult !== 1) {
                return { accuracyMult: accMult, evasionMult: evaMult };
            }
            return null;
        });

        self.registerHook('onEntry', function(ctx) {
            if (!ctx.attacker || !ctx.defender) return null;
            var attacker = ctx.attacker, defender = ctx.defender;
            var messages = [];
            if (self.hasEffect(attacker, 'intimidate') && !PMZ.Pokemon.isFainted(defender)) {
                var ch = PMZ.Battle.boostStat(defender, 'attack', -1);
                if (ch < 0) messages.push('Intimidate de ' + attacker.name + ' baja el Ataque!');
            }
            // Clima al entrar. Los datos usan `rain`, `sun`, `sandstorm`,
            // `snowwarning`; se aceptan tambien los nombres de habilidad.
            var weatherToSet = '';
            if (self.hasEffect(attacker, 'rain') || self.hasEffect(attacker, 'drizzle')) weatherToSet = 'rain';
            else if (self.hasEffect(attacker, 'sun') || self.hasEffect(attacker, 'drought')) weatherToSet = 'sun';
            else if (self.hasEffect(attacker, 'sandstorm') || self.hasEffect(attacker, 'sandstream')) weatherToSet = 'sandstorm';
            else if (self.hasEffect(attacker, 'snowwarning')) weatherToSet = 'hail';
            if (weatherToSet && PMZ.Weather && PMZ.Weather.set) {
                PMZ.Weather.set(weatherToSet, 5);
                var weatherNames = { rain: 'Empezo a llover', sun: 'El sol comenzo a brillar', sandstorm: 'Se levanto tormenta de arena', hail: 'Empezo a granizar' };
                messages.push((weatherNames[weatherToSet] || 'El clima cambio') + '!');
            }
            // Forewarn: alerta del movimiento mas potente del rival.
            if (self.hasEffect(attacker, 'forewarn') && defender.moves && defender.moves.length > 0) {
                var strongest = null, strongestPower = -1;
                for (var fw = 0; fw < defender.moves.length; fw++) {
                    var fm = defender.moves[fw]; if (!fm) continue;
                    var fmd = PMZ.Data.move(fm.key) || fm;
                    var power = fmd.power || 0;
                    if (power > strongestPower) { strongest = fmd; strongestPower = power; }
                }
                if (strongest) messages.push(attacker.name + ' recibe aviso de ' + (strongest.name || strongest.key) + '!');
            }
            // Frisk: revela el objeto del rival.
            if (self.hasEffect(attacker, 'frisk') && defender.heldItems && defender.heldItems.length > 0) {
                var itemKey = defender.heldItems[0]; var itemData = PMZ.Data.item(itemKey);
                messages.push(attacker.name + ' detecta ' + (itemData ? itemData.name : itemKey) + '!');
            }
            // Anticipation: alerta de movimientos super efectivos u OHKO.
            if (self.hasEffect(attacker, 'anticipation') && defender.moves) {
                var dangerous = false;
                for (var ac = 0; ac < defender.moves.length; ac++) {
                    var am = defender.moves[ac]; if (!am) continue;
                    var amd = PMZ.Data.move(am.key) || am;
                    var effType = PMZ.Effects.getType(amd.effect);
                    if (effType === 'ohko') dangerous = true;
                    if (amd.type && PMZ.Battle.typeEffectiveness(amd.type, attacker.types || []) > 1) dangerous = true;
                }
                if (dangerous) messages.push(attacker.name + ' siente peligro!');
            }
            // Trace copia la habilidad activa del rival.
            if (self.hasEffect(attacker, 'trace') && PMZ.Data.pokemon(defender.species)) {
                var traced = (PMZ.Abilities.getAll(defender) || [])[0] || '';
                if (traced) { attacker.ability_override = traced; messages.push(attacker.name + ' copio ' + traced + '!'); }
            }
            // Download sube Ataque o At. Esp. segun la defensa mas baja.
            if (self.hasEffect(attacker, 'download') && !PMZ.Pokemon.isFainted(defender)) {
                var statToRaise = (defender.defense || 0) < (defender.spDefense || 0) ? 'attack' : 'spAttack';
                if (PMZ.Battle.boostStat(attacker, statToRaise, 1) > 0) messages.push(attacker.name + ' aumenta su ' + statToRaise + '!');
            }
            if (messages.length === 0) return null;
            return { msg: messages.join(' ') };
        });

                self.registerHook('onContact', function(ctx) {
            if (!ctx.defender || !ctx.attacker) return null;
            if (PMZ.Pokemon.isFainted(ctx.attacker)) return null;
            var messages = [];
            var statuses = [];
            var attacker = ctx.attacker, defender = ctx.defender;
            if (self.hasEffect(defender, 'contact_paralyze') && r() < 0.3) {
                if (PMZ.Status.apply(attacker, 'paralyze')) { messages.push(attacker.name + ' se paralizo por Static!'); statuses.push('paralyze'); }
            }
            if (self.hasEffect(defender, 'contact_burn') && r() < 0.3) {
                if (PMZ.Status.apply(attacker, 'burn')) messages.push(attacker.name + ' se quemo!');
            }
            if (self.hasEffect(defender, 'contact_poison') && r() < 0.3) {
                if (PMZ.Status.apply(attacker, 'poison')) messages.push(attacker.name + ' fue envenenado!');
            }
            if (self.hasEffect(defender, 'effect_spore') && r() < 0.3) {
                var spore = ['paralyze','poison','sleep'][Math.floor(r() * 3)];
                if (PMZ.Status.apply(attacker, spore)) messages.push(attacker.name + ' sufre Effect Spore!');
            }
            if (self.hasEffect(defender, 'cute_charm') && r() < 0.3) {
                var ga = attacker.gender, gd = defender.gender;
                if (ga && gd && ga !== 'genderless' && gd !== 'genderless' && ga !== gd) {
                    if (PMZ.HoldItems && PMZ.HoldItems.hasItem(attacker, 'mentalherb')) {
                        if (PMZ.HoldItems.consumeItem) PMZ.HoldItems.consumeItem(attacker, 'mentalherb', 'mental_herb');
                        messages.push(attacker.name + ' se libera con Mental Herb!');
                    } else {
                        attacker._infatuated = true;
                        messages.push(attacker.name + ' se enamoro!');
                    }
                }
            }
            if (self.hasEffect(defender, 'roughskin')) {
                var rd = Math.max(1, Math.floor(attacker.maxHp * 0.125));
                attacker.currentHp = Math.max(0, attacker.currentHp - rd);
                messages.push(attacker.name + ' recibe dano por Rough Skin!');
            }
            if (messages.length === 0) return null;
            return { msg: messages.join(' '), status: statuses[0] || '', statuses: statuses };
        });

                self.registerHook('onTurnEnd', function(ctx) {
            if (!ctx.pokemon || PMZ.Pokemon.isFainted(ctx.pokemon)) return null;
            var w = ctx.weather || (PMZ.Weather && PMZ.Weather._weather) || 'none';
            if (self.hasEffect(ctx.pokemon, 'cure_status_turn_end') && ctx.pokemon.status && r() < 0.3) {
                ctx.pokemon.status = null;
                return { msg: ctx.pokemon.name + ' se curo por Mudar Piel!' };
            }
            if (self.hasEffect(ctx.pokemon, 'speed_boost')) {
                PMZ.Battle.boostStat(ctx.pokemon, 'speed', 1);
                return { msg: ctx.pokemon.name + ' aumento su Velocidad!' };
            }
            // Curacion por clima (unica vez por turno). La healer la aplica
            // PMZ.Abilities.endTurn a partir de healPct.
            if (self.hasEffect(ctx.pokemon, 'dry_skin') && (w === 'rain' || w === 'sun')) {
                return { healPct: 0.0625, msg: ctx.pokemon.name + ' recupero PS con el clima!' };
            }
            if (self.hasEffect(ctx.pokemon, 'ice_body') && w === 'hail') {
                return { healPct: 0.0625, msg: ctx.pokemon.name + ' recupero PS con el granizo!' };
            }
            return null;
        });

        self.registerHook('onSecondaryEffect', function(ctx) {
            if (!ctx.defender) return null;
            if (self.hasEffect(ctx.defender, 'shielddust')) return { blocked: true };
            if (ctx.attacker && self.hasEffect(ctx.attacker, 'serene_grace')) return { chanceMult: 2.0 };
            return null;
        });

        self.registerHook('onPreventFlinch', function(ctx) {
            if (!ctx.defender) return null;
            if (self.hasEffect(ctx.defender, 'innerfocus') || self.hasEffect(ctx.defender, 'steadfast')) {
                return { preventFlinch: true };
            }
            return null;
        });

        self.registerHook('onFaint', function(ctx) {
            if (!ctx.pokemon) return null;
            // Aftermath: el que lo derribo recibe dano.
            if (self.hasEffect(ctx.pokemon, 'aftermath') && ctx.attacker &&
                !PMZ.Pokemon.isFainted(ctx.attacker)) {
                var d = Math.max(1, Math.floor(ctx.attacker.maxHp / 4));
                ctx.attacker.currentHp = Math.max(1, ctx.attacker.currentHp - d);
                return { msg: ctx.attacker.name + ' sufre por Aftermath!' };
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
    _recharge: {},      // pokemonBattleId: true (Hyper Beam, Giga Impact...)
    _charging: {},      // pokemonBattleId: {moveKey} (Solar Beam, Fly, Dig...)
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
        this._charging = {};
        this._substitute = {};
        this._disable = {};
        this._mist = { player: 0, enemy: 0 };
        this._spikes = { player: 0, enemy: 0 };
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
        // Sin segundo Pokemon sano no se duplica el primero: el slot 2
        // queda vacio y la batalla continua con un solo activo.
        if (this._playerPokemon2) this.addParticipant(this._playerPokemon2);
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
        if (!this._trainerParty) return null;
        var excludeList = excludePkmn ? (Array.isArray(excludePkmn) ? excludePkmn : [excludePkmn]) : [];
        for (var i = 0; i < this._trainerParty.length; i++) {
            if (excludeList.indexOf(this._trainerParty[i]) >= 0) continue;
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
        pokemon._turnsOnField = 0;
        pokemon._truantLoaf = false;
        pokemon._slowStartTurns = PMZ.Abilities.hasEffect(pokemon, 'slow_start') ? 5 : 0;
        pokemon._cursed = false;
        pokemon._destinyBond = false;
        pokemon._yawn = 0;
        pokemon._perishTurns = 0;
        pokemon._infatuated = false;
        pokemon._trapped = false;
        pokemon._magicCoat = false;
        pokemon._endure = false;
        pokemon._lockOn = false;
        pokemon._flashFire = false;
        pokemon._unburden = false;
        pokemon._fakeOutUsed = false;
        pokemon._flinchNextTurn = false;
    },

    // Variante perezosa: crea las etapas SOLO si no existen. initStatStages()
    // las reinicia siempre y ademas llama a Mechanics.clearAll(), asi que
    // usarla dentro de un handler borraria las etapas ya modificadas y
    // desharia una mega evolucion.
    ensureStatStages: function(pokemon) {
        if (!pokemon) return null;
        if (!pokemon._statStages) {
            pokemon._statStages = { attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0, accuracy: 0, evasion: 0 };
        }
        return pokemon._statStages;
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
                PMZ.Abilities.defAbilityActive(attacker, defender, 'no_guard')) return true;
        }
        var baseAcc = moveData.accuracy;
        var accStage = this.getStatStage(attacker, 'accuracy') || 0;
        var evaStage = this.getStatStage(defender, 'evasion') || 0;
        if (PMZ.Abilities.hasEffect(attacker, 'unaware')) evaStage = 0;
        if (PMZ.Abilities.defAbilityActive(attacker, defender, 'unaware')) accStage = 0;
        var accMult = this.statMultiplier(accStage);
        var evaMult = this.statMultiplier(evaStage);
        var finalAcc = baseAcc * accMult / evaMult;
        // Bright Powder: multiplicative evasion on top
        var brightMult = (PMZ.HoldItems && PMZ.HoldItems.evasionMultiplier) ? PMZ.HoldItems.evasionMultiplier(defender) : 1;
        finalAcc = finalAcc / brightMult;
        // Habilidades de puntería (Compound Eyes, Hustle, Sand Veil, Snow Cloak,
        // No Guard, Keen Eye...). El hook onAccuracy existia pero no se invocaba
        // nunca, asi que estas reglas no se aplicaban. No Guard ya se resolvia
        // mas arriba de forma explicita; aqui se cubren el resto.
        if (PMZ.Abilities && PMZ.Abilities.modifyAccuracy) {
            finalAcc = PMZ.Abilities.modifyAccuracy(attacker, defender, moveData, finalAcc);
        }
        return Math.random() * 100 < finalAcc;
    },

    getStatStage: function(pokemon, stat) {
        this.ensureStatStages(pokemon);
        return pokemon._statStages[stat] || 0;
    },

    boostStat: function(pokemon, stat, stages) {
        // ensureStatStages NO llama a Mechanics.clearAll: usar initStatStages
        // aqui deshacia una Mega/Primal activada al inicio del combate.
        if (!pokemon || !stages) return 0;
        this.ensureStatStages(pokemon);
        var current = pokemon._statStages[stat] || 0;

        // Simple duplica subidas y bajadas. La proteccion contra reducciones
        // se evalua antes de aplicar la etapa.
        if (PMZ.Abilities.hasEffect(pokemon, 'simple')) stages *= 2;

        if (stages < 0) {
            if (PMZ.Abilities.hasEffect(pokemon, 'prevent_stat_drop')) return 0;
            if (stat === 'attack' && PMZ.Abilities.hasEffect(pokemon, 'prevent_attack_drop')) return 0;
            if (stat === 'accuracy' && PMZ.Abilities.hasEffect(pokemon, 'illuminate')) return 0;
            if (pokemon._guardSpec > 0) return 0;
            var side = (pokemon === PMZ.Battle._playerPokemon || pokemon === PMZ.Battle._playerPokemon2) ? 'player' : 'enemy';
            if (PMZ.Battle._mist && PMZ.Battle._mist[side] > 0) return 0;
        }

        var newStage = Math.max(-6, Math.min(6, current + stages));
        pokemon._statStages[stat] = newStage;
        var change = newStage - current; // actual change

        if (change < 0) {
            // White Herb recupera inmediatamente las reducciones y se consume.
            if (PMZ.HoldItems && PMZ.HoldItems.hasItem(pokemon, 'whiteherb')) {
                pokemon._statStages[stat] = current;
                if (PMZ.HoldItems.consumeItem) PMZ.HoldItems.consumeItem(pokemon, 'whiteherb', 'white_herb');
                return 0;
            }
            // Competitive (+2 At. Esp. cuando baja una stat propia).
            if (PMZ.Abilities.hasEffect(pokemon, 'competitive')) this.boostStat(pokemon, 'spAttack', 2);
        }
        return change;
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
            if (pokemon.currentHp > pokemon.maxHp) pokemon.currentHp = pokemon.maxHp;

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
            // Al restaurar los stats maximos, los PS actuales no pueden quedar
            // por encima (p. ej. si se curo mientras la mecanica estaba activa).
            if (pokemon.maxHp > 0) pokemon.currentHp = Math.min(pokemon.currentHp, pokemon.maxHp);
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

    typeEffectiveness: function(attackType, defenderTypes, attacker) {
        var mult = 1;
        defenderTypes = defenderTypes || [];

        for (var i = 0; i < defenderTypes.length; i++) {
            var def = PMZ.Data.type(defenderTypes[i]);
            if (!def) continue;

            if (def.immunities && def.immunities.indexOf(attackType) >= 0) {
                // Scrappy permite a Normal/Fighting golpear Fantasma.
                var scrappyGhost = defenderTypes[i] === 'ghost' &&
                    (attackType === 'normal' || attackType === 'fighting') &&
                    attacker && PMZ.Abilities.hasEffect(attacker, 'scrappy');
                if (!scrappyGhost) mult *= 0;
            } else if (def.resistances && def.resistances.indexOf(attackType) >= 0) mult *= 0.5;
            else if (def.weaknesses && def.weaknesses.indexOf(attackType) >= 0) mult *= 2;
        }

        return mult;
    },

    calcDamage: function(attacker, defender, moveData) {
        if (!moveData || !moveData.power || moveData.power === 0) return 0;

        var moveKey = moveData.key || '';
        // Rollout duplica la potencia en cada golpe consecutivo (1x-16x).
        // Defense Curl añade otro factor x2. No mutamos moves.json.
        if (moveKey === 'rollout') {
            var rolloutPower = (moveData.power || 30) * Math.pow(2, Math.min(4, attacker._rolloutTurns || 0));
            if (attacker._defenseCurl) rolloutPower *= 2;
            moveData = Object.assign({}, moveData, { power: rolloutPower });
        } else if (moveKey === 'lowkick' || moveKey === 'grassknot') {
            var targetWeight = PMZ.Abilities.getWeight(defender);
            var weightPower = targetWeight < 10 ? 20 :
                targetWeight < 25 ? 40 :
                targetWeight < 50 ? 60 :
                targetWeight < 100 ? 80 :
                targetWeight < 200 ? 100 : 120;
            moveData = Object.assign({}, moveData, { power: weightPower });
        }

        var isSpecial = moveData.category === 'special';
        var atkStage = PMZ.Battle.getStatStage(attacker, isSpecial ? 'spAttack' : 'attack');
        var defStage = PMZ.Battle.getStatStage(defender, isSpecial ? 'spDefense' : 'defense');
        // Unaware ignora las etapas de stats del rival en ambos lados.
        if (PMZ.Abilities.hasEffect(defender, 'unaware')) atkStage = 0;
        if (PMZ.Abilities.hasEffect(attacker, 'unaware')) defStage = 0;
        var rawAtk = isSpecial ? attacker.spAttack : attacker.attack;
        var rawDef = isSpecial ? defender.spDefense : defender.defense;
        if (PMZ.Weather && PMZ.Weather._weather === 'sun' && PMZ.Abilities.hasEffect(attacker, 'flowergift')) rawAtk *= 1.5;
        if (!isSpecial && PMZ.Abilities.hasEffect(attacker, 'slow_start') && attacker._slowStartTurns > 0) rawAtk *= 0.5;
        var atkStat = Math.floor(rawAtk * PMZ.Battle.statMultiplier(atkStage));
        var defStat = Math.floor(rawDef * PMZ.Battle.statMultiplier(defStage));
        if (!isSpecial && defender.status && PMZ.Abilities.hasEffect(defender, 'marvel_scale')) defStat = Math.floor(defStat * 1.5);

        var level = attacker.level || 50;

        var damage = Math.floor(
            Math.floor(
                Math.floor(2 * level / 5 + 2) * moveData.power * atkStat / defStat
            ) / 50 + 2
        );

        // Critical hit (focus_energy x2, Shell Armor previene, Sniper x2.25)
        var critChance = PMZ.Effects.isMarker(moveData.effect, 'critical_high') ? 0.125 : 0.0625;
        if (PMZ.Battle._focusEnergy && PMZ.Battle._focusEnergy[attacker._battleId]) critChance *= 2;
        if (PMZ.Abilities.hasEffect(attacker, 'super_luck')) critChance *= 2;
        if (PMZ.HoldItems && PMZ.HoldItems.hasItem(attacker, 'razorclaw')) critChance *= 2;
        var defenderHasShellArmor = defender && PMZ.Abilities && PMZ.Abilities.preventCrit &&
            !(PMZ.Abilities.ignoreDefAbilities && PMZ.Abilities.ignoreDefAbilities(attacker)) && PMZ.Abilities.preventCrit(defender);
        var isCrit = !defenderHasShellArmor && Math.random() < critChance;
        if (PMZ.Battle) PMZ.Battle._lastCritical = isCrit;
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

        if (moveData.type === 'fire' && attacker._flashFire) damage = Math.floor(damage * 1.5);

        // STAB: 1.5x, o 2x con Adaptability
        var hasStab = attacker.types && attacker.types.indexOf(moveData.type) >= 0;
        var stab = hasStab ? (PMZ.Abilities.hasEffect(attacker, 'adaptability') ? 2.0 : 1.5) : 1;

        // Type effectiveness. Struggle es el ataque de respaldo obligatorio:
        // no puede quedar atascado por inmunidad de tipo si no queda PP.
        var typeEff = moveData.key === 'struggle' ? 1 :
            this.typeEffectiveness(moveData.type, defender.types, attacker);

        // Hold items (Choice, tipo, Life Orb)
        damage = PMZ.HoldItems.modifyAttack(attacker, defender, moveData, damage);

        // Random factor
        var random = 0.85 + Math.random() * 0.15;

        damage = Math.floor(damage * stab * typeEff * random);

        if (typeEff === 0) return 0;

        // Ability: TODAS las reglas de habilidad que multiplican el dano
        // (type_immunity, type_absorb, levitate, soundproof, thick_fat, filter,
        // solid_rock, tinted_lens, technician, reckless, iron_fist, huge_power,
        // pure_power, guts, rivalry, multiscale, wonder_guard, overgrow...) las
        // aplica el handler onDamageCalc a traves de modifyDefense. Este bloque
        // las duplicaba a mano: se ha eliminado para que solo haya una fuente.
        var abilityZero = PMZ.Abilities.modifyDefense(attacker, defender, moveData, damage, typeEff, stab);
        if (abilityZero === 0) return 0;
        damage = abilityZero;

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
