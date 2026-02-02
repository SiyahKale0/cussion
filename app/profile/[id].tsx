import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';

import { Atmosphere } from '@/components/Atmosphere';
import { CommentForm } from '@/components/CommentForm';
import { FadeInView } from '@/components/FadeInView';
import { ImageViewer } from '@/components/ImageViewer';
import { CommentCard } from '@/components/cards/CommentCard';
import { ImageGrid } from '@/components/ImageGrid';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CommentCardSkeleton } from '@/components/ui/Skeleton';
import { colors, radii, spacing } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useProfile } from '@/hooks/useProfile';
import { formatTimeAgo } from '@/lib/utils';

export default function ProfileDetailScreen() {
  const params = useLocalSearchParams();
  const profileId = useMemo(() => {
    const id = params.id;
    return Array.isArray(id) ? id[0] : id;
  }, [params.id]);

  const { user } = useAuth();
  const { profile, comments, loading } = useProfile(profileId);

  // Image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const isOwnProfile = user?.uid === profileId;

  const openViewer = useCallback((index: number) => {
    setViewerIndex(index);
    setViewerVisible(true);
  }, []);

  const renderHeader = () => (
    <FadeInView style={styles.header}>
      <View style={styles.topBar}>
        <IconButton name="arrow-back" onPress={() => router.back()} />
        <AppText variant="headline">Profil</AppText>
        <View style={styles.spacer} />
      </View>

      <SectionHeader
        title="Detaylar"
        subtitle={isOwnProfile ? 'Kendi profilin.' : 'Yorum bırak ve arşivde kalsın.'}
      />

      {profile ? (
        <View style={styles.profileCard}>
          <Pressable onPress={() => openViewer(0)}>
            <ImageGrid images={profile.imagesBase64 ?? []} />
          </Pressable>

          <AppText variant="headline">{profile.displayName}</AppText>
          <AppText style={styles.bio}>{profile.bio}</AppText>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <AppText variant="headline" style={styles.metaValue}>
                {profile.commentCount ?? 0}
              </AppText>
              <AppText variant="caption">not</AppText>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <AppText variant="caption">{formatTimeAgo(profile.createdAt)}</AppText>
              <AppText variant="caption">oluşturuldu</AppText>
            </View>
          </View>

          {!isOwnProfile && user ? (
            <>
              <Divider />
              <CommentForm
                profileId={profileId}
                userId={user.uid}
                userDisplayName={user.displayName}
                userEmail={user.email}
              />
            </>
          ) : isOwnProfile ? (
            <Button
              title="Profilimi düzenle"
              onPress={() => router.push('/(tabs)/create')}
              variant="outline"
            />
          ) : null}
        </View>
      ) : loading ? (
        <View style={styles.loadingCard}>
          <CommentCardSkeleton />
        </View>
      ) : (
        <EmptyState
          icon="alert-circle-outline"
          title="Profil bulunamadı"
          description="Bu profil silinmiş veya mevcut değil."
          actionLabel="Geri dön"
          onAction={() => router.back()}
        />
      )}

      {profile && comments.length > 0 ? (
        <>
          <Divider />
          <AppText variant="label" style={styles.sectionTitle}>
            Son notlar ({comments.length})
          </AppText>
        </>
      ) : null}
    </FadeInView>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.skeletons}>
          <CommentCardSkeleton />
          <CommentCardSkeleton />
        </View>
      );
    }

    if (!profile) return null;

    return (
      <EmptyState
        icon="chatbubble-outline"
        title="Henüz not yok"
        description={isOwnProfile ? 'Başkaları not bıraktığında burada görünecek.' : 'İlk notu sen bırak!'}
        style={styles.emptyComments}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Atmosphere />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <FlatList
          data={profile ? comments : []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={renderHeader}
          renderItem={({ item, index }) => (
            <FadeInView delay={index * 40} style={styles.cardWrap}>
              <CommentCard comment={item} />
            </FadeInView>
          )}
          ListEmptyComponent={renderEmpty}
        />
      </KeyboardAvoidingView>

      <ImageViewer
        images={profile?.imagesBase64 ?? []}
        initialIndex={viewerIndex}
        visible={viewerVisible}
        onClose={() => setViewerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: {
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  spacer: {
    width: 44,
  },
  profileCard: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  bio: {
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.lg,
  },
  metaItem: {
    alignItems: 'center',
    gap: 2,
  },
  metaValue: {
    color: colors.accent,
  },
  metaDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.line,
  },
  loadingCard: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    marginTop: spacing.sm,
  },
  cardWrap: {
    marginTop: spacing.sm,
  },
  skeletons: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  emptyComments: {
    marginTop: spacing.md,
  },
});
