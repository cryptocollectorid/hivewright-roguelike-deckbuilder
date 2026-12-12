// HIVEWRIGHT entry point: owns app state, input (mouse + keyboard), screen flow and sound cues.
// All rules live in combat.js / run.js / map.js; all drawing lives in render.js / art.js.
import { isMuted, setMuted, sfx } from './audio.js';
import { POTIONS, cardName, needsTarget } from './cards.js';
import { createCombat, endTurn, playCard, usePotion } from './combat.js';
import { mapNode } from './map.js';
import { renderApp } from './render.js';
import { makeRng, randomSeedWord } from './rng.js';
import { claimPotion, combatRewards, createRun, gainRelic, makeShop, rollEvent, runScore } from './run.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const app = {
  screen: 'title', seed: params.get('seed') || randomSeedWord(makeRng(String(Date.now()))),
  run: null, combat: null, reward: null, rewardTitle: '', shop: null,
  event: null, eventResult: '', overlay: null,
  selectedCard: null, armedPotion: null, pickMode: null, pickTitle: '', pickSub: '', pickReturn: 'map',
  fx: [], flash: new Set(), banner: '', locked: false, won: false, score: 0, muted: false,
};
window.__hivewright = app;

const stage = document.getElementById('stage');
const status = document.getElementById('status');

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function render() {
  app.muted = isMuted();
  stage.innerHTML = renderApp(app);
  status.textContent = app.screen === 'combat' && app.combat
    ? `Turn ${app.combat.turn}. Honey ${app.combat.energy} of ${app.combat.maxEnergy}. HP ${app.run.hp} of ${app.run.maxHp}.`
    : `HIVEWRIGHT — ${app.screen} screen.`;
  if (app.fx.length) {
    const shown = app.fx;
    setTimeout(() => {
      if (app.fx === shown) app.fx = [];
      stage.querySelectorAll('.float-num').forEach((el) => el.remove());
    }, 1250);
  }
}

// Turn combat fx records into floating numbers positioned over the right fighter.
function drainFx() {
  const combat = app.combat;
  if (!combat) return;
  app.flash = new Set();
  const floats = [];
  combat.fx.forEach((f, i) => {
    const jitter = (i % 3) * 2.2;
    const enemyX = f.who ? 58 + combat.enemies.indexOf(f.who) * 15.5 : 14;
    if (f.type === 'dmg') {
      app.flash.add(f.who);
      floats.push({ text: f.blocked && f.amt === 0 ? 'BLOCKED' : `-${f.amt}`, cls: f.amt === 0 ? 'blocked' : '', x: enemyX + jitter, y: 30 + jitter });
      sfx.hit();
    } else if (f.type === 'venom') { floats.push({ text: `☠ -${f.amt}`, cls: 'heal', x: enemyX, y: 26 }); sfx.venom(); }
    else if (f.type === 'pdmg') { floats.push({ text: f.blocked && f.amt === 0 ? 'BLOCKED' : `-${f.amt}`, cls: 'hurt', x: 13 + jitter, y: 34 }); if (f.amt) sfx.hurt(); else sfx.block(); }
    else if (f.type === 'heal') { floats.push({ text: `+${f.amt} HP`, cls: 'heal', x: 13, y: 30 }); sfx.heal(); }
    else if (f.type === 'block') { floats.push({ text: `🛡 +${f.amt}`, cls: 'blocked', x: 13, y: 42 }); sfx.block(); }
    else if (f.type === 'eblock') floats.push({ text: `🛡 +${f.amt}`, cls: 'blocked', x: enemyX, y: 34 });
    else if (f.type === 'status') floats.push({ text: f.text, cls: 'status', x: enemyX, y: 22 });
    else if (f.type === 'pstatus') floats.push({ text: f.text, cls: 'status', x: 13, y: 24 });
    else if (f.type === 'note') floats.push({ text: f.text, cls: 'status', x: 42, y: 20 + jitter });
    else if (f.type === 'death') { floats.push({ text: 'SLAIN', cls: '', x: enemyX, y: 36 }); sfx.death(); }
  });
  combat.fx = [];
  app.fx = floats.slice(-9);
}

function startRun(seed) {
  app.run = createRun(seed || app.seed);
  app.seed = app.run.seed;
  app.combat = null; app.overlay = null; app.selectedCard = null; app.armedPotion = null;
  app.screen = 'map';
  sfx.relic();
  render();
}

