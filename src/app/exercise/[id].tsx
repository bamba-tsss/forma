import { Image } from 'expo-image';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { all, kvGet, kvSet, one } from '../../db';
import { addItemToRoutine, history, libraryFor, myExerciseForLibrary, routines } from '../../data';
import { equipmentLabel, getLibrary, imageUrl, muscleLabel, stepsFor, type LibraryExercise } from '../../library';
import type { Exercise, ExerciseHistory, Routine } from '../../logic/types';
import { fmtDuration, toDisplay } from '../../logic/units';
import { Icon } from '../../ui/Icon';
import { Key, LedLabel, Module, ModuleHeader, ScreenHeader, Seam } from '../../ui/kit';
import { useReduceMotion } from '../../ui/motion';
import { c, depth, motion, r, space, type } from '../../ui/theme';

const n2 = (v: number | null | undefined) => String(Math.round((v ?? 0) * 100) / 100).replace('.', ',');
const wnum = (kg: number | null, unit: 'kg' | 'lb') => n2(toDisplay(kg, unit));
const DAY = (iso: string) => {
  const d = new Date(iso);
  const m = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][d.getMonth()];
  return `${String(d.getDate()).padStart(2, '0')} ${m}`;
};

/** Hero photo in a well: opens on the start frame, no endless loop; tap plays two cycles then rests. */
function PhotoWell({ images, frame, onFrame }: { images: string[]; frame: number; onFrame: (i: number) => void }) {
  const still = useReduceMotion();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const play = () => {
    if (still || images.length < 2 || timer.current) return;
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      onFrame(n % 2);
      if (n >= 4 && timer.current) { clearInterval(timer.current); timer.current = null; onFrame(0); }
    }, 550);
    onFrame(1);
    n = 1;
  };
  const shape = { width: '100%' as const, aspectRatio: 3 / 2, borderRadius: r.key };
  if (!images.length) return <View style={[shape, { backgroundColor: c.well, boxShadow: depth.well }]} />;
  return (
    <Pressable accessible={false} onPress={play} disabled={images.length < 2} style={[shape, { overflow: 'hidden', backgroundColor: c.well }]}>
      <Image source={imageUrl(images[Math.min(frame, images.length - 1)])} style={[StyleSheet.absoluteFill, { mixBlendMode: 'multiply' }]} contentFit="contain" cachePolicy="disk" transition={motion.fast} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r.key, boxShadow: depth.well }]} />
    </Pressable>
  );
}

