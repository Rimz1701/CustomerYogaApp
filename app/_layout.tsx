import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, SplashScreen } from 'expo-router';
import * as firebase from '../firebaseConfig';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CartProvider } from '../context/CartContext'; 

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebase.auth, (user) => {
      setUser(user);
      if (initializing) {
        setInitializing(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initializing) return;
    SplashScreen.hideAsync();
    if (user) {
      router.replace('/(tabs)');
    } else {
      router.replace('/login');
    }
  }, [user, initializing]);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen 
              name="cart" 
              options={{ 
                  headerShown: true, 
                  title: 'Your Shopping Cart',
              }} 
          />
          <Stack.Screen 
              name="change-password" 
              options={{ 
                  headerShown: false,
                  presentation: 'modal', 
              }} 
          />
      </Stack>
    </CartProvider>
  );
}