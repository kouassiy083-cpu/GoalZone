
import React, { useState, useEffect } from 'react';
import { Tournament, TournamentType, Team, Match, MatchStatus, Player } from './types';
import { STORAGE_KEY, EXPIRY_DAYS } from './constants';
import TournamentSetup from './components/TournamentSetup';
import PaymentStep from './components/PaymentStep';
import RegistrationStep from './components/RegistrationStep';
import Dashboard from './components/Dashboard';
import FinalReport from './components/FinalReport';
import Login from './components/Login';
import AppLogo from './components/AppLogo';
import { LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [registry, setRegistry] = useState<Tournament[]>([]);
  const [currentTournament, setCurrentTournament] = useState<Tournament | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState<'LOGIN' | 'CREATE' | 'ACTIVE'>('LOGIN');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      let parsed: Tournament[] = JSON.parse(saved);
      const now = Date.now();
      const expiry = EXPIRY_DAYS * 24 * 60 * 60 * 1000;
      parsed = parsed.filter(t => (now - (t.lastLoginAt || t.createdAt)) < expiry);
      setRegistry(parsed);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      if (parsed.length === 0) setView('CREATE');
    } else {
      setView('CREATE');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (currentTournament) {
      const updatedRegistry = registry.map(t => t.id === currentTournament.id ? currentTournament : t);
      if (!updatedRegistry.find(t => t.id === currentTournament.id)) {
        updatedRegistry.push(currentTournament);
      }
      setRegistry(updatedRegistry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRegistry));
    }
  }, [currentTournament]);

  const updateTournament = (updates: Partial<Tournament>) => {
    setCurrentTournament(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentTournament(null);
    setView('LOGIN');
  };

  const handleSetupComplete = (t: Tournament) => {
    setCurrentTournament(t);
    setIsAuthenticated(true);
    setView('ACTIVE');
  };

  const handleLogin = (t: Tournament) => {
    const updatedTournament = { ...t, lastLoginAt: Date.now() };
    setCurrentTournament(updatedTournament);
    setIsAuthenticated(true);
    setView('ACTIVE');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1d]">
      <div className="text-center space-y-6">
        <AppLogo size="xl" className="mx-auto animate-bounce" />
        <div className="text-blue-500 font-black italic tracking-tighter text-2xl animate-pulse uppercase">TATAMI FOOT...</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
      <nav className="bg-[#0a0f1d] text-white shadow-2xl sticky top-0 z-50 px-4 py-3 no-print border-b border-red-900/30">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView(isAuthenticated ? 'ACTIVE' : 'LOGIN')}>
            <AppLogo size="sm" className="group-hover:rotate-12 transition-transform" />
            <h1 className="text-xl font-black italic tracking-tighter uppercase leading-none">
              Tatami <span className="text-red-600">foot</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <button 
                onClick={handleLogout}
                className="text-[10px] bg-slate-800 hover:bg-red-700 px-4 py-2 rounded-xl transition-all duration-300 uppercase font-black flex items-center gap-2 shadow-lg active:scale-95"
              >
                <LogOut className="w-3 h-3" /> Quitter
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {!isAuthenticated ? (
          <>
            {view === 'LOGIN' ? (
              <Login tournaments={registry} onLogin={handleLogin} onGoToCreate={() => setView('CREATE')} />
            ) : (
              <div className="space-y-6">
                <TournamentSetup onComplete={handleSetupComplete} />
                {registry.length > 0 && (
                  <button 
                    onClick={() => setView('LOGIN')}
                    className="block mx-auto text-[10px] font-black text-slate-400 hover:text-blue-700 uppercase tracking-widest transition"
                  >
                    Ou se connecter à un tournoi existant
                  </button>
                )}
              </div>
            )}
          </>
        ) : currentTournament && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {currentTournament.status === 'PAYMENT' && <PaymentStep tournament={currentTournament} onComplete={() => updateTournament({ status: 'REGISTRATION' })} />}
            {currentTournament.status === 'REGISTRATION' && <RegistrationStep tournament={currentTournament} onComplete={(teams, matches) => updateTournament({ teams, matches, status: 'SCHEDULING' })} />}
            {(currentTournament.status === 'SCHEDULING' || currentTournament.status === 'ACTIVE') && <Dashboard tournament={currentTournament} updateTournament={updateTournament} />}
            {currentTournament.status === 'FINISHED' && <FinalReport tournament={currentTournament} />}
          </div>
        )}
      </main>
      <footer className="fixed bottom-0 left-0 w-full bg-white border-t p-2 text-center text-[10px] font-bold text-slate-400 no-print uppercase tracking-widest z-50">
        Espace Sécurisé • {registry.length} Tournoi(s) enregistrés • {EXPIRY_DAYS} Jours d'inactivité
      </footer>
    </div>
  );
};

export default App;
