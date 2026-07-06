import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';

const UNITS = ['mmol/l', 'mg/dL'] as const;

export default function UnitScreen() {
  const router = useRouter();
  const { unit, setUnit } = useSettings();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Unit</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Unit Options Card */}
        <View style={styles.optionsCard}>
          {UNITS.map((u, index) => (
            <React.Fragment key={u}>
              <TouchableOpacity
                style={styles.optionRow}
                activeOpacity={0.7}
                onPress={() => setUnit(u as 'mg/dL' | 'mmol/l')}
              >
                <Text
                  style={[
                    styles.optionText,
                    unit === u && styles.optionTextActive,
                  ]}
                >
                  {u}
                </Text>
                {unit === u && (
                  <MaterialCommunityIcons name="check" size={24} color="#FFFFFF" />
                )}
              </TouchableOpacity>
              {index < UNITS.length - 1 && <View style={styles.divider} />}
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
  optionsCard: {
    backgroundColor: '#2D3650',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 8,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8E9299',
  },
  optionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#3D4660',
    marginHorizontal: 16,
  },
});
