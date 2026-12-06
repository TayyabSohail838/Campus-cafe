import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display/700Bold';
import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import SplashView from '../components/SplashView';
import ScreenReveal, { rememberTap } from '../components/ScreenReveal';
import { WindowInsetsProvider } from '../components/SafeScreen';
import { CartProvider } from '../context/CartContext';
import { COLORS } from '../constants/theme';

// The navigation's own background is cream too, so no white ever shows
// around or behind a page (for example under the iPhone status bar).
const CAFE_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: COLORS.page, card: COLORS.page },
};

// How every new page is shown: on top of the old page, which stays visible
// underneath while the circle grows. On iPhone "containedTransparentModal" keeps
// the page inside our app's full screen area, so it also covers the status bar
// (plain "transparentModal" left a white strip at the top there).
const PRESENTATION = Platform.OS === 'ios' ? 'containedTransparentModal' : 'transparentModal';

// Keep the phone's own splash screen up until our fonts are ready.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    ...Ionicons.font, // load the icon font too, so icons never appear blank
  });
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
      // Show our own brown splash screen for 2.5 seconds, then the Login screen.
      const timer = setTimeout(() => {
        router.replace('/login');
        setShowSplash(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    // CartProvider shares one cart with every screen inside it.
    // WindowInsetsProvider shares the phone's notch and home bar sizes (SafeScreen.js).
    <CartProvider>
      <WindowInsetsProvider>
        {/* rememberTap notes where every touch lands, for the screen opening effect */}
        <View style={styles.container} onStartShouldSetResponderCapture={rememberTap}>
          <StatusBar style={showSplash ? 'light' : 'dark'} />
          {/* animation 'none': ScreenReveal does the opening effect instead.
              PRESENTATION (above): the old page stays visible underneath
              while the new page spreads over it. */}
          <ThemeProvider value={CAFE_THEME}>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'none',
                presentation: PRESENTATION,
                contentStyle: { backgroundColor: 'transparent' },
              }}
              screenLayout={({ children }) => <ScreenReveal>{children}</ScreenReveal>}
            />
          </ThemeProvider>
          {showSplash && <SplashView />}
        </View>
      </WindowInsetsProvider>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.page, // cream behind the first screen
    overflow: 'hidden', // nothing may stick out past the screen
  },
});
