import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { all, kvGet, kvSet, TABLE_NAMES, todayIso } from '../../db';
import { counts } from '../../data';
import { currentEmail, signIn, signOut, syncConfigured, syncNow } from '../../sync';
import { getGoals, setGoals } from '../../coach';
import { askPermission, getNotifyPrefs, notificationsAvailable, permissionGranted, setNotifyPrefs, type NotifyPrefs } from '../../notify';
import { DEFAULT_GOALS, KCAL_FLOOR, thousands, type Goals } from '../../logic/food';
import { ConfirmKey, Field, Key, Led, LedLabel, Module, ModuleHeader, NumberField, ScreenHeader, Seam, Switch } from '../../ui/kit';
import { c, space, type } from '../../ui/theme';
import { dateTime } from '../../ui/dates';

const REMINDERS: { key: keyof NotifyPrefs; title: string; sub: string }[] = [
  { key: 'morning', title: 'Check da lombar de manhã', sub: '8:30, só se ainda não tiver feito' },
  { key: 'train', title: 'Dia de treino de manhã', sub: '9:00: vai treinar hoje? Marque "Treino hoje" para a meta de treino' },
  { key: 'evening', title: 'Proteína à noite', sub: '20:30, com o que ainda falta hoje' },
  { key: 'weekly', title: 'Balanço de domingo', sub: '18:00, o coach olha a semana' },
  { key: 'block', title: 'Fim do bloco', sub: 'Quando começa o último ciclo e quando começa um bloco novo' },
];

/** Isometric prep seconds: kv, phone only. The workout screen reads the same key. */
export const ISO_PREP_KEY = 'iso_prep_s';
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A goal row: label left, number field right. The field never shrinks; the label wraps. */
function GoalRow({ title, label, value, step, unit, onChange, min = 0, max }: {
  title: string; label: string; value: number; step: number; unit: string; onChange: (v: number) => void; min?: number; max?: number;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={type.body} maxFontSizeMultiplier={2}>{title}</Text>
      <NumberField label={label} value={value} step={step} unit={unit} min={min} width={84}
        onChange={(v) => onChange(clamp(v ?? value, min, max ?? Infinity))} />
    </View>
  );
}

