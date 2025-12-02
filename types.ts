
export enum AppView {
  LOGIN = 'LOGIN',
  ONBOARDING = 'ONBOARDING',
  FEED = 'FEED',
  QUIZ = 'QUIZ',
  DASHBOARD = 'DASHBOARD',
}

export enum Topic {
  ANCIENT_HISTORY = 'Ancient History',
  ART_HISTORY = 'Art History',
  LITERATURE = 'Literature',
  THEATRE = 'Theatre',
  LINGUISTICS = 'Linguistics',
  FOREIGN_FILMS = 'Foreign Films',
  ANTHROPOLOGY = 'Anthropology',
  CLASSICAL_MUSIC = 'Classical Music',
  GASTRONOMY = 'Gastronomy',
  INTERNATIONAL_RELATIONS = 'International Relations',
  PHILOSOPHY = 'Philosophy',
  ETIQUETTE = 'Etiquette',
  WINE = 'Wine',
  MONARCHIES = 'Monarchies',
  BALLET = 'Ballet',
  OPERA = 'Opera',
}

export enum TeacherPersona {
  STANDARD = 'Standard',
  DRILL_SERGEANT = 'Drill Sergeant',
  GOSSIP = 'The Gossip',
  FIVE_YEAR_OLD = 'The 5-Year-Old',
}

export interface Bite {
  id: string;
  topic: string;
  title: string;
  hook: string; // Short catchy phrase
  content: string; // Main micro-lesson (approx 50 words)
  funFact: string; // "Did you know?"
  visualDescription: string; // For context, even if we use placeholders
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number; // 0-3
  explanation: string;
}

export interface QuizData {
  questions: QuizQuestion[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirementText: string;
}

export const BADGE_LIST: BadgeDef[] = [
  { id: 'week_warrior', name: '7-Day Sage', description: 'Maintained a 7-day learning streak.', icon: '🔥', requirementText: '7-day Streak' },
  { id: 'curator', name: 'The Curator', description: 'Saved 5 interesting flashcards.', icon: '🔖', requirementText: 'Save 5 Cards' },
  { id: 'polymath', name: 'Polymath', description: 'Explored every cultural topic.', icon: '🧠', requirementText: 'Visit all Topics' },
  { id: 'culture_lover', name: 'Culture Lover', description: 'Found 10 bites insightful.', icon: '❤️', requirementText: 'Like 10 Bites' },
  { id: 'century', name: 'Century Club', description: 'Achieved a perfect 100% score on a quiz.', icon: '💯', requirementText: '1 Perfect Quiz' },
  { id: 'cosmopolitan', name: 'Cosmopolitan', description: 'Earned 100 Knowledge Points.', icon: '🍸', requirementText: '100 Points' },
];

export interface UserState {
  selectedTopics: Topic[];
  completedBites: number; // Count of cards viewed
  quizScore: number;
  streak: number; // Days in a row (simulated)
  view: AppView;
  badges: string[]; // IDs of unlocked badges
  savedBiteIds: string[]; // IDs of saved bites
  likedBiteIds: string[]; // IDs of liked bites
  topicCounts: Record<string, number>; // Tracking for Polymath
  perfectQuizStreak: number; // Tracking for Quiz Whiz
  hasPerfectQuiz: boolean; // Tracking for Century Club
  pendingQuizBiteIds: string[]; // IDs of bites read (expanded) but not yet quizzed
  isPremium: boolean;
  teacherPersona: TeacherPersona;
  isGuest: boolean;
  username?: string;
}
