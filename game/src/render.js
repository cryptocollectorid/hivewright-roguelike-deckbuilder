// Rendering: every screen of HIVEWRIGHT as HTML over the amber stage. Pure string builders —
// main.js owns state and input, and re-renders after each action.
import { cardIconSvg, creatureSvg, keeperSvg } from './art.js';
import { CARD_TYPES, POTIONS, RELICS, cardCost, cardDef, cardName, cardText } from './cards.js';
import { canPlay } from './combat.js';
import { intentClass, intentLabel } from './enemies.js';
import { MAP_COLS, MAP_ROWS, NODE_META, availableNodes } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TYPE_ART_BG = {
  attack: 'linear-gradient(160deg,#e86a4a,#8a2418)',
  skill: 'linear-gradient(160deg,#3fae9c,#14524a)',
  power: 'linear-gradient(160deg,#9c6bd8,#46206e)',
};

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const classes = ['card', `rarity-${def.rarity}`];
  if (opts.unplayable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  if (opts.pickable) classes.push('pickable');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  return `<div class="${classes.join(' ')}"${style}${action} role="button" aria-label="${esc(cardName(inst))}">
    <div class="card-cost">${cardCost(inst)}</div>
    <div class="card-name">${esc(cardName(inst))}</div>
    <div class="card-art" style="background:${TYPE_ART_BG[def.type]}">${cardIconSvg(def.icon)}</div>
    <div class="card-type">${CARD_TYPES[def.type].toUpperCase()} · ${def.rarity.toUpperCase()}</div>
    <div class="card-text">${esc(cardText(inst))}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

function statusChips(fighter, isPlayer, combat) {
  const chips = [];
  if (fighter.venom > 0) chips.push(`<span class="status-chip venom" title="Venom: takes this damage each turn, then it fades by 1">☠ Venom ${fighter.venom}</span>`);
  if (fighter.exposed > 0) chips.push(`<span class="status-chip exposed" title="Exposed: takes 50% more attack damage">◎ Exposed ${fighter.exposed}</span>`);
  if (fighter.dulled > 0) chips.push(`<span class="status-chip dulled" title="Dulled: deals 25% less attack damage">☾ Dulled ${fighter.dulled}</span>`);
  if (fighter.fervor > 0) chips.push(`<span class="status-chip fervor" title="Fervor: +damage on every attack hit">▲ Fervor ${fighter.fervor}</span>`);
  if (isPlayer && fighter.grace > 0) chips.push(`<span class="status-chip grace" title="Grace: +Block from every Block card">✿ Grace ${fighter.grace}</span>`);
  if (isPlayer && combat) for (const p of combat.powers) chips.push(`<span class="status-chip power">◆ ${esc(p.name)}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function topBarHtml(app) {
  const run = app.run;
  if (!run) return '';
  const relics = run.relics.map((id) =>
    `<div class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion-slot full ${app.armedPotion === i ? 'armed' : ''}" data-action="potion" data-index="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</button>`
    : '<div class="potion-slot" title="Empty potion slot">·</div>').join('');
  return `<div id="topbar">
    <span class="brand">HIVEWRIGHT</span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="pill gold">⬣ ${run.gold} gold</span>
    <span class="pill floor">Floor ${Math.max(1, run.floor)}/${MAP_ROWS + 1}</span>
    <div class="relic-row">${relics}</div>
    <span class="spacer"></span>
    ${potions}
    <button class="top-btn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="top-btn" data-action="help">? Help</button>
    <button class="top-btn" data-action="mute">${app.muted ? '♪ Off' : '♪ On'}</button>
  </div>`;
}

export function titleHtml(app) {
  return `<div class="screen title-screen">
    <div class="game-title">HIVEWRIGHT</div>
    <div class="game-subtitle">A roguelike deckbuilder of the drowned apiary — climb 13 floors, dethrone the Hollow Queen.</div>
    <div class="title-keeper">${keeperSvg()}</div>
    <button class="big-btn" data-action="start">▶ Start the Climb</button>
    <div class="seed-row"><label for="seed-input">Run seed</label>
      <input id="seed-input" value="${esc(app.seed)}" maxlength="40" spellcheck="false">
      <button class="ghost-btn" data-action="random-seed">⚅ Random</button></div>
    <div class="title-help"><b>How to play:</b> pick a glowing room on the map. In combat, click a card
      (or press <b>1–9</b>), then click an enemy to strike it. <b>Honey</b> is your energy — the amber orb.
      Enemy <b>intent bubbles</b> show exactly what they will do next: block the big hits, race the buffs.
      Win cards, relics and gold; rest to heal or upgrade; spend at shops. Death ends the run.</div>
  </div>`;
}

function nodePos(row, col) {
  return { x: 7 + col * (86 / (MAP_COLS - 1)), y: 96 - row * (92 / MAP_ROWS) };
}

export function mapHtml(app) {
  const run = app.run;
  const available = new Set(availableNodes(run));
  let lines = '';
  for (const node of run.map.nodes.values()) {
    const a = nodePos(node.row, node.col);
    for (const nextKey of node.next) {
      const [r, c] = nextKey.split(',').map(Number);
      const b = nodePos(r, c);
      const traveled = run.visited.includes(`${node.row},${node.col}`) && run.visited.includes(nextKey);
      const open = run.currentNode === `${node.row},${node.col}` && available.has(nextKey);
      lines += `<line x1="${a.x * 12.08}" y1="${a.y * 5.2}" x2="${b.x * 12.08}" y2="${b.y * 5.2}"
        stroke="${traveled ? '#ffd94d' : open ? '#ffe9a3' : 'rgba(200,230,220,.4)'}"
        stroke-width="${traveled || open ? 5 : 3}" stroke-dasharray="${traveled ? '0' : '7 7'}" stroke-linecap="round"/>`;
    }
  }
  let nodes = '';
  for (const node of run.map.nodes.values()) {
    const k = `${node.row},${node.col}`;
    const pos = nodePos(node.row, node.col);
    const meta = NODE_META[node.type];
    const cls = ['map-node', meta.cls];
    if (node.done) cls.push('done');
    if (run.currentNode === k) cls.push('current');
    if (available.has(k)) cls.push('available');
    nodes += `<div class="${cls.join(' ')}" style="left:${pos.x}%;top:${pos.y}%"
      ${available.has(k) ? `data-action="node" data-index="${k}" role="button"` : ''}
      title="${meta.label} — floor ${node.row + 1}">${meta.icon}</div>`;
  }
  return `<div class="screen">
    <div class="map-head"><h2>The Road Up the Apiary</h2>
      <p>Choose a glowing room. Every road ends at the Hollow Queen ♛ — plan your rests and shops.</p></div>
    <div class="map-wrap"><svg class="map-lines" viewBox="0 0 1208 520" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="map-legend">
      <span><b>⚔</b> Combat</span><span><b>★</b> Elite</span><span><b>?</b> Event</span>
      <span><b>☾</b> Rest</span><span><b>◈</b> Shop</span><span><b>♛</b> Boss</span>
    </div>
  </div>`;
}

export function combatHtml(app) {
  const { run, combat } = app;
  const targeting = app.selectedCard !== null || app.armedPotion !== null;
  const enemies = combat.enemies.map((enemy, i) => {
    const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${enemy.dead ? 'dead' : ''} ${targeting && !enemy.dead ? 'targetable' : ''} ${app.flash.has(enemy) ? 'hit-flash' : ''}"
        data-action="enemy" data-index="${i}">
      ${enemy.dead ? '' : `<div class="intent-bubble ${intentClass(enemy)}" title="Intent: what this enemy will do on its turn">${intentLabel(enemy)}<span class="intent-caption">INTENT</span></div>`}
      ${creatureSvg(enemy.art, enemy.color)}
      <div class="fighter-name">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}</div>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div>
        <div class="hp-text">♥ ${enemy.hp}/${enemy.maxHp}</div></div>
      ${enemy.block > 0 ? `<div class="block-chip">🛡 Block ${enemy.block}</div>` : ''}
      ${statusChips(enemy, false)}
    </div>`;
  }).join('');
  const n = combat.hand.length;
  const hand = combat.hand.map((inst, i) => {
    const spread = n > 1 ? (i - (n - 1) / 2) : 0;
    const rot = spread * 4.2;
    const lift = Math.abs(spread) * Math.abs(spread) * 3.2;
    return cardHtml(inst, {
      action: 'card', index: i, key: i + 1,
      unplayable: !canPlay(combat, inst), selected: app.selectedCard === i,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${20 + i}`,
    });
  }).join('');
  const log = combat.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('');
  const fx = app.fx.map((f) =>
    `<div class="float-num ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</div>`).join('');
  return `<div class="screen combat-screen">
    ${targeting ? '<div class="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
    <div class="combat-log">${log}</div>
    <div class="battlefield">
      <div class="keeper-zone">
        ${keeperSvg()}
        <div class="fighter-name">The Hivewright</div>
        <div class="hp-bar"><div class="hp-fill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
          <div class="hp-text">♥ ${run.hp}/${run.maxHp}</div></div>
        ${combat.block > 0 ? `<div class="block-chip">🛡 Block ${combat.block}</div>` : ''}
        ${statusChips(combat, true, combat)}
      </div>
      <div class="enemy-row">${enemies}</div>
    </div>
    <div class="hand-zone">
      <div class="energy-orb" title="Honey: your energy. Cards cost Honey to play.">
        <div><div class="energy-num">${combat.energy}/${combat.maxEnergy}</div><div class="energy-label">HONEY</div></div>
      </div>
      <div class="pile draw-pile" title="Draw pile"><div><span class="pile-count">${combat.drawPile.length}</span>DRAW</div></div>
      <div class="pile discard-pile" title="Discard pile"><div><span class="pile-count">${combat.discardPile.length}</span> DISCARD</div></div>
      <div class="pile exhaust-pile" title="Exhausted cards are gone for this combat"><div><span class="pile-count">${combat.exhaustPile.length}</span> EXHAUST</div></div>
      <div class="hand">${hand}</div>
      <button class="end-turn" data-action="end-turn">End Turn ▶<small>Space / E</small></button>
    </div>
    ${app.banner ? `<div class="combat-banner">${esc(app.banner)}</div>` : ''}
    <div class="fx-layer">${fx}</div>
  </div>`;
}

