// Game engine for STEAL THEIR MOVE: run state, branching map generation,
// turn-based combat with stealable enemy intents, rewards, shop, rest
// and events. Rendering lives in ui.js; the engine calls ui hooks.
import { CARDS, MOVES, ENEMIES, NORMAL_ENEMIES, ELITE_ENEMIES, RELICS, EVENTS,
  STARTER_DECK, REWARD_POOL } from './data.js';
import { makeRng, randInt, pick, shuffle, sample } from './rng.js';

export const ui = { render() {}, toast() {}, floatNum() {}, shake() {} };

let uidCounter = 1;
const uid = () => uidCounter++;

export const G = {
  screen: 'title', seed: 1, rng: makeRng(1), run: null, map: null,
  battle: null, reward: null, shop: null, event: null, message: '',
  lastStolenUid: null, bossKillMove: null, finalBlow: null,
};

export function cardDef(inst) {
  const base = CARDS[inst.id];
  return inst.up ? { ...base, ...base.up } : base;
}
export function hasRelic(id) { return G.run && G.run.relics.includes(id); }

export function newRun(seed) {
  G.seed = seed >>> 0;
  G.rng = makeRng(G.seed);
  G.run = {
    hp: 70, maxHp: 70, gold: 60,
    deck: STARTER_DECK.map((id) => ({ uid: uid(), id, up: false })),
    relics: [], floor: -1, nodeId: null, path: [], steals: 0,
    battlesWon: 0, goldStolen: 0, turns: 0,
  };
  G.map = generateMap(G.rng);
  G.battle = null; G.reward = null; G.shop = null; G.event = null;
  G.bossKillMove = null; G.lastStolenUid = null; G.finalBlow = null;
  G.screen = 'map';
  ui.render();
}

// 8 floors, 18 nodes, forks on every floor. Types are seeded but the
// shape guarantees elite/rest/shop/event/treasure choices each run.
const FLOOR_TYPES = [
  ['battle', 'battle'],
  ['battle', 'event', 'battle'],
  ['elite', 'battle'],
  ['shop', 'event', 'battle'],
  ['treasure', 'elite'],
  ['battle', 'rest', 'event'],
  ['rest', 'shop'],
  ['boss'],
];
export function generateMap(rng) {
  const nodes = [];
  FLOOR_TYPES.forEach((types, floor) => {
    const shuffled = floor === 0 || floor === 7 ? types : shuffle(rng, types);
    shuffled.forEach((type, col) => {
      const spread = shuffled.length === 1 ? 0.5 : col / (shuffled.length - 1);
      nodes.push({
        id: nodes.length, floor, col, type, next: [], done: false,
        x: 110 + spread * 600 + (floor % 2 ? 26 : -14),
        y: 512 - floor * 65,
      });
    });
  });
  for (let floor = 0; floor < 7; floor++) {
    const here = nodes.filter((n) => n.floor === floor);
    const above = nodes.filter((n) => n.floor === floor + 1);
    for (const target of above) { // every node above is reachable
      const nearest = here.reduce((a, b) =>
        Math.abs(a.x - target.x) < Math.abs(b.x - target.x) ? a : b);
      if (!nearest.next.includes(target.id)) nearest.next.push(target.id);
    }
    for (const node of here) { // plus a fork where geometry allows
      if (node.next.length < 2 && above.length > 1 && rng() < 0.75) {
        const extra = pick(rng, above);
        if (!node.next.includes(extra.id)) node.next.push(extra.id);
      }
      if (node.next.length === 0) node.next.push(pick(rng, above).id);
    }
  }
  return { nodes };
}

export function availableNodes() {
  if (!G.map) return [];
  if (G.run.nodeId === null) return G.map.nodes.filter((n) => n.floor === 0);
  return G.map.nodes[G.run.nodeId].next.map((id) => G.map.nodes[id]);
}

export function enterNode(nodeId) {
  const node = G.map.nodes[nodeId];
  G.run.nodeId = nodeId;
  G.run.floor = node.floor;
  G.run.path.push(nodeId);
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startBattle(node.type);
  } else if (node.type === 'shop') {
    G.shop = makeShop(); G.screen = 'shop'; ui.render();
  } else if (node.type === 'rest') {
    G.screen = 'rest'; ui.render();
  } else if (node.type === 'event') {
    G.event = pick(G.rng, EVENTS); G.screen = 'event'; ui.render();
  } else if (node.type === 'treasure') {
    const relic = gainRandomRelic();
    G.run.gold += 40;
    G.message = relic
      ? `Treasure! You found the ${RELICS[relic].name} and 40 gold.`
      : 'Treasure! 40 gold, and every relic is already yours.';
    G.screen = 'treasure'; ui.render();
  }
}

