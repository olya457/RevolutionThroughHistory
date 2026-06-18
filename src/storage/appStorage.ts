import {NativeModules, TurboModuleRegistry} from 'react-native';
import type {FavoriteKind, FavoriteState, JourneyState} from '../types';

const ONBOARDING_KEY = 'civicAtlas:onboardingComplete';
const FAVORITES_KEY = 'civicAtlas:favorites';
const JOURNEY_KEY = 'civicAtlas:journey';
const nativeStorageNames = [
  'PlatformLocalStorage',
  'RNC_AsyncSQLiteDBStorage',
  'RNCAsyncStorage',
  'AsyncSQLiteDBStorage',
  'AsyncLocalStorage',
];

const emptyFavorites: FavoriteState = {
  articles: [],
  locations: [],
};

const emptyJourney: JourneyState = {
  visitedLocations: [],
  readArticles: [],
  locationNotes: {},
  quizAttempts: 0,
  quizBestScore: 0,
  quizLastScore: 0,
};

type StorageAdapter = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

const memoryStore: Record<string, string> = {};
let cachedStorage: StorageAdapter | undefined;

function hasNativeStorage() {
  return nativeStorageNames.some(name => {
    try {
      return (
        NativeModules[name] ||
        (TurboModuleRegistry ? TurboModuleRegistry.get(name) : null)
      );
    } catch {
      return false;
    }
  });
}

function getStorage() {
  if (cachedStorage) {
    return cachedStorage;
  }

  if (hasNativeStorage()) {
    try {
      const storageModule = require('@react-native-async-storage/async-storage');
      const nativeStorage = (storageModule.default ??
        storageModule) as Partial<StorageAdapter>;

      if (nativeStorage?.getItem && nativeStorage?.setItem) {
        cachedStorage = nativeStorage as StorageAdapter;
        return cachedStorage;
      }
    } catch {
      cachedStorage = undefined;
    }
  }

  cachedStorage = {
    async getItem(key) {
      return memoryStore[key] ?? null;
    },
    async setItem(key, value) {
      memoryStore[key] = value;
    },
  };

  return cachedStorage;
}

export async function getOnboardingComplete() {
  const value = await getStorage().getItem(ONBOARDING_KEY);
  return value === 'true';
}

export async function setOnboardingComplete() {
  await getStorage().setItem(ONBOARDING_KEY, 'true');
}

export async function getFavorites(): Promise<FavoriteState> {
  const value = await getStorage().getItem(FAVORITES_KEY);

  if (!value) {
    return {...emptyFavorites};
  }

  try {
    const parsed = JSON.parse(value) as FavoriteState;
    return {
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      locations: Array.isArray(parsed.locations) ? parsed.locations : [],
    };
  } catch {
    return {...emptyFavorites};
  }
}

export async function saveFavorites(favorites: FavoriteState) {
  await getStorage().setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function hasFavorite(
  favorites: FavoriteState,
  kind: FavoriteKind,
  id: string,
) {
  const collection =
    kind === 'article' ? favorites.articles : favorites.locations;
  return collection.includes(id);
}

export function toggleFavoriteState(
  favorites: FavoriteState,
  kind: FavoriteKind,
  id: string,
) {
  const key = kind === 'article' ? 'articles' : 'locations';
  const current = favorites[key];
  const next = current.includes(id)
    ? current.filter(item => item !== id)
    : [...current, id];

  return {
    ...favorites,
    [key]: next,
  };
}

export async function getJourney(): Promise<JourneyState> {
  const value = await getStorage().getItem(JOURNEY_KEY);

  if (!value) {
    return {...emptyJourney};
  }

  try {
    const parsed = JSON.parse(value) as Partial<JourneyState>;
    const locationNotes =
      parsed.locationNotes && typeof parsed.locationNotes === 'object'
        ? parsed.locationNotes
        : {};

    return {
      visitedLocations: Array.isArray(parsed.visitedLocations)
        ? parsed.visitedLocations
        : [],
      readArticles: Array.isArray(parsed.readArticles)
        ? parsed.readArticles
        : [],
      locationNotes,
      quizAttempts:
        typeof parsed.quizAttempts === 'number' ? parsed.quizAttempts : 0,
      quizBestScore:
        typeof parsed.quizBestScore === 'number' ? parsed.quizBestScore : 0,
      quizLastScore:
        typeof parsed.quizLastScore === 'number' ? parsed.quizLastScore : 0,
    };
  } catch {
    return {...emptyJourney};
  }
}

export async function saveJourney(journey: JourneyState) {
  await getStorage().setItem(JOURNEY_KEY, JSON.stringify(journey));
}

export function hasVisited(journey: JourneyState, id: string) {
  return journey.visitedLocations.includes(id);
}

export function hasReadArticle(journey: JourneyState, id: string) {
  return journey.readArticles.includes(id);
}

export function toggleVisitedState(journey: JourneyState, id: string) {
  const visitedLocations = journey.visitedLocations.includes(id)
    ? journey.visitedLocations.filter(item => item !== id)
    : [...journey.visitedLocations, id];

  return {
    ...journey,
    visitedLocations,
  };
}

export function toggleReadArticleState(journey: JourneyState, id: string) {
  const readArticles = journey.readArticles.includes(id)
    ? journey.readArticles.filter(item => item !== id)
    : [...journey.readArticles, id];

  return {
    ...journey,
    readArticles,
  };
}

export function updateLocationNoteState(
  journey: JourneyState,
  locationId: string,
  note: string,
) {
  const trimmed = note.trim();
  const locationNotes = {...journey.locationNotes};

  if (trimmed) {
    locationNotes[locationId] = note;
  } else {
    delete locationNotes[locationId];
  }

  return {
    ...journey,
    locationNotes,
  };
}

export function recordQuizScoreState(
  journey: JourneyState,
  score: number,
): JourneyState {
  return {
    ...journey,
    quizAttempts: journey.quizAttempts + 1,
    quizBestScore: Math.max(journey.quizBestScore, score),
    quizLastScore: score,
  };
}