export function rewardHtml(app) {
  const { reward } = app;
  const gains = [`<span class="gain-chip">⬣ <b>+${reward.gold} gold</b></span>`];
  if (reward.relic) gains.push(`<span class="gain-chip">${RELICS[reward.relic].icon} Relic: <b>${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}</span>`);
  if (reward.potion) gains.push(`<span class="gain-chip">${POTIONS[reward.potion].icon} Potion: <b>${esc(POTIONS[reward.potion].name)}</b></span>`);
  const cards = reward.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', index: i, pickable: true })).join('');
  return `<div class="screen panel-screen">
    <div class="panel-title">${app.rewardTitle || 'Victory!'}</div>
    <div class="panel-sub">The swarm settles. Choose a card to add to your deck — or skip to keep it lean.</div>
    <div class="reward-gains">${gains.join('')}</div>
    <div class="card-row">${cards}</div>
    <div style="margin-top:26px"><button class="ghost-btn" data-action="reward-skip">Skip card →</button></div>
  </div>`;
}

export function shopHtml(app) {
  const { run, shop } = app;
  const items = shop.cards.map((item, i) => {
    const cant = run.gold < item.price;
    return `<div class="shop-item ${item.sold ? 'sold' : ''} ${cant ? 'cant' : ''}">
      ${cardHtml(item.inst, { action: item.sold ? '' : 'shop-card', index: i, pickable: !item.sold })}
      <div class="price-tag">${item.sold ? 'SOLD' : `⬣ ${item.price}`}</div></div>`;
  }).join('');
  const relic = shop.relic
    ? `<div class="service-card"><h3>${RELICS[shop.relic.id].icon} ${esc(RELICS[shop.relic.id].name)}</h3>
        <p>${esc(RELICS[shop.relic.id].text)}</p>
        <button class="ghost-btn" data-action="shop-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
        ${shop.relic.sold ? 'Sold' : `Buy · ⬣ ${shop.relic.price}`}</button></div>`
    : '';
  const potion = `<div class="service-card"><h3>${POTIONS[shop.potion.id].icon} ${esc(POTIONS[shop.potion.id].name)}</h3>
      <p>${esc(POTIONS[shop.potion.id].text)}</p>
      <button class="ghost-btn" data-action="shop-potion" ${shop.potion.sold || run.gold < shop.potion.price ? 'disabled' : ''}>
      ${shop.potion.sold ? 'Sold' : `Buy · ⬣ ${shop.potion.price}`}</button></div>`;
  const remove = `<div class="service-card"><h3>✂ Card Removal</h3>
      <p>The merchant eats one card from your deck. A lean deck draws its best cards more often.</p>
      <button class="ghost-btn" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
      ${shop.removed ? 'Used' : `Remove · ⬣ ${shop.removePrice}`}</button></div>`;
  return `<div class="screen panel-screen">
    <div class="panel-title">◈ The Comb Merchant</div>
    <div class="panel-sub">"Cards for coin, keeper. You have ⬣ ${run.gold} gold."</div>
    <div class="shop-grid">${items}</div>
    <div class="shop-side">${relic}${potion}${remove}</div>
    <div style="margin-top:20px"><button class="big-btn" data-action="leave">Leave Shop →</button></div>
  </div>`;
}

