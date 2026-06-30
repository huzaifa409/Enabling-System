import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { ActivityIndicator, View } from 'react-native';

import LoginScreen from '../screens/LoginScreen';
import UserListScreen from '../screens/UserListScreen';
import UserDetailScreen from '../screens/UserDetailScreen';
import DashboardScreen from '../screens/DashboardScreen';
import NativeModuleScreen  from '../screens/NativeModule'
import MotionSensorScreen from '../screens/MotionSensor'
import CompassScreen from '../screens/CompassScreen';
import LiveLocationScreen from '../screens/LiveLocationScreen';
import DocumentUploadScreen from '../screens/DocumentUploadScreen';

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined; 
  UserList: undefined;
  UserDetail: { userId: number; userName: string };
  NativeModule: undefined;
  MotionSensor: undefined;
  Compass: undefined;
  LiveLocation: undefined; 
  DocumentUpload: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {token ? (
         
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="UserList" component={UserListScreen} />
            <Stack.Screen name="UserDetail" component={UserDetailScreen} />
            <Stack.Screen name="NativeModule" component={NativeModuleScreen } />
            <Stack.Screen name="MotionSensor" component={MotionSensorScreen } />
            <Stack.Screen name="Compass" component={CompassScreen} />
            <Stack.Screen name="LiveLocation" component={LiveLocationScreen} />
            <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
          </>
        ) : (
         
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;