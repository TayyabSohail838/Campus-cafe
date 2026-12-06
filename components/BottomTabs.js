import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS } from '../constants/theme';

// The tabs at the bottom of the screen. Each one opens its screen. The cart tab shows how many items are in the cart.
// path is the screen each tab opens (null = no screen yet).
const TABS = [
  { name: 'Home', icon: 'home', path: '/' },
  { name: 'Explore', icon: 'search-outline', path: '/explore' },
  { name: 'Favourites', icon: 'heart-outline', path: '/favourites' },
  { name: 'My Cart', icon: 'cart-outline', path: '/cart' },
  { name: 'Profile', icon: 'person-outline', path: '/profile' },
];

export default function BottomTabs({ active = 'Home' }) {
  // insets.bottom is the space taken by the phone's home bar
  const insets = useSafeAreaInsets();
  const { cartCount } = useCart();

  function handleTabPress(tab) {
    if (tab.path && tab.name !== active) {
      router.navigate(tab.path);
    }
  }

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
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