export function restHtml(app) {
  const { run } = app;
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="screen panel-screen">
    <div class="panel-title">☾ A Quiet Hollow</div>
    <div class="panel-sub">Warm wax, soft humming. The swarm rests — choose how to spend the calm.</div>
    <div class="choice-list">
      <button class="choice-btn" data-action="rest-heal">🍯 Feast on honey<small>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</small></button>
      <button class="choice-btn" data-action="rest-upgrade">⬆ Sharpen a card<small>Upgrade one card in your deck, permanently</small></button>
      <button class="choice-btn" data-action="rest-gold">⬣ Scavenge the hollow<small>Gain 45 gold, heal nothing</small></button>
    </div>
  </div>`;
}

export function eventHtml(app) {
  const { event, eventResult } = app;
  if (eventResult) {
    return `<div class="screen panel-screen">
      <div class="panel-title">${esc(event.title)}</div>
      <div class="panel-sub" style="font-size:23px">${esc(eventResult)}</div>
      <button class="big-btn" data-action="leave">Continue →</button>
    </div>`;
  }
  const choices = event.choices.map((c, i) =>
    `<button class="choice-btn" data-action="event-choice" data-index="${i}">${esc(c.label)}<small>${esc(c.hint)}</small></button>`).join('');
  return `<div class="screen panel-screen">
    <div class="panel-title">? ${esc(event.title)}</div>
    <div class="panel-sub" style="font-size:22px">${esc(event.text)}</div>
    <div class="choice-list">${choices}</div>
  </div>`;
}

export function pickCardHtml(app) {
  const cards = app.run.deck.map((inst, i) =>
    cardHtml(inst, { action: 'pick-card', index: i, pickable: true })).join('');
  return `<div class="screen panel-screen">
    <div class="panel-title">${esc(app.pickTitle)}</div>
    <div class="panel-sub">${esc(app.pickSub)}</div>
    <div class="deck-grid">${cards}</div>
    <div style="margin-top:16px"><button class="ghost-btn" data-action="pick-cancel">← Back</button></div>
  </div>`;
}

export function endHtml(app) {
  const { run, won, score } = app;
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<div class="screen end-screen">
    <div class="end-title ${won ? '' : 'lost'}">${won ? '♛ THE HIVE IS YOURS' : '☠ THE SWARM FALLS SILENT'}</div>
    <div class="panel-sub" style="font-size:22px">${won
      ? 'The Hollow Queen crumbles to wax and dust. A new queen rises — you.'
      : `Your run ends on floor ${run.floor}, seed “${esc(run.seed)}”. The apiary keeps what it catches.`}</div>
    <div class="end-stats">
      <div class="stat-box"><div class="stat-num">${score}</div><div class="stat-label">SCORE</div></div>
      <div class="stat-box"><div class="stat-num">${run.floor}/${MAP_ROWS + 1}</div><div class="stat-label">FLOOR</div></div>
      <div class="stat-box"><div class="stat-num">${run.combatsWon}</div><div class="stat-label">COMBATS WON</div></div>
      <div class="stat-box"><div class="stat-num">${run.deck.length}</div><div class="stat-label">DECK SIZE</div></div>
      <div class="stat-box"><div class="stat-num">${run.relics.length}</div><div class="stat-label">RELICS</div></div>
      <div class="stat-box"><div class="stat-num">${mins}m</div><div class="stat-label">TIME</div></div>
    </div>
    <button class="big-btn" data-action="again">↻ New Run</button>
    <div class="seed-row">Seed <b>${esc(run.seed)}</b> — share it to replay this exact road.</div>
  </div>`;
}

