export type LatLng = { lat: number; lng: number };

const EPS = 1e-6;

export function samePoint(a: LatLng, b: LatLng): boolean {
  return Math.abs(a.lat - b.lat) < EPS && Math.abs(a.lng - b.lng) < EPS;
}

export function isLatLng(p: unknown): p is LatLng {
  if (!p || typeof p !== 'object') return false;
  const lat = Number((p as { lat?: unknown }).lat);
  const lng = Number((p as { lng?: unknown }).lng);
  return Number.isFinite(lat) && Number.isFinite(lng);
}

/** Split stored edges into separate lines when the next start is not the previous end. */
export function runsFromSegments(
  segments: {
    sort_order?: number;
    start_lat: number;
    start_lng: number;
    end_lat: number;
    end_lng: number;
  }[]
): LatLng[][] {
  const ordered = [...segments].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const runs: LatLng[][] = [];
  for (const s of ordered) {
    const start = { lat: Number(s.start_lat), lng: Number(s.start_lng) };
    const end = { lat: Number(s.end_lat), lng: Number(s.end_lng) };
    if (!Number.isFinite(start.lat) || !Number.isFinite(start.lng) || !Number.isFinite(end.lat) || !Number.isFinite(end.lng)) {
      continue;
    }
    const last = runs[runs.length - 1];
    if (last && samePoint(last[last.length - 1], start)) {
      last.push(end);
    } else {
      runs.push([start, end]);
    }
  }
  return runs;
}

export type DrawingEdge = { start: LatLng; end: LatLng };

/** Edges that stay inside each finished line. A new line does not connect to the previous one. */
export function edgesFromRuns(runs: unknown): DrawingEdge[] {
  if (!Array.isArray(runs)) return [];
  const edges: DrawingEdge[] = [];
  for (const run of runs) {
    if (!Array.isArray(run)) continue;
    const pts = run.filter(isLatLng).map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) }));
    for (let i = 0; i < pts.length - 1; i++) {
      edges.push({ start: pts[i], end: pts[i + 1] });
    }
  }
  return edges;
}

/** Old clients sent one flat point list. Pair those only when no separate runs were sent. */
export function edgesFromFlatPoints(points: unknown): DrawingEdge[] {
  if (!Array.isArray(points)) return [];
  const pts = points.filter(isLatLng).map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) }));
  const edges: DrawingEdge[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    edges.push({ start: pts[i], end: pts[i + 1] });
  }
  return edges;
}
