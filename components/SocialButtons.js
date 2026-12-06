import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

// The "Or continue with" line and the Google, Facebook and Apple icons.
// They are for show only: real social login needs accounts set up with each company.
const SOCIALS = [
  { name: 'logo-google', color: '#DB4437' },
  { name: 'logo-facebook', color: '#1877F2' },
  { name: 'logo-apple', color: '#000000' },
];

export default function SocialButtons({ label }) {
  return (
    <View>
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.label}>{label}</Text>
        <View style={styles.line} />
      </View>
      <View style={styles.iconRow}>
        {SOCIALS.map((social) => (
          <View key={social.name} style={styles.iconCircle}>
            <Ionicons name={social.name} size={22} color={social.color} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#D9CBBE',
  },
  label: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginHorizontal: 10,
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    boxShadow: SHADOWS.small,
  },
});
