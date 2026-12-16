import { useState, useEffect } from 'react';
import { HeartPulse, X, CheckCircle2 } from 'lucide-react';
import { Lang, SubjectProfile } from '../data/telemetryData';

interface QuickScanModalProps {
  open: boolean;
  lang: Lang;
  profile: SubjectProfile;
  onClose: () => void;
  onCompleteScan: (summary: { en: string; zh: string }) => void;
}

export function QuickScanModal({
  open,
  lang,
  profile,
  onClose,
  onCompleteScan,
}: QuickScanModalProps) {
  const [capturing, setCapturing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) {
      setCapturing(false);
      setProgress(0);
      setDone(false);
    }
  }, [open]);

  useEffect(() => {
    if (!capturing) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setCapturing(false);
          setDone(true);
          return 100;
        }
        return prev + 10;
      });
    }, 140);
    return () => clearInterval(interval);
  }, [capturing]);

  if (!open) return null;

  const handleComplete = () => {
    onCompleteScan({
      en: `250Hz Lead-I Snapshot · ${profile.ecg.rhr} bpm · QTc ${profile.ecg.qtcMs}ms`,
      zh: `250Hz 單導程心電快照 · ${profile.ecg.rhr} bpm · QTc ${profile.ecg.qtcMs}ms`,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/85 backdrop-blur-xs flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface-container border border-primary rounded-lg p-gutter-lg flex flex-col gap-gutter-md dock-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <HeartPulse className="w-5 h-5 text-primary" aria-hidden="true" />
            <h3 id="scan-modal-title" className="font-headline text-headline-md text-on-surface">
              {lang === 'en' ? 'Live Sensor Calibration' : '即時感測器校準快篩'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close scan modal' : '關閉掃描視窗'}
            className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:border-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="bg-surface border border-outline-variant rounded p-gutter-md flex flex-col items-center gap-gutter-sm">
          <span className="font-mono text-mono-xl text-primary tabular-nums">
            {capturing ? `${progress}%` : done ? 'LOCKED' : '250 Hz'}
          </span>
          <svg viewBox="0 0 280 42" className="w-full h-10" aria-hidden="true">
            <path
              d="M0,24 L18,24 L22,21 L26,24 L34,24 L37,27 L41,5 L45,35 L49,24 L58,24 Q64,18 70,24 L92,24 L96,21 L100,24 L108,24 L111,27 L115,5 L119,35 L123,24 L132,24 Q138,18 144,24 L166,24 L170,21 L174,24 L182,24 L185,27 L189,5 L193,35 L197,24 L206,24 Q212,18 218,24 L240,24 L244,21 L248,24 L256,24 L259,27 L263,5 L267,35 L271,24 L280,24"
              fill="none"
              stroke={done ? '#10B981' : '#00E5FF'}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-body text-body-sm text-on-surface-variant text-center">
            {done
              ? lang === 'en'
                ? `Snapshot verified: Sinus rhythm ${profile.ecg.rhr} bpm, PR ${profile.ecg.prMs}ms, QTc ${profile.ecg.qtcMs}ms.`
                : `快照驗證完成：竇性心律 ${profile.ecg.rhr} bpm，PR ${profile.ecg.prMs}ms，QTc ${profile.ecg.qtcMs}ms。`
              : lang === 'en'
                ? `Lead-I ECG & PPG optical lock verified at ${profile.calPercent} signal-to-noise ratio.`
                : `Lead-I 心電與 PPG 光學鎖定，信噪比 ${profile.calPercent}。`}
          </span>
          {capturing && (
            <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-gutter-sm">
          {!done && !capturing && (
            <button
              type="button"
              onClick={() => {
                setProgress(0);
                setCapturing(true);
              }}
              className="flex-1 py-2.5 rounded bg-surface-container-high border border-primary text-primary font-label text-label-md hover:bg-primary/10 transition-colors"
            >
              {lang === 'en' ? 'Run 2s Lock' : '執行 2 秒鎖定'}
            </button>
          )}
          <button
            type="button"
            onClick={handleComplete}
            className="flex-1 py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
          >
            {done && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
            <span>{lang === 'en' ? 'Complete Snapshot' : '完成並寫入日誌'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
