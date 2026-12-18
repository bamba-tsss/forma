import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { all } from '../db';
import { equipmentLabel, getLibrary, MUSCLES, muscleLabel, searchLibrary } from '../library';
import type { Exercise } from '../logic/types';
import { Chip, ExerciseImage, Row } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { c, m3, sp, t } from '../ui/theme';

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

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: sp(4), paddingBottom: sp(2), gap: sp(2) }}>
        {pickFor || toRoutine ? <Text style={[t.small, { color: c.accent }]}>Escolha um exercício para adicionar {pickFor ? 'ao seu treino' : 'à sua rotina'}</Text> : null}
        <Row style={{ backgroundColor: m3.surfaceContainerHigh, borderRadius: 28, paddingHorizontal: sp(4), height: 56, gap: sp(3) }}>
          <Icon name="search" size={24} color={m3.onSurfaceVariant} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={`Buscar entre ${getLibrary().length} exercícios`}
            placeholderTextColor={m3.onSurfaceVariant}
            style={{ flex: 1, color: m3.onSurface, fontSize: 16, height: 56 }}
          />
        </Row>
        <FlatList
          horizontal
          data={MUSCLES}
          keyExtractor={(m) => m}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: sp(2) }}
          renderItem={({ item }) => <Chip label={muscleLabel(item)} on={muscle === item} onPress={() => setMuscle(muscle === item ? null : item)} />}
        />
      </View>
      <FlatList
        data={entries}
        keyExtractor={(e) => e.key}
        contentContainerStyle={{ padding: sp(4), paddingTop: 0, gap: sp(2), paddingBottom: insets.bottom + sp(6) }}
        initialNumToRender={20}
        renderItem={({ item, index }) => (
          <>
            {index === 0 && item.mine ? <Text style={[t.tiny, { marginBottom: sp(1) }]}>Seus</Text> : null}
            {!item.mine && (index === 0 || entries[index - 1].mine) ? <Text style={[t.tiny, { marginVertical: sp(1) }]}>Biblioteca</Text> : null}
            <Pressable onPress={() => open(item)}>
              <Row style={{ backgroundColor: m3.surfaceContainer, borderRadius: 20, padding: sp(2), gap: sp(3) }}>
                <ExerciseImage images={item.images} size="thumb" still />
                <View style={{ flex: 1 }}>
                  <Text style={t.h3} numberOfLines={1}>{item.name}</Text>
                  <Text style={t.small} numberOfLines={1}>{item.sub}</Text>
                </View>
              </Row>
            </Pressable>
          </>
        )}
      />
    </View>
  );
}
