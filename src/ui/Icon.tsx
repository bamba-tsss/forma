import { MaterialSymbolsRounded_500Medium } from '@expo-google-fonts/material-symbols-rounded/500Medium';
import { MaterialSymbolsRounded_500Medium_Filled } from '@expo-google-fonts/material-symbols-rounded/500Medium_Filled';
import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { c } from './theme';

/**
 * Material Symbols **Rounded** (the Android 16 / Material 3 Expressive icon style), one icon
 * language for the whole app. `fill` = the solid version, used for the selected tab and emphasis.
 * Names: fonts.google.com/icons (style "Rounded").
 */
export type IconName = AndroidSymbol;

const ROUNDED = { name: 'MaterialSymbolsRounded_500Medium', font: MaterialSymbolsRounded_500Medium };
const ROUNDED_FILLED = { name: 'MaterialSymbolsRounded_500Medium_Filled', font: MaterialSymbolsRounded_500Medium_Filled };

export function Icon({ name, size = 22, color = c.text, fill }: { name: IconName; size?: number; color?: ColorValue; fill?: boolean }) {
  return (
    <SymbolView
      name={{ android: name, web: name }}
      size={size}
      tintColor={color}
      weight={{ ios: 'medium', android: fill ? ROUNDED_FILLED : ROUNDED }}
    />
  );
}
