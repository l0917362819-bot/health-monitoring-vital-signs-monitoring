import { useState, useEffect, useCallback } from 'react';
import {
  BiomarkerItem,
  INITIAL_VITALS_LOG,
  Lang,
  SUBJECT_PROFILES,
  TabId,
  VitalsLogEntry,
} from './data/telemetryData';
import { TopTelemetryBar, SensorSyncStrip } from './components/TopTelemetryBar';
import { BottomDock } from './components/BottomDock';
import { CommandCenterView } from './components/CommandCenterView';
import { DiagnosticsView } from './components/DiagnosticsView';
import { TrendsView } from './components/TrendsView';
import { ScansView } from './components/ScansView';
import { DevicesView } from './components/DevicesView';
import { BiomarkerDrawer } from './components/BiomarkerDrawer';
import { QuickScanModal } from './components/QuickScanModal';

const STORAGE_KEYS = {
  profile: 'aegis_active_profile',
  lang: 'aegis_lang',
  notes: 'aegis_biomarker_notes',
  log: 'aegis_vitals_log',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('command');
  const [profileId, setProfileId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.profile) || SUBJECT_PROFILES[0].id;
  });
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    return saved === 'zh' ? 'zh' : 'en';
  });
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.notes);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [vitalsLog, setVitalsLog] = useState<VitalsLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.log);
      return raw ? JSON.parse(raw) : INITIAL_VITALS_LOG;
    } catch {
      return INITIAL_VITALS_LOG;
    }
  });

  const [selectedBiomarker, setSelectedBiomarker] = useState<BiomarkerItem | null>(null);
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [calibratedOverride, setCalibratedOverride] = useState<string | null>(null);

  const activeProfile =
    SUBJECT_PROFILES.find((p) => p.id === profileId) || SUBJECT_PROFILES[0];
  const calStatus = calibratedOverride || activeProfile.calPercent;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, profileId);
  }, [profileId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(savedNotes));
  }, [savedNotes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.log, JSON.stringify(vitalsLog));
  }, [vitalsLog]);

  const handleNavigateTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSaveNote = useCallback((biomarkerId: string, note: string) => {
    setSavedNotes((prev) => ({ ...prev, [biomarkerId]: note }));
  }, []);

  const handleAddLog = useCallback((entry: Omit<VitalsLogEntry, 'id'>) => {
    const newEntry: VitalsLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setVitalsLog((prev) => [newEntry, ...prev]);
  }, []);

  const handleDeleteLog = useCallback((id: string) => {
    setVitalsLog((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCompleteScan = useCallback(
    (summary: { en: string; zh: string }) => {
      handleAddLog({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        label: summary,
        status: { en: 'Verified', zh: '已驗證' },
        tone: 'success',
        custom: true,
      });
    },
    [handleAddLog]
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col relative pb-24">
      <TopTelemetryBar
        activeProfile={activeProfile}
        onSelectProfile={(id) => {
          setProfileId(id);
          setCalibratedOverride(null);
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
        calStatus={calStatus}
        onOpenScan={() => setScanModalOpen(true)}
        onNavigateTab={handleNavigateTab}
      />

      <main className="flex-1 w-full max-w-md lg:max-w-6xl mx-auto px-page-margin pt-gutter-md lg:pt-gutter-lg flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Live Sensor Sync Strip */}
        <SensorSyncStrip lang={lang} onSelectDevice={() => handleNavigateTab('profile')} />

        {activeTab === 'command' && (
          <CommandCenterView
            profile={activeProfile}
            lang={lang}
            onSelectBiomarker={setSelectedBiomarker}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticsView
            profile={activeProfile}
            lang={lang}
            savedNotes={savedNotes}
            onSaveNote={handleSaveNote}
          />
        )}

        {activeTab === 'trends' && <TrendsView profile={activeProfile} lang={lang} />}

        {activeTab === 'scans' && (
          <ScansView
            profile={activeProfile}
            lang={lang}
            vitalsLog={vitalsLog}
            onAddLog={handleAddLog}
            onDeleteLog={handleDeleteLog}
            onOpenEcgModal={() => setScanModalOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <DevicesView
            profile={activeProfile}
            lang={lang}
            calStatus={calStatus}
            onCalibrateComplete={() => setCalibratedOverride('99.7%')}
          />
        )}

        {/* Clinical Disclaimer */}
        <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md pt-gutter-sm">
          {lang === 'en'
            ? 'Telemetry visualization for preventive health tracking only; not intended for medical diagnosis or clinical decision-making.'
            : '本介面僅供預防性健康追蹤與生理遙測視覺化之用，非作為醫療診斷或臨床決策依據。'}
        </p>
      </main>

      <BottomDock activeTab={activeTab} onSelectTab={handleNavigateTab} lang={lang} />

      <BiomarkerDrawer
        biomarker={selectedBiomarker}
        lang={lang}
        savedNote={selectedBiomarker ? savedNotes[selectedBiomarker.id] : undefined}
        onClose={() => setSelectedBiomarker(null)}
        onSaveNote={handleSaveNote}
        onOpenDiagnostics={() => handleNavigateTab('diagnostics')}
      />

      <QuickScanModal
        open={scanModalOpen}
        lang={lang}
        profile={activeProfile}
        onClose={() => setScanModalOpen(false)}
        onCompleteScan={handleCompleteScan}
      />
    </div>
  );
}
