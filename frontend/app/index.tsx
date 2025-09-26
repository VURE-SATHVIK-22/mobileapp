import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import { RootState } from './store/store';
import { StatusBar } from 'expo-status-bar';

export default function SplashScreen() {
  const router = useRouter();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  React.useEffect(() => {
    // Auto-navigate if already authenticated
    if (isAuthenticated) {
      router.replace('/main');
    }
  }, [isAuthenticated]);

  const handleGetStarted = () => {
    router.push('/auth');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Hero Section */}
      <View style={styles.heroContainer}>
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>🌊</Text>
        </View>
        
        <Text style={styles.title}>Blue Carbon</Text>
        <Text style={styles.subtitle}>Digital Twin</Text>
        
        <Text style={styles.tagline}>
          Protect our coast. Plant. Verify. Earn.
        </Text>
        
        <Text style={styles.description}>
          Register coastal plantations, verify with AI, and participate in carbon credit governance.
        </Text>
      </View>

      {/* Action Button */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleGetStarted}>
          <Text style={styles.primaryButtonText}>Get Started</Text>
        </TouchableOpacity>
        
        <Text style={styles.footerText}>
          Offline-first • Secure • Community-driven
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  heroContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -60,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1B6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  iconText: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#2AA87B',
    textAlign: 'center',
    marginBottom: 24,
  },
  tagline: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#B0BEC5',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  actionContainer: {
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#2AA87B',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 28,
    marginBottom: 16,
    minWidth: 200,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#78909C',
    textAlign: 'center',
  },
});