export function backToMap() { G.screen = 'map'; ui.render(); }

export function gainRandomRelic() {
  const missing = Object.keys(RELICS).filter((id) => !hasRelic(id));
  if (!missing.length) return null;
  const id = pick(G.rng, missing);
  G.run.relics.push(id);
  return id;
}

// ---------------- combat ----------------
function makeEnemy(id, floor) {
  const def = ENEMIES[id];
  const bonus = def.boss ? 0 : def.elite ? floor * 2 : floor * 3;
  const enemy = {
    uid: uid(), id, name: def.name, kind: def.kind, color: def.color,
    hp: def.hp + bonus, maxHp: def.hp + bonus, block: 0,
    statuses: { poison: 0, weak: 0, vuln: 0, strength: 0 },
    intent: null, cancelled: false, lastStolenMove: null,
    moveIndex: 0, elite: !!def.elite, boss: !!def.boss,
  };
  chooseIntent(enemy);
  return enemy;
}

export function chooseIntent(enemy) {
  const moves = ENEMIES[enemy.id].moves;
  if (enemy.boss) { // readable cycle: decree, tax, then the huge stealable one
    enemy.intent = moves[enemy.moveIndex % moves.length];
    enemy.moveIndex++;
  } else {
    const weighted = [];
    for (const moveId of moves) {
      weighted.push(moveId);
      if (!MOVES[moveId].big) weighted.push(moveId); // big moves are rarer
    }
    enemy.intent = pick(G.rng, weighted);
  }
  enemy.cancelled = false;
  enemy.lastStolenMove = null;
}

export function startBattle(nodeType, forcedEnemyIds = null) {
  const floor = Math.max(0, G.run.floor);
  let ids = forcedEnemyIds;
  if (!ids) {
    if (nodeType === 'boss') ids = ['vaultKing'];
    else if (nodeType === 'elite') ids = [pick(G.rng, ELITE_ENEMIES)];
    else if (floor >= 3 && G.rng() < 0.45) ids = sample(G.rng, NORMAL_ENEMIES, 2);
    else ids = [pick(G.rng, NORMAL_ENEMIES)];
  }
  G.battle = {
    nodeType, turn: 0, energy: 3, block: 0,
    statuses: { poison: 0, weak: 0, vuln: 0, strength: 0 },
    enemies: ids.map((id) => makeEnemy(id, floor)),
    drawPile: shuffle(G.rng, G.run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    targetUid: null, stoleThisTurn: false, stealsThisFight: 0,
    cardsPlayed: 0, returnToSenderUsed: false, over: false,
  };
  G.battle.targetUid = G.battle.enemies[0].uid;
  G.finalBlow = null;
  G.screen = 'battle';
  startPlayerTurn(true);
}

function drawCards(count) {
  const b = G.battle;
  for (let i = 0; i < count; i++) {
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = shuffle(G.rng, b.discard);
      b.discard = [];
    }
    b.hand.push(b.drawPile.pop());
  }
}

function startPlayerTurn(first = false) {
  const b = G.battle;
  b.turn++;
  G.run.turns++;
  b.block = 0; // block expires
  b.energy = 3;
  b.stoleThisTurn = false;
  if (b.statuses.poison > 0) {
    hurtPlayer(b.statuses.poison, true);
    b.statuses.poison--;
    if (checkDefeat()) return;
  }
  drawCards(5 + (first && hasRelic('thiefGloves') ? 2 : 0));
  ui.render();
}

export function stealCost() {
  const b = G.battle;
  return hasRelic('pickpocketPin') && b.stealsThisFight === 0 ? 0 : 1;
}

