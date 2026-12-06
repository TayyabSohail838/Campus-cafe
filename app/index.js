import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../components/Logo';
import MenuCard from '../components/MenuCard';
import { COLORS, FONTS } from '../constants/theme';

const CAFE_NAME = 'GCUF Chai Corner';

// The five menu items. Each one has an id, a name and a price.
// Only some items have details, so the others show "No details yet".
const MENU_ITEMS = [
  { id: '1', name: 'Chai', price: 60, details: 'Strong doodh patti, slow brewed' },
  { id: '2', name: 'Samosa', price: 50 },
  { id: '3', name: 'Sandwich', price: 250, details: 'Grilled with cheese and green chutney' },
  { id: '4', name: 'Chicken Biryani', price: 300, details: 'Spicy Sindhi style with raita' },
  { id: '5', name: 'Zinger Burger', price: 350 },
];
// To check the empty screen, use this line instead of the array above:
// const MENU_ITEMS = [];

export default function HomeScreen() {
  // The order: how many items were tapped and their total price.
  const [itemCount, setItemCount] = useState(0);
  const [total, setTotal] = useState(0);

  // Runs when a card is tapped: add that item to the order.
  function handleAddItem(item) {
    setItemCount(itemCount + 1);
    setTotal(total + item.price);
  }

  // Runs when Clear Order is tapped: put both back to zero.
  function handleClear() {
    setItemCount(0);
    setTotal(0);
  }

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
          <MenuCard
            name={item.name}
            price={item.price}
            details={item.details}
            image={item.image}
            onPress={() => handleAddItem(item)}
          />
        )}
      />

      {/* The order bar below the list */}
      <View style={styles.orderBar}>
        <View>
          <Text style={styles.orderItems}>Items: {itemCount}</Text>
          <Text style={styles.orderTotal}>Total: Rs. {total}</Text>
        </View>
        <Pressable
          onPress={handleClear}
          style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed]}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.brown} />
          <Text style={styles.clearText}>Clear Order</Text>
        </Pressable>
      </View>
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
  orderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.brown,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginBottom: 8,
    // raised "3D" look, same idea as the banner
    borderBottomWidth: 5,
    borderBottomColor: COLORS.brownDark,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  orderItems: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.cream,
    opacity: 0.85,
  },
  orderTotal: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    color: COLORS.cream,
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.caramel,
  },
  clearButtonPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 1,
  },
  clearText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.brown,
    marginLeft: 6,
  },
});
