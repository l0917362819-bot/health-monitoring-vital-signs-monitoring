export type TabId = 'command' | 'diagnostics' | 'trends' | 'scans' | 'profile';
export type Lang = 'en' | 'zh';
export type TimeRange = '1H' | '24H' | '7D' | '30D' | '90D' | 'LAB';
export type BaselineWindow = '7D' | '14D' | '30D' | '90D';
export type OverlayKey = 'hrv_glucose' | 'rhr_spo2' | 'sleep_cortisol';

export interface BiomarkerItem {
  id: string;
  title: { en: string; zh: string };
  drawerTitle: { en: string; zh: string };
  value: string;
  badge: { en: string; zh: string };
  drawerStatus: { en: string; zh: string };
  tone: 'success' | 'primary' | 'secondary' | 'warning' | 'error';
  refInterval: { en: string; zh: string };
  percentile: { en: string; zh: string };
  subLeft: { en: string; zh: string };
  subRight: { en: string; zh: string };
  barPercent: number;
  isSleepStacked?: boolean;
  note: { en: string; zh: string };
  histogram: number[];
  histMin: string;
  histCurrent: string;
  histMax: string;
  sampleCount: number;
}

export interface HeatmapDay {
  day: number;
  dateLabel: string;
  status: 'baseline' | 'strain' | 'anomaly' | 'today';
  opacity: number;
  readiness: number;
  hrv: number;
  rhr: number;
  tir: string;
  note: { en: string; zh: string };
}

export interface HardwareDevice {
  id: string;
  name: { en: string; zh: string };
  statusColor: 'success' | 'primary' | 'secondary';
  metricRight: { en: string; zh: string };
  specLeft: { en: string; zh: string };
  specRight: { en: string; zh: string };
  shortStrip: { en: string; zh: string };
  firmware: string;
  latencyMs: number;
  packetLoss: string;
}

export interface VitalsLogEntry {
  id: string;
  time: string;
  label: { en: string; zh: string };
  status: { en: string; zh: string };
  tone: 'success' | 'secondary' | 'primary' | 'warning';
  custom?: boolean;
}

export interface SubjectProfile {
  id: string;
  initials: string;
  name: { en: string; zh: string };
  roleTag: { en: string; zh: string };
  idLabel: { en: string; zh: string };
  calPercent: string;
  readinessScore: number;
  readinessStatus: { en: string; zh: string };
  readinessTone: 'success' | 'warning';
  readinessDelta: string;
  baseline7D: string;
  ecg: {
    rhythmLabel: { en: string; zh: string };
    prMs: number;
    qtcMs: number;
    rhr: number;
    rhrDelta: string;
    hrv: number;
    hrvBand: string;
    hrvPct: string;
    orthostatic: string;
    bp: string;
    map: string;
    corridorPoints: { day: string; value: number; bandLow: number; bandHigh: number }[];
  };
  metabolic: {
    tir: string;
    glucose: number;
    cv: string;
    slope: string;
    vo2: string;
    vo2Delta: string;
    expenditure: string;
    strain: string;
    hydration: string;
    hydrationLabel: { en: string; zh: string };
    curvePoints: { time: string; value: number }[];
  };
  risk: {
    confidence: string;
    summary: { en: string; zh: string };
    sympatheticLoad: string;
    coreTempDelta: string;
    glycemicVar: string;
    radarPolygon: string;
  };
  biomarkers: BiomarkerItem[];
  baselines: Record<
    BaselineWindow,
    { rhr: string; hrv: string; spo2: string; glucose: string; temp: string }
  >;
  heatmap: HeatmapDay[];
  trajectory: {
    acwr: string;
    strainIndex: string;
    points: { label: string; readiness: number; strain: number }[];
  };
  circadian: {
    phaseShift: { en: string; zh: string };
    vo2Score: number;
    autonomicScore: number;
    metabolicScore: number;
    circadianScore: number;
    radarPolygon: string;
  };
}

