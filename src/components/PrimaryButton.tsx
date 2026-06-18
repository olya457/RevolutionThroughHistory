import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type GestureResponderEvent,
  type ViewStyle,
} from 'react-native';
import {colors, radii} from '../theme';

type Props = {
  title: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: 'filled' | 'outline' | 'soft';
  disabled?: boolean;
  style?: ViewStyle;
};

export function PrimaryButton({
  title,
  onPress,
  variant = 'filled',
  disabled,
  style,
}: Props) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <Text style={[styles.text, variant === 'outline' && styles.outlineText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  filled: {
    backgroundColor: colors.primary,
  },
  outline: {
    borderWidth: 1.2,
    borderColor: colors.borderActive,
    backgroundColor: 'transparent',
  },
  soft: {
    backgroundColor: colors.panelStrong,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.78,
    transform: [{scale: 0.99}],
  },
  text: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  outlineText: {
    color: colors.text,
  },
});
