import React, {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {EmptyState, LocationCard} from '../components/Cards';
import {
  FilterChips,
  ProgressBar,
  SearchField,
  StatTile,
} from '../components/Controls';
import {IconButton} from '../components/IconButton';
import {Screen} from '../components/Screen';
import {visualAssets} from '../data/visualRegistry';
import {atlasStops} from '../data/atlasStops';
import {hasFavorite, hasVisited} from '../storage/appStorage';
import {colors, radii} from '../theme';
import type {FavoriteState, JourneyState, AtlasStop} from '../types';

type Props = {
  favorites: FavoriteState;
  journey: JourneyState;
  onOpenLocation: (location: AtlasStop) => void;
  onOpenMap: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleVisited: (id: string) => void;
};

type FilterValue = 'All' | string;

export function LocationsScreen({
  favorites,
  journey,
  onOpenLocation,
  onOpenMap,
  onToggleFavorite,
  onToggleVisited,
}: Props) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<FilterValue>('All');

  const countries = useMemo(
    () => ['All', ...new Set(atlasStops.map(location => location.country))],
    [],
  );
  const filterOptions = countries.map(item => ({label: item, value: item}));
  const visitedCount = journey.visitedLocations.length;
  const progress = Math.round((visitedCount / atlasStops.length) * 100);

  const filteredLocations = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return atlasStops.filter(location => {
      const matchesCountry = country === 'All' || location.country === country;
      const haystack = [
        location.title,
        location.city,
        location.country,
        location.era,
        location.summary,
      ]
        .join(' ')
        .toLowerCase();

      return matchesCountry && (!normalized || haystack.includes(normalized));
    });
  }, [country, query]);

  return (
    <Screen
      title="Route Atlas"
      actions={
        <IconButton icon="◎" label="Open map" onPress={onOpenMap} />
      }>
      <FadeInView>
        <View style={styles.overview}>
          <View style={styles.overviewHeader}>
            <View style={styles.overviewText}>
              <Text style={styles.kicker}>Personal route</Text>
              <Text style={styles.overviewTitle}>{progress}% explored</Text>
            </View>
            <Text style={styles.overviewBadge}>
              {visitedCount}/{atlasStops.length}
            </Text>
          </View>
          <ProgressBar value={progress} />
          <View style={styles.stats}>
            <StatTile
              label="Saved"
              value={favorites.locations.length}
              tone="warm"
            />
            <StatTile label="Countries" value={countries.length - 1} />
            <StatTile
              label="Notes"
              value={Object.keys(journey.locationNotes).length}
              tone="success"
            />
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={80}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search city, country, era"
        />
        <FilterChips
          value={country}
          onChange={setCountry}
          options={filterOptions}
        />
      </FadeInView>

      {filteredLocations.length === 0 ? (
        <EmptyState
          image={visualAssets.emptyStops}
          title="No Routes Found"
          text="Try another country or search term."
          buttonTitle="Clear"
          onPress={() => {
            setQuery('');
            setCountry('All');
          }}
        />
      ) : (
        <View style={styles.list}>
          {filteredLocations.map((location, index) => (
            <FadeInView key={location.id} delay={120 + index * 45}>
              <LocationCard
                location={location}
                visited={hasVisited(journey, location.id)}
                note={journey.locationNotes[location.id]}
                onOpen={() => onOpenLocation(location)}
                onToggleVisited={() => onToggleVisited(location.id)}
                actions={{
                  favorite: hasFavorite(favorites, 'location', location.id),
                  onFavorite: () => onToggleFavorite(location.id),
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
