import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, type TextInput, View } from 'react-native';
import { addMeal, editMeal, estimateMeal, foodPlan, mealPhoto, mealsOn, pantry, pickPhoto, recentMeals } from '../../coach';
import { softDelete, todayIso } from '../../db';
import { DEFAULT_TARGETS, favourites, thousands, totals, verdict, weekLine, type DayPlan, type Targets, type Week } from '../../logic/food';
import { mealHints, mealText } from '../../logic/mealInput';
import type { Meal, PantryItem } from '../../logic/types';
import { withCoachBusy } from '../../ui/coachState';
import { DayTypeRow } from '../../ui/DayTypeRow';
import { longDate } from '../../ui/dates';
import { Icon } from '../../ui/Icon';
import { plain } from '../../ui/Markdown';
import { ConfirmKey, Field, Key, Knob, Led, Meter, Module, ModuleHeader, NumberField, ScreenHeader, Seam, StatusModule, StatusRow } from '../../ui/kit';
import { c, depth, r, space, type } from '../../ui/theme';
import { useTabBarSpace } from '../../ui/tabBar';

const shift = (d: string, n: number) => {
  const x = new Date(d + 'T12:00:00');
  x.setDate(x.getDate() + n);
  const p = (k: number) => String(k).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};

const errText = (e: any) => {
  const m = String(e?.message ?? e);
  return /network|fetch|conex|offline|failed to/i.test(m) ? 'Sem conexão. A refeição fica salva; peça a estimativa depois.' : m;
};

function Thumb({ photo, size }: { photo: string; size: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: r.well, backgroundColor: c.well, boxShadow: depth.well, overflow: 'hidden' }}>
      <Image source={{ uri: 'data:image/jpeg;base64,' + photo }} style={{ width: size, height: size }} contentFit="cover" />
    </View>
  );
}

