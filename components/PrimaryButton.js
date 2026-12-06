import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The big dark brown button used for "Continue" and "Create Account".
export default function PrimaryButton({ title, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.brown,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    boxShadow: SHADOWS.button,
  },
  pressed: {
    transform: [{ scale: 0.97 }, { translateY: 2 }], // pushed down
    boxShadow: '0px 1px 1px rgba(40, 20, 15, 0.35), 0px 4px 8px rgba(40, 20, 15, 0.2)',
  },
  text: {
    fontFamily: FONTS.bodySemi,
    fontSize: 16,
    color: COLORS.cream,
  },
});
