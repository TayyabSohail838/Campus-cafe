import { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import SafeScreen, { StatusBarFade, useWindowInsets } from '../components/SafeScreen';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import ItemCard from '../components/ItemCard';
import BottomTabs from '../components/BottomTabs';
import { IMAGES } from '../constants/images';
import { ALL_ITEMS, openItemDetails } from '../constants/menu';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

const CATEGORIES = [
  { name: 'All', icon: 'grid-outline' },
  { name: 'Coffee', icon: 'cafe-outline' },
  { name: 'Tea', icon: 'leaf-outline' },
  { name: 'Snacks', icon: 'pizza-outline' },
  { name: 'Meals', icon: 'restaurant-outline' },
  { name: 'Fast Food', icon: 'fast-food-outline' },
];

// The coffees shown in the round "Popular Drinks" row.
const POPULAR = ALL_ITEMS.filter((item) => item.category === 'Coffee');

export default function ExploreScreen() {
  // The height of the phone's status bar / notch: the scrolling content starts below it.
  const insets = useWindowInsets();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Keep the items that match the chosen category AND the search text.
  const searchText = search.trim().toLowerCase();
  const shownItems = ALL_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });
  // Show the Popular Drinks row only when nothing is being searched or filtered.
  const showPopular = searchText === '' && selectedCategory === 'All';

  // Opens the Item Details page for the tapped card.
  function handleOpenItem(item) {
    openItemDetails(item);
  }

  function handleClearSearch() {
    setSearch('');
  }

  function handleCategoryPress(name) {
    setSelectedCategory(name);
  }

  const listHeader = (
    <View>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.subtitle}>Find your next campus favourite.</Text>

      {/* Search box: looks pressed into the page */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search coffee, chai, snacks..."
          placeholderTextColor={COLORS.muted}
          style={styles.searchInput}
        />
        {search !== '' && (
          <Pressable onPress={handleClearSearch} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((category) => {
          const isSelected = category.name === selectedCategory;
          return (
            <Pressable
              key={category.name}
              onPress={() => handleCategoryPress(category.name)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Ionicons name={category.icon} size={15} color={isSelected ? COLORS.cream : COLORS.brown} />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{category.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {showPopular && (
        <>
          <Text style={styles.sectionTitle}>Popular Drinks</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.popularRow}
          >
            {POPULAR.map((item) => {
              const photo = IMAGES[item.imageKey];
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenItem(item)}
                  style={({ pressed }) => [styles.popularItem, pressed && styles.pressed]}
                >
                  <View style={styles.popularCircle}>
                    <Image source={photo.thumb ? photo.thumb : photo.source} style={styles.popularImage} />
                  </View>
                  <Text style={styles.popularName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.popularPrice}>Rs. {item.price}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      )}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>{showPopular ? 'Everything' : 'Results'}</Text>
        <Text style={styles.count}>{shownItems.length} items</Text>
      </View>
    </View>
  );

  const emptyMessage = (
    <View style={styles.empty}>
      <Ionicons name="search-outline" size={44} color={COLORS.muted} />
      <Text style={styles.emptyText}>No items match "{search}"</Text>
    </View>
  );

  return (
    // No top padding here: the list scrolls right up to the top edge (see Home).
    <SafeScreen style={styles.screen} edges={[]}>
      <StatusBar style="dark" />
      <FlatList
        data={shownItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyMessage}
        contentContainerStyle={[styles.listContent, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <ItemCard item={item} />}
      />
      <BottomTabs active="Explore" />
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 32,
    color: COLORS.text,
    marginTop: 10,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    marginTop: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    boxShadow: 'inset 0px 2px 4px rgba(60, 40, 30, 0.14)', // pressed into the page
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
    height: '100%',
    outlineStyle: 'none',
  },
  chips: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    boxShadow: SHADOWS.small,
  },
  chipSelected: {
    backgroundColor: COLORS.brown,
    boxShadow: SHADOWS.button,
  },
  chipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.brown,
    marginLeft: 6,
  },
  chipTextSelected: {
    color: COLORS.cream,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 21,
    color: COLORS.text,
    marginTop: 14,
  },
  count: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.muted,
  },
  popularRow: {
    paddingTop: 12,
    paddingBottom: 10,
  },
  popularItem: {
    width: 86,
    alignItems: 'center',
    marginRight: 12,
  },
  popularCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: COLORS.card,
    overflow: 'hidden',
    boxShadow: SHADOWS.photo,
  },
  popularImage: {
    width: '100%',
    height: '100%',
  },
  popularName: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.text,
    marginTop: 8,
  },
  popularPrice: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontFamily: FONTS.headingSemi,
    fontSize: 17,
    color: COLORS.muted,
    marginTop: 10,
  },
});
