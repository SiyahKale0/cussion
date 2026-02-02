import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';

type ImageGridProps = {
  images: string[];
};

export function ImageGrid({ images }: ImageGridProps) {
  const slots = [0, 1, 2];
  return (
    <View style={styles.grid}>
      {slots.map((index) => {
        const uri = images?.[index];
        return (
          <View key={`image-${index}`} style={styles.cell}>
            {uri ? (
              <Image source={{ uri }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={styles.placeholder} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
    height: 120,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
});
