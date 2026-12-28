import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { openOrStartWorkout } from '../data';
import { c } from '../ui/theme';

/** forma://start?routine=<id>, the widget's start key: opens the running workout, or starts this routine. */
export default function Start() {
  const { routine } = useLocalSearchParams<{ routine?: string }>();
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    openOrStartWorkout(routine).then((id) => router.replace(id ? `/workout/${id}` : '/')).catch(() => router.replace('/'));
  }, [routine]);
  return <View style={{ flex: 1, backgroundColor: c.ground }} />;
}
