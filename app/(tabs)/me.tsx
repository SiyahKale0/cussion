import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';
import { onValue, ref, remove, runTransaction } from 'firebase/database';
import * as Haptics from 'expo-haptics';

import { Atmosphere } from '@/components/Atmosphere';
import { FadeInView } from '@/components/FadeInView';
import { ImageViewer } from '@/components/ImageViewer';
import { CommentCard } from '@/components/cards/CommentCard';
import { ImageGrid } from '@/components/ImageGrid';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Divider } from '@/components/ui/Divider';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CommentCardSkeleton } from '@/components/ui/Skeleton';
import { colors, spacing } from '@/constants/theme';
import { db } from '@/lib/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { formatTimeAgo, getFirebaseErrorMessage } from '@/lib/utils';
import { Comment, Profile } from '@/types/models';

export default function MeScreen() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  // Delete comment dialog state
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;

    const profileRef = ref(db, `profiles/${user.uid}`);
    const commentsRef = ref(db, `comments/${user.uid}`);

    const unsubscribeProfile = onValue(profileRef, (snapshot) => {
      setProfile(
        snapshot.exists() ? ({ id: user.uid, ...(snapshot.val() as Profile) } as Profile) : null
      );
      setLoading(false);
    });

    const unsubscribeComments = onValue(commentsRef, (snapshot) => {
      const data = snapshot.val() ?? {};
      const mapped = Object.entries(data).map(([id, value]) => ({
        id,
        ...(value as Omit<Comment, 'id'>),
      }));
      mapped.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
      setComments(mapped);
    });

    return () => {
      unsubscribeProfile();
      unsubscribeComments();
    };
  }, [user]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const openViewer = (index: number) => {
    setViewerIndex(index);
    setViewerVisible(true);
  };

  const openDeleteDialog = (comment: Comment) => {
    setSelectedComment(comment);
    setDeleteDialogVisible(true);
  };

  const handleDeleteComment = async () => {
    if (!user || !selectedComment) return;

    try {
      setDeleting(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

      await remove(ref(db, `comments/${user.uid}/${selectedComment.id}`));
      await runTransaction(ref(db, `profiles/${user.uid}/commentCount`), (current) =>
        Math.max((current ?? 0) - 1, 0)
      );

      setDeleteDialogVisible(false);
      setSelectedComment(null);
      showToast('Yorum silindi.', 'success');
    } catch (error) {
      showToast(getFirebaseErrorMessage(error), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const renderHeader = () => (
    <FadeInView style={styles.header}>
      <View style={styles.headerRow}>
        <SectionHeader title="Profilim" subtitle="Bana gelen notlar." />
        <IconButton name="settings-outline" onPress={() => router.push('/settings')} />
      </View>

      {profile ? (
        <View style={styles.profileCard}>
          <Pressable onPress={() => openViewer(0)}>
            <ImageGrid images={profile.imagesBase64 ?? []} />
          </Pressable>
          <AppText variant="headline">{profile.displayName}</AppText>
          <AppText style={styles.bio}>{profile.bio}</AppText>
          <AppText variant="caption" style={styles.meta}>
            {profile.commentCount ?? 0} not · Oluşturulma: {formatTimeAgo(profile.createdAt)}
          </AppText>
          <View style={styles.buttonRow}>
            <Button
              title="Profili düzenle"
              onPress={() => router.push('/(tabs)/create')}
              variant="outline"
            />
          </View>
        </View>
      ) : (
        <EmptyState
          icon="person-outline"
          title="Profilin hazır değil"
          description="Hemen bir profil oluştur ve başkalarının seni tanımasına izin ver."
          actionLabel="Profil oluştur"
          onAction={() => router.push('/(tabs)/create')}
        />
      )}

      {profile ? (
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
        description="Profilini paylaş ve insanların sana not bırakmasını bekle."
        style={styles.emptyComments}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Atmosphere />
      <FlatList
        data={profile ? comments : []}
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
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <CommentCard comment={item} onLongPress={() => openDeleteDialog(item)} />
          </View>
        )}
        ListEmptyComponent={renderEmpty}
      />

      <ImageViewer
        images={profile?.imagesBase64 ?? []}
        initialIndex={viewerIndex}
        visible={viewerVisible}
        onClose={() => setViewerVisible(false)}
      />

      <ConfirmDialog
        visible={deleteDialogVisible}
        title="Yorumu sil"
        message="Bu yorumu kalıcı olarak silmek istediğinize emin misiniz?"
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDeleteComment}
        onCancel={() => {
          setDeleteDialogVisible(false);
          setSelectedComment(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileCard: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
  },
  bio: {
    color: colors.textMuted,
  },
  meta: {
    color: colors.textMuted,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
    marginTop: spacing.xs,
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
