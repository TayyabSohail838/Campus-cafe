import { Image, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// The cafe logo: "COZY KAFE" in round retro letters, with a coffee bean as the O.
// The picture has only the letters (the rest is see-through), so tintColor can
// paint them any colour: brown on the cream screens, cream on the brown screens.
// size "small"  - Menu and Profile headers
// size "medium" - Login and Sign Up screens
// size "large"  - splash screen
const LOGO = require('../assets/images/cozy-kafe-logo.png');

export default function Logo({ size = 'small', color = COLORS.brown }) {
  let sizeStyle = styles.small;
  if (size === 'medium') {
    sizeStyle = styles.medium;
  }
  if (size === 'large') {
    sizeStyle = styles.large;
  }

  return (
    <Image
      source={LOGO}
      resizeMode="contain"
      style={[sizeStyle, { tintColor: color }]}
      accessibilityLabel="Cozy Kafe"
    />
  );
}

// Width and height of each size. The picture is 499 x 362 pixels, so every
// width is height x 499 / 362, which keeps the letters from stretching.
const styles = StyleSheet.create({
  small: {
    width: 69,
    height: 50,
  },
  medium: {
    width: 152,
    height: 110,
  },
  large: {
    width: 262,
    height: 190,
  },
});
