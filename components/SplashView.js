import { StyleSheet, Text, View } from 'react-native';
import Logo from './Logo';
import { COLORS, FONTS } from '../constants/theme';

// The dark brown welcome screen shown for a moment when the app opens.
export default function SplashView() {
  return (
    <View style={styles.container}>
      <Logo size="large" color={COLORS.cream} />

      <View style={styles.bottom}>
        <Text style={styles.tagline}>Fresh chai for busy campus days</Text>
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject, // cover the whole screen
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    position: 'absolute',
    bottom: 70,
    alignItems: 'center',
  },
  tagline: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 14,
    color: COLORS.cream,
    opacity: 0.8,
    letterSpacing: 1,
  },
  dots: {
    flexDirection: 'row',
    marginTop: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.cream,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.caramel,
  },
});
