import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store } from './store/store';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <Provider store={store}>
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
    </Provider>
  );
}