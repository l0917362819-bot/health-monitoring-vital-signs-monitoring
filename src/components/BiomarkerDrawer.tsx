import { useState, useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { BiomarkerItem, Lang } from '../data/telemetryData';

interface BiomarkerDrawerProps {
  biomarker: BiomarkerItem | null;
  lang: Lang;
  savedNote?: string;
  onClose: () => void;
  onSaveNote: (biomarkerId: string, note: string) => void;
  onOpenDiagnostics: () => void;
}

export function BiomarkerDrawer({
  biomarker,
  lang,
  savedNote,
  onClose,
  onSaveNote,
  onOpenDiagnostics,
}: BiomarkerDrawerProps) {
  const [noteInput, setNoteInput] = useState('');
  const [hoveredBin, setHoveredBin] = useState<number | null>(null);

  useEffect(() => {
    setNoteInput('');
    setHoveredBin(null);
  }, [biomarker?.id]);

  useEffect(() => {
    if (!biomarker) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [biomarker, onClose]);

  if (!biomarker) return null;

  const badgeToneClasses: Record<BiomarkerItem['tone'], string> = {
    success: 'bg-success-container text-on-success-container',
    primary: 'bg-primary-container text-on-primary-container',
    secondary: 'bg-secondary-container text-on-secondary-container',
    warning: 'bg-warning-container text-on-warning-container',
    error: 'bg-error-container text-on-error-container',
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onSaveNote(biomarker.id, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-gutter-sm sm:p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md dock-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h3 id="drawer-title" className="font-headline text-headline-md text-on-surface truncate">
              {biomarker.drawerTitle[lang]}
            </h3>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {biomarker.refInterval[lang]}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close biomarker drawer' : '關閉生物指標詳情'}
            className="w-9 h-9 rounded bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:border-primary transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex items-baseline justify-between bg-surface border border-outline-variant rounded p-gutter-md">
          <span className="font-mono text-mono-xl text-primary tabular-nums">
            {biomarker.value}
          </span>
          <span
            className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${badgeToneClasses[biomarker.tone]}`}
          >
            {biomarker.drawerStatus[lang]}
          </span>
        </div>

        {/* 90-Day Distribution Histogram */}
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {lang === 'en' ? '90-Day Distribution Histogram' : '90 天歷史分佈直方圖'}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {hoveredBin !== null
                ? `Bin ${hoveredBin + 1}: ${biomarker.histogram[hoveredBin]}%`
                : `n = ${biomarker.sampleCount}`}
            </span>
          </div>
          <div className="h-20 flex items-end gap-1.5 bg-surface border border-outline-variant rounded p-gutter-sm">
            {biomarker.histogram.map((pct, idx) => {
              const isPeak = idx === 2;
              return (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setHoveredBin(idx)}
                  onMouseLeave={() => setHoveredBin(null)}
                  onClick={() => setHoveredBin(idx)}
                  aria-label={`Histogram bin ${idx + 1}: ${pct}%`}
                  style={{ height: `${pct}%` }}
                  className={`flex-1 rounded-sm transition-opacity ${
                    isPeak || hoveredBin === idx
                      ? 'bg-primary'
                      : 'bg-outline-variant hover:bg-primary/60'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span>{biomarker.histMin}</span>
            <span className="text-primary">{biomarker.histCurrent}</span>
            <span>{biomarker.histMax}</span>
          </div>
        </div>

        <p className="font-body text-body-md text-on-surface-variant">
          {savedNote ? `${lang === 'en' ? 'Logged: ' : '最新標記：'}${savedNote}` : biomarker.note[lang]}
        </p>

        <form onSubmit={handleSave} className="flex items-center gap-gutter-sm">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={
              lang === 'en'
                ? 'Add clinical note or symptom tag...'
                : '輸入臨床備註或症狀標籤...'
            }
            className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {lang === 'en' ? 'Save' : '記錄'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenDiagnostics();
          }}
          className="w-full py-2 rounded bg-surface-container-high border border-outline-variant hover:border-primary text-primary font-label text-label-md flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>{lang === 'en' ? 'Open Correlation Drill-Down' : '前往診斷深度關聯分析'}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
