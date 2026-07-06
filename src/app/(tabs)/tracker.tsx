import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useSettings, ConditionKey, CONDITION_LABELS } from '../../context/SettingsContext';
import RecordItem from '../../components/RecordItem';
import BloodSugarChart from '../../components/BloodSugarChart';

type AvgPeriod = '3d' | '7d' | '1m' | '1y' | 'all';

const AVG_PERIOD_LABELS: Record<AvgPeriod, string> = {
  '3d': '3 Days',
  '7d': '1 Week',
  '1m': '1 Month',
  '1y': '1 Year',
  'all': 'All Time',
};

function computeAverage(records: { value: number; date: Date }[], period: AvgPeriod): string {
  if (records.length === 0) return '--';

  const now = new Date();
  let filtered = records;

  if (period !== 'all') {
    const cutoff = new Date(now);
    if (period === '3d') cutoff.setDate(cutoff.getDate() - 3);
    else if (period === '7d') cutoff.setDate(cutoff.getDate() - 7);
    else if (period === '1m') cutoff.setMonth(cutoff.getMonth() - 1);
    else if (period === '1y') cutoff.setFullYear(cutoff.getFullYear() - 1);
    filtered = records.filter(r => r.date >= cutoff);
  }

  if (filtered.length === 0) return '--';
  const avg = filtered.reduce((sum, r) => sum + r.value, 0) / filtered.length;
  return avg.toFixed(1);
}

