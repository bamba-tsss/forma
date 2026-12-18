import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { all, TABLE_NAMES, todayIso } from '../../db';
import { blockState, counts, openProposal, type BlockState } from '../../data';
import type { BlockProposal } from '../../logic/types';
import { currentEmail, signIn, signOut, syncConfigured, syncNow } from '../../sync';
import { askBlockProposal, getGoals, setGoals } from '../../coach';
import { askPermission, getNotifyPrefs, notificationsAvailable, permissionGranted, setNotifyPrefs, type NotifyPrefs } from '../../notify';
import { DEFAULT_GOALS, KCAL_FLOOR, thousands, type Goals } from '../../logic/food';
import { Button, Card, inputStyle, Label, ListItem, Row, ScreenHeader, Stepper, Switch } from '../../ui/kit';
import { m3, sp, t } from '../../ui/theme';
import { ThinkingStates } from '../../ui/motion';
import { dateTime, dayMonth as niceDate } from '../../ui/dates';

const REMINDERS: { key: keyof NotifyPrefs; title: string; sub: string; icon: 'accessibility_new' | 'nutrition' | 'insights' | 'event_upcoming' | 'fitness_center' }[] = [
  { key: 'morning', title: 'Check da lombar de manhã', sub: '8:30, só se ainda não tiver feito', icon: 'accessibility_new' },
  { key: 'train', title: 'Dia de treino de manhã', sub: '9:00: vai treinar hoje? Marque "Treino hoje" para a meta de treino', icon: 'fitness_center' },
  { key: 'evening', title: 'Proteína à noite', sub: '20:30, com o que ainda falta hoje', icon: 'nutrition' },
  { key: 'weekly', title: 'Balanço de domingo', sub: '18:00, o coach olha a semana', icon: 'insights' },
  { key: 'block', title: 'Fim do bloco', sub: 'Quando começa o último ciclo e quando começa um bloco novo', icon: 'event_upcoming' },
];

