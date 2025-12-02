
import React, { useState } from 'react';

interface LoginScreenProps {
  onLoginApple: () => void;
  onLoginGuest: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginApple, onLoginGuest }) => {
  const [loading, setLoading] = useState(false);

  const handleAppleClick = () => {
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      onLoginApple();
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-6 relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0">
         <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-amber-900/20 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-indigo-900/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center space-y-12">
        
        {/* Logo / Branding */}
        <div className="space-y-4 animate-fade-in-down">
          <div className="w-24 h-24 bg-gradient-to-tr from-amber-500 to-amber-700 rounded-3xl mx-auto shadow-2xl shadow-amber-900/50 flex items-center justify-center transform rotate-3">
             <span className="text-5xl">🏛️</span>
          </div>
          <div>
            <h1 className="text-5xl font-bold serif text-white tracking-tight">CultureBite</h1>
            <p className="text-stone-400 mt-2 text-lg">Curiosity, made addictive.</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="w-full space-y-4 animate-fade-in-up">
          
          {/* Apple Button */}
          <button 
            onClick={handleAppleClick}
            disabled={loading}
            className="w-full bg-white text-black h-14 rounded-full font-bold text-lg flex items-center justify-center gap-3 hover:bg-gray-100 transition-transform active:scale-95 shadow-lg relative overflow-hidden"
          >
            {loading ? (
               <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.21-.93 3.69-.93.95 0 1.95.43 2.66 1.01-4.93 2.16-3.29 8.23 1.57 10.32-.42 1.04-.97 2.09-1.8 3.03l-1.2 1.8zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.16 2.29-2.06 4.31-3.74 4.25z" />
                </svg>
                <span>Sign in with Apple</span>
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 text-stone-600">
            <div className="h-px bg-stone-800 flex-1"></div>
            <span className="text-xs uppercase tracking-widest">Or</span>
            <div className="h-px bg-stone-800 flex-1"></div>
          </div>

          {/* Guest Button */}
          <button 
            onClick={onLoginGuest}
            className="w-full bg-stone-900 text-stone-300 h-14 rounded-full font-semibold border border-stone-800 hover:bg-stone-800 hover:text-white transition-colors"
          >
            Continue as Guest
          </button>

          <p className="text-[10px] text-stone-600 pt-4">
             By continuing you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};