function MealRow({ meal, open, onToggle, onChanged }: { meal: Meal; open: boolean; onToggle: () => void; onChanged: () => void }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useFocusEffect(useCallback(() => { mealPhoto(meal.id).then(setPhoto); }, [meal.id]));

  const estimate = async () => {
    setBusy(true);
    setErr(null);
    try {
      await withCoachBusy(estimateMeal(meal.id));
    } catch (e: any) {
      setErr(errText(e));
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  const time = meal.eaten_at.slice(11, 16);
  const label = meal.text || 'Foto';
  const readout = meal.kcal != null ? `${Math.round(meal.kcal)} kcal · ${Math.round(meal.protein_g ?? 0)} g` : null;
  const spoken = `${time}, ${label}, ${meal.kcal != null ? `${Math.round(meal.kcal)} quilocalorias, ${Math.round(meal.protein_g ?? 0)} gramas de proteína` : 'sem estimativa'}, ${open ? 'expandido' : 'recolhido'}`;

  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [{ minHeight: 56, paddingVertical: 10, flexDirection: 'row', alignItems: 'flex-start', gap: space.row }, pressed && { opacity: 0.7 }]}
      >
        {photo ? <Thumb photo={photo} size={48} /> : null}
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={type.label} maxFontSizeMultiplier={2}>{time}</Text>
            <View style={{ flex: 1 }} />
            {readout ? (
              <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{readout}</Text>
            ) : busy ? (
              <Text style={type.label} maxFontSizeMultiplier={2}>Estimando…</Text>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Led state="off" />
                <Text style={type.label} maxFontSizeMultiplier={2}>Sem estimativa</Text>
              </View>
            )}
          </View>
          <Text style={type.body} numberOfLines={open ? undefined : 2}>{label}</Text>
          {meal.coach_note ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
              <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
              <Text style={[type.small, { flex: 1 }]} numberOfLines={open ? undefined : 1}>{plain(meal.coach_note)}</Text>
            </View>
          ) : null}
          {err ? <Text style={type.small}>{err}</Text> : null}
        </View>
        <Icon name={open ? 'expand_less' : 'expand_more'} size={24} color={c.ink2} />
      </Pressable>

      {meal.kcal == null && !busy ? (
        <View style={{ paddingBottom: 12, alignItems: 'flex-start' }}>
          <Key title="Pedir estimativa ao coach" icon="edit_note" onPress={estimate} />
        </View>
      ) : null}

      {open ? (
        <View style={{ gap: space.row, paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Text style={type.small}>kcal</Text>
            <NumberField value={meal.kcal} step={50} width={80} label="kcal" onChange={(v) => editMeal(meal, { kcal: v }).then(onChanged)} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Text style={type.small}>proteína g</Text>
            <NumberField value={meal.protein_g} step={5} width={80} label="proteína em gramas" onChange={(v) => editMeal(meal, { protein_g: v }).then(onChanged)} />
          </View>
          {meal.carbs_g != null ? <Text style={type.small}>carboidratos {Math.round(meal.carbs_g)} g · gordura {Math.round(meal.fat_g ?? 0)} g</Text> : null}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.pairGap, flexWrap: 'wrap' }}>
            {meal.kcal != null ? <Key title={busy ? 'Estimando…' : 'Estimar de novo'} onPress={estimate} disabled={busy} /> : <View />}
            <ConfirmKey title="Apagar" confirmTitle="Toque de novo para apagar" icon="delete" onConfirm={() => softDelete('meals', meal.id).then(onChanged)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function Food() {
  const tabSpace = useTabBarSpace();
  const [date, setDate] = useState(todayIso());
  const [meals, setMeals] = useState<Meal[]>([]);
  const [favs, setFavs] = useState<Meal[]>([]);
  const [food, setFood] = useState<{ plan: DayPlan; week: Week; workoutToday: boolean } | null>(null);
  const [home, setHome] = useState<PantryItem[]>([]);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [ms, recent, fp, pn] = await Promise.all([mealsOn(date), recentMeals(), foodPlan(date), pantry()]);
    setMeals(ms);
    setFavs(favourites(recent));
    setFood(fp);
    setHome(pn.left);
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

  // The product's name goes in and the cursor waits after it for the next food.
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const pick = (t: string) => {
    setText(t);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelection?.(t.length, t.length); // missing on web, where the cursor is already at the end
    });
  };

  const add = async () => {
    if (!mealText(text) && !photo) return;
    setBusy(true);
    setMsg(null);
    try {
      const m = await addMeal({ date, text: mealText(text), photo });
      setText('');
      setPhoto(null);
      await load();
      try {
        await withCoachBusy(estimateMeal(m.id));
      } catch (e: any) {
        setMsg(`Salvo. ${errText(e)}`);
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
  const overKcal = Math.round(tot.kcal - targets.kcal);
  const canAdd = !busy && (!!mealText(text) || !!photo);
  const stock = home.length;
  const hints = busy ? [] : mealHints(text, home);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: tabSpace, gap: space.gap }}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader kicker="03 Comida" title="Comida" />

        <Module style={{ gap: space.row }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.pairGap }}>
            <Key icon="chevron_left" label="Dia anterior" onPress={() => setDate(shift(date, -1))} />
            <Text style={[type.body, { flex: 1, textAlign: 'center' }]} maxFontSizeMultiplier={2}>{isToday ? 'Hoje' : longDate(date)}</Text>
            <Key icon="chevron_right" label="Próximo dia" disabled={isToday} onPress={() => setDate(shift(date, 1))} />
          </View>
          <Seam />
          {food ? <DayTypeRow plan={food.plan} date={date} workout={food.workoutToday} today={isToday} onChange={load} /> : null}
          <Seam />

          <Text style={type.label} maxFontSizeMultiplier={2}>Proteína</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={[type.stat, { color: c.ink }]} maxFontSizeMultiplier={1.3}>{Math.round(tot.protein)}</Text>
            <Text style={[type.label, { color: c.ink, fontSize: 18 }]} maxFontSizeMultiplier={1.3}>/ {Math.round(targets.protein)} g</Text>
          </View>
          <Meter value={tot.protein} target={targets.protein} unit="g" label="Proteína" fill="food" hideReadout />
          <Meter value={tot.kcal} target={targets.kcal} unit="kcal" label="Calorias" fill="ink" />
          {overKcal > 0 && tot.kcal > targets.kcal * 1.08 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Led state="notice" />
              <Text style={[type.small, { color: c.ink }]}>Passou {thousands(overKcal)} kcal</Text>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 }}>
            {v.tone === 'warn' ? <Led state="notice" /> : v.tone === 'none' ? <Led state="off" /> : <Led state="on" color={c.ink} />}
            <Text style={[type.small, { color: c.ink, flex: 1 }]} accessibilityLiveRegion="polite">
              {v.text}{tot.unknown && tot.unknown < tot.meals ? ` (${tot.unknown} ${tot.unknown > 1 ? 'refeições' : 'refeição'} sem estimativa)` : ''}
            </Text>
          </View>
          {why ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
              <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
              <Text style={[type.small, { flex: 1 }]}>{why}</Text>
            </View>
          ) : null}
          {food ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
              <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
              <Text style={[type.small, { flex: 1 }]}>{weekLine(food.week)}</Text>
            </View>
          ) : null}
        </Module>

        <Module style={{ gap: space.row }}>
          <Field
            ref={field}
            label="Refeição"
            value={text}
            onChangeText={setText}
            placeholder='ex.: "2 ovos, abacate, 2 fatias de pão de fermentação natural"'
            multiline
            inputStyle={{ minHeight: 64 }}
          />
          {hints.length ? (
            <View style={{ gap: space.keyGap }}>
              <Text style={type.label} maxFontSizeMultiplier={2}>Da despensa</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.keyGap }}>
                {hints.map((h) => (
                  <Key key={h.item.id} title={h.item.name} label={`Usar ${h.item.name}, da despensa`} onPress={() => pick(h.text)}
                    style={{ maxWidth: '100%', paddingVertical: 8 }} />
                ))}
              </View>
            </View>
          ) : null}
          {photo ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.row }}>
              <Thumb photo={photo} size={72} />
              <Key title="Remover foto" variant="quiet" onPress={() => setPhoto(null)} />
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.pairGap }}>
            <Key icon="photo_camera" label="Tirar foto" onPress={takePhoto('camera')} />
            <Key icon="photo_library" label="Escolher da galeria" onPress={takePhoto('library')} />
            <View style={{ flex: 1 }} />
            <Knob color="food" size="sm" icon="add" label="Adicionar refeição" disabled={!canAdd} onPress={add} />
          </View>
          {busy ? (
            <Text style={type.small} accessibilityLiveRegion="polite">O coach está estimando…</Text>
          ) : null}
          {msg ? <Text style={type.small}>{msg}</Text> : null}

          {favs.length ? (
            <>
              <Seam />
              <Text style={type.label} maxFontSizeMultiplier={2}>De novo · mesmos números, sem o coach</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: space.keyGap, paddingVertical: 4, paddingRight: 4 }}>
                {favs.map((f) => (
                  <Key
                    key={f.id}
                    title={`${f.text} · ${Math.round(f.protein_g ?? 0)} g`}
                    label={`Repetir ${f.text}, ${Math.round(f.protein_g ?? 0)} gramas de proteína`}
                    onPress={() => again(f)}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}
        </Module>

        <StatusModule>
          <StatusRow
            lead={<Icon name="kitchen" size={24} color={c.ink2} />}
            line={stock ? 'Despensa' : 'Despensa: fotografe a nota do mercado'}
            lines={2}
            readout={stock ? `${stock} ${stock > 1 ? 'itens' : 'item'}` : undefined}
            a11y={stock ? `Despensa, ${stock} ${stock > 1 ? 'itens' : 'item'}` : 'Despensa vazia, fotografe a nota do mercado'}
            onPress={() => router.push('/pantry')}
          />
        </StatusModule>

        {meals.length ? (
          <Module>
            <ModuleHeader title="Refeições" right={<Text style={[type.label, { color: c.ink }]}>{meals.length}</Text>} />
            {meals.map((m, i) => (
              <View key={m.id + m.updated_at}>
                {i ? <Seam /> : null}
                <MealRow meal={m} open={openId === m.id} onToggle={() => setOpenId(openId === m.id ? null : m.id)} onChanged={load} />
              </View>
            ))}
          </Module>
        ) : (
          <Module>
            <Text style={type.small}>
              Nada registrado {isToday ? 'hoje' : 'neste dia'}. Meta: {thousands(targets.kcal)} kcal{food ? ` · ${food.plan.train ? 'dia de treino' : 'descanso'}` : ''}.
            </Text>
          </Module>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
