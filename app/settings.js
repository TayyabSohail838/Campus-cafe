import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { skipNextReveal } from '../components/ScreenReveal';
import PageHeader from '../components/PageHeader';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

const LANGUAGES = ['English', 'اردو'];

export default function SettingsScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { clearCart } = useCart();

  // On/off switches.
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [offers, setOffers] = useState(true);
  const [sounds, setSounds] = useState(false);
  const [languageIndex, setLanguageIndex] = useState(0);
  // A short message shown at the bottom after an action.
  const [message, setMessage] = useState('');

  // Switch to the next language in the list.
  function handleLanguage() {
    setLanguageIndex((languageIndex + 1) % LANGUAGES.length);
  }

  function handleClearCart() {
    clearCart();
    setMessage('Your cart is now empty.');
  }

  function handleChangePassword() {
    setMessage('A password reset link would be sent to your email.');
  }

  function handleEditProfile() {
    router.navigate('/profile');
  }

  function handleLogOut() {
    skipNextReveal(); // open without the circle (see ScreenReveal.js)
    router.replace('/login');
  }

  // One row with an icon, a label and a switch.
  function renderSwitchRow(icon, label, value, onChange, isFirst) {
    return (
      <View style={[styles.row, !isFirst && styles.rowBorder]}>
        <View style={styles.rowIcon}>
          <Ionicons name={icon} size={16} color={COLORS.cream} />
        </View>
        <Text style={styles.rowText}>{label}</Text>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: '#D9CFC2', true: COLORS.brown }}
          thumbColor={value ? COLORS.caramel : COLORS.card}
          activeThumbColor={COLORS.caramel} // the browser uses this when the switch is on
        />
      </View>
    );
  }

  // One row with an icon, a label, an optional value and an arrow.
  function renderLinkRow(icon, label, onPress, value, isFirst) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.row, !isFirst && styles.rowBorder, pressed && styles.rowPressed]}
      >
        <View style={styles.rowIcon}>
          <Ionicons name={icon} size={16} color={COLORS.cream} />
        </View>
        <Text style={styles.rowText}>{label}</Text>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
      </Pressable>
    );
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
        <PageHeader title="Settings" subtitle="Make the app yours" style={styles.headerInScroll} />
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          {renderSwitchRow('notifications', 'Order updates', orderUpdates, setOrderUpdates, true)}
          {renderSwitchRow('pricetag', 'Offers and deals', offers, setOffers, false)}
          {renderSwitchRow('volume-high', 'Sounds', sounds, setSounds, false)}
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          {renderLinkRow('language', 'Language', handleLanguage, LANGUAGES[languageIndex], true)}
          {renderLinkRow('cart', 'Clear cart', handleClearCart, '', false)}
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          {renderLinkRow('lock-closed', 'Change password', handleChangePassword, '', true)}
          {renderLinkRow('person', 'Edit profile', handleEditProfile, '', false)}
        </View>

        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Ionicons name="information" size={16} color={COLORS.cream} />
            </View>
            <Text style={styles.rowText}>App version</Text>
            <Text style={styles.rowValue}>1.0.0</Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowIcon}>
              <Ionicons name="school" size={15} color={COLORS.cream} />
            </View>
            <Text style={styles.rowText}>Made for CSI-513 Assignment 1</Text>
          </View>
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <Pressable
          onPress={handleLogOut}
          style={({ pressed }) => [styles.logOut, pressed && styles.pressed]}
        >
          <Ionicons name="log-out-outline" size={20} color="#B3261E" />
          <Text style={styles.logOutText}>Log Out</Text>
        </Pressable>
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
    marginBottom: 4, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 16,
    color: COLORS.text,
    marginTop: 18,
    marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingHorizontal: 16,
    boxShadow: SHADOWS.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#EDE4D6',
  },
  rowPressed: {
    opacity: 0.6,
  },
  rowIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  rowText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
  },
  rowValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.muted,
    marginRight: 6,
  },
  message: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: '#3E7B3A',
    textAlign: 'center',
    marginTop: 16,
  },
  logOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    marginTop: 20,
    boxShadow: SHADOWS.card,
  },
  logOutText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 16,
    color: '#B3261E',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