export const SUBJECT_PROFILES: SubjectProfile[] = [
  {
    id: 'ev',
    initials: 'EV',
    name: { en: 'Dr. E. Vance', zh: '林詠晴醫師' },
    roleTag: { en: 'Primary Subject', zh: '主要受試者' },
    idLabel: { en: 'ID-049 · LAB-SYNC', zh: 'ID-049 · 檢驗同步' },
    calPercent: '99.4%',
    readinessScore: 92,
    readinessStatus: { en: 'OPTIMAL', zh: '最佳' },
    readinessTone: 'success',
    readinessDelta: '+4.2',
    baseline7D: '87.8',
    ecg: {
      rhythmLabel: { en: 'SINUS RHYTHM · QTc 408ms', zh: '竇性心律 · QTc 408ms' },
      prMs: 156,
      qtcMs: 408,
      rhr: 49,
      rhrDelta: '-2.1 vs 14D',
      hrv: 68,
      hrvBand: '61–74',
      hrvPct: '68 ms · 68th pct',
      orthostatic: '+11',
      bp: '114/72',
      map: 'MAP 86 · Stable',
      corridorPoints: [
        { day: 'D-13', value: 64, bandLow: 59, bandHigh: 72 },
        { day: 'D-11', value: 66, bandLow: 60, bandHigh: 73 },
        { day: 'D-9', value: 62, bandLow: 58, bandHigh: 71 },
        { day: 'D-7', value: 65, bandLow: 60, bandHigh: 72 },
        { day: 'D-5', value: 69, bandLow: 61, bandHigh: 74 },
        { day: 'D-3', value: 61, bandLow: 58, bandHigh: 70 },
        { day: 'D-2', value: 67, bandLow: 60, bandHigh: 73 },
        { day: 'D-1', value: 70, bandLow: 61, bandHigh: 75 },
        { day: 'Today', value: 68, bandLow: 61, bandHigh: 74 },
      ],
    },
    metabolic: {
      tir: '98.4%',
      glucose: 91,
      cv: '12.4%',
      slope: '0.2 mg/dL/min →',
      vo2: '54.8',
      vo2Delta: '+0.6 mL/kg',
      expenditure: '2,480',
      strain: '14.2',
      hydration: '96.2%',
      hydrationLabel: { en: 'Euhydrated', zh: '體液平衡' },
      curvePoints: [
        { time: '00:00', value: 86 },
        { time: '03:00', value: 84 },
        { time: '06:00', value: 88 },
        { time: '09:00', value: 106 },
        { time: '12:00', value: 94 },
        { time: '15:00', value: 87 },
        { time: '18:00', value: 104 },
        { time: '21:00', value: 93 },
        { time: 'Now', value: 91 },
      ],
    },
    risk: {
      confidence: '87% CONF',
      summary: {
        en: 'Multi-parameter nocturnal drift detected: +4.8 bpm RHR nadir, -14% overnight RMSSD, and +38m circadian phase shift.',
        zh: '偵測到多參數夜間偏移：靜息心率最低點 +4.8 bpm、夜間 RMSSD -14%，以及 +38 分鐘晝夜節律相位差。',
      },
      sympatheticLoad: '+22%',
      coreTempDelta: '+0.3°C',
      glycemicVar: '12.4%',
      radarPolygon: '50,16 80,44 65,78 34,68 24,39',
    },
    biomarkers: [
      {
        id: 'hscrp',
        title: { en: 'Cardiovascular · hs-CRP', zh: '心血管 · hs-CRP' },
        drawerTitle: { en: 'hs-CRP (Cardiovascular)', zh: 'hs-CRP · 發炎指標' },
        value: '0.42 mg/L',
        badge: { en: 'OPT', zh: '最佳' },
        drawerStatus: { en: 'OPTIMAL', zh: '最佳' },
        tone: 'success',
        refInterval: { en: 'Ref: < 1.0 mg/L', zh: '參考區間: < 1.0 mg/L · 檢驗同步' },
        percentile: { en: '94th percentile corridor', zh: '第 94 百分位區間' },
        subLeft: { en: 'ApoB 68 · 0–1.0', zh: 'ApoB 68 · 0–1.0' },
        subRight: { en: '0–1.0 mg/L', zh: '0–1.0 mg/L' },
        barPercent: 25,
        note: {
          en: '94th percentile low-inflammation corridor; consistent with 90-day ApoB 68 mg/dL.',
          zh: '處於低發炎第 94 百分位區間；與 90 天 ApoB 68 mg/dL 結果一致。',
        },
        histogram: [25, 50, 100, 75, 40, 20],
        histMin: '0.20',
        histCurrent: '0.42',
        histMax: '1.00 mg/L',
        sampleCount: 12,
      },
      {
        id: 'spo2',
        title: { en: 'Respiratory · SpO2 / RR', zh: '呼吸系統 · SpO2 / 呼吸率' },
        drawerTitle: { en: 'Respiratory · Nocturnal SpO2', zh: '呼吸系統 · 夜間血氧 SpO2' },
        value: '98.6% · 14.2',
        badge: { en: 'OPT', zh: '最佳' },
        drawerStatus: { en: 'OPTIMAL', zh: '最佳' },
        tone: 'primary',
        refInterval: { en: 'Ref: 95.0 – 100%', zh: '參考區間: 95.0 – 100%' },
        percentile: { en: 'Zero desaturation events', zh: '無夜間血氧下降事件' },
        subLeft: { en: 'RR 14.2 br/min', zh: '呼吸率 14.2 次/分' },
        subRight: { en: '95–100%', zh: '95–100%' },
        barPercent: 92,
        note: {
          en: 'Mean nocturnal oxygen saturation 98.6% with respiratory rate 14.2 br/min and zero desaturation events.',
          zh: '平均夜間血氧飽和度 98.6%，呼吸率 14.2 次/分，無異常血氧下降事件。',
        },
        histogram: [15, 30, 55, 95, 100, 60],
        histMin: '95.0%',
        histCurrent: '98.6%',
        histMax: '100%',
        sampleCount: 30,
      },
      {
        id: 'sleep',
        title: { en: 'Sleep Architecture', zh: '睡眠結構組成' },
        drawerTitle: { en: 'Sleep Architecture', zh: '睡眠結構 · 晝夜節律' },
        value: '7h 35m',
        badge: { en: '-14m DEBT', zh: '-14m 睡眠債' },
        drawerStatus: { en: 'CIRCADIAN', zh: '節律偏移' },
        tone: 'secondary',
        refInterval: { en: 'Target: 7h 45m (-14m Debt)', zh: '目標: 7h 45m (-14m 睡眠債)' },
        percentile: { en: 'Efficiency 94%', zh: '睡眠效率 94%' },
        subLeft: { en: 'REM 1h52 · Deep 1h38', zh: 'REM 1h52 · 深眠 1h38' },
        subRight: { en: 'Eff 94%', zh: '效率 94%' },
        barPercent: 86,
        isSleepStacked: true,
        note: {
          en: 'REM 1h 52m (24.6%), Deep 1h 38m (21.5%), Light 4h 05m (53.9%), Awake 18m. Phase onset delayed +38m.',
          zh: 'REM 1h 52m (24.6%)、深眠 1h 38m (21.5%)、淺眠 4h 05m (53.9%)、清醒 18m。入睡相位延遲 +38 分。',
        },
        histogram: [20, 45, 70, 100, 80, 35],
        histMin: '6h 15m',
        histCurrent: '7h 35m',
        histMax: '8h 30m',
        sampleCount: 30,
      },
      {
        id: 'inflammatory',
        title: { en: 'Inflammatory · CK / IL-6', zh: '發炎與恢復 · CK / IL-6' },
        drawerTitle: { en: 'Inflammatory · CK / IL-6', zh: '發炎反應 · CK / IL-6' },
        value: '184 U/L',
        badge: { en: 'STRAIN', zh: '負荷升高' },
        drawerStatus: { en: 'STRAIN', zh: '負荷升高' },
        tone: 'warning',
        refInterval: { en: 'Ref: 30 – 200 U/L', zh: '參考區間: 30 – 200 U/L' },
        percentile: { en: '+28% vs 30D mean', zh: '高於 30 日均值 +28%' },
        subLeft: { en: 'IL-6 1.1 pg/mL', zh: 'IL-6 1.1 pg/mL' },
        subRight: { en: 'Clearance ~36h', zh: '預計 36h 代謝' },
        barPercent: 80,
        note: {
          en: 'Post-threshold session creatine kinase elevation (+28% above 30D mean). Expected clearance in 36h.',
          zh: '高強度閾值訓練後肌酸激酶上升（較 30 日均值高 +28%），預計於 36 小時內清除。',
        },
        histogram: [40, 85, 65, 50, 95, 30],
        histMin: '75 U/L',
        histCurrent: '184 U/L',
        histMax: '220 U/L',
        sampleCount: 14,
      },
      {
        id: 'neuromuscular',
        title: { en: 'Neuromuscular Readiness', zh: '神經肌肉準備度' },
        drawerTitle: { en: 'Neuromuscular · CMJ Power', zh: '神經肌肉 · CMJ 爆發力' },
        value: '4.8 kW/kg',
        badge: { en: 'OPT', zh: '最佳' },
        drawerStatus: { en: 'OPTIMAL', zh: '最佳' },
        tone: 'success',
        refInterval: { en: 'Ref: > 4.4 kW/kg', zh: '參考區間: > 4.4 kW/kg' },
        percentile: { en: 'Symmetry 98.9%', zh: '雙側對稱性 98.9%' },
        subLeft: { en: 'Symmetry 98.9%', zh: '對稱性 98.9%' },
        subRight: { en: 'Peak 4.9 kW/kg', zh: '峰值 4.9 kW/kg' },
        barPercent: 84,
        note: {
          en: 'Countermovement jump peak power and grip symmetry within 2.1% of 30D peak baseline.',
          zh: '反向跳躍峰值功率與握力對稱性維持在 30 日峰值基準 2.1% 誤差範圍內。',
        },
        histogram: [15, 35, 65, 90, 100, 50],
        histMin: '4.1 kW/kg',
        histCurrent: '4.8 kW/kg',
        histMax: '5.1 kW/kg',
        sampleCount: 18,
      },
    ],
    baselines: {
      '7D': { rhr: '50.4 ± 1.5 bpm', hrv: '68.1 ms (62–75)', spo2: '98.5% (Min 97.0%)', glucose: '90 mg/dL · CV 11.8%', temp: '36.44 ± 0.12 °C' },
      '14D': { rhr: '51.1 ± 1.8 bpm', hrv: '67.4 ms (61–74)', spo2: '98.4% (Min 96.8%)', glucose: '89 mg/dL · CV 12.4%', temp: '36.42 ± 0.15 °C' },
      '30D': { rhr: '51.8 ± 2.1 bpm', hrv: '65.9 ms (59–73)', spo2: '98.3% (Min 96.4%)', glucose: '91 mg/dL · CV 13.1%', temp: '36.40 ± 0.18 °C' },
      '90D': { rhr: '52.3 ± 2.4 bpm', hrv: '64.2 ms (57–72)', spo2: '98.2% (Min 96.1%)', glucose: '92 mg/dL · CV 13.6%', temp: '36.39 ± 0.20 °C' },
    },
    heatmap: Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      if (day === 30) {
        return { day, dateLabel: 'Dec 16 (Today)', status: 'today' as const, opacity: 1, readiness: 92, hrv: 68, rhr: 49, tir: '98.4%', note: { en: 'Current cycle · Optimal recovery locked', zh: '今日週期 · 恢復狀態最佳' } };
      }
      if (day === 9) {
        return { day, dateLabel: 'Nov 25', status: 'anomaly' as const, opacity: 0.9, readiness: 71, hrv: 53, rhr: 56, tir: '91.2%', note: { en: 'Multi-axis nocturnal drift (+5.2 bpm RHR, -21% HRV)', zh: '多軸夜間偏移（RHR +5.2 bpm, HRV -21%）' } };
      }
      if (day === 4 || day === 10 || day === 23) {
        return { day, dateLabel: day === 4 ? 'Nov 20' : day === 10 ? 'Nov 26' : 'Dec 09', status: 'strain' as const, opacity: 0.85, readiness: 79, hrv: 59, rhr: 53, tir: '94.8%', note: { en: '1.5 SD threshold training strain elevation', zh: '1.5 SD 訓練負荷升高' } };
      }
      return {
        day,
        dateLabel: `Day ${day}`,
        status: 'baseline' as const,
        opacity: [0.8, 0.9, 0.7, 0.85, 0.8, 0.9, 0.8, 0.75][i % 8],
        readiness: 87 + (i % 6),
        hrv: 64 + (i % 7),
        rhr: 49 + (i % 3),
        tir: `${(96.5 + (i % 3) * 0.7).toFixed(1)}%`,
        note: { en: 'Within ±1 SD physiological baseline corridor', zh: '位於 ±1 SD 生理基準區間內' },
      };
    }),
    trajectory: {
      acwr: 'ACWR 1.08',
      strainIndex: '14.2',
      points: [
        { label: 'D-28', readiness: 86, strain: 11.4 },
        { label: 'D-24', readiness: 89, strain: 12.1 },
        { label: 'D-20', readiness: 80, strain: 15.6 },
        { label: 'D-16', readiness: 72, strain: 17.8 },
        { label: 'D-12', readiness: 83, strain: 14.0 },
        { label: 'D-8', readiness: 88, strain: 12.8 },
        { label: 'D-4', readiness: 90, strain: 13.5 },
        { label: 'Today', readiness: 92, strain: 14.2 },
      ],
    },
    circadian: {
      phaseShift: { en: '+38m Phase Shift', zh: '+38 分相位差' },
      vo2Score: 94,
      autonomicScore: 91,
      metabolicScore: 96,
      circadianScore: 82,
      radarPolygon: '50,14 84,40 70,80 30,74 18,40',
    },
  },
  {
    id: 'mc',
    initials: 'MC',
    name: { en: 'M. Chen', zh: '陳敏哲' },
    roleTag: { en: 'Endurance Cohort', zh: '耐力研究組' },
    idLabel: { en: 'ID-118 · VO2-LAB', zh: 'ID-118 · VO2 實驗室' },
    calPercent: '98.9%',
    readinessScore: 84,
    readinessStatus: { en: 'STRAIN', zh: '負荷中' },
    readinessTone: 'warning',
    readinessDelta: '-1.8',
    baseline7D: '85.8',
    ecg: {
      rhythmLabel: { en: 'SINUS BRADYCARDIA · QTc 414ms', zh: '竇性緩脈 · QTc 414ms' },
      prMs: 162,
      qtcMs: 414,
      rhr: 54,
      rhrDelta: '+3.2 vs 14D',
      hrv: 56,
      hrvBand: '58–71',
      hrvPct: '56 ms · 34th pct',
      orthostatic: '+16',
      bp: '118/76',
      map: 'MAP 90 · Mild Drift',
      corridorPoints: [
        { day: 'D-13', value: 65, bandLow: 58, bandHigh: 71 },
        { day: 'D-11', value: 64, bandLow: 58, bandHigh: 71 },
        { day: 'D-9', value: 61, bandLow: 57, bandHigh: 70 },
        { day: 'D-7', value: 63, bandLow: 57, bandHigh: 70 },
        { day: 'D-5', value: 59, bandLow: 56, bandHigh: 69 },
        { day: 'D-3', value: 55, bandLow: 56, bandHigh: 69 },
        { day: 'D-2', value: 54, bandLow: 56, bandHigh: 68 },
        { day: 'D-1', value: 57, bandLow: 56, bandHigh: 68 },
        { day: 'Today', value: 56, bandLow: 58, bandHigh: 71 },
      ],
    },
    metabolic: {
      tir: '95.8%',
      glucose: 98,
      cv: '15.1%',
      slope: '+0.6 mg/dL/min ↗',
      vo2: '61.2',
      vo2Delta: '+0.4 mL/kg',
      expenditure: '3,120',
      strain: '17.4',
      hydration: '93.8%',
      hydrationLabel: { en: '-1.4% Deficit', zh: '-1.4% 輕微缺水' },
      curvePoints: [
        { time: '00:00', value: 92 },
        { time: '03:00', value: 88 },
        { time: '06:00', value: 94 },
        { time: '09:00', value: 118 },
        { time: '12:00', value: 102 },
        { time: '15:00', value: 91 },
        { time: '18:00', value: 112 },
        { time: '21:00', value: 99 },
        { time: 'Now', value: 98 },
      ],
    },
    risk: {
      confidence: '91% CONF',
      summary: {
        en: 'Sympathetic overdrive signature: +3.2 bpm RHR above 14D corridor, -18% RMSSD suppression following VO2 interval block.',
        zh: '交感神經負荷偏高：RHR 較 14 日基準高 +3.2 bpm，高強度間歇訓練後 RMSSD 下降 -18%。',
      },
      sympatheticLoad: '+31%',
      coreTempDelta: '+0.4°C',
      glycemicVar: '15.1%',
      radarPolygon: '50,12 84,48 68,82 31,72 19,37',
    },
    biomarkers: [
      {
        id: 'hscrp',
        title: { en: 'Cardiovascular · hs-CRP', zh: '心血管 · hs-CRP' },
        drawerTitle: { en: 'hs-CRP (Cardiovascular)', zh: 'hs-CRP · 發炎指標' },
        value: '0.78 mg/L',
        badge: { en: 'OPT', zh: '正常' },
        drawerStatus: { en: 'OPTIMAL', zh: '正常' },
        tone: 'success',
        refInterval: { en: 'Ref: < 1.0 mg/L', zh: '參考區間: < 1.0 mg/L' },
        percentile: { en: '72nd percentile corridor', zh: '第 72 百分位區間' },
        subLeft: { en: 'ApoB 74 · 0–1.0', zh: 'ApoB 74 · 0–1.0' },
        subRight: { en: '0–1.0 mg/L', zh: '0–1.0 mg/L' },
        barPercent: 52,
        note: {
          en: 'Mild transient elevation after marathon pace block; ApoB remains stable at 74 mg/dL.',
          zh: '長距離配速訓練後輕微暫時性上升，ApoB 維持穩定於 74 mg/dL。',
        },
        histogram: [20, 40, 80, 100, 60, 25],
        histMin: '0.30',
        histCurrent: '0.78',
        histMax: '1.20 mg/L',
        sampleCount: 10,
      },
      {
        id: 'spo2',
        title: { en: 'Respiratory · SpO2 / RR', zh: '呼吸系統 · SpO2 / 呼吸率' },
        drawerTitle: { en: 'Respiratory · Nocturnal SpO2', zh: '呼吸系統 · 夜間血氧 SpO2' },
        value: '97.9% · 15.4',
        badge: { en: 'OPT', zh: '最佳' },
        drawerStatus: { en: 'OPTIMAL', zh: '最佳' },
        tone: 'primary',
        refInterval: { en: 'Ref: 95.0 – 100%', zh: '參考區間: 95.0 – 100%' },
        percentile: { en: 'Mild RR elevation (+1.1)', zh: '呼吸率輕微上升 (+1.1)' },
        subLeft: { en: 'RR 15.4 br/min', zh: '呼吸率 15.4 次/分' },
        subRight: { en: '95–100%', zh: '95–100%' },
        barPercent: 86,
        note: {
          en: 'Nocturnal SpO2 steady at 97.9%; respiratory rate slightly elevated (+1.1 br/min vs baseline).',
          zh: '夜間血氧穩定於 97.9%，呼吸率略升 (+1.1 次/分)。',
        },
        histogram: [10, 25, 65, 100, 85, 45],
        histMin: '95.0%',
        histCurrent: '97.9%',
        histMax: '100%',
        sampleCount: 30,
      },
      {
        id: 'sleep',
        title: { en: 'Sleep Architecture', zh: '睡眠結構組成' },
        drawerTitle: { en: 'Sleep Architecture', zh: '睡眠結構 · 晝夜節律' },
        value: '6h 58m',
        badge: { en: '-47m DEBT', zh: '-47m 睡眠債' },
        drawerStatus: { en: 'CIRCADIAN', zh: '節律偏移' },
        tone: 'secondary',
        refInterval: { en: 'Target: 7h 45m (-47m Debt)', zh: '目標: 7h 45m (-47m 睡眠債)' },
        percentile: { en: 'Efficiency 89%', zh: '睡眠效率 89%' },
        subLeft: { en: 'REM 1h34 · Deep 1h18', zh: 'REM 1h34 · 深眠 1h18' },
        subRight: { en: 'Eff 89%', zh: '效率 89%' },
        barPercent: 74,
        isSleepStacked: true,
        note: {
          en: 'REM 1h 34m, Deep 1h 18m, Light 4h 06m, Awake 26m. Prioritize earlier sleep onset tonight.',
          zh: 'REM 1h 34m、深眠 1h 18m、淺眠 4h 06m、清醒 26m。建議今晚提早就寢。',
        },
        histogram: [35, 60, 100, 75, 45, 20],
        histMin: '6h 00m',
        histCurrent: '6h 58m',
        histMax: '8h 20m',
        sampleCount: 30,
      },
      {
        id: 'inflammatory',
        title: { en: 'Inflammatory · CK / IL-6', zh: '發炎與恢復 · CK / IL-6' },
        drawerTitle: { en: 'Inflammatory · CK / IL-6', zh: '發炎反應 · CK / IL-6' },
        value: '216 U/L',
        badge: { en: 'STRAIN', zh: '負荷警戒' },
        drawerStatus: { en: 'STRAIN', zh: '負荷警戒' },
        tone: 'warning',
        refInterval: { en: 'Ref: 30 – 200 U/L', zh: '參考區間: 30 – 200 U/L' },
        percentile: { en: '+41% vs 30D mean', zh: '高於 30 日均值 +41%' },
        subLeft: { en: 'IL-6 1.6 pg/mL', zh: 'IL-6 1.6 pg/mL' },
        subRight: { en: 'Deload advised', zh: '建議減量' },
        barPercent: 90,
        note: {
          en: 'Elevated CK following eccentric track session. Recommend Zone 1 active recovery for 48h.',
          zh: '場地間歇後 CK 顯著升高，建議未來 48 小時進行 Zone 1 主動恢復。',
        },
        histogram: [20, 45, 70, 85, 100, 60],
        histMin: '90 U/L',
        histCurrent: '216 U/L',
        histMax: '250 U/L',
        sampleCount: 14,
      },
      {
        id: 'neuromuscular',
        title: { en: 'Neuromuscular Readiness', zh: '神經肌肉準備度' },
        drawerTitle: { en: 'Neuromuscular · CMJ Power', zh: '神經肌肉 · CMJ 爆發力' },
        value: '4.5 kW/kg',
        badge: { en: 'OPT', zh: '達標' },
        drawerStatus: { en: 'OPTIMAL', zh: '達標' },
        tone: 'success',
        refInterval: { en: 'Ref: > 4.4 kW/kg', zh: '參考區間: > 4.4 kW/kg' },
        percentile: { en: 'Symmetry 97.4%', zh: '雙側對稱性 97.4%' },
        subLeft: { en: 'Symmetry 97.4%', zh: '對稱性 97.4%' },
        subRight: { en: 'Peak 4.9 kW/kg', zh: '峰值 4.9 kW/kg' },
        barPercent: 72,
        note: {
          en: 'Power output down 6% from peak; consistent with cumulative endurance training load.',
          zh: '輸出功率較峰值略降 6%，符合近期累積耐力負荷狀態。',
        },
        histogram: [25, 55, 100, 80, 45, 20],
        histMin: '4.0 kW/kg',
        histCurrent: '4.5 kW/kg',
        histMax: '5.0 kW/kg',
        sampleCount: 18,
      },
    ],
    baselines: {
      '7D': { rhr: '53.8 ± 1.9 bpm', hrv: '57.2 ms (52–64)', spo2: '98.0% (Min 96.4%)', glucose: '96 mg/dL · CV 14.8%', temp: '36.58 ± 0.16 °C' },
      '14D': { rhr: '52.4 ± 2.0 bpm', hrv: '61.5 ms (56–68)', spo2: '98.2% (Min 96.6%)', glucose: '94 mg/dL · CV 13.9%', temp: '36.51 ± 0.14 °C' },
      '30D': { rhr: '51.9 ± 1.8 bpm', hrv: '63.1 ms (57–70)', spo2: '98.3% (Min 96.7%)', glucose: '92 mg/dL · CV 13.2%', temp: '36.48 ± 0.15 °C' },
      '90D': { rhr: '51.6 ± 2.1 bpm', hrv: '64.0 ms (58–71)', spo2: '98.4% (Min 96.8%)', glucose: '91 mg/dL · CV 12.9%', temp: '36.45 ± 0.17 °C' },
    },
    heatmap: Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      if (day === 30) {
        return { day, dateLabel: 'Dec 16 (Today)', status: 'today' as const, opacity: 1, readiness: 84, hrv: 56, rhr: 54, tir: '95.8%', note: { en: 'Current cycle · Elevated training load', zh: '今日週期 · 訓練負荷偏高' } };
      }
      if (day === 14 || day === 28) {
        return { day, dateLabel: `Day ${day}`, status: 'anomaly' as const, opacity: 0.9, readiness: 69, hrv: 49, rhr: 58, tir: '89.4%', note: { en: 'Multi-axis overload signal', zh: '多軸超負荷警示' } };
      }
      if (day === 7 || day === 21 || day === 27 || day === 29) {
        return { day, dateLabel: `Day ${day}`, status: 'strain' as const, opacity: 0.85, readiness: 77, hrv: 54, rhr: 55, tir: '93.5%', note: { en: 'Threshold strain accumulation', zh: '閾值負荷累積' } };
      }
      return {
        day,
        dateLabel: `Day ${day}`,
        status: 'baseline' as const,
        opacity: [0.8, 0.9, 0.7, 0.85, 0.8, 0.9, 0.8, 0.75][i % 8],
        readiness: 83 + (i % 5),
        hrv: 60 + (i % 6),
        rhr: 51 + (i % 3),
        tir: `${(95.0 + (i % 3) * 0.8).toFixed(1)}%`,
        note: { en: 'Within ±1 SD physiological baseline corridor', zh: '位於 ±1 SD 生理基準區間內' },
      };
    }),
    trajectory: {
      acwr: 'ACWR 1.24',
      strainIndex: '17.4',
      points: [
        { label: 'D-28', readiness: 88, strain: 12.2 },
        { label: 'D-24', readiness: 86, strain: 13.8 },
        { label: 'D-20', readiness: 81, strain: 16.4 },
        { label: 'D-16', readiness: 74, strain: 18.2 },
        { label: 'D-12', readiness: 82, strain: 15.1 },
        { label: 'D-8', readiness: 85, strain: 14.5 },
        { label: 'D-4', readiness: 79, strain: 17.9 },
        { label: 'Today', readiness: 84, strain: 17.4 },
      ],
    },
    circadian: {
      phaseShift: { en: '+52m Phase Shift', zh: '+52 分相位差' },
      vo2Score: 98,
      autonomicScore: 81,
      metabolicScore: 89,
      circadianScore: 76,
      radarPolygon: '50,11 86,44 69,78 33,71 21,42',
    },
  },
];

