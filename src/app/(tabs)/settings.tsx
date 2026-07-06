import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { unit } = useSettings();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sync & Restore Header */}
        <View style={styles.syncSection}>
          <View style={styles.avatarContainer}>
            <MaterialCommunityIcons name="account" size={32} color="#AAB2C0" />
          </View>
          <Text style={styles.syncTitle}>Sync & Restore</Text>
          <Text style={styles.syncSubtitle}>Sign in and back up your data</Text>
          <TouchableOpacity style={styles.syncButton} activeOpacity={0.8}>
            <Text style={styles.syncButtonText}>Sync</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>Settings</Text>

          {/* Sugar Target Range */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/target-range')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="circle-half-full" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Sugar Target Range</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* Unit */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/unit')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="file-document-outline" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Unit</Text>
            <Text style={styles.menuValue}>{unit}</Text>
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* Export as file */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/export')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="export-variant" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Export as file</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
        </View>

        {/* More Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>More</Text>

          {/* Rate us */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/rate')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="star-outline" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Rate us</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* Share with friends */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/share')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="share-variant-outline" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Share with friends</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* Feedback */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/feedback')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="pencil-outline" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Feedback</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
          <View style={styles.divider} />

          {/* Privacy Policy */}
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => router.push('/settings/privacy')}
          >
            <View style={styles.menuIconWrap}>
              <MaterialCommunityIcons name="shield-check-outline" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.menuText}>Privacy Policy</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#5A6275" />
          </TouchableOpacity>
        </View>

        {/* Version */}
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  /* Sync & Restore */
  syncSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2D3548',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#3D4660',
  },
  syncTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  syncSubtitle: {
    fontSize: 14,
    color: '#8E9299',
    marginBottom: 18,
  },
  syncButton: {
    backgroundColor: '#2EC4A5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  syncButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Section Card */
  sectionCard: {
    backgroundColor: '#252D44',
    borderRadius: 18,
    marginHorizontal: 14,
    marginBottom: 14,
    paddingBottom: 4,
    overflow: 'hidden',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E9299',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    letterSpacing: 0.3,
  },

  /* Menu Items */
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuIconWrap: {
    width: 28,
    alignItems: 'center',
    marginRight: 14,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  menuValue: {
    fontSize: 14,
    color: '#8E9299',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#333D54',
    marginHorizontal: 20,
  },

  /* Version */
  versionText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#5A6275',
    marginTop: 8,
    marginBottom: 12,
  },
});
