import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { openItemDetails } from '../constants/menu';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

export default function FavouritesScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { favourites, toggleFavourite, addToCart } = useCart();

  // Opens the Item Details page for the tapped card.
  function handleOpenItem(item) {
    openItemDetails(item);
  }

  // Heart button: removes the item from favourites (or adds it back).
  function handleToggleFavourite(item) {
    toggleFavourite(item);
  }

  function handleAddToCart(item) {
    addToCart({ id: item.id, name: item.name, price: item.price, quantity: 1, imageKey: item.imageKey });
  }

  // Add every saved item to the cart at once, then open My Cart.
  function handleAddAll() {
    favourites.forEach((item) => handleAddToCart(item));
    router.navigate('/cart');
  }

  function handleExplore() {
    router.navigate('/explore');
  }

  const isEmpty = favourites.length === 0;

  // The title. With nothing saved it stays at the top; with saved items it goes inside
  // the list, so it scrolls up together with the cards.
  const header = (
    <View style={[styles.header, !isEmpty && styles.headerInScroll]}>
      <Text style={styles.title}>Favourites</Text>
      <Text style={styles.subtitle}>
        {favourites.length} saved {favourites.length === 1 ? 'item' : 'items'}
      </Text>
    </View>
  );

  return (
    // Top padding only for the empty page: the list scrolls right up to the top edge.
    <SafeScreen style={styles.screen} edges={isEmpty ? ['top'] : []}>
      <StatusBar style="dark" />
      {isEmpty && header}

      {isEmpty ? (
        // Nothing saved yet
        <View style={styles.emptyBox}>
          <View style={styles.emptyCircle}>
            <Ionicons name="heart" size={46} color={COLORS.cream} />
          </View>
          <Text style={styles.emptyTitle}>No favourites yet</Text>
          <Text style={styles.emptyText}>Tap the heart on any item to save it here.</Text>
          <Pressable
            onPress={handleExplore}
            style={({ pressed }) => [styles.bigButton, styles.emptyButton, pressed && styles.pressed]}
          >
            <Ionicons name="search-outline" size={18} color={COLORS.cream} />
            <Text style={styles.bigButtonText}>Explore the Menu</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
          showsVerticalScrollIndicator={false}
        >
          {header}
          {favourites.map((item) => {
            const photo = IMAGES[item.imageKey];
            return (
              <Pressable
                key={item.id}
                onPress={() => handleOpenItem(item)}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              >
                <View style={styles.thumb}>
                  {photo ? (
                    <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.thumbImage} />
                  ) : (
                    <Ionicons name="restaurant-outline" size={28} color={COLORS.caramel} />
                  )}
                </View>

                <View style={styles.info}>
                  <Text style={styles.category}>{item.category.toUpperCase()}</Text>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <Text style={[styles.details, !item.details && styles.noDetails]} numberOfLines={2}>
                    {item.details ? item.details : 'No details yet'}
                  </Text>
                  <View style={styles.bottomRow}>
                    <Text style={styles.price}>Rs. {item.price}</Text>
                    <Pressable
                      onPress={() => handleAddToCart(item)}
                      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
                    >
                      <Ionicons name="bag-add-outline" size={13} color={COLORS.cream} />
                      <Text style={styles.addText}>Add</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Tap the heart to remove it from Favourites */}
                <Pressable onPress={() => handleToggleFavourite(item)} hitSlop={8} style={styles.heart}>
                  <Ionicons name="heart" size={17} color="#E0483E" />
                </Pressable>
              </Pressable>
            );
          })}

          <Pressable
            onPress={handleAddAll}
            style={({ pressed }) => [styles.bigButton, pressed && styles.pressed]}
          >
            <Ionicons name="bag-handle-outline" size={20} color={COLORS.cream} />
            <Text style={styles.bigButtonText}>Add All To Cart</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.cream} />
          </Pressable>
        </ScrollView>
      )}

      <BottomTabs active="Favourites" />
      {/* Cream fade behind the status bar while the list scrolls under it */}
      {!isEmpty && <StatusBarFade />}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 32,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  headerInScroll: {
    marginHorizontal: -20, // the list already has 20 px side padding: undo it for the header
    marginBottom: 12, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 12,
    marginBottom: 16,
    boxShadow: SHADOWS.card,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    boxShadow: SHADOWS.small,
  },
  thumb: {
    width: 92,
    height: 100,
    borderRadius: 12,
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
  info: {
    flex: 1,
    marginLeft: 14,
    paddingRight: 24, // room for the heart
  },
  category: {
    fontFamily: FONTS.bodySemi,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.caramel,
  },
  name: {
    fontFamily: FONTS.headingSemi,
    fontSize: 18,
    color: COLORS.text,
    marginTop: 2,
  },
  details: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.muted,
    marginTop: 3,
  },
  noDetails: {
    fontStyle: 'italic',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  price: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.brown,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.brown,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    boxShadow: SHADOWS.button,
  },
  addText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.cream,
  },
  heart: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FBE9E6',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  bigButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.brown,
    borderRadius: 30,
    height: 56,
    paddingHorizontal: 26,
    marginTop: 4,
    boxShadow: SHADOWS.button,
  },
  bigButtonText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.cream,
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
    alignSelf: 'stretch',
    justifyContent: 'center',
    gap: 12,
    marginTop: 26,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
