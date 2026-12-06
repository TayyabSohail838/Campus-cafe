import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// One menu item shown as a raised card.
// name, price and details come from the screen. image, onPress and onOpen are optional.
// Tapping the card calls onPress (adds the item). Tapping the photo calls onOpen (opens its details).
export default function MenuCard({ name, price, details, image, onPress, onOpen }) {
  return (
    <Pressable
      onPress={onPress}
      // when the finger is down, the card sinks a little (the "pressed" style)
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Pressable onPress={onOpen} style={styles.imageBox}>
        {image ? (
          <Image source={image} style={styles.image} />
        ) : (
          <Ionicons name="restaurant-outline" size={34} color={COLORS.caramel} />
        )}
        {/* small hint that the photo opens the details */}
        <View style={styles.openHint}>
          <Ionicons name="expand-outline" size={13} color={COLORS.brown} />
        </View>
      </Pressable>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>

        {/* If no details were passed, show "No details yet" in a lighter style */}
        <Text style={[styles.details, !details && styles.noDetails]} numberOfLines={2}>
          {details ? details : 'No details yet'}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>Rs. {price}</Text>
          <View style={styles.addCircle}>
            <Ionicons name="add" size={18} color={COLORS.cream} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%', // two cards fit side by side
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginBottom: 18,
    borderWidth: 1, // Q2 asks for a card with a border
    borderColor: COLORS.border,
    overflow: 'hidden', // the photo area follows the rounded corners
    // a soft shadow under the card makes it look raised off the page
    boxShadow: SHADOWS.card, // raised card (constants/theme.js)
  },
  cardPressed: {
    transform: [{ scale: 0.96 }], // shrink a little, like it is pushed in
    boxShadow: SHADOWS.small, // smaller shadow: pushed down
  },
  body: {
    padding: 10,
  },
  imageBox: {
    height: 110,
    backgroundColor: '#EFE1CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // keep the photo inside the rounded corners
  },
  image: {
    width: '100%',
    height: '100%',
  },
  openHint: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 253, 248, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: COLORS.text,
  },
  details: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.muted,
    marginTop: 3,
    minHeight: 30, // room for exactly 2 lines, so every card is the same height
  },
  noDetails: {
    fontStyle: 'italic',
    opacity: 0.7,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  price: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    color: COLORS.brown,
  },
  addCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.button,
  },
});
