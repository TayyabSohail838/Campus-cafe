import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';
import PrimaryButton from '../components/PrimaryButton';
import SocialButtons from '../components/SocialButtons';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS } from '../constants/theme';

// The Login screen. It opens after the splash screen.
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Runs when Continue is tapped.
  const { profile, setProfile } = useCart();

  function handleContinue() {
    if (email.trim() === '' || password === '') {
      setError('Please enter your email and password.');
      return;
    }
    // Remember the email for the Profile screen.
    setProfile({ ...profile, email: email.trim() });
    // replace (not push) so the back button does not return to Login
    router.replace('/');
  }

  // Runs when "Sign Up" is tapped.
  function handleGoToSignup() {
    router.push('/signup');
  }

  return (
    <AuthLayout>
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Your favourite drink is a tap away.</Text>

      <AuthInput
        label="Email Address"
        icon="mail-outline"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <AuthInput
        label="Password"
        icon="lock-closed-outline"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        isPassword
      />

      <Text style={styles.forgot}>Forgot Password?</Text>
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <PrimaryButton title="Continue" onPress={handleContinue} />
      <SocialButtons label="Or continue with" />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>Don't have an account? </Text>
        <Pressable onPress={handleGoToSignup} hitSlop={8}>
          <Text style={styles.link}>Sign Up</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  forgot: {
    alignSelf: 'flex-end',
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.brown,
    textDecorationLine: 'underline',
    marginTop: -6,
    marginBottom: 10,
  },
  error: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: '#B3261E',
    marginBottom: 6,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  switchText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
  },
  link: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    color: COLORS.brown,
  },
});
