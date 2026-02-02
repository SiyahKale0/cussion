import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { colors, radii, spacing } from '@/constants/theme';
import { formatTimeAgo } from '@/lib/utils';
import { Profile } from '@/types/models';

type ProfileCardProps = {
  profile: Profile;
  onPress?: () => void;
};

export function ProfileCard({ profile, onPress }: ProfileCardProps) {
  const image = profile.imagesBase64?.[0];

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} style={styles.pressable}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.imageWrap}>
            {image ? (
              <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder} />
            )}
          </View>
          <View style={styles.content}>
            <AppText variant="headline" numberOfLines={1}>
              {profile.displayName}
            </AppText>
            <AppText numberOfLines={2} style={styles.bio}>
              {profile.bio || 'Henüz kısa bir bio eklenmemiş.'}
            </AppText>
            <View style={styles.metaRow}>
              <Badge label={`${profile.commentCount ?? 0} not`} />
              <AppText variant="caption" style={styles.time}>
                {formatTimeAgo(profile.createdAt)}
              </AppText>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginBottom: spacing.md,
  },
  card: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  imageWrap: {
    width: 80,
    height: 100,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
  },
  bio: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  time: {
    color: colors.textMuted,
  },
});
