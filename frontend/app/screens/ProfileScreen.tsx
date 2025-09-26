import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'expo-router';
import { RootState } from '../store/store';
import { logout } from '../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, authMethod } = useSelector((state: RootState) => state.auth);
  const { plantations } = useSelector((state: RootState) => state.plantation);
  const { queue, lastSyncAt } = useSelector((state: RootState) => state.sync);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
            router.replace('/');
          },
        },
      ]
    );
  };

  const profileStats = [
    {
      label: 'Plantations Registered',
      value: plantations.length.toString(),
      icon: 'leaf',
    },
    {
      label: 'Verified Sites',
      value: plantations.filter(p => p.status === 'verified').length.toString(),
      icon: 'checkmark-circle',
    },
    {
      label: 'Photos Captured',
      value: plantations.reduce((sum, p) => sum + p.photos.length, 0).toString(),
      icon: 'camera',
    },
    {
      label: 'Pending Sync',
      value: queue.filter(item => item.status === 'pending').length.toString(),
      icon: 'sync',
    },
  ];

  const menuItems = [
    {
      title: 'Account Settings',
      subtitle: 'Update your profile information',
      icon: 'person-circle-outline',
      onPress: () => console.log('Account settings'),
    },
    {
      title: 'Language',
      subtitle: 'English',
      icon: 'language-outline',
      onPress: () => console.log('Language settings'),
    },
    {
      title: 'Notifications',
      subtitle: 'Manage notification preferences',
      icon: 'notifications-outline',
      onPress: () => console.log('Notification settings'),
    },
    {
      title: 'Data & Privacy',
      subtitle: 'Manage your data and privacy settings',
      icon: 'shield-checkmark-outline',
      onPress: () => console.log('Privacy settings'),
    },
    {
      title: 'Sync Settings',
      subtitle: 'Configure offline sync options',
      icon: 'cloud-outline',
      onPress: () => console.log('Sync settings'),
    },
    {
      title: 'Help & Support',
      subtitle: 'Get help with the app',
      icon: 'help-circle-outline',
      onPress: () => console.log('Help'),
    },
    {
      title: 'About',
      subtitle: 'App version and information',
      icon: 'information-circle-outline',
      onPress: () => console.log('About'),
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={32} color="#FFFFFF" />
          </View>
          
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userMethod}>
              {authMethod === 'wallet' ? '🔗 Wallet Connected' :
               authMethod === 'biometric' ? '👆 Biometric Auth' :
               '📱 Offline Mode'}
            </Text>
            {user?.walletAddress && (
              <Text style={styles.walletAddress}>
                {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Your Impact</Text>
        <View style={styles.statsGrid}>
          {profileStats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <Ionicons name={stat.icon as any} size={24} color="#2AA87B" />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Sync Status */}
      <View style={styles.syncSection}>
        <View style={styles.syncHeader}>
          <Ionicons name="sync" size={20} color="#2AA87B" />
          <Text style={styles.syncTitle}>Sync Status</Text>
        </View>
        <Text style={styles.syncInfo}>
          {lastSyncAt 
            ? `Last sync: ${new Date(lastSyncAt).toLocaleString()}`
            : 'Never synced'
          }
        </Text>
        <Text style={styles.syncInfo}>
          {queue.filter(item => item.status === 'pending').length} items pending sync
        </Text>
      </View>

      {/* Menu Items */}
      <View style={styles.menuSection}>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress}>
            <View style={styles.menuItemContent}>
              <Ionicons name={item.icon as any} size={24} color="#78909C" />
              <View style={styles.menuItemText}>
                <Text style={styles.menuItemTitle}>{item.title}</Text>
                <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#78909C" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <View style={styles.logoutSection}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#F44336" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* App Version */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Blue Carbon Digital Twin</Text>
        <Text style={styles.footerText}>Version 1.0.0</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1B6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userMethod: {
    fontSize: 16,
    color: '#B0BEC5',
    marginBottom: 4,
  },
  walletAddress: {
    fontSize: 14,
    color: '#78909C',
    fontFamily: 'monospace',
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#B0BEC5',
    textAlign: 'center',
  },
  syncSection: {
    backgroundColor: '#1B6B6B',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  syncInfo: {
    fontSize: 14,
    color: '#B0BEC5',
    marginBottom: 4,
  },
  menuSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    marginLeft: 16,
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  menuItemSubtitle: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  logoutSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  logoutText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#78909C',
    marginBottom: 4,
  },
});