// Deterministic screenshot scenes behind ?shot=combat|map|reward|boss. Each stages a real run
// through the game's own rules and state, dressed to the rich mid-run moment a player reaches.
import { createCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';
import { availableNodes, mapNode } from './map.js';
import { createRun, gainRelic } from './run.js';

function richRun() {
  const run = createRun('amber-comb-42');
  run.hp = 58; run.maxHp = 84; run.gold = 187; run.floor = 6;
  run.deck.push(
    { id: 'twinBarbs', up: true }, { id: 'venomDart', up: false }, { id: 'waxWall', up: true },
    { id: 'hiveMind', up: false }, { id: 'thornedChitin', up: false }, { id: 'markPrey', up: true },
    { id: 'barbedVolley', up: false }, { id: 'smokeVeil', up: false },
  );
  gainRelic(run, 'waxSigil'); gainRelic(run, 'amberLens'); gainRelic(run, 'honeyFlask');
  run.potions = ['tonic', 'vial'];
  return run;
}

function stageCombat(app) {
  const run = richRun();
  const combat = createCombat(run, 'combat');
  combat.enemies = ['wasp', 'spider', 'beetle'].map((id) => spawnEnemy(run.rng, id, 6));
  const [wasp, spider, beetle] = combat.enemies;
  wasp.hp = 21; wasp.venom = 4; wasp.exposed = 2; wasp.intent = { kind: 'attack', dmg: 6, hits: 2 };
  spider.hp = 33; spider.intent = { kind: 'venom', amt: 3 };
  beetle.hp = 44; beetle.block = 14; beetle.fervor = 2; beetle.intent = { kind: 'attack', dmg: 12 };
  combat.hand = [
    { id: 'twinBarbs', up: true }, { id: 'venomDart', up: false }, { id: 'waxWall', up: true },
    { id: 'hiveMind', up: false }, { id: 'markPrey', up: true }, { id: 'queensDecree', up: false },
  ];
  combat.drawPile = run.deck.slice(0, 9).map((c) => ({ ...c }));
  combat.discardPile = run.deck.slice(0, 4).map((c) => ({ ...c }));
  combat.exhaustPile = [{ id: 'secondWind', up: false }];
  combat.energy = 3; combat.block = 11; combat.fervor = 1; combat.turn = 3;
  combat.powers = [{ kind: 'thorns', amt: 3, name: 'Thorned Chitin' }];
  combat.log = ['— Turn 3 —', 'Wasp Duelist strikes.', 'You play Wax Wall.'];
  app.run = run; app.combat = combat; app.screen = 'combat';
}

function stageMap(app) {
  const run = richRun();
  run.floor = 0;
  let guard = 0;
  while (run.floor < 6 && guard++ < 20) {
    const options = availableNodes(run);
    if (!options.length) break;
    const choice = options[Math.floor(options.length / 2)];
    const node = mapNode(run.map, choice);
    node.done = true;
    run.currentNode = choice;
    run.visited.push(choice);
    run.floor = node.row + 1;
  }
  app.run = run; app.screen = 'map';
}

function stageReward(app) {
  const run = richRun();
  gainRelic(run, 'stingerCharm');
  app.run = run;
  app.rewardTitle = '★ Elite Slain!';
  app.reward = {
    gold: 47, relic: 'stingerCharm', potion: 'elixir',
    cards: [{ id: 'swarmCall', up: false }, { id: 'royalJelly', up: false }, { id: 'executioner', up: false }],
  };
  app.screen = 'reward';
}

function stageBoss(app) {
  const run = richRun();
  run.floor = 13; run.hp = 61; run.gold = 264;
  gainRelic(run, 'stingerCharm'); gainRelic(run, 'queenVeil');
  const combat = createCombat(run, 'boss');
  const queen = combat.enemies[0];
  queen.hp = 121; queen.venom = 6; queen.exposed = 1;
  queen.intent = { kind: 'attack', dmg: 11, hits: 2 };
  const drone = spawnEnemy(run.rng, 'ant', 13);
  drone.hp = 14; drone.intent = { kind: 'attack', dmg: 4, hits: 3 };
  combat.enemies.push(drone);
  combat.hand = [
    { id: 'barbedVolley', up: true }, { id: 'amberAegis', up: false }, { id: 'corrosiveSpit', up: true },
    { id: 'goldenComb', up: false }, { id: 'sting', up: true }, { id: 'dulledDust', up: true },
  ];
  combat.drawPile = run.deck.slice(0, 7).map((c) => ({ ...c }));
  combat.discardPile = run.deck.slice(0, 6).map((c) => ({ ...c }));
  combat.energy = 3; combat.block = 16; combat.fervor = 2; combat.grace = 2; combat.turn = 5;
  combat.powers = [
    { kind: 'fervorTurn', amt: 1, name: 'Royal Jelly' },
    { kind: 'thorns', amt: 3, name: 'Thorned Chitin' },
  ];
  combat.log = ['— Turn 5 —', 'The Hollow Queen shrieks.'];
  app.run = run; app.combat = combat; app.screen = 'combat';
}

export function stageShot(app, name) {
  if (name === 'map') stageMap(app);
  else if (name === 'reward') stageReward(app);
  else if (name === 'boss') stageBoss(app);
  else stageCombat(app);
}
