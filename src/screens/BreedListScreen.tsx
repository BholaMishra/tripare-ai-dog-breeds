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
import {
  filterBreeds,
  defaultFilters,
  groupBreeds,
} from '../utils/breedFilters';
import { relativeTime } from '../utils/time';
import { syncBreeds } from '../services/syncService';

export function BreedListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const breeds = useBreedStore(useShallow(selectBreeds)),
    groups = useBreedStore(useShallow(s => Object.values(s.groups))),
    status = useBreedStore(s => s.status),
    error = useBreedStore(s => s.syncError),
    progress = useBreedStore(s => s.progress),
    syncedAt = useBreedStore(s => s.syncedAt);
  const [search, setSearch] = useState(''),
    [debounced, setDebounced] = useState(''),
    [refreshing, setRefreshing] = useState(false),
    [filters, setFilters] = useState(defaultFilters),
    [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  const sections = useMemo(
    () => groupBreeds(filterBreeds(breeds, debounced, filters), groups),
    [breeds, debounced, filters, groups],
  );

  const refresh = async () => {
    setRefreshing(true);
    try {
      await syncBreeds({ reason: 'manual' });
    } catch {
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingBottom: 30 }}>
      <SyncBanner status={status} message={error} progress={progress} />
      <View style={{ paddingHorizontal: 14, paddingTop: 5 }}>
        <Text style={{ fontSize: 23, fontWeight: '800', color: '#111827' }}>
          Find your perfect companion
        </Text>
        <Text style={{ color: '#6b7280', marginTop: 4 }}>
          {' '}
          {breeds.length} breeds · Last synced {relativeTime(syncedAt)}
        </Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search breed or other name…"
          placeholderTextColor="#888"
          style={{
            marginTop: 8,
            padding: 13,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            borderRadius: 12,
            color: '#111',
          }}
        />
        <Pressable
          onPress={() => setShowFilters(v => !v)}
          style={{
            padding: 10,
            marginTop: 8,
            backgroundColor: '#eff6ff',
            borderRadius: 10,
          }}
        >
          <Text style={{ color: '#1d4ed8', fontWeight: '700' }}>
            Filters {showFilters ? '▲' : '▼'} ·{' '}
            {filters.groups.length +
              filters.sizes.length +
              filters.coats.length +
              (filters.hypoallergenic !== 'all' ? 1 : 0)}
          </Text>
        </Pressable>
        {showFilters ? (
          <ScrollView
            style={{
              maxHeight: 560,
            }}
            contentContainerStyle={{
              paddingVertical: 2,
              gap: 8,
              paddingBottom: 10,
            }}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            <Text style={{ fontWeight: '700' }}>Size</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(['small', 'medium', 'large', 'giant'] as const).map(v => (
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
                  style={{
                    padding: 8,
                    backgroundColor: filters.sizes.includes(v)
                      ? '#bfdbfe'
                      : '#f3f4f6',
                    borderRadius: 8,
                  }}
                >
                  <Text>{v}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ fontWeight: '700' }}>Coat length</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {['short', 'medium', 'long', 'wire'].map(v => (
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
                  style={{
                    padding: 8,
                    backgroundColor: filters.coats.includes(v)
                      ? '#bfdbfe'
                      : '#f3f4f6',
                    borderRadius: 8,
                  }}
                >
                  <Text>{v}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ fontWeight: '700' }}>Hypoallergenic</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['all', 'yes', 'no'] as const).map(v => (
                <Pressable
                  key={v}
                  onPress={() => setFilters(f => ({ ...f, hypoallergenic: v }))}
                  style={{
                    padding: 8,
                    backgroundColor:
                      filters.hypoallergenic === v ? '#bfdbfe' : '#f3f4f6',
                    borderRadius: 8,
                  }}
                >
                  <Text>{v}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ fontWeight: '700' }}>Breed group</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {groups.map(g => (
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
                  style={{
                    padding: 8,
                    backgroundColor: filters.groups.includes(g.id)
                      ? '#bfdbfe'
                      : '#f3f4f6',
                    borderRadius: 8,
                  }}
                >
                  <Text>{g.attributes.name}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ fontWeight: '700' }}>Trait threshold (1–5)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(
                [
                  { key: 'none', label: 'Off' },
                  { key: 'good_with_children', label: 'Good with children' },
                  { key: 'good_with_dogs', label: 'Good with dogs' },
                  { key: 'good_with_strangers', label: 'Good with strangers' },
                ] as const
              ).map(item => (
                <Pressable
                  key={item.key}
                  onPress={() =>
                    setFilters(f => ({ ...f, traitKey: item.key, traitMin: 3 }))
                  }
                  style={{
                    padding: 8,
                    backgroundColor:
                      filters.traitKey === item.key ? '#bfdbfe' : '#f3f4f6',
                    borderRadius: 8,
                  }}
                >
                  <Text>{item.label}</Text>
                </Pressable>
              ))}
            </View>

            {filters.traitKey !== 'none' ? (
              <View
                style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}
              >
                <Text>Minimum score:</Text>
                {[1, 2, 3, 4, 5].map(n => (
                  <Pressable
                    key={n}
                    onPress={() => setFilters(f => ({ ...f, traitMin: n }))}
                    style={{
                      padding: 8,
                      backgroundColor:
                        filters.traitMin === n ? '#93c5fd' : '#f3f4f6',
                      borderRadius: 8,
                    }}
                  >
                    <Text>{n}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <Pressable onPress={() => setFilters(defaultFilters)}>
              <Text style={{ color: '#2563eb', paddingVertical: 4 }}>
                Clear all filters
              </Text>
            </Pressable>
          </ScrollView>
        ) : null}
      </View>
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <BreedCard
            breed={item}
            onPress={() =>
              navigation.navigate('BreedDetail', { breedId: item.id })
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
              color: '#374151',
              backgroundColor: '#fff',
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
        nestedScrollEnabled={true}
        contentContainerStyle={{
          paddingBottom: 30,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        ListEmptyComponent={
          <Text style={{ padding: 24, color: '#6b7280' }}>
            No breeds found. Try changing your search or filters.
          </Text>
        }
      />
    </View>
  );
}
