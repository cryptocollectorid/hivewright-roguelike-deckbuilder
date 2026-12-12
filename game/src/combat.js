// Turn-based card combat: Honey (energy), draw/discard/exhaust piles, Block, Venom, Exposed,
// Dulled, Fervor and Grace. Pure logic — the renderer only reads this state and its fx log.
import { cardCost, cardDef, cardEffect, cardName } from './cards.js';
import { encounterFor, spawnEnemy } from './enemies.js';

export function createCombat(run, kind) {
  const rng = run.rng;
  const ids = encounterFor(rng, run.floor, kind);
  const combat = {
    kind, turn: 0, over: false, won: false,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3,
    block: 0, fervor: 0, grace: 0, venom: 0, exposed: 0, dulled: 0,
    powers: [], enemies: ids.map((id) => spawnEnemy(rng, id, run.floor)),
    fx: [], log: [],
  };
  const has = (r) => run.relics.includes(r);
  if (has('waxSigil')) combat.block += 8;
  if (has('stingerCharm')) combat.fervor += 1;
  if (has('queenVeil')) combat.grace += 2;
  for (const e of combat.enemies) {
    if (has('amberLens')) e.exposed += 1;
    if (has('smoker')) e.dulled += 2;
    rollIntent(combat, e);
  }
  startPlayerTurn(run, combat, true);
  return combat;
}

