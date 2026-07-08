import React, { createContext, useContext, useState } from 'react';

export type Unit = 'mg/dL' | 'mmol/l';

export type ConditionKey =
  | 'default'
  | 'fasting'
  | 'beforeMeal'
  | 'afterMeal1h'
  | 'afterMeal2h'
  | 'asleep'
  | 'beforeExercise'
  | 'afterExercise';

export interface TargetRange {
  low: number;
  normalMin: number;
  normalMax: number;
  preDiabetesMax: number;
}

export interface BloodSugarRecord {
  id: string;
  value: number;
  unit: Unit;
  condition: ConditionKey;
  date: Date;
  note?: string;
}

export const CONDITION_LABELS: Record<ConditionKey, string> = {
  default: 'Default',
  fasting: 'Fasting',
  beforeMeal: 'Before a meal',
  afterMeal1h: 'After a meal (1h)',
  afterMeal2h: 'After a meal (2h)',
  asleep: 'Asleep',
  beforeExercise: 'Before exercise',
  afterExercise: 'After exercise',
};

export const CONDITION_TARGET_RANGES: Record<ConditionKey, TargetRange> = {
  // Default: general normal range
  default:         { low: 70,  normalMin: 70,  normalMax: 100, preDiabetesMax: 125 },
  // Fasting: strict lower normal range
  fasting:         { low: 70,  normalMin: 70,  normalMax: 99,  preDiabetesMax: 125 },
  // Before a meal: similar to fasting
  beforeMeal:      { low: 70,  normalMin: 70,  normalMax: 99,  preDiabetesMax: 125 },
  // After meal 1h: higher normal, peaks here
  afterMeal1h:     { low: 70,  normalMin: 70,  normalMax: 140, preDiabetesMax: 180 },
  // After meal 2h: should come back down
  afterMeal2h:     { low: 70,  normalMin: 70,  normalMax: 120, preDiabetesMax: 140 },
  // Asleep: slightly lower range
  asleep:          { low: 80,  normalMin: 80,  normalMax: 120, preDiabetesMax: 140 },
  // Before exercise: safe range to exercise
  beforeExercise:  { low: 90,  normalMin: 90,  normalMax: 150, preDiabetesMax: 180 },
  // After exercise: can dip lower
  afterExercise:   { low: 70,  normalMin: 70,  normalMax: 110, preDiabetesMax: 140 },
};

export function classifyValue(value: number, condition: ConditionKey): string {
  const range = CONDITION_TARGET_RANGES[condition];
  if (value < range.low) return 'Low';
  if (value <= range.normalMax) return 'Normal';
  if (value <= range.preDiabetesMax) return 'Pre-diabetes';
  return 'Diabetes';
}

export function classifyColor(classification: string): string {
  switch (classification) {
    case 'Low': return '#4A90D9';
    case 'Normal': return '#4CAF50';
    case 'Pre-diabetes': return '#FFA726';
    case 'Diabetes': return '#EF5350';
    default: return '#8E9299';
  }
}

export function convertRange(range: TargetRange, unit: Unit): TargetRange {
  if (unit === 'mg/dL') return range;
  return {
    low: Number((range.low / 18).toFixed(1)),
    normalMin: Number((range.normalMin / 18).toFixed(1)),
    normalMax: Number((range.normalMax / 18).toFixed(1)),
    preDiabetesMax: Number((range.preDiabetesMax / 18).toFixed(1)),
  };
}

interface SettingsContextType {
  unit: Unit;
  setUnit: (unit: Unit) => void;
  targetRanges: TargetRange;
  specifiedConditions: Record<string, boolean>;
  toggleCondition: (key: string) => void;
  records: BloodSugarRecord[];
  addRecord: (record: Omit<BloodSugarRecord, 'id'>) => void;
  updateRecord: (id: string, record: Omit<BloodSugarRecord, 'id'>) => void;
  deleteRecord: (id: string) => void;
}

