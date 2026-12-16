import { LayoutDashboard, Activity, BarChart3, HeartPulse, Radio } from 'lucide-react';
import { Lang, TabId } from '../data/telemetryData';

interface BottomDockProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lang: Lang;
}

const NAV_ITEMS: {
  id: TabId;
  label: { en: string; zh: string };
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'command', label: { en: 'Command', zh: '總覽' }, icon: LayoutDashboard },
  { id: 'diagnostics', label: { en: 'Diag', zh: '診斷' }, icon: Activity },
  { id: 'trends', label: { en: 'Trends', zh: '趨勢' }, icon: BarChart3 },
  { id: 'scans', label: { en: 'Scans', zh: '掃描' }, icon: HeartPulse },
  { id: 'profile', label: { en: 'Devices', zh: '裝置' }, icon: Radio },
];

export function BottomDock({ activeTab, onSelectTab, lang }: BottomDockProps) {
  return (
    <nav
      aria-label={lang === 'en' ? 'Primary destinations' : '主要導覽'}
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[380px] lg:max-w-[440px] z-40 bg-surface-container-high/95 backdrop-blur-md border border-outline-variant rounded-full px-gutter-sm py-gutter-xs dock-shadow"
    >
      <ul className="grid grid-cols-5 items-center gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition-colors duration-150 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-primary-container text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-sm whitespace-nowrap">
                  {item.label[lang]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
