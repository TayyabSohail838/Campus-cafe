import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, Stack } from 'expo-router';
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
import { CartProvider } from '../context/CartContext';
import { COLORS } from '../constants/theme';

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
    <CartProvider>
      {/* rememberTap notes where every touch lands, for the screen opening effect */}
      <View style={styles.container} onStartShouldSetResponderCapture={rememberTap}>
        <StatusBar style={showSplash ? 'light' : 'dark'} />
        {/* animation 'none': ScreenReveal does the opening effect instead.
            presentation 'transparentModal': the old page stays visible underneath
            while the new page spreads over it. */}
        <Stack
          screenOptions={{ headerShown: false, animation: 'none', presentation: 'transparentModal' }}
          screenLayout={({ children }) => <ScreenReveal>{children}</ScreenReveal>}
        />
        {showSplash && <SplashView />}
      </View>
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
