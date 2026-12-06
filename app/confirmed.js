import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import OrderIllustration from '../components/OrderIllustration';
import ReceiptPrint from '../components/ReceiptPrint';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The steps shown by Track Order. The order is at step 1 (being prepared).
const STEPS = ['Order placed', 'Preparing your order', 'On the way', 'Delivered'];
const CURRENT_STEP = 1;

export default function ConfirmedScreen() {
  const { lastOrder } = useCart();
  const [isTracking, setIsTracking] = useState(false);
  // The receipt prints as soon as the screen opens (right after paying).
  const [showReceipt, setShowReceipt] = useState(true);

  // The picture "pops" in: it starts small and springs to full size.
  const popScale = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    Animated.spring(popScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, []);

  function handleBackToHome() {
    router.navigate('/');
  }

  // Show or hide the order steps.
  function handleTrackOrder() {
    setIsTracking(!isTracking);
  }

  function handleShowReceipt() {
    setShowReceipt(true);
  }

  function handleCloseReceipt() {
    setShowReceipt(false);
  }

  // Opened without an order (for example from a saved link).
  if (!lastOrder) {
    return (
      <SafeAreaView style={[styles.screen, styles.center]}>
        <Text style={styles.title}>No order yet</Text>
        <Pressable onPress={handleBackToHome} style={[styles.trackButton, styles.fallbackButton]}>
          <Text style={styles.trackText}>Back To Home</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={handleBackToHome} style={styles.backButton}>
          <Ionicons name="chevron-back" size={20} color={COLORS.text} />
        </Pressable>

        <Animated.View style={[styles.illustration, { transform: [{ scale: popScale }] }]}>
          <OrderIllustration size={250} />
        </Animated.View>

        <Text style={styles.title}>Order Confirmed !</Text>
        <Text style={styles.subtitle}>Your order is being prepared.</Text>

        <Pressable onPress={handleShowReceipt} style={styles.receiptLink}>
          <Ionicons name="receipt-outline" size={14} color={COLORS.brown} />
          <Text style={styles.receiptLinkText}>View Receipt</Text>
        </Pressable>

        {/* What was ordered */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="bag-handle" size={12} color={COLORS.cream} />
            </View>
            <Text style={styles.cardTitle}>Order Details</Text>
            <Text style={styles.orderId}>Order #{lastOrder.id}</Text>
          </View>

          {lastOrder.items.map((line) => {
            const photo = IMAGES[line.imageKey];
            const options = [line.size, ...line.addons].filter(Boolean).join(' · ');
            return (
              <View key={line.key} style={styles.itemRow}>
                <View style={styles.thumb}>
                  {photo ? (
                    <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.thumbImage} />
                  ) : (
                    <Ionicons name="restaurant-outline" size={20} color={COLORS.caramel} />
                  )}
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{line.name}</Text>
                  {options ? <Text style={styles.itemOptions} numberOfLines={1}>{options}</Text> : null}
                </View>
                <Text style={styles.itemQty}>×{line.quantity}</Text>
                <Text style={styles.itemPrice}>Rs. {line.price * line.quantity}</Text>
              </View>
            );
          })}

          <View style={styles.paidRow}>
            <Text style={styles.paidLabel}>Total Amount Paid</Text>
            <Text style={styles.paidValue}>Rs. {lastOrder.total}</Text>
          </View>
        </View>

        {/* Where it goes and when it arrives */}
        <View style={[styles.card, styles.deliveryCard]}>
          <View style={styles.deliveryHalf}>
            <View style={styles.deliveryHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="location" size={12} color={COLORS.cream} />
              </View>
              <Text style={styles.deliveryTitle}>Delivery{'\n'}to Campus</Text>
            </View>
            <Text style={styles.deliveryAddress}>{lastOrder.address}</Text>
          </View>
          <View style={styles.verticalLine} />
          <View style={[styles.deliveryHalf, styles.arrivalHalf]}>
            <View style={styles.deliveryHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="time" size={13} color={COLORS.cream} />
              </View>
              <Text style={styles.deliveryTitle}>Estimated Arrival</Text>
            </View>
            <Text style={styles.arrivalTime}>15 - 20</Text>
            <Text style={styles.arrivalUnit}>minutes</Text>
          </View>
        </View>

        {/* Order steps, shown after Track Order is tapped */}
        {isTracking && (
          <View style={styles.card}>
            {STEPS.map((step, index) => {
              const isDone = index <= CURRENT_STEP;
              return (
                <View key={step} style={styles.stepRow}>
                  <View style={[styles.stepDot, isDone && styles.stepDotDone]}>
                    {isDone && <Ionicons name="checkmark" size={11} color={COLORS.cream} />}
                  </View>
                  <Text style={[styles.stepText, isDone && styles.stepTextDone]}>{step}</Text>
                  {index === CURRENT_STEP && <Text style={styles.stepNow}>Now</Text>}
                </View>
              );
            })}
          </View>
        )}

        <Pressable
          onPress={handleTrackOrder}
          style={({ pressed }) => [styles.trackButton, pressed && styles.pressed]}
        >
          <Ionicons name="bicycle-outline" size={20} color={COLORS.cream} />
          <Text style={styles.trackText}>{isTracking ? 'Hide Tracking' : 'Track Order'}</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.cream} />
        </Pressable>

        <Pressable
          onPress={handleBackToHome}
          style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
        >
          <Ionicons name="home-outline" size={18} color={COLORS.text} />
          <Text style={styles.homeText}>Back To Home</Text>
        </Pressable>
      </ScrollView>

      {showReceipt && <ReceiptPrint order={lastOrder} onClose={handleCloseReceipt} />}
    </SafeAreaView>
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
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 30,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    alignItems: 'center',
    marginTop: 4,
  },
  title: {
    fontFamily: FONTS.headingSemi,
    fontSize: 28,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 14,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 2,
  },
  receiptLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginTop: 6,
    marginBottom: 12,
  },
  receiptLinkText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.brown,
    textDecorationLine: 'underline',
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
    marginBottom: 12,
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
  orderId: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.muted,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  thumb: {
    width: 46,
    height: 46,
    borderRadius: 7,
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
    marginLeft: 12,
  },
  itemName: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
    color: COLORS.text,
  },
  itemOptions: {
    fontFamily: FONTS.body,
    fontSize: 8,
    color: COLORS.muted,
    marginTop: 2,
  },
  itemQty: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.text,
    width: 40,
  },
  itemPrice: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.text,
    minWidth: 60,
    textAlign: 'right',
  },
  paidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    marginTop: 2,
  },
  paidLabel: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
    color: COLORS.text,
  },
  paidValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 18,
    color: COLORS.text,
  },
  deliveryCard: {
    flexDirection: 'row',
  },
  deliveryHalf: {
    flex: 1,
  },
  arrivalHalf: {
    alignItems: 'center',
  },
  verticalLine: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
  deliveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  deliveryAddress: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.text,
    marginTop: 10,
  },
  arrivalTime: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 22,
    color: COLORS.text,
    marginTop: 6,
  },
  arrivalUnit: {
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.text,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: COLORS.brown,
    borderColor: COLORS.brown,
  },
  stepText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginLeft: 12,
  },
  stepTextDone: {
    fontFamily: FONTS.bodyMedium,
    color: COLORS.text,
  },
  stepNow: {
    fontFamily: FONTS.bodySemi,
    fontSize: 10,
    color: COLORS.caramel,
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.brown,
    borderRadius: 14,
    height: 54,
    paddingHorizontal: 26,
    boxShadow: SHADOWS.button,
  },
  fallbackButton: {
    marginTop: 20,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  trackText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.cream,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.text,
    marginTop: 14,
    backgroundColor: COLORS.card,
    boxShadow: SHADOWS.small,
  },
  homeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.text,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