function enterNode(key) {
  const run = app.run;
  const node = mapNode(run.map, key);
  if (!node) return;
  node.done = true;
  run.currentNode = key;
  run.visited.push(key);
  run.floor = node.row + 1;
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    app.combat = createCombat(run, node.type);
    app.screen = 'combat';
    app.banner = node.type === 'boss' ? '♛ THE HOLLOW QUEEN' : node.type === 'elite' ? '★ ELITE' : '';
    if (app.banner) setTimeout(() => { app.banner = ''; if (app.screen === 'combat') render(); }, 1300);
  } else if (node.type === 'shop') { app.shop = makeShop(run); app.screen = 'shop'; }
  else if (node.type === 'rest') app.screen = 'rest';
  else { app.event = rollEvent(run); app.eventResult = ''; app.screen = 'event'; }
  render();
}

function finishCombat() {
  const { run, combat } = app;
  app.selectedCard = null; app.armedPotion = null;
  if (!combat.won) {
    app.won = false;
    app.score = runScore(run, false);
    app.screen = 'end';
    sfx.defeat();
    render();
    return;
  }
  run.combatsWon++;
  run.kills += combat.enemies.length;
  if (combat.kind === 'boss') {
    app.won = true;
    app.score = runScore(run, true);
    app.screen = 'end';
    sfx.victory();
    render();
    return;
  }
  app.reward = combatRewards(run, combat.kind);
  app.rewardTitle = combat.kind === 'elite' ? '★ Elite Slain!' : 'Victory!';
  if (app.reward.relic) { gainRelic(run, app.reward.relic); sfx.relic(); }
  if (app.reward.potion) claimPotion(run, app.reward.potion);
  sfx.gold();
  app.screen = 'reward';
  render();
}

function afterCombatAction() {
  drainFx();
  render();
  if (app.combat && app.combat.over && !app.locked) {
    app.locked = true;
    app.banner = app.combat.won ? 'VICTORY!' : 'YOU FALL…';
    render();
    setTimeout(() => { app.locked = false; app.banner = ''; finishCombat(); }, 1250);
  }
}

