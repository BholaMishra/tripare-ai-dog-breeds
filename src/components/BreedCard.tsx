import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';

import type { Breed } from '../types/dog';
import { useAppTheme } from '../theme/useAppTheme';

type BreedCardProps = {
  breed: Breed;
  onPress: () => void;
};

export const BreedCard = React.memo(({ breed, onPress }: BreedCardProps) => {
  const { colors } = useAppTheme();

  const image =
    breed.attributes.images?.[0]?.thumb || breed.attributes.images?.[0]?.medium;

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        padding: 12,
        marginHorizontal: 12,
        marginVertical: 5,
        borderRadius: 14,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      {/* Breed Image */}
      <Image
        source={{ uri: image }}
        style={{
          width: 76,
          height: 76,
          borderRadius: 12,
          backgroundColor: colors.imageBackground,
        }}
        resizeMode="cover"
      />

      {/* Breed Information */}
      <View
        style={{
          marginLeft: 12,
          flex: 1,
        }}
      >
        {/* Breed Name */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
          }}
        >
          {breed.attributes.name}
        </Text>

        {/* Coat and Hypoallergenic */}
        <Text
          style={{
            marginTop: 5,
            color: colors.textSecondary,
          }}
        >
          {breed.attributes.coat?.length ?? 'Coat'} coat ·{' '}
          {breed.attributes.hypoallergenic
            ? 'Hypoallergenic'
            : 'Not hypoallergenic'}
        </Text>

        {/* Description */}
        <Text
          numberOfLines={2}
          style={{
            marginTop: 4,
            color: colors.textSecondary,
            fontSize: 12,
          }}
        >
          {breed.attributes.description}
        </Text>
      </View>
    </Pressable>
  );
});

BreedCard.displayName = 'BreedCard';
