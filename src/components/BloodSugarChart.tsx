import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { BloodSugarRecord } from '../context/SettingsContext';

interface BloodSugarChartProps {
  records: BloodSugarRecord[];
}

// Fixed dimensions
const Y_AXIS_WIDTH = 44;
const CHART_HEIGHT = 200;
const PADDING_TOP = 30;    // space for tooltip above top point
const PADDING_BOTTOM = 28; // space for x-axis date labels
const PLOT_HEIGHT = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Returns a "nice" step value: either 5 or 10 (or a multiple of 10)
 * depending on the data range, so the Y-axis always shows clean intervals.
 */
function getNiceStep(range: number): number {
  if (range <= 0) return 10;
  // Try step sizes in order of preference
  const candidates = [5, 10, 20, 25, 50, 100];
  for (const s of candidates) {
    // We want roughly 5–8 labels
    const count = Math.ceil(range / s) + 1;
    if (count >= 4 && count <= 9) return s;
  }
  // Fall back to a round multiple of 10
  return Math.ceil(range / 50) * 10;
}

export default function BloodSugarChart({ records }: BloodSugarChartProps) {
  const [plotWidth, setPlotWidth] = useState(0);

  // Use the last 7 records chronologically
  const displayRecords = [...records]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(-7);

  if (displayRecords.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Add records to see the chart</Text>
      </View>
    );
  }

  const onPlotLayout = (e: LayoutChangeEvent) => {
    setPlotWidth(e.nativeEvent.layout.width);
  };

  const values = displayRecords.map(r => r.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);

  // Determine a nice step size (5 or 10 increments)
  const dataRange = rawMax - rawMin || 10;
  const step = getNiceStep(dataRange * 1.5); // give some padding room

  // Snap yMin down and yMax up to step boundaries
  const yMin = Math.max(0, Math.floor((rawMin - step) / step) * step);
  const yMax = Math.ceil((rawMax + step) / step) * step;
  const yRange = yMax - yMin;

  // Build Y-axis labels from yMin to yMax in `step` increments
  const yLabels: number[] = [];
  for (let v = yMax; v >= yMin; v -= step) {
    yLabels.push(Math.round(v));
  }

  // Map a value to pixel Y within plot area
  const toPixelY = (val: number): number => {
    if (yRange === 0) return PADDING_TOP + PLOT_HEIGHT / 2;
    return PADDING_TOP + ((yMax - val) / yRange) * PLOT_HEIGHT;
  };

  // Map index to pixel X within the plot area
  const toPixelX = (i: number): number => {
    if (displayRecords.length === 1) return plotWidth / 2;
    return (i / (displayRecords.length - 1)) * plotWidth;
  };

  // X-label: show day number; detect when month changes to show month name above
  const formatXDay = (date: Date) => date.getDate().toString();

  // Find indices where the month changes (first record always gets month label too)
  const monthLabelIndices = new Set<number>();
  displayRecords.forEach((rec, i) => {
    if (i === 0) {
      monthLabelIndices.add(i);
    } else {
      const prevMonth = displayRecords[i - 1].date.getMonth();
      const curMonth = rec.date.getMonth();
      if (curMonth !== prevMonth) {
        monthLabelIndices.add(i);
      }
    }
  });

  const lastIdx = displayRecords.length - 1;

  return (
    <View style={styles.wrapper}>
      {/* Y-Axis column */}
      <View style={[styles.yAxisCol, { height: CHART_HEIGHT }]}>
        {yLabels.map((val, i) => {
          const pixY = toPixelY(val);
          return (
            <Text
              key={`ylabel-${i}`}
              style={[styles.yLabel, { top: pixY - 7 }]}
              numberOfLines={1}
            >
              {val.toFixed(0)}
            </Text>
          );
        })}
      </View>

      {/* Plot area */}
      <View
        style={[styles.plotArea, { height: CHART_HEIGHT }]}
        onLayout={onPlotLayout}
      >
        {plotWidth > 0 && (
          <>
            {/* Horizontal grid lines — aligned to y-labels */}
            {yLabels.map((val, i) => {
              const pixY = toPixelY(val);
              return (
                <View
                  key={`grid-${i}`}
                  style={[styles.gridLine, { top: pixY }]}
                />
              );
            })}

            {/* Connecting lines */}
            {displayRecords.length > 1 &&
              displayRecords.slice(0, -1).map((_, i) => {
                const x1 = toPixelX(i);
                const y1 = toPixelY(displayRecords[i].value);
                const x2 = toPixelX(i + 1);
                const y2 = toPixelY(displayRecords[i + 1].value);

                const dx = x2 - x1;
                const dy = y2 - y1;
                const length = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx) * (180 / Math.PI);

                return (
                  <View
                    key={`line-${i}`}
                    style={{
                      position: 'absolute',
                      left: x1,
                      top: y1,
                      width: length,
                      height: 2,
                      backgroundColor: '#5A8EC4',
                      transformOrigin: 'left center',
                      transform: [{ rotate: `${angle}deg` }],
                    }}
                  />
                );
              })}

            {/* Data points + tooltip */}
            {displayRecords.map((rec, i) => {
              const px = toPixelX(i);
              const py = toPixelY(rec.value);
              const isLast = i === lastIdx;
              const dotSize = isLast ? 12 : 8;

              return (
                <View key={`pt-${i}`} style={{ position: 'absolute', left: px, top: py }}>
                  {/* Tooltip bubble on last point */}
                  {isLast && (
                    <View style={styles.tooltip}>
                      <Text style={styles.tooltipText}>{rec.value.toFixed(1)}</Text>
                      <View style={styles.tooltipArrow} />
                    </View>
                  )}
                  {/* Dot */}
                  <View
                    style={{
                      position: 'absolute',
                      width: dotSize,
                      height: dotSize,
                      borderRadius: dotSize / 2,
                      backgroundColor: isLast ? '#FFFFFF' : '#5A8EC4',
                      left: -dotSize / 2,
                      top: -dotSize / 2,
                      borderWidth: isLast ? 2 : 0,
                      borderColor: '#5A8EC4',
                    }}
                  />
                </View>
              );
            })}

            {/* X-axis labels — day numbers + month name when month changes */}
            {displayRecords.map((rec, i) => {
              const px = toPixelX(i);
              const dayLabelY = PADDING_TOP + PLOT_HEIGHT + 6;
              const monthLabelY = dayLabelY - 14; // month name sits above the day number

              return (
                <React.Fragment key={`xlabel-${i}`}>
                  {/* Month name label (only when month changes) */}
                  {monthLabelIndices.has(i) && (
                    <Text
                      style={[styles.monthLabel, { left: px - 16, top: monthLabelY }]}
                    >
                      {MONTH_NAMES[rec.date.getMonth()]}
                    </Text>
                  )}
                  {/* Day number */}
                  <Text
                    style={[styles.xLabel, { left: px - 16, top: dayLabelY }]}
                  >
                    {formatXDay(rec.date)}
                  </Text>
                </React.Fragment>
              );
            })}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  emptyContainer: {
    height: CHART_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#333D54',
    borderRadius: 12,
  },
  emptyText: {
    color: '#5A6275',
    fontSize: 14,
  },
  yAxisCol: {
    width: Y_AXIS_WIDTH,
    position: 'relative',
  },
  yLabel: {
    position: 'absolute',
    right: 6,
    color: '#8E9299',
    fontSize: 10,
    textAlign: 'right',
    width: Y_AXIS_WIDTH - 6,
  },
  plotArea: {
    flex: 1,
    position: 'relative',
    overflow: 'visible',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#2A3350',
  },
  tooltip: {
    position: 'absolute',
    bottom: 10,
    left: -24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: 'center',
    minWidth: 48,
    zIndex: 10,
  },
  tooltipText: {
    color: '#1E2538',
    fontWeight: '800',
    fontSize: 12,
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -4,
    width: 8,
    height: 8,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
  monthLabel: {
    position: 'absolute',
    color: '#D1D5DB',
    fontSize: 10,
    fontWeight: '700',
    width: 32,
    textAlign: 'center',
  },
  xLabel: {
    position: 'absolute',
    color: '#8E9299',
    fontSize: 11,
    width: 32,
    textAlign: 'center',
  },
});
