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

export default function RateScreen() {
  const router = useRouter();

  const handleRate = (stars: number) => {
    Alert.alert(
      'Thank you!',
      `You rated us ${stars} star${stars > 1 ? 's' : ''}. This feature will open the app store when available.`,
      [{ text: 'OK', onPress: () => router.back() }]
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
          <Text style={styles.headerTitle}>Rate us</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.emojiWrap}>
            <Text style={styles.emoji}>⭐</Text>
          </View>
          <Text style={styles.title}>Enjoying the app?</Text>
          <Text style={styles.subtitle}>
            Your feedback helps us improve. Please take a moment to rate our app!
          </Text>

          {/* Star Rating */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => handleRate(star)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="star-outline" size={44} color="#FFC107" />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.rateButton} activeOpacity={0.8} onPress={() => handleRate(5)}>
            <Text style={styles.rateButtonText}>Rate on App Store</Text>
          </TouchableOpacity>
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
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 48,
  },
  emojiWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#252D44',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E9299',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 36,
  },
  rateButton: {
    backgroundColor: '#2EC4A5',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
  },
  rateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
