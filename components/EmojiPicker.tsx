import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/components/ui/AppText';
import { colors, radii, spacing } from '@/constants/theme';

const EMOJIS = ['❤️', '👍', '😊', '🔥', '💯', '✨', '🎉', '👏'];

type EmojiPickerProps = {
  onSelect: (emoji: string) => void;
};

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const handleSelect = (emoji: string) => {
    Haptics.selectionAsync();
    onSelect(emoji);
  };

  return (
    <View style={styles.container}>
      <AppText variant="caption" style={styles.label}>
        Hızlı emoji
      </AppText>
      <View style={styles.grid}>
        {EMOJIS.map((emoji) => (
          <Pressable
            key={emoji}
            onPress={() => handleSelect(emoji)}
            style={({ pressed }) => [
              styles.emoji,
              pressed && styles.emojiPressed,
            ]}>
            <AppText style={styles.emojiText}>{emoji}</AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  emoji: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  emojiPressed: {
    transform: [{ scale: 0.92 }],
    backgroundColor: colors.accentSoft,
  },
  emojiText: {
    fontSize: 20,
  },
});