export const HARDWARE_DEVICES: HardwareDevice[] = [
  {
    id: 'polar',
    name: { en: 'Polar H10 ECG Strap', zh: 'Polar H10 心電感測帶' },
    statusColor: 'success',
    metricRight: { en: '99.6% SNR', zh: '99.6% 信噪比' },
    specLeft: { en: '250Hz Lead-I · 1.2 kΩ', zh: '250Hz 單導程 · 1.2 kΩ' },
    specRight: { en: 'BAT 88%', zh: '電量 88%' },
    shortStrip: { en: 'ECG 250Hz', zh: 'ECG 250Hz' },
    firmware: 'FW v3.3.1',
    latencyMs: 14,
    packetLoss: '0.02%',
  },
  {
    id: 'dexcom',
    name: { en: 'Dexcom G7 CGM', zh: 'Dexcom G7 連續血糖' },
    statusColor: 'success',
    metricRight: { en: 'MARD 8.2%', zh: 'MARD 8.2%' },
    specLeft: { en: '5m Interstitial · Day 6/10', zh: '5分鐘間質液 · 第 6/10 天' },
    specRight: { en: 'ACTIVE', zh: '運作中' },
    shortStrip: { en: 'CGM 5m', zh: 'CGM 5分' },
    firmware: 'BLE Direct',
    latencyMs: 38,
    packetLoss: '0.00%',
  },
  {
    id: 'oura',
    name: { en: 'Oura Gen 4 Ring', zh: 'Oura Gen 4 智慧指環' },
    statusColor: 'primary',
    metricRight: { en: '99.4% LOCK', zh: '99.4% 鎖定' },
    specLeft: { en: 'PPG + Temp · FW v4.12', zh: 'PPG + 體溫 · FW v4.12' },
    specRight: { en: 'BAT 94%', zh: '電量 94%' },
    shortStrip: { en: 'Ring 94%', zh: '指環 94%' },
    firmware: 'FW v4.12.0',
    latencyMs: 22,
    packetLoss: '0.05%',
  },
  {
    id: 'lab',
    name: { en: 'Clinical Lab Panel', zh: '臨床檢驗數據面板' },
    statusColor: 'secondary',
    metricRight: { en: '42 MARKERS', zh: '42 項指標' },
    specLeft: { en: 'FHIR R4 API · Verified', zh: 'FHIR R4 API · 已驗證' },
    specRight: { en: '06:00 UTC', zh: '06:00 UTC' },
    shortStrip: { en: 'Lab 06:00', zh: '檢驗 06:00' },
    firmware: 'HL7 FHIR R4',
    latencyMs: 112,
    packetLoss: '0.00%',
  },
];

