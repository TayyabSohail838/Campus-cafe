import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../constants/theme';

// One menu item shown as a raised card.
// name, price and details come from the screen. image and onPress are optional.
export default function MenuCard({ name, price, details, image, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      // when the finger is down, the card sinks a little (the "pressed" style)
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.imageBox}>
        {image ? (
          <Image source={image} style={styles.image} />
        ) : (
          <Ionicons name="restaurant-outline" size={34} color={COLORS.caramel} />
        )}
      </View>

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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%', // two cards fit side by side
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    // raised "3D" look: a thicker bottom edge plus a soft shadow
    borderBottomWidth: 5,
    borderBottomColor: COLORS.border,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  cardPressed: {
    transform: [{ translateY: 3 }], // move down a little
    borderBottomWidth: 2, // thinner edge, so it looks pushed in
    elevation: 2,
    shadowOpacity: 0.08,
  },
  imageBox: {
    height: 100,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // keep the photo inside the rounded corners
  },
  image: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: COLORS.text,
    marginTop: 10,
  },
  details: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
    minHeight: 30, // keeps every card the same height
  },
  noDetails: {
    fontStyle: 'italic',
    opacity: 0.7,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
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
  },
});
