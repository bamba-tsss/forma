import { Text, View, type ColorValue } from 'react-native';
import { Well } from './kit';
import { c, type } from './theme';

/**
 * Corpo: ink bars in a well. Last bar is the strongest (ink, or `color` when set); the rest are ink 3.
 * `marks` lights an alert LED dot above a bar (night pain, red flags) — index into `values`.
 * Presentational and `accessible={false}`: the screen's hero line carries the summary.
 * `min`/`max` fix the scale (back pain: 0 and 10); otherwise it follows the data (bars never under 20 %).
 */
export function TrendStrip({ values, color, marks = [], height = 80, min, max, highlight, startLabel, endLabel, middleLabel, caption, strongFrom }: {
  /** One bar per value; null = a day with no reading (a gap). */
  values: (number | null)[];
  /** Colour of the last bar (e.g. `c.back`). Default ink. */
  color?: ColorValue;
  /** Indexes that get an alert LED above the bar. */
  marks?: number[];
  height?: number;
  min?: number;
  max?: number;
  /** Bars at or above this value are drawn ink instead of ink 3 (back pain ≥ 5). */
  highlight?: number;
  startLabel?: string;
  middleLabel?: string;
  endLabel?: string;
  /** `FIG. 5 · PESO`, right-aligned under the captions. */
  caption?: string;
  /** Bars from this index on use the strong colour (default: the last one only). */
  strongFrom?: number;
}) {
  const real = values.filter((v): v is number => v != null);
  const lo = min ?? (real.length ? Math.min(...real) : 0);
  const hi = max ?? (real.length ? Math.max(...real) : 1);
  const span = hi - lo || 1;
  const pad = 8;
  const inner = height - pad * 2 - 8; // room above the tallest bar for an LED
  const strong = strongFrom ?? values.length - 1;
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ gap: 6 }}>
      <Well style={{ height, paddingHorizontal: pad, paddingVertical: pad, flexDirection: 'row', alignItems: 'flex-end', gap: 3 }}>
        {values.map((v, i) => {
          const frac = v == null ? 0 : min != null || max != null ? (v - lo) / span : 0.2 + 0.8 * ((v - lo) / span);
          const h = v == null ? 3 : Math.max(3, Math.round(inner * Math.min(1, Math.max(0, frac))));
          const hot = v != null && highlight != null && v >= highlight;
          const bg: ColorValue = v == null ? c.seam : i >= strong ? (color ?? c.ink) : hot ? c.ink : c.ink3;
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
              {marks.includes(i) ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.alert, marginBottom: 3 }} /> : null}
              <View style={{ width: '100%', height: h, borderRadius: 2, backgroundColor: bg }} />
            </View>
          );
        })}
      </Well>
      {startLabel || middleLabel || endLabel ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Text style={type.label} maxFontSizeMultiplier={2}>{startLabel}</Text>
          {middleLabel ? <Text style={[type.label, { flexShrink: 1, textAlign: 'center' }]} maxFontSizeMultiplier={2}>{middleLabel}</Text> : null}
          <Text style={type.label} maxFontSizeMultiplier={2}>{endLabel}</Text>
        </View>
      ) : null}
      {caption ? <Text style={[type.label, { color: c.ink3, textAlign: 'right' }]} maxFontSizeMultiplier={2}>{caption}</Text> : null}
    </View>
  );
}
