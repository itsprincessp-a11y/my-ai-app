
import React from 'react';
import { UserState, BADGE_LIST, TeacherPersona } from '../types';

interface DashboardProps {
  userState: UserState;
  onBackToFeed: () => void;
  onUpgrade: () => void;
  onSetPersona: (persona: TeacherPersona) => void;
  onSignOut: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ userState, onBackToFeed, onUpgrade, onSetPersona, onSignOut }) => {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 p-6 overflow-y-auto">
      <div className="max-w-lg mx-auto space-y-8 pt-10 pb-20">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold serif text-amber-500">Your Profile</h1>
          <button 
            onClick={onBackToFeed}
            className="p-2 bg-stone-800 rounded-full text-white hover:bg-stone-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        {/* User Identity Section */}
        <div className="flex items-center justify-between bg-stone-900 p-4 rounded-xl border border-stone-800">
             <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-full bg-stone-700 flex items-center justify-center text-xl">
                    {userState.isGuest ? '👻' : '🍎'}
                 </div>
                 <div>
                     <p className="text-white font-bold">{userState.isGuest ? 'Guest User' : (userState.username || 'Logged In User')}</p>
                     <p className="text-xs text-stone-500">{userState.isGuest ? 'Progress not synced' : 'Account Active'}</p>
                 </div>
             </div>
             <button 
                onClick={onSignOut}
                className="text-xs text-stone-400 hover:text-white underline"
             >
                 Sign Out
             </button>
        </div>

        {/* Premium Section */}
        <div className="bg-gradient-to-r from-amber-800 to-stone-900 p-6 rounded-2xl border border-amber-500/30 relative overflow-hidden shadow-lg shadow-amber-900/20">
            <div className="relative z-10">
                <h2 className="text-2xl font-bold text-white serif mb-2 flex items-center gap-2">
                    CultureBite Premium {userState.isPremium && <span className="text-sm bg-amber-500 text-black px-2 py-1 rounded font-sans font-bold">PRO</span>}
                </h2>
                <p className="text-stone-300 mb-6 text-sm leading-relaxed">
                    {userState.isPremium 
                        ? "You have full access to exclusive deep-dive video lessons, expert masterclasses, and ad-free browsing."
                        : "Unlock deep-dive video lessons, expert masterclasses, and unlimited quizzes to accelerate your cultural fluency."}
                </p>
                
                {userState.isPremium ? (
                     <button disabled className="bg-stone-800 text-stone-400 font-bold py-3 px-6 rounded-full cursor-default border border-stone-700 w-full">
                        Premium Active ✨
                    </button>
                ) : (
                    <button 
                        onClick={onUpgrade}
                        className="w-full bg-white text-stone-900 font-bold py-3 px-8 rounded-full hover:bg-amber-50 transition shadow-lg flex items-center justify-center gap-2"
                    >
                        <span>Unlock Video Lessons</span>
                    </button>
                )}
            </div>
            {/* Decorative background elements */}
            <div className="absolute -right-4 -bottom-4 opacity-10 text-amber-500">
                <svg width="150" height="150" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                </svg>
            </div>
        </div>
        
        {/* Teacher Persona Section */}
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                Choose Your Guide
            </h2>
            <div className="grid grid-cols-2 gap-3">
                {Object.values(TeacherPersona).map((persona) => {
                    const isActive = userState.teacherPersona === persona;
                    let emoji = '🎓';
                    let desc = 'Balanced & Smart';
                    
                    if (persona === TeacherPersona.DRILL_SERGEANT) { emoji = '🪖'; desc = 'Strict & Aggressive'; }
                    if (persona === TeacherPersona.GOSSIP) { emoji = '💅'; desc = 'Dramatic & Trendy'; }
                    if (persona === TeacherPersona.FIVE_YEAR_OLD) { emoji = '🐰'; desc = 'Simple & Cute'; }

                    return (
                        <button
                            key={persona}
                            onClick={() => onSetPersona(persona)}
                            className={`p-4 rounded-xl border text-left transition-all ${
                                isActive
                                    ? 'bg-amber-900/40 border-amber-500 ring-1 ring-amber-500'
                                    : 'bg-stone-900 border-stone-800 hover:bg-stone-800'
                            }`}
                        >
                            <div className="text-2xl mb-1">{emoji}</div>
                            <div className={`font-bold text-sm ${isActive ? 'text-amber-400' : 'text-stone-300'}`}>{persona}</div>
                            <div className="text-xs text-stone-500">{desc}</div>
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-stone-900 p-6 rounded-2xl border border-stone-800 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-bold text-white mb-1">{userState.streak} 🔥</span>
            <span className="text-stone-400 text-sm">Day Streak</span>
          </div>
          <div className="bg-stone-900 p-6 rounded-2xl border border-stone-800 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-bold text-white mb-1">{userState.savedBiteIds.length}</span>
            <span className="text-stone-400 text-sm">Saved Bites</span>
          </div>
          <div className="bg-stone-900 p-6 rounded-2xl border border-stone-800 flex flex-col items-center justify-center text-center col-span-2">
            <span className="text-4xl font-bold text-amber-400 mb-1 serif">{userState.quizScore}</span>
            <span className="text-stone-400 text-sm">Total Knowledge Points</span>
          </div>
        </div>

        {/* Badges Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            Achievements 
            <span className="text-xs bg-stone-800 px-2 py-1 rounded-full text-stone-400">
              {userState.badges.length} / {BADGE_LIST.length}
            </span>
          </h2>
          
          <div className="grid grid-cols-3 gap-4">
            {BADGE_LIST.map((badge) => {
              const isUnlocked = userState.badges.includes(badge.id);
              return (
                <div 
                  key={badge.id}
                  className={`flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                    isUnlocked 
                      ? 'bg-stone-900 border-amber-500/50 shadow-lg shadow-amber-900/10' 
                      : 'bg-stone-900/50 border-stone-800 opacity-60'
                  }`}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-2 border-2 ${
                     isUnlocked 
                     ? 'bg-gradient-to-br from-amber-700 to-amber-900 border-amber-500 text-white' 
                     : 'bg-stone-800 border-stone-700 grayscale text-stone-500'
                  }`}>
                    {badge.icon}
                  </div>
                  <p className={`text-xs font-bold mb-1 ${isUnlocked ? 'text-white' : 'text-stone-500'}`}>
                    {badge.name}
                  </p>
                  <p className="text-[10px] text-stone-500 leading-tight">
                    {badge.requirementText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Your Interests</h2>
          <div className="flex flex-wrap gap-2">
            {userState.selectedTopics.map(t => (
              <span key={t} className="px-3 py-1 bg-stone-800 rounded-full text-sm text-stone-300 border border-stone-700">
                {t}
              </span>
            ))}
          </div>
        </div>
        
        <button 
          onClick={onBackToFeed}
          className="w-full py-4 bg-white text-black font-bold rounded-full hover:bg-stone-200 transition"
        >
          Return to Feed
        </button>

      </div>
    </div>
  );
};
