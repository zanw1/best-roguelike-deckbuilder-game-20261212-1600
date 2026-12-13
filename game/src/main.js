// Boot and input for STEAL THEIR MOVE: scales the 1280x720 stage to the
// window, routes clicks (data-action) and keys into the engine, and
// honours ?seed=, ?shot= and ?autotest=1 for screenshots and testing.
import { G, newRun, enterNode, stealMove, playCard, endTurn, takeReward,
  buyShopCard, buyShopRelic, removeDeckCard, restHeal, restUpgrade,
  applyEventChoice, backToMap } from './engine.js';
import { render, installUiHooks } from './ui.js';
import { setupShot, runAutotest } from './shots.js';

installUiHooks();

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const freshSeed = () => (Date.now() % 2147483647) >>> 0;

document.getElementById('stage').addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const uid = Number(el.dataset.uid);
  if (action === 'new-run') newRun(seedParam ? Number(seedParam) : freshSeed());
  else if (action === 'node') enterNode(uid);
  else if (action === 'steal') stealMove(uid);
  else if (action === 'play') playCard(uid);
  else if (action === 'target' && G.battle) { G.battle.targetUid = uid; render(); }
  else if (action === 'end-turn') endTurn();
  else if (action === 'reward') takeReward(el.dataset.id || null);
  else if (action === 'buy-card') buyShopCard(uid);
  else if (action === 'buy-relic') buyShopRelic();
  else if (action === 'shop-remove') {
    if (G.run.gold >= G.shop.removePrice && !G.shop.removed) {
      G.run.gold -= G.shop.removePrice;
      G.shop.removed = true;
      G.screen = 'removeCard';
      G.message = 'The fence makes one card disappear. Choose wisely.';
      render();
    }
  }
  else if (action === 'remove-card') removeDeckCard(uid, backToMap);
  else if (action === 'remove-cancel') backToMap();
  else if (action === 'rest-heal') restHeal();
  else if (action === 'rest-upgrade-screen') { G.screen = 'restUpgrade'; render(); }
  else if (action === 'rest-upgrade') restUpgrade(uid);
  else if (action === 'event-choice') applyEventChoice(G.event.choices[uid]);
  else if (action === 'to-map') backToMap();
});

window.addEventListener('keydown', (event) => {
  if (G.screen !== 'battle' || !G.battle) return;
  if (event.key >= '1' && event.key <= '9') {
    const card = G.battle.hand[Number(event.key) - 1];
    if (card) playCard(card.uid);
  } else if (event.key === 's' || event.key === 'S') {
    const enemy = G.battle.enemies.find((e) => e.hp > 0 && e.intent);
    if (enemy) stealMove(enemy.uid);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    endTurn();
  }
});

if (params.get('autotest')) runAutotest();
else if (params.get('shot') && setupShot(params.get('shot'))) { /* staged */ }
else if (seedParam) newRun(Number(seedParam));
else render(); // title screen
