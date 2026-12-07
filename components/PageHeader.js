import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { goBackAnimated, skipNextReveal } from './ScreenReveal';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The top of the smaller pages opened from Profile: a round back button,
// a serif title and a short line under it.
// style (optional): extra layout for the header, for example when it sits inside a ScrollView.
export default function PageHeader({ title, subtitle, style }) {
  function handleBack() {
    if (router.canGoBack()) {
      goBackAnimated(); // shrinks this screen away, then goes back
    } else {
      skipNextReveal(); // open without the circle (see ScreenReveal.js)
      router.replace('/profile');
    }
  }

  return (
    <View style={[styles.header, style]}>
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
    paddingHorizontal: 6, // a small gap, so a long title never touches the back button
  },
  title: {
    fontFamily: FONTS.headingSemi,
    fontSize: 26,
    color: COLORS.text,
    textAlign: 'center', // if a long title breaks onto 2 lines, both stay centred
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
    textAlign: 'center',
  },
  spacer: {
    width: 44,
  },
});
