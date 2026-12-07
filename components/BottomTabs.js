import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useWindowInsets } from './SafeScreen';
import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import { closeTopScreenThen } from './ScreenReveal';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS } from '../constants/theme';

// The tabs at the bottom of the screen. Each one opens its screen. The cart tab shows how many items are in the cart.
// path is the screen each tab opens, screen is that screen's file name in app/.
const TABS = [
  { name: 'Home', icon: 'home', path: '/', screen: 'index' },
  { name: 'Explore', icon: 'search-outline', path: '/explore', screen: 'explore' },
  { name: 'Favourites', icon: 'heart-outline', path: '/favourites', screen: 'favourites' },
  { name: 'My Cart', icon: 'cart-outline', path: '/cart', screen: 'cart' },
  { name: 'Profile', icon: 'person-outline', path: '/profile', screen: 'profile' },
];

export default function BottomTabs({ active = 'Home' }) {
  // insets.bottom is the space taken by the phone's home bar
  const insets = useWindowInsets();
  const { cartCount } = useCart();

  // Space under the tab labels. The home bar is a thin line at the very bottom, so the
  // labels may sit a little into its area: 14 less than its full height, but never
  // less than 8 (phones with no home bar get 8).
  const bottomSpace = Math.max(insets.bottom - 14, 8);

  const navigation = useNavigation();

  function handleTabPress(tab) {
    if (tab.name === active) return; // already on this tab

    // Is the tab's screen already open underneath this one? Then this tap goes back
    // to it, so shrink this screen back into the spot it opened from first (the same
    // animation as the back button), and only then go to the tab.
    const openRoutes = navigation.getState().routes; // the screens in the stack, oldest first
    const isUnderneath = openRoutes.some((route) => route.name === tab.screen);
    if (isUnderneath) {
      closeTopScreenThen(() => router.dismissTo(tab.path)); // dismissTo: close screens down to that one
    } else {
      router.navigate(tab.path); // a new screen: it opens from the tapped tab
    }
  }

  return (
    <View style={[styles.bar, { paddingBottom: bottomSpace }]}>
      {TABS.map((tab) => {
        const isActive = tab.name === active;
        return (
          <Pressable key={tab.name} style={styles.tab} onPress={() => handleTabPress(tab)}>
            <View>
              {/* the active tab shows the filled version of its icon */}
              <Ionicons
                name={isActive ? tab.icon.replace('-outline', '') : tab.icon}
                size={22}
                color={isActive ? COLORS.brown : COLORS.muted}
              />
              {tab.name === 'My Cart' && cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    paddingTop: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: '0px -4px 14px rgba(75, 46, 43, 0.14), inset 0px 1px 1px rgba(255, 255, 255, 1)', // shadow above, light on the top edge
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  label: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 3,
  },
  labelActive: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.brown,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.caramel,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
    color: COLORS.brown,
  },
});
