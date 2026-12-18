import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { chatMessages, retryChat, sendChat } from '../../coach';
import type { CoachMessage } from '../../logic/types';
import { Field, Key, Led, Module, ScreenHeader, Well } from '../../ui/kit';
import { CoachSphere } from '../../ui/CoachSphere';
import { setCoachUnread, withCoachBusy } from '../../ui/coachState';
import { Markdown } from '../../ui/Markdown';
import { c, space, type } from '../../ui/theme';
import { useTabBarSpace } from '../../ui/tabBar';
import { ThinkingStates } from '../../ui/motion';
import { shortDate } from '../../ui/dates';

const day = (iso: string) => {
  const d = iso.slice(0, 10);
  const today = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const iso0 = `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}`;
  return d === iso0 ? 'Hoje' : shortDate(d);
};

export default function Coach() {
  const tabSpace = useTabBarSpace();
  const [msgs, setMsgs] = useState<CoachMessage[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const load = useCallback(async () => {
    setMsgs(await chatMessages());
  }, []);
  /**
   * Open at the last message. One scrollToEnd isn't enough on the phone: the tab can be laid out after
   * the messages load, and long Markdown answers keep growing for a few frames, so it tries again shortly after.
   */
  const toEnd = useCallback(() => {
    const go = () => scroll.current?.scrollToEnd({ animated: false });
    requestAnimationFrame(go);
    const ts = [120, 350, 800].map((ms) => setTimeout(go, ms));
    return () => ts.forEach(clearTimeout);
  }, []);
  useFocusEffect(useCallback(() => {
    let undo: (() => void) | undefined;
    setCoachUnread(false);
    load().then(() => { undo = toEnd(); });
    return () => undo?.();
  }, [load, toEnd]));
  // Keep the latest message in view when the keyboard opens.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => scroll.current?.scrollToEnd({ animated: true }));
    return () => sub.remove();
  }, []);

  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await withCoachBusy(f());
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setBusy(false);
      await load();
    }
  };

  const send = () => {
    const v = text.trim();
    if (!v || busy) return;
    setText('');
    run(async () => {
      const p = sendChat(v);
      setTimeout(load, 50); // show the user's message right away
      await p;
    });
  };

  const waiting = !busy && msgs.length > 0 && msgs[msgs.length - 1].role === 'user';
  const signedOut = !!error && error.startsWith('Entre');
  const kindLabel = (k: CoachMessage['kind']) => (k === 'weekly' ? 'Balanço da semana' : k === 'block' ? 'Próximo bloco' : 'Depois do treino');

  // 'padding' on Android too: the app is edge-to-edge, so the system no longer shrinks the window for the keyboard.
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <View style={{ paddingHorizontal: space.margin }}>
        <ScreenHeader kicker="Coach" title="Coach" lead={<CoachSphere size={48} busy={busy} />} />
        <Text style={[type.small, { marginTop: 4 }]}>Claude, com seus treinos, comida e corpo.</Text>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: space.margin, paddingVertical: space.gap, gap: space.pairGap, flexGrow: 1 }}
        onLayout={() => scroll.current?.scrollToEnd({ animated: false })}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled">
        {!msgs.length ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.pairGap, paddingVertical: space.margin }}>
            <CoachSphere size={96} busy={busy} />
            <Text style={[type.heading, { color: c.ink }]}>Seu coach</Text>
            <Text style={[type.small, { textAlign: 'center' }]}>
              Pergunte sobre treino, comida, joelho ou lombar. O coach vê seus treinos, medidas e refeições, e comenta aqui depois de cada treino.
            </Text>
          </View>
        ) : null}
        {msgs.map((m, i) => {
          const mine = m.role === 'user';
          const newDay = i === 0 || msgs[i - 1].created_at.slice(0, 10) !== m.created_at.slice(0, 10);
          const time = m.created_at.slice(11, 16);
          return (
            <View key={m.id} style={{ gap: space.pairGap }}>
              {newDay ? <Text style={[type.label, { textAlign: 'center', marginTop: 8 }]}>{day(m.created_at)}</Text> : null}
              {mine ? (
                <Well edge style={{ alignSelf: 'flex-end', maxWidth: '88%', padding: space.row }} radius={14}>
                  <View accessible accessibilityLabel={`Você, ${time}: ${m.text}`}>
                    <Text selectable style={[type.body, { color: c.ink }]}>{m.text}</Text>
                    <Text style={[type.label, { textAlign: 'right', marginTop: 4 }]}>{time}</Text>
                  </View>
                </Well>
              ) : (
                <Module style={{ marginRight: space.margin, gap: 8 }}>
                  {m.kind !== 'chat' ? <Text style={type.label}>{kindLabel(m.kind)}</Text> : null}
                  <Markdown text={m.text} />
                  <Text style={[type.label, { textAlign: 'right' }]}>{time}</Text>
                </Module>
              )}
            </View>
          );
        })}
        {busy ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.pairGap }}>
            <CoachSphere size={32} busy />
            <ThinkingStates style={type.small} states={['Lendo seu treino e sua comida…', 'Pensando…', 'Escrevendo a resposta…']} />
          </View>
        ) : null}
        {error ? (
          <View style={{ gap: space.keyGap }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Led state="off" />
              <Text style={[type.small, { color: c.ink, flexShrink: 1 }]}>
                {signedOut ? 'Entre pelo Perfil, no canto de cima, para falar com o coach.' : error}
              </Text>
            </View>
            {signedOut ? <Key title="Abrir Perfil" variant="quiet" onPress={() => router.push('/settings')} /> : null}
          </View>
        ) : null}
        {waiting ? <Key title="Ainda sem resposta · perguntar de novo" variant="quiet" onPress={() => run(retryChat)} /> : null}
      </ScrollView>
      <View style={{ paddingHorizontal: space.margin, paddingTop: space.row, paddingBottom: tabSpace ? tabSpace - 8 : space.row, flexDirection: 'row', alignItems: 'flex-end', gap: space.pairGap }}>
        <Field
          label={undefined}
          accessibilityLabel="Mensagem para o coach"
          value={text}
          onChangeText={setText}
          placeholder={busy ? 'O coach está escrevendo…' : 'Mensagem para o coach'}
          multiline
          accessibilityState={{ busy }}
          style={{ flex: 1 }}
          inputStyle={{ maxHeight: 112, minHeight: 56 }}
        />
        <Key icon="send" size="lg" label="Enviar" onPress={send} disabled={busy || !text.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}
