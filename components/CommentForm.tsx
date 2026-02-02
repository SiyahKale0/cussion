import React, { useRef, useState } from 'react';
import { StyleSheet, Switch, TextInput, View } from 'react-native';
import { push, ref, runTransaction, set } from 'firebase/database';
import * as Haptics from 'expo-haptics';

import { EmojiPicker } from '@/components/EmojiPicker';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { CharacterCounter } from '@/components/ui/CharacterCounter';
import { TextField } from '@/components/ui/TextField';
import { APP_CONFIG, VALIDATION_MESSAGES } from '@/constants/config';
import { colors, spacing } from '@/constants/theme';
import { db } from '@/lib/firebase';
import { useToast } from '@/providers/ToastProvider';
import { getFirebaseErrorMessage } from '@/lib/utils';
import { Comment } from '@/types/models';

type CommentFormProps = {
  profileId: string;
  userId: string;
  userDisplayName: string | null;
  userEmail: string | null;
};

export function CommentForm({
  profileId,
  userId,
  userDisplayName,
  userEmail,
}: CommentFormProps) {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const textInputRef = useRef<TextInput>(null);

  const handleEmojiSelect = (emoji: string) => {
    setText((prev) => prev + emoji);
    textInputRef.current?.focus();
  };

  const validateComment = (): boolean => {
    const trimmed = text.trim();
    if (trimmed.length < APP_CONFIG.limits.comment.min) {
      showToast(VALIDATION_MESSAGES.comment.minLength, 'error');
      return false;
    }
    if (trimmed.length > APP_CONFIG.limits.comment.max) {
      showToast(VALIDATION_MESSAGES.comment.maxLength, 'error');
      return false;
    }
    return true;
  };

  const submitComment = async () => {
    if (!validateComment()) return;

    const now = Date.now();
    const authorDisplayName = isAnonymous
      ? 'Anonim'
      : userDisplayName || userEmail?.split('@')[0] || 'Ziyaretçi';

    const payload: Omit<Comment, 'id'> = {
      authorUid: isAnonymous ? null : userId,
      authorDisplayName,
      text: text.trim(),
      isAnonymous,
      createdAt: now,
    };

    try {
      setSubmitting(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const newCommentRef = push(ref(db, `comments/${profileId}`));
      await set(newCommentRef, payload);
      await runTransaction(ref(db, `profiles/${profileId}/commentCount`), (current) =>
        (current ?? 0) + 1
      );

      setText('');
      showToast('Not gönderildi!', 'success');
    } catch (error) {
      showToast(getFirebaseErrorMessage(error), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppText variant="label">Yorum bırak</AppText>
      <TextField
        ref={textInputRef}
        value={text}
        onChangeText={setText}
        placeholder="Kısa bir not bırak..."
        multiline
        style={styles.input}
        maxLength={APP_CONFIG.limits.comment.max + 10}
      />
      <CharacterCounter current={text.length} max={APP_CONFIG.limits.comment.max} />

      <EmojiPicker onSelect={handleEmojiSelect} />

      <View style={styles.toggleRow}>
        <View style={styles.toggleLabel}>
          <AppText variant="subtitle">Anonim gönder</AppText>
          <AppText variant="caption">İsmin gizlenecek</AppText>
        </View>
        <Switch
          value={isAnonymous}
          onValueChange={(value) => {
            Haptics.selectionAsync();
            setIsAnonymous(value);
          }}
          trackColor={{ false: colors.line, true: colors.accentSoft }}
          thumbColor={isAnonymous ? colors.accent : colors.surface}
        />
      </View>

      <Button
        title="Not gönder"
        onPress={submitComment}
        loading={submitting}
        disabled={text.trim().length < APP_CONFIG.limits.comment.min}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  toggleLabel: {
    gap: 2,
  },
});
