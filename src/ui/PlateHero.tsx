import { Pressable, Text, View, type ColorValue } from 'react-native';
import { Icon, type IconName } from './Icon';
import { tick } from './motion';
import { Knob, WellChip } from './kit';
import { c, depth, dome, space, type } from './theme';

export type PlateState = 'start' | 'continue' | 'done' | 'idle' | 'loading';

const PLATE = 330;
const TICKS = 24;
const legend: Record<'start' | 'continue' | 'done' | 'idle', string> = { start: 'Começar', continue: 'Continuar', done: 'Feito', idle: 'Escolha' };

/**
 * Hoje's hero: a drawn weight plate bleeding off the right edge; its hub is the start key.
 * Presentational only. Drawn with plain Views (dome, 24 tick Views, groove ring, one notch).
 * `bleed` = the screen's side margin: the component extends that far to the right so the hub stays inside
 * its own bounds (Android does not deliver touches outside a parent).
 * States: idle = white knob + `icon`/`legend` (default add · ESCOLHA: nothing to start yet) · loading = same plate, empty white hub, no text, not pressable (first load) ·
 * start = signal knob COMEÇAR (the one orange object) · continue = signal CONTINUAR · done = green check FEITO.
 */
export function PlateHero({ state, title = '', lines = [], chip, figLabel, onPress, a11y, bleed = space.margin, icon = 'add', legend: idleLegend }: {
  state: PlateState;
  title?: string;
  /** idle only: the white knob's icon and legend (default add / ESCOLHA). */
  icon?: IconName;
  legend?: string;
  /** Sub lines under the title; `why: true` draws the subdirectory arrow (Hanken 14, ink 2). */
  lines?: { text: string; why?: boolean }[];
  /** Cycle chip, e.g. `Ciclo 2/4`. */
  chip?: string;
  /** Caption without the prefix: `Lower A` → `FIG. 1 · LOWER A`. */
  figLabel?: string;
  onPress?: () => void;
  /** Spoken label of the hub key. */
  a11y?: string;
  bleed?: number;
}) {
  const ticks = Array.from({ length: TICKS }, (_, i) => i);
  return (
    <View style={{ height: 300, marginTop: 8, marginRight: -bleed }}>
      {/* the plate: decoration only */}
      <View
        accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none"
        style={{
          position: 'absolute', width: PLATE, height: PLATE, right: -110, top: -4, borderRadius: PLATE / 2,
          backgroundColor: c.object, backgroundImage: dome.white,
          boxShadow: '0px 2px 2px rgba(20,20,22,0.06), 0px 26px 40px -18px rgba(20,20,22,0.38), inset 0px -6px 14px rgba(20,20,22,0.05)',
        }}
      >
        {ticks.map((i) => (
          <View key={i} style={{ position: 'absolute', width: PLATE, height: PLATE, transform: [{ rotate: `${i * (360 / TICKS)}deg` }] }}>
            <View style={{ position: 'absolute', left: PLATE / 2 - 0.75, top: 8, width: 1.5, height: 7, backgroundColor: c.seam }} />
          </View>
        ))}
        <View style={{ position: 'absolute', left: 19, top: 19, right: 19, bottom: 19, borderRadius: PLATE, boxShadow: `0px 0px 0px 1px ${c.seam}` }} />
        <View style={{ position: 'absolute', width: PLATE, height: PLATE, transform: [{ rotate: '30deg' }] }}>
          <View style={{ position: 'absolute', left: PLATE / 2 - 1, top: 4, width: 2, height: 12, backgroundColor: c.ink }} />
        </View>
        <Text style={[type.label, { position: 'absolute', left: 44, top: 212, color: c.ink3 }]}>20 kg</Text>
        {/* hub: the well the key sits in */}
        <View style={{ position: 'absolute', left: 115, top: 115, width: 100, height: 100, borderRadius: 50, backgroundColor: c.well, boxShadow: depth.well }} />
      </View>

      {/* the hub key, over the plate's hub */}
      <View style={{ position: 'absolute', right: -110 + 115 + 10, top: -4 + 115 + 10, width: 80, height: 80 }}>
        {state === 'loading' ? (
          <Knob color="white" size="hero" />
        ) : state === 'idle' ? (
          <Knob color="white" size="hero" icon={icon} legend={idleLegend ?? legend.idle} onPress={onPress} label={a11y ?? idleLegend ?? legend.idle} />
        ) : state === 'done' ? (
          <DoneKnob onPress={onPress} label={a11y ?? 'Treino feito, ver resumo'} />
        ) : (
          <Knob color="signal" size="hero" icon="play_arrow" legend={legend[state]} onPress={onPress} label={a11y ?? legend[state]} />
        )}
      </View>

      {/* text block */}
      {state === 'loading' ? null : <View style={{ position: 'absolute', left: 0, top: 30, width: 178, gap: 6 }} accessible={false}>
        <Text accessibilityRole="header" style={[type.heading, { color: c.ink }]} maxFontSizeMultiplier={1.5}>{title}</Text>
        {lines.map((l, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-start' }}>
            {l.why ? <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} /> : null}
            <Text style={[l.why ? type.small : type.label, { flex: 1 }]} maxFontSizeMultiplier={1.5}>{l.text}</Text>
          </View>
        ))}
        {chip ? <View style={{ alignItems: 'flex-start', marginTop: 4 }}><WellChip label={chip} /></View> : null}
      </View>}

      {figLabel ? (
        <Text accessible={false} style={[type.label, { position: 'absolute', right: bleed + 4, bottom: 0, color: c.ink3 }]}>FIG. 1 · {figLabel}</Text>
      ) : null}
    </View>
  );
}

/** Done hub: green dome (the green's one job), ink check and legend. Same size and press feel as the Knob. */
function DoneKnob({ onPress, label }: { onPress?: () => void; label: string }) {
  const ink: ColorValue = c.ink;
  const body = (pressed: boolean) => ({
    width: 80, height: 80, borderRadius: 40, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 2,
    backgroundColor: c.setGreen, backgroundImage: dome.green,
    boxShadow: pressed ? depth.keyDown : depth.dome,
    transform: [{ translateY: pressed ? 1 : 0 }, { scale: pressed ? 0.98 : 1 }],
  });
  const inner = (
    <>
      <Icon name="check" size={20} color={ink} />
      <Text style={[type.label, { color: ink }]} maxFontSizeMultiplier={1.3}>{legend.done}</Text>
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={label} style={body(false)}>{inner}</View>;
  return (
    <Pressable onPress={onPress} onPressIn={() => tick('press')} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => body(pressed)}>
      {inner}
    </Pressable>
  );
}