const defaultTargetRanges: TargetRange = {
  low: 72,
  normalMin: 72,
  normalMax: 99,
  preDiabetesMax: 126,
};

const defaultConditions: Record<string, boolean> = {
  fasting: false,
  beforeMeal: false,
  afterMeal1h: false,
  afterMeal2h: false,
  asleep: false,
  beforeExercise: false,
  afterExercise: false,
};

// Sample data with recent dates so the chart shows them
const makeSampleDate = (daysAgo: number, hour: number, minute: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const SAMPLE_RECORDS: BloodSugarRecord[] = [
  // ── Today ──────────────────────────────────────────────────
  { id: 'sample-t1', value: 78.5,  unit: 'mg/dL', condition: 'fasting',     date: makeSampleDate(0,  7, 10), note: 'Morning fasting' },
  { id: 'sample-t2', value: 142.0, unit: 'mg/dL', condition: 'afterMeal1h', date: makeSampleDate(0, 13, 15), note: 'After lunch' },
  { id: 'sample-t3', value: 118.3, unit: 'mg/dL', condition: 'afterMeal2h', date: makeSampleDate(0, 14, 20), note: '' },
  { id: 'sample-t4', value: 92.1,  unit: 'mg/dL', condition: 'beforeMeal',  date: makeSampleDate(0, 18, 30), note: 'Before dinner' },
  // ── Yesterday ──────────────────────────────────────────────
  { id: 'sample-y1', value: 82.0,  unit: 'mg/dL', condition: 'fasting',      date: makeSampleDate(1,  7, 5),  note: '' },
  { id: 'sample-y2', value: 105.4, unit: 'mg/dL', condition: 'beforeMeal',   date: makeSampleDate(1, 12, 0),  note: 'Before lunch' },
  { id: 'sample-y3', value: 128.7, unit: 'mg/dL', condition: 'afterMeal1h',  date: makeSampleDate(1, 13, 10), note: '' },
  { id: 'sample-y4', value: 115.2, unit: 'mg/dL', condition: 'afterMeal2h',  date: makeSampleDate(1, 14, 15), note: '' },
  // ── 2 Days Ago ─────────────────────────────────────────────
  { id: 'sample-2a', value: 90.0,  unit: 'mg/dL', condition: 'beforeExercise', date: makeSampleDate(2, 8, 30),  note: 'Morning run prep' },
  { id: 'sample-2b', value: 75.5,  unit: 'mg/dL', condition: 'afterExercise',  date: makeSampleDate(2, 9, 45),  note: 'After 5km run' },
  { id: 'sample-2c', value: 98.3,  unit: 'mg/dL', condition: 'default',        date: makeSampleDate(2, 15, 0),  note: '' },
];

const SettingsContext = createContext<SettingsContextType>({
  unit: 'mg/dL',
  setUnit: () => {},
  targetRanges: defaultTargetRanges,
  specifiedConditions: defaultConditions,
  toggleCondition: () => {},
  records: [],
  addRecord: () => {},
  updateRecord: () => {},
  deleteRecord: () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [unit, setUnit] = useState<Unit>('mg/dL');
  const [specifiedConditions, setSpecifiedConditions] = useState(defaultConditions);
  const [records, setRecords] = useState<BloodSugarRecord[]>(SAMPLE_RECORDS);

  const toggleCondition = (key: string) => {
    setSpecifiedConditions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addRecord = (record: Omit<BloodSugarRecord, 'id'>) => {
    const newRecord: BloodSugarRecord = {
      ...record,
      id: `record-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setRecords((prev) => [newRecord, ...prev]);
  };

  const updateRecord = (id: string, record: Omit<BloodSugarRecord, 'id'>) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...record, id } : r))
    );
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <SettingsContext.Provider
      value={{
        unit,
        setUnit,
        targetRanges: defaultTargetRanges,
        specifiedConditions,
        toggleCondition,
        records,
        addRecord,
        updateRecord,
        deleteRecord,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
