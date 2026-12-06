import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../components/Logo';
import { COLORS, FONTS } from '../constants/theme';

const CAFE_NAME = 'GCUF Chai Corner';

// The five menu items. Each one has an id, a name and a price.
const MENU_ITEMS = [
  { id: '1', name: 'Chai', price: 60 },
  { id: '2', name: 'Samosa', price: 50 },
  { id: '3', name: 'Sandwich', price: 250 },
  { id: '4', name: 'Chicken Biryani', price: 300 },
  { id: '5', name: 'Zinger Burger', price: 350 },
];
// To check the empty screen, use this line instead of the array above:
// const MENU_ITEMS = [];

export default function HomeScreen() {
  // Pick a greeting from the time of day.
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Everything above the list: logo, greeting, banner and the item count.
  const listHeader = (
    <View>
      <View style={styles.topBar}>
        <Logo />
        <View style={styles.avatar}>
          <Ionicons name="person" size={22} color={COLORS.cream} />
        </View>
      </View>

      <Text style={styles.greeting}>{greeting},</Text>
      <View style={styles.greetingRow}>
        <Text style={styles.greeting}>Student</Text>
        <Ionicons name="sunny-outline" size={26} color={COLORS.caramel} style={styles.sun} />
      </View>
      <Text style={styles.subtitle}>What would you like to eat today at {CAFE_NAME}?</Text>

      <View style={styles.banner}>
        <View style={styles.bannerText}>
          <Text style={styles.bannerLabel}>TODAY'S SPECIAL</Text>
          <Text style={styles.bannerTitle}>Chicken Biryani</Text>
          <Text style={styles.bannerSub}>Slow cooked. Full of flavour.</Text>
          <View style={styles.bannerPrice}>
            <Text style={styles.bannerPriceText}>Rs. 300</Text>
          </View>
        </View>
        <View style={styles.bannerCircle}>
          <Ionicons name="restaurant" size={46} color={COLORS.brown} />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Our Menu</Text>
        <Text style={styles.count}>{MENU_ITEMS.length} items on the menu</Text>
      </View>
    </View>
  );

  // Shown by the FlatList when MENU_ITEMS is empty.
  const emptyMessage = (
    <View style={styles.empty}>
      <Ionicons name="fast-food-outline" size={48} color={COLORS.muted} />
      <Text style={styles.emptyText}>No items found</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyMessage}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.simpleCard}>
            <Text style={styles.simpleName}>{item.name}</Text>
            <Text style={styles.simplePrice}>Rs. {item.price}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.cream,
  },
  greeting: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.text,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sun: {
    marginLeft: 8,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brown,
    borderRadius: 24,
    padding: 20,
    marginTop: 20,
    // raised "3D" look: a darker bottom edge plus a soft shadow
    borderBottomWidth: 5,
    borderBottomColor: COLORS.brownDark,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  bannerText: {
    flex: 1,
  },
  bannerLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.caramel,
  },
  bannerTitle: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    color: COLORS.cream,
    marginTop: 6,
  },
  bannerSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.cream,
    opacity: 0.8,
    marginTop: 2,
  },
  bannerPrice: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.caramel,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  bannerPriceText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    color: COLORS.brown,
  },
  bannerCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.caramel,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 28,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    color: COLORS.text,
  },
  count: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.muted,
  },
  simpleCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  simpleName: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.text,
  },
  simplePrice: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    color: COLORS.brown,
    marginTop: 6,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontFamily: FONTS.headingSemi,
    fontSize: 18,
    color: COLORS.muted,
    marginTop: 10,
  },
});
