import { readFileSync } from 'node:fs';

type Asset = {
  id: string;
  name: string;
  criticality: number;
  exposure: number;
  weakness: number;
};

type Edge = {
  from: string;
  to: string;
  trust: number;
  control?: string;
};

type Lab = {
  assets: Asset[];
  edges: Edge[];
};

type ScoredPath = {
  nodes: string[];
  score: number;
  controls: string[];
};

function findPaths(graph: Map<string, Edge[]>, start: string, target: string, maxDepth = 8): Edge[][] {
  const results: Edge[][] = [];

  function walk(current: string, path: Edge[], visited: Set<string>) {
    if (path.length > maxDepth) return;
    if (current === target) {
      results.push([...path]);
      return;
    }

    for (const edge of graph.get(current) ?? []) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      path.push(edge);
      walk(edge.to, path, visited);
      path.pop();
      visited.delete(edge.to);
    }
  }

  walk(start, [], new Set([start]));
  return results;
}

function scorePath(path: Edge[], assets: Map<string, Asset>, start: string): ScoredPath {
  const nodes = [start, ...path.map(edge => edge.to)];
  let score = 0;
  const controls: string[] = [];

  for (const nodeId of nodes) {
    const asset = assets.get(nodeId);
    if (!asset) continue;
    score += asset.criticality * 2 + asset.exposure + asset.weakness * 2;
  }

  for (const edge of path) {
    score += edge.trust * 3;
    if (edge.control) controls.push(edge.control);
  }

  return {
    nodes,
    score: Math.min(100, Math.round(score / Math.max(nodes.length, 1))),
    controls: [...new Set(controls)],
  };
}

function main() {
  const [, , file = 'sample-lab.json', start = 'internet', target = 'finance-db'] = process.argv;
  const lab = JSON.parse(readFileSync(file, 'utf8')) as Lab;

  const assets = new Map(lab.assets.map(asset => [asset.id, asset]));
  if (!assets.has(start) || !assets.has(target)) {
    throw new Error(`Unknown start or target asset: ${start} -> ${target}`);
  }

  const graph = new Map<string, Edge[]>();
  for (const edge of lab.edges) {
    graph.set(edge.from, [...(graph.get(edge.from) ?? []), edge]);
  }

  const paths = findPaths(graph, start, target)
    .map(path => scorePath(path, assets, start))
    .sort((a, b) => b.score - a.score);

  const report = {
    start,
    target,
    pathCount: paths.length,
    highestRiskPath: paths[0] ?? null,
    paths,
    recommendation: paths[0]
      ? `Review trust between ${paths[0].nodes.slice(0, -1).join(' -> ')} and tighten the listed controls.`
      : 'No modeled path reaches the protected target.',
  };

  console.log(JSON.stringify(report, null, 2));
}

main();
