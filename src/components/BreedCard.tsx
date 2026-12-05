import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import type { Breed } from '../types/dog';
export const BreedCard = React.memo(
  ({ breed, onPress }: { breed: Breed; onPress: () => void }) => (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        padding: 12,
        marginHorizontal: 12,
        marginVertical: 5,
        borderRadius: 14,
        backgroundColor: '#f3f4f6',
        alignItems: 'center',
      }}
    >
      <Image
        source={{
          uri:
            breed.attributes.images?.[0]?.thumb ||
            breed.attributes.images?.[0]?.medium,
        }}
        style={{
          width: 76,
          height: 76,
          borderRadius: 12,
          backgroundColor: '#ddd',
        }}
        resizeMode="cover"
      />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111827' }}>
          {breed.attributes.name}
        </Text>
        <Text style={{ marginTop: 5, color: '#4b5563' }}>
          {breed.attributes.coat?.length ?? 'Coat'} coat ·{' '}
          {breed.attributes.hypoallergenic
            ? 'Hypoallergenic'
            : 'Not hypoallergenic'}
        </Text>
        <Text
          numberOfLines={2}
          style={{ marginTop: 4, color: '#6b7280', fontSize: 12 }}
        >
          {breed.attributes.description}
        </Text>
      </View>
    </Pressable>
  ),
);
