// app/(tabs)/explore.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

interface Destination {
  id: string;
  name: string;
  country: string;
  description: string;
  image: string;
  category: string;
  popularMonths: string[];
  avgBudget: string;
}

const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'beach', name: 'Beach', icon: 'sunny' },
  { id: 'city', name: 'City', icon: 'business' },
  { id: 'mountain', name: 'Mountain', icon: 'mountain' },
  { id: 'cultural', name: 'Cultural', icon: 'color-palette' },
  { id: 'adventure', name: 'Adventure', icon: 'trail-sign' },
];

const POPULAR_DESTINATIONS: Destination[] = [
  {
    id: '1',
    name: 'Tokyo',
    country: 'Japan',
    description: 'Modern metropolis meets ancient tradition',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    category: 'city',
    popularMonths: ['Mar', 'Apr', 'Oct', 'Nov'],
    avgBudget: '$150-200/day',
  },
  {
    id: '2',
    name: 'Paris',
    country: 'France',
    description: 'City of lights and romance',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    category: 'city',
    popularMonths: ['May', 'Jun', 'Sep', 'Oct'],
    avgBudget: '$180-250/day',
  },
  {
    id: '3',
    name: 'Bali',
    country: 'Indonesia',
    description: 'Tropical paradise with stunning beaches',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    category: 'beach',
    popularMonths: ['Apr', 'May', 'Jun', 'Sep'],
    avgBudget: '$60-100/day',
  },
  {
    id: '4',
    name: 'Swiss Alps',
    country: 'Switzerland',
    description: 'Breathtaking mountain scenery',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    category: 'mountain',
    popularMonths: ['Dec', 'Jan', 'Jul', 'Aug'],
    avgBudget: '$200-300/day',
  },
  {
    id: '5',
    name: 'Santorini',
    country: 'Greece',
    description: 'Iconic white villages and blue domes',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    category: 'beach',
    popularMonths: ['May', 'Jun', 'Sep', 'Oct'],
    avgBudget: '$120-180/day',
  },
  {
    id: '6',
    name: 'Kyoto',
    country: 'Japan',
    description: 'Ancient temples and traditional culture',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    category: 'cultural',
    popularMonths: ['Mar', 'Apr', 'Nov'],
    avgBudget: '$100-150/day',
  },
  {
    id: '7',
    name: 'New Zealand',
    country: 'New Zealand',
    description: 'Adventure paradise with stunning landscapes',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
    category: 'adventure',
    popularMonths: ['Dec', 'Jan', 'Feb', 'Mar'],
    avgBudget: '$140-200/day',
  },
  {
    id: '8',
    name: 'Barcelona',
    country: 'Spain',
    description: 'Architecture, beaches, and vibrant culture',
    image: 'https://images.unsplash.com/photo-1562883676-8c7feb83f09b?w=800',
    category: 'city',
    popularMonths: ['May', 'Jun', 'Sep', 'Oct'],
    avgBudget: '$120-170/day',
  },
];

const TRENDING_SEARCHES = [
  'Summer destinations',
  'Budget travel',
  'Solo travel spots',
  'Honeymoon destinations',
  'Family vacations',
  'Weekend getaways',
];

export default function ExploreScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [destinations, setDestinations] = useState<Destination[]>(POPULAR_DESTINATIONS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    filterDestinations();
  }, [selectedCategory, searchQuery]);

  const filterDestinations = () => {
    let filtered = POPULAR_DESTINATIONS;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((dest) => dest.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (dest) =>
          dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dest.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setDestinations(filtered);
  };

  const handleDestinationPress = (destination: Destination) => {
    // Navigate to chat with pre-filled destination
    router.push({
      pathname: '/',
      params: { destination: destination.name },
    });
  };

  const handleSearchPress = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Discover your next adventure</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations..."
            placeholderTextColor="#6b7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Trending Searches */}
        {!searchQuery && (
          <View style={styles.trendingContainer}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="trending-up" size={16} color="#f59e0b" /> Trending
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {TRENDING_SEARCHES.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.trendingChip}
                  onPress={() => handleSearchPress(search)}
                >
                  <Text style={styles.trendingText}>{search}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Categories */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Ionicons
                  name={category.icon as any}
                  size={18}
                  color={selectedCategory === category.id ? '#fff' : '#9ca3af'}
                />
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id && styles.categoryTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results Count */}
        <Text style={styles.resultsCount}>
          {destinations.length} {destinations.length === 1 ? 'destination' : 'destinations'} found
        </Text>

        {/* Destinations Grid */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={styles.loadingText}>Loading destinations...</Text>
          </View>
        ) : destinations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={64} color="#374151" />
            <Text style={styles.emptyTitle}>No destinations found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {destinations.map((destination) => (
              <TouchableOpacity
                key={destination.id}
                style={styles.card}
                onPress={() => handleDestinationPress(destination)}
                activeOpacity={0.9}
              >
                <Image
                  source={{ uri: destination.image }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.cardOverlay}>
                  <View style={styles.cardBadge}>
                    <Ionicons
                      name={
                        CATEGORIES.find((c) => c.id === destination.category)?.icon as any ||
                        'location'
                      }
                      size={12}
                      color="#fff"
                    />
                    <Text style={styles.cardBadgeText}>
                      {CATEGORIES.find((c) => c.id === destination.category)?.name}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {destination.name}
                  </Text>
                  <Text style={styles.cardCountry} numberOfLines={1}>
                    <Ionicons name="location" size={12} color="#9ca3af" /> {destination.country}
                  </Text>
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {destination.description}
                  </Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.cardBudget}>{destination.avgBudget}</Text>
                    <Ionicons name="chevron-forward" size={16} color="#60a5fa" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  header: {
    padding: 16,
    paddingTop: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
  },
  trendingContainer: {
    marginBottom: 16,
    paddingLeft: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  trendingChip: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  trendingText: {
    color: '#fbbf24',
    fontSize: 14,
  },
  categoriesContainer: {
    marginBottom: 16,
    paddingLeft: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  categoryText: {
    color: '#9ca3af',
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#fff',
  },
  resultsCount: {
    fontSize: 14,
    color: '#6b7280',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    color: '#9ca3af',
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  card: {
    width: cardWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginHorizontal: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 160,
  },
  cardOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardBadgeText: {
    color: '#fff',
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '500',
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardCountry: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 13,
    color: '#d1d5db',
    lineHeight: 18,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  cardBudget: {
    fontSize: 13,
    fontWeight: '600',
    color: '#60a5fa',
  },
  bottomSpacer: {
    height: 20,
  },
});