import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { skipNextReveal } from '../components/ScreenReveal';
import Logo from '../components/Logo';
import BottomTabs from '../components/BottomTabs';
import { useCart } from '../context/CartContext';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

const BANNER_DARK = '#1E1411'; // dark coffee colour of the banner

// The rows of the account menu.
const MENU_ROWS = [
  { name: 'Payment Method', icon: 'card-outline', path: '/payment-methods' },
  { name: 'Order History', icon: 'bag-handle-outline', path: '/orders' },
  { name: 'Saved Items', icon: 'heart-outline', path: '/favourites' },
  { name: 'Help & Support', icon: 'headset-outline', path: '/help' },
  { name: 'Settings', icon: 'settings', path: '/settings' },
];

export default function ProfileScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const { profile, setProfile } = useCart();

  // Edit Profile switches the name, email and phone to text boxes.
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(profile); // the details while they are being edited

  // Saved addresses.
  const [addresses, setAddresses] = useState([
    { label: 'Department', text: 'Computer Science Department, Room 12, Main Campus' },
  ]);
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newText, setNewText] = useState('');

  // First letters of the name, shown in the round picture (for example "SA").
  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

  // Tapping the picture opens the phone's photo gallery. The chosen photo is
  // cropped to a square and becomes the profile picture (instead of the initials).
  async function handlePickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], // photos only, no videos
      allowsEditing: true, // let the student crop it
      aspect: [1, 1], // a square crop fits the round picture
      quality: 0.7, // a smaller file is enough for a small picture
    });
    if (result.canceled) return; // the student closed the gallery without choosing
    const photo = result.assets[0].uri; // where the chosen photo is on the phone
    setProfile({ ...profile, photo: photo });
    setDraft({ ...draft, photo: photo }); // so saving an edit does not undo the new photo
  }

  function handleEditProfile() {
    if (isEditing) {
      setProfile(draft); // Save
    } else {
      setDraft(profile); // start editing from the saved details
    }
    setIsEditing(!isEditing);
  }

  // The last order is shown on the Order Confirmed screen.
  function handleViewOrders() {
    router.push('/confirmed');
  }

  function handleToggleAddAddress() {
    setIsAdding(!isAdding);
  }

  function handleSaveAddress() {
    if (newText.trim() === '') {
      return;
    }
    const label = newLabel.trim() === '' ? 'Other' : newLabel.trim();
    setAddresses([...addresses, { label: label, text: newText.trim() }]);
    setNewLabel('');
    setNewText('');
    setIsAdding(false);
  }

  // Each menu row opens its screen.
  function handleMenuPress(row) {
    router.push(row.path);
  }

  function handleLogOut() {
    skipNextReveal(); // open without the circle (see ScreenReveal.js)
    router.replace('/login');
  }

  return (
    // No top padding here: the page scrolls right up to the top edge (see Home).
    <SafeScreen style={styles.screen} edges={[]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        {/* The top row: picture, then name, email and phone, and on the right
            the logo with the bell under it */}
        <View style={styles.profileRow}>
          {/* Tap the picture (or the camera badge) to upload a photo */}
          <Pressable onPress={handlePickPhoto} style={({ pressed }) => pressed && styles.pressed}>
            <View style={styles.avatar}>
              {profile.photo ? (
                <Image source={{ uri: profile.photo }} style={styles.avatarPhoto} />
              ) : (
                <Text style={styles.initials}>{initials}</Text>
              )}
            </View>
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={13} color={COLORS.cream} />
            </View>
          </Pressable>

          <View style={styles.profileInfo}>
            {/* Name, email and phone one under the other, then the Edit Profile button.
                Each line gets the whole width next to the picture. */}
            {isEditing ? (
              <TextInput
                value={draft.name}
                onChangeText={(text) => setDraft({ ...draft, name: text })}
                placeholder="Name"
                style={[styles.input, styles.nameInput]}
              />
            ) : (
              <Text style={styles.name} numberOfLines={1}>{profile.name}</Text>
            )}

            {isEditing ? (
              <>
                <TextInput
                  value={draft.email}
                  onChangeText={(text) => setDraft({ ...draft, email: text })}
                  placeholder="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
                <TextInput
                  value={draft.phone}
                  onChangeText={(text) => setDraft({ ...draft, phone: text })}
                  placeholder="Phone"
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </>
            ) : (
              <>
                <Text style={styles.contact} numberOfLines={1}>{profile.email}</Text>
                <Text style={styles.contact}>{profile.phone}</Text>
              </>
            )}

            <Pressable onPress={handleEditProfile} style={styles.editPill}>
              <Ionicons name={isEditing ? 'checkmark' : 'pencil'} size={13} color={COLORS.muted} />
              <Text style={styles.editText}>{isEditing ? 'Save' : 'Edit Profile'}</Text>
            </Pressable>
          </View>

          <View style={styles.brandColumn}>
            <Logo />
            <View style={styles.bellBox}>
              <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
              <View style={styles.bellDot} />
            </View>
          </View>

        </View>

        {/* Dark "favourite brew" banner */}
        <View style={styles.brewShadow}>
          <View style={styles.brew}>
            {/* soft warm light behind the cup */}
            <LinearGradient
              colors={['rgba(120, 80, 50, 0)', 'rgba(120, 80, 50, 0.45)']}
              start={{ x: 0.4, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            {/* round cup photo, raised off the banner */}
            <View style={styles.brewPlate}>
              <Image
                source={require('../assets/images/caramel-thumb.jpg')}
                style={styles.brewImage}
              />
            </View>
            <View style={styles.brewText}>
              <Text style={styles.brewTitle}>Have a favourite brew?</Text>
              <Text style={styles.brewSub}>Reorder your past orders in a single tap.</Text>
              <Pressable
                onPress={handleViewOrders}
                style={({ pressed }) => [styles.brewButton, pressed && styles.pressed]}
              >
                <Text style={styles.brewButtonText}>View Orders</Text>
                <Ionicons name="arrow-forward" size={11} color={COLORS.text} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* My Addresses */}
        <View style={styles.sectionRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="location-outline" size={17} color={COLORS.cream} />
          </View>
          <Text style={styles.sectionTitle}>My Addresses</Text>
          <Text style={styles.viewAll}>{addresses.length} saved</Text>
        </View>

        {addresses.map((address, index) => (
          <View key={address.label + index} style={styles.addressCard}>
            <View style={styles.homeCircle}>
              <Ionicons
                name={index === 0 ? 'school-outline' : 'home-outline'}
                size={22}
                color={COLORS.text}
              />
            </View>
            <View style={styles.addressInfo}>
              <View style={styles.addressTitleRow}>
                <Text style={styles.addressLabel}>{address.label}</Text>
              </View>
              <Text style={styles.addressText}>{address.text}</Text>
              <Text style={styles.addressText}>{profile.phone}</Text>
            </View>
          </View>
        ))}

        {isAdding && (
          <View style={styles.addressCard}>
            <View style={styles.addressInfo}>
              <TextInput
                value={newLabel}
                onChangeText={setNewLabel}
                placeholder="Label (for example Hostel)"
                style={styles.input}
              />
              <TextInput
                value={newText}
                onChangeText={setNewText}
                placeholder="Building and room"
                style={styles.input}
              />
              <Pressable onPress={handleSaveAddress} style={styles.saveButton}>
                <Text style={styles.saveText}>Save Address</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Dashed "Add New Address" box */}
        <Pressable onPress={handleToggleAddAddress} style={styles.addAddress}>
          <Ionicons name={isAdding ? 'close' : 'add'} size={18} color={COLORS.text} />
          <Text style={styles.addAddressText}>{isAdding ? 'Cancel' : 'Add New Address'}</Text>
        </Pressable>

        {/* Account menu */}
        <View style={styles.menuCard}>
          {MENU_ROWS.map((row, index) => (
            <Pressable
              key={row.name}
              onPress={() => handleMenuPress(row)}
              style={({ pressed }) => [
                styles.menuRow,
                index > 0 && styles.menuRowBorder,
                pressed && styles.menuRowPressed,
              ]}
            >
              <Ionicons name={row.icon} size={21} color={COLORS.text} />
              <Text style={styles.menuText}>{row.name}</Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleLogOut}
          style={({ pressed }) => [styles.logOut, pressed && styles.pressed]}
        >
          <Ionicons name="log-out-outline" size={20} color="#B3261E" />
          <Text style={styles.logOutText}>Log Out</Text>
        </Pressable>
      </ScrollView>

      <BottomTabs active="Profile" />
      {/* Cream fade behind the status bar while content scrolls under it */}
      <StatusBarFade />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  brandColumn: {
    alignSelf: 'flex-start', // stays at the top of the row
    alignItems: 'flex-end', // logo and bell lined up on the right edge
    marginLeft: 8,
  },
  bellBox: {
    marginTop: 12,
    marginRight: 4,
  },
  bellDot: {
    position: 'absolute',
    top: 1,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.brown,
    borderWidth: 1.5,
    borderColor: COLORS.page,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.brown,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.card,
    boxShadow: SHADOWS.photo,
  },
  avatarPhoto: {
    width: 88, // the circle (96) minus its 4 px white border on each side
    height: 88,
    borderRadius: 44,
  },
  initials: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.cream,
  },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    fontFamily: FONTS.headingSemi,
    fontSize: 24,
    color: COLORS.text,
    marginBottom: 2,
  },
  contact: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    marginTop: 3,
  },
  editPill: {
    alignSelf: 'flex-start', // only as wide as its words, not the whole column
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    boxShadow: SHADOWS.small,
  },
  editText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginLeft: 5,
  },
  nameInput: {
    fontSize: 15,
  },
  input: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginBottom: 6,
    backgroundColor: '#FFFFFF',
    boxShadow: 'inset 0px 2px 3px rgba(60, 40, 30, 0.12)',
    outlineStyle: 'none',
  },
  brewShadow: {
    borderRadius: 18,
    marginTop: 18,
    boxShadow: '0px 5px 3px rgba(20, 10, 8, 0.4), 0px 12px 18px rgba(20, 10, 8, 0.25)',
  },
  brew: {
    height: 116,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: BANNER_DARK,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  brewPlate: {
    position: 'absolute',
    right: 26,
    top: 14,
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: '#EFE7DA', // looks like the saucer's rim
    overflow: 'hidden',
    boxShadow: '0px 6px 4px rgba(0, 0, 0, 0.45), 0px 12px 18px rgba(0, 0, 0, 0.35)',
  },
  brewImage: {
    width: 82,
    height: 82,
  },
  brewText: {
    width: '58%',
  },
  brewTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
    color: COLORS.cream,
  },
  brewSub: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.cream,
    marginTop: 4,
  },
  brewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: COLORS.cream,
    borderRadius: 4,
    paddingVertical: 4,
    paddingHorizontal: 7,
    marginTop: 9,
  },
  brewButtonText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 9,
    color: COLORS.text,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOWS.small,
  },
  sectionTitle: {
    flex: 1,
    fontFamily: FONTS.headingSemi,
    fontSize: 17,
    color: COLORS.text,
    marginLeft: 12,
  },
  viewAll: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.text,
  },
  addressCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#9C8E84',
    padding: 12,
    marginBottom: 10,
    boxShadow: SHADOWS.card,
  },
  homeCircle: {
    width: 32, // keeps the same space for the icon, now without a background
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressInfo: {
    flex: 1,
    marginLeft: 10,
  },
  addressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  addressLabel: {
    fontFamily: FONTS.headingSemi,
    fontSize: 16,
    color: COLORS.text,
  },
  addressText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.text,
  },
  saveButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.brown,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
    boxShadow: SHADOWS.button,
  },
  saveText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.cream,
  },
  addAddress: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed', // the dashed outline from the reference
    borderColor: '#9C8E84',
    marginBottom: 18,
  },
  addAddressText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
  },
  menuCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    boxShadow: SHADOWS.card,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
  },
  menuRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#EDE4D6',
  },
  menuRowPressed: {
    opacity: 0.6,
  },
  menuText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
  },
  logOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    marginTop: 16,
    boxShadow: SHADOWS.card,
  },
  logOutText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 16,
    color: '#B3261E',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