export const INITIAL_VITALS_LOG: VitalsLogEntry[] = [
  {
    id: 'log-1',
    time: '07:15',
    label: { en: 'AM Resting BP 114/72 mmHg', zh: '晨間靜息血壓 114/72 mmHg' },
    status: { en: 'Normal', zh: '正常' },
    tone: 'success',
  },
  {
    id: 'log-2',
    time: '06:00',
    label: { en: 'Fasting Venous Lab Panel Sync', zh: '空腹檢驗抽血同步' },
    status: { en: 'Synced', zh: '已同步' },
    tone: 'secondary',
  },
  {
    id: 'log-3',
    time: '05:42',
    label: { en: 'Nocturnal HRV & SpO2 Lock', zh: '夜間 HRV 與血氧鎖定' },
    status: { en: 'Verified', zh: '已驗證' },
    tone: 'primary',
  },
];

export interface DiagnosticOverlayConfig {
  key: OverlayKey;
  label: { en: string; zh: string };
  correlation: Record<TimeRange, string>;
  windowPrefix: { en: string; zh: string };
  seriesA: { name: { en: string; zh: string }; unit: string; color: string; values: number[] };
  seriesB: { name: { en: string; zh: string }; unit: string; color: string; values: number[] };
  xLabels: Record<TimeRange, string[]>;
}

