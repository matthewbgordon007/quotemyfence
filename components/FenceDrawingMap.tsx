'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { installLeafletZoomGuard, safeRemoveLeafletMap } from '@/lib/leaflet-zoom-guard';

const SATELLITE_TILES = 'https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}';

export interface Segment {
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
}

interface FenceDrawingMapProps {
  segments: Segment[];
  gates?: { gate_type: string; quantity: number; lat?: number | null; lng?: number | null }[];
  center?: [number, number];
  className?: string;
}

export function FenceDrawingMap({ segments, gates = [], center, className = '' }: FenceDrawingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const geometryKey = useMemo(
    () =>
      JSON.stringify({
        segments: segments.map((seg) => [seg.start_lat, seg.start_lng, seg.end_lat, seg.end_lng]),
        gates: gates.map((gate) => [gate.gate_type, gate.quantity, gate.lat ?? null, gate.lng ?? null]),
        center: center ?? null,
      }),
    [segments, gates, center]
  );

  useEffect(() => {
    if (!mounted || typeof window === 'undefined' || !containerRef.current || segments.length === 0)
      return;

    let cancelled = false;
    import('leaflet').then((L) => {
      if (cancelled || !containerRef.current) return;
      installLeafletZoomGuard(L.default);
      safeRemoveLeafletMap(mapRef.current);
      mapRef.current = null;

      const map = L.default.map(containerRef.current!, { attributionControl: false }).setView(
        center ?? [Number(segments[0].start_lat), Number(segments[0].start_lng)],
        18
      );
      mapRef.current = map;

      L.default.tileLayer(SATELLITE_TILES, {
        subdomains: '0123',
        maxZoom: 21,
      }).addTo(map);

      const runs: [number, number][][] = [];
      segments.forEach((seg) => {
        const start: [number, number] = [Number(seg.start_lat), Number(seg.start_lng)];
        const end: [number, number] = [Number(seg.end_lat), Number(seg.end_lng)];
        const last = runs[runs.length - 1];
        const prev = last?.[last.length - 1];
        const continues =
          prev &&
          Math.abs(prev[0] - start[0]) < 1e-6 &&
          Math.abs(prev[1] - start[1]) < 1e-6;
        if (continues && last) last.push(end);
        else runs.push([start, end]);
      });
      const latlngs = runs.flat();

      if (latlngs.length >= 2) {
        for (const run of runs) {
          if (run.length >= 2) {
            L.default.polyline(run, { color: '#eab308', weight: 3 }).addTo(map);
          }
        }
        segments.forEach((seg, i) => {
          const midLat = (Number(seg.start_lat) + Number(seg.end_lat)) / 2;
          const midLng = (Number(seg.start_lng) + Number(seg.end_lng)) / 2;
          const num = i + 1;
          L.default
            .marker([midLat, midLng], {
              icon: L.default.divIcon({
                html: `<div style="
                  width: 24px; height: 24px; border-radius: 50%;
                  background: #eab308; color: #000; font-weight: 700; font-size: 12px;
                  display: flex; align-items: center; justify-content: center;
                  border: 2px solid #fff; box-shadow: 0 1px 2px rgba(0,0,0,0.4);
                  font-family: system-ui, sans-serif;
                ">${num}</div>`,
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 12],
              }),
            })
            .addTo(map);
        });
        map.fitBounds(latlngs, { padding: [20, 20], animate: false });
      }

      gates.forEach((g) => {
        if (g.lat != null && g.lng != null) {
          L.default
            .marker([g.lat, g.lng], {
              icon: L.default.divIcon({
                className: 'gate-marker',
                html: `<div style="
                  width: 20px; height: 20px; border-radius: 50%;
                  background: ${g.gate_type === 'single' ? '#22c55e' : '#3b82f6'};
                  border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.4);
                  display: flex; align-items: center; justify-content: center;
                  color: #fff; font-size: 10px; font-weight: bold;
                  font-family: system-ui, sans-serif;
                ">${g.gate_type === 'single' ? 'S' : 'D'}</div>`,
                iconSize: [20, 20],
                iconAnchor: [10, 10],
              }),
            })
            .addTo(map);
        }
      });
    });

    return () => {
      cancelled = true;
      const map = mapRef.current;
      mapRef.current = null;
      safeRemoveLeafletMap(map);
    };
    // geometryKey is the stable picture of segments, gates, and center.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, geometryKey]);

  if (segments.length === 0) {
    return (
      <div className={`flex items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--bg2)] ${className}`}>
        <span className="text-sm text-[var(--muted)]">No fence drawing saved</span>
      </div>
    );
  }

  if (!mounted) {
    return (
      <div className={`flex min-h-[280px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--bg2)] ${className}`}>
        <span className="text-sm text-[var(--muted)]">Loading map…</span>
      </div>
    );
  }

  return <div ref={containerRef} className={`min-h-[280px] w-full rounded-lg border border-[var(--line)] ${className}`} />;
}
