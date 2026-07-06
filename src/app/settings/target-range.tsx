import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import {
  useSettings,
  CONDITION_TARGET_RANGES,
  ConditionKey,
  convertRange,
} from '../../context/SettingsContext';

interface ConditionConfig {
  key: string;
  label: string;
}

const CONDITIONS: ConditionConfig[] = [
  { key: 'fasting', label: 'Fasting' },
  { key: 'beforeMeal', label: 'Before a meal' },
  { key: 'afterMeal1h', label: 'After a meal (1h)' },
  { key: 'afterMeal2h', label: 'After a meal (2h)' },
  { key: 'asleep', label: 'Asleep' },
  { key: 'beforeExercise', label: 'Before exercise' },
  { key: 'afterExercise', label: 'After exercise' },
];

function getRangeRowsForCondition(condKey: ConditionKey, unit: string) {
  const rawRange = CONDITION_TARGET_RANGES[condKey];
  const range = convertRange(rawRange, unit as any);
  
  // Format for mg/dL (integer) vs mmol/l (1 decimal)
  const format = (val: number) => unit === 'mg/dL' ? val.toFixed(0) : val.toFixed(1);
  
  return [
    { color: '#4A90D9', label: 'Low', value: `< ${format(range.low)}` },
    { color: '#4CAF50', label: 'Normal', value: `${format(range.normalMin)} ~ ${format(range.normalMax)}` },
    { color: '#FFA726', label: 'Pre-diabetes', value: `${format(range.normalMax)} ~ ${format(range.preDiabetesMax)}` },
    { color: '#EF5350', label: 'Diabetes', value: `≥ ${format(range.preDiabetesMax)}` },
  ];
}

export default function TargetRangeScreen() {
  const router = useRouter();
  const { unit, specifiedConditions, toggleCondition } = useSettings();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Edit Target Range</Text>
            <Text style={styles.headerSubtitle}>unit: {unit}</Text>
          </View>
          <TouchableOpacity style={styles.helpButton}>
            <MaterialCommunityIcons name="help-circle-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Specified Section */}
          <Text style={styles.specifiedLabel}>Specified</Text>

          {CONDITIONS.map((condition) => {
            const isEnabled = specifiedConditions[condition.key];
            const rangeRows = getRangeRowsForCondition(condition.key as ConditionKey, unit);

            return (
              <View key={condition.key} style={styles.conditionCard}>
                {/* Condition Header Row */}
                <View style={styles.conditionHeaderRow}>
                  <View style={styles.conditionLabelRow}>
                    <Text style={[styles.conditionLabel, isEnabled && styles.conditionLabelBold]}>
                      {condition.label}
                    </Text>
                    {isEnabled && (
                      <MaterialCommunityIcons
                        name="pencil"
                        size={14}
                        color="#8E9299"
                        style={{ marginLeft: 6 }}
                      />
                    )}
                  </View>
                  <Switch
                    value={isEnabled}
                    onValueChange={() => toggleCondition(condition.key)}
                    trackColor={{ false: '#3D4660', true: '#2EC4A5' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#3D4660"
                  />
                </View>

                {/* Expanded Range Rows */}
                {isEnabled && (
                  <View style={styles.rangeList}>
                    {rangeRows.map((row) => (
                      <View key={row.label} style={styles.rangeRow}>
                        <View style={styles.rangeLabelRow}>
                          <View style={[styles.colorDot, { backgroundColor: row.color }]} />
                          <Text style={styles.rangeLabel}>{row.label}</Text>
                        </View>
                        <Text style={styles.rangeValue}>{row.value}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}

          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#8E9299',
    marginTop: 2,
  },
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  /* Specified Section */
  specifiedLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E9299',
    marginBottom: 12,
    letterSpacing: 0.3,
  },

  /* Condition Card */
  conditionCard: {
    backgroundColor: '#252D44',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 10,
  },
  conditionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  conditionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  conditionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#D1D5DB',
  },
  conditionLabelBold: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Range Rows */
  rangeList: {
    marginTop: 16,
    gap: 12,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 12,
  },
  rangeLabel: {
    fontSize: 15,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  rangeValue: {
    fontSize: 15,
    color: '#D1D5DB',
    fontWeight: '600',
  },
});