export const DIAGNOSTIC_OVERLAYS: Record<OverlayKey, DiagnosticOverlayConfig> = {
  hrv_glucose: {
    key: 'hrv_glucose',
    label: { en: 'HRV (ms) + Glucose', zh: 'HRV (ms) + 血糖' },
    correlation: {
      '1H': 'r = -0.58',
      '24H': 'r = -0.64',
      '7D': 'r = -0.61',
      '30D': 'r = -0.55',
      '90D': 'r = -0.52',
      'LAB': 'r = -0.69',
    },
    windowPrefix: { en: 'Autonomic–Glycemic Overlay', zh: '自律神經–血糖疊加趨勢' },
    seriesA: {
      name: { en: 'HRV (RMSSD)', zh: 'HRV (RMSSD)' },
      unit: 'ms',
      color: '#00E5FF',
      values: [54, 58, 63, 67, 62, 66, 71, 68],
    },
    seriesB: {
      name: { en: 'Glucose', zh: '血糖' },
      unit: 'mg/dL',
      color: '#10B981',
      values: [102, 98, 88, 92, 108, 95, 86, 91],
    },
    xLabels: {
      '1H': ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '-5m', 'Now'],
      '24H': ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', 'Now'],
      '7D': ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Yest', 'AM', 'Now'],
      '30D': ['W1', 'W1+', 'W2', 'W2+', 'W3', 'W3+', 'W4', 'Now'],
      '90D': ['M-3', 'M-2.5', 'M-2', 'M-1.5', 'M-1', 'D-15', 'D-7', 'Now'],
      'LAB': ['Draw 1', 'Draw 2', 'Draw 3', 'Draw 4', 'Draw 5', 'Draw 6', 'Draw 7', 'Today'],
    },
  },
  rhr_spo2: {
    key: 'rhr_spo2',
    label: { en: 'RHR + SpO2', zh: '靜息心率 + SpO2' },
    correlation: {
      '1H': 'r = -0.42',
      '24H': 'r = -0.49',
      '7D': 'r = -0.51',
      '30D': 'r = -0.47',
      '90D': 'r = -0.44',
      'LAB': 'r = -0.53',
    },
    windowPrefix: { en: 'Cardio–Respiratory Coupling', zh: '心肺耦合趨勢分析' },
    seriesA: {
      name: { en: 'Resting HR', zh: '靜息心率' },
      unit: 'bpm',
      color: '#00E5FF',
      values: [52, 51, 50, 48, 50, 51, 49, 49],
    },
    seriesB: {
      name: { en: 'SpO2', zh: '血氧 SpO2' },
      unit: '%',
      color: '#10B981',
      values: [98.1, 98.3, 98.5, 98.7, 98.4, 98.5, 98.8, 98.6],
    },
    xLabels: {
      '1H': ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '-5m', 'Now'],
      '24H': ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', 'Now'],
      '7D': ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Yest', 'AM', 'Now'],
      '30D': ['W1', 'W1+', 'W2', 'W2+', 'W3', 'W3+', 'W4', 'Now'],
      '90D': ['M-3', 'M-2.5', 'M-2', 'M-1.5', 'M-1', 'D-15', 'D-7', 'Now'],
      'LAB': ['Draw 1', 'Draw 2', 'Draw 3', 'Draw 4', 'Draw 5', 'Draw 6', 'Draw 7', 'Today'],
    },
  },
  sleep_cortisol: {
    key: 'sleep_cortisol',
    label: { en: 'Sleep + Cortisol', zh: '睡眠 + 皮質醇' },
    correlation: {
      '1H': 'r = -0.68',
      '24H': 'r = -0.72',
      '7D': 'r = -0.70',
      '30D': 'r = -0.66',
      '90D': 'r = -0.62',
      'LAB': 'r = -0.74',
    },
    windowPrefix: { en: 'Circadian–Endocrine Phase', zh: '晝夜節律與內分泌曲線' },
    seriesA: {
      name: { en: 'Sleep Eff.', zh: '睡眠效率' },
      unit: '%',
      color: '#A78BFA',
      values: [89, 91, 93, 92, 90, 94, 95, 94],
    },
    seriesB: {
      name: { en: 'AM Cortisol', zh: '晨間皮質醇' },
      unit: 'µg/dL',
      color: '#F59E0B',
      values: [16.2, 15.8, 14.4, 14.9, 15.6, 13.8, 13.2, 13.6],
    },
    xLabels: {
      '1H': ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '-5m', 'Now'],
      '24H': ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', 'Now'],
      '7D': ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Yest', 'AM', 'Now'],
      '30D': ['W1', 'W1+', 'W2', 'W2+', 'W3', 'W3+', 'W4', 'Now'],
      '90D': ['M-3', 'M-2.5', 'M-2', 'M-1.5', 'M-1', 'D-15', 'D-7', 'Now'],
      'LAB': ['Draw 1', 'Draw 2', 'Draw 3', 'Draw 4', 'Draw 5', 'Draw 6', 'Draw 7', 'Today'],
    },
  },
};
