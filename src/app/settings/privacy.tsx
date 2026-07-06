import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

const SECTIONS = [
  {
    title: 'Information We Collect',
    body: 'We may collect information that you provide directly, such as blood sugar readings, health data you enter, and feedback you submit. We also collect device information and usage data to improve the app experience.',
  },
  {
    title: 'How We Use Your Information',
    body: 'Your health data is stored locally on your device and is not shared with third parties. We use anonymized usage data to improve app performance and features. We never sell your personal information.',
  },
  {
    title: 'Data Storage & Security',
    body: 'All health data is stored securely on your device. If you choose to use the Sync feature, your data is encrypted and stored in secure cloud servers. We implement industry-standard security measures to protect your information.',
  },
  {
    title: 'Your Rights',
    body: 'You have the right to access, modify, or delete your personal data at any time. You can export your data or request a complete deletion of your account and associated data by contacting our support team.',
  },
  {
    title: 'Third-Party Services',
    body: 'Our app may use third-party services for analytics and crash reporting. These services have their own privacy policies. We recommend reviewing their privacy practices for more information.',
  },
  {
    title: 'Contact Us',
    body: 'If you have questions or concerns about this Privacy Policy or our data practices, please reach out to us through the Feedback section in the app settings.',
  },
];

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Privacy Policy</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Intro */}
          <View style={styles.introCard}>
            <MaterialCommunityIcons name="shield-check" size={24} color="#2EC4A5" />
            <Text style={styles.introText}>
              Your privacy is important to us. This policy explains how we collect, use, and protect your information.
            </Text>
          </View>

          {/* Sections */}
          {SECTIONS.map((section, index) => (
            <View key={index} style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionBody}>{section.body}</Text>
            </View>
          ))}

          <Text style={styles.lastUpdated}>Last updated: June 2026</Text>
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
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#252D44',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  introText: {
    flex: 1,
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 21,
  },
  sectionCard: {
    backgroundColor: '#252D44',
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  sectionBody: {
    fontSize: 14,
    color: '#A0A7B5',
    lineHeight: 21,
  },
  lastUpdated: {
    textAlign: 'center',
    fontSize: 12,
    color: '#5A6275',
    marginTop: 8,
  },
});
