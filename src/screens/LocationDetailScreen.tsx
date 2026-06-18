import React, {useState} from 'react';
import {
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {FadeInView, PulseDot} from '../components/AnimatedView';
import {IconButton} from '../components/IconButton';
import {PrimaryButton} from '../components/PrimaryButton';
import {Screen} from '../components/Screen';
import {fieldEssaysById} from '../data/fieldEssays';
import {colors, radii} from '../theme';
import type {FieldEssay, AtlasStop} from '../types';
import {formatCoordinates} from '../utils/format';

const keyRows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const symbolKeys = ['.', ',', '!', '?', '-', "'"];

function KeyboardKey({
  label,
  onPress,
  wide,
  accent,
}: {
  label: string;
  onPress: () => void;
  wide?: boolean;
  accent?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({pressed}) => [
        styles.keyboardKey,
        wide && styles.keyboardKeyWide,
        accent && styles.keyboardKeyAccent,
        pressed && styles.pressed,
      ]}>
      <Text
        style={[
          styles.keyboardKeyText,
          accent && styles.keyboardKeyTextAccent,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function CustomNoteKeyboard({
  uppercase,
  onAppend,
  onBackspace,
  onClear,
  onDone,
  onNewLine,
  onSpace,
  onToggleCase,
}: {
  uppercase: boolean;
  onAppend: (value: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onDone: () => void;
  onNewLine: () => void;
  onSpace: () => void;
  onToggleCase: () => void;
}) {
  return (
    <FadeInView style={styles.keyboard}>
      {keyRows.map((row, rowIndex) => (
        <View key={row} style={[styles.keyboardRow, rowIndex === 1 && styles.keyboardRowInset]}>
          {row.split('').map(key => {
            const label = uppercase ? key.toUpperCase() : key;
            return (
              <KeyboardKey
                key={key}
                label={label}
                onPress={() => onAppend(label)}
              />
            );
          })}
        </View>
      ))}
      <View style={styles.keyboardRow}>
        {symbolKeys.map(key => (
          <KeyboardKey key={key} label={key} onPress={() => onAppend(key)} />
        ))}
      </View>
      <View style={styles.keyboardRow}>
        <KeyboardKey
          label={uppercase ? 'abc' : 'ABC'}
          onPress={onToggleCase}
          wide
        />
        <KeyboardKey label="space" onPress={onSpace} wide />
        <KeyboardKey label="return" onPress={onNewLine} wide />
        <KeyboardKey label="delete" onPress={onBackspace} wide />
      </View>
      <View style={styles.keyboardRow}>
        <KeyboardKey label="clear" onPress={onClear} wide />
        <KeyboardKey label="done" onPress={onDone} wide accent />
      </View>
    </FadeInView>
  );
}

type Props = {
  location: AtlasStop;
  favorite: boolean;
  visited: boolean;
  note: string;
  onBack: () => void;
  onOpenArticle: (article: FieldEssay) => void;
  onOpenMap: () => void;
  onSaveNote: (note: string) => void;
  onToggleFavorite: () => void;
  onToggleVisited: () => void;
};

export function LocationDetailScreen({
  location,
  favorite,
  visited,
  note,
  onBack,
  onOpenArticle,
  onOpenMap,
  onSaveNote,
  onToggleFavorite,
  onToggleVisited,
}: Props) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [uppercase, setUppercase] = useState(false);
  const relatedArticles = location.relatedArticleIds
    .map(id => fieldEssaysById[id])
    .filter((item): item is FieldEssay => Boolean(item));

  function appendNote(value: string) {
    onSaveNote(`${note}${value}`);
  }

  function backspaceNote() {
    onSaveNote(note.slice(0, -1));
  }

  function share() {
    Share.share({
      title: location.title,
      message: `${location.title}\n${location.city}, ${
        location.country
      }\n${formatCoordinates(location)}\n${location.summary}`,
    });
  }

  return (
    <Screen
      onBack={onBack}
      backTitle="Back"
      actions={
        <>
          <IconButton icon="🔗" label="Share location" onPress={share} />
          <IconButton
            icon={favorite ? '💜' : '🤍'}
            label="Favorite location"
            active={favorite}
            onPress={onToggleFavorite}
          />
        </>
      }>
      <FadeInView>
        <View style={styles.imageFrame}>
          <Image
            source={location.image}
            resizeMode="stretch"
            style={styles.image}
          />
        </View>
      </FadeInView>

      <View style={styles.body}>
        <FadeInView delay={80}>
          <Text style={styles.meta}>
            {location.city}, {location.country} · {location.era}
          </Text>
          <Text style={styles.title}>{location.title}</Text>
          <Text style={styles.coordinates}>{formatCoordinates(location)}</Text>
        </FadeInView>

        <FadeInView delay={130}>
          <View style={styles.routePanel}>
            <View style={styles.routeHeader}>
              <View style={styles.routeTitleWrap}>
                <Text style={styles.panelKicker}>Route note</Text>
                <Text style={styles.routeTitle}>{location.visitDuration}</Text>
              </View>
              <Pressable
                onPress={onToggleVisited}
                style={({pressed}) => [
                  styles.visitedPill,
                  visited && styles.visitedPillActive,
                  pressed && styles.pressed,
                ]}>
                {visited ? <PulseDot /> : null}
                <Text
                  style={[
                    styles.visitedPillText,
                    visited && styles.visitedPillTextActive,
                  ]}>
                  {visited ? 'Visited' : 'Mark visited'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.routeHint}>{location.routeHint}</Text>
          </View>
        </FadeInView>

        <FadeInView delay={180}>
          <Text style={styles.summary}>{location.summary}</Text>
          {location.description.map(paragraph => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </FadeInView>

        <FadeInView delay={220}>
          <View style={styles.notePanel}>
            <Text style={styles.panelKicker}>Private note</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open custom note keyboard"
              onPress={() => setKeyboardVisible(true)}
              style={({pressed}) => [
                styles.noteInput,
                keyboardVisible && styles.noteInputActive,
                pressed && styles.pressed,
              ]}>
              <Text
                style={[
                  styles.noteInputText,
                  !note && styles.noteInputPlaceholder,
                ]}>
                {note || 'Add a memory, museum tip, or walking detail'}
                {keyboardVisible ? <Text style={styles.cursor}> |</Text> : null}
              </Text>
            </Pressable>
            {keyboardVisible ? (
              <CustomNoteKeyboard
                uppercase={uppercase}
                onAppend={appendNote}
                onBackspace={backspaceNote}
                onClear={() => onSaveNote('')}
                onDone={() => setKeyboardVisible(false)}
                onNewLine={() => appendNote('\n')}
                onSpace={() => appendNote(' ')}
                onToggleCase={() => setUppercase(value => !value)}
              />
            ) : null}
          </View>
        </FadeInView>

        {relatedArticles.length ? (
          <FadeInView delay={260}>
            <View style={styles.relatedPanel}>
              <Text style={styles.panelKicker}>Read before visiting</Text>
              {relatedArticles.map(article => (
                <Pressable
                  key={article.id}
                  onPress={() => onOpenArticle(article)}
                  style={({pressed}) => [
                    styles.relatedItem,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.relatedText}>
                    <Text style={styles.relatedTitle}>{article.title}</Text>
                    <Text style={styles.relatedMeta}>
                      {article.year} · {article.readMinutes} min
                    </Text>
                  </View>
                  <Text style={styles.relatedArrow}>{'>'}</Text>
                </Pressable>
              ))}
            </View>
          </FadeInView>
        ) : null}

        <FadeInView delay={300}>
          <PrimaryButton title="Open Map" onPress={onOpenMap} />
        </FadeInView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    width: '100%',
    aspectRatio: 1.82,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.panel,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },
  body: {
    paddingTop: 20,
    gap: 14,
  },
  meta: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
  },
  coordinates: {
    color: colors.textDim,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    marginTop: 3,
  },
  summary: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  paragraph: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 10,
  },
  routePanel: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    gap: 10,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  routeTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  panelKicker: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  routeTitle: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
  },
  routeHint: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  visitedPill: {
    minHeight: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  visitedPillActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.14)',
  },
  visitedPillText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  visitedPillTextActive: {
    color: colors.text,
  },
  notePanel: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    gap: 10,
  },
  noteInput: {
    minHeight: 92,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'flex-start',
  },
  noteInputActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.08)',
  },
  noteInputText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  noteInputPlaceholder: {
    color: colors.textDim,
  },
  cursor: {
    color: colors.primaryStrong,
    fontWeight: '800',
  },
  keyboard: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    padding: 8,
    gap: 7,
  },
  keyboardRow: {
    minHeight: 38,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  keyboardRowInset: {
    paddingHorizontal: 12,
  },
  keyboardKey: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  keyboardKeyWide: {
    flex: 1.6,
  },
  keyboardKeyAccent: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  keyboardKeyText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
  },
  keyboardKeyTextAccent: {
    color: colors.background,
  },
  relatedPanel: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    gap: 10,
  },
  relatedItem: {
    minHeight: 52,
    borderRadius: radii.sm,
    backgroundColor: colors.panel,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 10,
  },
  relatedText: {
    flex: 1,
    minWidth: 0,
  },
  relatedTitle: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  relatedMeta: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  relatedArrow: {
    color: colors.primaryStrong,
    fontSize: 28,
    lineHeight: 30,
  },
  pressed: {
    opacity: 0.72,
  },
});