function tryPlayCard(index, targetIndex) {
  const inst = app.combat.hand[index];
  if (!inst) return;
  if (needsTarget(inst) && targetIndex === undefined) {
    app.selectedCard = app.selectedCard === index ? null : index;
    app.armedPotion = null;
    sfx.click();
    render();
    return;
  }
  const target = targetIndex ?? app.combat.enemies.findIndex((e) => !e.dead);
  if (playCard(app.run, app.combat, index, target)) {
    app.run.cardsPlayed++;
    app.selectedCard = null;
    sfx.play();
    afterCombatAction();
  } else {
    sfx.click();
  }
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    startRun(input && input.value.trim() ? input.value.trim() : app.seed);
  },
  'random-seed'() { app.seed = randomSeedWord(makeRng(String(Date.now() + Math.random()))); sfx.draw(); render(); },
  again() { app.screen = 'title'; app.seed = randomSeedWord(makeRng(String(Date.now()))); render(); },
  node(el) { if (!app.locked) enterNode(el.dataset.index); },
  card(el) { if (!app.locked) tryPlayCard(Number(el.dataset.index)); },
  enemy(el) {
    if (app.locked || app.screen !== 'combat') return;
    const target = Number(el.dataset.index);
    if (app.selectedCard !== null) tryPlayCard(app.selectedCard, target);
    else if (app.armedPotion !== null) {
      const slot = app.armedPotion;
      app.armedPotion = null;
      if (usePotion(app.run, app.combat, slot, target)) afterCombatAction();
    }
  },
  'end-turn'() {
    if (app.locked || app.screen !== 'combat') return;
    app.selectedCard = null; app.armedPotion = null;
    sfx.turn();
    endTurn(app.run, app.combat);
    afterCombatAction();
  },
  potion(el) {
    const slot = Number(el.dataset.index);
    const id = app.run.potions[slot];
    if (!id || app.locked) return;
    if (app.screen !== 'combat') {
      if (id === 'tonic') { app.run.potions[slot] = null; app.run.hp = Math.min(app.run.maxHp, app.run.hp + 14); sfx.heal(); render(); }
      return;
    }
    if (POTIONS[id].targeted) {
      app.armedPotion = app.armedPotion === slot ? null : slot;
      app.selectedCard = null;
      render();
    } else if (usePotion(app.run, app.combat, slot, 0)) afterCombatAction();
  },
  'reward-card'(el) {
    const inst = app.reward.cards[Number(el.dataset.index)];
    if (inst) { app.run.deck.push({ ...inst }); sfx.draw(); }
    app.screen = 'map';
    render();
  },
  'reward-skip'() { sfx.click(); app.screen = 'map'; render(); },
  'shop-card'(el) {
    const item = app.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && app.run.gold >= item.price) {
      app.run.gold -= item.price; item.sold = true;
      app.run.deck.push({ ...item.inst }); sfx.gold(); render();
    }
  },
  'shop-relic'() {
    const r = app.shop.relic;
    if (r && !r.sold && app.run.gold >= r.price) {
      app.run.gold -= r.price; r.sold = true; gainRelic(app.run, r.id); sfx.relic(); render();
    }
  },
  'shop-potion'() {
    const p = app.shop.potion;
    if (p && !p.sold && app.run.gold >= p.price && claimPotion(app.run, p.id)) {
      app.run.gold -= p.price; p.sold = true; sfx.gold(); render();
    }
  },
  'shop-remove'() {
    if (!app.shop.removed && app.run.gold >= app.shop.removePrice) {
      app.pickMode = 'remove'; app.pickReturn = 'shop';
      app.pickTitle = '✂ Choose a card to remove';
      app.pickSub = `The merchant will eat it for ⬣ ${app.shop.removePrice} gold.`;
      app.screen = 'pick'; render();
    }
  },
  'rest-heal'() {
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + Math.floor(app.run.maxHp * 0.3));
    sfx.heal(); app.screen = 'map'; render();
  },
  'rest-gold'() { app.run.gold += 45; sfx.gold(); app.screen = 'map'; render(); },
  'rest-upgrade'() {
    app.pickMode = 'upgrade'; app.pickReturn = 'rest';
    app.pickTitle = '⬆ Choose a card to upgrade';
    app.pickSub = 'Upgraded cards gain stronger numbers, permanently.';
    app.screen = 'pick'; render();
  },
  'pick-card'(el) {
    const i = Number(el.dataset.index);
    const inst = app.run.deck[i];
    if (!inst) return;
    if (app.pickMode === 'remove') {
      app.run.gold -= app.shop.removePrice;
      app.shop.removed = true;
      app.run.deck.splice(i, 1);
      sfx.gold();
      app.screen = 'shop';
    } else if (app.pickMode === 'upgrade') {
      if (inst.up) { sfx.click(); return; }
      inst.up = true;
      sfx.relic();
      app.screen = 'map';
    }
    render();
  },
  'pick-cancel'() { app.screen = app.pickReturn; render(); },
  'event-choice'(el) {
    const choice = app.event.choices[Number(el.dataset.index)];
    if (choice) { app.eventResult = choice.apply(app.run); sfx.gold(); render(); }
  },
  leave() { sfx.click(); app.screen = 'map'; render(); },
  deck() { if (app.run) { app.overlay = 'deck'; sfx.click(); render(); } },
  help() { app.overlay = 'help'; sfx.click(); render(); },
  'close-overlay'() { app.overlay = null; render(); },
  mute() { setMuted(!isMuted()); render(); },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

addEventListener('keydown', (event) => {
  if (event.target && event.target.id === 'seed-input') {
    if (event.key === 'Enter') actions.start();
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (app.overlay) actions['close-overlay']();
    else if (app.selectedCard !== null || app.armedPotion !== null) {
      app.selectedCard = null; app.armedPotion = null; render();
    }
    return;
  }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'd' && app.run) { app.overlay = app.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (app.screen === 'title' && (key === 'enter' || key === ' ')) { event.preventDefault(); actions.start(); return; }
  if (app.screen !== 'combat' || app.locked || app.overlay) return;
  if (key === ' ' || key === 'e') { event.preventDefault(); actions['end-turn'](); return; }
  const num = Number(key);
  if (num >= 1 && num <= 9 && app.combat.hand[num - 1]) tryPlayCard(num - 1);
});

if (params.get('shot')) stageShot(app, params.get('shot'));
render();
