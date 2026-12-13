// All content tables for STEAL THEIR MOVE: player cards, enemy moves
// (every move is a real card the player can steal and play back),
// enemies, relics and events. Effects use shared primitives resolved
// by combat.js: dmg, hits, block, draw, energy, poison, weak, vuln,
// strength, heal, gold.

export const CARDS = {
  // ---- starter designs (5) ----
  slash:  { name: 'Slash', cost: 1, type: 'ATTACK', icon: 'sword', dmg: 6,
            text: 'Deal <b>6</b> damage.', up: { dmg: 9, text: 'Deal <b>9</b> damage.' } },
  guard:  { name: 'Guard', cost: 1, type: 'SKILL', icon: 'shield', block: 5,
            text: 'Gain <b>5</b> Block.', up: { block: 8, text: 'Gain <b>8</b> Block.' } },
  feint:  { name: 'Feint', cost: 0, type: 'ATTACK', icon: 'feather', dmg: 3, draw: 1,
            text: 'Deal <b>3</b> damage. Draw <b>1</b>.',
            up: { dmg: 5, text: 'Deal <b>5</b> damage. Draw <b>1</b>.' } },
  lunge:  { name: 'Lunge', cost: 1, type: 'ATTACK', icon: 'lunge', dmg: 8,
            text: 'Deal <b>8</b> damage.', up: { dmg: 12, text: 'Deal <b>12</b> damage.' } },
  smoke:  { name: 'Smoke Bomb', cost: 1, type: 'SKILL', icon: 'smoke', block: 4, weak: 1,
            text: 'Gain <b>4</b> Block. Apply <b>1</b> Weak.',
            up: { block: 7, weak: 2, text: 'Gain <b>7</b> Block. Apply <b>2</b> Weak.' } },
  // ---- reward pool (16) ----
  heavyChop: { name: 'Heavy Chop', cost: 2, type: 'ATTACK', icon: 'axe', dmg: 15,
            text: 'Deal <b>15</b> damage.', up: { dmg: 20, text: 'Deal <b>20</b> damage.' } },
  twinDaggers: { name: 'Twin Daggers', cost: 1, type: 'ATTACK', icon: 'daggers', dmg: 4, hits: 2,
            text: 'Deal <b>4</b> damage twice.', up: { dmg: 6, text: 'Deal <b>6</b> damage twice.' } },
  poisonVial: { name: 'Poison Vial', cost: 1, type: 'SKILL', icon: 'vial', poison: 5,
            text: 'Apply <b>5</b> Poison.', up: { poison: 8, text: 'Apply <b>8</b> Poison.' } },
  weakeningDust: { name: 'Weakening Dust', cost: 0, type: 'SKILL', icon: 'dust', weak: 2,
            text: 'Apply <b>2</b> Weak.', up: { weak: 3, text: 'Apply <b>3</b> Weak.' } },
  rally: { name: 'Rally', cost: 1, type: 'POWER', icon: 'banner', strength: 2,
            text: 'Gain <b>2</b> Strength.', up: { strength: 3, text: 'Gain <b>3</b> Strength.' } },
  ironWall: { name: 'Iron Wall', cost: 2, type: 'SKILL', icon: 'wall', block: 13,
            text: 'Gain <b>13</b> Block.', up: { block: 18, text: 'Gain <b>18</b> Block.' } },
  sleight: { name: 'Sleight of Hand', cost: 1, type: 'SKILL', icon: 'cards', draw: 3,
            text: 'Draw <b>3</b> cards.', up: { cost: 0, text: 'Draw <b>3</b> cards.' } },
  adrenaline: { name: 'Adrenaline', cost: 0, type: 'SKILL', icon: 'bolt', energy: 2,
            text: 'Gain <b>2</b> Energy.', up: { energy: 3, text: 'Gain <b>3</b> Energy.' } },
  bloodPact: { name: 'Blood Pact', cost: 0, type: 'SKILL', icon: 'drop', selfDmg: 3, draw: 3, energy: 1,
            text: 'Lose <b>3</b> HP. Draw <b>3</b>. Gain <b>1</b> Energy.',
            up: { draw: 4, text: 'Lose <b>3</b> HP. Draw <b>4</b>. Gain <b>1</b> Energy.' } },
  caltrops: { name: 'Caltrops', cost: 1, type: 'SKILL', icon: 'spikes', poisonAll: 3, dmgAll: 3,
            text: 'ALL enemies take <b>3</b> damage and <b>3</b> Poison.',
            up: { poisonAll: 5, dmgAll: 5, text: 'ALL enemies take <b>5</b> damage and <b>5</b> Poison.' } },
  execute: { name: 'Execute', cost: 1, type: 'ATTACK', icon: 'guillotine', dmg: 7, bonusPoisoned: 9,
            text: 'Deal <b>7</b> damage. <b>+9</b> if Poisoned.',
            up: { dmg: 10, bonusPoisoned: 12, text: 'Deal <b>10</b> damage. <b>+12</b> if Poisoned.' } },
  pickpocket: { name: 'Pickpocket', cost: 0, type: 'SKILL', icon: 'coin', gold: 12, draw: 1,
            text: 'Steal <b>12</b> gold. Draw <b>1</b>.',
            up: { gold: 20, text: 'Steal <b>20</b> gold. Draw <b>1</b>.' } },
  mirrorStance: { name: 'Mirror Stance', cost: 1, type: 'SKILL', icon: 'mirror', blockFromIntent: true,
            text: 'Gain Block equal to the enemy intent damage.',
            up: { cost: 0, text: 'Gain Block equal to the enemy intent damage.' } },
  finisher: { name: 'Finisher', cost: 2, type: 'ATTACK', icon: 'crown', dmg: 11, bonusStolen: 8,
            text: 'Deal <b>11</b> damage. <b>+8</b> if you stole this fight.',
            up: { dmg: 15, text: 'Deal <b>15</b> damage. <b>+8</b> if you stole this fight.' } },
  secondWind: { name: 'Second Wind', cost: 1, type: 'SKILL', icon: 'wind', heal: 6, block: 4,
            text: 'Heal <b>6</b> HP. Gain <b>4</b> Block.',
            up: { heal: 10, text: 'Heal <b>10</b> HP. Gain <b>4</b> Block.' } },
  whirlwind: { name: 'Whirlwind', cost: 2, type: 'ATTACK', icon: 'whirl', dmgAll: 9,
            text: 'Deal <b>9</b> damage to ALL enemies.',
            up: { dmgAll: 13, text: 'Deal <b>13</b> damage to ALL enemies.' } },
};

