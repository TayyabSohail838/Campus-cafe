import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { goBackAnimated, skipNextReveal } from '../components/ScreenReveal';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { COUPON_CODE, getBill } from '../constants/pricing';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The ways a student can pay.
const PAYMENT_METHODS = [
  { name: 'Credit / Debit Card', icon: 'card-outline' },
  { name: 'JazzCash / Easypaisa', icon: 'phone-portrait-outline' },
  { name: 'Cash on Delivery', icon: 'cash-outline' },
];

export default function CheckoutScreen() {
  const { cartItems, cartCount, cartTotal, hasCoupon, placeOrder } = useCart();
  const bill = getBill(cartTotal, hasCoupon);
  const insets = useWindowInsets(); // keeps the floating button above the phone's home bar

  // The delivery address, which the student can edit.
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('Student');
  const [address, setAddress] = useState('Computer Science Department, Room 12, Main Campus');
  const [phone, setPhone] = useState('+92 300 1234567');
  const [payment, setPayment] = useState(PAYMENT_METHODS[0].name);

  function handleBack() {
    goBackAnimated(); // shrinks this screen away, then goes back
  }

  // Edit switches the address to text boxes; Save switches it back.
  function handleToggleEdit() {
    setIsEditing(!isEditing);
  }

  function handlePaymentPress(methodName) {
    setPayment(methodName);
  }

  // Save the order, empty the cart and open the Order Confirmed screen.
  function handlePlaceOrder() {
    const order = {
      id: 'CC' + Math.floor(1000 + Math.random() * 9000), // a random 4-digit order number
      items: cartItems,
      total: bill.total,
      bill: bill, // subtotal, discount, delivery and taxes, for the receipt
      name: name,
      address: address,
      payment: payment,
      placedAt: Date.now(), // the time the order was placed, in milliseconds
    };
    placeOrder(order);
    skipNextReveal(); // replace: open without the circle, so the old page underneath never flashes
    router.replace('/confirmed');
  }

  function handleBrowseMenu() {
    router.navigate('/');
  }

  // Nothing to check out (for example after going back from Order Confirmed).
  if (cartItems.length === 0) {
    return (
      <SafeScreen style={[styles.screen, styles.center]}>
        <Text style={styles.title}>Nothing to check out</Text>
        <Pressable onPress={handleBrowseMenu} style={[styles.placeButton, styles.emptyButton]}>
          <Text style={styles.placeText}>Back to Menu</Text>
        </Pressable>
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
        {/* Header: back, title and the Secure Payment badge. It is inside the list,
            so it scrolls up with the content. */}
        <View style={[styles.header, styles.headerInScroll]}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={COLORS.text} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>Checkout</Text>
            <Text style={styles.subtitle}>Almost there! Review and place your order.</Text>
          </View>
          <View style={styles.secureBadge}>
            <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.text} />
            <Text style={styles.secureText}>Secure{'\n'}Payment</Text>
          </View>
        </View>

        {/* Delivery address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="location" size={13} color={COLORS.cream} />
            </View>
            <Text style={styles.cardTitle}>Delivery Address</Text>
            <Pressable onPress={handleToggleEdit} hitSlop={8} style={styles.editButton}>
              <Ionicons
                name={isEditing ? 'checkmark' : 'create-outline'}
                size={12}
                color={COLORS.muted}
              />
              <Text style={styles.editText}>{isEditing ? 'Save' : 'Edit'}</Text>
            </Pressable>
          </View>

          {isEditing ? (
            <View>
              <TextInput value={name} onChangeText={setName} placeholder="Name" style={styles.input} />
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Department / hostel and room"
                style={styles.input}
              />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </View>
          ) : (
            <View>
              <View style={styles.nameRow}>
                <Text style={styles.addressName}>{name}</Text>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>Campus</Text>
                </View>
              </View>
              <Text style={styles.addressText}>{address}</Text>
              <Text style={[styles.addressText, styles.phone]}>{phone}</Text>
            </View>
          )}
        </View>

        {/* Order summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="bag-handle" size={12} color={COLORS.cream} />
            </View>
            <Text style={styles.cardTitle}>Order Summary</Text>
            <Text style={styles.smallMuted}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</Text>
          </View>

          {cartItems.map((line) => {
            const photo = IMAGES[line.imageKey];
            // "Medium · Extra Shot" from the size and add-ons
            const options = [line.size, ...line.addons].filter(Boolean).join(' · ');
            return (
              <View key={line.key} style={styles.itemRow}>
                <View style={styles.thumb}>
                  {photo ? (
                    <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.thumbImage} />
                  ) : (
                    <Ionicons name="restaurant-outline" size={26} color={COLORS.caramel} />
                  )}
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>{line.name}</Text>
                  {options ? <Text style={styles.itemOptions} numberOfLines={1}>{options}</Text> : null}
                  <Text style={styles.itemOptions}>Qty: {line.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>Rs. {line.price * line.quantity}</Text>
              </View>
            );
          })}

          {hasCoupon && (
            <View style={styles.couponChip}>
              <Ionicons name="ticket-outline" size={18} color="#3E7B3A" />
              <View style={styles.couponTexts}>
                <Text style={styles.couponLabel}>Coupon Applied</Text>
                <Text style={styles.couponCode}>{COUPON_CODE}</Text>
              </View>
              <Text style={styles.couponSaving}>- Rs. {bill.discount}</Text>
            </View>
          )}

          <Text style={styles.priceTitle}>Price Details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>Rs. {bill.subtotal}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Delivery Fee</Text>
            <Text style={styles.priceValue}>Rs. {bill.deliveryFee}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Taxes & Charges</Text>
            <Text style={styles.priceValue}>Rs. {bill.taxes}</Text>
          </View>
          {hasCoupon && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>(-) Discount</Text>
              <Text style={styles.priceValue}>Rs. {bill.discount}</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>Rs. {bill.total}</Text>
          </View>
        </View>

        {/* Payment method */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="card" size={12} color={COLORS.cream} />
            </View>
            <View style={styles.paymentTitles}>
              <Text style={styles.cardTitle}>Payment Method</Text>
              <Text style={styles.paymentHint}>Choose your preferred payment option</Text>
            </View>
          </View>

          {PAYMENT_METHODS.map((method) => {
            const isSelected = method.name === payment;
            return (
              <Pressable
                key={method.name}
                onPress={() => handlePaymentPress(method.name)}
                style={[styles.paymentRow, isSelected && styles.paymentRowSelected]}
              >
                <Ionicons name={method.icon} size={16} color={COLORS.text} />
                <Text style={styles.paymentName}>{method.name}</Text>
                {/* round radio button */}
                <View style={styles.radio}>{isSelected && <View style={styles.radioDot} />}</View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Cream fade behind the status bar while content scrolls under it */}
      <StatusBarFade />

      {/* Floating Place Order button */}
      <Pressable
        onPress={handlePlaceOrder}
        style={({ pressed }) => [
          styles.placeButton,
          styles.placeFloating,
          { bottom: insets.bottom + 20 },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.placeText}>Place Order</Text>
        <Ionicons name="arrow-forward" size={18} color={COLORS.cream} />
      </Pressable>
    </SafeScreen>
  );
}

const RAISED = SHADOWS.card; // raised card shadow (constants/theme.js)

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ECE4D6',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8, // a gap, so the title never touches the back button or the badge
  },
  title: {
    fontFamily: FONTS.headingSemi,
    fontSize: 30,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.text,
    marginTop: 2,
    textAlign: 'center', // stays centred if it breaks onto 2 lines
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1EAC6',
    borderWidth: 1,
    borderColor: '#D9CC97',
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 7,
    boxShadow: SHADOWS.small,
  },
  secureText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 7,
    lineHeight: 9,
    color: COLORS.text,
    marginLeft: 4,
  },
  headerInScroll: {
    marginHorizontal: -18, // the list already has 18 px side padding: undo it for the header
    marginBottom: 10, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 110, // room for the floating Place Order button
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    boxShadow: RAISED,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(75, 46, 43, 0.3)',
  },
  cardTitle: {
    flex: 1,
    fontFamily: FONTS.headingSemi,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginLeft: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressName: {
    fontFamily: FONTS.headingSemi,
    fontSize: 14,
    color: COLORS.text,
  },
  tag: {
    // no background: only the green border and text show
    borderWidth: 1,
    borderColor: '#8C9A52',
    borderRadius: 3, // slightly rounded corners, not a pill
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  tagText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 9,
    color: '#5A6630',
  },
  addressText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    marginTop: 4,
  },
  phone: {
    marginTop: 6,
  },
  input: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    outlineStyle: 'none',
  },
  smallMuted: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  thumb: {
    width: 74,
    height: 70,
    borderRadius: 8,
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
    marginRight: 10, // a gap, so a long name never touches the price
  },
  itemName: {
    fontFamily: FONTS.headingSemi,
    fontSize: 18,
    color: COLORS.text,
  },
  itemOptions: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 3,
  },
  itemPrice: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 16,
    color: COLORS.text,
  },
  couponChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DFEBD5',
    borderWidth: 1,
    borderColor: '#BCD3AA',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  couponTexts: {
    flex: 1,
    marginLeft: 10,
  },
  couponLabel: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: '#3E7B3A',
  },
  couponCode: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.text,
  },
  couponSaving: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    color: '#3E7B3A',
  },
  priceTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  priceLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
  },
  priceValue: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  totalLabel: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
    color: COLORS.text,
  },
  totalValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 19,
    color: COLORS.text,
  },
  paymentTitles: {
    flex: 1,
  },
  paymentHint: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.muted,
    marginLeft: 10,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderWidth: 1,
    borderColor: '#B9AC9F',
    borderRadius: 7,
    paddingHorizontal: 12,
    marginBottom: 9,
    backgroundColor: COLORS.card,
  },
  paymentRowSelected: {
    backgroundColor: '#F4EDCF',
    borderColor: COLORS.text,
    borderWidth: 1.5,
    boxShadow: SHADOWS.small,
  },
  paymentName: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 10,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.text,
  },
  placeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.brown,
    borderRadius: 26,
    height: 54,
    paddingHorizontal: 28,
    boxShadow: SHADOWS.button,
  },
  placeFloating: {
    position: 'absolute',
    right: 18,
  },
  emptyButton: {
    marginTop: 20,
  },
  placeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.cream,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
