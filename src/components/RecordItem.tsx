import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  BloodSugarRecord,
  classifyValue,
  classifyColor,
  CONDITION_LABELS,
} from '../context/SettingsContext';

interface RecordItemProps {
  record: BloodSugarRecord;
  onEdit?: () => void;
}

export default function RecordItem({ record, onEdit }: RecordItemProps) {
  const classification = classifyValue(record.value, record.condition);
  const color = classifyColor(classification);

  // Format date like "Jul 4, 2021 08:18"
  const formattedDate = record.date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = record.date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <View style={styles.container}>
      <View style={[styles.colorIndicator, { backgroundColor: color }]} />
      <View style={styles.content}>
        <View style={styles.valueContainer}>
          <Text style={styles.value}>{record.value.toFixed(1)}</Text>
          <Text style={styles.unit}>{record.unit}</Text>
        </View>
        <View style={styles.detailsContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.classification, { color }]}>
              {classification}
            </Text>
            <Text style={styles.dot}> • </Text>
            <Text style={styles.condition}>
              {CONDITION_LABELS[record.condition]}
            </Text>
          </View>
          <Text style={styles.dateText}>
            {formattedDate} {formattedTime}
          </Text>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={onEdit}>
          <MaterialCommunityIcons name="pencil" size={20} color="#5A6275" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#252D44',
    borderRadius: 16,
    flexDirection: 'row',
    marginBottom: 12,
    overflow: 'hidden',
  },
  colorIndicator: {
    width: 6,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  valueContainer: {
    width: 70,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  unit: {
    fontSize: 12,
    color: '#8E9299',
    marginTop: 2,
  },
  detailsContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  classification: {
    fontSize: 15,
    fontWeight: '700',
  },
  dot: {
    color: '#8E9299',
    fontSize: 15,
  },
  condition: {
    fontSize: 15,
    color: '#8E9299',
    fontWeight: '600',
  },
  dateText: {
    fontSize: 13,
    color: '#5A6275',
  },
  editButton: {
    padding: 8,
  },
});
