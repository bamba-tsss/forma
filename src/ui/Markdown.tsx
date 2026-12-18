import { Fragment, type ReactNode } from 'react';
import { Text, View, type ColorValue, type TextStyle } from 'react-native';
import { c, f, sp, type } from './theme';

/**
 * Just enough Markdown for the coach's replies: **bold**, *italic*, `code`, # headings,
 * "- " / "1. " lists and blank-line paragraphs. No dependency, no HTML.
 */

const INLINE = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|_[^_\s][^_]*_|`[^`]+`)/g;

function inline(text: string): ReactNode[] {
  // Nested <Text> inherits the line's color and size; only the emphasis changes.
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (/^(\*\*|__).+\1$/.test(part)) return <Text key={i} style={{ fontFamily: f.medium, color: c.ink }}>{part.slice(2, -2)}</Text>;
    if (/^`.+`$/.test(part)) return <Text key={i} style={{ fontFamily: f.label, fontSize: 14, textTransform: 'uppercase' }}>{part.slice(1, -1)}</Text>;
    if (/^[*_].+[*_]$/.test(part)) return <Text key={i} style={{ color: c.ink2 }}>{part.slice(1, -1)}</Text>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Markdown({ text, style, color = c.ink }: { text: string; style?: TextStyle; color?: ColorValue }) {
  // Forma: Hanken Regular 16/24; **bold** = Hanken Medium; *italic* = ink 2 (no italic file loaded).
  const base: TextStyle = { ...type.body, color, ...style };
  const lines = text.replace(/\r/g, '').split('\n');
  const out: ReactNode[] = [];
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (!line.trim()) {
      out.push(<View key={i} style={{ height: sp(2) }} />);
      return;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      out.push(<Text key={i} selectable style={[base, { fontFamily: f.medium, color: c.ink, fontSize: (base.fontSize ?? 16) + (h[1].length <= 2 ? 2 : 0), marginTop: i ? sp(1) : 0 }]}>{inline(h[2].replace(/\*\*/g, ''))}</Text>);
      return;
    }
    const b = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (b) {
      const indent = Math.min(2, Math.floor(b[1].length / 2));
      const marker = /\d/.test(b[2]) ? b[2].replace(')', '.') : '•';
      out.push(
        <View key={i} style={{ flexDirection: 'row', paddingLeft: indent * sp(4), marginTop: 2 }}>
          <Text style={[base, { width: marker === '•' ? 14 : 22, color: color === c.ink ? c.ink2 : color }]}>{marker}</Text>
          <Text selectable style={[base, { flex: 1 }]}>{inline(b[3])}</Text>
        </View>,
      );
      return;
    }
    out.push(<Text key={i} selectable style={base}>{inline(line)}</Text>);
  });
  return <View>{out}</View>;
}

/** The same text with the Markdown marks removed, for one-line previews. */
export function plain(text: string) {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, '$1$2')
    .replace(/(^|\s)[*_]([^*_\n]+)[*_]/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*•]\s+/gm, '· ');
}
