import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, Text, View } from 'react-native';
import { CoachSphere } from '../../ui/CoachSphere';
import { useCoachBusy, useCoachUnread } from '../../ui/coachState';
import { Icon, type IconName } from '../../ui/Icon';
import { Led } from '../../ui/kit';
import { tick } from '../../ui/motion';
import { c, depth, f, type } from '../../ui/theme';

/**
 * The frame (screen-01 + the user's 18 Dec feedback): four tabs in a white pill floating over the content (no bar background), the selected one in signal orange,
 * (hoje · treino · comida · corpo) and, beside it, the round coach sphere as its own floating button (the
 * sphere fills it), whose inner light slowly drifts (faster while the coach answers). The sphere's
 * gloss and shadow stay still. `settings` (Perfil) is a route here but not in the bar: it opens
 * from the profile key in each tab screen's header.
 */
const PILL: { name: string; label: string; a11y: string; icon: IconName }[] = [
  { name: 'index', label: 'hoje', a11y: 'Hoje', icon: 'today' },
  { name: 'treino', label: 'treino', a11y: 'Treino', icon: 'fitness_center' },
  { name: 'food', label: 'comida', a11y: 'Comida', icon: 'restaurant' },
  { name: 'body', label: 'corpo', a11y: 'Corpo', icon: 'straighten' },
];

/** Floating shadow of the coach sphere (it is the whole button: no white key around it). */
const COACH_SHADOW = '0px 2px 4px rgba(20,20,22,0.10), 0px 12px 24px -10px rgba(20,20,22,0.35)';
/** Selected: the same shadow plus a 2 dp signal ring just outside the sphere. */
const COACH_ON = `0px 0px 0px 3px ${'#F2F2F0'}, 0px 0px 0px 5px #FF5A1F, ${COACH_SHADOW}`;

function FormaTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const busy = useCoachBusy();
  const unread = useCoachUnread();
  const focusedName = state.routes[state.index]?.name;
  const press = (name: string) => {
    const route = state.routes.find((rt) => rt.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (focusedName !== name && !event.defaultPrevented) navigateToTab(route.key);
  };
  const coachRoute = state.routes.find((rt) => rt.name === 'coach');
  const coachOn = focusedName === 'coach';
  return (
    // Floats over the content like Android WhatsApp's bar: no background of its own. Screens leave
    // room for it with useTabBarSpace(). Hidden on Perfil, which is a pushed-style page.
    focusedName === 'settings' ? null :
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingBottom: insets.bottom + 10 }}>
      <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row', backgroundColor: c.object, borderRadius: 32, boxShadow: depth.lifted, paddingVertical: 2, paddingHorizontal: 6 }}>
        {PILL.map((tab) => {
          const route = state.routes.find((rt) => rt.name === tab.name);
          if (!route || !descriptors[route.key]) return null;
          const on = focusedName === tab.name;
          return (
            <Pressable
              key={tab.name}
              onPress={() => press(tab.name)}
              onPressIn={() => tick('press')}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab.a11y}
              style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 4 }}
            >
              {({ pressed }) => (
                <>
                  <View style={{ transform: [{ translateY: pressed ? 1 : 0 }] }}>
                    <Icon name={tab.icon} size={24} fill={on} color={on ? c.signal : c.ink2} />
                  </View>
                  <Text numberOfLines={1} maxFontSizeMultiplier={2} style={[type.nav, { color: on ? c.signalInk : c.ink2, fontFamily: on ? f.medium : f.text }]}>
                    {tab.label}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      {coachRoute ? (
        <Pressable
          onPress={() => press('coach')}
          onPressIn={() => tick('press')}
          accessibilityRole="tab"
          accessibilityState={{ selected: coachOn, busy }}
          accessibilityLabel={unread ? 'Coach, nova mensagem' : 'Coach'}
          style={({ pressed }) => ({
            width: 64, height: 64, borderRadius: 32, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
            boxShadow: coachOn ? COACH_ON : COACH_SHADOW,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          })}
        >
          <CoachSphere size={64} busy={busy} drift style={{ boxShadow: undefined }} />
          {unread ? <Led state="on" color={c.signal} style={{ position: 'absolute', top: 6, right: 6 }} /> : null}
        </Pressable>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FormaTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.ground } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje' }} />
      <Tabs.Screen name="treino" options={{ title: 'Treino' }} />
      <Tabs.Screen name="food" options={{ title: 'Comida' }} />
      <Tabs.Screen name="body" options={{ title: 'Corpo' }} />
      <Tabs.Screen name="coach" options={{ title: 'Coach' }} />
      {/* Perfil: not in the bar; reached from the profile key. Kept as a declared (visible) route:
          a hidden tab would be redirected away by expo-router when focused. */}
      <Tabs.Screen name="settings" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
