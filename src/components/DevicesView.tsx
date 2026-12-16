import { useState } from 'react';
import { SlidersHorizontal, Radio, Activity } from 'lucide-react';
import {
  BaselineWindow,
  HARDWARE_DEVICES,
  Lang,
  SubjectProfile,
} from '../data/telemetryData';

interface DevicesViewProps {
  profile: SubjectProfile;
  lang: Lang;
  calStatus: string;
  onCalibrateComplete: () => void;
}

const BASELINE_WINDOWS: BaselineWindow[] = ['7D', '14D', '30D', '90D'];

export function DevicesView({
  profile,
  lang,
  calStatus,
  onCalibrateComplete,
}: DevicesViewProps) {
  const [baselineWindow, setBaselineWindow] = useState<BaselineWindow>('14D');
  const [calibrating, setCalibrating] = useState(false);
  const [calibratedNow, setCalibratedNow] = useState(false);
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(null);

  const baseline = profile.baselines[baselineWindow];

  const handleCalibrate = () => {
    if (calibrating) return;
    setCalibrating(true);
    setTimeout(() => {
      setCalibrating(false);
      setCalibratedNow(true);
      onCalibrateComplete();
    }, 900);
  };

  const dotColors: Record<string, string> = {
    success: 'bg-success',
    primary: 'bg-primary',
    secondary: 'bg-secondary',
  };

  const metricColors: Record<string, string> = {
    success: 'text-success',
    primary: 'text-primary',
    secondary: 'text-secondary',
  };

  return (
    <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg" aria-label="Devices and Baselines">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface whitespace-nowrap">
          {lang === 'en' ? 'Devices & Baselines' : '連線裝置與個人基準'}
        </h1>
        <span className="px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-mono text-mono-sm shrink-0 whitespace-nowrap">
          4 / 4 {lang === 'en' ? 'ONLINE' : '線上同步'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-start">
        <div className="flex flex-col gap-gutter-md">
          {/* SIGNAL INTEGRITY & CALIBRATION SUMMARY */}
          <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <SlidersHorizontal className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
                  {lang === 'en' ? 'Signal Integrity' : '訊號完整性與校準'}
                </h2>
              </div>
              <span className="font-mono text-mono-sm text-success tabular-nums shrink-0 whitespace-nowrap">
                {calibrating
                  ? lang === 'en'
                    ? 'CALIBRATING...'
                    : '校準同步中...'
                  : calibratedNow
                    ? 'LOCKED ±0.8 ms'
                    : 'DRIFT ±1.2 ms'}
              </span>
            </header>

            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'COMPOSITE' : '綜合品質'}
                </span>
                <span className="font-mono text-mono-md text-primary tabular-nums">
                  {calStatus}
                </span>
                <span className="font-mono text-mono-sm text-success">
                  {lang === 'en' ? 'Locked' : '鎖定'}
                </span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'ARTIFACT REJ.' : '雜訊抑制'}
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">0.3%</span>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {lang === 'en' ? '24H Mean' : '24H 均值'}
                </span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'LAST SYNC' : '最近同步'}
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {calibratedNow
                    ? lang === 'en'
                      ? 'Just now'
                      : '剛剛'
                    : lang === 'en'
                      ? '12s ago'
                      : '12秒前'}
                </span>
                <span className="font-mono text-mono-sm text-primary">BLE 5.3</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalibrate}
              disabled={calibrating}
              className="w-full py-2.5 rounded bg-primary-container text-on-primary-container border border-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-150 disabled:opacity-60"
            >
              {calibrating
                ? lang === 'en'
                  ? 'Calibrating Multi-Sensor Bus...'
                  : '多感測匯流排校準中...'
                : lang === 'en'
                  ? 'Run Multi-Sensor Calibration'
                  : '執行多感測器即時校準'}
            </button>
          </article>

          {/* CONNECTED HARDWARE MATRIX */}
          <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <Radio className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
                  {lang === 'en' ? 'Connected Hardware' : '已連線生理感測硬體'}
                </h2>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                TELEMETRY BUS
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {HARDWARE_DEVICES.map((device) => {
                const isExpanded = expandedDeviceId === device.id;
                return (
                  <button
                    key={device.id}
                    type="button"
                    onClick={() => setExpandedDeviceId(isExpanded ? null : device.id)}
                    className="w-full text-left bg-surface-container-high border border-outline-variant hover:border-primary rounded p-gutter-md flex flex-col gap-gutter-xs transition-colors"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-xs min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${dotColors[device.statusColor]}`}
                        />
                        <span className="font-title text-title-md text-on-surface truncate">
                          {device.name[lang]}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-mono-sm tabular-nums shrink-0 ${metricColors[device.statusColor]}`}
                      >
                        {device.metricRight[lang]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      <span>{device.specLeft[lang]}</span>
                      <span>{device.specRight[lang]}</span>
                    </div>

                    {isExpanded && (
                      <div className="mt-1 pt-2 border-t border-outline-variant flex items-center justify-between font-mono text-mono-sm text-primary tabular-nums">
                        <span>{device.firmware}</span>
                        <span>Latency {device.latencyMs}ms</span>
                        <span>Loss {device.packetLoss}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </article>
        </div>

        {/* ROLLING PHYSIOLOGICAL BASELINES */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <Activity className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
                {lang === 'en' ? 'Rolling Baselines' : '動態個人生理基準'}
              </h2>
            </div>
            <div
              role="tablist"
              aria-label={lang === 'en' ? 'Baseline window' : '基準視窗'}
              className="inline-flex items-center gap-gutter-xs p-0.5 rounded bg-surface border border-outline-variant"
            >
              {BASELINE_WINDOWS.map((win) => {
                const active = baselineWindow === win;
                return (
                  <button
                    key={win}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setBaselineWindow(win)}
                    className={`px-2 py-1 rounded-sm font-mono text-mono-sm transition-colors ${
                      active
                        ? 'bg-surface-container-high text-primary border border-primary'
                        : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                    }`}
                  >
                    {win}
                  </button>
                );
              })}
            </div>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between py-2 border-b border-outline-variant">
              <span className="font-body text-body-md text-on-surface">
                {lang === 'en' ? 'Resting Heart Rate' : '靜息心率 (RHR)'}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {baseline.rhr}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-outline-variant">
              <span className="font-body text-body-md text-on-surface">
                {lang === 'en' ? 'HRV (RMSSD Corridor)' : '心率變異度 (RMSSD)'}
              </span>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {baseline.hrv}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-outline-variant">
              <span className="font-body text-body-md text-on-surface">
                {lang === 'en' ? 'Nocturnal SpO2' : '夜間血氧飽和度'}
              </span>
              <span className="font-mono text-mono-md text-success tabular-nums">
                {baseline.spo2}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-outline-variant">
              <span className="font-body text-body-md text-on-surface">
                {lang === 'en' ? 'Fasting Glucose' : '空腹基準血糖'}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {baseline.glucose}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="font-body text-body-md text-on-surface">
                {lang === 'en' ? 'Core Temp Baseline' : '核心體溫基準'}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {baseline.temp}
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
