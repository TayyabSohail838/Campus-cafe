import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import PageHeader from '../components/PageHeader';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// Other ways to pay (no card needed).
const OTHER_METHODS = [
  { id: 'wallet', name: 'JazzCash / Easypaisa', detail: 'Pay from your mobile wallet', icon: 'phone-portrait-outline' },
  { id: 'cash', name: 'Cash on Delivery', detail: 'Pay when your order arrives', icon: 'cash-outline' },
];

export default function PaymentMethodsScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { cards, setCards } = useCart();
  const [selected, setSelected] = useState(cards.length > 0 ? cards[0].id : 'cash'); // the default method

  // The Add New Card form.
  const [isAdding, setIsAdding] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [error, setError] = useState('');

  function handleSelect(id) {
    setSelected(id);
  }

  function handleToggleAdd() {
    setIsAdding(!isAdding);
    setError('');
  }

  function handleRemoveCard(id) {
    setCards(cards.filter((card) => card.id !== id));
    if (selected === id) {
      setSelected('cash');
    }
  }

  // Check the form, then save the card. Only the last 4 digits are kept, never the full number.
  function handleSaveCard() {
    const digits = cardNumber.replace(/\s/g, ''); // remove spaces
    if (digits.length < 12 || holder.trim() === '' || expiry.trim() === '') {
      setError('Please enter the card number, name and expiry date.');
      return;
    }
    const newCard = {
      id: 'card' + Date.now(),
      holder: holder.trim(),
      last4: digits.slice(-4),
      expiry: expiry.trim(),
      brand: digits[0] === '5' ? 'Mastercard' : 'Visa', // cards starting with 5 are Mastercard
    };
    setCards([...cards, newCard]);
    setSelected(newCard.id);
    setCardNumber('');
    setHolder('');
    setExpiry('');
    setIsAdding(false);
    setError('');
  }

  return (
    // No top padding here: the header and content scroll right up to the top edge (see Home).
    <SafeScreen style={styles.screen} edges={[]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        {/* The header is inside the list, so it scrolls up with the content */}
        <PageHeader title="Payment Method" subtitle="Choose how you like to pay" style={styles.headerInScroll} />
        <Text style={styles.sectionTitle}>Saved Cards</Text>

        {cards.map((card) => {
          const isSelected = selected === card.id;
          return (
            <Pressable
              key={card.id}
              onPress={() => handleSelect(card.id)}
              style={({ pressed }) => [styles.cardShadow, pressed && styles.pressed]}
            >
              {/* A bank card drawn with a brown gradient */}
              <LinearGradient
                colors={['#6A3A33', '#2E1714']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bankCard}
              >
                <View style={styles.bankTop}>
                  <Text style={styles.bankName}>COZY KAFE</Text>
                  {isSelected ? (
                    <View style={styles.defaultTag}>
                      <Ionicons name="checkmark-circle" size={12} color={COLORS.brown} />
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  ) : (
                    <Pressable onPress={() => handleRemoveCard(card.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={16} color={COLORS.cream} />
                    </Pressable>
                  )}
                </View>
                {/* the gold chip */}
                <View style={styles.chip} />
                <Text style={styles.cardNumber}>••••  ••••  ••••  {card.last4}</Text>
                <View style={styles.bankBottom}>
                  <View>
                    <Text style={styles.smallLabel}>CARD HOLDER</Text>
                    <Text style={styles.cardValue}>{card.holder}</Text>
                  </View>
                  <View>
                    <Text style={styles.smallLabel}>EXPIRES</Text>
                    <Text style={styles.cardValue}>{card.expiry}</Text>
                  </View>
                  <Text style={styles.brand}>{card.brand}</Text>
                </View>
              </LinearGradient>
            </Pressable>
          );
        })}

        {isAdding && (
          <View style={styles.formCard}>
            <TextInput
              value={cardNumber}
              onChangeText={setCardNumber}
              placeholder="Card number"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              maxLength={19}
              style={styles.input}
            />
            <TextInput
              value={holder}
              onChangeText={setHolder}
              placeholder="Name on card"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
            <TextInput
              value={expiry}
              onChangeText={setExpiry}
              placeholder="Expiry (MM/YY)"
              placeholderTextColor={COLORS.muted}
              maxLength={5}
              style={styles.input}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable
              onPress={handleSaveCard}
              style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
            >
              <Text style={styles.saveText}>Save Card</Text>
            </Pressable>
          </View>
        )}

        <Pressable onPress={handleToggleAdd} style={styles.addCard}>
          <Ionicons name={isAdding ? 'close' : 'add'} size={18} color={COLORS.text} />
          <Text style={styles.addCardText}>{isAdding ? 'Cancel' : 'Add New Card'}</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Other Methods</Text>
        <View style={styles.listCard}>
          {OTHER_METHODS.map((method, index) => {
            const isSelected = selected === method.id;
            return (
              <Pressable
                key={method.id}
                onPress={() => handleSelect(method.id)}
                style={[styles.methodRow, index > 0 && styles.rowBorder]}
              >
                <View style={styles.methodIcon}>
                  <Ionicons name={method.icon} size={18} color={COLORS.cream} />
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodName}>{method.name}</Text>
                  <Text style={styles.methodDetail}>{method.detail}</Text>
                </View>
                <View style={styles.radio}>{isSelected && <View style={styles.radioDot} />}</View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.secureRow}>
          <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.muted} />
          <Text style={styles.secureText}>We only keep the last 4 digits of your card.</Text>
        </View>
      </ScrollView>

      <BottomTabs active="Profile" />
      {/* Cream fade behind the status bar while content scrolls under it */}
      <StatusBarFade />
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
    marginBottom: 8, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 17,
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 12,
  },
  cardShadow: {
    borderRadius: 20,
    marginBottom: 16,
    boxShadow: '0px 6px 4px rgba(40, 20, 15, 0.35), 0px 16px 24px rgba(40, 20, 15, 0.3)',
  },
  bankCard: {
    height: 186,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'space-between',
  },
  bankTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankName: {
    fontFamily: FONTS.headingSemi,
    fontSize: 13,
    letterSpacing: 3,
    color: COLORS.cream,
  },
  defaultTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F2C48D',
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  defaultText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 10,
    color: COLORS.brown,
  },
  chip: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#E2B56A',
    boxShadow: 'inset 0px 1px 2px rgba(255, 255, 255, 0.6), 0px 2px 3px rgba(0, 0, 0, 0.3)',
  },
  cardNumber: {
    fontFamily: FONTS.bodySemi,
    fontSize: 18,
    letterSpacing: 2,
    color: COLORS.cream,
  },
  bankBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  smallLabel: {
    fontFamily: FONTS.body,
    fontSize: 8,
    letterSpacing: 1,
    color: COLORS.cream,
    opacity: 0.7,
  },
  cardValue: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.cream,
    marginTop: 2,
  },
  brand: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    fontStyle: 'italic',
    color: COLORS.cream,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    boxShadow: SHADOWS.card,
  },
  input: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    boxShadow: 'inset 0px 2px 3px rgba(60, 40, 30, 0.12)',
    outlineStyle: 'none',
  },
  error: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: '#B3261E',
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: COLORS.brown,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.button,
  },
  saveText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: COLORS.cream,
  },
  addCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#9C8E84',
  },
  addCardText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },
  listCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingHorizontal: 16,
    boxShadow: SHADOWS.card,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#EDE4D6',
  },
  methodIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  methodInfo: {
    flex: 1,
    marginLeft: 12,
  },
  methodName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 14,
    color: COLORS.text,
  },
  methodDetail: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.text,
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
  },
  secureText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