// THE hook: cancel the enemy's telegraphed move and take the card.
export function stealMove(enemyUid) {
  const b = G.battle;
  const enemy = b.enemies.find((e) => e.uid === enemyUid);
  if (!enemy || enemy.hp <= 0 || !enemy.intent || b.stoleThisTurn || b.over) return false;
  const cost = stealCost();
  if (b.energy < cost) { ui.toast('Not enough Energy to steal!'); return false; }
  b.energy -= cost;
  b.stoleThisTurn = true;
  b.stealsThisFight++;
  G.run.steals++;
  const stolen = {
    uid: uid(), stolen: true, moveId: enemy.intent, fromUid: enemy.uid,
    ownerName: enemy.name, color: enemy.color,
  };
  enemy.lastStolenMove = enemy.intent; // keep the cancelled card on display
  enemy.intent = null;
  enemy.cancelled = true;
  b.hand.push(stolen);
  G.lastStolenUid = stolen.uid;
  if (hasRelic('brokenCrown')) { b.block += 5; ui.floatNum('player', '+5 BLOCK', 'good'); }
  if (hasRelic('skeletonKey')) drawCards(1);
  ui.toast(`MOVE STOLEN! ${enemy.name}'s attack is cancelled — play it for 0.`);
  ui.render();
  return true;
}

function damageAmount(base, attackerStatuses, defenderStatuses) {
  let amount = base + (attackerStatuses.strength || 0);
  if (attackerStatuses.weak > 0) amount = Math.floor(amount * 0.75);
  if (defenderStatuses.vuln > 0) amount = Math.floor(amount * 1.5);
  return Math.max(0, amount);
}

export function hurtEnemy(enemy, base, opts = {}) {
  const b = G.battle;
  let amount = opts.raw ? base : damageAmount(base, b.statuses, enemy.statuses);
  if (opts.stolen && hasRelic('waxSeal')) amount += 4;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  ui.floatNum('enemy-' + enemy.uid, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? '' : 'good');
  ui.shake('enemy-' + enemy.uid);
  if (enemy.hp <= 0) {
    if (opts.stolen) G.bossKillMove = opts.moveName || G.bossKillMove;
    // Receipt data for the victory screen: the actual killing blow.
    G.finalBlow = {
      enemyName: enemy.name, enemyKind: enemy.kind, enemyColor: enemy.color,
      enemyMaxHp: enemy.maxHp, moveId: opts.moveId || null,
      moveName: opts.moveName || null, stolen: !!opts.stolen,
      dmg: dealt, returnToSender: false,
    };
  }
  return dealt;
}

// Total telegraphed damage heading at the player next enemy turn.
export function incomingDamage() {
  if (!G.battle) return 0;
  return G.battle.enemies
    .filter((e) => e.hp > 0 && e.intent)
    .reduce((sum, e) => {
      const move = MOVES[e.intent];
      return sum + (move.dmg ? move.dmg * (move.hits || 1) : 0);
    }, 0);
}

export function hurtPlayer(base, raw = false, attacker = null) {
  const b = G.battle;
  let amount = raw ? base : damageAmount(base, attacker.statuses, b.statuses);
  const blocked = Math.min(b.block, amount);
  b.block -= blocked;
  const dealt = amount - blocked;
  G.run.hp -= dealt;
  ui.floatNum('player', dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? 'hurt' : 'good');
  ui.shake('player');
  return dealt;
}

function checkDefeat() {
  if (G.run.hp > 0) return false;
  G.run.hp = 0;
  if (G.battle) G.battle.over = true;
  G.screen = 'defeat';
  ui.render();
  return true;
}

