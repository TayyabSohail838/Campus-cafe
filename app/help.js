import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import PageHeader from '../components/PageHeader';
import BottomTabs from '../components/BottomTabs';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// Ways to reach the cafe. url opens the phone app, WhatsApp or the email app.
const CONTACTS = [
  { name: 'Call Us', icon: 'call', url: 'tel:+923000000000' },
  { name: 'WhatsApp', icon: 'logo-whatsapp', url: 'https://wa.me/923000000000' },
  { name: 'Email', icon: 'mail', url: 'mailto:help@cozykafe.pk' },
];

// Common questions. Tap a question to show or hide its answer.
const FAQS = [
  {
    question: 'How long does delivery take?',
    answer: 'Most orders reach your department or hostel in 15 to 20 minutes.',
  },
  {
    question: 'Can I pick up my order myself?',
    answer: 'Yes. Choose Cash on Delivery and collect it from the counter when it is ready.',
  },
  {
    question: 'How do I use a coupon?',
    answer: 'Type the code in Apply Coupon on the My Cart screen. Try CHAI10 for 10% off.',
  },
  {
    question: 'Can I change or cancel an order?',
    answer: 'Call us within 2 minutes of placing it, before we start preparing it.',
  },
  {
    question: 'Which payment methods do you take?',
    answer: 'Debit and credit cards, JazzCash, Easypaisa and cash on delivery.',
  },
];

// Cafe opening hours.
const HOURS = [
  { days: 'Monday - Friday', time: '8:00 AM - 8:00 PM' },
  { days: 'Saturday', time: '9:00 AM - 5:00 PM' },
  { days: 'Sunday', time: 'Closed' },
];

export default function HelpScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  // Which question is open (-1 = none).
  const [openIndex, setOpenIndex] = useState(-1);

  function handleContact(url) {
    Linking.openURL(url);
  }

  function handleToggleQuestion(index) {
    setOpenIndex(openIndex === index ? -1 : index);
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
        <PageHeader title="Help & Support" subtitle="We are here for you" style={styles.headerInScroll} />
        {/* Three raised contact tiles */}
        <View style={styles.contactRow}>
          {CONTACTS.map((contact) => (
            <Pressable
              key={contact.name}
              onPress={() => handleContact(contact.url)}
              style={({ pressed }) => [styles.contactTile, pressed && styles.pressed]}
            >
              <View style={styles.contactIcon}>
                <Ionicons name={contact.icon} size={20} color={COLORS.cream} />
              </View>
              <Text style={styles.contactName}>{contact.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Frequently Asked</Text>
        <View style={styles.card}>
          {FAQS.map((faq, index) => {
            const isOpen = index === openIndex;
            return (
              <View key={faq.question} style={index > 0 && styles.rowBorder}>
                <Pressable onPress={() => handleToggleQuestion(index)} style={styles.questionRow}>
                  <Text style={styles.question}>{faq.question}</Text>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.text} />
                </Pressable>
                {isOpen && <Text style={styles.answer}>{faq.answer}</Text>}
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Cafe Hours</Text>
        <View style={styles.card}>
          {HOURS.map((row, index) => (
            <View key={row.days} style={[styles.hoursRow, index > 0 && styles.rowBorder]}>
              <Ionicons name="time-outline" size={16} color={COLORS.caramel} />
              <Text style={styles.days}>{row.days}</Text>
              <Text style={[styles.time, row.time === 'Closed' && styles.closed]}>{row.time}</Text>
            </View>
          ))}
        </View>

        <View style={styles.locationCard}>
          <Ionicons name="location" size={18} color={COLORS.cream} />
          <Text style={styles.locationText}>Ground floor, next to the Main Library</Text>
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
    marginBottom: 12, // the gap the list used to have at its top
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contactTile: {
    width: '31%',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingVertical: 16,
    boxShadow: SHADOWS.card,
  },
  contactIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.button,
  },
  contactName: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.text,
    marginTop: 10,
  },
  sectionTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 17,
    color: COLORS.text,
    marginTop: 22,
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingHorizontal: 16,
    boxShadow: SHADOWS.card,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#EDE4D6',
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  question: {
    flex: 1,
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.text,
    marginRight: 10,
  },
  answer: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    paddingBottom: 14,
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
  },
  days: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    marginLeft: 10,
  },
  time: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.text,
  },
  closed: {
    color: '#B3261E',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.brown,
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    boxShadow: SHADOWS.button,
  },
  locationText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.cream,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
});
