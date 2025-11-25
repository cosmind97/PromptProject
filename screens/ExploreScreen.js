import React, { useState, useEffect, useMemo } from 'react';
import { 
  StyleSheet, View, Text, FlatList, TouchableOpacity, StatusBar, 
  TextInput, ScrollView, Keyboard, LayoutAnimation, Platform, useColorScheme 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, UrlTile, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import LocationCard from '../components/LocationCard';
import rawData from '../locatii.json';
import Colors from '../constants/Colors';
// Reanimated pentru Slide Down garantat și fluid
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, interpolate } from 'react-native-reanimated';

// NOTĂ: Am scos UIManager.setLayoutAnimationEnabledExperimental deoarece ești pe New Architecture

const detectCategory = (name) => {
  const n = name.toLowerCase();
  if (n.includes('coffee') || n.includes('café') || n.includes('tea') || n.includes('smoothie')) return 'coffee';
  if (n.includes('restaurant') || n.includes('bistro') || n.includes('pizzeria') || n.includes('trattoria') || n.includes('burger') || n.includes('house')) return 'restaurant';
  if (n.includes('pub') || n.includes('bar')) return 'pub';
  if (n.includes('fast-food') || n.includes('döner') || n.includes('shaorma')) return 'fastfood';
  return 'other';
};

const CATEGORIES = [
  { id: 'all', label: 'Toate', icon: 'apps-outline' },
  { id: 'restaurant', label: 'Restaurante', icon: 'restaurant-outline' },
  { id: 'coffee', label: 'Cafenele', icon: 'cafe-outline' },
  { id: 'pub', label: 'Pub-uri', icon: 'beer-outline' },
  { id: 'fastfood', label: 'Fast Food', icon: 'fast-food-outline' },
];

