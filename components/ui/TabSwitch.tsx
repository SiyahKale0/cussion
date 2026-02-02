import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radii, spacing } from '@/constants/theme';

type TabSwitchProps = {
  tabs: string[];
  activeIndex: number;
  onTabChange: (index: number) => void;
};

export function TabSwitch({ tabs, activeIndex, onTabChange }: TabSwitchProps) {
  return (
    <View style={styles.container}>
      {tabs.map((tab, index) => (
        <Pressable
          key={tab}
          onPress={() => onTabChange(index)}
          style={[styles.tab, index === activeIndex && styles.tabActive]}>
          <AppText
            variant="subtitle"
            style={[styles.text, index === activeIndex && styles.textActive]}>
            {tab}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.surface,
  },
  text: {
    color: colors.textMuted,
  },
  textActive: {
    color: colors.text,
  },
});