export default function Settings() {
  const [info, setInfo] = useState<Record<string, number>>({});
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [goals, setG] = useState<Goals>(DEFAULT_GOALS);
  const [prefs, setPrefs] = useState<NotifyPrefs | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [prep, setPrep] = useState(5);
  const saveGoals = (v: Goals) => { setG(v); setGoals(v); };
  const savePrep = (v: number) => { setPrep(v); kvSet(ISO_PREP_KEY, String(v)); };

  const load = useCallback(() => {
    counts().then(setInfo);
    currentEmail().then(setSignedIn);
    getGoals().then(setG);
    getNotifyPrefs().then(setPrefs);
    permissionGranted().then(setAllowed);
    kvGet(ISO_PREP_KEY).then((v) => { const n = Number(v); if (v != null && n >= 5 && n <= 15) setPrep(n); });
  }, []);
  useFocusEffect(load);

  const run = (f: () => Promise<any>) => async () => {
    setBusy(true);
    setMsg('Trabalhando… a primeira sincronização envia tudo e pode levar um minuto.');
    try {
      const out = await f();
      setMsg(typeof out === 'string' ? out : null);
      load();
    } catch (e: any) {
      setMsg(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (k: keyof NotifyPrefs, v: boolean) => {
    if (!prefs) return;
    if (v && !allowed) setAllowed(await askPermission());
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    await setNotifyPrefs(next);
  };

  const backup = async () => {
    const data: Record<string, any[]> = {};
    for (const tb of TABLE_NAMES) data[tb] = await all(tb, '1 = 1');
    const json = JSON.stringify({ exported_at: new Date().toISOString(), ...data });
    const name = `trainer-backup-${todayIso()}.json`;
    if (Platform.OS === 'web') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = name;
      a.click();
      return 'BACKUP BAIXADO';
    }
    const path = FileSystem.cacheDirectory + name;
    await FileSystem.writeAsStringAsync(path, json);
    await Sharing.shareAsync(path, { mimeType: 'application/json' });
    return 'BACKUP PRONTO';
  };

  const isBackup = msg?.startsWith('BACKUP');

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: space.margin, gap: space.gap }} keyboardShouldPersistTaps="handled">
        <ScreenHeader kicker="PERFIL" title="Perfil" back />

        <Module style={{ gap: 16 }}>
          <ModuleHeader title="Conta e sincronização" />
          {!syncConfigured ? (
            <Text style={type.body}>O banco online ainda não está conectado. Tudo fica salvo neste celular.</Text>
          ) : signedIn ? (
            <>
              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Led state="on" />
                  <Text style={[type.body, { flex: 1 }]} maxFontSizeMultiplier={2}>{signedIn}</Text>
                </View>
                <Text style={type.small} accessibilityLiveRegion="polite">
                  {info.unsynced ? `${info.unsynced} alterações esperando envio` : 'tudo enviado'}
                  {info.lastSync ? ` · última sincronização ${dateTime(info.lastSync)}` : ''}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.pairGap }}>
                <Key title="Sincronizar agora" icon="sync" disabled={busy} onPress={run(syncNow)} />
                <ConfirmKey variant="quiet" title="Sair" icon="logout" confirmTitle="Toque de novo para sair deste celular" onConfirm={run(signOut)} />
              </View>
            </>
          ) : (
            <>
              <Text style={type.body}>Entre com o e-mail e a senha da sua conta.</Text>
              <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                autoComplete="email" textContentType="emailAddress" importantForAutofill="yes" />
              <Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
                autoComplete="current-password" textContentType="password" importantForAutofill="yes" />
              <Key variant="signal" size="lg" wide icon="login" title={busy ? 'Entrando' : 'Entrar'} disabled={busy || !email.trim() || !password}
                onPress={run(async () => { await signIn(email.trim(), password); setPassword(''); return syncNow(); })} />
            </>
          )}
          {msg && !isBackup ? <Text style={[type.small, { color: c.ink }]} accessibilityLiveRegion="polite">{msg}</Text> : null}

          <Seam />
          <ModuleHeader title="Neste celular" />
          <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>
            {info.workouts ?? 0} TREINOS · {thousands(info.sets ?? 0)} SÉRIES · {info.measurements ?? 0} MEDIDAS · {info.exercises ?? 0} EXERCÍCIOS
          </Text>
          <Key title="Exportar um arquivo de backup" icon="download" disabled={busy} onPress={run(backup)} />
          {isBackup ? <LedLabel state="on" live>{msg}</LedLabel> : null}
        </Module>

        <Module style={{ gap: 16 }}>
          <ModuleHeader title="Metas de comida" />
          <GoalRow title="Calorias · descanso" label="Calorias em dia de descanso" unit="KCAL" step={50} value={goals.rest}
            onChange={(v) => saveGoals({ ...goals, rest: v })} />
          <GoalRow title="Calorias · dia de treino" label="Calorias em dia de treino" unit="KCAL" step={50} value={goals.train}
            onChange={(v) => saveGoals({ ...goals, train: v })} />
          <GoalRow title="Proteína · todo dia" label="Proteína por dia" unit="G" step={5} value={goals.protein}
            onChange={(v) => saveGoals({ ...goals, protein: v })} />
          <Text style={type.small}>
            O dia vira dia de treino sozinho quando você começa um treino. Nenhum dia fica abaixo de {thousands(KCAL_FLOOR)} kcal.
          </Text>
          <Seam />
          <GoalRow title="Preparo do isométrico" label="Preparo do isométrico em segundos" unit="S" step={5} min={5} max={15} value={prep}
            onChange={savePrep} />
        </Module>

        <Module style={{ gap: 12 }}>
          <ModuleHeader title="Lembretes" />
          {!notificationsAvailable ? (
            <Text style={type.small}>{Platform.OS === 'web' ? 'Os lembretes só funcionam no app Android.' : 'Os lembretes precisam da próxima versão do app (um APK novo). O resto já funciona.'}</Text>
          ) : !allowed ? (
            <>
              <Text style={type.small}>O Android pergunta uma vez se o Forma pode enviar notificações.</Text>
              <Key title="Permitir notificações" icon="notifications_active"
                onPress={async () => { setAllowed(await askPermission()); await setNotifyPrefs(prefs ?? (await getNotifyPrefs())); }} />
            </>
          ) : null}
          {notificationsAvailable && prefs ? REMINDERS.map((x, i) => (
            <View key={x.key}>
              {i ? <Seam /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={type.body} maxFontSizeMultiplier={2}>{x.title}</Text>
                  <Text style={type.small} maxFontSizeMultiplier={2}>{x.sub}</Text>
                </View>
                <Switch value={prefs[x.key]} onChange={(v) => toggle(x.key, v)} label={`${x.title}, ${x.sub}`} />
              </View>
            </View>
          )) : null}
        </Module>

        <Text style={[type.small, { textAlign: 'center' }]}>Fotos dos exercícios: free-exercise-db (domínio público)</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
