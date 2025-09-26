import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { loginStart, loginSuccess, loginFailure } from './store/slices/authSlice';
import { StatusBar } from 'expo-status-bar';

export default function AuthScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleWalletConnect = async () => {
    setIsLoading(true);
    dispatch(loginStart());
    
    try {
      // TODO: Implement WalletConnect integration
      // For now, simulate wallet connection
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockUser = {
        id: Date.now().toString(),
        name: 'Field Worker',
        walletAddress: '0x742d35Cc6194C27532e71ff5e25E7501B5F2e127',
        locale: 'en',
        lastSeen: new Date().toISOString(),
      };
      
      dispatch(loginSuccess({ user: mockUser, method: 'wallet' }));
      router.replace('/main');
    } catch (error) {
      dispatch(loginFailure('Failed to connect wallet'));
      Alert.alert('Error', 'Failed to connect wallet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricAuth = async () => {
    try {
      const biometricType = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      if (biometricType.length === 0) {
        Alert.alert('Not Supported', 'Biometric authentication is not available on this device');
        return;
      }

      const biometricRecord = await LocalAuthentication.isEnrolledAsync();
      if (!biometricRecord) {
        Alert.alert('Not Enrolled', 'Please set up biometric authentication in device settings');
        return;
      }

      setIsLoading(true);
      dispatch(loginStart());

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access Blue Carbon',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
      });

      if (result.success) {
        // Check if user exists in secure storage
        let userData = await SecureStore.getItemAsync('user_data');
        
        if (!userData) {
          // Create offline user
          const offlineUser = {
            id: Date.now().toString(),
            name: 'Local User',
            locale: 'en',
            lastSeen: new Date().toISOString(),
          };
          
          await SecureStore.setItemAsync('user_data', JSON.stringify(offlineUser));
          userData = JSON.stringify(offlineUser);
        }

        const user = JSON.parse(userData);
        dispatch(loginSuccess({ user, method: 'biometric' }));
        router.replace('/main');
      } else {
        dispatch(loginFailure('Biometric authentication failed'));
      }
    } catch (error) {
      dispatch(loginFailure('Biometric authentication error'));
      Alert.alert('Error', 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOfflineMode = async () => {
    setIsLoading(true);
    dispatch(loginStart());

    try {
      const offlineUser = {
        id: Date.now().toString(),
        name: 'Offline User',
        locale: 'en',
        lastSeen: new Date().toISOString(),
      };

      await SecureStore.setItemAsync('user_data', JSON.stringify(offlineUser));
      dispatch(loginSuccess({ user: offlineUser, method: 'offline' }));
      router.replace('/main');
    } catch (error) {
      dispatch(loginFailure('Failed to create offline session'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to Blue Carbon</Text>
          <Text style={styles.subtitle}>Choose your authentication method</Text>
        </View>

        <View style={styles.authOptions}>
          <TouchableOpacity 
            style={[styles.authButton, styles.walletButton]} 
            onPress={handleWalletConnect}
            disabled={isLoading}
          >
            <View style={styles.authButtonContent}>
              <Text style={styles.authButtonIcon}>🔗</Text>
              <View style={styles.authButtonText}>
                <Text style={styles.authButtonTitle}>Connect Wallet</Text>
                <Text style={styles.authButtonSubtitle}>MetaMask, Trust Wallet, etc.</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.authButton, styles.biometricButton]} 
            onPress={handleBiometricAuth}
            disabled={isLoading}
          >
            <View style={styles.authButtonContent}>
              <Text style={styles.authButtonIcon}>👆</Text>
              <View style={styles.authButtonText}>
                <Text style={styles.authButtonTitle}>Biometric Login</Text>
                <Text style={styles.authButtonSubtitle}>Touch ID, Face ID, Fingerprint</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.authButton, styles.offlineButton]} 
            onPress={handleOfflineMode}
            disabled={isLoading}
          >
            <View style={styles.authButtonContent}>
              <Text style={styles.authButtonIcon}>📱</Text>
              <View style={styles.authButtonText}>
                <Text style={styles.authButtonTitle}>Offline Mode</Text>
                <Text style={styles.authButtonSubtitle}>Start without internet</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Offline data will sync automatically when connected
          </Text>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#B0BEC5',
    textAlign: 'center',
  },
  authOptions: {
    marginBottom: 32,
  },
  authButton: {
    backgroundColor: '#1B6B6B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    minHeight: 80,
    justifyContent: 'center',
  },
  walletButton: {
    backgroundColor: '#2AA87B',
  },
  biometricButton: {
    backgroundColor: '#1B6B6B',
  },
  offlineButton: {
    backgroundColor: '#37474F',
  },
  authButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authButtonIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  authButtonText: {
    flex: 1,
  },
  authButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  authButtonSubtitle: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#78909C',
    textAlign: 'center',
    lineHeight: 20,
  },
});