export default function ExerciseCard() {
  const { id, pickFor, toRoutine } = useLocalSearchParams<{ id: string; pickFor?: string; toRoutine?: string }>();
  const [ex, setEx] = useState<Exercise | null>(null);
  const [lib, setLib] = useState<LibraryExercise | undefined>();
  const [hist, setHist] = useState<ExerciseHistory[]>([]);
  const [rs, setRs] = useState<Routine[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const insets = useSafeAreaInsets();

  useFocusEffect(useCallback(() => {
    (async () => {
      setRs(await routines());
      if (id.startsWith('lib:')) {
        const l = getLibrary().find((x) => x.id === id.slice(4));
        setLib(l);
        const m = l ? (await all<Exercise>('exercises', 'deleted = 0 AND library_id = ?', [l.id]))[0] ?? null : null;
        setEx(m);
        setHist(m ? await history(m.id, 10) : []);
      } else {
        const e = await one<Exercise>('exercises', id);
        setEx(e);
        setLib(libraryFor(e));
        setHist(e ? await history(e.id, 10) : []);
      }
      setLoaded(true);
    })();
  }, [id]));

  const ensureMine = async () => ex ?? (lib ? myExerciseForLibrary(lib) : null);

  const addToWorkout = async () => {
    const e = await ensureMine();
    if (!e || !pickFor) return;
    const key = `extra_${pickFor}`;
    const list: string[] = JSON.parse((await kvGet(key)) ?? '[]');
    if (!list.includes(e.id)) list.push(e.id);
    await kvSet(key, JSON.stringify(list));
    router.dismissTo(`/workout/${pickFor}`);
  };

  const addToRoutine = async (rt: Routine) => {
    const e = await ensureMine();
    if (!e) return;
    await addItemToRoutine(rt.id, e.id);
    setEx(e);
    setMsg(`Adicionado a ${rt.title}. Ajuste séries e peso na rotina.`);
  };

  const addToThisRoutine = async () => {
    const e = await ensureMine();
    if (!e || !toRoutine) return;
    await addItemToRoutine(toRoutine, e.id);
    router.dismissTo(`/routine/${toRoutine}`);
  };

  const name = ex?.name ?? lib?.name ?? '';
  const muscles = lib ? [...lib.primary.map(muscleLabel), ...lib.secondary.map((m) => `(${muscleLabel(m)})`)] : [];
  const meta = [lib ? equipmentLabel(lib.equipment) : null, ...muscles].filter(Boolean).join(' · ');
  const best = hist.flatMap((h) => h.sets).reduce((a, s) => Math.max(a, s.weight_kg ?? 0), 0);
  const steps = lib?.steps?.length ? stepsFor(lib) : [];
  const cues = ex?.cues ?? [];
  const picking = !!(pickFor || toRoutine);
  const images = lib?.images ?? [];
  const missing = loaded && !ex && !lib;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.gap, paddingBottom: insets.bottom + 40 }}>
        <ScreenHeader back kicker="02 TREINO · EXERCÍCIO" title={missing ? 'Exercício' : name || ' '} titleLines={2} />

        {missing ? (
          <View style={{ gap: space.gap, alignItems: 'flex-start' }}>
            <Text style={type.body}>Exercício não encontrado.</Text>
            <Key title="Voltar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          </View>
        ) : (
          <>
            <View style={{ gap: 8 }}>
              <PhotoWell images={images} frame={frame} onFrame={setFrame} />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <Text style={[type.label, { color: c.ink3, flex: 1 }]} numberOfLines={1} accessible={false}>{`FIG. · ${name.toUpperCase()}`}</Text>
                {images.length > 1 ? (
                  <Key
                    variant="code"
                    title="INÍCIO / FIM"
                    label={frame === 0 ? 'Mostrar posição final' : 'Mostrar posição inicial'}
                    onPress={() => setFrame(frame === 0 ? 1 : 0)}
                  />
                ) : null}
              </View>
            </View>

            <View style={{ gap: 4 }}>
              {meta ? <Text style={type.label} accessibilityLabel={meta}>{meta.toUpperCase()}</Text> : null}
              {lib && ex && lib.name !== ex.name ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="subdirectory_arrow_right" size={16} color={c.ink3} />
                  <Text style={[type.small, { flex: 1 }]}>{`biblioteca: ${lib.name}`}</Text>
                </View>
              ) : null}
            </View>

            {pickFor ? <Key variant="signal" size="lg" wide icon="add" title="Adicionar a este treino" onPress={addToWorkout} /> : null}
            {toRoutine ? <Key variant="signal" size="lg" wide icon="add" title="Adicionar a esta rotina" onPress={addToThisRoutine} /> : null}

            {cues.length || steps.length ? (
              <Module>
                {cues.length ? (
                  <View style={{ gap: 6 }}>
                    <ModuleHeader title="DICAS DO COACH" />
                    {cues.map((q) => (
                      <View key={q} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.ink3, marginTop: 10 }} />
                        <Text style={[type.body, { flex: 1 }]}>{q}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {cues.length && steps.length ? <Seam style={{ marginVertical: 12 }} /> : null}
                {steps.length ? (
                  <View style={{ gap: 8 }}>
                    <ModuleHeader title="COMO FAZER" />
                    {steps.map((s, i) => (
                      <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                        <Text style={[type.label, { color: c.ink, width: 20, marginTop: 4 }]}>{i + 1}</Text>
                        <Text style={[type.body, { flex: 1, color: c.ink2 }]}>{s}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Module>
            ) : null}

            {hist.length && ex ? (
              <Module>
                <ModuleHeader title="SEU HISTÓRICO" right={best ? <Text style={[type.label, { color: c.ink }]}>{`RECORDE ${wnum(best, ex.unit)} ${ex.unit.toUpperCase()}`}</Text> : undefined} />
                {hist.map((h, i) => {
                  const sets = h.sets.map((s) => (s.duration_s && !s.reps ? fmtDuration(s.duration_s).toUpperCase() : `${wnum(s.weight_kg, ex.unit)}×${s.reps}`)).join('  ·  ');
                  return (
                    <View key={h.workout_id}>
                      {i ? <Seam /> : null}
                      <View accessible style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4, columnGap: 12, minHeight: 48, paddingVertical: 8 }}>
                        <Text style={[type.label, { width: 52 }]}>{DAY(h.date)}</Text>
                        <Text style={[type.label, { color: c.ink, flex: 1, minWidth: 120 }]}>{sets}</Text>
                        {h.knee != null ? <Text style={type.label}>{`JOELHO ${h.knee}`}</Text> : null}
                      </View>
                    </View>
                  );
                })}
              </Module>
            ) : null}

            {!picking ? (
              <Module>
                <ModuleHeader title="ADICIONAR A UMA ROTINA" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.keyGap, paddingVertical: 8 }}>
                  {rs.map((rt) => (
                    <Key key={rt.id} title={rt.title.replace(/^\d+ - /, '')} label={`Adicionar a ${rt.title}`} onPress={() => addToRoutine(rt)} />
                  ))}
                </View>
                {msg ? <LedLabel color={c.setGreenMark} live>{msg.toUpperCase()}</LedLabel> : null}
              </Module>
            ) : null}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
