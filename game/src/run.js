// Run state and everything between fights: rewards, shop, rest sites and story events.
import { POTIONS, RELICS, rollRelic, rollRewardCards, starterDeck } from './cards.js';
import { generateMap } from './map.js';
import { makeRng } from './rng.js';

export function createRun(seedText) {
  const rng = makeRng(seedText);
  return {
    seed: seedText, rng,
    hp: 84, maxHp: 84, gold: 99, floor: 0,
    deck: starterDeck(), relics: [], potions: ['tonic', null],
    map: generateMap(rng), currentNode: null, visited: [],
    kills: 0, combatsWon: 0, cardsPlayed: 0, startedAt: Date.now(),
  };
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return null;
  run.relics.push(id);
  if (id === 'heartwood') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return RELICS[id];
}

export function combatRewards(run, kind) {
  const rng = run.rng;
  let gold = kind === 'boss' ? 120 : kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26);
  if (run.relics.includes('gildedComb')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + 4 + (run.relics.includes('honeyFlask') ? 6 : 0)); // the swarm mends you a little
  const cards = rollRewardCards(rng, kind !== 'combat');
  if (run.relics.includes('luckyDrone')) cards.push(rollRewardCards(rng, kind !== 'combat')[0]);
  const relic = kind === 'elite' || kind === 'boss' ? rollRelic(rng, run.relics) : null;
  let potion = null;
  if (rng.chance(0.35) && run.potions.includes(null)) potion = rng.pick(Object.keys(POTIONS));
  return { gold, cards, relic, potion };
}

export function claimPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot >= 0 && id) run.potions[slot] = id;
  return slot >= 0;
}

export function makeShop(run) {
  const rng = run.rng;
  const cards = rollRewardCards(rng, true).concat(rollRewardCards(rng, false)).slice(0, 5)
    .map((inst) => ({ inst, price: rng.int(45, 95), sold: false }));
  const relicId = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: rng.int(140, 190), sold: false } : null,
    potion: { id: rng.pick(Object.keys(POTIONS)), price: 42, sold: false },
    removePrice: 75, removed: false,
  };
}

export const EVENTS = [
  {
    id: 'floodedComb', title: 'The Flooded Comb',
    text: 'Rainwater has pooled in a hollow comb, and something glitters under the surface — old gold, or old teeth.',
    choices: [
      { label: 'Dive for the glitter', hint: 'Gain 70 gold, lose 6 HP', apply(run) { run.gold += 70; run.hp = Math.max(1, run.hp - 6); return 'Cold water, sharp wax — but the gold is real. +70 gold, −6 HP.'; } },
      { label: 'Drink the rainwater', hint: 'Heal 12 HP', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12); return 'It tastes of clover and sky. +12 HP.'; } },
      { label: 'Walk on', hint: 'Nothing happens', apply() { return 'The glitter keeps its secret.'; } },
    ],
  },
  {
    id: 'wanderingDrone', title: 'The Wandering Drone',
    text: 'A drone with one torn wing begs a place in your swarm. It knows every shortcut in the apiary — for a price.',
    choices: [
      { label: 'Pay 50 gold for its map', hint: 'Gain a relic', apply(run) { if (run.gold < 50) return 'Your purse is too light. The drone drifts away.'; run.gold -= 50; const r = gainRelic(run, rollRelic(run.rng, run.relics)); return r ? `It leads you to a cache: ${r.name}!` : 'The cache is empty but for dust.'; } },
      { label: 'Mend its wing', hint: 'Upgrade a random card', apply(run) { const pool = run.deck.filter((c) => !c.up); if (!pool.length) return 'Your deck already gleams.'; const c = run.rng.pick(pool); c.up = true; return 'It repays you with a lesson in the waggle-dance. A card is upgraded.'; } },
      { label: 'Refuse', hint: 'Nothing happens', apply() { return 'It watches you go, saying nothing.'; } },
    ],
  },
  {
    id: 'amberShrine', title: 'Shrine of Amber',
    text: 'Ancient bees hang suspended in amber, mid-dance, mid-song. The shrine hums when you approach.',
    choices: [
      { label: 'Offer 8 HP of blood', hint: 'Gain a relic', apply(run) { run.hp = Math.max(1, run.hp - 8); const r = gainRelic(run, rollRelic(run.rng, run.relics)); return r ? `The amber cracks. Inside: ${r.name}. −8 HP.` : 'The amber stays silent. −8 HP.'; } },
      { label: 'Pray for strength', hint: '+6 Max HP', apply(run) { run.maxHp += 6; run.hp += 6; return 'Warmth spreads through your chest. +6 Max HP.'; } },
      { label: 'Leave the dead in peace', hint: 'Nothing happens', apply() { return 'The hum fades behind you.'; } },
    ],
  },
  {
    id: 'smokeMerchant', title: 'The Smoke Merchant',
    text: 'A figure in a veil tends a brazier of sweet smoke. "Cards for coin, coin for cards, dear keeper."',
    choices: [
      { label: 'Trade a card away', hint: 'Remove a random card, gain 40 gold', apply(run) { if (run.deck.length <= 5) return 'Your deck is too lean to trade.'; const i = run.rng.int(0, run.deck.length - 1); run.deck.splice(i, 1); run.gold += 40; return 'Smoke takes the card; coin fills your palm. +40 gold.'; } },
      { label: 'Breathe the smoke', hint: 'Heal 16 HP, gain a random potion', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 16); claimPotion(run, run.rng.pick(Object.keys(POTIONS))); return 'The world softens at the edges. +16 HP.'; } },
      { label: 'Decline politely', hint: 'Nothing happens', apply() { return '"Another time, keeper."' ; } },
    ],
  },
  {
    id: 'crackedEgg', title: 'The Cracked Egg',
    text: 'A queen-cell, cracked open. Whatever hatched here left in a hurry — and left something behind.',
    choices: [
      { label: 'Search the cell', hint: 'A rare card joins your deck', apply(run) { const card = rollRewardCards(run.rng, true)[0]; run.deck.push(card); return 'Royal jelly still coats the walls. A powerful card joins your deck.'; } },
      { label: 'Eat the royal jelly', hint: 'Heal to full, lose 30 gold', apply(run) { run.gold = Math.max(0, run.gold - 30); run.hp = run.maxHp; return 'It tastes like lightning and honey. Fully healed.'; } },
      { label: 'Seal it with wax', hint: 'Gain 55 gold', apply(run) { run.gold += 55; return 'Some doors should stay shut. +55 gold from a grateful drone.'; } },
    ],
  },
];

export function rollEvent(run) { return run.rng.pick(EVENTS); }

export function runScore(run, won) {
  return run.floor * 60 + run.combatsWon * 45 + run.kills * 12 + run.gold + run.deck.length * 4 + (won ? 600 : 0);
}
