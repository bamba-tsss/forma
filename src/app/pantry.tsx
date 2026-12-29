import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { findLabels, labelsPending, pantry, pickPhoto, readReceipt, setPantryLeft } from '../coach';
import { softDelete } from '../db';
import { labelUrl, level, LEVELS } from '../logic/pantry';
import type { PantryItem } from '../logic/types';
import { withCoachBusy } from '../ui/coachState';
import { dayMonth } from '../ui/dates';
import { Icon } from '../ui/Icon';
import { ConfirmKey, Key, KeyGroup, Module, ModuleHeader, ScreenHeader, Seam } from '../ui/kit';
import { c, space, type } from '../ui/theme';

/** Long receipts have small print: send more pixels than for a plate of food. */
const RECEIPT_PX = 2000;

/** Where the values come from, in a word. */
const origin = (i: PantryItem) => (labelUrl(i) ? 'do rótulo' : i.source === 'fresh' ? 'valor típico' : 'estimado');

const num = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

function ItemRow({ item, open, onToggle, onChanged }: { item: PantryItem; open: boolean; onToggle: () => void; onChanged: () => void }) {
  const lv = level(item.left_pct);
  const url = labelUrl(item);
  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${item.amount}, ${lv.label}`}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [{ minHeight: 56, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: space.row }, pressed && { opacity: 0.7 }]}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={type.body}>{item.name}</Text>
          <Text style={type.small}>{[item.amount, dayMonth(item.bought_on)].filter(Boolean).join(' · ')}</Text>
        </View>
        <Text style={[type.label, { color: lv.pct === 100 ? c.ink2 : c.ink }]} maxFontSizeMultiplier={2}>{lv.label}</Text>
        <Icon name={open ? 'expand_less' : 'expand_more'} size={24} color={c.ink2} />
      </Pressable>
      {open ? (
        <View style={{ gap: space.row, paddingBottom: 12 }}>
          {item.kcal_100 != null ? (
            <Text style={type.small}>
              Por 100 g, {origin(item)}: {num(item.kcal_100)} kcal · {num(item.protein_100 ?? 0)} g proteína · {num(item.carbs_100 ?? 0)} g carboidratos · {num(item.fat_100 ?? 0)} g gordura
            </Text>
          ) : null}
          {url ? (
            <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
              <Text style={[type.small, { textDecorationLine: 'underline' }]}>Fonte: {url.split('/')[2].replace(/^(www|world)\./, '')}</Text>
            </Pressable>
          ) : null}
          <KeyGroup
            label={`Quanto resta de ${item.name}`}
            options={LEVELS.map((l) => ({ key: String(l.pct), label: l.label }))}
            value={String(lv.pct)}
            onChange={(k) => setPantryLeft(item, Number(k)).then(onChanged)}
          />
          <View style={{ alignItems: 'flex-end' }}>
            <ConfirmKey title="Apagar" confirmTitle="Toque de novo para apagar" icon="delete" onConfirm={() => softDelete('pantry_items', item.id).then(onChanged)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function Pantry() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<{ left: PantryItem[]; out: PantryItem[] } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [pending, setPending] = useState(0); // labels being looked up

  const load = useCallback(() => pantry().then(setItems), []);
  const labels = useCallback(async () => {
    const progress = async () => { setPending(await labelsPending()); load(); };
    try {
      const n = await labelsPending();
      if (!n) return;
      setPending(n);
      await withCoachBusy(findLabels(progress));
    } catch {
      // Offline or signed out: the estimates stay, and the next visit tries again.
    } finally {
      setPending(0);
      load();
    }
  }, [load]);
  useFocusEffect(useCallback(() => { load(); labels(); }, [load, labels]));

  const scan = (source: 'camera' | 'library') => async () => {
    setMsg(null);
    try {
      const photo = await pickPhoto(source, RECEIPT_PX);
      if (!photo) return;
      setBusy(true);
      const n = await withCoachBusy(readReceipt(photo));
      setMsg(n ? `${n} ${n > 1 ? 'itens adicionados' : 'item adicionado'}. Confira a lista.` : 'Essa nota já estava na despensa.');
    } catch (e: any) {
      setMsg(e?.message ?? String(e));
    } finally {
      setBusy(false);
      load();
      labels();
    }
  };

  const list = (title: string, rows: PantryItem[]) => (
    <Module>
      <ModuleHeader title={title} right={<Text style={[type.label, { color: c.ink }]}>{rows.length}</Text>} />
      {rows.map((it, i) => (
        <View key={it.id}>
          {i ? <Seam /> : null}
          <ItemRow item={it} open={openId === it.id} onToggle={() => setOpenId(openId === it.id ? null : it.id)} onChanged={load} />
        </View>
      ))}
    </Module>
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + 24, gap: space.gap }}>
        <ScreenHeader back kicker="03 Comida · Despensa" title="Despensa" />
        <Module style={{ gap: space.row }}>
          <Text style={type.small}>
            Fotografe a nota do mercado. O coach usa os produtos para estimar as refeições e sugerir o que comer. As quantidades são aproximadas.
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.pairGap }}>
            <Key variant="signal" icon="receipt_long" title="Fotografar nota" disabled={busy} onPress={scan('camera')} />
            <Key icon="photo_library" label="Escolher nota da galeria" disabled={busy} onPress={scan('library')} />
          </View>
          {busy || msg ? <Text style={type.small} accessibilityLiveRegion="polite">{busy ? 'O coach está lendo a nota…' : msg}</Text> : null}
          {!busy && pending ? <Text style={type.small} accessibilityLiveRegion="polite">Procurando os rótulos: {pending > 1 ? `faltam ${pending} itens` : 'falta 1 item'}…</Text> : null}
        </Module>
        {items?.left.length ? list('Em casa', items.left) : null}
        {items?.out.length ? list('Acabou', items.out) : null}
      </ScrollView>
    </View>
  );
}
