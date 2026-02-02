import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';

type SkeletonProps = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
};

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = radii.sm,
  style,
}: SkeletonProps) {
  const opacity = React.useRef(new Animated.Value(0.4)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

export function ProfileCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Skeleton width={76} height={96} borderRadius={radii.md} />
        <View style={styles.content}>
          <Skeleton width={140} height={22} />
          <Skeleton width="90%" height={16} style={styles.mt} />
          <Skeleton width="60%" height={16} style={styles.mt} />
          <Skeleton width={60} height={24} borderRadius={radii.pill} style={styles.mtLg} />
        </View>
      </View>
    </View>
  );
}

export function CommentCardSkeleton() {
  return (
    <View style={styles.commentCard}>
      <View style={styles.commentHeader}>
        <Skeleton width={100} height={18} />
        <Skeleton width={50} height={24} borderRadius={radii.pill} />
      </View>
      <Skeleton width="100%" height={14} style={styles.mt} />
      <Skeleton width="80%" height={14} style={styles.mt} />
      <Skeleton width={80} height={12} style={styles.mtLg} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.surfaceMuted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  content: {
    flex: 1,
  },
  mt: {
    marginTop: spacing.xs,
  },
  mtLg: {
    marginTop: spacing.sm,
  },
  commentCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