export default function ExploreScreen({ navigation }) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [viewMode, setViewMode] = useState('list');
  const [locations, setLocations] = useState([]);
  
  // State-uri filtrare
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterRating, setFilterRating] = useState(0);

  // --- ANIMAȚII ---
  const searchAnimation = useSharedValue(0);
  const toggleAnimation = useSharedValue(0);

  useEffect(() => {
    const processedData = rawData.map((item, index) => ({
      ...item,
      id: index.toString(),
      category: detectCategory(item.name),
      coordinate: { latitude: item.coordinates.lat, longitude: item.coordinates.long }
    }));
    setLocations(processedData);
  }, []);

  const toggleSearch = () => {
    const isOpen = searchAnimation.value > 0.5;
    searchAnimation.value = withTiming(isOpen ? 0 : 1, { duration: 300, easing: Easing.inOut(Easing.ease) });
    if (isOpen) Keyboard.dismiss();
  };

  const handleToggleMode = (mode) => {
    setViewMode(mode);
    toggleAnimation.value = withTiming(mode === 'list' ? 0 : 1, { duration: 200 });
  };

  const searchAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: interpolate(searchAnimation.value, [0, 1], [0, 110]),
      opacity: searchAnimation.value,
      overflow: 'hidden',
    };
  });

  const toggleSliderStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(toggleAnimation.value, [0, 1], [2, 42]) }]
    };
  });

  const filteredLocations = useMemo(() => {
    return locations.filter(loc => {
      const textMatch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || loc.address.toLowerCase().includes(searchQuery.toLowerCase());
      const catMatch = selectedCategory === 'all' || loc.category === selectedCategory;
      const ratingMatch = loc.rating >= filterRating;
      return textMatch && catMatch && ratingMatch;
    });
  }, [locations, searchQuery, selectedCategory, filterRating]);

  const goToDetails = (item) => navigation.navigate('Details', { locationData: item });

  const renderList = () => (
    <FlatList
      data={filteredLocations}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <LocationCard item={item} index={index} onPress={() => goToDetails(item)} />
      )}
      contentContainerStyle={{ paddingTop: 10, paddingBottom: 80 }}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Nicio locație găsită.</Text>
        </View>
      }
    />
  );

  const renderMap = () => (
    <View style={styles.mapContainer}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{ latitude: 45.9432, longitude: 24.9668, latitudeDelta: 5.0, longitudeDelta: 5.0 }}
        userInterfaceStyle={colorScheme}
      >
        <UrlTile urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
        {filteredLocations.map((loc) => (
          <Marker key={loc.id} coordinate={loc.coordinate} pinColor="#FF5733" onPress={() => goToDetails(loc)}>
            <Callout tooltip>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{loc.name}</Text>
                <Text style={styles.calloutBtn}>Vezi detalii &rsaquo;</Text>
              </View>
              <View style={styles.arrowBorder} /><View style={styles.arrow} />
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.card} />
      
      <View style={[styles.headerWrapper, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.topRow}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Explorează 🇷🇴</Text>
          
          <View style={styles.controlsRow}>
            <TouchableOpacity 
              style={[styles.iconBtn, { backgroundColor: theme.inputBackground }]} 
              onPress={toggleSearch}
            >
              <Ionicons name="search" size={22} color={theme.icon} />
            </TouchableOpacity>

            <View style={[styles.toggleContainer, { backgroundColor: theme.inputBackground }]}>
              <Animated.View style={[styles.toggleSlider, { backgroundColor: theme.card }, toggleSliderStyle]} />
              <TouchableOpacity onPress={() => handleToggleMode('list')} style={styles.toggleBtn}>
                <Ionicons name="list" size={18} color={viewMode === 'list' ? theme.tint : theme.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleToggleMode('map')} style={styles.toggleBtn}>
                <Ionicons name="map" size={18} color={viewMode === 'map' ? theme.tint : theme.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Animated.View style={searchAnimatedStyle}>
          <View style={styles.searchContainer}>
            <View style={[styles.searchBar, { backgroundColor: theme.searchBar, borderColor: theme.border }]}>
              <Ionicons name="search" size={20} color={theme.textSecondary} style={{ marginRight: 8 }} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Caută locații..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersList}>
              <TouchableOpacity 
                style={[styles.filterChip, { backgroundColor: theme.filterChip, borderColor: theme.border }, filterRating === 4.5 && { backgroundColor: theme.filterChipActive, borderColor: '#FFD700' }]}
                onPress={() => setFilterRating(filterRating === 4.5 ? 0 : 4.5)}
              >
                <Text style={[styles.filterText, { color: theme.text }, filterRating === 4.5 && { color: theme.filterTextActive }]}>⭐ 4.5+</Text>
              </TouchableOpacity>
              <View style={styles.verticalDivider} />
              {CATEGORIES.map((cat) => (
                <TouchableOpacity 
                  key={cat.id}
                  style={[styles.filterChip, { backgroundColor: theme.filterChip, borderColor: theme.border }, selectedCategory === cat.id && { backgroundColor: theme.filterChipActive, borderColor: theme.filterChipActive }]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Ionicons name={cat.icon} size={16} color={selectedCategory === cat.id ? theme.filterTextActive : theme.text} style={{marginRight: 4}}/>
                  <Text style={[styles.filterText, { color: theme.text }, selectedCategory === cat.id && { color: theme.filterTextActive }]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Animated.View>
      </View>

      <View style={styles.contentArea}>
        {viewMode === 'list' ? renderList() : renderMap()}
      </View>

      <TouchableOpacity 
        style={[styles.fab, { shadowColor: theme.text }]} 
        onPress={() => navigation.navigate('Chat')}
        activeOpacity={0.8}
      >
        <Ionicons name="chatbubble-ellipses" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, 
  headerWrapper: { paddingBottom: 0, borderBottomWidth: 1, zIndex: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, height: 60 },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  controlsRow: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 8, borderRadius: 8, marginRight: 10 },
  toggleContainer: { flexDirection: 'row', borderRadius: 12, padding: 2, height: 40, width: 84, position: 'relative' },
  toggleSlider: { position: 'absolute', top: 2, bottom: 2, width: 38, borderRadius: 10, elevation: 2, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, left: 0 },
  toggleBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  searchContainer: { paddingHorizontal: 16, marginBottom: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, height: 44, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 15 },
  filtersList: { paddingHorizontal: 16, paddingBottom: 5, alignItems: 'center' },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, marginRight: 8, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '600' },
  verticalDivider: { width: 1, height: 20, backgroundColor: '#ddd', marginRight: 8 },
  contentArea: { flex: 1 },
  mapContainer: { flex: 1, overflow: 'hidden' },
  emptyContainer: { alignItems: 'center', marginTop: 50, opacity: 0.5 },
  emptyText: { marginTop: 10, fontSize: 16 },
  calloutContainer: { backgroundColor: 'white', padding: 10, borderRadius: 8, width: 160, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  calloutTitle: { fontWeight: 'bold', fontSize: 12, marginBottom: 5, textAlign: 'center', color: '#000' },
  calloutBtn: { color: '#FF5733', fontSize: 11, fontWeight: 'bold' },
  arrowBorder: { backgroundColor: 'transparent', borderColor: 'transparent', borderTopColor: '#eee', borderWidth: 16, alignSelf: 'center', marginTop: -0.5 },
  arrow: { backgroundColor: 'transparent', borderColor: 'transparent', borderTopColor: '#fff', borderWidth: 15, alignSelf: 'center', marginTop: -32 },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#FF5733', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, zIndex: 100 }
});