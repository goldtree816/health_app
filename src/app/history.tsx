import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useSettings, ConditionKey, CONDITION_LABELS } from '../context/SettingsContext';
import RecordItem from '../components/RecordItem';

export default function HistoryScreen() {
  const router = useRouter();
  const { records } = useSettings();
  const [filterCondition, setFilterCondition] = useState<ConditionKey | 'all'>('all');
  const [showConditionModal, setShowConditionModal] = useState(false);

  // Filter and sort records
  const conditionRecords = records
    .filter((r) => filterCondition === 'all' || r.condition === filterCondition)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const getRecordCount = (cond: ConditionKey | 'all') => {
    if (cond === 'all') return records.length;
    return records.filter(r => r.condition === cond).length;
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>History</Text>
        </View>

        {/* Filter Dropdown */}
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={styles.filterButton} 
            activeOpacity={0.7}
            onPress={() => setShowConditionModal(true)}
          >
            <MaterialCommunityIcons name="menu-down" size={24} color="#FFFFFF" />
            <Text style={styles.filterLabel}>
              {filterCondition === 'all' ? 'All types' : CONDITION_LABELS[filterCondition]}
            </Text>
            <Text style={styles.filterCount}>
              ({getRecordCount(filterCondition)} record{getRecordCount(filterCondition) !== 1 ? 's' : ''})
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {conditionRecords.length > 0 ? (
            conditionRecords.map((record) => (
              <RecordItem
                key={record.id}
                record={record}
                onEdit={() => router.push({ pathname: '/settings/new-record', params: { editId: record.id } })}
              />
            ))
          ) : (
            <Text style={styles.noRecordsText}>No records found.</Text>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>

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
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
    marginRight: 6,
  },
  filterCount: {
    fontSize: 14,
    color: '#D1D5DB',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  noRecordsText: {
    color: '#8E9299',
    textAlign: 'center',
    marginTop: 20,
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
