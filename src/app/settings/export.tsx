import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

const EXPORT_OPTIONS = [
  { icon: 'file-delimited-outline' as const, label: 'Export as CSV', format: 'csv' },
  { icon: 'file-pdf-box' as const, label: 'Export as PDF', format: 'pdf' },
  { icon: 'file-excel-outline' as const, label: 'Export as Excel', format: 'xlsx' },
];

export default function ExportScreen() {
  const router = useRouter();

  const handleExport = (format: string) => {
    Alert.alert(
      'Export Data',
      `Your data will be exported as ${format.toUpperCase()} file. This feature is coming soon.`,
      [{ text: 'OK' }]
    );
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
          <Text style={styles.headerTitle}>Export as file</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Description */}
        <View style={styles.descCard}>
          <MaterialCommunityIcons name="information-outline" size={20} color="#8E9299" />
          <Text style={styles.descText}>
            Export your blood sugar records to share with your doctor or keep as a personal backup.
          </Text>
        </View>

        {/* Export Options */}
        <View style={styles.optionsCard}>
          {EXPORT_OPTIONS.map((option, index) => (
            <React.Fragment key={option.format}>
              <TouchableOpacity
                style={styles.optionRow}
                activeOpacity={0.7}
                onPress={() => handleExport(option.format)}
              >
                <MaterialCommunityIcons name={option.icon} size={24} color="#2EC4A5" />
                <Text style={styles.optionText}>{option.label}</Text>
                <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
              </TouchableOpacity>
              {index < EXPORT_OPTIONS.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>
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
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  descCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#252D44',
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    gap: 12,
  },
  descText: {
    flex: 1,
    fontSize: 14,
    color: '#8E9299',
    lineHeight: 20,
  },
  optionsCard: {
    backgroundColor: '#252D44',
    borderRadius: 16,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 14,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#333D54',
    marginHorizontal: 20,
  },
});
