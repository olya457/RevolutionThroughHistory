import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {BottomNav} from '../components/BottomNav';
import {fieldEssaysById} from '../data/fieldEssays';
import {atlasStopsById} from '../data/atlasStops';
import {
  getFavorites,
  getJourney,
  getOnboardingComplete,
  hasReadArticle,
  hasFavorite,
  hasVisited,
  recordQuizScoreState,
  saveFavorites,
  saveJourney,
  setOnboardingComplete,
  toggleReadArticleState,
  toggleFavoriteState,
  toggleVisitedState,
  updateLocationNoteState,
} from '../storage/appStorage';
import {colors} from '../theme';
import type {
  FieldEssay,
  DetailRoute,
  FavoriteKind,
  FavoriteState,
  JourneyState,
  AtlasStop,
  TabKey,
} from '../types';
import {ArticleDetailScreen} from '../screens/ArticleDetailScreen';
import {ArticlesScreen} from '../screens/ArticlesScreen';
import {FactsScreen} from '../screens/FactsScreen';
import {FavoritesScreen} from '../screens/FavoritesScreen';
import {LocationDetailScreen} from '../screens/LocationDetailScreen';
import {LocationsScreen} from '../screens/LocationsScreen';
import {MapScreen} from '../screens/MapScreen';
import {OnboardingScreen} from '../screens/OnboardingScreen';
import {QuizScreen} from '../screens/QuizScreen';
import {SplashScreen} from '../screens/SplashScreen';

type Phase = 'splash' | 'onboarding' | 'main';

const defaultFavorites: FavoriteState = {
  articles: [],
  locations: [],
};

const defaultJourney: JourneyState = {
  visitedLocations: [],
  readArticles: [],
  locationNotes: {},
  quizAttempts: 0,
  quizBestScore: 0,
  quizLastScore: 0,
};

