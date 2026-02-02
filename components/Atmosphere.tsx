import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

export function Atmosphere() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={[styles.orb, styles.orbOne]} />
      <View style={[styles.orb, styles.orbTwo]} />
      <View style={[styles.orb, styles.orbThree]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  orb: {
    position: 'absolute',
    opacity: 0.35,
    borderRadius: 999,
  },
  orbOne: {
    width: 220,
    height: 220,
    backgroundColor: colors.accentSoft,
    top: -60,
    right: -80,
  },
  orbTwo: {
    width: 180,
    height: 180,
    backgroundColor: colors.sage,
    bottom: 40,
    left: -70,
  },
  orbThree: {
    width: 120,
    height: 120,
    backgroundColor: colors.amber,
    bottom: -30,
    right: 40,
  },
});
