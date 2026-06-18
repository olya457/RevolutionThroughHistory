import React, {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {ArticleCard, EmptyState} from '../components/Cards';
import {
  FilterChips,
  ProgressBar,
  SearchField,
  StatTile,
} from '../components/Controls';
import {Screen} from '../components/Screen';
import {fieldEssays} from '../data/fieldEssays';
import {visualAssets} from '../data/visualRegistry';
import {hasFavorite, hasReadArticle} from '../storage/appStorage';
import {colors, radii} from '../theme';
import type {FieldEssay, FavoriteState, JourneyState} from '../types';

type Props = {
  favorites: FavoriteState;
  journey: JourneyState;
  onOpenArticle: (article: FieldEssay) => void;
  onToggleFavorite: (id: string) => void;
  onToggleRead: (id: string) => void;
};

type FilterValue = 'All' | string;

export function ArticlesScreen({
  favorites,
  journey,
  onOpenArticle,
  onToggleFavorite,
  onToggleRead,
}: Props) {
  const [query, setQuery] = useState('');
  const [era, setEra] = useState<FilterValue>('All');
  const eras = useMemo(
    () => ['All', ...new Set(fieldEssays.map(article => article.era))],
    [],
  );
  const filterOptions = eras.map(item => ({label: item, value: item}));
  const readCount = journey.readArticles.length;
  const progress = Math.round((readCount / fieldEssays.length) * 100);

  const filteredArticles = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return fieldEssays.filter(article => {
      const matchesEra = era === 'All' || article.era === era;
      const haystack = [
        article.title,
        article.year,
        article.era,
        article.summary,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();

      return matchesEra && (!normalized || haystack.includes(normalized));
    });
  }, [era, query]);

  return (
    <Screen title="Reading Desk">
      <FadeInView>
        <View style={styles.overview}>
          <View style={styles.overviewHeader}>
            <View style={styles.overviewText}>
              <Text style={styles.kicker}>Study progress</Text>
              <Text style={styles.overviewTitle}>{progress}% read</Text>
            </View>
            <Text style={styles.overviewBadge}>
              {readCount}/{fieldEssays.length}
            </Text>
          </View>
          <ProgressBar value={progress} />
          <View style={styles.stats}>
            <StatTile
              label="Saved"
              value={favorites.articles.length}
              tone="warm"
            />
            <StatTile label="Eras" value={eras.length - 1} />
            <StatTile
              label="Minutes"
              value={fieldEssays.reduce((total, item) => total + item.readMinutes, 0)}
              tone="success"
            />
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={80}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search movement, year, tag"
        />
        <FilterChips value={era} onChange={setEra} options={filterOptions} />
      </FadeInView>

      {filteredArticles.length === 0 ? (
        <EmptyState
          image={visualAssets.emptyReading}
          title="No Articles Found"
          text="Try another era or search term."
          buttonTitle="Clear"
          onPress={() => {
            setQuery('');
            setEra('All');
          }}
        />
      ) : (
        <View style={styles.list}>
          {filteredArticles.map((article, index) => (
            <FadeInView key={article.id} delay={120 + index * 45}>
              <ArticleCard
                article={article}
                read={hasReadArticle(journey, article.id)}
                onOpen={() => onOpenArticle(article)}
                onToggleRead={() => onToggleRead(article.id)}
                actions={{
                  favorite: hasFavorite(favorites, 'article', article.id),
                  onFavorite: () => onToggleFavorite(article.id),
                }}
              />
            </FadeInView>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  overview: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 14,
    gap: 13,
    marginBottom: 14,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  overviewText: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  overviewTitle: {
    color: colors.text,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '800',
  },
  overviewBadge: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.panelStrong,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  list: {
    paddingTop: 4,
  },
});
