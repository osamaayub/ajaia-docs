import { ZOOM_LEVELS } from "./toolbar.config";

export function ZoomSelect({ zoom, onZoom }: { zoom: number; onZoom: (z: number) => void }) {
  return (
    <select
      aria-label="Zoom"
      title="Zoom"
      value={zoom}
      onChange={(e) => onZoom(Number(e.target.value))}
      className="h-9 shrink-0 rounded bg-transparent sm:h-8 px-1.5 text-sm text-ink-soft hover:bg-black/5 focus:outline-none"
    >
      {ZOOM_LEVELS.map((z) => (
        <option key={z} value={z}>{z}%</option>
      ))}
    </select>
  );
}
