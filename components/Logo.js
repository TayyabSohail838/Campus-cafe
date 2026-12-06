import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

// The cafe logo: big serif "GC" letters next to the cafe name.
// size "small" is for the header, size "large" is for the splash screen.
export default function Logo({ size = 'small', color = COLORS.brown }) {
  const isLarge = size === 'large';

  return (
    <View style={isLarge ? styles.column : styles.row}>
      <Text style={[styles.mark, isLarge && styles.markLarge, { color }]}>GC</Text>
      <View style={isLarge && styles.centerText}>
        <Text style={[styles.name, isLarge && styles.nameLarge, { color }]}>GCUF CHAI</Text>
        <Text style={[styles.subName, isLarge && styles.subNameLarge, { color }]}>CORNER</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    alignItems: 'center',
  },
  centerText: {
    alignItems: 'center',
  },
  mark: {
    fontFamily: FONTS.heading,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -2, // pulls G and C closer, like one monogram
    marginRight: 8,
  },
  markLarge: {
    fontSize: 110,
    lineHeight: 130,
    marginRight: 0,
  },
  name: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    letterSpacing: 3,
  },
  nameLarge: {
    fontSize: 22,
    letterSpacing: 6,
  },
  subName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 9,
    letterSpacing: 4,
    textAlign: 'center',
  },
  subNameLarge: {
    fontSize: 15,
    letterSpacing: 8,
    marginTop: 4,
  },
});