export function AppNavigator() {
  const [phase, setPhase] = useState<Phase>('splash');
  const [bootReady, setBootReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteState>(defaultFavorites);
  const [journey, setJourney] = useState<JourneyState>(defaultJourney);
  const [activeTab, setActiveTab] = useState<TabKey>('atlas');
  const [detail, setDetail] = useState<DetailRoute | null>(null);
  const [mapFocusId, setMapFocusId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      const [storedOnboarding, storedFavorites, storedJourney] =
        await Promise.all([
          getOnboardingComplete(),
          getFavorites(),
          getJourney(),
        ]);

      if (!mounted) {
        return;
      }

      setOnboardingDone(storedOnboarding);
      setFavorites(storedFavorites);
      setJourney(storedJourney);
      setBootReady(true);
    }

    boot();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!splashDone || !bootReady) {
      return;
    }

    setPhase(onboardingDone ? 'main' : 'onboarding');
  }, [bootReady, onboardingDone, splashDone]);

  const toggleFavorite = useCallback((kind: FavoriteKind, id: string) => {
    setFavorites(current => {
      const next = toggleFavoriteState(current, kind, id);
      saveFavorites(next);
      return next;
    });
  }, []);

  const updateJourney = useCallback(
    (producer: (current: JourneyState) => JourneyState) => {
      setJourney(current => {
        const next = producer(current);
        saveJourney(next);
        return next;
      });
    },
    [],
  );

  const toggleVisited = useCallback(
    (id: string) => {
      updateJourney(current => toggleVisitedState(current, id));
    },
    [updateJourney],
  );

  const toggleReadArticle = useCallback(
    (id: string) => {
      updateJourney(current => toggleReadArticleState(current, id));
    },
    [updateJourney],
  );

  const saveLocationNote = useCallback(
    (locationId: string, note: string) => {
      updateJourney(current =>
        updateLocationNoteState(current, locationId, note),
      );
    },
    [updateJourney],
  );

  const recordQuizScore = useCallback(
    (score: number) => {
      updateJourney(current => recordQuizScoreState(current, score));
    },
    [updateJourney],
  );

  const finishOnboarding = useCallback(async () => {
    await setOnboardingComplete();
    setOnboardingDone(true);
    setPhase('main');
  }, []);

  const openTab = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    setDetail(null);
    setMapFocusId(null);
  }, []);

  const openArticle = useCallback((article: FieldEssay) => {
    setActiveTab('library');
    setDetail({type: 'article', id: article.id});
  }, []);

  const openLocation = useCallback((location: AtlasStop) => {
    setActiveTab('atlas');
    setDetail({type: 'location', id: location.id});
  }, []);

  const openLocationOnMap = useCallback((location: AtlasStop) => {
    setMapFocusId(location.id);
    setActiveTab('mapRoom');
    setDetail(null);
  }, []);

  const detailScreen = useMemo(() => {
    if (!detail) {
      return null;
    }

    if (detail.type === 'article') {
      const article = fieldEssaysById[detail.id];

      if (!article) {
        return null;
      }

      return (
        <ArticleDetailScreen
          article={article}
          favorite={hasFavorite(favorites, 'article', article.id)}
          read={hasReadArticle(journey, article.id)}
          onBack={() => setDetail(null)}
          onOpenLocation={openLocation}
          onToggleRead={() => toggleReadArticle(article.id)}
          onToggleFavorite={() => toggleFavorite('article', article.id)}
        />
      );
    }

    const location = atlasStopsById[detail.id];

    if (!location) {
      return null;
    }

    return (
      <LocationDetailScreen
        location={location}
        favorite={hasFavorite(favorites, 'location', location.id)}
        note={journey.locationNotes[location.id] ?? ''}
        visited={hasVisited(journey, location.id)}
        onBack={() => setDetail(null)}
        onOpenArticle={openArticle}
        onOpenMap={() => openLocationOnMap(location)}
        onSaveNote={note => saveLocationNote(location.id, note)}
        onToggleFavorite={() => toggleFavorite('location', location.id)}
        onToggleVisited={() => toggleVisited(location.id)}
      />
    );
  }, [
    detail,
    favorites,
    journey,
    openArticle,
    openLocation,
    openLocationOnMap,
    saveLocationNote,
    toggleFavorite,
    toggleReadArticle,
    toggleVisited,
  ]);

  if (phase === 'splash') {
    return <SplashScreen onDone={() => setSplashDone(true)} />;
  }

  if (phase === 'onboarding') {
    return <OnboardingScreen onComplete={finishOnboarding} />;
  }

  return (
    <View style={styles.root}>
      {detailScreen || (
        <>
          {activeTab === 'atlas' ? (
            <LocationsScreen
              favorites={favorites}
              journey={journey}
              onOpenLocation={openLocation}
              onOpenMap={() => openTab('mapRoom')}
              onToggleFavorite={id => toggleFavorite('location', id)}
              onToggleVisited={toggleVisited}
            />
          ) : null}
          {activeTab === 'library' ? (
            <ArticlesScreen
              favorites={favorites}
              journey={journey}
              onOpenArticle={openArticle}
              onToggleFavorite={id => toggleFavorite('article', id)}
              onToggleRead={toggleReadArticle}
            />
          ) : null}
          {activeTab === 'mapRoom' ? (
            <MapScreen
              favorites={favorites}
              focusedLocationId={mapFocusId}
              journey={journey}
              onOpenLocation={openLocation}
              onToggleFavorite={id => toggleFavorite('location', id)}
              onToggleVisited={toggleVisited}
            />
          ) : null}
          {activeTab === 'quizLab' ? (
            <QuizScreen journey={journey} onComplete={recordQuizScore} />
          ) : null}
          {activeTab === 'briefing' ? <FactsScreen journey={journey} /> : null}
          {activeTab === 'vault' ? (
            <FavoritesScreen
              favorites={favorites}
              journey={journey}
              onOpenArticle={openArticle}
              onOpenLocation={openLocation}
              onToggleArticle={id => toggleFavorite('article', id)}
              onToggleLocation={id => toggleFavorite('location', id)}
              onToggleRead={toggleReadArticle}
              onToggleVisited={toggleVisited}
              onTabPress={openTab}
            />
          ) : null}
        </>
      )}
      <BottomNav activeTab={activeTab} onTabPress={openTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