export function overlayHtml(app) {
  if (!app.overlay) return '';
  if (app.overlay === 'deck') {
    const cards = app.run.deck.map((inst) => cardHtml(inst)).join('');
    return `<div class="overlay"><div class="panel-title">Your Deck (${app.run.deck.length})</div>
      <div class="panel-sub">Seed “${esc(app.run.seed)}” · floor ${app.run.floor} · ${app.run.relics.length} relics</div>
      <div class="deck-grid">${cards}</div>
      <div style="margin-top:16px"><button class="big-btn" data-action="close-overlay">Close (Esc)</button></div></div>`;
  }
  return `<div class="overlay"><div class="panel-title">How to Play</div>
    <div class="help-grid" style="margin-top:18px">
      <div><b>Goal.</b> Climb the branching map and defeat the Hollow Queen on floor ${MAP_ROWS + 1}. Death ends the run.</div>
      <div><b>Combat.</b> Each turn: draw 5, gain 3 Honey. Click a card (or press 1–9); attacks then ask for a target.</div>
      <div><b>Intents.</b> The bubble over each enemy is its next move — ⚔ damage, 🛡 block, ▲ buff, ☠ venom. Plan around it.</div>
      <div><b>Block</b> absorbs damage, then fades at your next turn. <b>Exposed</b> +50% damage taken, <b>Dulled</b> −25% dealt.</div>
      <div><b>Venom</b> ticks every turn and fades by 1. <b>Fervor</b> adds damage to every hit; <b>Grace</b> adds Block.</div>
      <div><b>Deckbuilding.</b> After fights pick 1 of 3 cards (or skip). Elites and the boss drop relics. Shops sell and remove cards.</div>
      <div><b>Rest sites</b> heal 30% or upgrade a card (+). Events are gambles with readable stakes.</div>
      <div><b>Keys.</b> 1–9 play/select · Space/E end turn · Esc cancel/close · D deck · M mute.</div>
    </div>
    <div style="margin-top:24px"><button class="big-btn" data-action="close-overlay">Close (Esc)</button></div></div>`;
}

export function renderApp(app) {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, pick: pickCardHtml, end: endHtml,
  };
  const screen = (screens[app.screen] || titleHtml)(app);
  return `${app.screen === 'title' ? '' : topBarHtml(app)}${screen}${overlayHtml(app)}`;
}
