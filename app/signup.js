import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { skipNextReveal } from '../components/ScreenReveal';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';
import PrimaryButton from '../components/PrimaryButton';
import SocialButtons from '../components/SocialButtons';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS } from '../constants/theme';

// The Sign Up screen, opened from the Login screen.
export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false); // the terms checkbox
  const [error, setError] = useState('');

  // Runs when the checkbox is tapped: tick or untick it.
  function handleToggleAgree() {
    setAgreed(!agreed);
  }

  // Runs when Create Account is tapped.
  const { profile, setProfile } = useCart();

  function handleCreateAccount() {
    if (fullName.trim() === '' || email.trim() === '' || password === '') {
      setError('Please fill in all the fields.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms and Privacy Policy.');
      return;
    }
    // Open the menu and send the first name, so it can greet the student.
    const firstName = fullName.trim().split(' ')[0];
    // Remember the name and email for the Profile screen.
    setProfile({ ...profile, name: fullName.trim(), email: email.trim() });
    skipNextReveal(); // open without the circle (see ScreenReveal.js)
    router.replace({ pathname: '/', params: { name: firstName } });
  }

  // Runs when "Log In" is tapped: go to the Login screen.
  function handleGoToLogin() {
    skipNextReveal(); // open without the circle (see ScreenReveal.js)
    router.replace('/login');
  }

  return (
    <AuthLayout>
      <Text style={styles.title}>Create Your Account</Text>
      <Text style={styles.subtitle}>Join GCUF Chai Corner and enjoy fresh chai and snacks.</Text>

      <AuthInput
        label="Full Name"
        icon="person-outline"
        placeholder="Enter your full name"
        value={fullName}
        onChangeText={setFullName}
      />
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

      <Pressable style={styles.agreeRow} onPress={handleToggleAgree}>
        <Ionicons
          name={agreed ? 'checkbox' : 'square-outline'}
          size={20}
          color={COLORS.brown}
        />
        <Text style={styles.agreeText}>
          I agree to the <Text style={styles.underline}>Terms of Policy</Text> and{' '}
          <Text style={styles.underline}>Privacy Policy</Text>
        </Text>
      </Pressable>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <PrimaryButton title="Create Account" onPress={handleCreateAccount} />
      <SocialButtons label="Or sign up with" />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>Already have an account? </Text>
        <Pressable onPress={handleGoToLogin} hitSlop={8}>
          <Text style={styles.link}>Log In</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 22,
    paddingHorizontal: 10,
  },
  agreeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  agreeText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 8,
  },
  underline: {
    fontFamily: FONTS.bodySemi,
    textDecorationLine: 'underline',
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
