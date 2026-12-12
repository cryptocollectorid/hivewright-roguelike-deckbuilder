// Seeded random number generation: every run is reproducible from its seed word.
export function hashSeed(text) {
  let h = 2166136261;
  const s = String(text || 'hivewright');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function makeRng(seedText) {
  let state = hashSeed(seedText) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    shuffle(list) {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample(list, n) { return this.shuffle(list).slice(0, n); },
  };
}

export function randomSeedWord(rng) {
  const a = ['amber', 'clover', 'dusk', 'fern', 'gold', 'heather', 'juniper', 'linden', 'marigold', 'nettle', 'orchard', 'poppy', 'quince', 'rowan', 'saffron', 'thistle', 'verbena', 'willow'];
  const b = ['comb', 'drone', 'field', 'grove', 'hive', 'meadow', 'nectar', 'pollen', 'queen', 'smoke', 'swarm', 'wax', 'wing'];
  return `${rng.pick(a)}-${rng.pick(b)}-${rng.int(10, 99)}`;
}
