import React from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import {colors, spacing} from '../theme';
import {IconButton} from './IconButton';

type Props = {
  title?: string;
  children: React.ReactNode;
  scroll?: boolean;
  backTitle?: string;
  onBack?: () => void;
  actions?: React.ReactNode;
  contentStyle?: ViewStyle;
};

const bottomInset = 114 + spacing.navBottom;

export function Screen({
  title,
  children,
  scroll = true,
  backTitle,
  onBack,
  actions,
  contentStyle,
}: Props) {
  const content = [
    title || onBack ? (
      <View key="header" style={styles.header}>
        <View style={styles.headerLeft}>
          {onBack ? (
            <IconButton icon="←" label={backTitle || 'Back'} onPress={onBack} />
          ) : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
        </View>
        {actions ? <View style={styles.actions}>{actions}</View> : null}
      </View>
    ) : null,
    <View key="content" style={contentStyle}>
      {children}
    </View>,
  ];

  return (
    <View style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {content}
        </ScrollView>
      ) : (
        <View style={styles.staticContent}>{content}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? 30 : 28,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageX,
    paddingBottom: bottomInset,
  },
  staticContent: {
    flex: 1,
    paddingHorizontal: spacing.pageX,
    paddingBottom: bottomInset,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
