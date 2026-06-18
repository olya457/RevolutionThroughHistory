import React, {useMemo, useState} from 'react';
import {Pressable, Share, StyleSheet, Text, View} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {StatTile} from '../components/Controls';
import {IconButton} from '../components/IconButton';
import {Screen} from '../components/Screen';
import {fieldNotes} from '../data/fieldNotes';
import {colors, radii} from '../theme';
import type {JourneyState} from '../types';

type Props = {
  journey: JourneyState;
};

export function FactsScreen({journey}: Props) {
  const [index, setIndex] = useState(0);
  const activeFact = fieldNotes[index];
  const nearbyFacts = useMemo(
    () =>
      fieldNotes
        .map((fact, factIndex) => ({fact, factIndex}))
        .filter(item => item.factIndex !== index)
        .slice(0, 5),
    [index],
  );

  function previous() {
    setIndex(value => (value === 0 ? fieldNotes.length - 1 : value - 1));
  }

  function next() {
    setIndex(value => (value === fieldNotes.length - 1 ? 0 : value + 1));
  }

  return (
    <Screen
      title="Field Notes"
      actions={
        <IconButton
          icon="🔗"
          label="Share fact"
          onPress={() => Share.share({message: activeFact})}
        />
      }>
      <FadeInView>
        <View style={styles.hero}>
          <Text style={styles.kicker}>Fact {index + 1}</Text>
          <Text style={styles.fact}>{activeFact}</Text>
          <View style={styles.deckActions}>
            <Pressable
              onPress={previous}
              style={({pressed}) => [
                styles.deckButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.deckButtonText}>Prev</Text>
            </Pressable>
            <Pressable
              onPress={next}
              style={({pressed}) => [
                styles.deckButton,
                styles.deckButtonPrimary,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.deckButtonText}>Next</Text>
            </Pressable>
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={100}>
        <View style={styles.stats}>
          <StatTile label="Visited" value={journey.visitedLocations.length} />
          <StatTile
            label="Read"
            value={journey.readArticles.length}
            tone="success"
          />
          <StatTile
            label="Quiz Best"
            value={journey.quizBestScore}
            tone="warm"
          />
        </View>
      </FadeInView>

      <View style={styles.list}>
        {nearbyFacts.map((item, itemIndex) => (
          <FadeInView key={item.fact} delay={150 + itemIndex * 45}>
            <Pressable
              onPress={() => setIndex(item.factIndex)}
              style={({pressed}) => [styles.card, pressed && styles.pressed]}>
              <Text style={styles.cardNumber}>#{item.factIndex + 1}</Text>
              <Text style={styles.cardText}>{item.fact}</Text>
            </Pressable>
          </FadeInView>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 18,
    gap: 14,
    marginBottom: 12,
  },
  kicker: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  fact: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 29,
    fontWeight: '800',
  },
  deckActions: {
    flexDirection: 'row',
    gap: 10,
  },
  deckButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckButtonPrimary: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.16)',
  },
  deckButtonText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  list: {
    gap: 11,
  },
  card: {
    minHeight: 78,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    gap: 5,
    justifyContent: 'center',
  },
  cardNumber: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  cardText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.72,
  },
});
