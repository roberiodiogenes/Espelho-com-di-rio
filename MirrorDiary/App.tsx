/**
 * MirrorDiary - Aplicativo Espelho & Diário para Mulheres
 * Arquivo principal de entrada
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import MirrorScreen from './src/screens/MirrorScreen';
import DiaryScreen from './src/screens/DiaryScreen';
import NewEntryScreen from './src/screens/NewEntryScreen';
import PDFPreviewScreen from './src/screens/PDFPreviewScreen';
import EntryDetailScreen from './src/screens/EntryDetailScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#1a0a2e" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#1a0a2e' },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Mirror" component={MirrorScreen} />
        <Stack.Screen name="Diary" component={DiaryScreen} />
        <Stack.Screen name="NewEntry" component={NewEntryScreen} />
        <Stack.Screen name="PDFPreview" component={PDFPreviewScreen} />
        <Stack.Screen name="EntryDetail" component={EntryDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
