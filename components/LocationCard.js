import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import Animated, { FadeInDown } from 'react-native-reanimated'; // <-- Animații
import Colors from '../constants/Colors';

const LocationCard = ({ item, onPress, index = 0 }) => {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()} // Efect cascadă
      style={{ marginHorizontal: 16, marginBottom: 16 }}
    >
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: theme.card }]} 
        activeOpacity={0.9} 
        onPress={onPress}
      >
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: item.image_url }} 
            style={styles.image} 
            resizeMode="cover" 
          />
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>★ {item.rating}</Text>
          </View>
        </View>
        
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          
          <View style={styles.row}>
            <Ionicons name="location-outline" size={14} color={theme.textSecondary} />
            <Text style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}> 
               {item.address}
            </Text>
          </View>
          
          <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
            {item.short_description}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden'
  },
  imageContainer: {
    height: 180,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontWeight: 'bold',
    color: '#FFB800',
    fontSize: 12,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  address: {
    fontSize: 12,
    marginLeft: 4,
    flex: 1
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
});

export default LocationCard;