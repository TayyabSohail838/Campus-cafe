import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SafeScreen from '../components/SafeScreen';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import Logo from '../components/Logo';
import MenuCard from '../components/MenuCard';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

const CAFE_NAME = 'GCUF Chai Corner';

// Banner colours, picked to match the edges of the banner photos.
const BANNER_BROWN = '#451C18';
const SPECIAL_TAN = '#D6A882';

// The menu items. Each one has an id, a name and a price.
// Only some items have details, so the others show "No details yet".
const MENU_ITEMS = [
  { id: '1', name: 'Chai', price: 60, category: 'Tea', details: 'Strong doodh patti, slow brewed', imageKey: 'chai', image: require('../assets/images/chai.jpg') },
  { id: '5', name: 'Zinger Burger', price: 350, category: 'Fast Food', imageKey: 'zinger', image: require('../assets/images/zinger.jpg') },
  { id: '3', name: 'Sandwich', price: 250, category: 'Fast Food', details: 'Grilled, served with fries and ketchup', imageKey: 'sandwich', image: require('../assets/images/sandwich2.jpg') },
  { id: '4', name: 'Chicken Biryani', price: 300, category: 'Meals', details: 'Spicy Sindhi style with raita', imageKey: 'biryani', image: require('../assets/images/biryani.jpg') },
  { id: '2', name: 'Samosa', price: 50, category: 'Snacks', imageKey: 'samosa', image: require('../assets/images/samosa.jpg') },
];
// To check the empty screen, use this line instead of the array above:
// const MENU_ITEMS = [];

// The category chips above the menu.
const CATEGORIES = [
  { name: 'All', icon: 'grid-outline' },
  { name: 'Tea', icon: 'cafe-outline' },
  { name: 'Snacks', icon: 'pizza-outline' },
  { name: 'Meals', icon: 'restaurant-outline' },
  { name: 'Fast Food', icon: 'fast-food-outline' },
];

// The slides of the swipeable featured banner (our coffee drinks).
// require() adds the photo from the assets folder into the app.
// imageKey names the photo used on the details and cart screens (see constants/images.js).
const BANNERS = [
  { id: 'b1', label: 'FEATURED', title: 'Caramel Latte', subtitle: 'Slow brewed. Rich flavour.', description: 'Smooth espresso with steamed milk and caramel syrup. Perfectly balanced and rich.', price: 280, imageKey: 'caramel-latte', image: require('../assets/images/caramel.jpg') },
  { id: 'b2', label: 'MORNING FAVOURITE', title: 'Vanilla Latte', subtitle: 'Smooth vanilla with espresso.', description: 'Espresso with steamed milk and sweet vanilla. Light, creamy and calm.', price: 260, imageKey: 'vanilla-latte', image: require('../assets/images/vanilla-banner.jpg') }, // a copy with extra background on the left, so the cup sits in the middle of the visible photo
  { id: 'b3', label: 'STUDENT PICK', title: 'Chocolate Mocha', subtitle: 'Iced mocha with chocolate swirls.', description: 'Espresso, dark chocolate and cold milk, poured over ice.', price: 300, imageKey: 'mocha', image: require('../assets/images/chocolate-mocha.jpg') },
  { id: 'b5', label: 'CLASSIC', title: 'Cappuccino', subtitle: 'Bold espresso, thick foam.', description: 'Espresso with steamed milk and a thick layer of foam, dusted with cocoa.', price: 250, imageKey: 'cappuccino', image: require('../assets/images/cappuccino.jpg') },
  { id: 'b4', label: 'NEW', title: 'Hazelnut Cold Brew', subtitle: 'Nutty, smooth and chilled.', description: 'Coffee steeped cold for 12 hours with a hint of hazelnut, served over ice.', price: 320, imageKey: 'cold-brew', image: require('../assets/images/hazelnut-cold-brew.jpg') },
];

