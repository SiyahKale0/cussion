import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/constants/theme';

type CharacterCounterProps = {
  current: number;
  max: number;
};

export function CharacterCounter({ current, max }: CharacterCounterProps) {
  const remaining = max - current;
  const isWarning = remaining <= 20 && remaining > 0;
  const isOver = remaining < 0;

  return (
    <View style={styles.container}>
      <AppText
        variant="caption"
        style={[
          styles.text,
          isWarning && styles.warning,
          isOver && styles.error,
        ]}>
        {current}/{max}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    marginTop: spacing.xs,
  },
  text: {
    color: colors.textMuted,
  },
  warning: {
    color: colors.amber,
  },
  error: {
    color: colors.danger,
  },
});
