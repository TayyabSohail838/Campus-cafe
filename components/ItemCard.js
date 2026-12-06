import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { openItemDetails } from '../constants/menu';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// A raised card for one item, used on the Explore screen.
// Tap the card to open its details, the heart to save it, and + to add it to the cart.
export default function ItemCard({ item }) {
  const { addToCart, toggleFavourite, isFavourite } = useCart();
  const photo = IMAGES[item.imageKey];
  const isSaved = isFavourite(item.id);

  function handleOpen() {
    openItemDetails(item);
  }

  function handleHeart() {
    toggleFavourite(item);
  }

  function handleAdd() {
    addToCart({ id: item.id, name: item.name, price: item.price, quantity: 1, imageKey: item.imageKey });
  }

  return (
    <Pressable
      onPress={handleOpen}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.imageBox}>
        {photo ? (
          <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.image} />
        ) : (
          <Ionicons name="restaurant-outline" size={34} color={COLORS.caramel} />
        )}
        <Pressable onPress={handleHeart} hitSlop={6} style={styles.heart}>
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={16}
            color={isSaved ? '#E0483E' : COLORS.brown}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={styles.category}>{item.category.toUpperCase()}</Text>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>Rs. {item.price}</Text>
          <Pressable
            onPress={handleAdd}
            hitSlop={6}
            style={({ pressed }) => [styles.addCircle, pressed && styles.addPressed]}
          >
            <Ionicons name="add" size={18} color={COLORS.cream} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%', // two cards side by side
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginBottom: 18,
    overflow: 'hidden',
    boxShadow: SHADOWS.card,
  },
  cardPressed: {
    transform: [{ scale: 0.96 }],
    boxShadow: SHADOWS.small,
  },
  imageBox: {
    height: 116,
    backgroundColor: '#EFE1CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 253, 248, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  body: {
    padding: 10,
  },
  category: {
    fontFamily: FONTS.bodySemi,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.caramel,
  },
  name: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
    color: COLORS.text,
    marginTop: 2,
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
    boxShadow: SHADOWS.button,
  },
  addPressed: {
    transform: [{ scale: 0.9 }],
  },
});
