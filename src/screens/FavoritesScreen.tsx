import React, {useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {
  ArticleCard,
  EmptyState,
  LocationCard,
  SegmentedControl,
} from '../components/Cards';
import {Screen} from '../components/Screen';
import {fieldEssaysById} from '../data/fieldEssays';
import {visualAssets} from '../data/visualRegistry';
import {atlasStopsById} from '../data/atlasStops';
import {
  hasFavorite,
  hasReadArticle,
  hasVisited,
} from '../storage/appStorage';
import type {
  FieldEssay,
  FavoriteState,
  JourneyState,
  AtlasStop,
  TabKey,
} from '../types';

type VaultTab = 'readings' | 'stops' | 'journey';

type Props = {
  favorites: FavoriteState;
  journey: JourneyState;
  onOpenArticle: (article: FieldEssay) => void;
  onOpenLocation: (location: AtlasStop) => void;
  onToggleArticle: (id: string) => void;
  onToggleLocation: (id: string) => void;
  onToggleRead: (id: string) => void;
  onToggleVisited: (id: string) => void;
  onTabPress: (tab: TabKey) => void;
};

export function FavoritesScreen({
  favorites,
  journey,
  onOpenArticle,
  onOpenLocation,
  onToggleArticle,
  onToggleLocation,
  onToggleRead,
  onToggleVisited,
  onTabPress,
}: Props) {
  const [tab, setTab] = useState<VaultTab>('readings');

  const favoriteArticles = useMemo(
    () =>
      favorites.articles
        .map(id => fieldEssaysById[id])
        .filter((item): item is FieldEssay => Boolean(item)),
    [favorites.articles],
  );

  const favoriteLocations = useMemo(
    () =>
      favorites.locations
        .map(id => atlasStopsById[id])
        .filter((item): item is AtlasStop => Boolean(item)),
    [favorites.locations],
  );

  const journeyLocations = useMemo(() => {
    const noteIds = Object.keys(journey.locationNotes);
    const ids = [...new Set([...journey.visitedLocations, ...noteIds])];

    return ids
      .map(id => atlasStopsById[id])
      .filter((item): item is AtlasStop => Boolean(item));
  }, [journey.locationNotes, journey.visitedLocations]);

  return (
    <Screen title="Vault">
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          {label: 'Articles', value: 'readings'},
          {label: 'Routes', value: 'stops'},
          {label: 'Journey', value: 'journey'},
        ]}
      />

      {tab === 'readings' ? (
        favoriteArticles.length === 0 ? (
          <EmptyState
            image={visualAssets.emptyReading}
            title="No Saved Articles"
            text="Save articles from the reading desk."
            buttonTitle="Explore"
            onPress={() => onTabPress('library')}
          />
        ) : (
          <View style={styles.list}>
            {favoriteArticles.map((article, index) => (
              <FadeInView key={article.id} delay={index * 45}>
                <ArticleCard
                  article={article}
                  read={hasReadArticle(journey, article.id)}
                  onOpen={() => onOpenArticle(article)}
                  onRemove={() => onToggleArticle(article.id)}
                  onToggleRead={() => onToggleRead(article.id)}
                  actions={{
                    favorite: hasFavorite(favorites, 'article', article.id),
                    onFavorite: () => onToggleArticle(article.id),
                  }}
                />
              </FadeInView>
            ))}
          </View>
        )
      ) : null}

      {tab === 'stops' ? (
        favoriteLocations.length === 0 ? (
          <EmptyState
            image={visualAssets.emptyStops}
            title="No Saved Routes"
            text="Save locations from the route atlas."
            buttonTitle="Explore"
            onPress={() => onTabPress('atlas')}
          />
        ) : (
          <View style={styles.list}>
            {favoriteLocations.map((location, index) => (
              <FadeInView key={location.id} delay={index * 45}>
                <LocationCard
                  location={location}
                  visited={hasVisited(journey, location.id)}
                  note={journey.locationNotes[location.id]}
                  onOpen={() => onOpenLocation(location)}
                  onRemove={() => onToggleLocation(location.id)}
                  onToggleVisited={() => onToggleVisited(location.id)}
                  actions={{
                    favorite: hasFavorite(favorites, 'location', location.id),
                    onFavorite: () => onToggleLocation(location.id),
                  }}
                />
              </FadeInView>
            ))}
          </View>
        )
      ) : null}

      {tab === 'journey' ? (
        journeyLocations.length === 0 ? (
          <EmptyState
            image={visualAssets.emptyVault}
            title="Journey Is Empty"
            text="Mark locations visited or add notes."
            buttonTitle="Open Atlas"
            onPress={() => onTabPress('atlas')}
          />
        ) : (
          <View style={styles.list}>
            {journeyLocations.map((location, index) => (
              <FadeInView key={location.id} delay={index * 45}>
                <LocationCard
                  location={location}
                  visited={hasVisited(journey, location.id)}
                  note={journey.locationNotes[location.id]}
                  onOpen={() => onOpenLocation(location)}
                  onToggleVisited={() => onToggleVisited(location.id)}
                  actions={{
                    favorite: hasFavorite(favorites, 'location', location.id),
                    onFavorite: () => onToggleLocation(location.id),
                  }}
                />
              </FadeInView>
            ))}
          </View>
        )
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 0,
  },
});