export default function HomeScreen() {
  // The first name sent from the Sign Up screen (empty after a normal login).
  const { name } = useLocalSearchParams();

  // The shared cart (also used by the Item Details and My Cart screens).
  const { cartCount, cartTotal, addToCart, clearCart } = useCart();

  // The order: how many items were tapped and their total price.
  const [itemCount, setItemCount] = useState(0);
  const [total, setTotal] = useState(0);
  // Which category chip is selected, and which banner slide is showing.
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSlide, setActiveSlide] = useState(0);
  // How wide the banner area is; measured once it appears on screen.
  const [bannerWidth, setBannerWidth] = useState(0);

  // Only show the items of the selected category ("All" shows everything).
  const shownItems =
    selectedCategory === 'All'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  // When the cart changes on another screen (Item Details or My Cart),
  // copy its count and total here, so the order bar always matches the cart.
  useEffect(() => {
    setItemCount(cartCount);
    setTotal(cartTotal);
  }, [cartCount, cartTotal]);

  // Runs when a card is tapped: add that item to the order.
  function handleAddItem(item) {
    setItemCount(itemCount + 1);
    setTotal(total + item.price);
    addToCart({ id: item.id, name: item.name, price: item.price, quantity: 1, imageKey: item.imageKey });
  }

  // Runs when Clear Order is tapped: put both back to zero.
  function handleClear() {
    setItemCount(0);
    setTotal(0);
    clearCart();
  }

  // Runs when a card's photo is tapped: open the Item Details screen.
  // Screens can only send text, so each value is passed as a "param".
  function handleOpenItem(item) {
    router.push({
      pathname: '/details',
      params: {
        id: item.id,
        name: item.name,
        price: item.price,
        details: item.details ? item.details : '',
        category: item.category,
        imageKey: item.imageKey ? item.imageKey : '',
      },
    });
  }

  // Runs when Order Now is tapped on a banner: open that drink's details.
  function handleOpenBanner(banner) {
    handleOpenItem({
      id: banner.id,
      name: banner.title,
      price: banner.price,
      details: banner.description,
      category: 'Coffee',
      imageKey: banner.imageKey,
    });
  }

  // Runs when a category chip is tapped.
  function handleCategoryPress(name) {
    setSelectedCategory(name);
  }

  // Runs when the banner area is drawn: save its width, so each slide fills it exactly.
  function handleBannerLayout(event) {
    setBannerWidth(event.nativeEvent.layout.width);
  }

  // Runs when the banner stops after a swipe: work out which slide is showing.
  function handleBannerScroll(event) {
    const scrollX = event.nativeEvent.contentOffset.x;
    setActiveSlide(Math.round(scrollX / bannerWidth));
  }

  // Buy 1 Get 1 Free: two iced coffees for the price of one.
  function handleSpecialOrder() {
    addToCart({
      id: 'special',
      name: 'Iced Coffee',
      price: 270,
      quantity: 1,
      size: 'Buy 1 Get 1 Free (2 cups)',
      imageKey: 'iced-coffee',
    });
  }

  // Pick a greeting from the time of day.
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Everything above the list: logo, greeting, banner, chips and the item count.
  const listHeader = (
    <View>
      <View style={styles.topBar}>
        <Logo />
        <View style={styles.avatar}>
          <Ionicons name="person" size={22} color={COLORS.cream} />
        </View>
      </View>

      {/* "Good Morning, Student" on one line, with a small sun after it */}
      <View style={styles.greetingRow}>
        <Text style={styles.greeting}>
          {greeting}, {name ? name : 'Student'}
        </Text>
        <Ionicons name="sunny-outline" size={22} color={COLORS.caramel} style={styles.sun} />
      </View>
      <Text style={styles.subtitle}>What would you like to eat today at {CAFE_NAME}?</Text>

      {/* Swipeable banner: pagingEnabled makes it stop on one slide at a time */}
      <View>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleBannerScroll}
          onLayout={handleBannerLayout}
          style={styles.bannerScroll}
          contentContainerStyle={styles.bannerScrollContent}
        >
          {BANNERS.map((banner) => (
            // The outer View draws the shadow, the inner View clips the photo to the round corners.
            <View key={banner.id} style={[styles.bannerShadow, { width: bannerWidth }]}>
              <View style={styles.banner}>
                <LinearGradient
                  colors={['#64312A', BANNER_BROWN]}
                  locations={[0, 0.42]} // reach the photo's brown where the photo starts
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
                <Image source={banner.image} style={styles.bannerImage} />
                {/* Fades the left edge of the photo into the brown, so it blends in */}
                <LinearGradient
                  colors={[BANNER_BROWN, 'rgba(69, 28, 24, 0)']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.bannerFade}
                />
                <View style={styles.bannerText}>
                  <Text style={styles.bannerLabel}>{banner.label}</Text>
                  <Text style={styles.bannerTitle}>{banner.title}</Text>
                  <Text style={styles.bannerSub}>{banner.subtitle}</Text>
                  <Pressable
                    onPress={() => handleOpenBanner(banner)}
                    style={({ pressed }) => [styles.orderNow, pressed && styles.buttonPressed]}
                  >
                    <Text style={styles.orderNowText}>Order Now · Rs. {banner.price}</Text>
                    <Ionicons name="arrow-forward" size={15} color={COLORS.brown} />
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* One dot per slide; the active one is long and caramel coloured */}
        <View style={styles.dots}>
          {BANNERS.map((banner, index) => (
            <View key={banner.id} style={[styles.dot, index === activeSlide && styles.dotActive]} />
          ))}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((category) => {
          const isSelected = category.name === selectedCategory;
          return (
            <Pressable
              key={category.name}
              onPress={() => handleCategoryPress(category.name)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Ionicons
                name={category.icon}
                size={15}
                color={isSelected ? COLORS.cream : COLORS.brown}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {category.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Our Menu</Text>
        <Text style={styles.count}>
          {shownItems.length} {shownItems.length === 1 ? 'item' : 'items'} on the menu
        </Text>
      </View>
    </View>
  );

  // Shown by the FlatList when there are no items.
  const emptyMessage = (
    <View style={styles.empty}>
      <Ionicons name="fast-food-outline" size={48} color={COLORS.muted} />
      <Text style={styles.emptyText}>No items found</Text>
    </View>
  );

  // Below the list: the Today's Special offer.
  const listFooter = (
    <View style={styles.specialShadow}>
      <View style={styles.special}>
        <LinearGradient
          colors={['#EED3B6', SPECIAL_TAN]}
          locations={[0, 0.4]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <Image source={require('../assets/images/iced-coffee-wide.jpg')} style={styles.specialImage} />
        <LinearGradient
          colors={[SPECIAL_TAN, 'rgba(214, 168, 130, 0)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.specialFade}
        />
        <View style={styles.bannerText}>
          <Text style={styles.specialLabel}>TODAY'S SPECIAL</Text>
          <Text style={styles.specialTitle}>Buy 1 Get 1 Free</Text>
          <Text style={styles.specialSub}>On Iced Coffee, Rs. 270</Text>
          <Pressable
            onPress={handleSpecialOrder}
            style={({ pressed }) => [styles.specialButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.specialButtonText}>Order Now</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.cream} />
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeScreen style={styles.screen} edges={['top']}>
      <FlatList
        data={shownItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyMessage}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <MenuCard
            name={item.name}
            price={item.price}
            details={item.details}
            image={item.image}
            onPress={() => handleAddItem(item)}
            onOpen={() => handleOpenItem(item)}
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

      <BottomTabs active="Home" />
    </SafeScreen>
  );
}

const BANNER_HEIGHT = 160; // the sliding banners at the top
const SPECIAL_HEIGHT = 180; // the "Today's Special" card

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page, // deeper cream, so the raised cards stand out
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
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
    boxShadow: SHADOWS.photo,
  },
  greeting: {
    flexShrink: 1, // a long name wraps instead of pushing the sun off the screen
    fontFamily: FONTS.heading,
    fontSize: 26,
    color: COLORS.text,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  sun: {
    marginLeft: 8,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  bannerScroll: {
    marginTop: 12,
    marginBottom: -12, // pull the chips back up over the shadow space
  },
  bannerScrollContent: {
    paddingBottom: 30, // room for the shadow under the banner
  },
  bannerShadow: {
    borderRadius: 26,
    // a soft, deep shadow makes the card float above the page
    boxShadow: '0px 5px 3px rgba(40, 20, 15, 0.35), 0px 10px 12px rgba(40, 20, 15, 0.22)', // dark bottom edge + soft shadow (fits in the 30 px below)
  },
  banner: {
    height: BANNER_HEIGHT,
    borderRadius: 26,
    overflow: 'hidden', // clip the photo to the rounded corners
    justifyContent: 'center',
    // no padding here: on iPhone, padding made the photo's % sizes smaller than the
    // banner and left an empty strip under it. The text gets the padding instead.
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '58%',
    height: BANNER_HEIGHT * 1.15, // a bit taller than the banner, so moving it up leaves no gap at the bottom
    // slide the photo a little right (away from the text) and a little up
    transform: [{ translateX: 24 }, { translateY: -12 }],
  },
  bannerFade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '42%', // starts where the photo starts
    width: '28%',
    transform: [{ translateX: 24 }], // moves with the photo
  },
  bannerText: {
    width: '62%',
    paddingHorizontal: 20, // space between the text and the banner's left edge
  },
  bannerLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.caramel,
  },
  bannerTitle: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    lineHeight: 32,
    color: COLORS.cream,
    marginTop: 6,
  },
  bannerSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.cream,
    opacity: 0.85,
    marginTop: 2,
  },
  orderNow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#F2C48D', // soft caramel button
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 10,
    boxShadow: '0px 3px 2px rgba(0, 0, 0, 0.3), 0px 8px 12px rgba(0, 0, 0, 0.22)',
  },
  orderNowText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.brown,
    marginRight: 6,
  },
  buttonPressed: {
    transform: [{ scale: 0.96 }], // shrink a little while pressed
  },
  dots: {
    position: 'absolute', // sit on top of the banner, near its bottom
    bottom: 26, // the banner's bottom edge is 18 px up (30 px shadow space - 12 px margin), so 8 px above it
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.cream,
    opacity: 0.6,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.caramel,
    opacity: 1,
  },
  chips: {
    paddingTop: 12,
    paddingBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    boxShadow: SHADOWS.small,
  },
  chipSelected: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
    boxShadow: SHADOWS.button,
  },
  chipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.brown,
    marginLeft: 6,
  },
  chipTextSelected: {
    color: COLORS.cream,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 12,
    marginBottom: 12,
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
  specialShadow: {
    borderRadius: 26,
    marginTop: 4,
    marginBottom: 8,
    boxShadow: '0px 5px 3px rgba(90, 55, 30, 0.35), 0px 14px 22px rgba(90, 55, 30, 0.25)',
  },
  special: {
    height: SPECIAL_HEIGHT,
    borderRadius: 26,
    overflow: 'hidden',
    justifyContent: 'center',
    // no padding: same reason as the banner above
  },
  specialImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '60%',
    height: SPECIAL_HEIGHT, // exact height: the photo always fills the card top to bottom
  },
  specialFade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '40%',
    width: '28%',
  },
  specialLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.cream,
  },
  specialTitle: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    lineHeight: 32,
    color: COLORS.brown,
    marginTop: 6,
  },
  specialSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.brown,
    opacity: 0.8,
  },
  specialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.brown,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 16,
    marginTop: 14,
    boxShadow: '0px 3px 2px rgba(0, 0, 0, 0.3), 0px 8px 12px rgba(0, 0, 0, 0.22)',
  },
  specialButtonText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.cream,
    marginRight: 6,
  },
  orderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.brown,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginHorizontal: 16,
    marginBottom: 10,
    boxShadow: SHADOWS.button,
  },
  orderItems: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.cream,
    opacity: 0.85,
  },
  orderTotal: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    color: COLORS.cream,
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    paddingVertical: 9,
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
