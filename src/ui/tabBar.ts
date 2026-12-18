import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Height of the floating tab bar above the bottom inset: 64 dp coach button + 10 dp gap below. */
export const TAB_BAR_HEIGHT = 74;

/**
 * Space a tab screen leaves at its bottom so its last item can scroll above the floating bar.
 * The bar floats over the content (no background of its own), so every tab screen pads by this.
 * While the keyboard is open the bar is covered anyway, so the space drops to 0.
 */
export function useTabBarSpace(extra = 16) {
  const insets = useSafeAreaInsets();
  const [kb, setKb] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setKb(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setKb(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return kb ? 0 : insets.bottom + TAB_BAR_HEIGHT + extra;
}
