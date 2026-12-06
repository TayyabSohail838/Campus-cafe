import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useWindowInsets } from './SafeScreen';
import { COLORS, FONTS } from '../constants/theme';

// A paper receipt that "prints" down from a slot at the top of the screen.
// order comes from the Order Confirmed screen. onClose hides the receipt.

const PAPER_WIDTH = 280;
const TOOTH_WIDTH = 12; // width of one zigzag tooth at the bottom of the paper
const TEETH = Array.from({ length: Math.ceil(PAPER_WIDTH / TOOTH_WIDTH) + 1 });

// Receipt printers use a typewriter-style font where every letter is the same width.
const MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, Menlo, Consolas, monospace',
});

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// "TUE 06:52" from the time the order was placed.
function formatTime(milliseconds) {
  const date = new Date(milliseconds);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return DAYS[date.getDay()] + ' ' + hours + ':' + minutes;
}

// Bar widths for the barcode, worked out from the order number,
// so the same order always gets the same barcode.
function makeBars(orderId) {
  const bars = [];
  for (let i = 0; i < 46; i++) {
    const code = orderId.charCodeAt(i % orderId.length);
    bars.push(1 + ((code * (i + 3)) % 3)); // 1, 2 or 3 pixels wide
  }
  return bars;
}

// One row with text on the left and text on the right.
function Line({ left, right, bold, faint }) {
  return (
    <View style={styles.line}>
      <Text style={[styles.mono, styles.lineLeft, bold && styles.bold, faint && styles.faint]}>{left}</Text>
      <Text style={[styles.mono, bold && styles.bold, faint && styles.faint]}>{right}</Text>
    </View>
  );
}

// A dashed line across the paper: a row of short grey bars.
// Bars past the edge of the paper are hidden (overflow: 'hidden').
const DASHES = Array.from({ length: 40 });
function Dashes() {
  return (
    <View style={styles.dashes}>
      {DASHES.map((_, index) => (
        <View key={index} style={styles.dash} />
      ))}
    </View>
  );
}

export default function ReceiptPrint({ order, onClose }) {
  const insets = useWindowInsets();
  const [paperHeight, setPaperHeight] = useState(0);

  // drop: how far the paper has come out of the slot (starts hidden above it).
  // fade: the dark background and the Done button.
  const drop = useRef(new Animated.Value(-1000)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const useNative = Platform.OS !== 'web';

  // Once we know how tall the paper is, slide it out of the slot in one smooth
  // movement: quick at the start, then slowing down gently as it finishes.
  useEffect(() => {
    if (paperHeight === 0) return;
    drop.setValue(-paperHeight);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: useNative }),
      Animated.timing(drop, {
        toValue: 0,
        duration: 1800,
        delay: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [paperHeight]);

  // Fade everything out, then tell the screen to hide the receipt.
  function handleClose() {
    Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: useNative }).start(() => onClose());
  }

  // On Android, the phone's back button closes the receipt instead of leaving the screen.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose();
      return true; // true = "handled", so the screen does not go back
    });
    return () => subscription.remove();
  }, []);

  const bill = order.bill;
  const isCash = order.payment === 'Cash on Delivery';
  const bars = makeBars(order.id);

  return (
    // A layer on top of the whole Order Confirmed screen
    <Animated.View style={[styles.backdrop, { opacity: fade }]}>
      {/* Tapping the dark area also closes the receipt */}
      <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

      {/* The printer slot the paper comes out of */}
      <View style={[styles.slot, { marginTop: insets.top + 12 }]} />

      {/* Everything above this box is hidden, so the paper seems to come out of the slot */}
      <View style={styles.paperWindow} pointerEvents="none">
        <Animated.View
          style={{ transform: [{ translateY: drop }] }}
          onLayout={(event) => setPaperHeight(event.nativeEvent.layout.height)}
        >
          <View style={styles.paper}>
            <Text style={[styles.mono, styles.brand]}>GCUF CHAI CORNER</Text>
            <Text style={[styles.mono, styles.tagline]}>CAFE · MAIN CAMPUS</Text>
            <Dashes />

            <Line left="ORDER" right={'#' + order.id} />
            <Line left={formatTime(order.placedAt)} right="DELIVERY" />
            <Dashes />

            {order.items.map((item) => (
              <View key={item.key}>
                <Line
                  left={item.quantity + ' ' + item.name.toUpperCase()}
                  right={String(item.price * item.quantity)}
                />
                {item.size ? <Line left={'  ' + item.size.toUpperCase()} right="" faint /> : null}
                {item.addons.map((addon) => (
                  <Line key={addon} left={'  + ' + addon.toUpperCase()} right="" faint />
                ))}
              </View>
            ))}
            <Dashes />

            {bill ? (
              <View>
                <Line left="SUBTOTAL" right={String(bill.subtotal)} faint />
                {bill.discount > 0 ? <Line left="DISCOUNT" right={'-' + bill.discount} faint /> : null}
                <Line left="DELIVERY" right={String(bill.deliveryFee)} faint />
                <Line left="TAXES" right={String(bill.taxes)} faint />
              </View>
            ) : null}
            <Line left="TOTAL" right={'Rs. ' + order.total} bold />
            <Line left={order.payment.toUpperCase()} right={isCash ? 'DUE' : 'PAID'} />
            <Dashes />

            {/* Barcode: thin black bars with gaps between them */}
            <View style={styles.barcode}>
              {bars.map((width, index) => (
                <View key={index} style={[styles.bar, { width: width }]} />
              ))}
            </View>

            <Text style={[styles.mono, styles.thanks]}>THANK YOU. SEE YOU AFTER CLASS.</Text>
            <Text style={[styles.mono, styles.website]}>gcufchaicorner.pk</Text>
          </View>

          {/* Torn zigzag edge: a row of small downward triangles */}
          <View style={styles.teeth}>
            {TEETH.map((_, index) => (
              <View key={index} style={styles.tooth} />
            ))}
          </View>
        </Animated.View>
      </View>

      <Pressable
        onPress={handleClose}
        style={({ pressed }) => [styles.doneButton, { marginBottom: insets.bottom + 20 }, pressed && styles.pressed]}
      >
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </Animated.View>
  );
}

