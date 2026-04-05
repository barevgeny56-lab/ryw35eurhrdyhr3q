/**
 * SecureM5 - App Navigator
 *
 * Main navigation structure using React Navigation v6
 * Architecture:
 * - RootStack: manages modal flows (create/join room)
 * - MainTabs: bottom tab navigation for main screens
 * - RoomStack: nested stack for room details
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useAppStore } from '../store/useAppStore';
import { useAppStoreDerived } from '../store/useAppStore';
import { RootStackParamList, MainTabParamList, RoomStackParamList } from '../types';

// Screens (will be created next)
import { HomeScreen } from '../screens/HomeScreen';
import { NetworkScreen } from '../screens/NetworkScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { CreateRoomScreen } from '../screens/CreateRoomScreen';
import { JoinRoomScreen } from '../screens/JoinRoomScreen';
import { RoomScreen } from '../screens/RoomScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const RoomStack = createNativeStackNavigator<RoomStackParamList>();

// ============ Main Tabs ============

function MainTabs() {
  const { hasActiveRoom, connectedPeerCount } = useAppStoreDerived();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Network') {
            iconName = focused ? 'account-group' : 'account-group-outline';
          } else if (route.name === 'Stats') {
            iconName = focused ? 'speedometer' : 'speedometer-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'cog' : 'cog-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Главная' }}
      />
      <Tab.Screen
        name="Network"
        component={NetworkScreen}
        options={{ title: 'Сеть' }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{ title: 'Статистика' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Настройки' }}
      />
    </Tab.Navigator>
  );
}

// ============ Room Stack ============

function RoomStackNavigator() {
  return (
    <RoomStack.Navigator
      screenOptions={{
        headerShown: false,
        presentation: 'fullScreenModal',
      }}
    >
      <RoomStack.Screen
        name="Room"
        component={RoomScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
    </RoomStack.Navigator>
  );
}

// ============ Root Navigator ============

export function AppNavigator() {
  const hasActiveRoom = useAppStore((state) => state.currentRoom !== null);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* Room flow */}
        <Stack.Screen
          name="CreateRoom"
          component={CreateRoomScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="JoinRoom"
          component={JoinRoomScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="RoomDetails"
          component={RoomStackNavigator}
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
