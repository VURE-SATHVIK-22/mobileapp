import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store, persistor } from './store/store';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import syncService from './services/syncService';

function LoadingView() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Loading Blue Carbon...</Text>
    </View>
  );
}

function AppContent() {
  useEffect(() => {
    // Initialize sync service when app loads
    syncService.initialize().catch(console.error);
    
    return () => {
      syncService.stopPeriodicSync();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" backgroundColor="#0A2F35" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0A2F35',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="main" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ title: 'Authentication' }} />
        <Stack.Screen name="plantation/register" options={{ title: 'Register Plantation' }} />
        <Stack.Screen name="plantation/detail" options={{ title: 'Plantation Details' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingView />} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}