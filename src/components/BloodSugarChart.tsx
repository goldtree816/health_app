import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutChangeEvent,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BloodSugarRecord, CONDITION_LABELS, ConditionKey } from '../context/SettingsContext';

interface BloodSugarChartProps {
  records: BloodSugarRecord[];
}

const CHART_HEIGHT = 220;
const PADDING_TOP = 36;
const PADDING_BOTTOM = 34;
const PLOT_HEIGHT = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
const Y_AXIS_WIDTH = 46;
const MIN_POINT_SPACING = 52;

const SHORT_MONTH = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** One colour per condition */
const CONDITION_COLORS: Record<ConditionKey, string> = {
  default:        '#5A8EC4',
  fasting:        '#2EC4A5',
  beforeMeal:     '#F6C343',
  afterMeal1h:    '#FF7043',
  afterMeal2h:    '#AB47BC',
  asleep:         '#26C6DA',
  beforeExercise: '#66BB6A',
  afterExercise:  '#EC407A',
};

function getNiceStep(range: number): number {
  if (range <= 0) return 10;
  const candidates = [5, 10, 20, 25, 50, 100];
  for (const s of candidates) {
    const count = Math.ceil(range / s) + 1;
    if (count >= 4 && count <= 9) return s;
  }
  return Math.ceil(range / 50) * 10;
}

