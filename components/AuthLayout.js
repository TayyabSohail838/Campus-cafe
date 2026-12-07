import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import SafeScreen, { useWindowInsets } from './SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Logo from './Logo';
import { COLORS } from '../constants/theme';

// The shared look of the Login and Sign Up screens:
// dark brown background, the logo at the top, and a cream card for the form.
// "children" is whatever the screen puts inside <AuthLayout> ... </AuthLayout>.
export default function AuthLayout({ children }) {
  // The status bar height: the form starts below it, but can scroll up under it.
  const insets = useWindowInsets();

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <LinearGradient colors={['#4A2521', '#2C1512', '#1B0C0A']} style={StyleSheet.absoluteFill} />

      {/* No top padding here: the form scrolls right up to the top edge (see Home) */}
      <SafeScreen style={styles.flex} edges={['bottom', 'left', 'right']}>
        {/* Moves the form up when the keyboard opens on iPhone */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.logo}>
              <Logo size="medium" color={COLORS.cream} />
            </View>
            <View style={styles.card}>{children}</View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeScreen>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1, // lets the content fill the screen so it can be centred
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    alignItems: 'center',
    marginBottom: 28,
  },
  card: {
    backgroundColor: '#FFF9EC',
    borderRadius: 32,
    paddingHorizontal: 22,
    paddingVertical: 28,
    // dark edge under the card, a big soft shadow, and light on the top edge
    boxShadow:
      '0px 6px 4px rgba(0, 0, 0, 0.45), 0px 22px 36px rgba(0, 0, 0, 0.4), inset 0px 1px 1px rgba(255, 255, 255, 1)',
  },
});
