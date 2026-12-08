import React, { useMemo, useState, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  View,
  Text,
  TextInput,
  SectionList,
  RefreshControl,
  Pressable,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useBreedStore, selectBreeds } from '../store/breedStore';
import type { RootStackParamList } from '../navigation/types';
import { BreedCard } from '../components/BreedCard';
import { SyncBanner } from '../components/SyncBanner';
import { relativeTime } from '../utils/time';
import { syncBreeds } from '../services/syncService';
import {
  filterBreeds,
  defaultFilters,
  sortBreeds,
  BreedSortOrder,
} from '../utils/breedFilters';
import { useAppTheme } from '../theme/useAppTheme';

export function BreedListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { colors } = useAppTheme();

  const breeds = useBreedStore(useShallow(selectBreeds));
  const groups = useBreedStore(useShallow(s => Object.values(s.groups)));
  const status = useBreedStore(s => s.status);
  const error = useBreedStore(s => s.syncError);
  const progress = useBreedStore(s => s.progress);
  const syncedAt = useBreedStore(s => s.syncedAt);

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [sortOrder, setSortOrder] = useState<BreedSortOrder>('A to Z');

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search), 300);

    return () => clearTimeout(id);
  }, [search]);

  const sections = useMemo(() => {
    const filteredBreeds = filterBreeds(breeds, debounced, filters);

    const sortedBreeds = sortBreeds(filteredBreeds, sortOrder);

    return [
      {
        id: 'all-breeds',
        title: 'All breeds',
        data: sortedBreeds,
      },
    ];
  }, [breeds, debounced, filters, sortOrder]);

  const refresh = async () => {
    setRefreshing(true);

    try {
      await syncBreeds({ reason: 'manual' });
    } catch {
      // Sync errors are handled by the store/banner.
    } finally {
      setRefreshing(false);
    }
  };

  const chipStyle = (selected: boolean) => ({
    padding: 8,
    backgroundColor: selected ? colors.selectedBackground : colors.surfaceAlt,
    borderRadius: 8,
  });

  const chipTextStyle = (selected: boolean = false) => ({
    color: selected ? colors.selectedText : colors.text,
    fontWeight: selected ? ('700' as const) : ('400' as const),
  });

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingBottom: 30,
      }}
    >
      <SyncBanner status={status} message={error} progress={progress} />

      <View style={{ paddingHorizontal: 14, paddingTop: 5 }}>
        <Text
          style={{
            fontSize: 23,
            fontWeight: '800',
            color: colors.text,
          }}
        >
          Find your perfect companion
        </Text>

        <Text
          style={{
            color: colors.textSecondary,
            marginTop: 4,
          }}
        >
          {breeds.length} breeds · Last synced {relativeTime(syncedAt)}
        </Text>

        {/* Search */}
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search breed or other name…"
          placeholderTextColor={colors.textSecondary}
          style={{
            marginTop: 8,
            padding: 13,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 12,
            color: colors.text,
            backgroundColor: colors.surface,
          }}
        />

        {/* Filter toggle */}
        <Pressable
          onPress={() => setShowFilters(v => !v)}
          style={{
            padding: 10,
            marginTop: 8,
            backgroundColor: colors.primaryBackground,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: colors.selectedText,
              fontWeight: '700',
            }}
          >
            Filters {showFilters ? '▲' : '▼'} ·{' '}
            {filters.groups.length +
              filters.sizes.length +
              filters.coats.length +
              (filters.hypoallergenic !== 'all' ? 1 : 0)}
          </Text>
        </Pressable>

        {/* Filters */}
        {showFilters ? (
          <ScrollView
            style={{ maxHeight: 560 }}
            contentContainerStyle={{
              paddingVertical: 2,
              gap: 8,
              paddingBottom: 10,
            }}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {/* Size */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Size
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {(['small', 'medium', 'large', 'giant'] as const).map(v => {
                const selected = filters.sizes.includes(v);

                return (
                  <Pressable
                    key={v}
                    onPress={() =>
                      setFilters(f => ({
                        ...f,
                        sizes: f.sizes.includes(v)
                          ? f.sizes.filter(x => x !== v)
                          : [...f.sizes, v],
                      }))
                    }
                    style={chipStyle(selected)}
                  >
                    <Text style={chipTextStyle(selected)}>{v}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Coat length */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Coat length
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {['short', 'medium', 'long', 'wire'].map(v => {
                const selected = filters.coats.includes(v);

                return (
                  <Pressable
                    key={v}
                    onPress={() =>
                      setFilters(f => ({
                        ...f,
                        coats: f.coats.includes(v)
                          ? f.coats.filter(x => x !== v)
                          : [...f.coats, v],
                      }))
                    }
                    style={chipStyle(selected)}
                  >
                    <Text style={chipTextStyle(selected)}>{v}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Hypoallergenic */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Hypoallergenic
            </Text>

            <View
              style={{
                flexDirection: 'row',
                gap: 8,
              }}
            >
              {(['all', 'yes', 'no'] as const).map(v => {
                const selected = filters.hypoallergenic === v;

                return (
                  <Pressable
                    key={v}
                    onPress={() =>
                      setFilters(f => ({
                        ...f,
                        hypoallergenic: v,
                      }))
                    }
                    style={chipStyle(selected)}
                  >
                    <Text style={chipTextStyle(selected)}>{v}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Breed group */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Breed group
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {groups.map(g => {
                const selected = filters.groups.includes(g.id);

                return (
                  <Pressable
                    key={g.id}
                    onPress={() =>
                      setFilters(f => ({
                        ...f,
                        groups: f.groups.includes(g.id)
                          ? f.groups.filter(x => x !== g.id)
                          : [...f.groups, g.id],
                      }))
                    }
                    style={chipStyle(selected)}
                  >
                    <Text style={chipTextStyle(selected)}>
                      {g.attributes.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Sort */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Sort
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {(['A to Z', 'Z to A'] as const).map(option => {
                const selected = sortOrder === option;

                return (
                  <Pressable
                    key={option}
                    onPress={() => setSortOrder(option)}
                    style={{
                      ...chipStyle(selected),
                      padding: 9,
                      borderWidth: 1,
                      borderColor: selected ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        ...chipTextStyle(selected),
                        fontWeight: selected ? '700' : '400',
                      }}
                    >
                      {selected ? '● ' : '○ '}
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Trait threshold */}
            <Text
              style={{
                fontWeight: '700',
                color: colors.text,
              }}
            >
              Trait threshold (1–5)
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {(
                [
                  { key: 'none', label: 'Off' },
                  {
                    key: 'good_with_children',
                    label: 'Good with children',
                  },
                  {
                    key: 'good_with_dogs',
                    label: 'Good with dogs',
                  },
                  {
                    key: 'good_with_strangers',
                    label: 'Good with strangers',
                  },
                ] as const
              ).map(item => {
                const selected = filters.traitKey === item.key;

                return (
                  <Pressable
                    key={item.key}
                    onPress={() =>
                      setFilters(f => ({
                        ...f,
                        traitKey: item.key,
                        traitMin: 3,
                      }))
                    }
                    style={chipStyle(selected)}
                  >
                    <Text style={chipTextStyle(selected)}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Minimum score */}
            {filters.traitKey !== 'none' ? (
              <View
                style={{
                  flexDirection: 'row',
                  gap: 8,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <Text style={{ color: colors.text }}>Minimum score:</Text>

                {[1, 2, 3, 4, 5].map(n => {
                  const selected = filters.traitMin === n;

                  return (
                    <Pressable
                      key={n}
                      onPress={() =>
                        setFilters(f => ({
                          ...f,
                          traitMin: n,
                        }))
                      }
                      style={chipStyle(selected)}
                    >
                      <Text style={chipTextStyle(selected)}>{n}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            {/* Clear filters */}
            <Pressable onPress={() => setFilters(defaultFilters)}>
              <Text
                style={{
                  color: colors.primary,
                  paddingVertical: 4,
                  fontWeight: '600',
                }}
              >
                Clear all filters
              </Text>
            </Pressable>
          </ScrollView>
        ) : null}
      </View>

      {/* Breed list */}
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <BreedCard
            breed={item}
            onPress={() =>
              navigation.navigate('BreedDetail', {
                breedId: item.id,
              })
            }
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text
            style={{
              paddingHorizontal: 14,
              paddingTop: 12,
              paddingBottom: 10,
              fontWeight: '800',
              color: colors.text,
              backgroundColor: colors.background,
            }}
          >
            {section.title} ({section.data.length})
          </Text>
        )}
        stickySectionHeadersEnabled={false}
        initialNumToRender={10}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        nestedScrollEnabled
        contentContainerStyle={{
          paddingBottom: 30,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <Text
            style={{
              padding: 24,
              color: colors.textSecondary,
            }}
          >
            No breeds found. Try changing your search or filters.
          </Text>
        }
      />
    </View>
  );
}
