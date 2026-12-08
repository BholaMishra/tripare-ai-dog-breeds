import React, { createContext, useContext, useEffect, useState } from 'react';

import { useColorScheme } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

export const themes = {
  light: {
    background: '#FFFFFF',
    card: '#F9FAFB',
    text: '#111827',
    secondaryText: '#6B7280',
    border: '#E5E7EB',
    primary: '#2563EB',
    input: '#FFFFFF',
  },
  dark: {
    background: '#111827',
    card: '#1F2937',
    text: '#F9FAFB',
    secondaryText: '#9CA3AF',
    border: '#374151',
    primary: '#60A5FA',
    input: '#1F2937',
  },
};

type ThemeContextType = {
  mode: ThemeMode;
  colors: typeof themes.light;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: React.PropsWithChildren) {
  const systemTheme = useColorScheme();

  const [mode, setMode] = useState<ThemeMode>(
    systemTheme === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    AsyncStorage.getItem('APP_THEME').then(saved => {
      if (saved === 'light' || saved === 'dark') {
        setMode(saved);
      }
    });
  }, []);

  const toggleTheme = () => {
    setMode(current => {
      const next = current === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem('APP_THEME', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colors: themes[mode],
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be inside ThemeProvider');
  }

  return context;
}
