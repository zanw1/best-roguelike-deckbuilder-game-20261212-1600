// Rendering for STEAL THEIR MOVE: title, battle (big intent cards with
// STEAL buttons), branching map with build sidebar, reward/shop/rest/
// event panels and run-end screens. All state lives in engine.js.
import { G, ui, cardDef, stealCost, availableNodes, incomingDamage } from './engine.js';
import { CARDS, MOVES, RELICS, ENEMIES, NORMAL_ENEMIES, ELITE_ENEMIES, moveText } from './data.js';
import { portrait, icon, backdrop } from './art.js';

const $ = (sel) => document.querySelector(sel);
let toastTimer = null;

export function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export function floatNum(anchorId, text, cls = '') {
  const anchor = document.getElementById('anchor-' + anchorId);
  const stage = $('#stage');
  if (!anchor || !stage) return;
  const scale = stage.getBoundingClientRect().width / 1280;
  const a = anchor.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-num ' + cls;
  el.textContent = text;
  el.style.left = ((a.left - s.left) / scale + a.width / scale / 2 - 40) + 'px';
  el.style.top = ((a.top - s.top) / scale + 30) + 'px';
  $('#fx').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function shake(anchorId) {
  const anchor = document.getElementById('anchor-' + anchorId);
  if (!anchor) return;
  anchor.classList.remove('shake');
  void anchor.offsetWidth;
  anchor.classList.add('shake');
}

function statusBadges(statuses, block) {
  const out = [];
  if (block > 0) out.push(`<span class="badge block">🛡 ${block} BLOCK</span>`);
  if (statuses.poison > 0) out.push(`<span class="badge poison">☠ ${statuses.poison} POISON</span>`);
  if (statuses.weak > 0) out.push(`<span class="badge weak">▼ ${statuses.weak} WEAK</span>`);
  if (statuses.vuln > 0) out.push(`<span class="badge vuln">◎ ${statuses.vuln} VULNERABLE</span>`);
  if (statuses.strength > 0) out.push(`<span class="badge strength">▲ ${statuses.strength} STRENGTH</span>`);
  return out.join('');
}

export function playerCardHtml(inst, extraClass = '', action = '') {
  const def = cardDef(inst);
  return `<div class="card type-${def.type.toLowerCase()} ${inst.up ? 'upgraded' : ''} ${extraClass}" ${action}>
    <div class="cost">${def.cost}</div>
    <div class="cname">${def.name}${inst.up ? '+' : ''}</div>
    <div class="cart">${icon(def.icon)}</div>
    <div class="ctext">${def.text}</div>
    <div class="ctype">${def.type}</div></div>`;
}

// The stolen card keeps the enemy move's name and icon, but wears
// turquoise — the colour of theft — so the eye can track the same card
// from the enemy's intent, through the CANCELLED stamp, into your hand.
export function stolenCardHtml(inst, extraClass = '', action = '') {
  const move = MOVES[inst.moveId];
  return `<div class="card stolen-card ${extraClass}" ${action}>
    <div class="cost stolen-cost">0</div>
    <div class="cname">${move.name}</div>
    <div class="cart">${icon(move.icon, '#7df5ea')}</div>
    <div class="ctext">${moveText(move)}</div>
    <div class="stamp stolen-stamp">STOLEN</div>
    <div class="tag">0 COST · STOLEN · KEEP</div>
    <div class="ctype">THEIR MOVE</div></div>`;
}

function intentHtml(enemy) {
  const b = G.battle;
  if (!enemy.intent) {
    // After a steal the original card stays on display, stamped and
    // struck through — same name, same icon, now in your hand instead.
    const gone = enemy.lastStolenMove ? MOVES[enemy.lastStolenMove] : null;
    return `<div class="intent-col">
      <div class="intent-label cancelled-label">ENEMY'S NEXT MOVE — CANCELLED</div>
      <div class="card intent enemy-${enemy.color} cancelled">
        <div class="cname">${gone ? gone.name : '—'}</div>
        <div class="cart">${icon(gone ? gone.icon : 'skull', '#9aa3c7')}</div>
        <div class="ctext">${gone ? moveText(gone) : '<b>—</b>'}</div>
        <div class="stamp cancel-stamp">✕ CANCELLED</div>
        <div class="ctype">STOLEN — IT'S IN YOUR HAND</div></div>
      <div class="steal-preview safe">⚠ ${gone && gone.dmg ? gone.dmg * (gone.hits || 1) : 0} → 0 ✓</div>
      </div>`;
  }
  const move = MOVES[enemy.intent];
  const cost = stealCost();
  const canSteal = !b.stoleThisTurn && b.energy >= cost && !b.over;
  return `<div class="intent-col">
    <div class="intent-label">⚠ ENEMY'S NEXT MOVE</div>
    <div class="card intent enemy-${enemy.color}">
      <div class="cost">${cost}</div>
      <div class="cname">${move.name}</div>
      <div class="cart">${icon(move.icon, '#ffd9d2')}</div>
      <div class="ctext">${moveText(move)}</div>
      <div class="ctype">THEIR MOVE · STEALABLE</div></div>
    <button class="steal-btn" data-action="steal" data-uid="${enemy.uid}" ${canSteal ? '' : 'disabled'}>
      ✦ STEAL · ${cost}⚡</button>
    <div class="steal-preview">${b.stoleThisTurn
      ? 'One theft per turn.'
      : `Cancel ${move.name}. Take it as a 0-cost card.`}</div>
  </div>`;
}

function fighterHtml(name, kind, color, hp, maxHp, statuses, block, anchorId, extra = '') {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="fighter ${extra}" id="anchor-${anchorId}">
    <div class="portrait">${portrait(kind, color, 214, 233)}</div>
    <div class="fname">${name}</div>
    <div class="hpbar ${anchorId === 'player' ? 'player' : ''}">
      <div class="fill" style="width:${pct}%"></div>
      <div class="hptext">♥ ${Math.max(0, hp)} / ${maxHp}</div></div>
    <div class="badges">${statusBadges(statuses, block)}</div></div>`;
}

function battleHtml() {
  const b = G.battle;
  const run = G.run;
  const enemies = b.enemies.map((enemy) => `
    <div class="enemy-unit" style="${b.enemies.length > 1 ? 'transform:scale(.86);transform-origin:bottom right' : ''}">
      ${enemy.hp > 0 ? intentHtml(enemy) : '<div class="intent-col"></div>'}
      <div data-action="target" data-uid="${enemy.uid}" style="cursor:pointer"
        class="${b.targetUid === enemy.uid && enemy.hp > 0 ? 'target-ring' : ''}">
        ${fighterHtml(enemy.name, enemy.kind, enemy.color, enemy.hp, enemy.maxHp,
          enemy.statuses, enemy.block, 'enemy-' + enemy.uid, enemy.hp <= 0 ? 'dead' : '')}
      </div></div>`).join('');
  const hand = b.hand.map((inst) => {
    const cost = inst.stolen ? 0 : cardDef(inst).cost;
    const playable = b.energy >= cost && !b.over;
    const cls = `${playable ? 'playable' : 'unaffordable'} ${inst.uid === G.lastStolenUid ? 'highlight' : ''}`;
    const action = `data-action="play" data-uid="${inst.uid}" title="Click to play"`;
    return inst.stolen ? stolenCardHtml(inst, cls, action) : playerCardHtml(inst, cls, action);
  }).join('');
  const incoming = incomingDamage();
  const single = b.enemies.length === 1;
  const stolenFrom = b.enemies.find((e) => e.lastStolenMove);
  const stolenName = stolenFrom ? MOVES[stolenFrom.lastStolenMove].name : 'MOVE';
  // Persistent red-to-teal transfer trail: from the cancelled intent
  // card down into the raised stolen card in hand. A settled state,
  // not an animation frame, so the causality reads in a still image.
  const trail = b.stoleThisTurn && single ? `<svg class="transfer-trail" viewBox="0 0 1280 666" aria-hidden="true">
      <defs><linearGradient id="trailGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff5c4a"/><stop offset=".55" stop-color="#ffb03a"/>
        <stop offset="1" stop-color="#19d3c5"/></linearGradient></defs>
      <path d="M802 382 C 712 402, 758 464, 902 408" fill="none" stroke="url(#trailGrad)"
        stroke-width="9" stroke-linecap="round" stroke-dasharray="1 19" opacity=".95"/>
      <path d="M802 382 C 712 402, 758 464, 902 408" fill="none" stroke="url(#trailGrad)"
        stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
      <circle cx="908" cy="404" r="10" fill="#19d3c5" opacity=".9"/>
      <circle cx="908" cy="404" r="4.5" fill="#ffffff"/></svg>` : '';
  return `<div class="battle">
    ${b.stoleThisTurn
      ? `<div class="stolen-banner">✦ ${stolenName} STOLEN ✦<span>Cancelled — now in your hand for 0⚡</span></div>`
      : '<div class="hook-banner">Steal their next move. <span>Play it for free.</span></div>'}
    <div class="turn-banner">${b.nodeType === 'boss' ? '☠ FINAL BOSS ☠' : b.nodeType === 'elite' ? 'ELITE FIGHT' : 'BATTLE'}
      · TURN ${b.turn} · STOLEN THIS FIGHT: ${b.stealsThisFight}</div>
    ${trail}
    <div class="arena ${single ? 'single' : 'multi'} ${b.stoleThisTurn ? 'stole' : ''}">
      ${backdrop()}
      <div class="player-unit">
        <div class="incoming ${incoming > 0 ? 'danger' : 'safe'}">${incoming > 0
          ? `⚠ INCOMING ${incoming}` : '✓ INCOMING 0'}</div>
        ${fighterHtml('THE THIEF (YOU)', 'thief', 'blue', run.hp, run.maxHp, b.statuses, b.block, 'player')}
      </div>
      ${enemies}
    </div>
    <div class="hand-zone">
      <div class="energy-orb"><div class="enum">${b.energy}/3</div><div class="elabel">⚡ ENERGY</div></div>
      <div class="pile"><div class="pnum">${b.drawPile.length}</div><div class="plabel">DRAW<br>PILE</div></div>
      <div class="hand">${hand || '<div class="subtitle">No cards in hand</div>'}</div>
      <div class="pile"><div class="pnum">${b.discard.length}</div><div class="plabel">DISCARD</div></div>
      <button class="btn end-turn" data-action="end-turn">END<br>TURN ▸</button>
    </div></div>`;
}

const NODE_ICONS = { battle: '⚔', elite: '☠', rest: '♨', shop: '$', event: '?', treasure: '◆', boss: '♛' };
const NODE_LABELS = { battle: 'BATTLE', elite: 'ELITE', rest: 'REST', shop: 'SHOP', event: 'EVENT', treasure: 'TREASURE', boss: 'BOSS' };

function deckCounts() {
  const counts = {};
  for (const card of G.run.deck) {
    const key = CARDS[card.id].name + (card.up ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

const NODE_REWARDS = {
  battle: 'card reward', elite: 'RELIC drop', rest: 'heal / upgrade',
  shop: 'buy · remove', event: 'unknown ?', treasure: 'relic + gold',
  boss: 'THE VAULT KING',
};

function sidebarHtml() {
  const run = G.run;
  // Featured relics show their real effect; the rest stay as named chips.
  const featured = run.relics.slice(0, 2).map((id) => `
    <div class="relic-feature">
      <div class="relic-chip">${RELICS[id].glyph}</div>
      <div><div class="rname">${RELICS[id].name}</div>
      <div class="rtext">${RELICS[id].text}</div></div></div>`).join('');
  const rest = run.relics.slice(2).map((id) => `
    <div class="relic-big" title="${RELICS[id].text}">
      <div class="relic-chip">${RELICS[id].glyph}</div>
      <div class="rname">${RELICS[id].name}</div></div>`).join('');
  const relics = run.relics.length
    ? featured + (rest ? `<div class="relic-row">${rest}</div>` : '')
    : '<div class="stat-line">No relics yet — beat an ELITE ☠</div>';
  const byType = { ATTACK: 0, SKILL: 0, POWER: 0 };
  for (const card of run.deck) byType[CARDS[card.id].type]++;
  const deck = deckCounts().map(([name, n]) =>
    `<span class="deck-mini">${n}× ${name}</span>`).join('');
  const next = availableNodes().map((node) =>
    `<span class="next-chip">${NODE_ICONS[node.type]} ${NODE_LABELS[node.type]} — ${NODE_REWARDS[node.type]}</span>`).join('');
  return `<aside class="sidebar">
    <h3>YOUR BUILD</h3>
    <div class="stat-line">♥ HP <b>${run.hp}/${run.maxHp}</b> · 🪙 <b>${run.gold}</b> gold</div>
    <h3>RELICS · ${run.relics.length}</h3>${relics}
    <h3>DECK · ${run.deck.length} CARDS</h3>
    <div class="deck-comp"><span class="comp atk">⚔ ${byType.ATTACK} ATTACK</span>
      <span class="comp skl">🛡 ${byType.SKILL} SKILL</span>
      <span class="comp pow">✦ ${byType.POWER} POWER</span></div>
    <div class="deck-grid">${deck}</div>
    <h3>NEXT — PICK A ROUTE</h3><div class="next-row">${next || '—'}</div>
    <h3>HEIST RECORD</h3>
    <div class="stat-line">✦ MOVES STOLEN: <b>${run.steals}</b></div>
    <div class="stat-line">Battles won: <b>${run.battlesWon}</b> · Gold pocketed: <b>${run.goldStolen}</b></div>
  </aside>`;
}

function mapHtml() {
  const available = new Set(availableNodes().map((n) => n.id));
  const taken = new Set();
  for (let i = 0; i + 1 < G.run.path.length; i++) {
    taken.add(`${G.run.path[i]}>${G.run.path[i + 1]}`);
  }
  const edges = G.map.nodes.flatMap((node) => node.next.map((nextId) => {
    const target = G.map.nodes[nextId];
    const trail = taken.has(`${node.id}>${nextId}`);
    const open = node.id === G.run.nodeId && available.has(nextId);
    return `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
      stroke="${trail ? '#ffd75e' : open ? '#19d3c5' : '#3a3f6e'}"
      stroke-width="${trail ? 7 : open ? 6 : 3}"
      stroke-dasharray="${trail ? '' : open ? '2 9' : '7 8'}"
      stroke-linecap="round" opacity="${trail || open ? 1 : .5}"/>`;
  })).join('');
  // Combat nodes wear the actual enemy portraits as medallions — iron
  // frames for regulars, gold for elites, an oversized crown frame for
  // the Vault King — so the map itself proves the bestiary's breadth.
  // The portrait is chosen deterministically from the node id.
  const nodeFace = (node) => {
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      const pool = node.type === 'boss' ? ['vaultKing']
        : node.type === 'elite' ? ELITE_ENEMIES : NORMAL_ENEMIES;
      const foe = ENEMIES[pool[node.id % pool.length]];
      return `<div class="nportrait">${portrait(foe.kind, foe.color, 76, 83)}</div>`;
    }
    return `<div class="nicon">${NODE_ICONS[node.type]}</div>`;
  };
  const nodes = G.map.nodes.map((node) => {
    const state = node.id === G.run.nodeId ? 'current'
      : available.has(node.id) ? 'available'
      : node.done ? 'done' : 'future';
    const action = available.has(node.id) ? `data-action="node" data-uid="${node.id}"` : '';
    return `<div class="node ${node.type} ${state}" style="left:${node.x}px;top:${node.y}px" ${action}
      title="${NODE_LABELS[node.type]} — ${NODE_REWARDS[node.type]}">
      ${nodeFace(node)}
      <div class="nlabel">${NODE_LABELS[node.type]}</div>
      ${node.done && node.id !== G.run.nodeId ? '<div class="ncheck">✓</div>' : ''}
      ${state === 'available' ? '<div class="ntag">GO ▸</div>' : ''}
      ${state === 'current' ? '<div class="ntag here">YOU</div>' : ''}</div>`;
  }).join('');
  return `<div class="map-wrap"><div class="map-main">
    <div class="map-title">THE GILDED VAULT — CHOOSE YOUR ROUTE</div>
    <div class="map-sub"><span class="lg trail">━ path taken</span> ·
      <span class="lg open">● reachable now</span> ·
      <span class="lg future">● ahead</span> — Elites ☠ drop relics, the Vault King ♛ waits at the top.</div>
    <div class="map-board"><svg class="edges" viewBox="0 0 820 560">${edges}</svg>${nodes}</div>
  </div>${sidebarHtml()}</div>`;
}

function rewardHtml() {
  const r = G.reward;
  const choices = r.choices.map((id) => playerCardHtml({ id, up: false },
    'choice-card', `data-action="reward" data-id="${id}"`)).join('');
  return `<div class="panel">
    <div class="big-title" style="font-size:52px">VICTORY!</div>
    <div class="subtitle">Loot: <b style="color:#ffd75e">🪙 ${r.gold} gold</b>
      ${r.relic ? `· Relic: <b style="color:#ffd75e">${RELICS[r.relic].glyph} ${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : ''}
      · Moves stolen this run: ${G.run.steals}</div>
    <div class="subtitle">Choose a card for your deck:</div>
    <div class="choice-row">${choices}</div>
    <button class="btn ghost" data-action="reward" data-id="">SKIP — keep the deck lean</button>
  </div>`;
}

function shopHtml() {
  const shop = G.shop;
  const cards = shop.cards.map((item, i) => `<div class="shop-item">
    ${playerCardHtml({ id: item.id, up: false }, item.sold ? 'unaffordable' : 'choice-card',
      item.sold ? '' : `data-action="buy-card" data-uid="${i}"`)}
    <div class="price">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  const relic = shop.relic ? `<div class="choice-box" style="width:300px"
      ${shop.relic.sold ? '' : 'data-action="buy-relic"'}>
      <div class="cicon">${RELICS[shop.relic.id].glyph}</div>
      <h3>${RELICS[shop.relic.id].name}</h3><p>${RELICS[shop.relic.id].text}</p>
      <div class="price">${shop.relic.sold ? 'SOLD' : `🪙 ${shop.relic.price}`}</div></div>` : '';
  return `<div class="panel">
    <div class="big-title" style="font-size:48px">THE FENCE'S SHOP</div>
    <div class="subtitle">You have <b style="color:#ffd75e">🪙 ${G.run.gold} gold</b>. Click to buy.</div>
    <div class="choice-row">${cards}${relic}</div>
    <div class="choice-row">
      <button class="btn ghost" data-action="shop-remove" ${shop.removed || G.run.gold < shop.removePrice ? 'disabled' : ''}>
        REMOVE A CARD · 🪙 ${shop.removePrice}${shop.removed ? ' (done)' : ''}</button>
      <button class="btn" data-action="to-map">LEAVE SHOP ▸</button>
    </div></div>`;
}

function deckPickHtml(action, filter) {
  return `<div class="deck-list">${G.run.deck.filter(filter).map((card) =>
    `<button class="deck-pick" data-action="${action}" data-uid="${card.uid}">
      ${CARDS[card.id].name}${card.up ? '+' : ''} (${cardDef(card).cost}⚡)</button>`).join('')}</div>`;
}

function restHtml() {
  return `<div class="panel">
    <div class="big-title" style="font-size:48px">♨ REST SITE</div>
    <div class="subtitle">A cold fire, a whetstone, a moment to breathe. HP ${G.run.hp}/${G.run.maxHp}.</div>
    <div class="choice-row">
      <div class="choice-box" data-action="rest-heal"><div class="cicon">♥</div>
        <h3>REST</h3><p>Heal 30% of max HP (${Math.round(G.run.maxHp * 0.3)} HP).</p></div>
      <div class="choice-box" data-action="rest-upgrade-screen"><div class="cicon">⚒</div>
        <h3>UPGRADE</h3><p>Hone one card in your deck — bigger numbers, same cost.</p></div>
    </div></div>`;
}

function eventHtml() {
  const ev = G.event;
  const choices = ev.choices.map((choice, i) => `<div class="choice-box"
    data-action="event-choice" data-uid="${i}"><h3>${choice.label}</h3></div>`).join('');
  return `<div class="panel">
    <div style="font-size:72px">${ev.icon}</div>
    <div class="big-title" style="font-size:46px">${ev.title}</div>
    <div class="subtitle" style="max-width:820px">${ev.body}</div>
    <div class="choice-row">${choices}</div></div>`;
}

function messageHtml() {
  return `<div class="panel">
    <div class="big-title" style="font-size:44px;max-width:1000px">${G.message}</div>
    <div class="subtitle">HP ${G.run.hp}/${G.run.maxHp} · 🪙 ${G.run.gold} gold · Moves stolen: ${G.run.steals}</div>
    <button class="btn" data-action="to-map">CONTINUE ▸</button></div>`;
}

function endHtml(won) {
  const run = G.run;
  const route = run.path.map((id) => NODE_LABELS[G.map.nodes[id].type]).join(' → ');
  if (!won) {
    return `<div class="panel" style="gap:14px">
      <div class="big-title">THE HEIST FAILS</div>
      <div class="subtitle">The vault guards drag you out. The moves you stole fade like smoke.</div>
      <div class="subtitle">✦ Moves stolen: <b style="color:#ffd75e">${run.steals}</b> ·
        Battles won: ${run.battlesWon} · Gold pocketed: ${run.goldStolen}</div>
      <div class="route-line">Your route: <b>${route}</b></div>
      <button class="btn" data-action="new-run">↻ NEW RUN — new seed, new vault</button>
    </div>`;
  }
  // The victory receipt: defeated boss still on stage, the actual
  // finishing blow, and the run's real numbers.
  const blow = G.finalBlow;
  const killCard = blow && blow.stolen && blow.moveId
    ? stolenCardHtml({ moveId: blow.moveId, color: blow.enemyColor }, 'highlight payoff-card') : '';
  const stats = [
    ['✦ MOVES STOLEN', run.steals], ['⚔ BATTLES WON', run.battlesWon],
    ['🪙 GOLD POCKETED', run.goldStolen], ['♥ HP LEFT', `${run.hp}/${run.maxHp}`],
    ['🂠 DECK', `${run.deck.length} cards`], ['♛ RELICS', run.relics.length],
    ['↻ TURNS', run.turns], ['🪙 GOLD HELD', run.gold],
  ].map(([label, value]) =>
    `<div class="receipt-stat"><span>${label}</span><b>${value}</b></div>`).join('');
  return `<div class="panel payoff" style="gap:10px">
    <div class="big-title" style="font-size:56px">☠ BOSS DEFEATED ☠</div>
    <div class="subtitle" style="font-size:29px;color:#ffd75e">${blow && blow.stolen
      ? 'FINISHED WITH THE BOSS\'S OWN MOVE' : 'THE VAULT IS YOURS'}</div>
    <div class="payoff-stage">
      <div class="fighter defeated-boss">
        ${portrait(blow ? blow.enemyKind : 'king', blow ? blow.enemyColor : 'gold', 264, 287)}
        <div class="fname">${blow ? blow.enemyName : 'THE VAULT KING'}</div>
        <div class="hpbar"><div class="fill" style="width:0%"></div>
          <div class="hptext">♥ 0 / ${blow ? blow.enemyMaxHp : 150}</div></div>
      </div>
      ${killCard}
      <div class="receipt">
        <div class="receipt-head">✦ THE HEIST RECEIPT ✦</div>
        ${blow ? `<div class="receipt-blow"><div>FINAL BLOW<br>
          <b>${blow.moveName || 'your own card'}${blow.stolen ? ' · STOLEN' : ''}</b></div>
          <span class="receipt-dmg">${blow.dmg} DMG</span></div>` : ''}
        ${blow && blow.returnToSender
          ? '<div class="receipt-rts">RETURN TO SENDER <b>+5 GOLD</b></div>' : ''}
        <div class="receipt-grid">${stats}</div>
      </div>
    </div>
    <div class="route-line">Your route: <b>${route}</b></div>
    <button class="btn" data-action="new-run">↻ NEW RUN — new seed, new vault</button>
  </div>`;
}

function titleHtml() {
  const demoIntent = `<div class="card intent enemy-red" style="transform:rotate(-3deg)">
    <div class="cost">1</div><div class="cname">INFERNO</div>
    <div class="cart">${icon('inferno', '#ffd9d2')}</div>
    <div class="ctext"><b>18</b> DAMAGE</div><div class="ctype">ENEMY'S NEXT MOVE</div></div>`;
  const demoStolen = stolenCardHtml({ moveId: 'inferno', color: 'red' }, 'demo-stolen');
  return `<div class="panel" style="gap:10px;padding:16px 60px">
    <div class="big-title" style="font-size:50px">STEAL THEIR MOVE</div>
    <div class="subtitle" style="font-size:27px;color:#fff3cf">Steal their next move.
      <b style="color:#19d3c5">Play it for free.</b></div>
    <div style="display:flex;gap:26px;align-items:center">
      <div class="fighter">${portrait('thief', 'blue', 150, 163)}<div class="fname">YOU, THE THIEF</div></div>
      <div style="text-align:center;transform:scale(.8);margin:-26px 0">${demoIntent}
        <button class="steal-btn" data-action="new-run" style="margin-top:12px">✦ STEAL · 1⚡</button></div>
      <div class="title-arrow">➜</div>
      <div style="transform:scale(1.18) rotate(3deg)">${demoStolen}</div>
      <div class="fighter">${portrait('warden', 'red', 150, 163)}<div class="fname">CINDER WARDEN</div></div>
    </div>
    <div class="help-box" style="font-size:16.5px;padding:14px 24px"><b>How to play:</b> climb the branching vault map (battles, elites, shops,
      rest sites, events) to the Vault King. Each turn: 3⚡ Energy, draw 5. Click cards to play them,
      click an enemy to target it. <b>STEAL</b> (1⚡, once per turn) cancels the enemy's intent and puts
      that card in your hand — free this combat. Hit an enemy with its own move for +5 gold
      (<b>RETURN TO SENDER</b>). Keys: 1–9 play card · S steal · Enter end turn.</div>
    <button class="btn" data-action="new-run" style="font-size:24px;padding:13px 42px">▶ START THE HEIST</button>
  </div>`;
}

function topbarHtml() {
  if (!G.run) {
    return `<div class="logo">STEAL THEIR MOVE<small>TAKE THEIR ATTACK · PLAY IT BACK</small></div>
      <div class="spacer"></div><div class="stat">A roguelike deckbuilder heist</div>`;
  }
  const run = G.run;
  const relics = run.relics.map((id) =>
    `<div class="relic-chip" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].glyph}</div>`).join('');
  return `<div class="logo">STEAL THEIR MOVE<small>TAKE THEIR ATTACK · PLAY IT BACK</small></div>
    <div class="stat">♥ <span>${run.hp}/${run.maxHp}</span></div>
    <div class="stat">🪙 <span>${run.gold}</span></div>
    <div class="stat">🂠 Deck <span>${run.deck.length}</span></div>
    <div class="stat">✦ Stolen <span>${run.steals}</span></div>
    <div class="spacer"></div>
    <div class="relicbar">${relics}</div>
    <button class="btn ghost" data-action="new-run" style="padding:7px 16px;font-size:16px">↻ NEW RUN</button>`;
}

export function render() {
  $('#topbar').innerHTML = topbarHtml();
  const screens = {
    title: titleHtml, map: mapHtml, battle: battleHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml,
    treasure: messageHtml, message: messageHtml,
    victory: () => endHtml(true), defeat: () => endHtml(false),
    restUpgrade: () => `<div class="panel">
      <div class="big-title" style="font-size:44px">CHOOSE A CARD TO UPGRADE</div>
      ${deckPickHtml('rest-upgrade', (c) => !c.up)}</div>`,
    removeCard: () => `<div class="panel">
      <div class="big-title" style="font-size:44px">REMOVE A CARD</div>
      <div class="subtitle">${G.message || 'Thinner decks draw their best cards more often.'}</div>
      ${deckPickHtml('remove-card', () => true)}
      <button class="btn ghost" data-action="remove-cancel">CANCEL</button></div>`,
  };
  $('#screen').innerHTML = (screens[G.screen] || titleHtml)();
}

export function installUiHooks() {
  ui.render = render;
  ui.toast = toast;
  ui.floatNum = floatNum;
  ui.shake = shake;
}
