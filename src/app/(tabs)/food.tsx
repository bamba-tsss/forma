import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { addMeal, editMeal, estimateMeal, foodPlan, mealPhoto, mealsOn, pickPhoto, recentMeals } from '../../coach';
import { softDelete, todayIso } from '../../db';
import { DEFAULT_TARGETS, favourites, totals, verdict, weekLine, type DayPlan, type Targets, type Week } from '../../logic/food';
import { DayTypeRow } from '../../ui/DayTypeRow';
import type { Meal } from '../../logic/types';
import { Bar, Button, Card, Chip, ConfirmButton, IconButton, inputStyle, Label, Row, ScreenHeader, Stepper } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { plain } from '../../ui/Markdown';
import { c, m3, r, sp, t } from '../../ui/theme';
import { longDate } from '../../ui/dates';

const shift = (d: string, n: number) => {
  const x = new Date(d + 'T12:00:00');
  x.setDate(x.getDate() + n);
  const p = (k: number) => String(k).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};

function MealRow({ meal, onChanged }: { meal: Meal; onChanged: () => void }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useFocusEffect(useCallback(() => { mealPhoto(meal.id).then(setPhoto); }, [meal.id]));

  const estimate = async () => {
    setBusy(true);
    setErr(null);
    try {
      await estimateMeal(meal.id);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  return (
    <Card style={{ padding: sp(4), gap: sp(2) }}>
      <Pressable onPress={() => setOpen(!open)}>
        <Row style={{ alignItems: 'flex-start' }}>
          {photo ? <Image source={{ uri: 'data:image/jpeg;base64,' + photo }} style={{ width: 56, height: 56, borderRadius: r.lg }} contentFit="cover" /> : null}
          <View style={{ flex: 1, gap: 2 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={t.small}>{meal.eaten_at.slice(11, 16)}</Text>
              {meal.kcal != null ? (
                <Text style={[t.body, t.num, { fontSize: 16 }]}>{Math.round(meal.kcal)} kcal · {Math.round(meal.protein_g ?? 0)} g P</Text>
              ) : busy ? <ActivityIndicator color={c.accent} size="small" /> : <Text style={[t.small, { color: c.warn }]}>sem estimativa</Text>}
            </Row>
            <Text style={t.body}>{meal.text || 'Foto'}</Text>
            {meal.coach_note ? <Row style={{ alignItems: 'flex-start', gap: 4 }}><Icon name="sports" size={16} color={m3.primary} /><Text style={[t.small, { fontSize: 12, flex: 1 }]}>{plain(meal.coach_note)}</Text></Row> : null}
            {err ? <Text style={[t.small, { color: c.bad }]}>{err}</Text> : null}
          </View>
        </Row>
      </Pressable>
      {meal.kcal == null && !busy ? <Button title="Pedir estimativa ao coach" icon="auto_awesome" kind="ghost" small onPress={estimate} /> : null}
      {open ? (
        <View style={{ gap: sp(2), marginTop: sp(1) }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={t.small}>kcal</Text>
            <Stepper value={meal.kcal} step={50} width={70} onChange={(v) => editMeal(meal, { kcal: v }).then(onChanged)} />
          </Row>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={t.small}>proteína g</Text>
            <Stepper value={meal.protein_g} step={5} width={70} onChange={(v) => editMeal(meal, { protein_g: v }).then(onChanged)} />
          </Row>
          {meal.carbs_g != null ? <Text style={t.small}>carboidratos {Math.round(meal.carbs_g)} g · gordura {Math.round(meal.fat_g ?? 0)} g</Text> : null}
          <Row style={{ justifyContent: 'space-between' }}>
            {meal.kcal != null ? <Button title={busy ? 'Estimando…' : 'Estimar de novo'} kind="ghost" small onPress={estimate} disabled={busy} /> : <View />}
            <ConfirmButton title="Apagar" confirmTitle="Toque de novo" icon="delete" small onConfirm={() => softDelete('meals', meal.id).then(onChanged)} />
          </Row>
        </View>
      ) : null}
    </Card>
  );
}

export default function Food() {
  const [date, setDate] = useState(todayIso());
  const [meals, setMeals] = useState<Meal[]>([]);
  const [favs, setFavs] = useState<Meal[]>([]);
  const [food, setFood] = useState<{ plan: DayPlan; week: Week; workoutToday: boolean } | null>(null);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [ms, recent, fp] = await Promise.all([mealsOn(date), recentMeals(), foodPlan(date)]);
    setMeals(ms);
    setFavs(favourites(recent));
    setFood(fp);
  }, [date]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const takePhoto = (src: 'camera' | 'library') => async () => {
    try {
      const p = await pickPhoto(src);
      if (p) setPhoto(p);
    } catch (e: any) {
      setMsg(e?.message ?? String(e));
    }
  };

  const add = async () => {
    if (!text.trim() && !photo) return;
    setBusy(true);
    setMsg(null);
    try {
      const m = await addMeal({ date, text, photo });
      setText('');
      setPhoto(null);
      await load();
      try {
        await estimateMeal(m.id);
      } catch (e: any) {
        setMsg(`Salvo. ${e?.message ?? e}`);
      }
    } finally {
      setBusy(false);
      load();
    }
  };

  const again = async (f: Meal) => {
    await addMeal({ date, text: f.text, copyFrom: f });
    load();
  };

  const tot = totals(meals);
  const isToday = date === todayIso();
  // The day's target: rest or training day, after the last days (a big day is paid back over the next 2–3: logic/food.ts).
  const targets: Targets = food?.plan.target ?? DEFAULT_TARGETS;
  const why = food?.plan.why ? (isToday ? food.plan.why : food.plan.why.replace(/de hoje/g, 'do dia')) : null;
  const v = verdict(tot, targets, isToday ? new Date().getHours() : null);
  const toneColor = { good: c.good, warn: c.warn, bad: c.bad, none: c.muted }[v.tone];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: sp(5), paddingBottom: sp(10), gap: sp(4) }} keyboardShouldPersistTaps="handled">
      <ScreenHeader
        title="Comida"
        sub={isToday ? 'Hoje' : longDate(date)}
        right={
          <Row>
            <IconButton name="chevron_left" label="Dia anterior" onPress={() => setDate(shift(date, -1))} />
            <IconButton name="chevron_right" label="Próximo dia" disabled={isToday} onPress={() => setDate(shift(date, 1))} />
          </Row>
        }
      />

      <Card kind="high">
        {food ? <DayTypeRow plan={food.plan} date={date} workout={food.workoutToday} today={isToday} onChange={load} /> : null}
        <Bar label="Proteína" value={tot.protein} target={targets.protein} unit="g" big />
        <Bar label="Calorias" value={tot.kcal} target={targets.kcal} unit="kcal" />
        <Text style={[t.label, { color: toneColor }]}>{v.text}{tot.unknown && tot.unknown < tot.meals ? ` (${tot.unknown} ${tot.unknown > 1 ? 'refeições' : 'refeição'} sem estimativa)` : ''}</Text>
        {why ? (
          <Row style={{ alignItems: 'flex-start', gap: sp(2) }}>
            <Icon name="balance" size={18} color={m3.primary} />
            <Text style={[t.small, { flex: 1 }]}>{why}</Text>
          </Row>
        ) : null}
        {food ? (
          <Row style={{ alignItems: 'flex-start', gap: sp(2) }}>
            <Icon name="date_range" size={18} color={m3.onSurfaceVariant} />
            <Text style={[t.small, { flex: 1 }]}>{weekLine(food.week)}</Text>
          </Row>
        ) : null}
      </Card>

      <Card>
        <Label icon="add_circle">Adicione o que você comeu</Label>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder='ex.: "2 ovos, abacate, 2 fatias de pão de fermentação natural"'
          placeholderTextColor={c.faint}
          multiline
          style={[inputStyle, { minHeight: 64 }]}
        />
        {photo ? (
          <Row>
            <Image source={{ uri: 'data:image/jpeg;base64,' + photo }} style={{ width: 72, height: 72, borderRadius: r.lg }} contentFit="cover" />
            <Pressable onPress={() => setPhoto(null)}><Text style={t.small}>remover foto</Text></Pressable>
          </Row>
        ) : null}
        <Row>
          <View style={{ flex: 1 }}><Button title="Foto" icon="photo_camera" kind="ghost" small onPress={takePhoto('camera')} /></View>
          <View style={{ flex: 1 }}><Button title="Galeria" icon="photo_library" kind="ghost" small onPress={takePhoto('library')} /></View>
        </Row>
        <Button title={busy ? 'O coach está estimando…' : 'Adicionar refeição'} icon={busy ? undefined : 'check'} onPress={add} disabled={busy || (!text.trim() && !photo)} />
        {msg ? <Text style={[t.small, { color: c.warn }]}>{msg}</Text> : null}
        {favs.length ? (
          <View style={{ gap: sp(2), marginTop: sp(1) }}>
            <Label icon="replay">De novo · mesmos números, sem precisar do coach</Label>
            <Row style={{ flexWrap: 'wrap' }}>
              {favs.map((f) => <Chip key={f.id} label={`${f.text} · ${Math.round(f.protein_g ?? 0)} g P`} onPress={() => again(f)} />)}
            </Row>
          </View>
        ) : null}
      </Card>

      {meals.map((m) => <MealRow key={m.id + m.updated_at} meal={m} onChanged={load} />)}
    </ScrollView>
  );
}
