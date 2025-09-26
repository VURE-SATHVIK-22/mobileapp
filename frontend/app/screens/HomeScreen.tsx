import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { RootState } from '../store/store';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const { plantations } = useSelector((state: RootState) => state.plantation);
  const { queue, isOnline } = useSelector((state: RootState) => state.sync);

  const totalPlantations = plantations.length;
  const verifiedPlantations = plantations.filter(p => p.status === 'verified').length;
  const totalCarbonEstimate = plantations.reduce((sum, p) => sum + (p.carbonEstimate || 0), 0);
  const pendingSyncItems = queue.filter(item => item.status === 'pending').length;

  const quickActions = [
    {
      title: 'Add Plantation',
      subtitle: 'Register new site',
      icon: 'add-circle',
      color: '#2AA87B',
      onPress: () => router.push('/plantation/register'),
    },
    {
      title: 'View Map',
      subtitle: 'Explore locations',
      icon: 'map',
      color: '#1B6B6B',
      onPress: () => router.navigate('Map' as never),
    },
    {
      title: 'Check Wallet',
      subtitle: 'Carbon credits',
      icon: 'wallet',
      color: '#37474F',
      onPress: () => router.navigate('Wallet' as never),
    },
  ];

  const recentActivity = [
    {
      id: '1',
      type: 'plantation_added',
      title: 'New plantation registered',
      subtitle: 'Mangrove site #12',
      time: '2 hours ago',
      icon: 'leaf',
    },
    {
      id: '2',
      type: 'verification',
      title: 'AI verification completed',
      subtitle: '95% confidence - Healthy',
      time: '5 hours ago',
      icon: 'checkmark-circle',
    },
    {
      id: '3',
      type: 'sync',
      title: 'Data synchronized',
      subtitle: '3 plantations updated',
      time: '1 day ago',
      icon: 'sync',
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Field Worker'}</Text>
        </View>
        <View style={[styles.statusIndicator, { backgroundColor: isOnline ? '#2AA87B' : '#FF6B35' }]}>
          <Ionicons 
            name={isOnline ? 'wifi' : 'wifi-off'} 
            size={16} 
            color="#FFFFFF" 
          />
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalPlantations}</Text>
            <Text style={styles.statLabel}>Total Plantations</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{verifiedPlantations}</Text>
            <Text style={styles.statLabel}>Verified Sites</Text>
          </View>
        </View>
        
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalCarbonEstimate.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Tonnes CO₂</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingSyncItems}</Text>
            <Text style={styles.statLabel}>Pending Sync</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              onPress={action.onPress}
            >
              <Ionicons name={action.icon as any} size={24} color="#FFFFFF" />
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityContainer}>
          {recentActivity.map((item) => (
            <View key={item.id} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name={item.icon as any} size={20} color="#2AA87B" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
              </View>
              <Text style={styles.activityTime}>{item.time}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Sync Status */}
      {pendingSyncItems > 0 && (
        <View style={styles.syncAlert}>
          <Ionicons name="sync" size={20} color="#FF6B35" />
          <Text style={styles.syncText}>
            {pendingSyncItems} items pending sync
          </Text>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#B0BEC5',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statusIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    width: (width - 52) / 2,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#B0BEC5',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    borderRadius: 12,
    padding: 16,
    width: (width - 64) / 3,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  activityContainer: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(42, 168, 123, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  activitySubtitle: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  activityTime: {
    fontSize: 12,
    color: '#78909C',
  },
  syncAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  syncText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '500',
  },
});