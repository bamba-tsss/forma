import { MaterialSymbolsRounded_300Light } from '@expo-google-fonts/material-symbols-rounded/300Light';
import { MaterialSymbolsRounded_300Light_Filled } from '@expo-google-fonts/material-symbols-rounded/300Light_Filled';
import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { c } from './theme';

/**
 * Material Symbols **Rounded**, weight 300 (Light), outline. `fill` = the Filled version, kept for
 * two jobs only: the selected tab and the done `check_circle`. Names: fonts.google.com/icons.
 * Both fonts are loaded in src/app/_layout.tsx so a switch to the filled icon never blinks.
 */
export type IconName = AndroidSymbol;

const LIGHT = { name: 'MaterialSymbolsRounded_300Light', font: MaterialSymbolsRounded_300Light };
const LIGHT_FILLED = { name: 'MaterialSymbolsRounded_300Light_Filled', font: MaterialSymbolsRounded_300Light_Filled };

export function Icon({ name, size = 24, color = c.ink, fill }: { name: IconName; size?: number; color?: ColorValue; fill?: boolean }) {
  return (
    <SymbolView
      name={{ android: name, web: name }}
      size={size}
      tintColor={color}
      weight={{ ios: 'light', android: fill ? LIGHT_FILLED : LIGHT }}
    />
  );
}
