import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { chatMessages, retryChat, sendChat } from '../../coach';
import type { CoachMessage } from '../../logic/types';
import { IconButton, Label, Row, ScreenHeader } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { BorderBeam } from '../../ui/BorderBeam';
import { Markdown } from '../../ui/Markdown';
import { c, line, m3, sp, t } from '../../ui/theme';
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
      await f();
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

  // 'padding' on Android too: the app is edge-to-edge, so the system no longer shrinks the window for the keyboard.
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <View style={{ paddingHorizontal: sp(5) }}><ScreenHeader title="Coach" sub="Claude, com seus dados de treino, comida e corpo" /></View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: sp(5), paddingVertical: sp(4), gap: sp(3) }}
        onLayout={() => scroll.current?.scrollToEnd({ animated: false })}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled">
        {!msgs.length ? (
          <View style={{ gap: sp(2), paddingVertical: sp(6), alignItems: 'flex-start' }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: m3.primaryContainer, borderWidth: 1, borderColor: line.amber, boxShadow: '0px 0px 32px 0px rgba(245,158,11,0.2)', alignItems: 'center', justifyContent: 'center' }}><Icon name="sports" size={34} color={m3.onPrimaryContainer} fill /></View>
            <Text style={t.h2}>Seu coach</Text>
            <Text style={t.small}>
              Pergunte qualquer coisa sobre treino, comida, seu joelho ou sua lombar. O coach vê seus treinos, medidas e o registro de comida.
              Ele também comenta aqui depois de cada treino.
            </Text>
          </View>
        ) : null}
        {msgs.map((m, i) => {
          const mine = m.role === 'user';
          const newDay = i === 0 || msgs[i - 1].created_at.slice(0, 10) !== m.created_at.slice(0, 10);
          return (
            <View key={m.id} style={{ gap: sp(1) }}>
              {newDay ? <Text style={[t.tiny, { textAlign: 'center', marginVertical: sp(1) }]}>{day(m.created_at)}</Text> : null}
              <View style={{
                alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '88%',
                backgroundColor: mine ? m3.primaryContainer : m3.surfaceContainer, borderWidth: 1, borderColor: mine ? line.amber : line.soft, borderRadius: 18, paddingHorizontal: sp(4), paddingVertical: sp(3),
                borderBottomRightRadius: mine ? 4 : 18, borderBottomLeftRadius: mine ? 18 : 4,
              }}>
                {m.kind !== 'chat' && !mine ? <View style={{ marginBottom: 6 }}><Label icon={m.kind === 'weekly' ? 'insights' : m.kind === 'block' ? 'event_upcoming' : 'exercise'} color={m3.primary}>{m.kind === 'weekly' ? 'Balanço da semana' : m.kind === 'block' ? 'Próximo bloco' : 'Depois do treino'}</Label></View> : null}
                {mine
                  ? <Text selectable style={{ color: m3.onPrimaryContainer, fontSize: 16, lineHeight: 23 }}>{m.text}</Text>
                  : <Markdown text={m.text} />}
                <Text style={{ color: mine ? m3.onPrimaryContainer : m3.outline, opacity: 0.8, fontSize: 10, marginTop: 4, textAlign: 'right' }}>{m.created_at.slice(11, 16)}</Text>
              </View>
            </View>
          );
        })}
        {busy ? (
          <Row style={{ alignSelf: 'flex-start', backgroundColor: m3.surfaceContainerHigh, borderRadius: 24, padding: sp(3), paddingHorizontal: sp(4) }}>
            <ActivityIndicator color={c.accent} size="small" />
            <ThinkingStates style={t.small} states={['Lendo seu treino e sua comida…', 'Pensando…', 'Escrevendo a resposta…']} />
          </Row>
        ) : null}
        {error ? (
          <View style={{ gap: sp(1) }}>
            <Text style={[t.small, { color: c.bad }]}>{error}</Text>
          </View>
        ) : null}
        {waiting ? (
          <Pressable onPress={() => run(retryChat)}>
            <Text style={[t.small, { color: c.accent, textAlign: 'center' }]}>Ainda sem resposta · toque para perguntar de novo</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <Row style={{ padding: sp(3), gap: sp(2), backgroundColor: m3.surfaceContainer, alignItems: 'flex-end', borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
        {/* The beam runs while the coach writes (answers take 10–30 s). */}
        <BorderBeam active={busy} radius={24} thickness={2.5} style={{ flex: 1 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={busy ? 'O coach está escrevendo…' : 'Mensagem para o coach'}
            placeholderTextColor={c.faint}
            multiline
            accessibilityState={{ busy }}
            style={{ maxHeight: 120, minHeight: 48, backgroundColor: m3.surfaceContainerHighest, color: m3.onSurface, borderRadius: 24, paddingHorizontal: sp(4), paddingVertical: sp(3), fontSize: 16 }}
          />
        </BorderBeam>
        <IconButton name="send" label="Enviar" size={48} kind="filled" onPress={send} disabled={busy || !text.trim()} />
      </Row>
    </KeyboardAvoidingView>
  );
}
