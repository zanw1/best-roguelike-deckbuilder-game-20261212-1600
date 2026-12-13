// Deterministic screenshot states (?shot=cover|trick|mastery|payoff)
// and a scripted self-test (?autotest=1) that plays a full run through
// the real engine: steal, play cards, end turns, take rewards, visit
// shop/rest/event nodes and finish at the boss. Results land in
// #autotest-result and the document title for headless verification.
import { G, ui, newRun, enterNode, availableNodes, stealMove, playCard,
  endTurn, takeReward, buyShopCard, removeDeckCard, restHeal, restUpgrade,
  applyEventChoice, backToMap, startBattle } from './engine.js';

function stagedBattle() {
  newRun(20261213);
  G.run.hp = 54; G.run.gold = 86;
  G.run.floor = 2;
  G.run.relics = ['waxSeal'];
  startBattle('battle', ['cinderWarden']);
  const enemy = G.battle.enemies[0];
  enemy.hp = 36; enemy.maxHp = 48;
  enemy.intent = 'inferno'; // the 18-damage telegraph
  enemy.cancelled = false;
  G.battle.hand = ['slash', 'guard', 'feint', 'lunge', 'smoke']
    .map((id, i) => ({ uid: 9000 + i, id, up: false }));
  G.battle.energy = 3;
  G.battle.turn = 2;
  ui.render();
}

export function setupShot(name) {
  if (name === 'cover') { stagedBattle(); return true; }
  if (name === 'trick') {
    stagedBattle();
    // Pin relic would make the first steal free; the trick shot should
    // show energy dropping 3 -> 2, so stage it without the pin discount.
    G.run.relics = ['waxSeal'];
    stealMove(G.battle.enemies[0].uid);
    ui.render();
    return true;
  }
  if (name === 'mastery') {
    newRun(424242);
    const nodes = G.map.nodes;
    const routeTypes = ['battle', 'event', 'elite', 'shop'];
    let current = null;
    for (const type of routeTypes) {
      const candidates = current === null
        ? nodes.filter((n) => n.floor === 0)
        : current.next.map((id) => nodes[id]);
      current = candidates.find((n) => n.type === type) || candidates[0];
      current.done = true;
      G.run.path.push(current.id);
    }
    G.run.nodeId = current.id;
    G.run.floor = current.floor;
    G.run.hp = 41; G.run.gold = 142; G.run.steals = 14; G.run.battlesWon = 4;
    G.run.goldStolen = 65;
    G.run.relics = ['pickpocketPin', 'waxSeal', 'brokenCrown', 'loadedDice'];
    for (const id of ['heavyChop', 'poisonVial', 'rally', 'sleight', 'execute', 'twinDaggers', 'ironWall']) {
      G.run.deck.push({ uid: 8000 + G.run.deck.length, id, up: id === 'execute' });
    }
    G.screen = 'map';
    ui.render();
    return true;
  }
  if (name === 'payoff') {
    newRun(987654);
    for (const node of G.map.nodes) {
      if (node.floor <= 6 && node.col === 0) { node.done = true; G.run.path.push(node.id); }
    }
    const boss = G.map.nodes.find((n) => n.type === 'boss');
    boss.done = true; G.run.path.push(boss.id);
    G.run.nodeId = boss.id; G.run.floor = 7;
    G.run.hp = 23; G.run.gold = 210; G.run.steals = 19;
    G.run.battlesWon = 7; G.run.goldStolen = 110;
    G.run.relics = ['pickpocketPin', 'waxSeal', 'brokenCrown', 'skeletonKey', 'bloodRuby'];
    G.bossKillMove = 'CROWN BREAKER';
    G.screen = 'victory';
    ui.render();
    return true;
  }
  return false;
}