function applyEffects(effect, target, opts = {}) {
  const b = G.battle;
  const alive = () => b.enemies.filter((e) => e.hp > 0);
  if (effect.selfDmg) { G.run.hp -= effect.selfDmg; ui.floatNum('player', `-${effect.selfDmg}`, 'hurt'); }
  if (effect.block) { b.block += effect.block; ui.floatNum('player', `+${effect.block} BLOCK`, 'good'); }
  if (effect.blockFromIntent) {
    const intentDmg = alive().reduce((sum, e) =>
      sum + (e.intent && MOVES[e.intent].dmg ? MOVES[e.intent].dmg * (MOVES[e.intent].hits || 1) : 0), 0);
    b.block += intentDmg;
    ui.floatNum('player', `+${intentDmg} BLOCK`, 'good');
  }
  if (effect.strength) b.statuses.strength += effect.strength;
  if (effect.heal) {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + effect.heal);
    ui.floatNum('player', `+${effect.heal} HP`, 'good');
  }
  if (effect.energy) b.energy += effect.energy;
  if (effect.gold) { G.run.gold += effect.gold; G.run.goldStolen += effect.gold; }
  if (effect.draw) drawCards(effect.draw);
  const hitOne = (enemy, base) => {
    let total = base;
    if (effect.bonusPoisoned && enemy.statuses.poison > 0) total += effect.bonusPoisoned;
    if (effect.bonusStolen && b.stealsThisFight > 0) total += effect.bonusStolen;
    for (let h = 0; h < (effect.hits || 1); h++) {
      if (enemy.hp > 0 && total > 0) hurtEnemy(enemy, total, opts);
    }
    if (effect.poison) enemy.statuses.poison += effect.poison;
    if (effect.weak) enemy.statuses.weak += effect.weak;
    if (effect.vuln) enemy.statuses.vuln += effect.vuln;
  };
  if (effect.dmgAll || effect.poisonAll) {
    for (const enemy of alive()) {
      if (effect.dmgAll) hurtEnemy(enemy, effect.dmgAll, opts);
      if (effect.poisonAll) enemy.statuses.poison += effect.poisonAll;
    }
  } else if (target && (effect.dmg || effect.poison || effect.weak || effect.vuln)) {
    hitOne(target, effect.dmg || 0);
    if (!effect.dmg) { // pure-status card: statuses already applied in hitOne
      if (effect.poison) target.statuses.poison += 0;
    }
  }
}

export function playCard(cardUid) {
  const b = G.battle;
  if (!b || b.over) return false;
  const index = b.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return false;
  const inst = b.hand[index];
  const cost = inst.stolen ? 0 : cardDef(inst).cost;
  if (b.energy < cost) { ui.toast('Not enough Energy!'); return false; }
  let target = b.enemies.find((e) => e.uid === b.targetUid && e.hp > 0)
    || b.enemies.find((e) => e.hp > 0);
  b.energy -= cost;
  b.hand.splice(index, 1);
  if (inst.stolen) {
    const move = MOVES[inst.moveId];
    applyEffects(move, target, { stolen: true, moveName: move.name, moveId: inst.moveId });
    if (target && target.uid === inst.fromUid && !b.returnToSenderUsed) {
      b.returnToSenderUsed = true;
      if (G.finalBlow && target.hp <= 0) G.finalBlow.returnToSender = true;
      G.run.gold += 5; G.run.goldStolen += 5;
      ui.toast('RETURN TO SENDER! +5 gold for hitting them with their own move.');
    }
    b.exhaust.push(inst);
  } else {
    applyEffects(cardDef(inst), target);
    b.discard.push(inst);
  }
  b.cardsPlayed++;
  if (hasRelic('loadedDice') && b.cardsPlayed % 3 === 0) {
    b.energy += 1;
    ui.toast('Loaded Dice: +1 Energy!');
  }
  if (checkDefeat()) return true;
  if (b.enemies.every((e) => e.hp <= 0)) { winBattle(); return true; }
  ui.render();
  return true;
}

export function endTurn() {
  const b = G.battle;
  if (!b || b.over) return;
  b.discard.push(...b.hand.filter((c) => !c.stolen)); // stolen cards are retained
  b.hand = b.hand.filter((c) => c.stolen);
  if (b.statuses.weak > 0) b.statuses.weak--;
  if (b.statuses.vuln > 0) b.statuses.vuln--;
  for (const enemy of b.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.statuses.poison > 0) {
      enemy.hp -= enemy.statuses.poison;
      ui.floatNum('enemy-' + enemy.uid, `-${enemy.statuses.poison} POISON`, 'good');
      enemy.statuses.poison--;
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    if (enemy.intent) {
      const move = MOVES[enemy.intent];
      if (move.dmg) {
        for (let h = 0; h < (move.hits || 1); h++) hurtPlayer(move.dmg, false, enemy);
      }
      if (move.block) enemy.block += move.block;
      if (move.strength) enemy.statuses.strength += move.strength;
      if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
      if (move.poison) b.statuses.poison += move.poison;
      if (move.weak) b.statuses.weak += move.weak;
      if (move.vuln) b.statuses.vuln += move.vuln;
    }
    if (enemy.statuses.weak > 0) enemy.statuses.weak--;
    if (enemy.statuses.vuln > 0) enemy.statuses.vuln--;
    if (checkDefeat()) return;
  }
  if (b.enemies.every((e) => e.hp <= 0)) { winBattle(); return; }
  for (const enemy of b.enemies) if (enemy.hp > 0) chooseIntent(enemy);
  const firstAlive = b.enemies.find((e) => e.hp > 0);
  if (firstAlive) b.targetUid = firstAlive.uid;
  startPlayerTurn();
}

