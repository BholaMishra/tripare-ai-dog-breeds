import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Linking,
} from 'react-native';

import type { BreedDetailProps } from '../navigation/types';
import { useBreedStore } from '../store/breedStore';
import { fetchBreed } from '../services/api';
import { useQuery } from '@tanstack/react-query';
import { useAppTheme } from '../theme/useAppTheme';

const traitLabels: Record<string, string> = {
  energy: 'Energy',
  trainability: 'Trainability',
  barking: 'Barking',
  grooming: 'Grooming',
  shedding: 'Shedding',
  drooling: 'Drooling',
  good_with_children: 'Good with children',
  good_with_dogs: 'Good with dogs',
  good_with_strangers: 'Good with strangers',
  apartment_friendly: 'Apartment friendly',
  exercise_minutes: 'Daily exercise (minutes)',
};

export function BreedDetailScreen({ route }: BreedDetailProps) {
  const { colors } = useAppTheme();

  const cached = useBreedStore(s => s.breeds[route.params.breedId]);

  const [tab, setTab] = useState<'Overview' | 'Traits' | 'Gallery'>('Overview');

  const { data } = useQuery({
    queryKey: ['breed', route.params.breedId],
    queryFn: () => fetchBreed(route.params.breedId),
    enabled: !!route.params.breedId,
    initialData: cached,
    staleTime: 10 * 60 * 1000,
  });

  const breed = data ?? cached;
  const a = breed?.attributes;
  const images = a?.images ?? [];

  if (!a) {
    return (
      <View
        style={{
          flex: 1,
          padding: 24,
          backgroundColor: colors.background,
        }}
      >
        <Text style={{ color: colors.text }}>
          Breed is not available in the local cache. Connect to the internet and
          retry.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        paddingBottom: 32,
      }}
    >
      {/* Header Image */}
      <Image
        source={{
          uri: images[0]?.large || images[0]?.medium,
        }}
        style={{
          width: '100%',
          height: 250,
          backgroundColor: colors.imageBackground,
        }}
        resizeMode="cover"
      />

      <View style={{ padding: 16 }}>
        {/* Breed Name */}
        <Text
          style={{
            fontSize: 25,
            fontWeight: '800',
            color: colors.text,
          }}
        >
          {a.name}
        </Text>

        {/* Tabs */}
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            marginVertical: 14,
          }}
        >
          {(['Overview', 'Traits', 'Gallery'] as const).map(t => {
            const selected = tab === t;

            return (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={{
                  padding: 10,
                  borderRadius: 9,
                  backgroundColor: selected
                    ? colors.selectedBackground
                    : colors.surfaceAlt,
                }}
              >
                <Text
                  style={{
                    fontWeight: '700',
                    color: selected ? colors.selectedText : colors.text,
                  }}
                >
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Overview Tab */}
        {tab === 'Overview' ? (
          <View style={{ gap: 12 }}>
            <Text
              style={{
                color: colors.textSecondary,
                lineHeight: 22,
              }}
            >
              {a.description}
            </Text>

            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Life span: {a.life?.min}–{a.life?.max} years
            </Text>

            <Text style={{ color: colors.text }}>
              Male weight: {a.male_weight?.min}–{a.male_weight?.max} kg ·
              Female: {a.female_weight?.min}–{a.female_weight?.max} kg
            </Text>

            <Text style={{ color: colors.text }}>
              Male height: {a.male_height?.min}–{a.male_height?.max} cm ·
              Female: {a.female_height?.min}–{a.female_height?.max} cm
            </Text>

            <Text style={{ color: colors.text }}>
              Origin:{' '}
              {[a.origin?.era, a.origin?.region, a.origin?.country]
                .filter(Boolean)
                .join(' · ') || 'Not listed'}
            </Text>

            <Text style={{ color: colors.text }}>
              Coat: {a.coat?.length ?? 'Unknown'} / {a.coat?.type ?? 'Unknown'}{' '}
              · {(a.coat?.colors ?? []).join(', ')}
            </Text>

            <Text style={{ color: colors.text }}>
              Other names: {(a.other_names ?? []).join(', ') || 'None listed'}
            </Text>

            <Text style={{ color: colors.text }}>
              Recognized by:{' '}
              {(a.recognized_by ?? []).join(', ') || 'Not listed'}
            </Text>
          </View>
        ) : null}

        {/* Traits Tab */}
        {tab === 'Traits' ? (
          <View style={{ gap: 14 }}>
            {a.traits ? (
              Object.entries(traitLabels).map(([key, label]) => {
                const value =
                  (a.traits as unknown as Record<string, number>)[key] ?? 0;

                const max = key === 'exercise_minutes' ? 180 : 5;

                return (
                  <View key={key}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: '600',
                          color: colors.text,
                        }}
                      >
                        {label}
                      </Text>

                      <Text style={{ color: colors.text }}>
                        {value}
                        {key === 'exercise_minutes' ? ' min' : ' / 5'}
                      </Text>
                    </View>

                    {/* Progress Bar */}
                    <View
                      style={{
                        height: 9,
                        backgroundColor: colors.progressBackground,
                        borderRadius: 9,
                        marginTop: 6,
                        overflow: 'hidden',
                      }}
                    >
                      <View
                        style={{
                          height: 9,
                          width: `${Math.min(100, (value / max) * 100)}%`,
                          backgroundColor: colors.primary,
                          borderRadius: 9,
                        }}
                      />
                    </View>
                  </View>
                );
              })
            ) : (
              <Text style={{ color: colors.textSecondary }}>
                Trait scores are not included in this list response. Open while
                online to enrich this breed.
              </Text>
            )}

            {/* Temperament */}
            <Text
              style={{
                fontWeight: '700',
                marginTop: 5,
                color: colors.text,
              }}
            >
              Temperament
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {(a.traits?.temperament ?? []).map(tag => (
                <Text
                  key={tag}
                  style={{
                    padding: 8,
                    backgroundColor: colors.surfaceAlt,
                    color: colors.text,
                    borderRadius: 8,
                    textAlign: 'center',
                    textAlignVertical: 'center',
                    includeFontPadding: false,
                  }}
                >
                  {tag}
                </Text>
              ))}
            </View>
          </View>
        ) : null}

        {/* Gallery Tab */}
        {tab === 'Gallery' ? (
          <View style={{ gap: 18 }}>
            {images.map(image => (
              <View key={image.id}>
                <Image
                  source={{
                    uri: image.medium || image.thumb,
                  }}
                  style={{
                    width: '100%',
                    height: 220,
                    borderRadius: 12,
                    backgroundColor: colors.imageBackground,
                  }}
                  resizeMode="cover"
                />

                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textSecondary,
                    marginTop: 6,
                  }}
                >
                  Photo: {image.attribution?.author || 'Unknown author'} ·{' '}
                  {image.attribution?.license || 'License not specified'}
                </Text>

                <Pressable
                  onPress={() => {
                    if (image.attribution?.source_url) {
                      Linking.openURL(image.attribution.source_url);
                    }
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.primary,
                    }}
                  >
                    View original source and license
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
