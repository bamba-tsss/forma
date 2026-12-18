import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../ui/Icon';
import { f, line, m3, motion, orb } from '../../ui/theme';

/** Navigation bar item: the active one turns amber and sits in a soft amber pill that grows in from the centre. */
function NavIcon({ name, focused }: { name: IconName; focused: boolean }) {
  const [v] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    Animated.timing(v, { toValue: focused ? 1 : 0, duration: motion.fast, easing: motion.smoothOut, useNativeDriver: false }).start();
  }, [focused, v]);
  return (
    <View style={{ width: 64, height: 32, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', height: 32, borderRadius: 16, backgroundColor: 'rgba(245,158,11,0.14)', width: v.interpolate({ inputRange: [0, 1], outputRange: [32, 64] }), opacity: v }} />
      <Icon name={name} size={24} fill={focused} color={focused ? m3.primary : m3.outline} />
    </View>
  );
}

function tabIcon(name: IconName) {
  function TabIcon({ focused }: { focused: boolean }) {
    return <NavIcon name={name} focused={focused} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#0E0E14', borderTopWidth: 1, borderTopColor: line.soft, height: 80 + insets.bottom, paddingTop: 12, paddingBottom: insets.bottom + 4, elevation: 0 },
        tabBarLabelStyle: { fontFamily: f.medium, fontSize: 12, marginTop: 4 },
        tabBarIconStyle: { width: 64, height: 32 },
        tabBarActiveTintColor: m3.onSurface,
        tabBarInactiveTintColor: m3.outline,
        sceneStyle: { backgroundColor: m3.surface, backgroundImage: orb },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: tabIcon('exercise') }} />
      <Tabs.Screen name="food" options={{ title: 'Comida', tabBarIcon: tabIcon('nutrition') }} />
      <Tabs.Screen name="coach" options={{ title: 'Coach', tabBarIcon: tabIcon('sports') }} />
      <Tabs.Screen name="body" options={{ title: 'Corpo', tabBarIcon: tabIcon('body_system') }} />
      <Tabs.Screen name="settings" options={{ title: 'Mais', tabBarIcon: tabIcon('more_horiz') }} />
    </Tabs>
  );
}
