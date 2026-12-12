// Bestiary of the drowned apiary: each foe has a readable intent pattern the player plans around.
// Move kinds: attack (dmg x hits), block, buff (gain Fervor), debuff (status on player), venom (on player).
export const ENEMIES = {
  aphid:   { name: 'Aphid Brute', art: 'aphid', hp: [20, 26], color: '#7fae4c', pattern: [
    { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'block', amt: 8 }] },
  wasp:    { name: 'Wasp Duelist', art: 'wasp', hp: [26, 33], color: '#e8a91c', pattern: [
    { kind: 'attack', dmg: 7 }, { kind: 'buff', amt: 2 }, { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'attack', dmg: 9 }] },
  spider:  { name: 'Weaver Spider', art: 'spider', hp: [29, 36], color: '#8a6bb8', pattern: [
    { kind: 'debuff', status: 'dulled', amt: 2 }, { kind: 'attack', dmg: 7 }, { kind: 'venom', amt: 3 }, { kind: 'attack', dmg: 9 }] },
  beetle:  { name: 'Bulwark Beetle', art: 'beetle', hp: [40, 48], color: '#4c7a8a', pattern: [
    { kind: 'block', amt: 14 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'buff', amt: 2 }] },
  moth:    { name: 'Moth Oracle', art: 'moth', hp: [24, 30], color: '#c9b8e8', pattern: [
    { kind: 'debuff', status: 'exposed', amt: 2 }, { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'block', amt: 10 }, { kind: 'attack', dmg: 11 }] },
  ant:     { name: 'Legion Ant', art: 'ant', hp: [17, 22], color: '#b85c38', pattern: [
    { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 3 }, { kind: 'buff', amt: 1 }] },
  hornet:  { name: 'Hornet Lancer', art: 'hornet', hp: [33, 40], color: '#d94f30', pattern: [
    { kind: 'attack', dmg: 12 }, { kind: 'block', amt: 8 }, { kind: 'attack', dmg: 8, hits: 2 }] },
  snail:   { name: 'Glass Snail', art: 'snail', hp: [45, 54], color: '#6bb8a8', pattern: [
    { kind: 'block', amt: 18 }, { kind: 'attack', dmg: 9 }, { kind: 'venom', amt: 4 }, { kind: 'attack', dmg: 9, hits: 2 }] },
  mantis:  { name: 'Mantis Reaper', art: 'mantis', hp: [50, 58], color: '#4caf6d', elite: true, pattern: [
    { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'buff', amt: 2 }, { kind: 'attack', dmg: 17 }, { kind: 'debuff', status: 'dulled', amt: 2 }] },
  scarab:  { name: 'Scarab Warlord', art: 'scarab', hp: [72, 82], color: '#c9971c', elite: true, pattern: [
    { kind: 'block', amt: 20 }, { kind: 'attack', dmg: 14 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'buff', amt: 3 }] },
  hollowQueen: { name: 'The Hollow Queen', art: 'queen', hp: [148, 148], color: '#e8c832', boss: true, pattern: [
    { kind: 'attack', dmg: 11, hits: 2 }, { kind: 'debuff', status: 'exposed', amt: 2 },
    { kind: 'attack', dmg: 20 }, { kind: 'block', amt: 24 },
    { kind: 'venom', amt: 5 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'buff', amt: 3 }] },
};

const EARLY = [['aphid'], ['wasp'], ['ant', 'ant'], ['aphid', 'ant'], ['spider']];
const MID = [['wasp', 'aphid'], ['beetle'], ['moth', 'ant'], ['hornet'], ['spider', 'aphid'], ['snail'], ['wasp', 'wasp']];
const LATE = [['hornet', 'moth'], ['beetle', 'wasp'], ['snail', 'spider'], ['hornet', 'hornet'], ['moth', 'beetle'], ['ant', 'ant', 'ant']];

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['hollowQueen'];
  if (kind === 'elite') return [rng.pick(['mantis', 'scarab'])];
  const table = floor <= 3 ? EARLY : floor <= 7 ? MID : LATE;
  return [...rng.pick(table)];
}

export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = def.boss ? 1 : 1 + Math.max(0, floor - 1) * 0.035;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    id, name: def.name, art: def.art, color: def.color, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, venom: 0, exposed: 0, dulled: 0, fervor: 0,
    pattern: def.pattern, moveIndex: rng.int(0, def.pattern.length - 1), intent: null, dead: false,
  };
}

// Damage an enemy intent will deal right now (Fervor and Dulled already applied), for the intent bubble.
export function intentDamage(enemy) {
  const m = enemy.intent;
  if (!m || m.kind !== 'attack') return 0;
  let per = m.dmg + enemy.fervor;
  if (enemy.dulled > 0) per = Math.floor(per * 0.75);
  return per * (m.hits || 1);
}

export function intentLabel(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    let per = m.dmg + enemy.fervor;
    if (enemy.dulled > 0) per = Math.floor(per * 0.75);
    return `⚔ ${per}${m.hits > 1 ? `×${m.hits}` : ''}`;
  }
  if (m.kind === 'block') return `🛡 ${m.amt}`;
  if (m.kind === 'buff') return `▲ Fervor +${m.amt}`;
  if (m.kind === 'venom') return `☠ Venom ${m.amt}`;
  if (m.kind === 'debuff') return m.status === 'exposed' ? `◎ Exposed ${m.amt}` : `☾ Dulled ${m.amt}`;
  return '?';
}
export function intentClass(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  return m.kind === 'attack' ? 'intent-attack' : m.kind === 'block' ? 'intent-block' : 'intent-buff';
}
