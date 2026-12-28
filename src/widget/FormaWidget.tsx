import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetRow, WidgetView } from '../logic/widget';
import { c, f } from '../ui/theme';
import { plateSvg } from './plate';

/** Name of the widget in app.json (plugin react-native-android-widget). */
export const WIDGET_NAME = 'FormaTreino';

const PAD = 20;
const ROW = 36;

const Label = ({ text, color = c.ink2 }: { text: string; color?: typeof c.ink | typeof c.ink2 }) => (
  <TextWidget text={text.toUpperCase()} maxLines={1} truncate="END" style={{ fontFamily: f.label, fontSize: 12, letterSpacing: 1, color }} />
);

/** Kicker, title and the lines that fit. Taps open the app. */
function Words({ view, lines, size, width }: { view: WidgetView; lines: number; size: number; width: number }) {
  return (
    <FlexWidget clickAction="OPEN_APP" accessibilityLabel="Abrir o Forma" style={{ width, height: 'wrap_content', flexDirection: 'column' }}>
      <Label text={view.kicker} />
      <TextWidget text={view.title} maxLines={2} truncate="END" style={{ fontFamily: f.light, fontSize: size, color: c.ink, marginTop: 4, marginBottom: 6 }} />
      {view.lines.slice(0, lines).map((l, i) => (
        <TextWidget key={i} text={l} maxLines={i ? 2 : 1} truncate="END" style={{ fontFamily: f.text, fontSize: 14, color: c.ink2, marginBottom: 2 }} />
      ))}
    </FlexWidget>
  );
}

function Row({ row, first }: { row: WidgetRow; first: boolean }) {
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'wrap_content', flexDirection: 'column' }}>
      {first ? null : <FlexWidget style={{ width: 'match_parent', height: 1, backgroundColor: c.seam }} />}
      <FlexWidget style={{ width: 'match_parent', height: ROW - 1, flexDirection: 'row', alignItems: 'center' }}>
        <FlexWidget
          style={row.done
            ? { width: 10, height: 10, borderRadius: 5, marginRight: 12, backgroundColor: c.setGreenMark }
            : { width: 10, height: 10, borderRadius: 5, marginRight: 12, borderWidth: 2, borderColor: c.ink3 }}
        />
        <FlexWidget style={{ flex: 1, height: 'wrap_content' }}>
          <TextWidget text={row.name} maxLines={1} truncate="END" style={{ fontFamily: f.text, fontSize: 15, color: row.done ? c.ink2 : c.ink }} />
        </FlexWidget>
        <Label text={`  ${row.what}`} color={row.done ? c.ink2 : c.ink} />
      </FlexWidget>
    </FlexWidget>
  );
}

/** The next workout on the home screen. `width` / `height` in dp, as the launcher gives them. */
export function FormaWidget({ view, width, height, fontScale = 1 }: { view: WidgetView; width: number; height: number; fontScale?: number }) {
  const { slots } = view;
  const hub = { clickAction: 'OPEN_URI', clickActionData: { uri: view.uri }, accessibilityLabel: view.a11y } as const;
  const root = { width: 'match_parent', height: 'match_parent', backgroundColor: c.ground, borderRadius: 28, overflow: 'hidden' } as const;

  if (width < 250) {
    // Small: words on top, the plate bleeds off the bottom-right corner (its slots all stay in view).
    const top = Math.min(height * 0.5, 84 * fontScale);
    const h = height - top;
    const R = Math.min(width * 0.46, h * 0.54);
    return (
      <FlexWidget style={{ ...root, flexDirection: 'column' }}>
        <FlexWidget style={{ width: 'match_parent', height: top, paddingLeft: PAD, paddingTop: 16, overflow: 'hidden' }}>
          <Words view={view} lines={0} size={24} width={width - PAD - 12} />
        </FlexWidget>
        <SvgWidget {...hub} svg={plateSvg({ w: width, h, cx: width - R * 0.8, cy: h - R * 0.82, R, state: view.state, slots })} style={{ width, height: h }} />
      </FlexWidget>
    );
  }

  const listed = height >= 260 && view.rows.length > 0;
  const head = listed ? Math.max(150, Math.min(190, height * 0.42)) : height;
  const plateW = Math.min(width * 0.46, head * 0.95);
  const R = Math.min(head * (listed ? 0.45 : 0.54), plateW * 0.52);
  const room = Math.max(1, Math.floor((height - head - 16) / ROW));
  const shown = view.rows.length > room ? view.rows.slice(0, Math.max(1, room - 1)) : view.rows;
  const more = view.rows.length - shown.length;
  return (
    <FlexWidget style={{ ...root, flexDirection: 'column' }}>
      <FlexWidget style={{ width: 'match_parent', height: head, flexDirection: 'row', alignItems: 'center' }}>
        <FlexWidget style={{ width: width - plateW, height: 'wrap_content', paddingLeft: PAD }}>
          <Words view={view} lines={head / fontScale >= 130 ? 2 : 1} size={30} width={width - plateW - PAD - 4} />
        </FlexWidget>
        <SvgWidget {...hub} svg={plateSvg({ w: plateW, h: head, cx: plateW - R * 0.82, cy: head / 2, R, state: view.state, slots })} style={{ width: plateW, height: head }} />
      </FlexWidget>
      {listed ? (
        <FlexWidget clickAction="OPEN_APP" accessibilityLabel="Abrir o Forma" style={{ width: 'match_parent', height: 'wrap_content', flexDirection: 'column', paddingHorizontal: PAD }}>
          {shown.map((r, i) => <Row key={i} row={r} first={!i} />)}
          {more > 0 ? (
            <FlexWidget style={{ width: 'match_parent', height: ROW, flexDirection: 'row', alignItems: 'center' }}>
              <TextWidget text={`+ ${more} ${more === 1 ? 'exercício' : 'exercícios'}`} style={{ fontFamily: f.text, fontSize: 14, color: c.ink2 }} />
            </FlexWidget>
          ) : null}
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}
