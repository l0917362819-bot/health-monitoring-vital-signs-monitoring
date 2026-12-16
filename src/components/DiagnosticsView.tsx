import { useState } from 'react';
import {
  DIAGNOSTIC_OVERLAYS,
  Lang,
  OverlayKey,
  SubjectProfile,
  TimeRange,
} from '../data/telemetryData';

interface DiagnosticsViewProps {
  profile: SubjectProfile;
  lang: Lang;
  savedNotes: Record<string, string>;
  onSaveNote: (biomarkerId: string, note: string) => void;
}

const TIME_RANGES: { id: TimeRange; label: { en: string; zh: string } }[] = [
  { id: '1H', label: { en: '1H', zh: '1H' } },
  { id: '24H', label: { en: '24H', zh: '24H' } },
  { id: '7D', label: { en: '7D', zh: '7D' } },
  { id: '30D', label: { en: '30D', zh: '30D' } },
  { id: '90D', label: { en: '90D', zh: '90D' } },
  { id: 'LAB', label: { en: 'LAB', zh: '檢驗' } },
];

const OVERLAY_KEYS: OverlayKey[] = ['hrv_glucose', 'rhr_spo2', 'sleep_cortisol'];

export function DiagnosticsView({
  profile,
  lang,
  savedNotes,
  onSaveNote,
}: DiagnosticsViewProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('24H');
  const [overlayKey, setOverlayKey] = useState<OverlayKey>('hrv_glucose');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string>(profile.biomarkers[0].id);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const overlay = DIAGNOSTIC_OVERLAYS[overlayKey];
  const selectedMarker =
    profile.biomarkers.find((b) => b.id === selectedMarkerId) || profile.biomarkers[0];

  // Adjust values subtly per time range and subject so every tab produces distinct real data
  const rangeOffsets: Record<TimeRange, number[]> = {
    '1H': [0, 1, -1, 0, 2, -1, 1, 0],
    '24H': [0, 0, 0, 0, 0, 0, 0, 0],
    '7D': [-3, -1, 2, -2, 3, 1, -1, 0],
    '30D': [-5, -2, 1, 4, -3, 2, 0, 1],
    '90D': [-6, -4, 0, 3, 5, -2, 1, 2],
    'LAB': [-2, 3, -1, 4, -2, 1, 2, 0],
  };

  const subjectBias = profile.id === 'mc' ? -4 : 0;
  const seriesAValues = overlay.seriesA.values.map(
    (v, i) => Number((v + rangeOffsets[timeRange][i] + subjectBias * 0.4).toFixed(1))
  );
  const seriesBValues = overlay.seriesB.values.map(
    (v, i) => Number((v + rangeOffsets[timeRange][i] * 0.6).toFixed(1))
  );

  const normalize = (vals: number[], padTop = 18, padBottom = 102) => {
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    return vals.map((v, i) => ({
      x: (i / (vals.length - 1)) * 320,
      y: padBottom - ((v - min) / span) * (padBottom - padTop),
      val: v,
    }));
  };

  const ptsA = normalize(seriesAValues);
  const ptsB = normalize(seriesBValues);

  const toSmoothPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const xLabels = overlay.xLabels[timeRange];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onSaveNote(selectedMarker.id, noteInput.trim());
    setNoteInput('');
  };

  return (
    <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg" aria-label="Diagnostic Drill-Down">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {lang === 'en' ? 'Diagnostic Drill-Down' : '診斷深度分析'}
        </h1>
        <span className="font-mono text-mono-sm text-primary shrink-0 whitespace-nowrap">
          {lang === 'en' ? 'CORRELATION ENGINE' : '檢驗 + 穿戴同步'}
        </span>
      </div>

      {/* Time-Range Selector */}
      <div
        role="tablist"
        aria-label={lang === 'en' ? 'Time range selector' : '時間範圍選擇'}
        className="grid grid-cols-6 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant"
      >
        {TIME_RANGES.map((tr) => {
          const active = timeRange === tr.id;
          return (
            <button
              key={tr.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTimeRange(tr.id);
                setHoveredIdx(null);
              }}
              className={`py-1.5 rounded-sm font-mono text-mono-sm transition-colors min-h-[36px] ${
                active
                  ? 'bg-surface-container-high text-primary border border-primary'
                  : 'text-on-surface-variant hover:text-on-surface border border-transparent'
              }`}
            >
              {tr.label[lang]}
            </button>
          );
        })}
      </div>

      {/* Multi-Metric Overlay Toggles */}
      <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1">
        {OVERLAY_KEYS.map((key) => {
          const cfg = DIAGNOSTIC_OVERLAYS[key];
          const active = overlayKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setOverlayKey(key);
                setHoveredIdx(null);
              }}
              className={`shrink-0 whitespace-nowrap px-gutter-md py-1.5 rounded-full font-label text-label-sm border transition-colors min-h-[36px] ${
                active
                  ? 'bg-primary-container text-on-primary-container border-primary'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {cfg.label[lang]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-start">
        {/* Multi-Series Correlation Chart Card */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span className="font-title text-title-md text-on-surface">
              {timeRange === 'LAB' && lang === 'zh' ? '檢驗' : timeRange} {overlay.windowPrefix[lang]}
            </span>
            <span className="font-mono text-mono-sm text-success tabular-nums shrink-0 whitespace-nowrap">
              {overlay.correlation[timeRange]}
            </span>
          </header>

          <svg
            viewBox="0 0 320 120"
            className="w-full h-36 cursor-crosshair"
            aria-label="Multi-series telemetry correlation chart"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <line x1="0" y1="30" x2="320" y2="30" stroke="#242D40" strokeDasharray="3 3" />
            <line x1="0" y1="60" x2="320" y2="60" stroke="#242D40" strokeDasharray="3 3" />
            <line x1="0" y1="90" x2="320" y2="90" stroke="#242D40" strokeDasharray="3 3" />

            {hoveredIdx !== null && (
              <line
                x1={ptsA[hoveredIdx].x}
                y1={8}
                x2={ptsA[hoveredIdx].x}
                y2={112}
                stroke="#5A5E69"
                strokeDasharray="2 2"
              />
            )}

            <path
              d={toSmoothPath(ptsA)}
              fill="none"
              stroke={overlay.seriesA.color}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={toSmoothPath(ptsB)}
              fill="none"
              stroke={overlay.seriesB.color}
              strokeWidth="2"
              strokeDasharray="4 2"
              strokeLinejoin="round"
            />

            {ptsA.map((p, idx) => (
              <g key={idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoveredIdx === idx || idx === ptsA.length - 1 ? 3.5 : 0}
                  fill={overlay.seriesA.color}
                />
                <circle
                  cx={ptsB[idx].x}
                  cy={ptsB[idx].y}
                  r={hoveredIdx === idx || idx === ptsB.length - 1 ? 3.5 : 0}
                  fill={overlay.seriesB.color}
                />
                <rect
                  x={p.x - 20}
                  y={0}
                  width={40}
                  height={120}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                />
              </g>
            ))}
          </svg>

          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span style={{ color: overlay.seriesA.color }}>
              ● {overlay.seriesA.name[lang]}{' '}
              {hoveredIdx !== null
                ? seriesAValues[hoveredIdx]
                : seriesAValues[seriesAValues.length - 1]}{' '}
              {overlay.seriesA.unit}
            </span>
            <span className="text-on-surface-variant">
              {hoveredIdx !== null ? xLabels[hoveredIdx] : xLabels[xLabels.length - 1]}
            </span>
            <span style={{ color: overlay.seriesB.color }}>
              --- {overlay.seriesB.name[lang]}{' '}
              {hoveredIdx !== null
                ? seriesBValues[hoveredIdx]
                : seriesBValues[seriesBValues.length - 1]}{' '}
              {overlay.seriesB.unit}
            </span>
          </div>
        </article>

        {/* Biomarker Detail Card */}
        <article className="bg-surface-container border border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          {/* Quick Marker Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {profile.biomarkers.map((bm) => (
              <button
                key={bm.id}
                type="button"
                onClick={() => setSelectedMarkerId(bm.id)}
                className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-sm font-mono text-mono-sm border transition-colors ${
                  selectedMarker.id === bm.id
                    ? 'bg-primary-container text-on-primary-container border-primary'
                    : 'bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {bm.drawerTitle[lang].split(' · ')[0].split(' (')[0]}
              </button>
            ))}
          </div>

          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-on-surface truncate">
                {selectedMarker.drawerTitle[lang]}
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {selectedMarker.refInterval[lang]}
              </span>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm shrink-0">
              {selectedMarker.drawerStatus[lang]}
            </span>
          </header>

          <div className="flex items-baseline justify-between bg-surface border border-outline-variant rounded p-gutter-md">
            <span className="font-mono text-mono-xl text-primary tabular-nums">
              {selectedMarker.value}
            </span>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {selectedMarker.percentile[lang]}
            </span>
          </div>

          {/* Historical Distribution Histogram */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                {lang === 'en' ? '90-Day Distribution Histogram' : '90 天歷史分佈直方圖'}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {lang === 'en'
                  ? `n = ${selectedMarker.sampleCount} assays`
                  : `n = ${selectedMarker.sampleCount} 次檢驗`}
              </span>
            </div>
            <div className="h-20 flex items-end gap-1.5 bg-surface border border-outline-variant rounded p-gutter-sm">
              {selectedMarker.histogram.map((pct, idx) => (
                <div
                  key={idx}
                  style={{ height: `${pct}%` }}
                  className={`flex-1 rounded-sm ${idx === 2 ? 'bg-primary' : 'bg-outline-variant'}`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
              <span>{selectedMarker.histMin}</span>
              <span className="text-primary">
                {selectedMarker.histCurrent} ({lang === 'en' ? 'Current' : '目前'})
              </span>
              <span>{selectedMarker.histMax}</span>
            </div>
          </div>

          {/* Note & Symptom Tagging */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {lang === 'en' ? 'Symptom & Context Tagging' : '症狀與情境標記'}
            </span>
            <form onSubmit={handleSave} className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Enter clinical note or symptom tag...'
                    : '輸入臨床備註或症狀標籤...'
                }
                className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity"
              >
                {lang === 'en' ? 'Log' : '記錄'}
              </button>
            </form>
            <p className="font-mono text-mono-sm text-on-surface-variant">
              {lang === 'en' ? 'Latest tag: ' : '最新標記：'}
              {savedNotes[selectedMarker.id] ||
                (lang === 'en'
                  ? 'Deload week fasting blood draw · 06:00 UTC'
                  : '減量週空腹抽血 · 06:00 UTC')}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
