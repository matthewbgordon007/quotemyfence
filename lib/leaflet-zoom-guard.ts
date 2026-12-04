type ZoomMap = {
  _mapPane?: unknown;
  _animatingZoom?: boolean;
  off?: () => void;
  remove?: () => void;
};

let patched = false;

/** Leaflet finishes a CSS zoom 250ms later. If the pane is already gone, that callback throws. */
export function installLeafletZoomGuard(Leaflet: {
  Map?: { prototype: ZoomMap & { _onZoomTransitionEnd?: () => void } };
  default?: { Map?: { prototype: ZoomMap & { _onZoomTransitionEnd?: () => void } } };
}) {
  const source = Leaflet.Map ? Leaflet : Leaflet.default;
  const proto = source?.Map?.prototype;
  const original = proto?._onZoomTransitionEnd;
  if (!proto || !original || patched) return;
  patched = true;
  proto._onZoomTransitionEnd = function (this: ZoomMap) {
    if (!this._mapPane) {
      this._animatingZoom = false;
      return;
    }
    return original.call(this);
  };
}

export function safeRemoveLeafletMap(map: ZoomMap | null) {
  if (!map) return;
  try {
    map._animatingZoom = false;
    map.off?.();
    map.remove?.();
  } catch {
    // The pane can already be gone.
  }
}