export default function TrackerScreen() {
  const router = useRouter();
  const { records, unit } = useSettings();

  const [filterCondition, setFilterCondition] = useState<ConditionKey | 'all'>('all');
  const [showConditionModal, setShowConditionModal] = useState(false);
  const [selectedAvgPeriod, setSelectedAvgPeriod] = useState<AvgPeriod>('all');

  // Filter records by condition
  const conditionRecords = records.filter(
    (r) => filterCondition === 'all' || r.condition === filterCondition
  );

  // Sorted newest first for display list
  const filteredRecords = [...conditionRecords].sort((a, b) => b.date.getTime() - a.date.getTime());

  // Most recent reading
  const sortedAsc = [...conditionRecords].sort((a, b) => b.date.getTime() - a.date.getTime());
  const recentRecord = sortedAsc[0];
  const recentValue = recentRecord ? recentRecord.value.toFixed(1) : '--';

  // Averages for each period
  const avgValue = computeAverage(conditionRecords, selectedAvgPeriod);

  const getRecordCount = (cond: ConditionKey | 'all') => {
    if (cond === 'all') return records.length;
    return records.filter(r => r.condition === cond).length;
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>BLOOD SUGAR</Text>
          <TouchableOpacity
            style={styles.historyBtn}
            onPress={() => router.push('/history')}
          >
            <Text style={styles.historyText}>History</Text>
          </TouchableOpacity>
        </View>

        {/* Condition Filter Button */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={styles.filterButton}
            activeOpacity={0.7}
            onPress={() => setShowConditionModal(true)}
          >
            <MaterialCommunityIcons name="filter-variant" size={16} color="#8E9299" />
            <Text style={styles.filterButtonText}>
              {filterCondition === 'all' ? 'All types' : CONDITION_LABELS[filterCondition]}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsContainer}>
          {/* Recent reading */}
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Recent</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.statValue}>{recentValue}</Text>
              <Text style={styles.statUnit}> {unit}</Text>
            </View>
          </View>

          {/* Average with period selector */}
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Average ({AVG_PERIOD_LABELS[selectedAvgPeriod]})</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.statValue}>{avgValue}</Text>
              <Text style={styles.statUnit}> {unit}</Text>
            </View>
          </View>
        </View>

        {/* Average Period Tabs */}
        <View style={styles.avgTabsContainer}>
          {(Object.keys(AVG_PERIOD_LABELS) as AvgPeriod[]).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.avgTab,
                selectedAvgPeriod === period && styles.avgTabActive,
              ]}
              onPress={() => setSelectedAvgPeriod(period)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.avgTabText,
                  selectedAvgPeriod === period && styles.avgTabTextActive,
                ]}
              >
                {AVG_PERIOD_LABELS[period]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chart */}
        {conditionRecords.length > 0 && (
          <View style={styles.chartSection}>
            <BloodSugarChart records={conditionRecords} />
          </View>
        )}

        {/* Info overlay if no data */}
        {conditionRecords.length === 0 && (
          <View style={styles.emptyOverlay}>
            <MaterialCommunityIcons name="pencil" size={24} color="#FFFFFF" style={{ marginBottom: 8 }} />
            <Text style={styles.emptyText}>Add at least 1 record to</Text>
            <Text style={styles.emptyText}>unlock the stats</Text>
          </View>
        )}

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addButton}
          activeOpacity={0.8}
          onPress={() => router.push('/settings/new-record')}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
          <Text style={styles.addButtonText}>ADD</Text>
        </TouchableOpacity>

        {/* Record List */}
        <View style={styles.recordList}>
          {filteredRecords.length > 0 ? (
            filteredRecords.map((record) => (
              <RecordItem
                key={record.id}
                record={record}
                onEdit={() => router.push({ pathname: '/settings/new-record', params: { editId: record.id } })}
              />
            ))
          ) : (
            <Text style={styles.noRecordsText}>No records found.</Text>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Condition Selection Modal */}
      <Modal visible={showConditionModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Condition</Text>
              <TouchableOpacity onPress={() => setShowConditionModal(false)}>
                <MaterialCommunityIcons name="close-circle" size={24} color="#8E9299" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <TouchableOpacity
                style={[styles.modalConditionItem, filterCondition === 'all' && styles.modalConditionItemActive]}
                onPress={() => {
                  setFilterCondition('all');
                  setShowConditionModal(false);
                }}
              >
                <Text style={[styles.modalConditionText, filterCondition === 'all' && styles.modalConditionTextActive]}>
                  All types
                </Text>
                <Text style={styles.recordCountText}>
                  {getRecordCount('all') > 0 ? `${getRecordCount('all')} record${getRecordCount('all') > 1 ? 's' : ''}` : '--'}
                </Text>
              </TouchableOpacity>

              {(Object.keys(CONDITION_LABELS) as ConditionKey[]).map((key) => {
                const count = getRecordCount(key);
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.modalConditionItem, filterCondition === key && styles.modalConditionItemActive]}
                    onPress={() => {
                      setFilterCondition(key);
                      setShowConditionModal(false);
                    }}
                  >
                    <Text style={[styles.modalConditionText, filterCondition === key && styles.modalConditionTextActive]}>
                      {CONDITION_LABELS[key]}
                    </Text>
                    <Text style={styles.recordCountText}>
                      {count > 0 ? `${count} record${count > 1 ? 's' : ''}` : '--'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  historyBtn: {
    paddingVertical: 4,
  },
  historyText: {
    color: '#8E9299',
    fontSize: 16,
  },
  filterRow: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252D44',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterButtonText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#5A6275',
    marginBottom: 4,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statUnit: {
    fontSize: 12,
    color: '#5A6275',
    marginLeft: 2,
  },
  // Average Period Tabs
  avgTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 6,
  },
  avgTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#252D44',
    alignItems: 'center',
  },
  avgTabActive: {
    backgroundColor: '#2EC4A5',
  },
  avgTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E9299',
  },
  avgTabTextActive: {
    color: '#FFFFFF',
  },
  emptyOverlay: {
    alignItems: 'center',
    marginVertical: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#2EC4A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 24,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  recordList: {
    paddingHorizontal: 20,
  },
  noRecordsText: {
    color: '#8E9299',
    textAlign: 'center',
    marginTop: 20,
  },
  chartSection: {
    marginBottom: 20,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#4E5A7D',
    borderRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalScroll: {
    maxHeight: 300,
  },
  modalConditionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#637096',
  },
  modalConditionItemActive: {
    backgroundColor: '#2EC4A5',
    borderRadius: 8,
    borderBottomWidth: 0,
    paddingHorizontal: 10,
  },
  modalConditionText: {
    fontSize: 16,
    color: '#D1D5DB',
    fontWeight: '600',
  },
  modalConditionTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  recordCountText: {
    color: '#8E9299',
    fontSize: 14,
  },
});
