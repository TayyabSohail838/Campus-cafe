import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../constants/theme';

// A labelled text box with an icon, used on the Login and Sign Up screens.
// When isPassword is true, the text is hidden and an eye button shows or hides it.
export default function AuthInput({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  isPassword,
  keyboardType,
}) {
  const [isHidden, setIsHidden] = useState(true); // password hidden at first
  const [isFocused, setIsFocused] = useState(false); // is the user typing in this box?

  function handleToggleHidden() {
    setIsHidden(!isHidden);
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputBox, isFocused && styles.inputBoxFocused]}>
        <Ionicons name={icon} size={18} color={isFocused ? COLORS.brown : COLORS.muted} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && isHidden}
          keyboardType={keyboardType}
          autoCapitalize={label === 'Full Name' ? 'words' : 'none'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {isPassword && (
          <Pressable onPress={handleToggleHidden} hitSlop={10}>
            <Ionicons
              name={isHidden ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={COLORS.muted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 8,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#BFAFA3',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: '#FFFDF7',
    boxShadow: 'inset 0px 2px 3px rgba(60, 40, 30, 0.14)', // the box looks pressed into the card
  },
  inputBoxFocused: {
    borderColor: COLORS.brown,
    boxShadow: 'inset 0px 2px 3px rgba(60, 40, 30, 0.14), 0px 0px 0px 3px rgba(75, 46, 43, 0.12)',
  },
  input: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
    height: '100%',
    outlineStyle: 'none', // hide the browser's blue focus outline on web
  },
});
