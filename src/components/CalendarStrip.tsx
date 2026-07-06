import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface CalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

// Generate a large window: past 365 days + next 30 days
function buildDates(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = -365; i <= 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    dates.push(d);
  }
  return dates;
}

const DATES = buildDates();
const TODAY_INDEX = 365; // index where today sits
const ITEM_WIDTH = 56;
const ITEM_GAP = 6;

export default function CalendarStrip({ selectedDate, onSelectDate }: CalendarStripProps) {
  const scrollViewRef = useRef<ScrollView>(null);

  // Scroll to today on mount
  const handleLayout = () => {
    // Scroll so that today is visible (near center)
    const offset = TODAY_INDEX * (ITEM_WIDTH + ITEM_GAP) - 140;
    scrollViewRef.current?.scrollTo({ x: Math.max(0, offset), animated: false });
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const scrollByDays = (days: number) => {
    const currentOffset =
      DATES.findIndex((d) => isSameDay(d, selectedDate)) * (ITEM_WIDTH + ITEM_GAP);
    scrollViewRef.current?.scrollTo({
      x: Math.max(0, currentOffset + days * (ITEM_WIDTH + ITEM_GAP) - 140),
      animated: true,
    });
  };

  return (
    <View style={styles.container}>
      {/* Left arrow */}
      <TouchableOpacity
        style={styles.arrowBtn}
        onPress={() => scrollByDays(-7)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="chevron-left" size={22} color="#8E9299" />
      </TouchableOpacity>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onLayout={handleLayout}
        style={styles.scroll}
      >
        {DATES.map((date, index) => {
          const isSelected = isSameDay(date, selectedDate);
          const isToday = isSameDay(date, today);
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
          const dayNumber = date.getDate();

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dateItem,
                isSelected ? styles.selectedDateItem : styles.unselectedDateItem,
                isToday && !isSelected && styles.todayDateItem,
              ]}
              onPress={() => {
                const d = new Date(date);
                d.setHours(0, 0, 0, 0);
                onSelectDate(d);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayName,
                  isSelected ? styles.selectedDayName : styles.unselectedDayName,
                  isToday && !isSelected && styles.todayDayName,
                ]}
              >
                {dayName}
              </Text>
              <Text
                style={[
                  styles.dayNumber,
                  isSelected ? styles.selectedDayNumber : styles.unselectedDayNumber,
                  isToday && !isSelected && styles.todayDayNumber,
                ]}
              >
                {dayNumber}
              </Text>
              {isToday && !isSelected && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Right arrow */}
      <TouchableOpacity
        style={styles.arrowBtn}
        onPress={() => scrollByDays(7)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="chevron-right" size={22} color="#8E9299" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 88,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  arrowBtn: {
    width: 28,
    height: 68,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: ITEM_GAP,
  },
  dateItem: {
    width: ITEM_WIDTH,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    position: 'relative',
  },
  unselectedDateItem: {
    backgroundColor: '#252D44',
  },
  selectedDateItem: {
    backgroundColor: '#2EC4A5',
  },
  todayDateItem: {
    backgroundColor: '#2D3A5A',
    borderWidth: 1,
    borderColor: '#2EC4A5',
  },
  dayName: {
    fontSize: 11,
    marginBottom: 6,
  },
  unselectedDayName: {
    color: '#8E9299',
  },
  selectedDayName: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  todayDayName: {
    color: '#2EC4A5',
    fontWeight: '600',
  },
  dayNumber: {
    fontSize: 17,
    fontWeight: '700',
  },
  unselectedDayNumber: {
    color: '#D1D5DB',
  },
  selectedDayNumber: {
    color: '#FFFFFF',
  },
  todayDayNumber: {
    color: '#2EC4A5',
  },
  todayDot: {
    position: 'absolute',
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2EC4A5',
  },
});
