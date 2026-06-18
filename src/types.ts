import type {ImageSourcePropType} from 'react-native';

export type TabKey =
  | 'atlas'
  | 'library'
  | 'mapRoom'
  | 'quizLab'
  | 'briefing'
  | 'vault';

export type AtlasStop = {
  id: string;
  title: string;
  city: string;
  country: string;
  era: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  summary: string;
  description: string[];
  routeHint: string;
  visitDuration: string;
  relatedArticleIds: string[];
  image: ImageSourcePropType;
};

export type FieldEssay = {
  id: string;
  title: string;
  year: string;
  era: string;
  tags: string[];
  readMinutes: number;
  relatedLocationIds: string[];
  summary: string;
  body: string[];
  image: ImageSourcePropType;
};

export type KnowledgePrompt = {
  id: string;
  topic: string;
  question: string;
  answers: string[];
  correctAnswer: string;
  explanation: string;
};

export type FavoriteKind = 'article' | 'location';

export type FavoriteState = {
  articles: string[];
  locations: string[];
};

export type JourneyState = {
  visitedLocations: string[];
  readArticles: string[];
  locationNotes: Record<string, string>;
  quizAttempts: number;
  quizBestScore: number;
  quizLastScore: number;
};

export type DetailRoute =
  | {
      type: 'article';
      id: string;
    }
  | {
      type: 'location';
      id: string;
    };
