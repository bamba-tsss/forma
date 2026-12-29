import { HankenGrotesk_300Light } from '@expo-google-fonts/hanken-grotesk/300Light';
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { IBMPlexSansCondensed_400Regular } from '@expo-google-fonts/ibm-plex-sans-condensed/400Regular';
import { IBMPlexSansCondensed_500Medium } from '@expo-google-fonts/ibm-plex-sans-condensed/500Medium';
import { MaterialSymbolsRounded_300Light } from '@expo-google-fonts/material-symbols-rounded/300Light';
import { MaterialSymbolsRounded_300Light_Filled } from '@expo-google-fonts/material-symbols-rounded/300Light_Filled';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { applyDueProposals } from '../data';
import { seedIfEmpty } from '../db';
import { refreshNotifications, useNotificationTaps } from '../notify';
import { syncConfigured, syncNow } from '../sync';
import { c, f } from '../ui/theme';
import { startWatchLink } from '../watch/link';
import { refreshWidget } from '../widget/refresh';

// A deep link or a page reload still opens on top of the tabs, so Back always has somewhere to go.
export const unstable_settings = { anchor: '(tabs)' };

function loadSeed(): any {
  // Dev-only local history; empty in real builds (see metro.config.js).
  return require('@seed');
}

/** What runs whenever the app comes to the front: pull/push, start an approved block, re-plan reminders. */
async function onForeground() {
  if (syncConfigured) await syncNow().catch(() => {});
  await applyDueProposals().catch(() => {});
  await refreshNotifications();
  await refreshWidget();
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
  // Forma: Hanken Grotesk speaks (300/400/500), IBM Plex Sans Condensed caps measures (400/500).
  // No monospace. Both icon styles (300 outline + filled) up front so a filled icon never blinks.
  const [fonts] = useFonts({
    HankenGrotesk_300Light, HankenGrotesk_400Regular, HankenGrotesk_500Medium,
    IBMPlexSansCondensed_400Regular, IBMPlexSansCondensed_500Medium,
    MaterialSymbolsRounded_300Light, MaterialSymbolsRounded_300Light_Filled,
  });

  useEffect(() => {
    seedIfEmpty(loadSeed())
      .then(() => setReady(true))
      .catch((e) => setError(String(e?.message ?? e)));
  }, []);

  useEffect(() => {
    if (!ready) return;
    startWatchLink(); // sets ticked on the watch while the app was closed are saved first
    onForeground();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') onForeground();
      else if (st === 'background') refreshWidget(); // the home screen comes next: show what just changed
    });
    return () => sub.remove();
  }, [ready]);

  if (!ready || !fonts) {
    return (
      <View style={{ flex: 1, backgroundColor: c.ground, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <StatusBar style="dark" />
        {error ? <Text style={{ color: c.ink, fontSize: 16 }}>{error}</Text> : <ActivityIndicator color={c.ink2} />}
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.ground }}>
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {/* Stack headers stay native until each stack screen draws its own ScreenHeader (back key). */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.ground },
          headerTintColor: c.ink,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: f.text, fontSize: 20 },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.ground },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="start" options={{ headerShown: false, animation: 'none' }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Treino' }} />
        <Stack.Screen name="exercises" options={{ title: 'Exercícios' }} />
        <Stack.Screen name="exercise/[id]" options={{ title: '' }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Rotina' }} />
        <Stack.Screen name="pantry" options={{ title: 'Despensa' }} />
        <Stack.Screen name="block/[id]" options={{ title: 'Próximo bloco' }} />
      </Stack>
      <NotificationTaps />
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
