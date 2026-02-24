const { buildGraph, shortestPath, reachableNodes, hasCycle } = require('../src/network');

describe('buildGraph', () => {
  test('builds an undirected adjacency list', () => {
    const g = buildGraph([['A', 'B'], ['B', 'C']]);
    expect(g.get('A').has('B')).toBe(true);
    expect(g.get('B').has('A')).toBe(true);
    expect(g.get('B').has('C')).toBe(true);
    expect(g.get('C').has('B')).toBe(true);
  });

  test('handles an empty edge list', () => {
    expect(buildGraph([])).toEqual(new Map());
  });
});

describe('shortestPath', () => {
  let graph;
  beforeEach(() => {
    graph = buildGraph([
      ['A', 'B'],
      ['B', 'C'],
      ['A', 'C'],
      ['C', 'D'],
    ]);
  });

  test('returns [start] when start equals end', () => {
    expect(shortestPath(graph, 'A', 'A')).toEqual(['A']);
  });

  test('finds the shortest path', () => {
    // A->C->D is shorter than A->B->C->D
    expect(shortestPath(graph, 'A', 'D')).toEqual(['A', 'C', 'D']);
  });

  test('returns null when no path exists', () => {
    const isolated = buildGraph([['X', 'Y']]);
    expect(shortestPath(isolated, 'X', 'Z')).toBeNull();
  });

  test('returns null for a node not in the graph', () => {
    expect(shortestPath(graph, 'A', 'UNKNOWN')).toBeNull();
  });
});

describe('reachableNodes', () => {
  test('returns all connected nodes', () => {
    const g = buildGraph([['A', 'B'], ['B', 'C']]);
    expect(reachableNodes(g, 'A')).toEqual(new Set(['A', 'B', 'C']));
  });

  test('returns only the start node for an isolated node', () => {
    const g = buildGraph([['A', 'B'], ['C', 'D']]);
    expect(reachableNodes(g, 'C')).toEqual(new Set(['C', 'D']));
  });
});

describe('hasCycle', () => {
  test('returns false for a simple path (no cycle)', () => {
    const g = buildGraph([['A', 'B'], ['B', 'C']]);
    expect(hasCycle(g)).toBe(false);
  });

  test('returns true for a triangle', () => {
    const g = buildGraph([['A', 'B'], ['B', 'C'], ['C', 'A']]);
    expect(hasCycle(g)).toBe(true);
  });

  test('returns false for an empty graph', () => {
    expect(hasCycle(new Map())).toBe(false);
  });

  test('returns false for a single node with no edges', () => {
    const g = new Map([['A', new Set()]]);
    expect(hasCycle(g)).toBe(false);
  });
});