export const STARTER_DECK = ['slash', 'slash', 'slash', 'slash', 'guard', 'guard',
  'guard', 'guard', 'feint', 'lunge'];
export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['slash', 'guard', 'feint', 'lunge', 'smoke'].includes(id));

// ---- enemy moves: each is a stealable card. Effects are symmetric:
// dmg/poison/weak/vuln hit the other side, block/strength/heal help
// the user — so a stolen move plays back exactly as printed. ----
export const MOVES = {
  emberJab:      { name: 'Ember Jab', icon: 'flame', dmg: 7 },
  inferno:       { name: 'INFERNO', icon: 'inferno', dmg: 18, big: true },
  moltenArmor:   { name: 'Molten Armor', icon: 'shield', block: 10, strength: 1 },
  boneGuillotine:{ name: 'Bone Guillotine', icon: 'guillotine', dmg: 14, big: true },
  graveChill:    { name: 'Grave Chill', icon: 'skull', dmg: 6, weak: 1 },
  mossSlam:      { name: 'Moss Slam', icon: 'fist', dmg: 11 },
  sporeCloud:    { name: 'Spore Cloud', icon: 'spore', poison: 4 },
  regrow:        { name: 'Regrow', icon: 'leaf', heal: 8, block: 6 },
  coinBarrage:   { name: 'Coin Barrage', icon: 'coin', dmg: 4, hits: 3 },
  gildedGuard:   { name: 'Gilded Guard', icon: 'shield', block: 12 },
  drownedHex:    { name: 'Drowned Hex', icon: 'hex', poison: 3, vuln: 1 },
  tideLash:      { name: 'Tide Lash', icon: 'wave', dmg: 10 },
  vaultCrush:    { name: 'Vault Crush', icon: 'fist', dmg: 16, big: true },
  sentinelWard:  { name: 'Sentinel Ward', icon: 'wall', block: 14, strength: 1 },
  executionerArc:{ name: 'Executioner Arc', icon: 'axe', dmg: 15, big: true },
  headsmanMark:  { name: "Headsman's Mark", icon: 'mark', dmg: 8, vuln: 2 },
  crownBreaker:  { name: 'CROWN BREAKER', icon: 'crown', dmg: 24, big: true },
  royalDecree:   { name: 'Royal Decree', icon: 'scroll', dmg: 12, weak: 1 },
  taxLevy:       { name: 'Tax Levy', icon: 'coin', dmg: 9, heal: 6 },
};

export function moveText(move) {
  const parts = [];
  if (move.dmg) parts.push(`<b>${move.dmg}</b> DAMAGE${move.hits > 1 ? ` ×${move.hits}` : ''}`);
  if (move.block) parts.push(`Gain <b>${move.block}</b> Block`);
  if (move.strength) parts.push(`Gain <b>${move.strength}</b> Strength`);
  if (move.heal) parts.push(`Heal <b>${move.heal}</b> HP`);
  if (move.poison) parts.push(`Apply <b>${move.poison}</b> Poison`);
  if (move.weak) parts.push(`Apply <b>${move.weak}</b> Weak`);
  if (move.vuln) parts.push(`Apply <b>${move.vuln}</b> Vulnerable`);
  return parts.join('. ') + '.';
}

