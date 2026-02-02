import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { ref, remove } from 'firebase/database';
import { deleteUser } from 'firebase/auth';
import * as Haptics from 'expo-haptics';

import { Atmosphere } from '@/components/Atmosphere';
import { FadeInView } from '@/components/FadeInView';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Divider } from '@/components/ui/Divider';
import { IconButton } from '@/components/ui/IconButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { colors, spacing } from '@/constants/theme';
import { db } from '@/lib/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { getFirebaseErrorMessage } from '@/lib/utils';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSignOut = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await signOut();
      setShowSignOutDialog(false);
    } catch (error) {
      showToast(getFirebaseErrorMessage(error), 'error');
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    try {
      setDeleting(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

      // Profili ve yorumları sil
      await remove(ref(db, `profiles/${user.uid}`));
      await remove(ref(db, `comments/${user.uid}`));

      // Kullanıcıyı sil
      await deleteUser(user);

      setShowDeleteDialog(false);
      showToast('Hesabınız silindi.', 'success');
    } catch (error) {
      showToast(getFirebaseErrorMessage(error), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Atmosphere />

      <View style={styles.header}>
        <IconButton name="close" onPress={() => router.back()} />
        <AppText variant="headline">Ayarlar</AppText>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <FadeInView>
          <SectionHeader title="Hesap" subtitle="Hesap bilgilerin ve tercihler." />

          <Card style={styles.card}>
            <View style={styles.row}>
              <AppText variant="subtitle">E-posta</AppText>
              <AppText style={styles.value}>{user?.email}</AppText>
            </View>
            <Divider />
            <View style={styles.row}>
              <AppText variant="subtitle">Kullanıcı ID</AppText>
              <AppText style={styles.value} numberOfLines={1}>
                {user?.uid.slice(0, 12)}...
              </AppText>
            </View>
          </Card>

          <View style={styles.section}>
            <SectionHeader title="Oturum" />
            <Button
              title="Çıkış yap"
              variant="outline"
              onPress={() => setShowSignOutDialog(true)}
            />
          </View>

          <View style={styles.section}>
            <SectionHeader
              title="Tehlikeli Bölge"
              subtitle="Bu işlemler geri alınamaz."
            />
            <Button
              title="Hesabımı sil"
              variant="ghost"
              onPress={() => setShowDeleteDialog(true)}
              style={styles.deleteButton}
            />
          </View>

          <View style={styles.footer}>
            <AppText variant="caption" style={styles.footerText}>
              Cussion v1.0.0
            </AppText>
            <AppText variant="caption" style={styles.footerText}>
              Modern kişi eleştiri platformu
            </AppText>
          </View>
        </FadeInView>
      </ScrollView>

      <ConfirmDialog
        visible={showSignOutDialog}
        title="Çıkış yap"
        message="Hesabınızdan çıkış yapmak istediğinize emin misiniz?"
        confirmLabel="Çıkış yap"
        onConfirm={handleSignOut}
        onCancel={() => setShowSignOutDialog(false)}
      />

      <ConfirmDialog
        visible={showDeleteDialog}
        title="Hesabı sil"
        message="Bu işlem geri alınamaz. Profiliniz ve tüm yorumlarınız kalıcı olarak silinecek."
        confirmLabel="Hesabı sil"
        destructive
        loading={deleting}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteDialog(false)}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  spacer: {
    width: 44,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  value: {
    color: colors.textMuted,
    flex: 1,
    textAlign: 'right',
    marginLeft: spacing.md,
  },
  section: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  deleteButton: {
    backgroundColor: colors.danger + '15',
  },
  footer: {
    marginTop: spacing.xxl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerText: {
    color: colors.textMuted,
  },
});
