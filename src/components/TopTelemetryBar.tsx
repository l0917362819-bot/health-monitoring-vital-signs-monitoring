import { useState, useRef, useEffect } from 'react';
import { ChevronDown, HeartPulse, Globe } from 'lucide-react';
import {
  HARDWARE_DEVICES,
  Lang,
  SUBJECT_PROFILES,
  SubjectProfile,
  TabId,
} from '../data/telemetryData';

interface TopTelemetryBarProps {
  activeProfile: SubjectProfile;
  onSelectProfile: (profileId: string) => void;
  lang: Lang;
  onToggleLang: () => void;
  calStatus: string;
  onOpenScan: () => void;
  onNavigateTab: (tab: TabId) => void;
}

export function TopTelemetryBar({
  activeProfile,
  onSelectProfile,
  lang,
  onToggleLang,
  calStatus,
  onOpenScan,
  onNavigateTab,
}: TopTelemetryBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant">
      <div className="w-full max-w-md lg:max-w-6xl mx-auto px-page-margin py-2.5 flex items-center justify-between gap-gutter-sm">
        {/* Profile Switcher */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-gutter-sm px-gutter-sm py-1 rounded bg-surface-container border border-outline-variant hover:border-primary transition-colors duration-150 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-mono text-mono-sm flex items-center justify-center border border-primary shrink-0">
              {activeProfile.initials}
            </span>
            <div className="text-left min-w-0">
              <div className="font-title text-title-md text-on-surface leading-tight truncate">
                {activeProfile.name[lang]}
              </div>
              <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums truncate">
                {activeProfile.idLabel[lang]}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute left-0 mt-1.5 w-64 bg-surface-container-high border border-outline-variant rounded-md p-1.5 z-50 dock-shadow flex flex-col gap-1"
            >
              {SUBJECT_PROFILES.map((profile) => {
                const isSelected = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectProfile(profile.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-gutter-sm py-gutter-sm rounded text-left transition-colors ${
                      isSelected
                        ? 'bg-primary-container/60 border border-primary/40'
                        : 'hover:bg-surface-container border border-transparent'
                    }`}
                  >
                    <div>
                      <div className="font-title text-title-md text-on-surface">
                        {profile.name[lang]}
                      </div>
                      <div className="font-mono text-mono-sm text-on-surface-variant">
                        {profile.idLabel[lang].split(' · ')[0]} · {profile.roleTag[lang]}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        profile.readinessTone === 'success' ? 'text-primary' : 'text-warning'
                      }`}
                    >
                      {profile.readinessScore}
                    </span>
                  </button>
                );
              })}

              <div className="border-t border-outline-variant my-1" />

              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-gutter-sm py-2 rounded hover:bg-surface-container text-left transition-colors"
              >
                <span className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <Globe className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  {lang === 'en' ? 'Interface Language' : '介面語言切換'}
                </span>
                <span className="font-mono text-mono-sm text-primary">
                  {lang === 'en' ? 'EN → 繁中' : '繁中 → EN'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Calibration + Quick Scan */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            title={lang === 'en' ? 'View sensor integrity' : '檢視感測器校正狀態'}
            className="whitespace-nowrap inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm tabular-nums hover:opacity-90 transition-opacity min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>
              {calStatus} {lang === 'en' ? 'CAL' : '校準'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenScan}
            className="whitespace-nowrap inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 active:scale-95 transition-all duration-150 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-surface"
          >
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'en' ? 'Scan' : '快篩'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

interface SensorSyncStripProps {
  lang: Lang;
  onSelectDevice: () => void;
}

export function SensorSyncStrip({ lang, onSelectDevice }: SensorSyncStripProps) {
  const dotColors: Record<string, string> = {
    success: 'bg-success',
    primary: 'bg-primary',
    secondary: 'bg-secondary',
  };

  return (
    <div className="grid grid-cols-4 gap-gutter-xs lg:gap-gutter-sm">
      {HARDWARE_DEVICES.map((device) => (
        <button
          key={device.id}
          type="button"
          onClick={onSelectDevice}
          className="flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-sm bg-surface-container border border-outline-variant hover:border-primary/60 transition-colors text-left min-w-0"
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[device.statusColor]}`} />
          <span className="font-mono text-mono-sm text-on-surface truncate tabular-nums">
            {device.shortStrip[lang]}
          </span>
        </button>
      ))}
    </div>
  );
}