function getAvailableDays(records: BloodSugarRecord[]): Date[] {
  const seen = new Set<string>();
  const result: Date[] = [];
  for (const r of records) {
    const key = r.date.getFullYear() + '-' + r.date.getMonth() + '-' + r.date.getDate();
    if (!seen.has(key)) {
      seen.add(key);
      const d = new Date(r.date);
      d.setHours(0, 0, 0, 0);
      result.push(d);
    }
  }
  result.sort((a, b) => a.getTime() - b.getTime());
  return result;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDayLabel(d: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(d, today)) return 'Today';
  if (isSameDay(d, yesterday)) return 'Yesterday';
  return `${SHORT_MONTH[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Main export â€” single graph per day
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function BloodSugarChart({ records }: BloodSugarChartProps) {
  const [viewWidth, setViewWidth] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);

  const availableDays = getAvailableDays(records);
  const [dayCursor, setDayCursor] = useState(() => Math.max(0, availableDays.length - 1));

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setViewWidth(e.nativeEvent.layout.width);
  }, []);

  if (records.length === 0 || availableDays.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Add records to see the chart</Text>
      </View>
    );
  }

  const safeCursor = Math.max(0, Math.min(dayCursor, availableDays.length - 1));
  const selectedDay = availableDays[safeCursor];
  const canPrev = safeCursor > 0;
  const canNext = safeCursor < availableDays.length - 1;

  // All records for this day, sorted ascending by time
  const dayRecords = [...records]
    .filter(r => isSameDay(r.date, selectedDay))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Unique conditions that appear today (for the colour legend)
  const conditionsToday = Array.from(
    new Set(dayRecords.map(r => r.condition))
  ) as ConditionKey[];

  // Shared Y-axis for all readings on this day
  const values = dayRecords.map(r => r.value);
  const rawMin = values.length ? Math.min(...values) : 0;
  const rawMax = values.length ? Math.max(...values) : 100;
  const dataRange = rawMax - rawMin || 10;
  const step = getNiceStep(dataRange * 1.5);
  const yMin = Math.max(0, Math.floor((rawMin - step) / step) * step);
  const yMax = Math.ceil((rawMax + step) / step) * step;
  const yRange = yMax - yMin || 1;

  const yLabels: number[] = [];
  for (let v = yMax; v >= yMin; v -= step) yLabels.push(Math.round(v));

  const toPixelY = (val: number) =>
    PADDING_TOP + ((yMax - val) / yRange) * PLOT_HEIGHT;

  // Canvas width â€” expand so every point has at least MIN_POINT_SPACING
  const plotAreaWidth = Math.max(0, viewWidth - Y_AXIS_WIDTH - 16);
  const minCanvasWidth = dayRecords.length > 1
    ? (dayRecords.length - 1) * MIN_POINT_SPACING
    : plotAreaWidth;
  const canvasWidth = Math.max(minCanvasWidth, plotAreaWidth);

  // X position by actual time proportion within the day's span
  const tStart = dayRecords.length > 0 ? dayRecords[0].date.getTime() : 0;
  const tEnd   = dayRecords.length > 1 ? dayRecords[dayRecords.length - 1].date.getTime() : tStart + 1;
  const tRange = tEnd - tStart || 1;

  const toPixelX = (rec: BloodSugarRecord): number => {
    if (dayRecords.length === 1) return canvasWidth / 2;
    return ((rec.date.getTime() - tStart) / tRange) * canvasWidth;
  };

  // Group records by condition for drawing per-condition connecting lines
  const byCondition: Record<string, BloodSugarRecord[]> = {};
  dayRecords.forEach(rec => {
    if (!byCondition[rec.condition]) byCondition[rec.condition] = [];
    byCondition[rec.condition].push(rec);
  });

  return (
    <View style={styles.outer} onLayout={onLayout}>
      {/* Day navigator */}
      <View style={styles.navRow}>
        <TouchableOpacity
          style={[styles.navBtn, !canPrev && styles.navBtnDisabled]}
          onPress={() => { if (canPrev) { setDayCursor(safeCursor - 1); setActiveId(null); } }}
          activeOpacity={0.7}
          disabled={!canPrev}
        >
          <MaterialCommunityIcons name="chevron-left" size={20} color={canPrev ? '#FFFFFF' : '#3A4460'} />
        </TouchableOpacity>

        <View style={styles.dayBadge}>
          <Text style={styles.dayBadgeText}>{formatDayLabel(selectedDay)}</Text>
          {availableDays.length > 1 && (
            <Text style={styles.dayDotIndicator}>
              {availableDays.map((_, i) => (i === safeCursor ? '●' : '○')).join(' ')}
            </Text>
          )}
          <Text style={styles.daySubText}>
            {dayRecords.length} reading{dayRecords.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.navBtn, !canNext && styles.navBtnDisabled]}
          onPress={() => { if (canNext) { setDayCursor(safeCursor + 1); setActiveId(null); } }}
          activeOpacity={0.7}
          disabled={!canNext}
        >
          <MaterialCommunityIcons name="chevron-right" size={20} color={canNext ? '#FFFFFF' : '#3A4460'} />
        </TouchableOpacity>
      </View>

      {/* Colour legend */}
      {conditionsToday.length > 0 && (
        <View style={styles.legend}>
          {conditionsToday.map(cond => (
            <View key={cond} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CONDITION_COLORS[cond] }]} />
              <Text style={styles.legendText}>{CONDITION_LABELS[cond]}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Single chart for all conditions */}
      {dayRecords.length === 0 ? (
        <View style={styles.noDataBox}>
          <Text style={styles.noDataText}>No records for this day</Text>
        </View>
      ) : (
        <View style={styles.chartRow}>
          {/* Y-axis */}
          <View style={[styles.yAxisCol, { height: CHART_HEIGHT }]}>
            {yLabels.map((val, i) => (
              <Text
                key={`y-${i}`}
                style={[styles.yLabel, { top: toPixelY(val) - 7 }]}
                numberOfLines={1}
              >
                {val}
              </Text>
            ))}
          </View>

          {/* Scrollable plot */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flex: 1, height: CHART_HEIGHT }}
            scrollEnabled={canvasWidth > plotAreaWidth}
            contentContainerStyle={{ width: canvasWidth }}
          >
            <View style={{ width: canvasWidth, height: CHART_HEIGHT, position: 'relative' }}>

              {/* Grid lines */}
              {yLabels.map((val, i) => (
                <View
                  key={`grid-${i}`}
                  style={[styles.gridLine, { top: toPixelY(val), width: canvasWidth }]}
                />
              ))}

              {/* Per-condition connecting lines */}
              {Object.entries(byCondition).map(([cond, recs]) =>
                recs.slice(0, -1).map((rec, i) => {
                  const next = recs[i + 1];
                  const x1 = toPixelX(rec);
                  const y1 = toPixelY(rec.value);
                  const x2 = toPixelX(next);
                  const y2 = toPixelY(next.value);
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const length = Math.sqrt(dx * dx + dy * dy);
                  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                  const color = CONDITION_COLORS[cond as ConditionKey];
                  const isActive = activeId === rec.id || activeId === next.id;
                  return (
                    <View
                      key={`line-${cond}-${i}`}
                      style={{
                        position: 'absolute',
                        left: x1,
                        top: y1,
                        width: length,
                        height: isActive ? 3 : 2,
                        backgroundColor: color,
                        opacity: isActive ? 1 : 0.7,
                        transformOrigin: 'left center',
                        transform: [{ rotate: `${angle}deg` }],
                      }}
                    />
                  );
                })
              )}

              {/* Data points */}
              {dayRecords.map(rec => {
                const px = toPixelX(rec);
                const py = toPixelY(rec.value);
                const color = CONDITION_COLORS[rec.condition];
                const isActive = activeId === rec.id;
                const dotSize = isActive ? 14 : 9;

                return (
                  <TouchableOpacity
                    key={`pt-${rec.id}`}
                    activeOpacity={0.8}
                    onPress={() => setActiveId(isActive ? null : rec.id)}
                    style={{
                      position: 'absolute',
                      left: px - 14,
                      top: py - 14,
                      width: 28,
                      height: 28,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {/* Tooltip */}
                    {isActive && (
                      <View style={[styles.tooltip, { backgroundColor: color }]}>
                        <Text style={styles.tooltipCondition}>{CONDITION_LABELS[rec.condition]}</Text>
                        <Text style={styles.tooltipValue}>{rec.value.toFixed(1)}</Text>
                        <Text style={styles.tooltipTime}>
                          {rec.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                        </Text>
                        {rec.note ? <Text style={styles.tooltipNote}>{rec.note}</Text> : null}
                        <View style={[styles.tooltipArrow, { backgroundColor: color }]} />
                      </View>
                    )}

                    {/* Dot */}
                    <View
                      style={{
                        width: dotSize,
                        height: dotSize,
                        borderRadius: dotSize / 2,
                        backgroundColor: color,
                        borderWidth: 2,
                        borderColor: '#1A2035',
                        shadowColor: color,
                        shadowOpacity: isActive ? 0.9 : 0.35,
                        shadowRadius: isActive ? 8 : 3,
                        elevation: isActive ? 6 : 2,
                      }}
                    />
                  </TouchableOpacity>
                );
              })}

              {/* X-axis time labels */}
              {dayRecords.map(rec => {
                const px = toPixelX(rec);
                const labelY = PADDING_TOP + PLOT_HEIGHT + 6;
                const isActive = activeId === rec.id;
                const color = CONDITION_COLORS[rec.condition];
                return (
                  <Text
                    key={`xl-${rec.id}`}
                    style={[
                      styles.xLabel,
                      { left: px - 18, top: labelY },
                      isActive && { color, fontWeight: '700' },
                    ]}
                  >
                    {rec.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                  </Text>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}

      {canvasWidth > plotAreaWidth && (
        <Text style={styles.scrollHint}>â† scroll to see more â†’</Text>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  outer: {
    marginHorizontal: 16,
    marginVertical: 4,
    backgroundColor: '#1A2035',
    borderRadius: 18,
    overflow: 'hidden',
    paddingTop: 12,
    paddingBottom: 8,
  },
  emptyContainer: {
    height: CHART_HEIGHT + 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#333D54',
    borderRadius: 18,
  },
  emptyText: {
    color: '#5A6275',
    fontSize: 14,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#252D44',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    backgroundColor: '#1A2035',
  },
  dayBadge: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  dayBadgeText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  daySubText: {
    color: '#4A6FA8',
    fontSize: 11,
    marginTop: 2,
  },
  dayDotIndicator: {
    color: '#4A6FA8',
    fontSize: 7,
    marginTop: 2,
    letterSpacing: 2,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    marginBottom: 8,
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#252D44',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    color: '#D1D5DB',
    fontSize: 10,
    fontWeight: '600',
  },
  noDataBox: {
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataText: {
    color: '#5A6275',
    fontSize: 13,
  },
  chartRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  yAxisCol: {
    width: Y_AXIS_WIDTH,
    position: 'relative',
  },
  yLabel: {
    position: 'absolute',
    right: 6,
    color: '#5A6275',
    fontSize: 10,
    textAlign: 'right',
    width: Y_AXIS_WIDTH - 6,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    height: 1,
    backgroundColor: '#252D44',
  },
  tooltip: {
    position: 'absolute',
    bottom: 20,
    left: -44,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    alignItems: 'center',
    minWidth: 88,
    zIndex: 20,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  tooltipCondition: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 9,
    fontWeight: '600',
    marginBottom: 1,
  },
  tooltipValue: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  tooltipTime: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 9,
    marginTop: 1,
  },
  tooltipNote: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 9,
    marginTop: 2,
    fontStyle: 'italic',
    maxWidth: 90,
    textAlign: 'center',
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -4,
    width: 8,
    height: 8,
    transform: [{ rotate: '45deg' }],
  },
  xLabel: {
    position: 'absolute',
    color: '#5A6275',
    fontSize: 9,
    width: 36,
    textAlign: 'center',
  },
  scrollHint: {
    color: '#3A4460',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 2,
  },
});



