
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppView, Bite, Topic, UserState, QuizData, BADGE_LIST, BadgeDef, TeacherPersona } from './types';
import { generateBites, generateQuiz, generateWelcomeBite } from './services/gemini';
import { Onboarding } from './components/Onboarding';
import { Card } from './components/Card';
import { Quiz } from './components/Quiz';
import { Dashboard } from './components/Dashboard';
import { LoginScreen } from './components/LoginScreen';

// Storage Keys
const STORAGE_KEY_USER = 'culturebite_user_v1';
const STORAGE_KEY_BITES = 'culturebite_bites_v1';

// Mock Initial State
const INITIAL_USER_STATE: UserState = {
  selectedTopics: [],
  completedBites: 0,
  quizScore: 0,
  streak: 1,
  view: AppView.LOGIN, // Default to Login for new users
  badges: [],
  savedBiteIds: [],
  likedBiteIds: [],
  topicCounts: {},
  perfectQuizStreak: 0,
  hasPerfectQuiz: false,
  pendingQuizBiteIds: [],
  isPremium: false,
  teacherPersona: TeacherPersona.STANDARD,
  isGuest: false,
};

const App: React.FC = () => {
  // Initialize State from LocalStorage
  const [userState, setUserState] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Safety checks for view state
        if (parsed.view === AppView.QUIZ) {
          parsed.view = AppView.FEED;
        }
        // If user was previously logged in (even as guest), go to feed
        // If it's a legacy user (no isGuest flag) but has topics, assume feed
        // Otherwise if new user, stay on LOGIN (which is set in parsed.view if not saved, but here we override if data exists)
        
        if (parsed.selectedTopics && parsed.selectedTopics.length > 0) {
            parsed.view = AppView.FEED;
        } else if (parsed.view !== AppView.LOGIN) {
            // If they were onboarding, let them continue
        } else {
             // If local storage exists but effectively empty/reset
             parsed.view = AppView.LOGIN;
        }

        // Ensure default persona exists if loading from old state
        if (!parsed.teacherPersona) {
            parsed.teacherPersona = TeacherPersona.STANDARD;
        }
        
        // Ensure hasPerfectQuiz exists
        if (typeof parsed.hasPerfectQuiz === 'undefined') {
            parsed.hasPerfectQuiz = false;
        }

        return { ...INITIAL_USER_STATE, ...parsed };
      }
    } catch (error) {
      console.error("Failed to load user state:", error);
    }
    return INITIAL_USER_STATE;
  });

  const [bites, setBites] = useState<Bite[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BITES);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load bites:", error);
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeBiteIndex, setActiveBiteIndex] = useState(0);
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [lastUnlockedBadge, setLastUnlockedBadge] = useState<BadgeDef | null>(null);
  const [praiseMessage, setPraiseMessage] = useState<string | null>(null);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userState));
  }, [userState]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BITES, JSON.stringify(bites));
  }, [bites]);

  // Check for Badges
  const checkForBadges = useCallback(() => {
    setUserState(current => {
      const newBadges: string[] = [];
      const { streak, savedBiteIds, likedBiteIds, topicCounts, completedBites, badges, quizScore, perfectQuizStreak, hasPerfectQuiz } = current;

      const unlock = (id: string) => {
        if (!badges.includes(id)) {
          newBadges.push(id);
        }
      };

      if (streak >= 7) unlock('week_warrior');
      if (savedBiteIds.length >= 5) unlock('curator');
      if (Object.values(Topic).every(t => (topicCounts[t] || 0) > 0)) unlock('polymath');
      if (likedBiteIds.length >= 10) unlock('culture_lover');
      if (hasPerfectQuiz) unlock('century');
      if (quizScore >= 100) unlock('cosmopolitan');

      if (newBadges.length > 0) {
        const badgeDef = BADGE_LIST.find(b => b.id === newBadges[0]);
        if (badgeDef) {
           // Use timeout to defer state update for notification to avoid conflicts
           setTimeout(() => {
             setLastUnlockedBadge(badgeDef);
             setTimeout(() => setLastUnlockedBadge(null), 4000);
           }, 100);
        }
        return { ...current, badges: [...current.badges, ...newBadges] };
      }
      return current;
    });
  }, []);

  // Initialize scrolling listener
  useEffect(() => {
    const container = document.getElementById('feed-container');
    if (!container) return;

    const handleScroll = () => {
      const index = Math.round(container.scrollTop / container.clientHeight);
      // Ensure index is within bounds
      if (index !== activeBiteIndex && bites[index]) {
        setActiveBiteIndex(index);
        
        // Only track progress for real bites, not the onboarding trigger
        if (bites[index].id !== 'onboarding-trigger') {
            setUserState(prev => {
                const currentTopic = bites[index].topic;
                const newTopicCounts = { ...prev.topicCounts, [currentTopic]: (prev.topicCounts[currentTopic] || 0) + 1 };
                return {
                    ...prev,
                    completedBites: prev.completedBites + 1,
                    topicCounts: newTopicCounts
                };
            });
        }
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [activeBiteIndex, bites]);

  // Monitor state changes for badges
  useEffect(() => {
    if (userState.view === AppView.FEED) {
        checkForBadges();
    }
  }, [userState.streak, userState.savedBiteIds.length, userState.topicCounts, userState.likedBiteIds.length, userState.completedBites, userState.quizScore, userState.hasPerfectQuiz, checkForBadges, userState.view]);

  const fetchBites = async () => {
    setLoading(true);
    
    // Cold Start Logic: If no topics selected, generate a "Welcome Bite"
    if (userState.selectedTopics.length === 0) {
        // Use default standard persona for welcome to avoid confusion initially, or use user selected if available
        const welcomeBites = await generateWelcomeBite(userState.teacherPersona || TeacherPersona.STANDARD);
        
        // Add a "dummy" bite that triggers the onboarding flow when swiped to
        const onboardingTrigger: Bite = {
            id: 'onboarding-trigger',
            topic: 'CultureBite',
            title: 'Customize Your Feed',
            hook: 'Hungry for more?',
            content: 'Select your favorite topics to unlock endless cultural discoveries tailored just for you.',
            funFact: 'You can change your interests at any time in the dashboard.',
            visualDescription: 'Abstract library of infinite knowledge'
        };
        
        setBites([...welcomeBites, onboardingTrigger]);
    } else {
        // Normal Flow with User Persona
        const newBites = await generateBites(userState.selectedTopics, userState.teacherPersona);
        setBites(prev => [...prev, ...newBites]);
    }
    
    setLoading(false);
    setLoadingMore(false);
  };

  // Effect: Load initial bites when Feed view is activated or bites run out
  useEffect(() => {
    if (userState.view === AppView.FEED && bites.length === 0 && !loading) {
      fetchBites();
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userState.view, bites.length]);

  const loadMore = useCallback(async () => {
    if (loadingMore) return;
    
    // Do not load more if topics haven't been selected yet (user is in cold start)
    if (userState.selectedTopics.length === 0) return;

    setLoadingMore(true);
    const newBites = await generateBites(userState.selectedTopics, userState.teacherPersona);
    setBites(prev => [...prev, ...newBites]);
    setLoadingMore(false);
  }, [userState.selectedTopics, userState.teacherPersona, loadingMore]);

  // Infinite Scroll Effect
  useEffect(() => {
    // Trigger load more when we are within 2 cards of the end
    const remaining = bites.length - 1 - activeBiteIndex;
    if (remaining <= 2 && bites.length > 0 && !loadingMore && !loading) {
      loadMore();
    }
  }, [activeBiteIndex, bites.length, loadingMore, loading, loadMore]);


  const handleToggleTopic = (topic: Topic) => {
    setUserState(prev => {
      const exists = prev.selectedTopics.includes(topic);
      if (exists) {
        return { ...prev, selectedTopics: prev.selectedTopics.filter(t => t !== topic) };
      }
      if (prev.selectedTopics.length >= 5) return prev; // Max 5 topics
      return { ...prev, selectedTopics: [...prev.selectedTopics, topic] };
    });
  };

  const handleSetPersona = (persona: TeacherPersona) => {
      setUserState(prev => ({ ...prev, teacherPersona: persona }));
  };

  const handleOnboardingComplete = () => {
    setUserState(prev => ({ ...prev, view: AppView.FEED }));
    // Clear the cold start bites and fetch real ones
    setBites([]); 
  };

  const handleToggleSave = (biteId: string) => {
    setUserState(prev => {
        const isSaved = prev.savedBiteIds.includes(biteId);
        return {
            ...prev,
            savedBiteIds: isSaved 
                ? prev.savedBiteIds.filter(id => id !== biteId)
                : [...prev.savedBiteIds, biteId]
        };
    });
  };

  const handleToggleLike = (biteId: string) => {
    setUserState(prev => {
        const isLiked = prev.likedBiteIds.includes(biteId);
        return {
            ...prev,
            likedBiteIds: isLiked 
                ? prev.likedBiteIds.filter(id => id !== biteId)
                : [...prev.likedBiteIds, biteId]
        };
    });
  };
  
  const handleCardExpand = (biteId: string) => {
    setUserState(prev => {
      if (prev.pendingQuizBiteIds.includes(biteId)) return prev;
      return { ...prev, pendingQuizBiteIds: [...prev.pendingQuizBiteIds, biteId] };
    });
  };

  const handleReportBite = (biteId: string) => {
      alert("Thank you for your report. We will review this content.");
      console.log(`Reported bite: ${biteId}`);
  };

  const handleTakeQuiz = async () => {
    setLoading(true);
    // Only use bites that the user has actually expanded/read
    const quizBites = bites.filter(b => userState.pendingQuizBiteIds.includes(b.id));
    // Take up to 5 of the pending bites for the context
    const contextBites = quizBites.slice(0, 5);
    
    const quizData = await generateQuiz(contextBites, userState.teacherPersona);
    
    if (quizData) {
        setActiveQuiz(quizData);
        setUserState(prev => ({ ...prev, view: AppView.QUIZ }));
    }
    setLoading(false);
  };

  const handleQuizComplete = (score: number) => {
    const isPerfect = score === 3; 

    if (isPerfect) {
      setPraiseMessage("Magnificent! Perfect Score!");
      setTimeout(() => setPraiseMessage(null), 3500);
    }
    
    // Remove the bites that were just quizzed on from the feed
    const quizzedBiteIds = userState.pendingQuizBiteIds;
    setBites(prev => prev.filter(b => !quizzedBiteIds.includes(b.id)));

    // Reset scroll to top to show next available bite
    setTimeout(() => {
        const container = document.getElementById('feed-container');
        if (container) container.scrollTop = 0;
    }, 50);

    setUserState(prev => ({
      ...prev,
      quizScore: prev.quizScore + (score * 10) + (isPerfect ? 20 : 0), // Bonus for perfect
      perfectQuizStreak: isPerfect ? prev.perfectQuizStreak + 1 : 0,
      hasPerfectQuiz: isPerfect || prev.hasPerfectQuiz,
      view: AppView.FEED,
      // Clear the pending bites since we just quizzed on them
      pendingQuizBiteIds: [], 
    }));
    
    setActiveQuiz(null);
    setActiveBiteIndex(0);
  };

  const handleUpgrade = () => {
      if (window.confirm("Subscribe to CultureBite Premium?")) {
          setUserState(prev => ({ ...prev, isPremium: true }));
          alert("Welcome to Premium! Video lessons unlocked.");
      }
  };

  const handleLoginApple = () => {
    // Simulated Apple Login
    setUserState(prev => ({
        ...prev,
        isGuest: false,
        username: "Culture Scholar",
        view: AppView.FEED // Go straight to feed/cold start
    }));
  };

  const handleLoginGuest = () => {
    setUserState(prev => ({
        ...prev,
        isGuest: true,
        view: AppView.FEED // Go straight to feed/cold start
    }));
  };
  
  const handleSignOut = () => {
      // Reset user state effectively
      setUserState(INITIAL_USER_STATE);
      // Clear storage
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem(STORAGE_KEY_BITES);
      setBites([]);
  };

  // --- Render Views ---

  if (userState.view === AppView.LOGIN) {
      return (
          <LoginScreen 
            onLoginApple={handleLoginApple}
            onLoginGuest={handleLoginGuest}
          />
      );
  }

  if (userState.view === AppView.ONBOARDING) {
    return (
      <Onboarding
        selectedTopics={userState.selectedTopics}
        onToggleTopic={handleToggleTopic}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  if (userState.view === AppView.DASHBOARD) {
      return (
          <Dashboard 
            userState={userState} 
            onBackToFeed={() => setUserState(prev => ({...prev, view: AppView.FEED}))} 
            onUpgrade={handleUpgrade}
            onSetPersona={handleSetPersona}
            onSignOut={handleSignOut}
          />
      )
  }

  const pendingCount = userState.pendingQuizBiteIds.length;
  const quizReady = pendingCount >= 3;

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden text-white">
      
      {/* Badge Notification Toast */}
      {lastUnlockedBadge && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
            <div className="bg-amber-500 text-black px-6 py-3 rounded-full shadow-xl border-2 border-white flex items-center gap-3">
                <span className="text-2xl">{lastUnlockedBadge.icon}</span>
                <div>
                    <p className="font-bold text-sm uppercase tracking-wide">Badge Unlocked!</p>
                    <p className="font-bold text-lg leading-none">{lastUnlockedBadge.name}</p>
                </div>
            </div>
        </div>
      )}

      {/* Praise Notification Overlay */}
      {praiseMessage && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none animate-[bounce_1s_infinite]">
            <div className="bg-gradient-to-r from-amber-400 to-amber-600 text-white px-10 py-8 rounded-3xl shadow-2xl border-4 border-white/50 flex flex-col items-center gap-3 transform scale-110 backdrop-blur-xl">
                <span className="text-6xl filter drop-shadow-lg">🎉</span>
                <p className="font-bold text-3xl serif text-center drop-shadow-md">{praiseMessage}</p>
                <p className="text-amber-100 font-bold text-lg bg-black/20 px-4 py-1 rounded-full">+50 Knowledge Points</p>
            </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-40 p-4 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <h1 className="text-xl font-bold serif text-amber-500 drop-shadow-md">CultureBite</h1>
        <div className="pointer-events-auto flex gap-3">
            <button 
                onClick={() => setUserState(prev => ({...prev, view: AppView.DASHBOARD}))}
                className="bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/20 flex items-center gap-2 px-4 hover:bg-white/20 transition"
            >
                <span className="text-sm font-bold">👤 {userState.quizScore} pts</span>
                {userState.streak > 0 && <span className="text-xs text-amber-400">🔥 {userState.streak}</span>}
            </button>
        </div>
      </div>

      {/* Main Feed */}
      {bites.length === 0 && loading ? (
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-stone-400">Curating your culture feed...</p>
          </div>
        </div>
      ) : (
        <div 
            id="feed-container"
            className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
        >
          {bites.map((bite, index) => {
            // Render Special Onboarding Trigger Card
            if (bite.id === 'onboarding-trigger') {
                return (
                    <div 
                        key={bite.id} 
                        className="snap-start h-full w-full relative flex items-center justify-center bg-stone-900 p-8"
                        style={{ scrollSnapStop: 'always' }}
                    >
                         <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl bg-black border border-stone-800 shadow-2xl">
                             <span className="text-6xl">✨</span>
                             <h2 className="text-3xl font-bold serif text-amber-500">{bite.title}</h2>
                             <p className="text-stone-300 text-lg">{bite.content}</p>
                             <button 
                                onClick={() => setUserState(prev => ({ ...prev, view: AppView.ONBOARDING }))}
                                className="w-full py-4 bg-white text-black font-bold text-lg rounded-full hover:bg-stone-200 transition"
                             >
                                 Start Customizing
                             </button>
                         </div>
                    </div>
                );
            }

            // Render Standard Card
            return (
                <div 
                    key={bite.id} 
                    className="snap-start h-full w-full relative" 
                    style={{ scrollSnapStop: 'always' }}
                >
                    <Card 
                        bite={bite} 
                        isActive={index === activeBiteIndex}
                        isSaved={userState.savedBiteIds.includes(bite.id)}
                        isLiked={userState.likedBiteIds.includes(bite.id)}
                        onToggleSave={() => handleToggleSave(bite.id)}
                        onToggleLike={() => handleToggleLike(bite.id)}
                        onExpand={() => handleCardExpand(bite.id)}
                        onReport={() => handleReportBite(bite.id)}
                    />
                </div>
            );
          })}

          {/* Infinite Scroll Loader Card (Only shows if topics are selected) */}
          {userState.selectedTopics.length > 0 && (
              <div className="snap-start h-full w-full flex items-center justify-center bg-black text-center" style={{ scrollSnapStop: 'always' }}>
                 {loadingMore ? (
                      <div className="flex flex-col items-center gap-4 animate-pulse p-10">
                          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-amber-500 font-serif text-xl">Unearthing more treasures...</p>
                      </div>
                 ) : (
                     <div className="text-stone-600 p-10">
                        <p>Scroll for more...</p>
                     </div>
                 )}
              </div>
          )}
        </div>
      )}

      {/* Floating Quiz Button */}
      {userState.view === AppView.FEED && userState.selectedTopics.length > 0 && (
        <div className="absolute bottom-8 right-6 z-40">
          <button
            onClick={handleTakeQuiz}
            disabled={!quizReady}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-lg transition-all transform ${
              quizReady 
                ? 'bg-amber-500 hover:bg-amber-600 text-black hover:scale-105 animate-bounce' 
                : 'bg-stone-800/80 text-stone-400 cursor-not-allowed backdrop-blur-sm border border-stone-700'
            }`}
          >
            <span className="text-2xl">🧠</span>
            <div className="flex flex-col items-start leading-none">
              <span className="text-sm">Quiz Time</span>
              <span className="text-[10px] opacity-80">
                {quizReady ? "Ready!" : `${pendingCount}/3 Read`}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Quiz Overlay */}
      {userState.view === AppView.QUIZ && activeQuiz && (
        <Quiz 
            data={activeQuiz} 
            onComplete={handleQuizComplete} 
            onCancel={() => {
                setActiveQuiz(null);
                setUserState(prev => ({ ...prev, view: AppView.FEED }));
            }}
        />
      )}

      {/* Loading Overlay for Quiz Generation */}
      {loading && userState.view === AppView.FEED && bites.length > 0 && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
               <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
               <p className="text-amber-500 font-serif text-xl animate-pulse">Preparing your quiz...</p>
            </div>
          </div>
      )}
    </div>
  );
};

export default App;
