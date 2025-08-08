import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { useCart } from '../../context/CartContext';

export default function TabLayout() {

  const { itemCount } = useCart();
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 0,
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -4,
          },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          height: 90,
          paddingBottom: 20,
          paddingTop: 15,
          paddingHorizontal: 20,
        },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#3b82f6',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 8,
        },
        tabBarIconStyle: {
          marginBottom: 4,
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: '#2563eb',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 22,
        },
        headerRight: () => (
          <TouchableOpacity onPress={() => router.push('/cart')} style={{ marginRight: 15 }}>
            <MaterialCommunityIcons name="cart-outline" size={28} color="#ffffff" />
            {itemCount > 0 && (
              <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>{itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="index" 
        options={{
          title: 'Yoga Courses', 
          tabBarLabel: 'Discover', 
          tabBarIcon: ({ color, size, focused }) => (
            <View style={[
              styles.iconContainer,
              focused && styles.activeIconContainer
            ]}>
              <MaterialCommunityIcons 
                name={focused ? "rocket" : "rocket-launch"} 
                size={size} 
                color={focused ? '#ffffff' : color} 
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'My Profile', 
          tabBarLabel: 'Profile', 
          tabBarIcon: ({ color, size, focused }) => (
            
            <View>
              <View style={[
                styles.iconContainer,
                focused && styles.activeIconContainer
              ]}>
                <MaterialCommunityIcons 
                  name={focused ? "alien" : "alien-outline"} 
                  size={size} 
                  color={focused ? '#ffffff' : color} 
                />
              </View>

              {itemCount > 0 && (
                <View style={[styles.badgeContainer, styles.tabBadge]}>
                  <Text style={styles.badgeText}>{itemCount}</Text>
                </View>
              )}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeIconContainer: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  badgeContainer: {
    position: 'absolute',
    right: -6,
    top: -3,
    backgroundColor: '#ef4444', 
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#2563eb', 
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tabBadge: {
    right: 0,
    top: 0,
    borderColor: '#ffffff', 
  }
});