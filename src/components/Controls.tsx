import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import {colors, radii} from '../theme';

type SearchFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
};

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: SearchFieldProps) {
  return (
    <View style={styles.searchWrap}>
      <Text style={styles.searchIcon}>⌕</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textDim}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={styles.searchInput}
      />
    </View>
  );
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: {label: string; value: T}[];
  value: T;
  onChange: (value: T) => void;
  style?: ViewStyle;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.chips, style]}>
      {options.map(option => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({pressed}) => [
              styles.chip,
              active && styles.chipActive,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function ProgressBar({value}: {value: number}) {
  const percent = Math.max(0, Math.min(100, value));

  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, {width: `${percent}%`}]} />
    </View>
  );
}

export function StatTile({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'warm' | 'success';
}) {
  const toneStyle = {
    default: styles.defaultTile,
    warm: styles.warmTile,
    success: styles.successTile,
  }[tone];

  return (
    <View style={[styles.statTile, toneStyle]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    minHeight: 48,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchIcon: {
    color: colors.textMuted,
    fontSize: 21,
    lineHeight: 24,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    paddingVertical: 0,
  },
  chips: {
    gap: 8,
    paddingVertical: 14,
  },
  chip: {
    minHeight: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    paddingHorizontal: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.16)',
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
  },
  chipTextActive: {
    color: colors.text,
  },
  pressed: {
    opacity: 0.72,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: colors.panel,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  statTile: {
    flex: 1,
    minHeight: 76,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 12,
    justifyContent: 'center',
    gap: 3,
  },
  defaultTile: {},
  warmTile: {
    borderColor: 'rgba(242, 184, 75, 0.45)',
    backgroundColor: 'rgba(242, 184, 75, 0.11)',
  },
  successTile: {
    borderColor: 'rgba(47, 184, 165, 0.45)',
    backgroundColor: 'rgba(47, 184, 165, 0.12)',
  },
  statValue: {
    color: colors.text,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
});
