/**
 * network.js — Network node graph utilities for the Cyberpunk 2 interface.
 *
 * Nodes represent ICE (Intrusion Countermeasures Electronics) barriers.
 * Edges represent network connections between nodes.
 */

/**
 * Build an adjacency list from an edge list.
 * @param {Array<[string, string]>} edges
 * @returns {Map<string, Set<string>>}
 */
function buildGraph(edges) {
  const graph = new Map();
  for (const [a, b] of edges) {
    if (!graph.has(a)) graph.set(a, new Set());
    if (!graph.has(b)) graph.set(b, new Set());
    graph.get(a).add(b);
    graph.get(b).add(a);
  }
  return graph;
}

/**
 * BFS-based shortest path between `start` and `end` in the graph.
 * Returns null if no path exists.
 * @param {Map<string, Set<string>>} graph
 * @param {string} start
 * @param {string} end
 * @returns {string[] | null}
 */
function shortestPath(graph, start, end) {
  if (start === end) return [start];
  const visited = new Set([start]);
  const queue = [[start, [start]]];
  while (queue.length) {
    const [node, path] = queue.shift();
    for (const neighbor of (graph.get(node) ?? [])) {
      if (!visited.has(neighbor)) {
        const newPath = [...path, neighbor];
        if (neighbor === end) return newPath;
        visited.add(neighbor);
        queue.push([neighbor, newPath]);
      }
    }
  }
  return null;
}

/**
 * Return all nodes reachable from `start` (including `start`).
 * @param {Map<string, Set<string>>} graph
 * @param {string} start
 * @returns {Set<string>}
 */
function reachableNodes(graph, start) {
  const visited = new Set();
  const stack = [start];
  while (stack.length) {
    const node = stack.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    for (const neighbor of (graph.get(node) ?? [])) {
      stack.push(neighbor);
    }
  }
  return visited;
}

/**
 * Detect whether the graph contains any cycle.
 * @param {Map<string, Set<string>>} graph
 * @returns {boolean}
 */
function hasCycle(graph) {
  const visited = new Set();

  function dfs(node, parent) {
    visited.add(node);
    for (const neighbor of (graph.get(node) ?? [])) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor, node)) return true;
      } else if (neighbor !== parent) {
        return true;
      }
    }
    return false;
  }

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      if (dfs(node, null)) return true;
    }
  }
  return false;
}

module.exports = { buildGraph, shortestPath, reachableNodes, hasCycle };