export default function Settings() {
  const [info, setInfo] = useState<Record<string, number>>({});
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [goals, setG] = useState<Goals>(DEFAULT_GOALS);
  const [prefs, setPrefs] = useState<NotifyPrefs | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [bs, setBs] = useState<BlockState>(null);
  const block = bs?.block ?? null;
  const [proposal, setProposal] = useState<BlockProposal | null>(null);
  const [blockBusy, setBlockBusy] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);
  const saveGoals = (v: Goals) => { setG(v); setGoals(v); };

  const load = useCallback(() => {
    counts().then(setInfo);
    currentEmail().then(setSignedIn);
    getGoals().then(setG);
    getNotifyPrefs().then(setPrefs);
    permissionGranted().then(setAllowed);
    blockState().then(setBs);
    openProposal().then(setProposal);
  }, []);
  useFocusEffect(load);

  const run = (f: () => Promise<any>) => async () => {
    setMsg('Trabalhando… (a primeira sincronização envia tudo e pode levar um minuto)');
    try {
      const out = await f();
      if (typeof out === 'string') setMsg(out);
      load();
    } catch (e: any) {
      setMsg(e?.message ?? String(e));
    }
  };

  const toggle = async (k: keyof NotifyPrefs, v: boolean) => {
    if (!prefs) return;
    if (v && !allowed) setAllowed(await askPermission());
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    await setNotifyPrefs(next);
  };

  const planBlock = async () => {
    setBlockBusy(true);
    setBlockErr(null);
    try {
      const p = await askBlockProposal();
      router.push(`/block/${p.id}`);
    } catch (e: any) {
      setBlockErr(e?.message ?? String(e));
    } finally {
      setBlockBusy(false);
      load();
    }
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
      return 'Backup baixado';
    }
    const path = FileSystem.cacheDirectory + name;
    await FileSystem.writeAsStringAsync(path, json);
    await Sharing.shareAsync(path, { mimeType: 'application/json' });
    return 'Backup pronto';
  };


  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: sp(5), paddingBottom: sp(10), gap: sp(4) }} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Mais" />

      <Card>
        <Label icon="calendar_month">Bloco de treino</Label>
        {block ? (
          <>
            <Text style={t.h2}>{block.name}</Text>
            <Text style={t.small}>
              {bs?.status.over ? `Os ${block.weeks} ciclos concluídos` : `Ciclo ${bs?.status.cycle} de ${block.weeks}`} · {bs?.status.done} sessões desde {niceDate(block.start_date)} · ciclo de deload {block.deload_weeks.join(', ')}
            </Text>
          </>
        ) : <Text style={t.small}>Nenhum bloco ainda.</Text>}
        {proposal ? (
          <Button title={proposal.status === 'approved' ? `${proposal.name}: aprovado, começa ${niceDate(proposal.start_date)}` : `Revisar ${proposal.name}`} icon="event_upcoming" kind="ghost" onPress={() => router.push(`/block/${proposal.id}`)} />
        ) : blockBusy ? (
          <Row><ActivityIndicator color={m3.primary} /><ThinkingStates style={t.small} states={['Lendo 4 semanas de treino…', 'Checando joelho, lombar e estagnações…', 'Escrevendo o próximo bloco…', 'Quase lá, cerca de um minuto no total…']} /></Row>
        ) : (
          <Button title="Planejar o próximo bloco agora" icon="auto_awesome" kind="ghost" onPress={planBlock} />
        )}
        {blockErr ? <Text style={[t.small, { color: m3.warn }]}>{blockErr}</Text> : null}
        <Text style={[t.small, { fontSize: 13 }]}>Normalmente isso aparece em Hoje quando começa o último ciclo.</Text>
      </Card>

      <Card>
        <Label icon="notifications">Lembretes</Label>
        {!notificationsAvailable ? (
          <Text style={t.small}>{Platform.OS === 'web' ? 'Os lembretes só funcionam no app Android.' : 'Os lembretes precisam da próxima versão do app (um APK novo). O resto já funciona.'}</Text>
        ) : !allowed ? (
          <>
            <Text style={t.small}>O Android pergunta uma vez se o Forma pode enviar notificações.</Text>
            <Button title="Permitir notificações" icon="notifications_active" onPress={async () => { setAllowed(await askPermission()); await setNotifyPrefs(prefs ?? (await getNotifyPrefs())); }} />
          </>
        ) : null}
        {prefs ? REMINDERS.map((x) => (
          <ListItem key={x.key} icon={x.icon} title={x.title} sub={x.sub}
            right={<Switch value={prefs[x.key]} onChange={(v) => toggle(x.key, v)} label={x.title} />} />
        )) : null}
      </Card>

      <Card>
        <Label icon="nutrition">Metas diárias de comida</Label>
        <Text style={t.small}>
          Usadas nas barras de Comida e enviadas ao coach. O dia vira dia de treino sozinho quando você começa ou registra um treino
          (ou com “Treino hoje”). Nenhum dia fica abaixo de {thousands(KCAL_FLOOR)} kcal.
        </Text>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={t.body}>Calorias · descanso</Text>
          <Stepper value={goals.rest} step={50} width={70} suffix="kcal" onChange={(v) => saveGoals({ ...goals, rest: v ?? goals.rest })} />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={t.body}>Calorias · dia de treino</Text>
          <Stepper value={goals.train} step={50} width={70} suffix="kcal" onChange={(v) => saveGoals({ ...goals, train: v ?? goals.train })} />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={t.body}>Proteína (todo dia)</Text>
          <Stepper value={goals.protein} step={5} width={70} suffix="g" onChange={(v) => saveGoals({ ...goals, protein: v ?? goals.protein })} />
        </Row>
      </Card>

      <Card onPress={() => router.push('/exercises')}>
        <ListItem icon="exercise" title="Biblioteca de exercícios" sub="Seus exercícios com fotos e histórico, e mais de 800 para descobrir novos" right={<View />} />
      </Card>

      <Card>
        <Label icon="cloud_sync">Sincronização online</Label>
        {!syncConfigured ? (
          <Text style={t.body}>O banco de dados online ainda não está conectado. Tudo fica salvo neste celular.</Text>
        ) : signedIn ? (
          <>
            <Text style={t.body}>Conectado como {signedIn}</Text>
            <Text style={t.small}>
              {info.unsynced ? `${info.unsynced} alterações esperando envio` : 'Tudo enviado'}
              {info.lastSync ? ` · última sincronização ${dateTime(info.lastSync)}` : ''}
            </Text>
            <Button title="Sincronizar agora" icon="sync" kind="ghost" onPress={run(syncNow)} />
            <Button title="Sair" icon="logout" kind="link" onPress={run(signOut)} />
          </>
        ) : (
          <>
            <Text style={t.small}>Entre com o e-mail e a senha da sua conta do Coach.</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="E-mail" autoCapitalize="none" keyboardType="email-address" placeholderTextColor={m3.outline} style={inputStyle} />
            <TextInput value={password} onChangeText={setPassword} placeholder="Senha" secureTextEntry autoCapitalize="none" placeholderTextColor={m3.outline} style={inputStyle} />
            <Button title="Entrar" icon="login" onPress={run(async () => { await signIn(email.trim(), password); setPassword(''); return syncNow(); })} />
          </>
        )}
        {msg ? <Text style={[t.small, { color: m3.onSurface }]}>{msg}</Text> : null}
      </Card>

      <Card>
        <Label icon="smartphone">Neste celular</Label>
        <Text style={t.body}>{info.workouts ?? 0} treinos · {info.sets ?? 0} séries · {info.measurements ?? 0} medidas · {info.exercises ?? 0} exercícios seus</Text>
        <Button title="Exportar um arquivo de backup" icon="download" kind="outlined" onPress={run(backup)} />
      </Card>

      <Text style={[t.small, { textAlign: 'center' }]}>Fotos dos exercícios: free-exercise-db (domínio público)</Text>
    </ScrollView>
  );
}