const PAPER = '#FAF7EF'; // off-white receipt paper
const INK = '#1E1A18'; // nearly black printer ink

const styles = StyleSheet.create({
  backdrop: {
    // cover the whole screen (written out in full: React Native 0.88 removed
    // StyleSheet.absoluteFillObject, so on a phone it no longer did anything)
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10, // sits above everything else on the screen
    backgroundColor: 'rgba(30, 18, 16, 0.75)',
    alignItems: 'center',
  },
  slot: {
    width: PAPER_WIDTH + 24,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#120B0A',
    boxShadow: '0px 2px 0px rgba(255, 255, 255, 0.08), inset 0px 2px 3px rgba(0, 0, 0, 0.8)',
    zIndex: 2,
  },
  paperWindow: {
    flex: 1,
    width: PAPER_WIDTH + 20,
    alignItems: 'center',
    overflow: 'hidden', // hides the part of the paper still "inside" the printer
    marginTop: -5, // starts under the middle of the slot
    paddingBottom: 20,
  },
  paper: {
    width: PAPER_WIDTH,
    backgroundColor: PAPER,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 12,
  },
  teeth: {
    width: PAPER_WIDTH,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  tooth: {
    // a triangle drawn with borders: only the top border has a colour
    width: 0,
    height: 0,
    borderLeftWidth: TOOTH_WIDTH / 2,
    borderRightWidth: TOOTH_WIDTH / 2,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: PAPER,
  },
  mono: {
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 19,
    color: INK,
  },
  bold: {
    fontWeight: '700',
    fontSize: 14,
  },
  faint: {
    color: '#6F655F',
  },
  brand: {
    fontWeight: '700',
    fontSize: 17,
    letterSpacing: 2,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 10,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 4,
  },
  dashes: {
    flexDirection: 'row',
    gap: 4,
    overflow: 'hidden',
    marginVertical: 12,
  },
  dash: {
    width: 5,
    height: 1,
    backgroundColor: '#A39A92',
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  lineLeft: {
    flexShrink: 1, // a long item name wraps instead of pushing the price off the paper
    marginRight: 10,
  },
  barcode: {
    flexDirection: 'row',
    justifyContent: 'center',
    height: 50,
    marginTop: 6,
    gap: 2,
  },
  bar: {
    height: '100%',
    backgroundColor: INK,
  },
  thanks: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },
  website: {
    fontSize: 10,
    color: '#8A817A',
    textAlign: 'center',
    marginTop: 2,
  },
  doneButton: {
    width: PAPER_WIDTH,
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.brown,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
