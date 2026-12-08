import React, { useEffect } from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useBreedStore } from './src/store/breedStore';
import { syncBreeds } from './src/services/syncService';
import { AppErrorBoundary } from './src/components/AppErrorBoundary';
import { ThemeProvider } from './src/theme/ThemeContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      refetchOnReconnect: false,
    },
  },
});

export default function App() {
  const scheme = useColorScheme();
  const hydrate = useBreedStore(s => s.hydrate);
  useEffect(() => {
    let active = true;
    hydrate().then(() => {
      if (active) syncBreeds({ reason: 'startup' }).catch(() => undefined);
    });
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected && state.isInternetReachable !== false)
        syncBreeds({ reason: 'reconnect' }).catch(() => undefined);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrate]);
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <View
            style={{
              flex: 1,
            }}
          >
            <NavigationContainer
              theme={scheme === 'dark' ? DarkTheme : DefaultTheme}
            >
              <StatusBar
                barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
              />
              <AppErrorBoundary>
                <RootNavigator />
              </AppErrorBoundary>
            </NavigationContainer>
          </View>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
