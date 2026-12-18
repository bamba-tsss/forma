import { MaterialSymbolsRounded_500Medium } from '@expo-google-fonts/material-symbols-rounded/500Medium';
import { MaterialSymbolsRounded_500Medium_Filled } from '@expo-google-fonts/material-symbols-rounded/500Medium_Filled';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { applyDueProposals } from '../data';
import { seedIfEmpty } from '../db';
import { refreshNotifications, useNotificationTaps } from '../notify';
import { syncConfigured, syncNow } from '../sync';
import { f, m3, orb } from '../ui/theme';

// A deep link or a page reload still opens on top of the tabs, so Back always has somewhere to go.
export const unstable_settings = { initialRouteName: '(tabs)' };

function loadSeed(): any {
  // Dev-only local history; empty in real builds (see metro.config.js).
  return require('@seed');
}

/** What runs whenever the app comes to the front: pull/push, start an approved block, re-plan reminders. */
async function onForeground() {
  if (syncConfigured) await syncNow().catch(() => {});
  await applyDueProposals().catch(() => {});
  await refreshNotifications();
}

function NotificationTaps() {
  useNotificationTaps();
  return null;
}

// Web preview only: browsers draw their own focus box around text fields (the phone never does).
// Remove it so the preview looks like the Android app.
if (typeof document !== 'undefined') {
  const st = document.createElement('style');
  st.textContent = 'input:focus, textarea:focus { outline: none; }';
  document.head.appendChild(st);
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Both icon styles are loaded up front so switching a tab to the filled icon never blinks.
  // Text fonts: the minimal-dark style (Space Grotesk headlines and numbers, Inter text, JetBrains Mono labels).
  const [fonts] = useFonts({
    MaterialSymbolsRounded_500Medium, MaterialSymbolsRounded_500Medium_Filled,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold, JetBrainsMono_500Medium,
  });

  useEffect(() => {
    seedIfEmpty(loadSeed())
      .then(() => setReady(true))
      .catch((e) => setError(String(e?.message ?? e)));
  }, []);

  useEffect(() => {
    if (!ready) return;
    onForeground();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') onForeground();
    });
    return () => sub.remove();
  }, [ready]);

  if (!ready || !fonts) {
    return (
      <View style={{ flex: 1, backgroundColor: m3.surface, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        {error ? <Text style={{ color: m3.error }}>{error}</Text> : <ActivityIndicator color={m3.primary} />}
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: m3.surface },
          headerTintColor: m3.onSurface,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: f.display, fontSize: 20 },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: m3.surface, backgroundImage: orb },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Treino' }} />
        <Stack.Screen name="exercises" options={{ title: 'Exercícios' }} />
        <Stack.Screen name="exercise/[id]" options={{ title: '' }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Rotina' }} />
        <Stack.Screen name="block/[id]" options={{ title: 'Próximo bloco' }} />
      </Stack>
      <NotificationTaps />
    </SafeAreaProvider>
  );
}
