// The card pool of HIVEWRIGHT: attacks, skills and powers of the hive, plus relics and potions.
// A card instance is { id, up } where up means the upgraded (+) version.
export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// e = effect numbers; eu = upgraded overrides merged over e.
export const CARDS = {
  sting:        { name: 'Sting', cost: 1, type: 'attack', rarity: 'starter', icon: 'sting', e: { dmg: 7 }, eu: { dmg: 10 } },
  chitinGuard:  { name: 'Chitin Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', e: { block: 6 }, eu: { block: 9 } },
  forage:       { name: 'Forage', cost: 1, type: 'skill', rarity: 'starter', icon: 'wing', e: { draw: 2 }, eu: { draw: 3 } },
  rallyDance:   { name: 'Rally Dance', cost: 1, type: 'skill', rarity: 'starter', icon: 'dance', e: { fervor: 1, block: 3 }, eu: { fervor: 2, block: 5 } },

  twinBarbs:    { name: 'Twin Barbs', cost: 1, type: 'attack', rarity: 'common', icon: 'barbs', e: { dmg: 5, hits: 2 }, eu: { dmg: 6, hits: 2 } },
  heavyMandible:{ name: 'Heavy Mandible', cost: 2, type: 'attack', rarity: 'common', icon: 'jaw', e: { dmg: 15 }, eu: { dmg: 19 } },
  venomDart:    { name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common', icon: 'drop', e: { dmg: 3, venom: 3 }, eu: { dmg: 4, venom: 5 } },
  sweepingWing: { name: 'Sweeping Wing', cost: 1, type: 'attack', rarity: 'common', icon: 'wing', e: { dmg: 6, aoe: 1 }, eu: { dmg: 9, aoe: 1 } },
  nectarSlash:  { name: 'Nectar Slash', cost: 1, type: 'attack', rarity: 'common', icon: 'sting', e: { dmg: 7, heal: 2 }, eu: { dmg: 9, heal: 3 } },
  waxWall:      { name: 'Wax Wall', cost: 1, type: 'skill', rarity: 'common', icon: 'wall', e: { block: 10 }, eu: { block: 13 } },
  sidestep:     { name: 'Sidestep', cost: 1, type: 'skill', rarity: 'common', icon: 'wing', e: { block: 5, draw: 1 }, eu: { block: 7, draw: 1 } },
  markPrey:     { name: 'Mark Prey', cost: 0, type: 'skill', rarity: 'common', icon: 'eye', e: { exposed: 2 }, eu: { exposed: 3 } },
  dulledDust:   { name: 'Dulled Dust', cost: 1, type: 'skill', rarity: 'common', icon: 'dust', e: { dulled: 2, aoe: 1 }, eu: { dulled: 3, aoe: 1 } },
  honeyDraught: { name: 'Honey Draught', cost: 1, type: 'skill', rarity: 'common', icon: 'jar', e: { heal: 7, exhaust: 1 }, eu: { heal: 11, exhaust: 1 } },
  quickJab:     { name: 'Quick Jab', cost: 0, type: 'attack', rarity: 'common', icon: 'sting', e: { dmg: 5 }, eu: { dmg: 7 } },
  braceComb:    { name: 'Brace the Comb', cost: 2, type: 'skill', rarity: 'common', icon: 'wall', e: { block: 16 }, eu: { block: 20 } },

  royalJelly:   { name: 'Royal Jelly', cost: 2, type: 'power', rarity: 'uncommon', icon: 'crown', e: { power: 'fervorTurn' }, eu: { cost: 1, power: 'fervorTurn' } },
  thornedChitin:{ name: 'Thorned Chitin', cost: 1, type: 'power', rarity: 'uncommon', icon: 'thorn', e: { power: 'thorns', amt: 3 }, eu: { power: 'thorns', amt: 5 } },
  waxenHeart:   { name: 'Waxen Heart', cost: 2, type: 'power', rarity: 'uncommon', icon: 'heart', e: { power: 'blockTurn', amt: 4 }, eu: { power: 'blockTurn', amt: 6 } },
  venomGlands:  { name: 'Venom Glands', cost: 1, type: 'power', rarity: 'uncommon', icon: 'drop', e: { power: 'venomHit', amt: 1 }, eu: { power: 'venomHit', amt: 2 } },
  hiveMind:     { name: 'Hive Mind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'eye', e: { draw: 3 }, eu: { draw: 4 } },
  secondWind:   { name: 'Second Wind', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'wing', e: { energy: 1, draw: 1, exhaust: 1 }, eu: { energy: 2, draw: 1, exhaust: 1 } },
  barbedVolley: { name: 'Barbed Volley', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'barbs', e: { dmg: 6, hits: 3 }, eu: { dmg: 7, hits: 3 } },
  corrosiveSpit:{ name: 'Corrosive Spit', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'drop', e: { venom: 6 }, eu: { venom: 9 } },
  smokeVeil:    { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'dust', e: { block: 6, grace: 1 }, eu: { block: 8, grace: 2 } },
  frenzyDance:  { name: 'Frenzy Dance', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'dance', e: { fervor: 2, selfDmg: 2 }, eu: { fervor: 3, selfDmg: 2 } },
  guardDrone:   { name: 'Guard Drone', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'jaw', e: { dmg: 8, block: 6 }, eu: { dmg: 10, block: 8 } },
  pollenBurst:  { name: 'Pollen Burst', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'dust', e: { dmg: 9, aoe: 1, dulled: 1 }, eu: { dmg: 12, aoe: 1, dulled: 2 } },
  deepRoots:    { name: 'Deep Roots', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'heart', e: { block: 7, heal: 3 }, eu: { block: 10, heal: 4 } },

  queensDecree: { name: "Queen's Decree", cost: 2, type: 'attack', rarity: 'rare', icon: 'crown', e: { dmg: 18, exposed: 2 }, eu: { dmg: 24, exposed: 3 } },
  swarmCall:    { name: 'Swarm Call', cost: 3, type: 'attack', rarity: 'rare', icon: 'swarm', e: { dmg: 5, hits: 2, aoe: 1 }, eu: { dmg: 6, hits: 2, aoe: 1 } },
  goldenComb:   { name: 'Golden Comb', cost: 0, type: 'skill', rarity: 'rare', icon: 'jar', e: { energy: 2, draw: 2, exhaust: 1 }, eu: { energy: 2, draw: 3, exhaust: 1 } },
  metamorphosis:{ name: 'Metamorphosis', cost: 2, type: 'skill', rarity: 'rare', icon: 'heart', e: { heal: 14, fervor: 2, grace: 1, exhaust: 1 }, eu: { heal: 18, fervor: 3, grace: 2, exhaust: 1 } },
  thousandStings:{ name: 'Thousand Stings', cost: 2, type: 'power', rarity: 'rare', icon: 'swarm', e: { power: 'stingTurn', amt: 6 }, eu: { power: 'stingTurn', amt: 9 } },
  amberAegis:   { name: 'Amber Aegis', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield', e: { block: 20, draw: 1 }, eu: { block: 26, draw: 1 } },
  executioner:  { name: 'Executioner Wasp', cost: 2, type: 'attack', rarity: 'rare', icon: 'jaw', e: { dmg: 10, venom: 4, exposed: 1 }, eu: { dmg: 13, venom: 6, exposed: 2 } },
  eternalHive:  { name: 'Eternal Hive', cost: 3, type: 'power', rarity: 'rare', icon: 'crown', e: { power: 'drawTurn', amt: 1 }, eu: { cost: 2, power: 'drawTurn', amt: 1 } },
};

export function cardDef(inst) { return CARDS[inst.id]; }
export function cardEffect(inst) {
  const def = CARDS[inst.id];
  return inst.up ? { ...def.e, ...def.eu } : { ...def.e };
}
export function cardCost(inst) {
  const e = cardEffect(inst);
  return e.cost !== undefined ? e.cost : CARDS[inst.id].cost;
}
export function cardName(inst) { return CARDS[inst.id].name + (inst.up ? '+' : ''); }
export function needsTarget(inst) {
  const def = CARDS[inst.id];
  const e = cardEffect(inst);
  return def.type === 'attack' && !e.aoe;
}

const POWER_TEXT = {
  fervorTurn: () => 'At the start of your turn, gain 1 Fervor.',
  thorns: (a) => `When hit, deal ${a} damage back.`,
  blockTurn: (a) => `At the start of your turn, gain ${a} Block.`,
  venomHit: (a) => `Your attacks apply ${a} extra Venom.`,
  stingTurn: (a) => `At the end of your turn, deal ${a} damage to ALL enemies.`,
  drawTurn: (a) => `Draw ${a} extra card each turn.`,
};

// Human-readable rules text generated from the numbers, so text can never drift from effect.
export function cardText(inst) {
  const e = cardEffect(inst);
  const parts = [];
  if (e.dmg) parts.push(`Deal ${e.dmg}${e.hits > 1 ? ` damage ${e.hits} times` : ' damage'}${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.block) parts.push(`Gain ${e.block} Block.`);
  if (e.venom) parts.push(`Apply ${e.venom} Venom${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.exposed) parts.push(`Apply ${e.exposed} Exposed${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.dulled) parts.push(`Apply ${e.dulled} Dulled${e.aoe ? ' to ALL enemies' : ''}.`);
  if (e.fervor) parts.push(`Gain ${e.fervor} Fervor.`);
  if (e.grace) parts.push(`Gain ${e.grace} Grace.`);
  if (e.draw) parts.push(`Draw ${e.draw} card${e.draw > 1 ? 's' : ''}.`);
  if (e.energy) parts.push(`Gain ${e.energy} Honey.`);
  if (e.heal) parts.push(`Heal ${e.heal} HP.`);
  if (e.selfDmg) parts.push(`Lose ${e.selfDmg} HP.`);
  if (e.power) parts.push(POWER_TEXT[e.power](e.amt || 1));
  if (e.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'sting', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'chitinGuard', up: false });
  deck.push({ id: 'forage', up: false }, { id: 'rallyDance', up: false });
  return deck;
}

export function rewardPool(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}
export function rollRewardCards(rng, elite = false) {
  const picks = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const roll = rng.next();
    const rarity = elite
      ? (roll < 0.45 ? 'rare' : roll < 0.85 ? 'uncommon' : 'common')
      : (roll < 0.12 ? 'rare' : roll < 0.48 ? 'uncommon' : 'common');
    let id = rng.pick(rewardPool(rarity));
    let guard = 0;
    while (used.has(id) && guard++ < 20) id = rng.pick(rewardPool(rarity));
    used.add(id);
    picks.push({ id, up: false });
  }
  return picks;
}

export const RELICS = {
  waxSigil:    { name: 'Wax Sigil', icon: '◈', text: 'Start each combat with 8 Block.' },
  honeyFlask:  { name: 'Honey Flask', icon: '⬣', text: 'Heal 6 HP after each combat.' },
  droneBell:   { name: 'Drone Bell', icon: '♪', text: 'Draw 1 extra card on turn 1.' },
  amberLens:   { name: 'Amber Lens', icon: '◎', text: 'Enemies start combat with 1 Exposed.' },
  gildedComb:  { name: 'Gilded Comb', icon: '▦', text: 'Gain 40% more gold.' },
  stingerCharm:{ name: 'Stinger Charm', icon: '†', text: 'Start each combat with 1 Fervor.' },
  pollenPouch: { name: 'Pollen Pouch', icon: '✿', text: 'Start each combat with 1 extra Honey.' },
  thornBrooch: { name: 'Thorn Brooch', icon: '✦', text: 'When hit, deal 2 damage back.' },
  queenVeil:   { name: "Queen's Veil", icon: '♛', text: 'Gain 2 Grace at combat start.' },
  smoker:      { name: 'Old Smoker', icon: '☁', text: 'Enemies start combat with 2 Dulled.' },
  luckyDrone:  { name: 'Lucky Drone', icon: '⚅', text: 'Card rewards offer a 4th card.' },
  heartwood:   { name: 'Heartwood Idol', icon: '♥', text: '+12 Max HP. Heal 12 now.' },
};
export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

export const POTIONS = {
  tonic:  { name: 'Honey Tonic', icon: '⬣', text: 'Heal 14 HP.', targeted: false },
  vial:   { name: 'Sting Vial', icon: '†', text: 'Deal 16 damage to an enemy.', targeted: true },
  elixir: { name: 'Amber Elixir', icon: '◆', text: 'Gain 2 Honey and draw 2.', targeted: false },
  salve:  { name: 'Wax Salve', icon: '◈', text: 'Gain 16 Block.', targeted: false },
};
