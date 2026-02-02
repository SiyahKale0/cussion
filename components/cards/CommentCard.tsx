import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { colors, spacing } from '@/constants/theme';
import { formatTimeAgo } from '@/lib/utils';
import { Comment } from '@/types/models';

type CommentCardProps = {
  comment: Comment;
  onLongPress?: () => void;
};

export function CommentCard({ comment, onLongPress }: CommentCardProps) {
  const handleLongPress = () => {
    if (onLongPress) {
      Haptics.selectionAsync();
      onLongPress();
    }
  };

  return (
    <Pressable onLongPress={handleLongPress} delayLongPress={500}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <AppText variant="subtitle">{comment.authorDisplayName}</AppText>
          {comment.isAnonymous ? <Badge label="Anonim" /> : null}
        </View>
        <AppText style={styles.text}>{comment.text}</AppText>
        <AppText variant="caption" style={styles.date}>
          {formatTimeAgo(comment.createdAt)}
        </AppText>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  text: {
    color: colors.text,
    lineHeight: 22,
  },
  date: {
    color: colors.textMuted,
  },
});