function rollIntent(combat, enemy) {
  enemy.intent = enemy.pattern[enemy.moveIndex % enemy.pattern.length];
  enemy.moveIndex++;
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.fx.push({ type: 'note', text: 'Discard reshuffled' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function powerAmt(combat, kind) {
  return combat.powers.filter((p) => p.kind === kind).reduce((s, p) => s + p.amt, 0);
}

export function startPlayerTurn(run, combat, first = false) {
  combat.turn++;
  combat.block = first ? combat.block : 0;
  combat.energy = combat.maxEnergy + (first && run.relics.includes('pollenPouch') ? 1 : 0);
  if (combat.powers.some((p) => p.kind === 'fervorTurn')) combat.fervor += powerAmt(combat, 'fervorTurn') || 1;
  combat.block += powerAmt(combat, 'blockTurn');
  let draw = 5 + powerAmt(combat, 'drawTurn');
  if (first && run.relics.includes('droneBell')) draw += 1;
  drawCards(run, combat, draw);
  combat.log.push(`— Turn ${combat.turn} —`);
}

function damageEnemy(run, combat, enemy, raw, source) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  combat.fx.push({ type: 'dmg', who: enemy, amt: dmg, blocked, source });
  if (enemy.hp <= 0) {
    enemy.hp = 0; enemy.dead = true;
    combat.fx.push({ type: 'death', who: enemy });
    combat.log.push(`${enemy.name} falls.`);
  }
  return dmg;
}

function damagePlayer(run, combat, raw, attacker) {
  let dmg = raw;
  if (combat.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  combat.fx.push({ type: 'pdmg', amt: dmg, blocked });
  const thorns = powerAmt(combat, 'thorns') + (run.relics.includes('thornBrooch') ? 2 : 0);
  if (thorns > 0 && attacker && raw > 0) damageEnemy(run, combat, attacker, thorns, 'thorns');
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
  return dmg;
}

function gainBlock(combat, amt) {
  const total = amt + combat.grace;
  combat.block += total;
  combat.fx.push({ type: 'block', amt: total });
}

export function canPlay(combat, inst) {
  return !combat.over && cardCost(inst) <= combat.energy;
}

// Play hand[index] at enemies[targetIndex] (target ignored for untargeted cards). Returns true if played.
export function playCard(run, combat, index, targetIndex) {
  const inst = combat.hand[index];
  if (!inst || !canPlay(combat, inst)) return false;
  const def = cardDef(inst);
  const e = cardEffect(inst);
  combat.energy -= cardCost(inst);
  combat.hand.splice(index, 1);
  combat.log.push(`You play ${cardName(inst)}.`);
  combat.fx.push({ type: 'play', name: cardName(inst) });

  const targets = e.aoe
    ? combat.enemies.filter((en) => !en.dead)
    : [combat.enemies[targetIndex]].filter((en) => en && !en.dead);
  const fallback = combat.enemies.find((en) => !en.dead);
  const hitList = targets.length ? targets : (fallback ? [fallback] : []);

  if (e.dmg) {
    const hits = e.hits || 1;
    for (const enemy of hitList) {
      for (let h = 0; h < hits && !enemy.dead; h++) {
        let per = e.dmg + combat.fervor;
        if (combat.dulled > 0) per = Math.floor(per * 0.75);
        damageEnemy(run, combat, enemy, per, 'card');
      }
      const bonusVenom = powerAmt(combat, 'venomHit');
      if (bonusVenom && !enemy.dead) enemy.venom += bonusVenom;
    }
  }
  for (const enemy of hitList) {
    if (enemy.dead) continue;
    if (e.venom) { enemy.venom += e.venom; combat.fx.push({ type: 'status', who: enemy, text: `☠ +${e.venom}` }); }
    if (e.exposed) { enemy.exposed += e.exposed; combat.fx.push({ type: 'status', who: enemy, text: `◎ +${e.exposed}` }); }
    if (e.dulled) { enemy.dulled += e.dulled; combat.fx.push({ type: 'status', who: enemy, text: `☾ +${e.dulled}` }); }
  }
  if (e.block) gainBlock(combat, e.block);
  if (e.fervor) { combat.fervor += e.fervor; combat.fx.push({ type: 'note', text: `Fervor +${e.fervor}` }); }
  if (e.grace) { combat.grace += e.grace; combat.fx.push({ type: 'note', text: `Grace +${e.grace}` }); }
  if (e.energy) combat.energy += e.energy;
  if (e.draw) drawCards(run, combat, e.draw);
  if (e.heal) { run.hp = Math.min(run.maxHp, run.hp + e.heal); combat.fx.push({ type: 'heal', amt: e.heal }); }
  if (e.selfDmg) { run.hp -= e.selfDmg; combat.fx.push({ type: 'pdmg', amt: e.selfDmg, blocked: 0 }); if (run.hp <= 0) { run.hp = 0; combat.over = true; } }
  if (e.power) {
    combat.powers.push({ kind: e.power, amt: e.amt || 1, name: def.name });
    combat.fx.push({ type: 'note', text: `${def.name} awakens` });
  }
  if (def.type === 'power') { /* powers stay in play, not discarded */ }
  else if (e.exhaust) combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);

  checkVictory(run, combat);
  return true;
}

export function usePotion(run, combat, slot, targetIndex) {
  const id = run.potions[slot];
  if (!id || combat.over) return false;
  run.potions[slot] = null;
  if (id === 'tonic') { run.hp = Math.min(run.maxHp, run.hp + 14); combat.fx.push({ type: 'heal', amt: 14 }); }
  if (id === 'salve') gainBlock(combat, 16);
  if (id === 'elixir') { combat.energy += 2; drawCards(run, combat, 2); }
  if (id === 'vial') {
    const enemy = combat.enemies[targetIndex] && !combat.enemies[targetIndex].dead
      ? combat.enemies[targetIndex] : combat.enemies.find((en) => !en.dead);
    if (enemy) damageEnemy(run, combat, enemy, 16, 'potion');
  }
  combat.log.push('You use a potion.');
  checkVictory(run, combat);
  return true;
}

function checkVictory(run, combat) {
  if (!combat.over && combat.enemies.every((en) => en.dead)) {
    combat.over = true;
    combat.won = true;
  }
}

// End the player turn: powers tick, enemies act on their intents, statuses decay, new turn begins.
export function endTurn(run, combat) {
  if (combat.over) return;
  const sting = powerAmt(combat, 'stingTurn');
  if (sting) for (const e of combat.enemies) if (!e.dead) damageEnemy(run, combat, e, sting, 'power');
  checkVictory(run, combat);
  if (combat.over) return;

  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of combat.enemies) {
    if (enemy.dead || combat.over) continue;
    if (enemy.venom > 0) {
      enemy.hp -= enemy.venom;
      combat.fx.push({ type: 'venom', who: enemy, amt: enemy.venom });
      enemy.venom = Math.max(0, enemy.venom - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; enemy.dead = true; combat.fx.push({ type: 'death', who: enemy }); continue; }
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits && !combat.over; h++) {
        let per = m.dmg + enemy.fervor;
        if (enemy.dulled > 0) per = Math.floor(per * 0.75);
        damagePlayer(run, combat, per, enemy);
      }
      combat.log.push(`${enemy.name} strikes.`);
    } else if (m.kind === 'block') {
      enemy.block += m.amt;
      combat.fx.push({ type: 'eblock', who: enemy, amt: m.amt });
    } else if (m.kind === 'buff') {
      enemy.fervor += m.amt;
      combat.fx.push({ type: 'status', who: enemy, text: `▲ +${m.amt}` });
    } else if (m.kind === 'venom') {
      combat.venom += m.amt;
      combat.fx.push({ type: 'pstatus', text: `☠ Venom +${m.amt}` });
    } else if (m.kind === 'debuff') {
      combat[m.status] += m.amt;
      combat.fx.push({ type: 'pstatus', text: m.status === 'exposed' ? `◎ Exposed +${m.amt}` : `☾ Dulled +${m.amt}` });
    }
    if (enemy.exposed > 0) enemy.exposed--;
    if (enemy.dulled > 0) enemy.dulled--;
    if (!enemy.dead) rollIntent(combat, enemy);
  }
  checkVictory(run, combat);
  if (combat.over) return;

  if (combat.venom > 0) {
    run.hp -= combat.venom;
    combat.fx.push({ type: 'pdmg', amt: combat.venom, blocked: 0 });
    combat.venom = Math.max(0, combat.venom - 1);
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return; }
  }
  if (combat.exposed > 0) combat.exposed--;
  if (combat.dulled > 0) combat.dulled--;
  startPlayerTurn(run, combat);
}
