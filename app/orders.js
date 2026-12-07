import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import PageHeader from '../components/PageHeader';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../constants/images';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// Turn the saved time into text like "6 Dec, 2:45 PM".
function formatTime(placedAt) {
  const date = new Date(placedAt);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 === 0 ? 12 : hours % 12;
  return date.getDate() + ' ' + months[date.getMonth()] + ', ' + hours + ':' + minutes + ' ' + ampm;
}

// An order is "Preparing" for its first 20 minutes, then "Delivered".
function getStatus(placedAt) {
  const minutesAgo = (Date.now() - placedAt) / 60000;
  return minutesAgo < 20 ? 'Preparing' : 'Delivered';
}

export default function OrdersScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { orders, addToCart } = useCart();

  // Put every item of an old order back in the cart, then open My Cart.
  function handleReorder(order) {
    order.items.forEach((line) => addToCart({ ...line }));
    router.navigate('/cart');
  }

  function handleBrowse() {
    router.navigate('/');
  }

  const isEmpty = orders.length === 0;

  // The header. With no orders it stays at the top; with orders it goes inside the
  // list, so it scrolls up together with the cards.
  const header = (
    <PageHeader
      title="Order History"
      subtitle={orders.length + (orders.length === 1 ? ' order' : ' orders')}
      style={!isEmpty && styles.headerInScroll}
    />
  );

  return (
    // Top padding only for the empty page: the list scrolls right up to the top edge.
    <SafeScreen style={styles.screen} edges={isEmpty ? ['top'] : []}>
      <StatusBar style="dark" />
      {isEmpty && header}

      {isEmpty ? (
        <View style={styles.emptyBox}>
          <View style={styles.emptyCircle}>
            <Ionicons name="receipt-outline" size={44} color={COLORS.cream} />
          </View>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyText}>Your past orders will show up here.</Text>
          <Pressable
            onPress={handleBrowse}
            style={({ pressed }) => [styles.bigButton, pressed && styles.pressed]}
          >
            <Text style={styles.bigButtonText}>Order Something</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
          showsVerticalScrollIndicator={false}
        >
          {header}
          {orders.map((order) => {
            const status = getStatus(order.placedAt);
            const itemCount = order.items.reduce((sum, line) => sum + line.quantity, 0);
            return (
              <View key={order.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View>
                    <Text style={styles.orderId}>Order #{order.id}</Text>
                    <Text style={styles.time}>{formatTime(order.placedAt)}</Text>
                  </View>
                  <View style={[styles.status, status === 'Delivered' && styles.statusDone]}>
                    <Ionicons
                      name={status === 'Delivered' ? 'checkmark-circle' : 'time'}
                      size={12}
                      color={status === 'Delivered' ? '#3E7B3A' : '#9A6A1E'}
                    />
                    <Text style={[styles.statusText, status === 'Delivered' && styles.statusTextDone]}>
                      {status}
                    </Text>
                  </View>
                </View>

                {/* Small photos of the items, overlapping a little */}
                <View style={styles.itemsRow}>
                  <View style={styles.thumbs}>
                    {order.items.slice(0, 3).map((line, index) => {
                      const photo = IMAGES[line.imageKey];
                      return (
                        <View key={line.key} style={[styles.thumb, index > 0 && styles.thumbOverlap]}>
                          {photo ? (
                            <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.thumbImage} />
                          ) : (
                            <Ionicons name="restaurant-outline" size={18} color={COLORS.caramel} />
                          )}
                        </View>
                      );
                    })}
                  </View>
                  <Text style={styles.itemNames} numberOfLines={2}>
                    {order.items.map((line) => line.quantity + '× ' + line.name).join(', ')}
                  </Text>
                </View>

                <View style={styles.cardBottom}>
                  <View>
                    <Text style={styles.smallLabel}>{itemCount} items · {order.payment}</Text>
                    <Text style={styles.total}>Rs. {order.total}</Text>
                  </View>
                  <Pressable
                    onPress={() => handleReorder(order)}
                    style={({ pressed }) => [styles.reorderButton, pressed && styles.pressed]}
                  >
                    <Ionicons name="refresh" size={14} color={COLORS.cream} />
                    <Text style={styles.reorderText}>Reorder</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      <BottomTabs active="Profile" />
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
  headerInScroll: {
    marginHorizontal: -20, // the list already has 20 px side padding: undo it for the header
    marginBottom: 12, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    boxShadow: SHADOWS.card,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: {
    fontFamily: FONTS.headingSemi,
    fontSize: 16,
    color: COLORS.text,
  },
  time: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FBEFD6',
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  statusDone: {
    backgroundColor: '#E1EDD8',
  },
  statusText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 10,
    color: '#9A6A1E',
  },
  statusTextDone: {
    color: '#3E7B3A',
  },
  itemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EDE4D6',
  },
  thumbs: {
    flexDirection: 'row',
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.card,
    backgroundColor: '#EFE1CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: SHADOWS.photo,
  },
  thumbOverlap: {
    marginLeft: -12,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  itemNames: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    marginLeft: 12,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  smallLabel: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },
  total: {
    fontFamily: FONTS.bodySemi,
    fontSize: 18,
    color: COLORS.text,
    marginTop: 2,
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.brown,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 16,
    boxShadow: SHADOWS.button,
  },
  reorderText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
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
  bigButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.brown,
    borderRadius: 30,
    height: 54,
    marginTop: 26,
    boxShadow: SHADOWS.button,
  },
  bigButtonText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
    color: COLORS.cream,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
