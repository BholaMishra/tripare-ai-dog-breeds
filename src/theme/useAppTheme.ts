import { useColorScheme } from 'react-native';

export function useAppTheme() {
  const isDark = useColorScheme() === 'dark';

  const colors = {
    background: isDark ? '#111827' : '#FFFFFF',
    surface: isDark ? '#1F2937' : '#F9FAFB',
    surfaceAlt: isDark ? '#374151' : '#F3F4F6',
    text: isDark ? '#F9FAFB' : '#111827',
    textSecondary: isDark ? '#9CA3AF' : '#6B7280',
    border: isDark ? '#374151' : '#E5E7EB',
    primary: isDark ? '#60A5FA' : '#2563EB',
    primaryBackground: isDark ? '#1E3A8A' : '#EFF6FF',
    selectedBackground: isDark ? '#1E40AF' : '#BFDBFE',
    selectedText: isDark ? '#DBEAFE' : '#1D4ED8',
    progressBackground: isDark ? '#4B5563' : '#E5E7EB',
    imageBackground: isDark ? '#374151' : '#EEEEEE',
  };

  return { colors, isDark };
}
