import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import type { SyncStatus } from '../types/dog';
export function SyncBanner({
  status,
  message,
  progress,
}: {
  status: SyncStatus;
  message: string | null;
  progress: number;
}) {
  if (status === 'success' || status === 'idle') return null;
  return (
    <View
      style={{
        padding: 10,
        backgroundColor: status === 'syncing' ? '#e0f2fe' : '#fee2e2',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {status === 'syncing' ? <ActivityIndicator size="small" /> : null}
      <Text style={{ color: '#1f2937', flex: 1, fontSize: 12 }}>
        {status === 'syncing'
          ? `Syncing breeds… ${progress}%`
          : (message ?? 'Showing saved data')}
      </Text>
    </View>
  );
}
