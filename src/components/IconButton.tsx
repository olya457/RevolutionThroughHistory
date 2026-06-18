import React from 'react';
import {Pressable, StyleSheet, Text, type ViewStyle} from 'react-native';
import {colors} from '../theme';

type Props = {
  icon: string;
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

export function IconButton({icon, label, active, onPress, style}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        active && styles.active,
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.icon, active && styles.activeIcon]}>{icon}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: 'rgba(47, 184, 165, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(47, 184, 165, 0.55)',
  },
  pressed: {
    opacity: 0.75,
  },
  icon: {
    color: colors.textMuted,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
  },
  activeIcon: {
    color: colors.text,
  },
});