export function runAutotest() {
  const log = [];
  const check = (label, cond) => log.push(`${cond ? 'PASS' : 'FAIL'} ${label}`);
  const visited = new Set();
  try {
    newRun(777);
    check('map has >=13 nodes', G.map.nodes.length >= 13);
    const first = availableNodes()[0];
    enterNode(first.id);
    visited.add('battle');
    check('battle started', G.screen === 'battle' && G.battle.enemies.length >= 1);
    const enemy = G.battle.enemies[0];
    check('enemy intent telegraphed', !!enemy.intent);
    const energyBefore = G.battle.energy;
    const stole = stealMove(enemy.uid);
    check('steal succeeds', stole);
    check('intent cancelled', enemy.intent === null && enemy.cancelled);
    check('stolen card in hand', G.battle.hand.some((c) => c.stolen));
    check('steal cost 1 energy', G.battle.energy === energyBefore - 1);
    const stolenCard = G.battle.hand.find((c) => c.stolen);
    check('play stolen card for 0', playCard(stolenCard.uid));

    // Fight with a simple policy until the battle resolves.
    let guard = 0;
    while (G.screen === 'battle' && guard++ < 60) {
      const b = G.battle;
      const withIntent = b.enemies.find((e) => e.hp > 0 && e.intent);
      if (withIntent && !b.stoleThisTurn) stealMove(withIntent.uid);
      let played = true;
      while (played && G.screen === 'battle') {
        played = false;
        for (const card of [...G.battle.hand]) {
          const cost = card.stolen ? 0 : (card.id ? 1 : 0);
          if (G.battle.energy >= cost && playCard(card.uid)) { played = true; break; }
        }
      }
      if (G.screen === 'battle') endTurn();
    }
    check('first battle resolved', G.screen !== 'battle');
    if (G.screen === 'reward') { takeReward(G.reward.choices[0]); visited.add('reward'); }
    check('back on map after reward', G.screen === 'map');

    // Force-visit shop and rest to exercise those screens end to end.
    const shopNode = G.map.nodes.find((n) => n.type === 'shop');
    G.run.gold += 200;
    enterNode(shopNode.id); visited.add('shop');
    check('shop opens', G.screen === 'shop');
    check('buy card', buyShopCard(0));
    const deckBefore = G.run.deck.length;
    removeDeckCard(G.run.deck[0].uid);
    check('remove card', G.run.deck.length === deckBefore - 1);
    backToMap();
    const restNode = G.map.nodes.find((n) => n.type === 'rest' && n.floor >= 5)
      || G.map.nodes.find((n) => n.type === 'rest');
    G.run.hp = 30;
    enterNode(restNode.id); visited.add('rest');
    check('rest opens', G.screen === 'rest');
    restHeal();
    check('rest heals', G.run.hp > 30);
    backToMap();
    const upgradable = G.run.deck.find((c) => !c.up);
    check('upgrade card', restUpgrade(upgradable.uid));
    backToMap();

    // Play out the rest of the run with the same policy.
    guard = 0;
    while (!['victory', 'defeat'].includes(G.screen) && guard++ < 300) {
      if (G.screen === 'map') {
        const options = availableNodes();
        if (!options.length) break;
        const pref = ['event', 'treasure', 'battle', 'elite', 'rest', 'shop', 'boss'];
        const next = pref.map((t) => options.find((n) => n.type === t)).find(Boolean) || options[0];
        if (next.type === 'boss') G.run.hp = G.run.maxHp; // test harness: reach the finale
        visited.add(next.type);
        enterNode(next.id);
      } else if (G.screen === 'battle') {
        const b = G.battle;
        const withIntent = b.enemies.find((e) => e.hp > 0 && e.intent);
        if (withIntent && !b.stoleThisTurn) stealMove(withIntent.uid);
        let played = true;
        while (played && G.screen === 'battle') {
          played = false;
          for (const card of [...G.battle.hand]) {
            if (playCard(card.uid)) { played = true; break; }
          }
        }
        if (G.screen === 'battle') endTurn();
      } else if (G.screen === 'reward') takeReward(G.reward.choices[0]);
      else if (G.screen === 'event') applyEventChoice(G.event.choices[1]);
      else if (G.screen === 'removeCard') removeDeckCard(G.run.deck[0].uid, backToMap);
      else if (G.screen === 'shop' || G.screen === 'rest' || G.screen === 'message'
        || G.screen === 'treasure') {
        if (G.screen === 'rest') restHeal();
        backToMap();
      } else break;
    }
    check('run reaches victory or defeat', ['victory', 'defeat'].includes(G.screen));
    check('stole moves during run', G.run.steals > 0);
    log.push(`INFO visited=${[...visited].join(',')} end=${G.screen} steals=${G.run.steals} `
      + `battlesWon=${G.run.battlesWon} hp=${G.run.hp} deck=${G.run.deck.length} relics=${G.run.relics.length}`);
  } catch (err) {
    log.push('FAIL exception: ' + (err && err.stack || err));
  }
  const fails = log.filter((l) => l.startsWith('FAIL')).length;
  const summary = `AUTOTEST ${fails === 0 ? 'ALL PASS' : fails + ' FAILURES'}`;
  const div = document.createElement('div');
  div.id = 'autotest-result';
  div.textContent = summary + '\n' + log.join('\n');
  div.style.cssText = 'position:absolute;inset:60px;background:#000;color:#9dffb0;'
    + 'font:16px monospace;white-space:pre-wrap;z-index:99;padding:20px;overflow:auto';
  document.getElementById('stage').appendChild(div);
  document.title = summary;
  console.log(summary + '\n' + log.join('\n'));
}
