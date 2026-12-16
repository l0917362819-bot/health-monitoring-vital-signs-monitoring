import { useState, useEffect } from 'react';
import { Accessibility, HeartPulse, Trash2 } from 'lucide-react';
import { Lang, SubjectProfile, VitalsLogEntry } from '../data/telemetryData';

interface ScansViewProps {
  profile: SubjectProfile;
  lang: Lang;
  vitalsLog: VitalsLogEntry[];
  onAddLog: (entry: Omit<VitalsLogEntry, 'id'>) => void;
  onDeleteLog: (id: string) => void;
  onOpenEcgModal: () => void;
}

const QUICK_TAGS: { en: string; zh: string }[] = [
  { en: 'High Training Load', zh: '高強度訓練負荷' },
  { en: 'Late Meal (<2h)', zh: '睡前 2 小時進食' },
  { en: 'Electrolyte Bolus', zh: '電解質補充' },
  { en: 'Travel / Jetlag', zh: '跨時區飛行' },
];

export function ScansView({
  profile,
  lang,
  vitalsLog,
  onAddLog,
  onDeleteLog,
  onOpenEcgModal,
}: ScansViewProps) {
  const [tiltState, setTiltState] = useState<'idle' | 'supine' | 'standing' | 'complete'>('idle');
  const [tiltSeconds, setTiltSeconds] = useState(60);
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    if (tiltState !== 'supine' && tiltState !== 'standing') return;
    const timer = setInterval(() => {
      setTiltSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTiltState('complete');
          onAddLog({
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            label: {
              en: `Orthostatic Tilt Δ ${profile.ecg.orthostatic} bpm`,
              zh: `姿勢性自主神經測試 Δ ${profile.ecg.orthostatic} bpm`,
            },
            status: { en: 'Verified', zh: '已驗證' },
            tone: 'primary',
            custom: true,
          });
          return 0;
        }
        if (prev === 31) {
          setTiltState('standing');
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [tiltState, onAddLog, profile.ecg.orthostatic]);

  const startTiltProtocol = () => {
    setTiltSeconds(60);
    setTiltState('supine');
  };

  const finishTiltNow = () => {
    setTiltState('complete');
    setTiltSeconds(0);
    onAddLog({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      label: {
        en: `Orthostatic Tilt Δ ${profile.ecg.orthostatic} bpm`,
        zh: `姿勢性自主神經測試 Δ ${profile.ecg.orthostatic} bpm`,
      },
      status: { en: 'Verified', zh: '已驗證' },
      tone: 'primary',
      custom: true,
    });
  };

  const handleQuickTag = (tag: { en: string; zh: string }) => {
    onAddLog({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      label: tag,
      status: { en: 'Logged', zh: '已記錄' },
      tone: 'primary',
      custom: true,
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNote.trim()) return;
    const text = customNote.trim();
    onAddLog({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      label: { en: text, zh: text },
      status: { en: 'Logged', zh: '已記錄' },
      tone: 'primary',
      custom: true,
    });
    setCustomNote('');
  };

  const statusToneColor: Record<VitalsLogEntry['tone'], string> = {
    success: 'text-success',
    secondary: 'text-secondary',
    primary: 'text-primary',
    warning: 'text-warning',
  };

  return (
    <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg" aria-label="Guided Scans">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {lang === 'en' ? 'Guided Checks & Log' : '引導式檢測與日誌'}
        </h1>
        <span className="font-mono text-mono-sm text-primary shrink-0 whitespace-nowrap">
          {tiltState === 'idle'
            ? lang === 'en'
              ? 'PROTOCOL READY'
              : '協定就緒'
            : tiltState === 'complete'
              ? lang === 'en'
                ? 'CHECK COMPLETE'
                : '檢測完成'
              : `${lang === 'en' ? 'ACTIVE' : '執行中'} · ${tiltSeconds}s`}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-start">
        <div className="flex flex-col gap-gutter-md">
          {/* Protocol 1: 60s Orthostatic Tilt */}
          <article className="bg-surface-container border border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <Accessibility className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <h2 className="font-title text-title-md text-on-surface">
                  {lang === 'en' ? '60s Orthostatic Tilt Check' : '60 秒姿勢性自主神經測試'}
                </h2>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm shrink-0">
                {lang === 'en' ? 'RECOMMENDED' : '建議執行'}
              </span>
            </header>

            <p className="font-body text-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Supine 30s → Standing 30s autonomic response measuring peak HR delta and vagal recovery slope.'
                : '仰臥 30 秒後立即站立 30 秒，量測心率峰值差 (Orthostatic Δ) 與迷走神經恢復斜率。'}
            </p>

            {(tiltState === 'supine' || tiltState === 'standing') && (
              <div className="bg-surface border border-outline-variant rounded p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between font-mono text-mono-sm">
                  <span className="text-primary">
                    {tiltState === 'supine'
                      ? lang === 'en'
                        ? 'PHASE 1: SUPINE BASELINE'
                        : '階段 1：仰臥基準期'
                      : lang === 'en'
                        ? 'PHASE 2: STANDING CHALLENGE'
                        : '階段 2：站立刺激期'}
                  </span>
                  <span className="text-on-surface tabular-nums">{tiltSeconds}s</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${((60 - tiltSeconds) / 60) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {tiltState === 'complete' && (
              <div className="bg-surface border border-success/50 rounded p-gutter-sm flex items-center justify-between font-mono text-mono-sm">
                <span className="text-success">
                  {lang === 'en' ? 'Result Recorded' : '檢測結果已寫入'}
                </span>
                <span className="text-on-surface tabular-nums">
                  Orthostatic Δ {profile.ecg.orthostatic} bpm
                </span>
              </div>
            )}

            <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {lang === 'en' ? 'Last Δ:' : '上次紀錄：'} {profile.ecg.orthostatic} bpm
              </span>
              <div className="flex items-center gap-gutter-xs">
                {(tiltState === 'supine' || tiltState === 'standing') && (
                  <button
                    type="button"
                    onClick={finishTiltNow}
                    className="px-gutter-sm py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary"
                  >
                    {lang === 'en' ? 'Complete Now' : '立即完成'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={startTiltProtocol}
                  className="shrink-0 whitespace-nowrap px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity"
                >
                  {tiltState === 'idle' || tiltState === 'complete'
                    ? lang === 'en'
                      ? 'Begin Check'
                      : '開始檢測'
                    : lang === 'en'
                      ? 'Restart'
                      : '重新計時'}
                </button>
              </div>
            </footer>
          </article>

          {/* Protocol 2: 30s Lead-I ECG Snapshot */}
          <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm telemetry-card-glow">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <HeartPulse className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                <h2 className="font-title text-title-md text-on-surface">
                  {lang === 'en' ? '30s Lead-I ECG Snapshot' : '30 秒 Lead-I 心電圖快照'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenEcgModal}
                className="shrink-0 whitespace-nowrap px-gutter-md py-1.5 rounded bg-surface-container-high border border-outline-variant hover:border-primary text-primary font-label text-label-sm transition-colors"
              >
                {lang === 'en' ? 'Capture' : '擷取'}
              </button>
            </header>
            <p className="font-body text-body-sm text-on-surface-variant">
              {lang === 'en'
                ? '250Hz single-lead waveform acquisition evaluating PR interval, QTc, and ectopic beat frequency.'
                : '250Hz 單導程即時波形擷取，評估 PR 間期、QTc 與心室早期收縮頻率。'}
            </p>
          </article>
        </div>

        {/* Symptom & Context Tagging Log */}
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">
              {lang === 'en' ? 'Symptom & Context Tagging' : '症狀與生理情境標記'}
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {lang === 'en' ? `${vitalsLog.length} Entries` : `今日 ${vitalsLog.length} 筆`}
            </span>
          </header>

          <div className="flex flex-wrap gap-gutter-sm">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag.en}
                type="button"
                onClick={() => handleQuickTag(tag)}
                className="px-gutter-sm py-1.5 rounded bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm transition-colors min-h-[34px]"
              >
                + {tag[lang]}
              </button>
            ))}
          </div>

          <form onSubmit={handleCustomSubmit} className="flex items-center gap-gutter-sm">
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={
                lang === 'en' ? 'Log vitals or symptom note...' : '輸入自訂體徵或情境備註...'
              }
              className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {lang === 'en' ? 'Add' : '新增'}
            </button>
          </form>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
            {vitalsLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 font-mono text-mono-sm"
              >
                <span className="text-on-surface truncate">
                  {entry.time} · {entry.label[lang]}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={statusToneColor[entry.tone]}>{entry.status[lang]}</span>
                  {entry.custom && (
                    <button
                      type="button"
                      onClick={() => onDeleteLog(entry.id)}
                      aria-label={lang === 'en' ? 'Remove log entry' : '刪除紀錄'}
                      className="text-on-surface-variant hover:text-error transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
