import { Stack } from 'expo-router';
import { SettingsProvider } from '../context/SettingsContext';

export default function RootLayout() {
  return (
    <SettingsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="detail/[id]"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/target-range"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/unit"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/export"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/rate"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/share"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/feedback"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/privacy"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings/new-record"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="history"
          options={{
            animation: 'slide_from_right',
            headerShown: false,
          }}
        />
      </Stack>
    </SettingsProvider>
  );
}
