import { Tabs } from 'expo-router';
import TabBar from '../../components/TabBar';
import type { ComponentProps } from 'react';

type TabBarComponentProps = ComponentProps<typeof TabBar>;

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="index"
      tabBar={(props) => (
        <TabBar
          state={props.state}
          navigation={props.navigation as TabBarComponentProps['navigation']}
        />
      )}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="tracker" options={{ title: 'Tracker' }} />
      <Tabs.Screen name="index" options={{ title: 'Info' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
