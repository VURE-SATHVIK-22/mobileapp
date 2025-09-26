import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Ionicons } from '@expo/vector-icons';

export default function MapScreen() {
  const { plantations } = useSelector((state: RootState) => state.plantation);
  const [loading, setLoading] = useState(false);

  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'verified': return '#2AA87B';
      case 'at-risk': return '#FF9800';
      case 'damaged': return '#F44336';
      default: return '#1B6B6B';
    }
  };

  return (
    <View style={styles.container}>
      {/* Map Placeholder */}
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map" size={64} color="#78909C" />
        <Text style={styles.placeholderText}>Map View</Text>
        <Text style={styles.placeholderSubtext}>
          Interactive map with plantation locations
        </Text>
        <Text style={styles.placeholderNote}>
          (Native maps available in mobile app)
        </Text>
      </View>

      {/* Map Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => Alert.alert('Location', 'Getting current location...')}
        >
          <Ionicons name="locate" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Map Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Plantation Status</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#2AA87B' }]} />
            <Text style={styles.legendText}>Verified</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#1B6B6B' }]} />
            <Text style={styles.legendText}>Active</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
            <Text style={styles.legendText}>At Risk</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
            <Text style={styles.legendText}>Damaged</Text>
          </View>
        </View>
      </View>

      {/* Plantations List */}
      <View style={styles.plantationsList}>
        <Text style={styles.listTitle}>Registered Plantations</Text>
        {plantations.map((plantation) => (
          <View key={plantation.id} style={styles.plantationItem}>
            <View style={[styles.statusDot, { backgroundColor: getMarkerColor(plantation.status) }]} />
            <View style={styles.plantationInfo}>
              <Text style={styles.plantationName}>{plantation.name}</Text>
              <Text style={styles.plantationDetails}>
                {plantation.species} • {plantation.count} plants
              </Text>
              <Text style={styles.plantationLocation}>
                {plantation.latitude.toFixed(4)}, {plantation.longitude.toFixed(4)}
              </Text>
            </View>
          </View>
        ))}
        {plantations.length === 0 && (
          <Text style={styles.emptyText}>No plantations registered yet</Text>
        )}
      </View>

      {/* Stats Overlay */}
      <View style={styles.statsOverlay}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{plantations.length}</Text>
          <Text style={styles.statLabel}>Total Sites</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {plantations.filter(p => p.status === 'verified').length}
          </Text>
          <Text style={styles.statLabel}>Verified</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {plantations.reduce((sum, p) => sum + (p.carbonEstimate || 0), 0).toFixed(1)}
          </Text>
          <Text style={styles.statLabel}>CO₂ (t)</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1B6B6B',
    margin: 20,
    borderRadius: 12,
  },
  placeholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  placeholderSubtext: {
    fontSize: 16,
    color: '#B0BEC5',
    marginTop: 8,
    textAlign: 'center',
  },
  placeholderNote: {
    fontSize: 12,
    color: '#78909C',
    marginTop: 8,
    textAlign: 'center',
  },
  controls: {
    position: 'absolute',
    top: 60,
    right: 20,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2AA87B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  legend: {
    position: 'absolute',
    bottom: 200,
    left: 20,
    backgroundColor: 'rgba(10, 47, 53, 0.9)',
    borderRadius: 12,
    padding: 16,
    minWidth: 150,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  legendItems: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#B0BEC5',
  },
  plantationsList: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(10, 47, 53, 0.95)',
    borderRadius: 12,
    padding: 16,
    maxHeight: 150,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  plantationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  plantationInfo: {
    flex: 1,
  },
  plantationName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  plantationDetails: {
    fontSize: 12,
    color: '#B0BEC5',
    marginBottom: 2,
  },
  plantationLocation: {
    fontSize: 10,
    color: '#78909C',
    fontFamily: 'monospace',
  },
  emptyText: {
    fontSize: 14,
    color: '#78909C',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  statsOverlay: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: 'rgba(10, 47, 53, 0.9)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#B0BEC5',
  },
});