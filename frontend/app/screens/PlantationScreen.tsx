import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { RootState } from '../store/store';
import { Plantation } from '../store/slices/plantationSlice';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function PlantationScreen() {
  const router = useRouter();
  const { plantations } = useSelector((state: RootState) => state.plantation);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'verified' | 'at-risk'>('all');

  const filteredPlantations = plantations.filter((plantation) => {
    const matchesSearch = plantation.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plantation.species.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || plantation.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return '#2AA87B';
      case 'at-risk': return '#FF9800';
      case 'damaged': return '#F44336';
      default: return '#1B6B6B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return 'checkmark-circle';
      case 'at-risk': return 'warning';
      case 'damaged': return 'alert-circle';
      default: return 'leaf';
    }
  };

  const renderPlantationCard = ({ item }: { item: Plantation }) => (
    <TouchableOpacity
      style={styles.plantationCard}
      onPress={() => router.push(`/plantation/detail?id=${item.id}`)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitle}>
          <Text style={styles.plantationName}>{item.name}</Text>
          <Text style={styles.plantationSpecies}>{item.species}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Ionicons name={getStatusIcon(item.status) as any} size={16} color="#FFFFFF" />
        </View>
      </View>
      
      <View style={styles.cardContent}>
        <View style={styles.plantationStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.count}</Text>
            <Text style={styles.statLabel}>Plants</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(item.area / 10000).toFixed(1)}</Text>
            <Text style={styles.statLabel}>Hectares</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.photos.length}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.carbonEstimate?.toFixed(1) || '0'}</Text>
            <Text style={styles.statLabel}>CO₂ (t)</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.plantationDate}>
          Planted: {new Date(item.plantingDate).toLocaleDateString()}
        </Text>
        <View style={styles.syncStatus}>
          <Ionicons 
            name={item.syncStatus === 'synced' ? 'cloud-done' : 'cloud-offline'} 
            size={16} 
            color={item.syncStatus === 'synced' ? '#2AA87B' : '#FF9800'} 
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="leaf-outline" size={64} color="#78909C" />
      <Text style={styles.emptyTitle}>No Plantations Yet</Text>
      <Text style={styles.emptySubtitle}>
        Start by registering your first coastal plantation
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/plantation/register')}
      >
        <Text style={styles.addButtonText}>Add Plantation</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      
      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#78909C" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search plantations..."
            placeholderTextColor="#78909C"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          {['all', 'active', 'verified', 'at-risk'].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                filterStatus === filter && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus(filter as any)}
            >
              <Text
                style={[
                  styles.filterText,
                  filterStatus === filter && styles.filterTextActive,
                ]}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Plantations List */}
      <FlatList
        data={filteredPlantations}
        renderItem={renderPlantationCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => router.push('/plantation/register')}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#FFFFFF',
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1B6B6B',
  },
  filterChipActive: {
    backgroundColor: '#2AA87B',
  },
  filterText: {
    fontSize: 14,
    color: '#B0BEC5',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  plantationCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitle: {
    flex: 1,
  },
  plantationName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  plantationSpecies: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  statusBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    marginBottom: 12,
  },
  plantationStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#B0BEC5',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 12,
  },
  plantationDate: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  syncStatus: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 24,
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#B0BEC5',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  addButton: {
    backgroundColor: '#2AA87B',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2AA87B',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});