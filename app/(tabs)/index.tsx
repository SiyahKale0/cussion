import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, SafeAreaView, StyleSheet, View } from 'react-native';

import { Atmosphere } from '@/components/Atmosphere';
import { FadeInView } from '@/components/FadeInView';
import { ProfileCard } from '@/components/cards/ProfileCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ProfileCardSkeleton } from '@/components/ui/Skeleton';
import { TextField } from '@/components/ui/TextField';
import { colors, spacing } from '@/constants/theme';
import { useProfiles } from '@/hooks/useProfiles';

export default function DiscoverScreen() {
  const { profiles, loading, refresh } = useProfiles();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    if (!query.trim()) {
      return profiles;
    }
    const term = query.trim().toLowerCase();
    return profiles.filter(
      (profile) =>
        profile.displayName?.toLowerCase().includes(term) ||
        profile.bio?.toLowerCase().includes(term)
    );
  }, [profiles, query]);

  const handleRefresh = async () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <SectionHeader
        title="Keşfet"
        subtitle="Kişiler hakkında modern, sade ve anonim notlar."
      />
      <TextField
        placeholder="İsim veya bio'da ara..."
        value={query}
        onChangeText={setQuery}
        containerStyle={styles.search}
      />
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.skeletons}>
          <ProfileCardSkeleton />
          <ProfileCardSkeleton />
          <ProfileCardSkeleton />
        </View>
      );
    }

    if (query.trim()) {
      return (
        <EmptyState
          icon="search-outline"
          title="Sonuç bulunamadı"
          description={`"${query}" için eşleşen profil yok.`}
          actionLabel="Aramayı temizle"
          onAction={() => setQuery('')}
        />
      );
    }

    return (
      <EmptyState
        icon="people-outline"
        title="Henüz profil yok"
        description="Keşfedilecek profil bulunmuyor. İlk profili sen oluştur."
        actionLabel="Profil oluştur"
        onAction={() => router.push('/(tabs)/create')}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Atmosphere />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => (
          <FadeInView delay={index * 50}>
            <ProfileCard
              profile={item}
              onPress={() => router.push({ pathname: '/profile/[id]', params: { id: item.id } })}
            />
          </FadeInView>
        )}
        ListEmptyComponent={renderEmpty}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  search: {
    marginTop: spacing.sm,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  skeletons: {
    gap: spacing.md,
  },
});
