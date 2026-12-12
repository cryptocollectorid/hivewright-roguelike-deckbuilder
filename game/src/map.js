// The branching road through the apiary: 12 rows of rooms ending at the Hollow Queen.
// Walkers carve connected paths upward so every node shown is reachable and can reach the boss.
export const MAP_ROWS = 12;
export const MAP_COLS = 7;
export const NODE_META = {
  combat: { icon: '⚔', label: 'Combat', cls: 'node-combat' },
  elite:  { icon: '★', label: 'Elite — relic reward', cls: 'node-elite' },
  event:  { icon: '?', label: 'Event', cls: 'node-event' },
  rest:   { icon: '☾', label: 'Rest — heal or upgrade', cls: 'node-rest' },
  shop:   { icon: '◈', label: 'Shop', cls: 'node-shop' },
  boss:   { icon: '♛', label: 'The Hollow Queen', cls: 'node-boss' },
};

function nodeType(rng, row) {
  if (row === 0) return 'combat';
  if (row === MAP_ROWS - 1) return 'rest';
  const roll = rng.next();
  if (row >= 3 && roll < 0.10) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.36) return 'rest';
  if (roll < 0.46) return 'shop';
  return 'combat';
}

export function generateMap(rng) {
  const nodes = new Map(); // "row,col" -> node
  const key = (r, c) => `${r},${c}`;
  const ensure = (r, c) => {
    if (!nodes.has(key(r, c))) nodes.set(key(r, c), { row: r, col: c, type: 'combat', next: [], done: false });
    return nodes.get(key(r, c));
  };
  // Six walkers climb from the bottom row, stepping at most one column sideways.
  const homes = rng.shuffle([0, 1, 2, 4, 5, 6]);
  for (let w = 0; w < 6; w++) {
    const home = homes[w];
    let col = home;
    let prev = ensure(0, col);
    for (let row = 1; row < MAP_ROWS; row++) {
      const drift = col < home ? 1 : col > home ? -1 : 0;
      const step = rng.chance(0.45) ? drift : rng.int(-1, 1);
      col = Math.max(0, Math.min(MAP_COLS - 1, col + step));
      const node = ensure(row, col);
      if (!prev.next.includes(key(row, col))) prev.next.push(key(row, col));
      prev = node;
    }
  }
  const boss = { row: MAP_ROWS, col: 3, type: 'boss', next: [], done: false };
  nodes.set(key(MAP_ROWS, 3), boss);
  for (const node of nodes.values()) {
    if (node.row === MAP_ROWS - 1) node.next = [key(MAP_ROWS, 3)];
    else if (node.row < MAP_ROWS) node.type = nodeType(rng, node.row);
    node.next.sort();
  }
  // Guarantee at least one shop and two elites exist somewhere on the road.
  const byRow = [...nodes.values()].filter((n) => n.row >= 3 && n.row < MAP_ROWS - 1);
  const shuffled = rng.shuffle(byRow);
  if (!byRow.some((n) => n.type === 'shop') && shuffled[0]) shuffled[0].type = 'shop';
  let elites = byRow.filter((n) => n.type === 'elite').length;
  for (const n of shuffled) {
    if (elites >= 2) break;
    if (n.type === 'combat') { n.type = 'elite'; elites++; }
  }
  return { nodes, bossKey: key(MAP_ROWS, 3) };
}

export function mapNode(map, k) { return map.nodes.get(k); }
export function startNodes(map) {
  return [...map.nodes.values()].filter((n) => n.row === 0).map((n) => `${n.row},${n.col}`);
}
export function availableNodes(run) {
  if (!run.currentNode) return startNodes(run.map);
  const node = mapNode(run.map, run.currentNode);
  return node ? node.next : [];
}
