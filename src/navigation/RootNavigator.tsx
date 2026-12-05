import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { BreedListScreen } from '../screens/BreedListScreen';
import { BreedDetailScreen } from '../screens/BreedDetailScreen';
const Stack = createNativeStackNavigator<RootStackParamList>();
export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Breeds"
        component={BreedListScreen}
        options={{ title: 'Tripare AI · Breeds' }}
      />
      <Stack.Screen
        name="BreedDetail"
        component={BreedDetailScreen}
        options={{ title: 'Breed details' }}
      />
    </Stack.Navigator>
  );
}
