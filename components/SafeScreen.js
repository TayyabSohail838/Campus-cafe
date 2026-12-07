import { createContext, useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

// The phone's real notch / Dynamic Island and home bar sizes, read once at the very
// top of the app (app/_layout.js) and shared with every screen.
//
// Why not read them on each screen? Each page opens as a "modal" on top of the last
// one, and inside a modal the phone can report different sizes (on iPhone even 0 at
// the top), which put the cafe name behind the Dynamic Island.
const WindowInsetsContext = createContext(null);

// Wraps the whole app in app/_layout.js.
export function WindowInsetsProvider({ children }) {
  const insets = useSafeAreaInsets(); // here, outside every page, the sizes are correct

  // Phones with a notch or Dynamic Island report a big top gap (about 44 to 59 px)
  // that leaves a little empty room under the island. There we use 6 px less, so
  // screens don't start too low. Phones with a plain status bar (40 px or less)
  // keep the whole gap, so nothing ever goes under the clock.
  const top = insets.top > 40 ? insets.top - 6 : insets.top;

  return (
    <WindowInsetsContext.Provider value={{ ...insets, top }}>{children}</WindowInsetsContext.Provider>
  );
}

// Use this instead of useSafeAreaInsets() on screens: { top, bottom, left, right }.
export function useWindowInsets() {
  const fallback = useSafeAreaInsets();
  const shared = useContext(WindowInsetsContext);
  return shared ? shared : fallback;
}

// Keeps a screen's content away from the phone's notch / Dynamic Island at the top
// and the home bar at the bottom, by adding padding of the right size.
// (SafeAreaView is not used: while ScreenReveal scales a page it measured a moving
// position, so the content jumped up and down while the page opened.)
//
// edges: which sides get the padding, for example ['top']. All four sides by default.
export default function SafeScreen({ style, edges = ['top', 'bottom', 'left', 'right'], children }) {
  const insets = useWindowInsets();
  const flat = StyleSheet.flatten(style) || {};

  // The padding the screen already asked for on one side (0 if none).
  function basePadding(side, axis) {
    return flat['padding' + side] ?? flat['padding' + axis] ?? flat.padding ?? 0;
  }

  const safePadding = {};
  if (edges.includes('top')) safePadding.paddingTop = basePadding('Top', 'Vertical') + insets.top;
  if (edges.includes('bottom')) safePadding.paddingBottom = basePadding('Bottom', 'Vertical') + insets.bottom;
  if (edges.includes('left')) safePadding.paddingLeft = basePadding('Left', 'Horizontal') + insets.left;
  if (edges.includes('right')) safePadding.paddingRight = basePadding('Right', 'Horizontal') + insets.right;

  return <View style={[style, safePadding]}>{children}</View>;
}

// A cream fade behind the status bar (clock, battery). Screens whose content scrolls
// right up to the top edge put this last, so the clock stays readable over the
// content that slides under it. pointerEvents 'none': touches go straight through it.
export function StatusBarFade() {
  const insets = useWindowInsets();
  return (
    <LinearGradient
      colors={[COLORS.page, 'rgba(241, 234, 219, 0)']} // page cream to see-through
      style={[fadeStyles.fade, { height: insets.top + 10 }]}
    />
  );
}

const fadeStyles = StyleSheet.create({
  fade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    pointerEvents: 'none',
  },
});
