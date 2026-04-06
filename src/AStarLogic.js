const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0];

const goalPos = {};
GOAL.forEach((v, i) => { goalPos[v] = i; });

function manhattan(state) {
  let dist = 0;
  for (let i = 0; i < 9; i++) {
    const v = state[i];
    if (v === 0) continue;
    const gi = goalPos[v];
    dist += Math.abs(Math.floor(i / 3) - Math.floor(gi / 3)) + Math.abs((i % 3) - (gi % 3));
  }
  return dist;
}

function misplaced(state) {
  let count = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] !== 0 && state[i] !== GOAL[i]) count++;
  }
  return count;
}

const MOVES = [-3, 3, -1, 1];

function neighbors(state) {
  const z = state.indexOf(0);
  const result = [];
  for (const d of MOVES) {
    const ni = z + d;
    if (ni < 0 || ni > 8) continue;
    if ((d === -1 || d === 1) && Math.floor(z / 3) !== Math.floor(ni / 3)) continue;
    const next = [...state];
    [next[z], next[ni]] = [next[ni], next[z]];
    result.push(next);
  }
  return result;
}

export function solve(initialState, heuristicType) {
  const h = heuristicType === 'manhattan' ? manhattan : misplaced;
  const hName = heuristicType === 'manhattan' ? 'Manhattan' : 'Misplaced';
  const start = Date.now();

  const open = [{ state: initialState, g: 0, f: h(initialState), parent: null, nodesAtExpand: 0 }];
  const visited = new Set();
  const bestG = new Map();
  bestG.set(initialState.join(','), 0);
  let nodesExpanded = 0;

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || b.g - a.g);
    const node = open.shift();
    const key = node.state.join(',');

    if (visited.has(key)) continue;
    visited.add(key);
    nodesExpanded++;
    node.nodesAtExpand = nodesExpanded;

    if (node.state.join(',') === GOAL.join(',')) {
      const path = [];
      const logs = [];
      let cur = node;
      while (cur) {
        path.unshift(cur.state);
        if (cur.parent) {
          const blankInParent = cur.parent.state.indexOf(0);
          const movedTile = cur.state[blankInParent];
          const hVal = h(cur.state);
          logs.unshift({
            step: 0,
            tile: movedTile,
            g: cur.g,
            h: hVal,
            f: cur.g + hVal,
            hName,
            nodesAtStep: cur.nodesAtExpand,
          });
        }
        cur = cur.parent;
      }
      logs.forEach((l, i) => { l.step = i + 1; });
      return { path, logs, nodesExpanded, timeTaken: Date.now() - start };
    }

    for (const next of neighbors(node.state)) {
      const nk = next.join(',');
      if (!visited.has(nk)) {
        const g = node.g + 1;
        if (!bestG.has(nk) || bestG.get(nk) > g) {
          bestG.set(nk, g);
          open.push({ state: next, g, f: g + h(next), parent: node, nodesAtExpand: 0 });
        }
      }
    }
  }

  return { path: [], logs: [], nodesExpanded, timeTaken: Date.now() - start };
}
export function isSolvable(state) {
  let inv = 0;
  const tiles = state.filter(x => x !== 0);
  for (let i = 0; i < tiles.length; i++)
    for (let j = i + 1; j < tiles.length; j++)
      if (tiles[i] > tiles[j]) inv++;
  return inv % 2 === 0;
}
