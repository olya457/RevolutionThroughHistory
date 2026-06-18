import type {KnowledgePrompt} from '../types';

export const knowledgePrompts: KnowledgePrompt[] = [
  {
    id: 'french-revolution-year',
    topic: 'French Revolution',
    question: 'In which year did the French Revolution begin?',
    answers: ['1789', '1812', '1848', '1917'],
    correctAnswer: '1789',
    explanation:
      '1789 marks the opening phase of the French Revolution, including the storming of the Bastille.',
  },
  {
    id: 'french-revolution-fortress',
    topic: 'French Revolution',
    question: 'Which fortress became a symbol of the revolution?',
    answers: ['Bastille', 'Versailles', 'Louvre', 'Pantheon'],
    correctAnswer: 'Bastille',
    explanation:
      'The Bastille was a royal fortress-prison, and its storming became a symbol of popular resistance.',
  },
  {
    id: 'reign-country',
    topic: 'Reign Of Terror',
    question: 'In which country did the Reign of Terror occur?',
    answers: ['France', 'Germany', 'Poland', 'Italy'],
    correctAnswer: 'France',
    explanation:
      'The Reign of Terror was the radical and violent phase of the French Revolution.',
  },
  {
    id: 'reign-known',
    topic: 'Reign Of Terror',
    question: 'What was the Reign of Terror known for?',
    answers: [
      'Mass executions',
      'Economic reforms',
      'Foreign wars',
      'Industrial growth',
    ],
    correctAnswer: 'Mass executions',
    explanation:
      "Revolutionary tribunals and executions defined the period and made it one of the revolution's most debated chapters.",
  },
  {
    id: 'hungarian-year',
    topic: 'Hungarian Revolution',
    question: 'In what year did the Hungarian Revolution take place?',
    answers: ['1956', '1945', '1968', '1989'],
    correctAnswer: '1956',
    explanation:
      'The 1956 uprising challenged Soviet influence and remains central to modern Hungarian memory.',
  },
  {
    id: 'hungarian-resisting',
    topic: 'Hungarian Revolution',
    question: 'Who was Hungary resisting?',
    answers: ['Soviet Union', 'France', 'United Kingdom', 'Italy'],
    correctAnswer: 'Soviet Union',
    explanation:
      'Protesters demanded independence from Soviet control and broader political reform.',
  },
  {
    id: 'velvet-country',
    topic: 'Velvet Revolution',
    question: 'In which country did the Velvet Revolution occur?',
    answers: ['Czechoslovakia', 'Hungary', 'Romania', 'Poland'],
    correctAnswer: 'Czechoslovakia',
    explanation:
      'The movement ended communist rule in Czechoslovakia and led to a peaceful transition.',
  },
  {
    id: 'velvet-description',
    topic: 'Velvet Revolution',
    question: 'How is the Velvet Revolution best described?',
    answers: [
      'Peaceful transition',
      'Military coup',
      'Civil war',
      'Foreign invasion',
    ],
    correctAnswer: 'Peaceful transition',
    explanation:
      'The name Velvet Revolution reflects the largely nonviolent character of the political change.',
  },
  {
    id: 'berlin-wall-year',
    topic: 'Fall Of Berlin Wall',
    question: 'In which year did the Berlin Wall fall?',
    answers: ['1989', '1975', '1995', '1961'],
    correctAnswer: '1989',
    explanation:
      'The wall opened in November 1989, becoming a defining moment in the end of Cold War division.',
  },
  {
    id: 'berlin-wall-symbol',
    topic: 'Fall Of Berlin Wall',
    question: 'What did the fall symbolize?',
    answers: [
      'End of division',
      'Beginning of monarchy',
      'Industrial growth',
      'Colonization',
    ],
    correctAnswer: 'End of division',
    explanation:
      'The fall became a symbol of reunification and the collapse of the Cold War order in Europe.',
  },
  {
    id: 'solidarity-began',
    topic: 'Solidarity Movement',
    question: 'Where did the Solidarity Movement begin?',
    answers: [
      'Gdansk Shipyard',
      'Prague Castle',
      'Berlin Wall',
      'Budapest Parliament',
    ],
    correctAnswer: 'Gdansk Shipyard',
    explanation:
      'Solidarity began among shipyard workers in Gdansk before becoming a nationwide civic movement.',
  },
  {
    id: 'solidarity-type',
    topic: 'Solidarity Movement',
    question: 'What type of movement was Solidarity?',
    answers: [
      'Labor movement',
      'Military alliance',
      'Religious order',
      'Political party',
    ],
    correctAnswer: 'Labor movement',
    explanation:
      'Solidarity started with labor demands and grew into a major opposition movement.',
  },
  {
    id: 'romanian-year',
    topic: 'Romanian Revolution',
    question: 'In which year did the Romanian Revolution occur?',
    answers: ['1989', '1956', '1968', '1991'],
    correctAnswer: '1989',
    explanation:
      'Romania’s 1989 revolution was part of the wider wave of communist collapse in Eastern Europe.',
  },
  {
    id: 'romanian-goal',
    topic: 'Romanian Revolution',
    question: 'What was the main goal of the revolution?',
    answers: [
      'Political change',
      'Territorial expansion',
      'Religious reform',
      'Trade growth',
    ],
    correctAnswer: 'Political change',
    explanation:
      'Protesters demanded an end to authoritarian rule and a transition toward democratic politics.',
  },
  {
    id: 'timisoara-city',
    topic: 'Timisoara Uprising',
    question: "Which city became the starting point of Romania's revolution?",
    answers: ['Timisoara', 'Bucharest', 'Cluj', 'Brasov'],
    correctAnswer: 'Timisoara',
    explanation:
      'Timisoara’s protests spread nationally and helped trigger the collapse of the regime.',
  },
  {
    id: 'timisoara-demand',
    topic: 'Timisoara Uprising',
    question: 'What did protesters demand?',
    answers: [
      'Political freedom',
      'Higher taxes',
      'Military expansion',
      'Trade restrictions',
    ],
    correctAnswer: 'Political freedom',
    explanation:
      'The uprising was driven by opposition to repression and demands for civic and political rights.',
  },
  {
    id: 'orange-country',
    topic: 'Orange Revolution',
    question: 'In which country did the Orange Revolution occur?',
    answers: ['Ukraine', 'Poland', 'Lithuania', 'Latvia'],
    correctAnswer: 'Ukraine',
    explanation:
      'The Orange Revolution unfolded in Ukraine after contested presidential election results.',
  },
  {
    id: 'orange-trigger',
    topic: 'Orange Revolution',
    question: 'What triggered the movement?',
    answers: [
      'Disputed election',
      'Foreign invasion',
      'Economic crisis',
      'Natural disaster',
    ],
    correctAnswer: 'Disputed election',
    explanation:
      'Large demonstrations formed after allegations of election fraud and demands for a fair vote.',
  },
];
