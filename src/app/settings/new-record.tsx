import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  StatusBar,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import {
  useSettings,
  ConditionKey,
  CONDITION_LABELS,
  CONDITION_TARGET_RANGES,
  convertRange,
  Unit,
} from '../../context/SettingsContext';
import WheelPicker from '../../components/WheelPicker';

export default function NewRecordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ editId?: string }>();
  // editId can be string | string[] depending on Expo Router version; resolve to plain string
  const rawEditId = params.editId;
  const editId: string | undefined = Array.isArray(rawEditId) ? rawEditId[0] : rawEditId;
  const { unit, setUnit, addRecord, updateRecord, deleteRecord, records } = useSettings();

  const isEditing = !!editId;
  const existingRecord = isEditing ? records.find(r => r.id === editId) : undefined;

  const [condition, setCondition] = useState<ConditionKey>(existingRecord?.condition ?? 'default');
  const [showConditionModal, setShowConditionModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const defaultValue = existingRecord
    ? String(existingRecord.value)
    : unit === 'mg/dL' ? '80' : '4.4';
  const [textValue, setTextValue] = useState(defaultValue);
  const value = parseFloat(textValue) || 0;

  // Date and Time state
  const currentDate = existingRecord?.date ?? new Date();
  const currentYear = currentDate.getFullYear();
  const baseYear = new Date().getFullYear();

  const years = Array.from({ length: 10 }, (_, i) => String(baseYear - 5 + i));

  const monthDays: { label: string; date: Date }[] = [];
  const startOfYear = new Date(currentYear, 0, 1);
  for (let i = 0; i < 366; i++) {
    const d = new Date(startOfYear);
    d.setDate(d.getDate() + i);
    if (d.getFullYear() === currentYear) {
      monthDays.push({
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        date: d,
      });
    }
  }
  const monthDayLabels = monthDays.map(md => md.label);

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  const [selYearIdx, setSelYearIdx] = useState(() => {
    const idx = years.indexOf(String(currentDate.getFullYear()));
    return idx !== -1 ? idx : years.indexOf(String(baseYear));
  });

  const [selMonthDayIdx, setSelMonthDayIdx] = useState(() => {
    const idx = monthDays.findIndex(
      md =>
        md.date.getMonth() === currentDate.getMonth() &&
        md.date.getDate() === currentDate.getDate()
    );
    return idx !== -1 ? idx : 0;
  });

  const [selHourIdx, setSelHourIdx] = useState(currentDate.getHours());
  const [selMinuteIdx, setSelMinuteIdx] = useState(currentDate.getMinutes());

  const handleSave = () => {
    const selectedMd = monthDays[selMonthDayIdx].date;
    const selectedDate = new Date(
      parseInt(years[selYearIdx]),
      selectedMd.getMonth(),
      selectedMd.getDate(),
      parseInt(hours[selHourIdx]),
      parseInt(minutes[selMinuteIdx])
    );

    const recordData = {
      value,
      unit,
      condition,
      date: selectedDate,
      note: existingRecord?.note ?? '',
    };

    if (isEditing && editId) {
      updateRecord(editId, recordData);
    } else {
      addRecord(recordData);
    }
    router.back();
  };

  const confirmDelete = () => {
    if (!editId) return;
    deleteRecord(editId);
    setTimeout(() => {
      router.replace('/(tabs)/tracker');
    }, 50);
  };

  const handleDelete = () => {
    if (!editId) return;
    if (Platform.OS === 'web') {
      // Alert.alert doesn't work on web — use a custom modal instead
      setShowDeleteModal(true);
    } else {
      const { Alert } = require('react-native');
      Alert.alert(
        'Delete Record',
        'Are you sure you want to delete this record?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: confirmDelete,
          },
        ]
      );
    }
  };

  const decrementValue = () => {
    const newVal = Math.max(0, value - (unit === 'mg/dL' ? 1 : 0.1));
    setTextValue(unit === 'mg/dL' ? newVal.toFixed(0) : newVal.toFixed(1));
  };
  const incrementValue = () => {
    const newVal = value + (unit === 'mg/dL' ? 1 : 0.1);
    setTextValue(unit === 'mg/dL' ? newVal.toFixed(0) : newVal.toFixed(1));
  };

  const handleTextChange = (text: string) => {
    const sanitized = text.replace(/[^0-9.]/g, '');
    setTextValue(sanitized);
  };

  const handleUnitToggle = (newUnit: Unit) => {
    if (newUnit === unit) return;
    let converted = value;
    if (newUnit === 'mmol/l') {
      converted = value / 18;
      setTextValue(converted.toFixed(1));
    } else {
      converted = value * 18;
      setTextValue(converted.toFixed(0));
    }
    setUnit(newUnit);
  };

  const rawRange = CONDITION_TARGET_RANGES[condition];
  const range = convertRange(rawRange, unit);
  let classification = 'Diabetes';
  if (value < range.low) classification = 'Low';
  else if (value <= range.normalMax) classification = 'Normal';
  else if (value <= range.preDiabetesMax) classification = 'Pre-diabetes';

  const formatVal = (val: number) => unit === 'mg/dL' ? val.toFixed(0) : val.toFixed(1);

  const rangeRows = [
    { key: 'Low', color: '#4A90D9', label: 'Low', valStr: `<${formatVal(range.low)}` },
    { key: 'Normal', color: '#4CAF50', label: 'Normal', valStr: `${formatVal(range.normalMin)}~${formatVal(range.normalMax)}` },
    { key: 'Pre-diabetes', color: '#FFA726', label: 'Pre-diabetes', valStr: `${formatVal(range.normalMax)}~${formatVal(range.preDiabetesMax)}` },
    { key: 'Diabetes', color: '#EF5350', label: 'Diabetes', valStr: `≥${formatVal(range.preDiabetesMax)}` },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEditing ? 'Edit Record' : 'New Record'}</Text>
          {isEditing && (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteHeaderButton}>
              <MaterialCommunityIcons name="trash-can-outline" size={20} color="#EF5350" />
              <Text style={styles.deleteHeaderText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity
            style={styles.conditionCard}
            onPress={() => setShowConditionModal(true)}
            activeOpacity={0.8}
          >
            <View>
              <Text style={styles.conditionSub}>Condition</Text>
              <Text style={styles.conditionLabel}>{CONDITION_LABELS[condition]}</Text>
            </View>
            <MaterialCommunityIcons name="pencil" size={20} color="#5A6275" />
          </TouchableOpacity>

          <View style={styles.valueRow}>
            <View style={styles.valueBox}>
              <TouchableOpacity onPress={decrementValue} style={styles.valueAdjustBtn}>
                <MaterialCommunityIcons name="minus" size={20} color="#8E9299" />
              </TouchableOpacity>

              <TextInput
                style={styles.valueText}
                value={textValue}
                onChangeText={handleTextChange}
                keyboardType="decimal-pad"
                selectionColor="#2EC4A5"
              />

              <TouchableOpacity onPress={incrementValue} style={styles.valueAdjustBtn}>
                <MaterialCommunityIcons name="plus" size={20} color="#8E9299" />
              </TouchableOpacity>
            </View>

            <View style={styles.unitToggleBox}>
              <TouchableOpacity
                style={[styles.unitBtn, unit === 'mg/dL' && styles.unitBtnActive]}
                onPress={() => handleUnitToggle('mg/dL')}
              >
                <Text style={[styles.unitBtnText, unit === 'mg/dL' && styles.unitBtnTextActive]}>mg/dL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.unitBtn, unit === 'mmol/l' && styles.unitBtnActive]}
                onPress={() => handleUnitToggle('mmol/l')}
              >
                <Text style={[styles.unitBtnText, unit === 'mmol/l' && styles.unitBtnTextActive]}>mmol/l</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.rangeIndicatorSection}>
            {rangeRows.map((row) => (
              <View key={row.key} style={styles.rangeIndicatorRow}>
                <View style={styles.rangeLabelGroup}>
                  {classification === row.key ? (
                    <MaterialCommunityIcons name="menu-right" size={20} color="#FFFFFF" style={styles.pointerIcon} />
                  ) : (
                    <View style={styles.pointerSpacer} />
                  )}
                  <Text style={[styles.rangeLabel, classification === row.key && styles.rangeLabelActive]}>
                    {row.label}
                  </Text>
                </View>
                <View style={[styles.rangeColorBox, { backgroundColor: row.color }]} />
                <Text style={[styles.rangeValStr, classification === row.key && styles.rangeValStrActive]}>
                  {row.valStr}
                </Text>
              </View>
            ))}

            <TouchableOpacity
              style={styles.editTargetRangeBtn}
              onPress={() => router.push('/settings/target-range')}
            >
              <MaterialCommunityIcons name="pencil" size={16} color="#D1D5DB" />
              <Text style={styles.editTargetRangeText}>Edit Target Range</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dateTimeSection}>
            <View style={styles.dateTimeHeader}>
              <Text style={styles.dateTimeTitle}>Date &amp; Time</Text>
              <TouchableOpacity>
                <Text style={styles.noteText}>Note +</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.pickersContainer}>
              <WheelPicker items={years} selectedIndex={selYearIdx} onIndexChange={setSelYearIdx} />
              <WheelPicker items={monthDayLabels} selectedIndex={selMonthDayIdx} onIndexChange={setSelMonthDayIdx} />
              <WheelPicker items={hours} selectedIndex={selHourIdx} onIndexChange={setSelHourIdx} />
              <Text style={styles.timeColon}>:</Text>
              <WheelPicker items={minutes} selectedIndex={selMinuteIdx} onIndexChange={setSelMinuteIdx} />
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>{isEditing ? 'UPDATE' : 'SAVE'}</Text>
            </TouchableOpacity>

            {isEditing && (
              <TouchableOpacity style={styles.deleteRecordButton} onPress={handleDelete}>
                <MaterialCommunityIcons name="trash-can-outline" size={20} color="#EF5350" />
                <Text style={styles.deleteRecordButtonText}>DELETE RECORD</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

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
              {(Object.keys(CONDITION_LABELS) as ConditionKey[]).map((key) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.modalConditionItem, condition === key && styles.modalConditionItemActive]}
                  onPress={() => {
                    setCondition(key);
                    setShowConditionModal(false);
                  }}
                >
                  <Text style={[styles.modalConditionText, condition === key && styles.modalConditionTextActive]}>
                    {CONDITION_LABELS[key]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal (cross-platform, works on web) */}
      <Modal visible={showDeleteModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalContent}>
            <View style={styles.deleteModalIconWrap}>
              <MaterialCommunityIcons name="trash-can-outline" size={36} color="#EF5350" />
            </View>
            <Text style={styles.deleteModalTitle}>Delete Record?</Text>
            <Text style={styles.deleteModalBody}>
              This record will be permanently removed. This action cannot be undone.
            </Text>
            <TouchableOpacity style={styles.deleteModalConfirmBtn} onPress={() => { setShowDeleteModal(false); confirmDelete(); }}>
              <Text style={styles.deleteModalConfirmText}>DELETE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteModalCancelBtn} onPress={() => setShowDeleteModal(false)}>
              <Text style={styles.deleteModalCancelText}>Cancel</Text>
            </TouchableOpacity>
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
  closeButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  deleteHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,83,80,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    marginLeft: 8,
  },
  deleteHeaderText: {
    color: '#EF5350',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteRecordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239,83,80,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(239,83,80,0.4)',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 12,
    gap: 8,
  },
  deleteRecordButtonText: {
    color: '#EF5350',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  conditionCard: {
    backgroundColor: '#252D44',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  conditionSub: {
    fontSize: 13,
    color: '#8E9299',
    marginBottom: 2,
  },
  conditionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  valueRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 30,
  },
  valueBox: {
    flex: 1,
    backgroundColor: '#252D44',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 100,
  },
  valueAdjustBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    padding: 0,
    minWidth: 0,
  },
  unitToggleBox: {
    width: 100,
    justifyContent: 'space-between',
    gap: 10,
  },
  unitBtn: {
    flex: 1,
    backgroundColor: '#252D44',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitBtnActive: {
    backgroundColor: '#2EC4A5',
  },
  unitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5A6275',
  },
  unitBtnTextActive: {
    color: '#FFFFFF',
  },
  rangeIndicatorSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  rangeIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    width: 220,
  },
  rangeLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 100,
    justifyContent: 'flex-end',
    paddingRight: 10,
  },
  pointerIcon: {
    marginRight: -4,
  },
  pointerSpacer: {
    width: 20,
  },
  rangeLabel: {
    fontSize: 15,
    color: '#8E9299',
  },
  rangeLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  rangeColorBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 16,
  },
  rangeValStr: {
    fontSize: 15,
    color: '#8E9299',
    width: 80,
  },
  rangeValStrActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  editTargetRangeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D3548',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 10,
  },
  editTargetRangeText: {
    color: '#D1D5DB',
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
  },
  dateTimeSection: {
    backgroundColor: '#4E5A7D',
    borderRadius: 24,
    padding: 20,
  },
  dateTimeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateTimeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  noteText: {
    color: '#2EC4A5',
    fontSize: 15,
    fontWeight: '600',
  },
  pickersContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  timeColon: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginHorizontal: -5,
    zIndex: 1,
  },
  saveButton: {
    backgroundColor: '#2EC4A5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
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
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#637096',
  },
  modalConditionItemActive: {
    borderBottomColor: '#2EC4A5',
  },
  modalConditionText: {
    fontSize: 16,
    color: '#D1D5DB',
    fontWeight: '600',
  },
  modalConditionTextActive: {
    color: '#2EC4A5',
    fontWeight: '700',
  },
  deleteModalContent: {
    width: '80%',
    backgroundColor: '#252D44',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239,83,80,0.25)',
  },
  deleteModalIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(239,83,80,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  deleteModalBody: {
    fontSize: 14,
    color: '#8E9299',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },
  deleteModalConfirmBtn: {
    width: '100%',
    backgroundColor: '#EF5350',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteModalConfirmText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  deleteModalCancelBtn: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteModalCancelText: {
    color: '#8E9299',
    fontSize: 15,
    fontWeight: '600',
  },
});
