import { useState } from 'react';
import { Grid3X3, Moon } from 'lucide-react';
import { HeatmapDay, Lang, SubjectProfile } from '../data/telemetryData';

interface TrendsViewProps {
  profile: SubjectProfile;
  lang: Lang;
}

export function TrendsView({ profile, lang }: TrendsViewProps) {
  const [selectedDay, setSelectedDay] = useState<HeatmapDay>(
    profile.heatmap[profile.heatmap.length - 1]
  );
  const [hoveredTrajIdx, setHoveredTrajIdx] = useState<number | null>(null);

  const flagCount = profile.heatmap.filter(
    (d) => d.status === 'strain' || d.status === 'anomaly'
  ).length;

  const cellColors: Record<HeatmapDay['status'], string> = {
    baseline: 'bg-success',
    strain: 'bg-warning',
    anomaly: 'bg-error',
    today: 'bg-primary',
  };

  // Trajectory chart math
  const pts = profile.trajectory.points;
  const xAt = (i: number) => (i / (pts.length - 1)) * 320;
  const readinessY = (val: number) => 84 - ((val - 65) / 35) * 68;
  const strainY = (val: number) => 84 - ((val - 10) / 10) * 68;

  const readinessPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)},${readinessY(p.readiness).toFixed(1)}`)
    .join(' ');
  const strainPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)},${strainY(p.strain).toFixed(1)}`)
    .join(' ');

  return (
    <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg" aria-label="Longitudinal Trends">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {lang === 'en' ? 'Longitudinal Analytics' : '長期趨勢分析'}
        </h1>
        <span className="font-mono text-mono-sm text-secondary shrink-0 whitespace-nowrap">
          {lang === 'en' ? '30-DAY COHORT' : '30 天生理世代'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-start">
        {/* 30-Day Anomaly Heatmap */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <Grid3X3 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface">
                {lang === 'en' ? '30-Day Deviation Heatmap' : '30 天多軸異常熱圖'}
              </h2>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-mono text-mono-sm shrink-0">
              {flagCount} {lang === 'en' ? 'FLAGS' : '次警示'}
            </span>
          </header>

          <div
            className="grid grid-cols-10 gap-gutter-xs"
            role="grid"
            aria-label={lang === 'en' ? '30-day anomaly heatmap matrix' : '30天異常熱圖矩陣'}
          >
            {profile.heatmap.map((cell) => {
              const isSelected = selectedDay.day === cell.day;
              return (
                <button
                  key={cell.day}
                  type="button"
                  onClick={() => setSelectedDay(cell)}
                  title={`${cell.dateLabel} · Readiness ${cell.readiness}`}
                  style={{ opacity: cell.opacity }}
                  className={`h-7 rounded-sm transition-transform duration-150 ${cellColors[cell.status]} ${
                    isSelected
                      ? 'ring-2 ring-on-surface scale-105'
                      : 'hover:ring-1 hover:ring-on-surface/60'
                  }`}
                  aria-label={`Day ${cell.day}: Readiness ${cell.readiness}`}
                />
              );
            })}
          </div>

          {/* Selected Day Readout */}
          <div className="bg-surface border border-outline-variant rounded p-gutter-sm flex flex-col gap-1">
            <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
              <span className="text-primary">{selectedDay.dateLabel}</span>
              <span className="text-on-surface">
                R {selectedDay.readiness} · HRV {selectedDay.hrv}ms · RHR {selectedDay.rhr}
              </span>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              {selectedDay.note[lang]}
            </span>
          </div>

          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
            <span className="text-success">■ {lang === 'en' ? 'Baseline (±1 SD)' : '基準區間 (±1 SD)'}</span>
            <span className="text-warning">■ {lang === 'en' ? 'Strain' : '負荷升高'}</span>
            <span className="text-error">■ {lang === 'en' ? 'Anomaly' : '多軸偏移'}</span>
          </div>
        </article>

        {/* Readiness vs. Strain Trajectory */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">
              {lang === 'en' ? 'Readiness vs. Training Strain' : '恢復準備度 vs. 訓練負荷'}
            </h2>
            <span className="font-mono text-mono-sm text-success tabular-nums shrink-0">
              {profile.trajectory.acwr}
            </span>
          </header>

          <svg
            viewBox="0 0 320 96"
            className="w-full h-28 cursor-crosshair"
            aria-label="Readiness and strain dual-axis trend"
            onMouseLeave={() => setHoveredTrajIdx(null)}
          >
            <line x1="0" y1="24" x2="320" y2="24" stroke="#242D40" strokeDasharray="3 3" />
            <line x1="0" y1="48" x2="320" y2="48" stroke="#242D40" strokeDasharray="3 3" />
            <line x1="0" y1="72" x2="320" y2="72" stroke="#242D40" strokeDasharray="3 3" />

            <path d={readinessPath} fill="none" stroke="#00E5FF" strokeWidth="2.2" strokeLinejoin="round" />
            <path
              d={strainPath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.8"
              strokeDasharray="4 2"
              strokeLinejoin="round"
            />

            {pts.map((p, i) => (
              <g key={p.label}>
                <circle
                  cx={xAt(i)}
                  cy={readinessY(p.readiness)}
                  r={hoveredTrajIdx === i || i === pts.length - 1 ? 3.5 : 0}
                  fill="#00E5FF"
                />
                <circle
                  cx={xAt(i)}
                  cy={strainY(p.strain)}
                  r={hoveredTrajIdx === i || i === pts.length - 1 ? 3.5 : 0}
                  fill="#F59E0B"
                />
                <rect
                  x={xAt(i) - 20}
                  y={0}
                  width={40}
                  height={96}
                  fill="transparent"
                  onMouseEnter={() => setHoveredTrajIdx(i)}
                  onClick={() => setHoveredTrajIdx(i)}
                />
              </g>
            ))}
          </svg>

          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span className="text-primary">
              ● {lang === 'en' ? 'Readiness' : '準備度'}{' '}
              {hoveredTrajIdx !== null ? pts[hoveredTrajIdx].readiness : profile.readinessScore}
            </span>
            <span className="text-on-surface-variant">
              {hoveredTrajIdx !== null ? pts[hoveredTrajIdx].label : '30D Window'}
            </span>
            <span className="text-warning">
              --- {lang === 'en' ? 'Strain' : '負荷指數'}{' '}
              {hoveredTrajIdx !== null ? pts[hoveredTrajIdx].strain : profile.trajectory.strainIndex}
            </span>
          </div>
        </article>

        {/* Circadian Phase & Multi-Axis Radar */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow lg:col-span-2">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <Moon className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface">
                {lang === 'en' ? 'Circadian Phase & Multi-Axis Score' : '晝夜節律相位與多維評分'}
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-secondary tabular-nums shrink-0">
              {profile.circadian.phaseShift[lang]}
            </span>
          </header>

          <div className="grid grid-cols-5 gap-gutter-md items-center bg-surface border border-outline-variant rounded p-gutter-md">
            <div className="col-span-3 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Cardiorespiratory VO2' : '心肺適能 VO2'}
                </span>
                <span className="text-primary tabular-nums">{profile.circadian.vo2Score}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Autonomic Stability' : '自律神經穩定'}
                </span>
                <span className="text-success tabular-nums">{profile.circadian.autonomicScore}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Metabolic Flexibility' : '代謝彈性'}
                </span>
                <span className="text-success tabular-nums">{profile.circadian.metabolicScore}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Circadian Alignment' : '晝夜節律對齊'}
                </span>
                <span className="text-secondary tabular-nums">{profile.circadian.circadianScore}</span>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <svg viewBox="0 0 100 100" className="w-24 h-24" aria-label="Multi-axis physiological radar">
                <polygon points="50,10 88,38 74,84 26,84 12,38" fill="none" stroke="#242D40" strokeWidth="1" />
                <polygon points="50,26 72,42 64,70 36,70 28,42" fill="none" stroke="#242D40" strokeWidth="1" />
                <polygon
                  points={profile.circadian.radarPolygon}
                  fill="#A78BFA"
                  fillOpacity="0.22"
                  stroke="#A78BFA"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
