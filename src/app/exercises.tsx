import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { all } from '../db';
import { equipmentLabel, getLibrary, MUSCLES, muscleLabel, searchLibrary } from '../library';
import type { Exercise } from '../logic/types';
import { Icon } from '../ui/Icon';
import { ExerciseImage, Field, Key, LedLabel, ScreenHeader, Seam } from '../ui/kit';
import { c, space, type } from '../ui/theme';

type Entry = { key: string; href: string; name: string; sub: string; images: string[]; mine: boolean };

export default function Exercises() {
  const { pickFor, toRoutine } = useLocalSearchParams<{ pickFor?: string; toRoutine?: string }>();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<string | null>(null);
  const [mine, setMine] = useState<Exercise[]>([]);
  const insets = useSafeAreaInsets();

  useFocusEffect(useCallback(() => {
    all<Exercise>('exercises', 'deleted = 0', [], 'ORDER BY name').then(setMine);
  }, []));

  const entries = useMemo<Entry[]>(() => {
    const lib = getLibrary();
    const byId = Object.fromEntries(lib.map((l) => [l.id, l]));
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const myEntries: Entry[] = mine
      .filter((e) => {
        const l = e.library_id ? byId[e.library_id] : undefined;
        if (muscle && !(l?.primary.includes(muscle) || l?.secondary.includes(muscle))) return false;
        const hay = `${e.name} ${l?.name ?? ''}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .map((e) => {
        const l = e.library_id ? byId[e.library_id] : undefined;
        return { key: e.id, href: e.id, name: e.name, sub: l ? l.primary.map(muscleLabel).join(', ') : 'seu exercício', images: l?.images ?? [], mine: true };
      });
    const usedLib = new Set(mine.map((e) => e.library_id));
    const libEntries: Entry[] = searchLibrary(q, muscle)
      .filter((l) => !usedLib.has(l.id))
      .slice(0, 200)
      .map((l) => ({ key: 'lib:' + l.id, href: 'lib:' + l.id, name: l.name, sub: `${equipmentLabel(l.equipment)} · ${l.primary.map(muscleLabel).join(', ')}`, images: l.images, mine: false }));
    return [...myEntries, ...libEntries];
  }, [q, muscle, mine]);

  const open = (e: Entry) =>
    router.push({ pathname: '/exercise/[id]', params: { id: e.href, ...(pickFor ? { pickFor } : {}), ...(toRoutine ? { toRoutine } : {}) } });
  const picking = !!(pickFor || toRoutine);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ paddingHorizontal: space.margin, gap: 12 }}>
        <ScreenHeader back kicker="02 TREINO · BIBLIOTECA" title="Biblioteca" />
        {picking ? (
          <LedLabel strong>{pickFor ? 'ESCOLHA UM EXERCÍCIO PARA ESTE TREINO' : 'ESCOLHA UM EXERCÍCIO PARA ESTA ROTINA'}</LedLabel>
        ) : null}
        <View>
          <Field
            workout
            value={q}
            onChangeText={setQ}
            accessibilityLabel="Buscar exercício"
            placeholder={`Buscar entre ${getLibrary().length} exercícios`}
            autoCorrect={false}
            returnKeyType="search"
            inputStyle={{ paddingLeft: 48, paddingRight: q ? 56 : 16 }}
          />
          <View pointerEvents="none" style={{ position: 'absolute', left: 16, top: 18 }}>
            <Icon name="search" size={20} color={c.ink3} />
          </View>
          {q ? (
            <View style={{ position: 'absolute', right: 4, top: 4 }}>
              <Key variant="icon" icon="close" label="Limpar busca" onPress={() => setQ('')} />
            </View>
          ) : null}
        </View>
      </View>
      <View accessibilityRole="radiogroup" style={{ paddingTop: 12 }}>
        <FlatList
          horizontal
          data={MUSCLES}
          keyExtractor={(m) => m}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: space.keyGap, paddingHorizontal: space.margin, paddingBottom: 4 }}
          renderItem={({ item }) => (
            <Key
              variant="code"
              title={muscleLabel(item)}
              selected={muscle === item}
              label={`${muscleLabel(item)}${muscle === item ? ', selecionado' : ''}`}
              onPress={() => setMuscle(muscle === item ? null : item)}
              haptic="select"
            />
          )}
        />
      </View>
      <FlatList
        data={entries}
        keyExtractor={(e) => e.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: 16, paddingBottom: insets.bottom + 24 }}
        initialNumToRender={20}
        ListEmptyComponent={<Text style={type.small}>{`Nada com "${q}". Tente o nome em inglês ou outro músculo.`}</Text>}
        renderItem={({ item, index }) => {
          const first = index === 0;
          const header = first && item.mine ? 'SEUS' : !item.mine && (first || entries[index - 1].mine) ? 'BIBLIOTECA' : null;
          const bridging = !!header && !first;
          return (
            <View>
              {header ? <Text accessibilityRole="header" style={[type.label, { marginTop: bridging ? 16 : 0, marginBottom: 4 }]}>{header}</Text> : null}
              {!header ? <Seam /> : null}
              <Pressable
                onPress={() => open(item)}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.sub.toLowerCase()}${item.mine ? ', seu exercício' : ''}. Abrir`}
                style={({ pressed }) => ({ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: pressed ? c.well : 'transparent' })}>
                <View accessible={false} importantForAccessibility="no-hide-descendants"><ExerciseImage images={item.images} size="thumb" still /></View>
                <View style={{ flex: 1 }}>
                  <Text style={type.body} numberOfLines={1} maxFontSizeMultiplier={2}>{item.name}</Text>
                  <Text style={type.small} numberOfLines={1}>{item.sub}</Text>
                </View>
                <Icon name="chevron_right" size={16} color={c.ink2} />
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}
