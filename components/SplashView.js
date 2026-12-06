import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Logo from './Logo';
import { COLORS, FONTS } from '../constants/theme';

// The dark brown welcome screen shown for a moment when the app opens.
export default function SplashView() {
  // Which of the three dots is lit up right now (0, 1 or 2).
  const [activeDot, setActiveDot] = useState(0);
  // Animated value from 0 (hidden) to 1 (fully shown) for the logo.
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade the logo in and slide it up a little.
    Animated.timing(appear, { toValue: 1, duration: 800, useNativeDriver: Platform.OS !== 'web' }).start(); // the browser cannot use the native driver

    // Move the lit dot along every 400 ms, like a loading indicator.
    const timer = setInterval(() => {
      setActiveDot((dot) => (dot + 1) % 3);
    }, 400);
    return () => clearInterval(timer); // stop the timer when the splash closes
  }, [appear]);

  const logoMotion = {
    opacity: appear,
    transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };

  return (
    <View style={styles.container}>
      {/* Dark brown background, a little lighter at the top */}
      <LinearGradient
        colors={['#4A2521', '#2C1512', '#1B0C0A']}
        style={StyleSheet.absoluteFill}
      />
      {/* A soft warm glow behind the logo */}
      <View style={styles.glow} />

      <Animated.View style={logoMotion}>
        <Logo size="large" color={COLORS.cream} />
      </Animated.View>

      <View style={styles.bottom}>
        <Text style={styles.tagline}>Brewed for busy campus days</Text>
        <View style={styles.dots}>
          {[0, 1, 2].map((dot) => (
            <View key={dot} style={[styles.dot, dot === activeDot && styles.dotActive]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // cover the whole screen (written out in full: React Native 0.88 removed
    // StyleSheet.absoluteFillObject, so on a phone it no longer did anything)
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1, // makes the shadow round instead of square on iPhone
    backgroundColor: 'rgba(140, 70, 55, 0.35)', // same colour as the glow centre
    // a big blurred shadow around a tiny (invisible) dot makes a soft round glow
    boxShadow: '0px 0px 170px 120px rgba(140, 70, 55, 0.35)',
  },
  bottom: {
    position: 'absolute',
    bottom: 70,
    alignItems: 'center',
  },
  tagline: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.cream,
    opacity: 0.75,
    letterSpacing: 1.5,
  },
  dots: {
    flexDirection: 'row',
    marginTop: 18,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.cream,
    opacity: 0.5,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.caramel,
    opacity: 1,
  },
});