function winBattle() {
  const b = G.battle;
  b.over = true;
  G.run.battlesWon++;
  if (hasRelic('bloodRuby')) G.run.hp = Math.min(G.run.maxHp, G.run.hp + 4);
  if (b.nodeType === 'boss') { G.screen = 'victory'; ui.render(); return; }
  let gold = b.nodeType === 'elite' ? randInt(G.rng, 55, 80) : randInt(G.rng, 22, 38);
  if (hasRelic('goldenIdol')) gold = Math.round(gold * 1.6);
  G.run.gold += gold;
  const relic = b.nodeType === 'elite' ? gainRandomRelic() : null;
  G.reward = { gold, relic, choices: sample(G.rng, REWARD_POOL, 3) };
  G.screen = 'reward';
  ui.render();
}

export function takeReward(cardId) {
  if (cardId) G.run.deck.push({ uid: uid(), id: cardId, up: false });
  G.reward = null;
  backToMap();
}

// ---------------- shop / rest / events ----------------
function makeShop() {
  const missing = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return {
    cards: sample(G.rng, REWARD_POOL, 3).map((id) => ({ id, price: randInt(G.rng, 45, 85), sold: false })),
    relic: missing.length ? { id: pick(G.rng, missing), price: 150, sold: false } : null,
    removePrice: 50, removed: false,
  };
}

export function buyShopCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.deck.push({ uid: uid(), id: item.id, up: false });
  ui.render();
  return true;
}

export function buyShopRelic() {
  const item = G.shop.relic;
  if (!item || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.relics.push(item.id);
  ui.render();
  return true;
}

export function removeDeckCard(cardUid, after) {
  const index = G.run.deck.findIndex((c) => c.uid === cardUid);
  if (index < 0) return false;
  G.run.deck.splice(index, 1);
  if (after) after();
  ui.render();
  return true;
}

export function restHeal() {
  const amount = Math.round(G.run.maxHp * 0.3);
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + amount);
  G.message = `You rest by a cold fire and recover ${amount} HP.`;
  G.screen = 'message';
  ui.render();
}

export function restUpgrade(cardUid) {
  const card = G.run.deck.find((c) => c.uid === cardUid);
  if (!card || card.up) return false;
  card.up = true;
  G.message = `You hone your ${CARDS[card.id].name} to a razor edge.`;
  G.screen = 'message';
  ui.render();
  return true;
}

export function applyEventChoice(choice) {
  if (choice.gold) {
    if (choice.gold < 0 && G.run.gold < -choice.gold) {
      ui.toast('Not enough gold!'); return;
    }
    G.run.gold += choice.gold;
  }
  if (choice.hp) G.run.hp = Math.min(G.run.maxHp, G.run.hp + choice.hp);
  let note = '';
  if (choice.apply === 'eventRemoveCard') {
    G.screen = 'removeCard';
    G.message = 'Choose a card for the fence to make disappear.';
    ui.render(); return;
  }
  if (choice.apply === 'eventUpgrade') {
    const candidates = G.run.deck.filter((c) => !c.up);
    if (candidates.length) {
      const card = pick(G.rng, candidates);
      card.up = true;
      note = ` Your ${CARDS[card.id].name} returns sharper.`;
    }
  }
  if (choice.apply === 'eventRelicHurt') {
    const relic = gainRandomRelic();
    note = relic ? ` Inside: the ${RELICS[relic].name}!` : ' Inside: only gold dust.';
  }
  if (choice.apply === 'eventCard') {
    const id = pick(G.rng, REWARD_POOL);
    G.run.deck.push({ uid: uid(), id, up: false });
    note = ` He teaches you ${CARDS[id].name}.`;
  }
  if (G.run.hp <= 0) { G.run.hp = 0; G.screen = 'defeat'; ui.render(); return; }
  G.message = choice.label + '.' + note;
  G.screen = 'message';
  ui.render();
}
