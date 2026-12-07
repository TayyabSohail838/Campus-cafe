import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { goBackAnimated, skipNextReveal } from '../components/ScreenReveal';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { COUPON_CODE, DELIVERY_FEE, getBill } from '../constants/pricing';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

export default function CartScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { cartItems, cartCount, cartTotal, hasCoupon, setHasCoupon, changeQuantity, removeFromCart } =
    useCart();

  const [couponText, setCouponText] = useState('');
  const [couponMessage, setCouponMessage] = useState('');

  // The order summary (the rules are in constants/pricing.js).
  const { subtotal, discount, taxes, total } = getBill(cartTotal, hasCoupon);

  // Go back to the screen before, or to the menu if there is none.
  function handleBack() {
    if (router.canGoBack()) {
      goBackAnimated(); // shrinks this screen away, then goes back
    } else {
      skipNextReveal(); // open without the circle (see ScreenReveal.js)
      router.replace('/');
    }
  }

  // + and - buttons: amount is 1 or -1.
  function handleChangeQuantity(key, amount) {
    changeQuantity(key, amount);
  }

  // Bin button: take this line out of the cart.
  function handleRemove(key) {
    removeFromCart(key);
  }

  function handleApplyCoupon() {
    if (couponText.trim().toUpperCase() === COUPON_CODE) {
      setHasCoupon(true);
      setCouponMessage('Coupon applied: 10% off');
    } else {
      setHasCoupon(false);
      setCouponMessage('This code is not valid. Try ' + COUPON_CODE);
    }
  }

  // Open the Checkout screen to review the order and pay.
  function handleCheckout() {
    router.push('/checkout');
  }

  function handleBrowseMenu() {
    router.navigate('/');
  }

  // Header: back button, title and the bag with the item count.
  // With items in the cart, the header goes inside the list (see below), so it scrolls
  // up with the content; headerInScroll fits it to the list's padding.
  const header = (
    <View style={[styles.header, cartItems.length > 0 && styles.headerInScroll]}>
      <Pressable onPress={handleBack} style={styles.roundButton}>
        <Ionicons name="chevron-back" size={22} color={COLORS.brown} />
      </Pressable>
      <View style={styles.headerCenter}>
        <Text style={styles.title}>My Cart</Text>
        <Text style={styles.subtitle}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</Text>
      </View>
      <View style={styles.roundButton}>
        <Ionicons name="bag-handle-outline" size={22} color={COLORS.brown} />
        {cartCount > 0 && <View style={styles.bagDot} />}
      </View>
    </View>
  );

  // Shown when the cart is empty.
  if (cartItems.length === 0) {
    return (
      <SafeScreen style={styles.screen} edges={['top']}>
        <StatusBar style="dark" />
        {header}
        <View style={styles.emptyBox}>
          <View style={styles.emptyCircle}>
            <Ionicons name="bag-handle-outline" size={48} color={COLORS.cream} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Tap any item on the menu to add it here.</Text>
          <Pressable
            onPress={handleBrowseMenu}
            style={({ pressed }) => [styles.checkoutButton, styles.emptyButton, pressed && styles.pressed]}
          >
            <Text style={styles.checkoutText}>Back to Menu</Text>
          </Pressable>
        </View>
        <BottomTabs active="My Cart" />
      </SafeScreen>
    );
  }

  return (
    // No top padding here: the page scrolls right up to the top edge (see Home).
    <SafeScreen style={styles.screen} edges={[]}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        {header}

        {/* The items, in one raised card */}
        <View style={styles.card}>
          {cartItems.map((line, index) => {
            const photo = IMAGES[line.imageKey];
            return (
              <View key={line.key} style={[styles.itemRow, index > 0 && styles.itemRowBorder]}>
                <View style={styles.thumb}>
                  {photo ? (
                    <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.thumbImage} />
                  ) : (
                    <Ionicons name="restaurant-outline" size={28} color={COLORS.caramel} />
                  )}
                </View>

                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>{line.name}</Text>
                  {line.size ? (
                    <View style={styles.optionRow}>
                      <Ionicons name="cafe-outline" size={11} color={COLORS.muted} />
                      <Text style={styles.optionText}>{line.size}</Text>
                    </View>
                  ) : null}
                  {line.addons.map((addon) => (
                    <View key={addon} style={styles.optionRow}>
                      <Ionicons name="add-circle-outline" size={11} color={COLORS.muted} />
                      <Text style={styles.optionText}>{addon}</Text>
                    </View>
                  ))}
                  <View style={styles.stepper}>
                    <Pressable onPress={() => handleChangeQuantity(line.key, -1)} hitSlop={6} style={styles.stepButton}>
                      <Ionicons name="remove" size={14} color={COLORS.text} />
                    </Pressable>
                    <Text style={styles.quantity}>{line.quantity}</Text>
                    <Pressable onPress={() => handleChangeQuantity(line.key, 1)} hitSlop={6} style={styles.stepButton}>
                      <Ionicons name="add" size={14} color={COLORS.text} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.itemRight}>
                  <Pressable onPress={() => handleRemove(line.key)} hitSlop={6} style={styles.binButton}>
                    <Ionicons name="trash-outline" size={20} color="#9B2C24" />
                  </Pressable>
                  <Text style={styles.itemPrice}>Rs. {line.price * line.quantity}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Coupon */}
        <View style={[styles.card, styles.couponCard]}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="gift-outline" size={18} color={COLORS.brown} />
            <Text style={styles.couponTitle}>Apply Coupon</Text>
          </View>
          <View style={styles.couponRow}>
            <TextInput
              value={couponText}
              onChangeText={setCouponText}
              placeholder="Enter Code"
              placeholderTextColor={COLORS.muted}
              autoCapitalize="characters"
              style={styles.couponInput}
            />
            <Pressable
              onPress={handleApplyCoupon}
              style={({ pressed }) => [styles.applyButton, pressed && styles.pressed]}
            >
              <Text style={styles.applyText}>Apply</Text>
            </Pressable>
          </View>
          {couponMessage ? (
            <Text style={[styles.couponMessage, !hasCoupon && styles.couponError]}>
              {couponMessage}
            </Text>
          ) : null}
        </View>

        {/* Order summary */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="receipt-outline" size={18} color={COLORS.brown} />
            <Text style={styles.summaryTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>Rs. {subtotal}</Text>
          </View>
          {hasCoupon && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Discount ({COUPON_CODE})</Text>
              <Text style={styles.summaryValue}>- Rs. {discount}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>Rs. {DELIVERY_FEE}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Taxes & Charges</Text>
            <Text style={styles.summaryValue}>Rs. {taxes}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>Rs. {total}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleCheckout}
          style={({ pressed }) => [styles.checkoutButton, pressed && styles.pressed]}
        >
          <Ionicons name="bag-handle-outline" size={20} color={COLORS.cream} />
          <Text style={styles.checkoutText}>Proceed To Checkout</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.cream} />
        </Pressable>
      </ScrollView>

      <BottomTabs active="My Cart" />
      {/* Cream fade behind the status bar while content scrolls under it */}
      <StatusBarFade />
    </SafeScreen>
  );
}

const RAISED = SHADOWS.card; // raised card shadow (constants/theme.js)

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  headerCenter: {
    alignItems: 'center',
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  bagDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.brown,
    borderWidth: 1.5,
    borderColor: COLORS.card,
  },
  headerInScroll: {
    marginHorizontal: -20, // the list already has 20 px side padding: undo it for the header
    marginBottom: 12, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    // The boxes sit one under the other with the same 18 px gap (card marginBottom),
    // so a tall phone like the iPhone 15 Pro Max shows no big empty gaps between them.
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    boxShadow: RAISED,
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 4,
    paddingTop: 14,
  },
  thumb: {
    width: 80,
    height: 94,
    borderRadius: 10,
    backgroundColor: '#EFE1CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: SHADOWS.photo,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  itemName: {
    fontFamily: FONTS.headingSemi,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  optionText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    marginLeft: 5,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  quantity: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: COLORS.text,
    marginHorizontal: 10,
  },
  stepButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EEE7DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  binButton: {
    padding: 2, // no background, just the red bin icon
  },
  itemRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  itemPrice: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 16,
    color: COLORS.text,
  },
  couponCard: {
    backgroundColor: '#F6EDD3', // a warm yellow-cream, like the reference
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  couponTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1ECE3',
    boxShadow: 'inset 0px 2px 3px rgba(60, 40, 30, 0.16)', // looks pressed into the card
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: 12,
    paddingRight: 4,
    height: 44,
  },
  couponInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    outlineStyle: 'none', // no blue outline in the browser
  },
  applyButton: {
    backgroundColor: COLORS.brown,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  applyText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.cream,
  },
  couponMessage: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    color: '#2E7D32',
    marginTop: 8,
  },
  couponError: {
    color: '#B3261E',
  },
  summaryTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  summaryLabel: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },
  summaryValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 12,
    marginBottom: 6,
  },
  totalLabel: {
    fontFamily: FONTS.headingSemi,
    fontSize: 17,
    color: COLORS.text,
  },
  totalValue: {
    fontFamily: FONTS.bodySemi,
    fontSize: 20,
    color: COLORS.text,
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.brown,
    borderRadius: 30,
    height: 56,
    paddingHorizontal: 26,
    boxShadow: SHADOWS.button,
  },
  checkoutText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.cream,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.button,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    color: COLORS.text,
    marginTop: 22,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
  },
  emptyButton: {
    justifyContent: 'center',
    alignSelf: 'stretch',
    marginTop: 26,
  },
});
