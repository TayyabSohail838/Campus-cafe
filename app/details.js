import { useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { goBackAnimated } from '../components/ScreenReveal';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// Colours of the top area when the item has no wide photo: light on the left, tan on the right.
const HERO_LIGHT = '#EFE3D3';
const HERO_TAN = '#CDB095';

// Sizes: drinks come in cups, food in portions. extra is added to the price.
const DRINK_SIZES = [
  { short: 'S', name: 'Small', label: '250 ml', extra: 0 },
  { short: 'M', name: 'Medium', label: '300 ml', extra: 40 },
  { short: 'L', name: 'Large', label: '450 ml', extra: 80 },
];
const FOOD_SIZES = [
  { short: 'R', name: 'Regular', label: '1 serving', extra: 0 },
  { short: 'L', name: 'Large', label: '1.5 serving', extra: 100 },
];

// Add-ons for each kind of item.
const ADDONS = {
  Coffee: [
    { name: 'Extra Shot', price: 30, icon: 'cafe' },
    { name: 'Oat Milk', price: 40, icon: 'water' },
    { name: 'Vanilla Syrup', price: 25, icon: 'flask' },
  ],
  Tea: [
    { name: 'Extra Milk', price: 20, icon: 'water' },
    { name: 'Pistachio Topping', price: 40, icon: 'leaf' },
    { name: 'Rusk on the Side', price: 30, icon: 'nutrition' },
  ],
  // Green Tea has its own add-ons, because milk does not go with it.
  'Green Tea': [
    { name: 'Honey', price: 20, icon: 'water' },
    { name: 'Lemon Slice', price: 10, icon: 'leaf' },
    { name: 'Fresh Mint', price: 15, icon: 'leaf-outline' },
  ],
  Fries: [
    { name: 'Extra Ketchup', price: 10, icon: 'water' },
    { name: 'Cheese Sauce', price: 40, icon: 'pizza' },
    { name: 'Masala Sprinkle', price: 15, icon: 'flame' },
  ],
  Food: [
    { name: 'Extra Cheese', price: 50, icon: 'pizza' },
    { name: 'Extra Sauce', price: 20, icon: 'flame' },
    { name: 'Cold Drink', price: 80, icon: 'snow-outline' },
  ],
};

export default function DetailsScreen() {
  // The item sent from the menu. Everything arrives as text, so the price is turned back into a number.
  const params = useLocalSearchParams();
  const basePrice = Number(params.price);
  const photo = IMAGES[params.imageKey]; // undefined when the item has no photo yet

  const isDrink = params.category === 'Coffee' || params.category === 'Tea';
  const sizes = isDrink ? DRINK_SIZES : FOOD_SIZES;
  // Use the item's own add-ons if it has some (Green Tea), otherwise the ones for its kind.
  let addons = isDrink ? ADDONS[params.category] : ADDONS.Food;
  if (ADDONS[params.name]) {
    addons = ADDONS[params.name];
  }

  const insets = useWindowInsets();
  const { addToCart, toggleFavourite, isFavourite } = useCart();

  // What the student picks on this screen.
  const [sizeIndex, setSizeIndex] = useState(0);
  const [chosenAddons, setChosenAddons] = useState([]); // names of the ticked add-ons
  const [quantity, setQuantity] = useState(1);

  // How big the photo is drawn for each size: the smallest size is a smaller photo,
  // the largest size a bigger one. The wide cover photo only zooms in (1 to 1.18),
  // so its edges never show; the round plate goes from 0.8 to 1.15.
  const hasCover = photo && photo.cover;
  function getPhotoScale(index) {
    const step = index / (sizes.length - 1); // 0 for the first size, 1 for the last
    return hasCover ? 1 + step * 0.18 : 0.8 + step * 0.35;
  }
  // An Animated.Value can change smoothly over time; it starts at the first size.
  const photoScale = useRef(new Animated.Value(getPhotoScale(0))).current;

  // Price of one item = base price + size extra + ticked add-ons.
  let unitPrice = basePrice + sizes[sizeIndex].extra;
  addons.forEach((addon) => {
    if (chosenAddons.includes(addon.name)) {
      unitPrice = unitPrice + addon.price;
    }
  });
  const totalPrice = unitPrice * quantity;

  function handleBack() {
    goBackAnimated(); // shrinks this screen away, then goes back
  }

  // Heart this item, so it appears on the Favourites screen.
  function handleToggleFavourite() {
    toggleFavourite({
      id: params.id,
      name: params.name,
      price: basePrice,
      details: params.details,
      category: params.category,
      imageKey: params.imageKey,
    });
  }

  function handleSizePress(index) {
    setSizeIndex(index);
    // Grow or shrink the photo to the new size, with a small bounce.
    Animated.spring(photoScale, {
      toValue: getPhotoScale(index),
      friction: 5,
      useNativeDriver: Platform.OS !== 'web', // the browser cannot use the native driver
    }).start();
  }

  // Tick or untick an add-on.
  function handleToggleAddon(name) {
    if (chosenAddons.includes(name)) {
      setChosenAddons(chosenAddons.filter((addonName) => addonName !== name));
    } else {
      setChosenAddons([...chosenAddons, name]);
    }
  }

  function handleDecrease() {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  }

  function handleIncrease() {
    setQuantity(quantity + 1);
  }

  // Put the item in the shared cart, then open My Cart.
  function handleAddToCart() {
    addToCart({
      id: params.id,
      name: params.name,
      price: unitPrice,
      quantity: quantity,
      size: sizes[sizeIndex].name,
      addons: chosenAddons,
      imageKey: params.imageKey,
    });
    // push (not replace): the cart opens on top of this page, so the circle can grow
    // from the Add to Cart button with this page still visible around it.
    // The cart's back button comes back here.
    router.push('/cart');
  }

  // Height of the top photo area (plus the space for the phone's status bar).
  const heroHeight = 310 + insets.top;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Top area: the photo, with the name and description on the left */}
        <View style={[styles.hero, { height: heroHeight }]}>
          {photo && photo.cover ? (
            <>
              {/* A wide photo covers the whole area */}
              <Animated.Image
                source={photo.cover}
                style={[
                  styles.coverImage,
                  { height: heroHeight - 24 }, // stop above the cream sheet
                  { transform: [{ scale: photoScale }] },
                ]}
                resizeMode="cover"
              />
              {/* Light at the left edge so the dark text is easy to read */}
              <LinearGradient
                colors={['rgba(239, 227, 211, 0.55)', 'rgba(239, 227, 211, 0)']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 0.6, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
            </>
          ) : (
            <>
              {/* No wide photo: light-to-tan background with a round photo "plate" */}
              <LinearGradient
                colors={[HERO_LIGHT, HERO_TAN]}
                start={{ x: 0, y: 0.3 }}
                end={{ x: 1, y: 0.7 }}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View
                style={[styles.plate, { top: insets.top + 70, transform: [{ scale: photoScale }] }]}
              >
                {photo ? (
                  <Image source={photo.source} style={styles.plateImage} />
                ) : (
                  <Ionicons name="restaurant-outline" size={64} color={COLORS.brown} />
                )}
              </Animated.View>
            </>
          )}

          <View style={[styles.topButtons, { top: insets.top + 12 }]}>
            <Pressable onPress={handleBack} style={styles.backButton}>
              <Ionicons name="chevron-back" size={22} color={COLORS.brown} />
            </Pressable>
            <Pressable onPress={handleToggleFavourite} style={styles.heartButton}>
              <Ionicons
                name={isFavourite(params.id) ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavourite(params.id) ? '#E0483E' : '#FFFFFF'}
              />
            </Pressable>
          </View>

          <View style={[styles.heroText, { top: insets.top + 64 }]}>
            <Text style={styles.label}>•  POPULAR</Text>
            <Text style={styles.title}>{params.name}</Text>
            <Text style={styles.description}>
              {params.details ? params.details : 'No details yet'}
            </Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color="#E8A33D" />
              <Text style={styles.ratingText}>4.8 Campus favourite</Text>
            </View>
          </View>
        </View>

        {/* Cream sheet that overlaps the photo with rounded top corners */}
        <View style={styles.sheet}>
          <View style={styles.sizeRow}>
            <Text style={styles.sizeTitle}>SIZE</Text>
            {sizes.map((size, index) => {
              const isSelected = index === sizeIndex;
              return (
                <Pressable
                  key={size.short}
                  onPress={() => handleSizePress(index)}
                  style={[styles.sizeBox, isSelected && styles.sizeBoxSelected]}
                >
                  <Text style={styles.sizeShort}>{size.short}</Text>
                  <Text style={styles.sizeLabel}>{size.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.divider} />

          <Text style={styles.addonsTitle}>Add -ons</Text>
          {addons.map((addon) => {
            const isChosen = chosenAddons.includes(addon.name);
            return (
              <Pressable
                key={addon.name}
                onPress={() => handleToggleAddon(addon.name)}
                style={[styles.addonRow, isChosen && styles.addonRowChosen]}
              >
                <Ionicons name={addon.icon} size={15} color={COLORS.brown} />
                <Text style={styles.addonName}>{addon.name}</Text>
                <Text style={styles.addonPrice}>+Rs. {addon.price}</Text>
                {/* small square tick box */}
                <View style={[styles.checkbox, isChosen && styles.checkboxChosen]}>
                  {isChosen && <Ionicons name="checkmark" size={12} color={COLORS.cream} />}
                </View>
              </Pressable>
            );
          })}

          <View style={styles.divider} />

          <View style={styles.quantityRow}>
            <Text style={styles.quantityTitle}>Quantity</Text>
            <View style={styles.stepper}>
              <Pressable onPress={handleDecrease} style={styles.stepButton}>
                <Ionicons name="remove" size={18} color={COLORS.text} />
              </Pressable>
              <Text style={styles.quantity}>{quantity}</Text>
              <Pressable onPress={handleIncrease} style={styles.stepButton}>
                <Ionicons name="add" size={18} color={COLORS.text} />
              </Pressable>
            </View>
          </View>

          <View style={styles.divider} />
        </View>
      </ScrollView>

      {/* Total and Add To Cart, always visible above the tabs */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalLabel}>Total Price</Text>
          <Text style={styles.totalPrice}>Rs. {totalPrice}</Text>
        </View>
        <Pressable
          onPress={handleAddToCart}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Text style={styles.addButtonText}>Add To Cart</Text>
          <Ionicons name="bag-handle-outline" size={17} color={COLORS.cream} />
        </Pressable>
      </View>

      <BottomTabs active="Home" />
    </View>
  );
}

const RAISED = SHADOWS.card; // raised card shadow (constants/theme.js)

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  hero: {
    overflow: 'hidden',
    backgroundColor: '#B9A592',
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    transformOrigin: '75% 55%', // grow from the cup, which sits on the right
  },
  plate: {
    position: 'absolute',
    right: 24,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 5,
    borderColor: '#FFFDF8',
    backgroundColor: '#EFE1CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0px 14px 24px rgba(60, 35, 25, 0.35)',
  },
  plateImage: {
    width: '100%',
    height: '100%',
  },
  topButtons: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 253, 248, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  heartButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)', // see-through glass circle, like the reference
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    position: 'absolute',
    left: 24,
    width: '42%', // narrow, so a two-word name breaks onto two lines
  },
  label: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: '#4A3A33',
  },
  title: {
    fontFamily: FONTS.headingSemi,
    fontSize: 33,
    lineHeight: 42,
    color: '#3E2C26',
    marginTop: 8,
  },
  description: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 15,
    color: '#3E2C26',
    marginTop: 10,
    width: '88%', // keep the text off the cup
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  ratingText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: '#3E2C26',
    marginLeft: 5,
  },
  sheet: {
    marginTop: -30, // slide up over the bottom of the photo
    backgroundColor: COLORS.page,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sizeTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 21,
    color: COLORS.text,
    width: 78,
  },
  sizeBox: {
    flex: 1,
    height: 82,
    marginLeft: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#6B5D56',
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: RAISED,
  },
  sizeBoxSelected: {
    borderColor: COLORS.brown,
    borderWidth: 2.5,
    backgroundColor: '#FFFFFF',
    transform: [{ translateY: -3 }], // lifts up a little
    boxShadow: '0px 6px 3px rgba(60, 40, 30, 0.25), 0px 16px 22px rgba(60, 40, 30, 0.18), inset 0px 1px 1px rgba(255, 255, 255, 1)',
  },
  sizeShort: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 23,
    color: COLORS.text,
  },
  sizeLabel: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: '#5C4F49',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#DDD2C2',
    marginVertical: 18,
  },
  addonsTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 2,
  },
  addonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1.2,
    borderColor: '#6B5D56',
    borderRadius: 7,
    paddingHorizontal: 14,
    marginTop: 9,
    backgroundColor: COLORS.card,
    boxShadow: RAISED,
  },
  addonRowChosen: {
    borderColor: COLORS.brown,
    borderWidth: 2,
    backgroundColor: '#F6EBDD',
  },
  addonName: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    marginLeft: 12,
  },
  addonPrice: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    marginRight: 10,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#C9B8A6',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChosen: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityTitle: {
    fontFamily: FONTS.bodySemi,
    fontSize: 16,
    color: COLORS.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECE3D5',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  quantity: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.text,
    width: 40,
    textAlign: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.page,
  },
  totalLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  totalPrice: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 22,
    color: COLORS.text,
    marginTop: 2,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.brown,
    borderRadius: 7,
    paddingVertical: 11,
    paddingHorizontal: 20,
    boxShadow: SHADOWS.button,
  },
  addButtonText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.cream,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
