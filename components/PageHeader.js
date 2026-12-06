import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { goBackAnimated, skipNextReveal } from './ScreenReveal';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The top of the smaller pages opened from Profile: a round back button,
// a serif title and a short line under it.
export default function PageHeader({ title, subtitle }) {
  function handleBack() {
    if (router.canGoBack()) {
      goBackAnimated(); // shrinks this screen away, then goes back
    } else {
      skipNextReveal(); // open without the circle (see ScreenReveal.js)
      router.replace('/profile');
    }
  }

  return (
    <View style={styles.header}>
      <Pressable onPress={handleBack} style={styles.backButton}>
        <Ionicons name="chevron-back" size={22} color={COLORS.brown} />
      </Pressable>
      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {/* empty box the same size as the back button keeps the title centred */}
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: FONTS.headingSemi,
    fontSize: 26,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  spacer: {
    width: 44,
  },
});
