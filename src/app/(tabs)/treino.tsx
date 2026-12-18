import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { askBlockProposal } from '../../coach';
import { blockState, nextRoutine, openProposal, routineItems, routines, type BlockState } from '../../data';
import { getLibrary } from '../../library';
import { estimateMinutes } from '../../logic/progression';
import type { BlockProposal, Routine } from '../../logic/types';
import { CoachSphere } from '../../ui/CoachSphere';
import { withCoachBusy } from '../../ui/coachState';
import { CycleTrack } from '../../ui/CycleTrack';
import { dayMonth } from '../../ui/dates';
import { Icon } from '../../ui/Icon';
import { Key, Led, Module, ModuleHeader, ScreenHeader, Seam, StatusRow } from '../../ui/kit';
import { ThinkingStates } from '../../ui/motion';
import { c, space, type } from '../../ui/theme';
import { useTabBarSpace } from '../../ui/tabBar';

type RoutineInfo = { r: Routine; count: number; min: number };

const short = (title: string) => title.replace(/^\d+ - /, '');

/** Treino tab: the current block, the coach's next-block proposal, the routines and the exercise library. */
export default function TreinoScreen() {
  const tabSpace = useTabBarSpace();
  const [loaded, setLoaded] = useState(false);
  const [bs, setBs] = useState<BlockState>(null);
  const [proposal, setProposal] = useState<BlockProposal | null>(null);
  const [rows, setRows] = useState<RoutineInfo[]>([]);
  const [nextId, setNextId] = useState<string | null>(null);
  const [blockBusy, setBlockBusy] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);
  const block = bs?.block ?? null;
  const st = bs?.status ?? null;

  const load = useCallback(async () => {
    const [state, prop, rs, next] = await Promise.all([blockState(), openProposal(), routines(), nextRoutine()]);
    const deload = state?.status.deload ?? false;
    const info: RoutineInfo[] = [];
    for (const r of rs) {
      const items = await routineItems(r.id);
      info.push({ r, count: items.length, min: estimateMinutes(items, deload) });
    }
    setBs(state);
    setProposal(prop);
    setRows(info);
    setNextId(next?.id ?? null);
    setLoaded(true);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const planBlock = async () => {
    setBlockBusy(true);
    setBlockErr(null);
    try {
      const p = await withCoachBusy(askBlockProposal());
      router.push(`/block/${p.id}`);
    } catch {
      setBlockErr('O coach não respondeu. Tudo fica salvo; tente de novo.');
    } finally {
      setBlockBusy(false);
      load();
    }
  };

  const libCount = getLibrary().length;
  const deloadAhead = !!block && !!st && !st.over && block.deload_weeks.some((d) => d === st.cycle || d === st.cycle + 1);
  const lastCycle = !!block && !!st && !st.over && st.cycle === block.weeks;
  const approved = proposal?.status === 'approved';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.ground }} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: tabSpace, gap: space.gap }}>
      <ScreenHeader kicker="02 Treino" title="Treino" />

      {block && st ? (
        <CycleTrack name={block.name} cycle={st.cycle} cycles={block.weeks} perCycle={st.perCycle} inCycle={st.inCycle}
          deloadCycles={block.deload_weeks} since={dayMonth(block.start_date)} over={st.over} caption="Bloco" />
      ) : loaded ? (
        <View style={{ gap: 8 }}>
          <Text style={[type.heading, { color: c.ink }]}>Nenhum bloco ainda.</Text>
          <Text style={type.small}>o coach monta um bloco quando você pedir</Text>
        </View>
      ) : null}

      <Module style={{ marginTop: 8 }}>
        <ModuleHeader title="Bloco" />
        {proposal ? (
          <StatusRow lead={<CoachSphere size={32} drift={false} />} onPress={() => router.push(`/block/${proposal.id}`)}
            line={approved ? `${proposal.name} aprovado · começa ${dayMonth(proposal.start_date)}` : `${proposal.name} pronto para revisar.`}
            a11y={approved ? `${proposal.name} aprovado, começa ${dayMonth(proposal.start_date)}. Abrir` : `${proposal.name} pronto para revisar. Abrir`} />
        ) : null}
        {proposal && (st?.over || lastCycle) ? <Seam inset={-space.module} /> : null}
        {block && st?.over ? (
          <StatusRow lead={<Led state="off" color={c.ink3} />} line={`${block.name} concluído · peça o próximo`} />
        ) : null}
        {lastCycle && st ? (
          <StatusRow lead={<Led state="off" color={c.ink3} />} line={`Último ciclo · faltam ${st.left} ${st.left === 1 ? 'treino' : 'treinos'}`} />
        ) : null}
        {deloadAhead && (proposal || st?.over || lastCycle) ? <Seam inset={-space.module} /> : null}
        {deloadAhead ? (
          <StatusRow lead={<Led state="off" color={c.ink3} />} lines={2}
            line={st?.deload ? 'Ciclo de descarga: metade das séries, mesmo peso.' : 'O próximo ciclo é de descarga: metade das séries, mesmo peso.'} />
        ) : null}
        {!proposal && (st?.over || lastCycle || deloadAhead) ? <Seam inset={-space.module} /> : null}
        {!proposal ? (
          <View style={{ paddingTop: 8, paddingBottom: 4, gap: 8 }}>
            {blockBusy ? (
              <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
                <CoachSphere size={32} busy drift={false} />
                <ThinkingStates style={[type.small, { flex: 1 }]} states={['Lendo 4 semanas de treino…', 'Checando joelho, lombar e estagnações…', 'Escrevendo o próximo bloco…', 'Quase lá, cerca de um minuto no total…']} />
              </View>
            ) : (
              <Key variant="white" icon="edit_note" title="Planejar o próximo bloco" onPress={planBlock} wide />
            )}
            {blockErr ? <Text style={[type.small, { color: c.ink }]}>{blockErr}</Text> : null}
            {!block && !blockBusy ? null : <Text style={type.small}>Normalmente o coach propõe quando começa o último ciclo.</Text>}
          </View>
        ) : null}
      </Module>

      <Module>
        <ModuleHeader title="Rotinas" />
        {loaded && !rows.length ? (
          <Text style={[type.small, { paddingVertical: 8 }]}>Nenhuma rotina ainda. As rotinas chegam com o bloco ou pela sincronização.</Text>
        ) : null}
        {rows.map(({ r, count, min }, i) => {
          const isNext = r.id === nextId;
          const name = short(r.title);
          return (
            <View key={r.id}>
              {i ? <Seam inset={-space.module} /> : null}
              <StatusRow lead={<Led state={isNext ? 'on' : 'off'} color={isNext ? c.ink : c.ink3} />}
                onPress={() => router.push(`/routine/${r.id}`)} readout={`${count} ex · ~${min} min`}
                a11y={`${name}${isNext ? ', próxima da rotação' : ''}, ${count} exercícios, cerca de ${min} minutos. Abrir rotina`}
                line={(
                  <View>
                    <Text style={[type.body, { color: c.ink }]} numberOfLines={2}>{name}</Text>
                    {isNext ? <Text style={type.label} maxFontSizeMultiplier={2}>próximo</Text> : null}
                  </View>
                )} />
            </View>
          );
        })}
      </Module>

      <Module>
        <StatusRow lead={<Icon name="exercise" size={20} color={c.ink2} />} onPress={() => router.push('/exercises')}
          line={<Text style={[type.body, { color: c.ink }]} numberOfLines={1}>Biblioteca de exercícios</Text>}
          readout={`${libCount} exercícios`} a11y={`Biblioteca de exercícios, ${libCount} exercícios`} />
      </Module>
    </ScrollView>
  );
}
