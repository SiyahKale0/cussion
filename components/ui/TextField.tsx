import React, { forwardRef } from 'react';
import { StyleProp, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radii, spacing } from '@/constants/theme';

type TextFieldProps = TextInputProps & {
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(
  ({ label, containerStyle, style, ...props }, ref) => {
    return (
      <View style={containerStyle}>
        {label ? <AppText variant="label">{label}</AppText> : null}
        <TextInput
          ref={ref}
          {...props}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
        />
      </View>
    );
  }
);

TextField.displayName = 'TextField';

const styles = StyleSheet.create({
  input: {
    marginTop: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: 'Manrope_400Regular',
    color: colors.text,
    backgroundColor: colors.surface,
  },
});
