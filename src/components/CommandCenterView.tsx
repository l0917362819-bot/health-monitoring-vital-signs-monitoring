import { useState, useEffect } from 'react';
import {
  Activity,
  Zap,
  FlaskConical,
  Radar,
  Pause,
  Play,
} from 'lucide-react';
import { BiomarkerItem, Lang, SubjectProfile, TabId } from '../data/telemetryData';

interface CommandCenterViewProps {
  profile: SubjectProfile;
  lang: Lang;
  onSelectBiomarker: (biomarker: BiomarkerItem) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function CommandCenterView({
  profile,
  lang,
  onSelectBiomarker,
  onNavigateTab,
}: CommandCenterViewProps) {
  const [ecgLive, setEcgLive] = useState(true);
  const [ecgPhase, setEcgPhase] = useState(0);
  const [hoveredHrvIdx, setHoveredHrvIdx] = useState<number | null>(null);
  const [hoveredCgmIdx, setHoveredCgmIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!ecgLive) return;
    const id = setInterval(() => {
      setEcgPhase((p) => (p + 1) % 74);
    }, 60);
    return () => clearInterval(id);
  }, [ecgLive]);

  // Readiness SVG ring math: r=23 -> circumference = 2 * pi * 23 = 144.51
  const circumference = 144.51;
  const dashOffset = circumference * (1 - profile.readinessScore / 100);

  // HRV Corridor SVG coordinates
  const corridorPts = profile.ecg.corridorPoints;
  const hrvY = (val: number) => 42 - ((val - 48) / 32) * 36;
  const hrvX = (idx: number) => (idx / (corridorPts.length - 1)) * 320;
  const bandTopPath = corridorPts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${hrvX(i)},${hrvY(pt.bandHigh).toFixed(1)}`)
    .join(' ');
  const bandBottomPath = [...corridorPts]
    .reverse()
    .map((pt, i) => `L${hrvX(corridorPts.length - 1 - i)},${hrvY(pt.bandLow).toFixed(1)}`)
    .join(' ');
  const hrvLinePath = corridorPts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${hrvX(i)},${hrvY(pt.value).toFixed(1)}`)
    .join(' ');

  // CGM 24h Curve SVG coordinates
  const cgmPts = profile.metabolic.curvePoints;
  const cgmY = (val: number) => 46 - ((val - 70) / 60) * 38;
  const cgmX = (idx: number) => (idx / (cgmPts.length - 1)) * 320;
  const cgmPath = cgmPts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${cgmX(i)},${cgmY(pt.value).toFixed(1)}`)
    .join(' ');

  const badgeToneClasses: Record<BiomarkerItem['tone'], string> = {
    success: 'bg-success-container text-on-success-container',
    primary: 'bg-primary-container text-on-primary-container',
    secondary: 'bg-secondary-container text-on-secondary-container',
    warning: 'bg-warning-container text-on-warning-container',
    error: 'bg-error-container text-on-error-container',
  };

  const barToneClasses: Record<BiomarkerItem['tone'], string> = {
    success: 'bg-success',
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    warning: 'bg-warning',
    error: 'bg-error',
  };

  return (
    <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg" aria-label="Command Center">
      {/* Readiness Composite Score Banner */}
      <div className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md p-gutter-md lg:p-gutter-lg telemetry-card-glow">
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
              <circle cx="28" cy="28" r="23" fill="none" stroke="#242D40" strokeWidth="4.5" />
              <circle
                cx="28"
                cy="28"
                r="23"
                fill="none"
                stroke={profile.readinessTone === 'success' ? '#00E5FF' : '#F59E0B'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute font-mono text-mono-lg text-on-surface tabular-nums">
              {profile.readinessScore}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface whitespace-nowrap">
                {lang === 'en' ? 'Readiness' : '恢復準備度'}
              </span>
              <span
                className={`shrink-0 inline-flex items-center px-gutter-sm py-0.5 rounded-sm font-label text-label-sm ${
                  profile.readinessTone === 'success'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {profile.readinessStatus[lang]}
              </span>
            </div>
            <p
              className={`font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                profile.readinessTone === 'success' ? 'text-success' : 'text-warning'
              }`}
            >
              {profile.readinessDelta} {lang === 'en' ? 'vs 7D' : '對比 7 日'} ({profile.baseline7D})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('diagnostics')}
          className="shrink-0 whitespace-nowrap px-gutter-md py-2 rounded bg-surface-container-high border border-outline-variant text-primary font-label text-label-sm hover:border-primary transition-colors min-h-[38px]"
        >
          {lang === 'en' ? 'Drill-Down' : '深度分析'}
        </button>
      </div>

      {/* Bento Grid: 1 col mobile, 2 cols desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-start">
        {/* 2A. AUTONOMIC & CARDIOVASCULAR MODULE */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <Activity className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
                {lang === 'en' ? 'Autonomic & Cardiac' : '自律神經與心血管'}
              </h2>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                LEAD-I · 250Hz
              </span>
              <button
                type="button"
                onClick={() => setEcgLive((v) => !v)}
                aria-label={ecgLive ? 'Pause ECG sweep' : 'Resume ECG sweep'}
                className="w-7 h-7 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
              >
                {ecgLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          </header>

          {/* Real-Time ECG Rhythm Strip Preview */}
          <div className="bg-surface border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {profile.ecg.rhythmLabel[lang]}
              </span>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                PR {profile.ecg.prMs}ms
              </span>
            </div>
            <svg viewBox="0 0 320 46" className="w-full h-11 overflow-hidden" aria-label="Real-time ECG Lead-I waveform">
              <g transform={`translate(-${ecgPhase}, 0)`}>
                <path
                  d="M0,26 L18,26 L22,23 L26,26 L34,26 L37,29 L41,6 L45,38 L49,26 L58,26 Q64,19 70,26 L92,26 L96,23 L100,26 L108,26 L111,29 L115,5 L119,39 L123,26 L132,26 Q138,19 144,26 L166,26 L170,23 L174,26 L182,26 L185,29 L189,7 L193,37 L197,26 L206,26 Q212,19 218,26 L240,26 L244,23 L248,26 L256,26 L259,29 L263,6 L267,38 L271,26 L280,26 Q286,19 292,26 L314,26 L318,23 L322,26 L330,26 L333,29 L337,6 L341,38 L345,26 L354,26 Q360,19 366,26 L394,26"
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>

          {/* 2x2 Bento Metrics */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                {lang === 'en' ? 'Resting HR' : '靜息心率'}
              </span>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {profile.ecg.rhr}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">bpm</span>
              </div>
              <span
                className={`font-mono text-mono-sm tabular-nums ${
                  profile.ecg.rhrDelta.startsWith('-') ? 'text-success' : 'text-warning'
                }`}
              >
                {profile.ecg.rhrDelta}
              </span>
            </div>

            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                HRV (RMSSD)
              </span>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-lg text-primary tabular-nums">
                  {profile.ecg.hrv}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">ms</span>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {lang === 'en' ? '14D Band:' : '14日區間:'} {profile.ecg.hrvBand}
              </span>
            </div>

            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                {lang === 'en' ? 'Orthostatic Δ' : '姿勢心率差 Δ'}
              </span>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {profile.ecg.orthostatic}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">bpm</span>
              </div>
              <span className="font-mono text-mono-sm text-success">
                {lang === 'en' ? 'Normal Recovery' : '恢復斜率正常'}
              </span>
            </div>

            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                {lang === 'en' ? 'BP Trend (AM)' : '晨間血壓趨勢'}
              </span>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {profile.ecg.bp}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">mmHg</span>
              </div>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {profile.ecg.map}
              </span>
            </div>
          </div>

          {/* 14-Day HRV Baseline Band Sparkline */}
          <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'en' ? '14-DAY RMSSD CORRIDOR (MS)' : '14 天 RMSSD 基準走廊 (MS)'}
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {hoveredHrvIdx !== null
                  ? `${corridorPts[hoveredHrvIdx].day}: ${corridorPts[hoveredHrvIdx].value} ms`
                  : profile.ecg.hrvPct}
              </span>
            </div>
            <svg
              viewBox="0 0 320 42"
              className="w-full h-10 cursor-crosshair"
              aria-label="14-day HRV baseline band"
              onMouseLeave={() => setHoveredHrvIdx(null)}
            >
              <path d={`${bandTopPath} ${bandBottomPath} Z`} fill="#00E5FF" fillOpacity="0.12" />
              <path
                d={hrvLinePath}
                fill="none"
                stroke="#00E5FF"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {corridorPts.map((pt, idx) => (
                <g key={pt.day}>
                  <circle
                    cx={hrvX(idx)}
                    cy={hrvY(pt.value)}
                    r={hoveredHrvIdx === idx || idx === corridorPts.length - 1 ? 3.5 : 0}
                    fill="#00E5FF"
                  />
                  <rect
                    x={hrvX(idx) - 18}
                    y={0}
                    width={36}
                    height={42}
                    fill="transparent"
                    onMouseEnter={() => setHoveredHrvIdx(idx)}
                    onClick={() => setHoveredHrvIdx(idx)}
                  />
                </g>
              ))}
            </svg>
          </div>
        </article>

        {/* 2B. METABOLIC & BIOENERGETIC MODULE */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <Zap className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface">
                {lang === 'en' ? 'Metabolic & Bioenergetic' : '代謝與生物能量'}
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              TIR {profile.metabolic.tir}
            </span>
          </header>

          {/* Continuous Glycemic Curve */}
          <div className="bg-surface border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                  {lang === 'en' ? 'Interstitial Glucose (CGM)' : '連續組織間液血糖 (CGM)'}
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                    {hoveredCgmIdx !== null
                      ? cgmPts[hoveredCgmIdx].value
                      : profile.metabolic.glucose}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    mg/dL ·{' '}
                    {hoveredCgmIdx !== null
                      ? cgmPts[hoveredCgmIdx].time
                      : `CV ${profile.metabolic.cv}`}
                  </span>
                </div>
              </div>
              <span className="font-mono text-mono-sm text-success tabular-nums whitespace-nowrap">
                {profile.metabolic.slope}
              </span>
            </div>

            <svg
              viewBox="0 0 320 48"
              className="w-full h-12 cursor-crosshair"
              aria-label="24-hour continuous glucose curve"
              onMouseLeave={() => setHoveredCgmIdx(null)}
            >
              <rect x="0" y="10" width="320" height="24" fill="#10B981" fillOpacity="0.08" />
              <line x1="0" y1="10" x2="320" y2="10" stroke="#242D40" strokeDasharray="3 3" strokeWidth="1" />
              <line x1="0" y1="34" x2="320" y2="34" stroke="#242D40" strokeDasharray="3 3" strokeWidth="1" />
              <path d={cgmPath} fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinejoin="round" />
              {cgmPts.map((pt, idx) => (
                <g key={pt.time}>
                  <circle
                    cx={cgmX(idx)}
                    cy={cgmY(pt.value)}
                    r={hoveredCgmIdx === idx || idx === cgmPts.length - 1 ? 3.5 : 0}
                    fill="#10B981"
                  />
                  <rect
                    x={cgmX(idx) - 18}
                    y={0}
                    width={36}
                    height={48}
                    fill="transparent"
                    onMouseEnter={() => setHoveredCgmIdx(idx)}
                    onClick={() => setHoveredCgmIdx(idx)}
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* 3-Column Bioenergetic Strip */}
          <div className="grid grid-cols-3 gap-gutter-sm">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">VO2 MAX</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {profile.metabolic.vo2}
              </span>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                {profile.metabolic.vo2Delta}
              </span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'en' ? 'EXPENDITURE' : '能量消耗'}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {profile.metabolic.expenditure}
              </span>
              <span className="font-mono text-mono-sm text-warning tabular-nums">
                {lang === 'en' ? 'Strain' : '負荷'} {profile.metabolic.strain}
              </span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'en' ? 'HYDRATION' : '水合狀態'}
              </span>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {profile.metabolic.hydration}
              </span>
              <span className="font-mono text-mono-sm text-success truncate">
                {profile.metabolic.hydrationLabel[lang]}
              </span>
            </div>
          </div>
        </article>

        {/* 2C. MULTI-SYSTEM BIOMARKER MATRIX */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <FlaskConical className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
                {lang === 'en' ? 'Biomarker Matrix' : '多系統生物指標矩陣'}
              </h2>
            </div>
            <span className="font-label text-label-sm text-on-surface-variant shrink-0 whitespace-nowrap">
              {lang === 'en' ? 'TAP FOR DETAIL' : '點擊檢視詳情'}
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {profile.biomarkers.map((marker) => (
              <button
                key={marker.id}
                type="button"
                onClick={() => onSelectBiomarker(marker)}
                className={`w-full text-left bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  marker.tone === 'secondary'
                    ? 'hover:border-secondary'
                    : marker.tone === 'warning'
                      ? 'hover:border-warning'
                      : 'hover:border-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-on-surface truncate">
                    {marker.title[lang]}
                  </span>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span
                      className={`font-mono text-mono-md tabular-nums ${
                        marker.tone === 'secondary'
                          ? 'text-secondary'
                          : marker.tone === 'warning'
                            ? 'text-warning'
                            : 'text-on-surface'
                      }`}
                    >
                      {marker.value}
                    </span>
                    <span
                      className={`px-gutter-xs py-0.5 rounded-sm font-label text-label-sm ${badgeToneClasses[marker.tone]}`}
                    >
                      {marker.badge[lang]}
                    </span>
                  </div>
                </div>

                {marker.isSleepStacked ? (
                  <>
                    <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-surface">
                      <div className="h-full bg-secondary w-1/4" title="REM 1h 52m" />
                      <div className="h-full bg-primary w-1/5" title="Deep 1h 38m" />
                      <div className="h-full bg-on-surface-variant w-1/2 opacity-50" title="Light 4h 05m" />
                      <div className="h-full bg-warning w-1/12" title="Awake 18m" />
                    </div>
                    <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      <span>{marker.subLeft[lang]}</span>
                      <span>{marker.subRight[lang]}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-gutter-md">
                    <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barToneClasses[marker.tone]}`}
                        style={{ width: `${marker.barPercent}%` }}
                      />
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                      {marker.subLeft[lang]}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </article>

        {/* 3. ANOMALY DETECTION & DIFFERENTIAL RISK ENGINE CARD */}
        <article className="bg-surface-container border border-error rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <Radar className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface">
                {lang === 'en' ? 'Differential Risk Engine' : '差異化風險分析引擎'}
              </h2>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-error-container text-on-error-container font-mono text-mono-sm tabular-nums">
              {profile.risk.confidence}
            </span>
          </header>

          <p className="font-body text-body-md text-on-surface leading-relaxed">
            {profile.risk.summary[lang]}
          </p>

          <div className="grid grid-cols-5 gap-gutter-md items-center bg-surface border border-outline-variant rounded p-gutter-md">
            <div className="col-span-3 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                {lang === 'en' ? 'Contributing Factors' : '主要貢獻因子'}
              </span>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Sympathetic Load' : '交感神經負荷'}
                </span>
                <span className="text-error tabular-nums">{profile.risk.sympatheticLoad}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Core Temp Delta' : '核心體溫差'}
                </span>
                <span className="text-warning tabular-nums">{profile.risk.coreTempDelta}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">
                  {lang === 'en' ? 'Glycemic Var.' : '血糖變異度'}
                </span>
                <span className="text-success tabular-nums">{profile.risk.glycemicVar}</span>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <svg viewBox="0 0 100 100" className="w-24 h-24" aria-label="5-axis physiological risk radar">
                <polygon points="50,10 88,38 74,84 26,84 12,38" fill="none" stroke="#242D40" strokeWidth="1" />
                <polygon points="50,26 72,42 64,70 36,70 28,42" fill="none" stroke="#242D40" strokeWidth="1" />
                <polygon
                  points={profile.risk.radarPolygon}
                  fill="#FF4D6D"
                  fillOpacity="0.22"
                  stroke="#FF4D6D"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>

          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-primary uppercase">
                {lang === 'en' ? 'Suggested Follow-up Check' : '建議後續檢測'}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {lang === 'en'
                  ? 'Run 60s Orthostatic Tilt & log subjective recovery'
                  : '執行 60 秒姿勢性自主神經測試並記錄主觀恢復'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('scans')}
              className="shrink-0 whitespace-nowrap px-gutter-md py-2 rounded bg-primary-container text-on-primary-container border border-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors min-h-[38px]"
            >
              {lang === 'en' ? 'Start Check' : '開始檢測'}
            </button>
          </footer>
        </article>
      </div>
    </section>
  );
}
