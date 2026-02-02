import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';

import { typography } from '@/constants/theme';

type Variant = keyof typeof typography;

type AppTextProps = TextProps & {
  variant?: Variant;
  style?: StyleProp<TextStyle>;
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text {...props} style={[typography[variant], style]} />;
}
