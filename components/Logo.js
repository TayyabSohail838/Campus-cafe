import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

// The cafe logo: big serif "GC" letters with the cafe name.
// size "small"  - header of the menu (side by side)
// size "medium" - Login and Sign Up screens (stacked)
// size "large"  - splash screen (stacked)
export default function Logo({ size = 'small', color = COLORS.brown }) {
  const isStacked = size !== 'small';
  const isLarge = size === 'large';

  return (
    <View style={isStacked ? styles.column : styles.row}>
      <Text style={[styles.mark, isStacked && styles.markMedium, isLarge && styles.markLarge, { color }]}>
        GC
      </Text>
      <View style={isStacked && styles.centerText}>
        <Text style={[styles.name, isStacked && styles.nameMedium, isLarge && styles.nameLarge, { color }]}>
          GCUF CHAI
        </Text>
        <View style={styles.subRow}>
          {/* thin lines on both sides of "CORNER", only on the stacked logo */}
          {isStacked && <View style={[styles.line, { backgroundColor: color }]} />}
          <Text style={[styles.subName, isStacked && styles.subNameMedium, isLarge && styles.subNameLarge, { color }]}>
            CORNER
          </Text>
          {isStacked && <View style={[styles.line, { backgroundColor: color }]} />}
        </View>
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
    fontSize: 42,
    // Playfair needs about 1.35 x its size in height. A smaller lineHeight makes
    // iPhone push the letters down and cut them off, so give it the full height
    // and pull the next line back up with a negative margin instead.
    lineHeight: 57,
    marginVertical: -3,
    letterSpacing: -2, // pulls G and C closer, like one monogram
    marginRight: 8,
  },
  markMedium: {
    fontSize: 64,
    lineHeight: 87,
    marginVertical: -5,
    marginRight: 0,
  },
  markLarge: {
    fontSize: 120,
    lineHeight: 162,
    marginVertical: -11,
  },
  name: {
    fontFamily: FONTS.headingSemi,
    fontSize: 13,
    letterSpacing: 3,
  },
  nameMedium: {
    fontSize: 17,
    letterSpacing: 5,
  },
  nameLarge: {
    fontSize: 26,
    letterSpacing: 7,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 9,
    letterSpacing: 4,
  },
  subNameMedium: {
    fontSize: 11,
    letterSpacing: 6,
    marginTop: 4,
    marginHorizontal: 8,
  },
  subNameLarge: {
    fontSize: 15,
    letterSpacing: 8,
    marginTop: 6,
    marginHorizontal: 10,
  },
  line: {
    width: 28,
    height: 1,
    opacity: 0.6,
    marginTop: 6,
  },
});
