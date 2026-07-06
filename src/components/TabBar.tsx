import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ParamListBase, TabNavigationState } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

type TabBarProps = {
  state: TabNavigationState<ParamListBase>;
  navigation: {
    emit: (event: { type: string; target: string; canPreventDefault?: boolean }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
};

type TabRoute = 'tracker' | 'index' | 'settings';

const TAB_CONFIG: Record<
  TabRoute,
  { label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap; iconActive: keyof typeof MaterialCommunityIcons.glyphMap }
> = {
  tracker: { label: 'Tracker', icon: 'water-outline', iconActive: 'water' },
  index: { label: 'Info', icon: 'book-open-outline', iconActive: 'book-open' },
  settings: { label: 'Settings', icon: 'cog-outline', iconActive: 'cog' },
};

export default function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const config = TAB_CONFIG[route.name as TabRoute];
        if (!config) return null;

        const color = isFocused ? COLORS.tabActive : COLORS.tabInactive;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={styles.tab}
            onPress={onPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={config.label}
          >
            <MaterialCommunityIcons
              name={isFocused ? config.iconActive : config.icon}
              size={24}
              color={color}
            />
            <Text style={[styles.label, { color }]}>{config.label}</Text>
            {isFocused && <View style={styles.indicator} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    paddingTop: 10,
    borderTopWidth: 0,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 52,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  indicator: {
    width: 20,
    height: 2,
    backgroundColor: COLORS.tabActive,
    borderRadius: 1,
    marginTop: 2,
  },
});