// ---- enemies: 5 regular, 2 elite, 1 boss. color = their card color. ----
export const ENEMIES = {
  cinderWarden: { name: 'CINDER WARDEN', kind: 'warden', color: 'red', hp: 48,
    moves: ['emberJab', 'inferno', 'moltenArmor'] },
  boneKnight: { name: 'BONE KNIGHT', kind: 'knight', color: 'violet', hp: 44,
    moves: ['graveChill', 'boneGuillotine'] },
  mossBrute: { name: 'MOSS BRUTE', kind: 'brute', color: 'green', hp: 58,
    moves: ['mossSlam', 'sporeCloud', 'regrow'] },
  coinGolem: { name: 'COIN GOLEM', kind: 'golem', color: 'orange', hp: 52,
    moves: ['coinBarrage', 'gildedGuard'] },
  drownedAcolyte: { name: 'DROWNED ACOLYTE', kind: 'acolyte', color: 'violet', hp: 40,
    moves: ['drownedHex', 'tideLash'] },
  vaultSentinel: { name: 'VAULT SENTINEL', kind: 'sentinel', color: 'orange', hp: 88, elite: true,
    moves: ['vaultCrush', 'sentinelWard', 'coinBarrage'] },
  gildedExecutioner: { name: 'GILDED EXECUTIONER', kind: 'executioner', color: 'red', hp: 82, elite: true,
    moves: ['headsmanMark', 'executionerArc'] },
  vaultKing: { name: 'THE VAULT KING', kind: 'king', color: 'gold', hp: 150, boss: true,
    moves: ['royalDecree', 'taxLevy', 'crownBreaker'] },
};
export const NORMAL_ENEMIES = ['cinderWarden', 'boneKnight', 'mossBrute', 'coinGolem', 'drownedAcolyte'];
export const ELITE_ENEMIES = ['vaultSentinel', 'gildedExecutioner'];

// ---- relics: every effect is visible in combat or on the map ----
export const RELICS = {
  pickpocketPin: { name: 'Pickpocket Pin', icon: '📌', glyph: '✦',
    text: 'First theft each fight costs 0 Energy.' },
  waxSeal: { name: 'Wax Seal', icon: '🟥', glyph: '⬢',
    text: 'Stolen attacks deal +4 damage.' },
  brokenCrown: { name: 'Broken Crown', icon: '👑', glyph: '♛',
    text: 'Stealing grants 5 Block.' },
  skeletonKey: { name: 'Skeleton Key', icon: '🗝', glyph: '⚿',
    text: 'Stealing draws 1 card.' },
  loadedDice: { name: 'Loaded Dice', icon: '🎲', glyph: '⚄',
    text: 'Every 3rd card you play gains 1 Energy.' },
  thiefGloves: { name: "Thief's Gloves", icon: '🧤', glyph: '✋',
    text: 'Draw 2 extra cards on turn 1 of each fight.' },
  bloodRuby: { name: 'Blood Ruby', icon: '♦', glyph: '♦',
    text: 'Heal 4 HP after every battle.' },
  goldenIdol: { name: 'Golden Idol', icon: '🗿', glyph: '☀',
    text: 'Battle gold rewards +60%.' },
};

// ---- events: two choices each, real trade-offs ----
export const EVENTS = [
  { id: 'fence', title: 'THE FENCE', icon: '🎭',
    body: 'A masked fence appraises your deck. "I can make a card disappear. For a price — or a favour."',
    choices: [
      { label: 'Pay 40 gold: remove a card', apply: 'eventRemoveCard', gold: -40 },
      { label: 'Take his cursed coin: +70 gold, lose 6 HP', apply: 'eventGoldHurt', gold: 70, hp: -6 },
    ] },
  { id: 'shrine', title: 'SHRINE OF OPEN HANDS', icon: '🙏',
    body: 'A statue with a hundred open palms. Offerings left here return... changed.',
    choices: [
      { label: 'Offer 8 HP: upgrade a random card', apply: 'eventUpgrade', hp: -8 },
      { label: 'Pray: heal 14 HP', apply: 'eventHeal', hp: 14 },
    ] },
  { id: 'cache', title: 'SMUGGLER CACHE', icon: '🧰',
    body: 'A false wall hides a smuggler\'s stash. The lock is old; the trap is not.',
    choices: [
      { label: 'Force it: gain a relic, lose 7 HP', apply: 'eventRelicHurt', hp: -7 },
      { label: 'Pick it clean: +45 gold', apply: 'eventGold', gold: 45 },
    ] },
  { id: 'duelist', title: 'THE RETIRED DUELIST', icon: '🤺',
    body: '"You steal moves? I invented half of them. Show me your stance."',
    choices: [
      { label: 'Train: gain a random rare card', apply: 'eventCard' },
      { label: 'Spar for coin: +55 gold, lose 5 HP', apply: 'eventGoldHurt', gold: 55, hp: -5 },
    ] },
];
