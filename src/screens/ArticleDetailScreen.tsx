import React from 'react';
import {Image, Pressable, Share, StyleSheet, Text, View} from 'react-native';
import {FadeInView, PulseDot} from '../components/AnimatedView';
import {IconButton} from '../components/IconButton';
import {PrimaryButton} from '../components/PrimaryButton';
import {Screen} from '../components/Screen';
import {atlasStopsById} from '../data/atlasStops';
import {colors, radii} from '../theme';
import type {FieldEssay, AtlasStop} from '../types';

type Props = {
  article: FieldEssay;
  favorite: boolean;
  read: boolean;
  onBack: () => void;
  onOpenLocation: (location: AtlasStop) => void;
  onToggleFavorite: () => void;
  onToggleRead: () => void;
};

export function ArticleDetailScreen({
  article,
  favorite,
  read,
  onBack,
  onOpenLocation,
  onToggleFavorite,
  onToggleRead,
}: Props) {
  const relatedLocations = article.relatedLocationIds
    .map(id => atlasStopsById[id])
    .filter((item): item is AtlasStop => Boolean(item));

  function share() {
    Share.share({
      title: article.title,
      message: `${article.title} (${article.year})\n${article.summary}`,
    });
  }

  return (
    <Screen
      onBack={onBack}
      backTitle="Back"
      actions={
        <>
          <IconButton icon="🔗" label="Share article" onPress={share} />
          <IconButton
            icon={favorite ? '💜' : '🤍'}
            label="Favorite article"
            active={favorite}
            onPress={onToggleFavorite}
          />
        </>
      }>
      <FadeInView>
        <View style={styles.imageFrame}>
          <Image
            source={article.image}
            resizeMode="stretch"
            style={styles.image}
          />
        </View>
      </FadeInView>

      <View style={styles.body}>
        <FadeInView delay={80}>
          <Text style={styles.meta}>
            {article.year} · {article.era} · {article.readMinutes} min
          </Text>
          <Text style={styles.title}>{article.title}</Text>
          <View style={styles.tagRow}>
            {article.tags.map(tag => (
              <Text key={tag} style={styles.tag}>
                {tag}
              </Text>
            ))}
          </View>
        </FadeInView>

        <FadeInView delay={130}>
          <View style={styles.readerPanel}>
            <View style={styles.readerText}>
              <Text style={styles.panelKicker}>Reading status</Text>
              <Text style={styles.readerTitle}>
                {read ? 'Completed' : 'In progress'}
              </Text>
            </View>
            <Pressable
              onPress={onToggleRead}
              style={({pressed}) => [
                styles.readPill,
                read && styles.readPillActive,
                pressed && styles.pressed,
              ]}>
              {read ? <PulseDot /> : null}
              <Text
                style={[
                  styles.readPillText,
                  read && styles.readPillTextActive,
                ]}>
                {read ? 'Read' : 'Mark read'}
              </Text>
            </Pressable>
          </View>
        </FadeInView>

        <FadeInView delay={180}>
          {article.body.map(paragraph => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </FadeInView>

        {relatedLocations.length ? (
          <FadeInView delay={240}>
            <View style={styles.relatedPanel}>
              <Text style={styles.panelKicker}>Route stops</Text>
              {relatedLocations.map(location => (
                <Pressable
                  key={location.id}
                  onPress={() => onOpenLocation(location)}
                  style={({pressed}) => [
                    styles.relatedItem,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.relatedText}>
                    <Text style={styles.relatedTitle}>{location.title}</Text>
                    <Text style={styles.relatedMeta}>
                      {location.city}, {location.country}
                    </Text>
                  </View>
                  <Text style={styles.relatedArrow}>{'>'}</Text>
                </Pressable>
              ))}
            </View>
          </FadeInView>
        ) : null}

        {!read ? (
          <FadeInView delay={280}>
            <PrimaryButton title="Mark Article Read" onPress={onToggleRead} />
          </FadeInView>
        ) : null}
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
    paddingTop: 18,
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
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 10,
  },
  tag: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: colors.panel,
  },
  paragraph: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  readerPanel: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  readerText: {
    flex: 1,
    minWidth: 0,
  },
  panelKicker: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  readerTitle: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
  },
  readPill: {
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
  readPillActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.14)',
  },
  readPillText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  readPillTextActive: {
    color: colors.text,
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
    fontSize: 24,
    lineHeight: 28,
  },
  pressed: {
    opacity: 0.72,
  },
});
