import { Text, View } from 'react-native';
import { c, depth, num, type } from './theme';
import { WellChip } from './kit';

/**
 * Treino's hero: the block as well segments, one per cycle. Past cycles are filled ink, the current cycle
 * fills one step per finished session (with seam ticks between sessions), future ones are empty wells,
 * a deload cycle carries a `D` label. Presentational; feed it `blockState().status` + the block.
 */
export function CycleTrack({ name, cycle, cycles, perCycle, inCycle, deloadCycles = [], since, over, caption = 'Bloco' }: {
  name: string;
  /** Current cycle, 1-based (can exceed `cycles` when the block is done). */
  cycle: number;
  cycles: number;
  /** Sessions in one cycle (routines count). */
  perCycle: number;
  /** Sessions finished in the current cycle. */
  inCycle: number;
  /** 1-based numbers of the deload cycles. */
  deloadCycles?: number[];
  /** `01 dez`: shown after the sessions line. */
  since?: string;
  over?: boolean;
  caption?: string;
}) {
  const shown = Math.min(cycle, cycles);
  const deloadNow = deloadCycles.includes(shown) && !over;
  const line = over
    ? 'Todos os ciclos concluídos'
    : `Treino ${Math.min(inCycle + 1, perCycle)} de ${perCycle} neste ciclo${since ? ` · desde ${since}` : ''}`;
  const spoken = `${name}, ciclo ${shown} de ${cycles}, ${line}${deloadNow ? ', ciclo de descarga' : ''}`;
  return (
    <View accessible accessibilityLabel={spoken} style={{ gap: 8 }}>
      <Text style={[type.heading, { color: c.ink }]} maxFontSizeMultiplier={1.5}>{name}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Text style={[type.stat, { color: c.ink }]} maxFontSizeMultiplier={1.3}>{`${num(shown)} / ${num(cycles)}`}</Text>
        <Text style={type.label} maxFontSizeMultiplier={2}>ciclos</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: cycles }, (_, i) => {
          const n = i + 1;
          const past = over || n < cycle;
          const now = !over && n === cycle;
          const deload = deloadCycles.includes(n);
          return (
            <View key={n} style={{ flex: 1, height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: c.well, boxShadow: depth.well }}>
              {past ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, backgroundColor: c.ink }} /> : null}
              {now ? (
                <>
                  <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(Math.min(inCycle, perCycle) / Math.max(1, perCycle)) * 100}%`, backgroundColor: c.ink }} />
                  {Array.from({ length: perCycle - 1 }, (_, k) => (
                    <View key={k} style={{ position: 'absolute', top: 0, bottom: 0, width: 1, left: `${((k + 1) / perCycle) * 100}%`, backgroundColor: c.seam }} />
                  ))}
                </>
              ) : null}
              {deload ? (
                <Text style={[type.label, { position: 'absolute', left: 6, top: -2, fontSize: 10, lineHeight: 14, letterSpacing: 0, color: past ? c.object : c.ink }]}>D</Text>
              ) : null}
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={type.label} maxFontSizeMultiplier={2}>{line}</Text>
          {deloadNow ? <View style={{ alignItems: 'flex-start' }}><WellChip label="D · descarga" /></View> : null}
        </View>
        <Text style={[type.label, { color: c.ink3 }]} maxFontSizeMultiplier={2}>{`FIG. 4 · ${caption}`}</Text>
      </View>
    </View>
  );
}

