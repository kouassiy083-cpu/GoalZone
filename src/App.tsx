import React, { useState, useEffect } from 'react';
import { Tournament } from './types';
import { STORAGE_KEY, EXPIRY_DAYS } from './constants';
import TournamentSetup from './components/TournamentSetup';
import PaymentStep from './components/PaymentStep';
import RegistrationStep from './components/RegistrationStep';
import Dashboard from './components/Dashboard';
import FinalReport from './components/FinalReport';
import Login from './components/Login';
import AppLogo from './components/AppLogo';
import { LogOut, Plus } from 'lucide-react';

const App: React.FC = () => {
  const [registry, setRegistry] = useState<Tournament[]>([]);
  const [currentTournament, setCurrentTournament] = useState<Tournament | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState<'LOGIN' | 'CREATE' | 'ACTIVE'>('LOGIN');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        let parsed: Tournament[] = JSON.parse(saved);
        const now = Date.now();
        const expiry = EXPIRY_DAYS * 24 * 60 * 60 * 1000;
        parsed = parsed.filter(t => (now - (t.lastLoginAt || t.createdAt)) < expiry);
        setRegistry(parsed);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        if (parsed.length === 0) setView('CREATE');
      } catch {
        setView('CREATE');
      }
    } else {
      setView('CREATE');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (currentTournament) {
      setRegistry(prev => {
        const exists = prev.some(t => t.id === currentTournament.id);
        const next = exists
          ? prev.map(t => (t.id === currentTournament.id ? currentTournament : t))
          : [...prev, currentTournament];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    }
  }, [currentTournament]);

  const updateTournament = (updates: Partial<Tournament>) => {
    setCurrentTournament(prev => (prev ? { ...prev, ...updates } : null));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentTournament(null);
    setView(registry.length > 0 ? 'LOGIN' : 'CREATE');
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

  const handleDeleteTournament = (id: string) => {
    setRegistry(prev => {
      const next = prev.filter(t => t.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (next.length === 0) setView('CREATE');
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1120]">
        <div className="text-center space-y-4">
          <AppLogo size="xl" className="mx-auto" />
          <div className="text-white font-display font-bold tracking-tight text-xl">GaolZone</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-[#0B1120] text-white sticky top-0 z-50 border-b border-slate-800 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView(isAuthenticated ? 'ACTIVE' : registry.length > 0 ? 'LOGIN' : 'CREATE')}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none"
          >
            <AppLogo size="sm" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Gaol<span className="text-emerald-400">Zone</span>
            </span>
          </button>

          <nav className="hidden sm:flex items-center gap-6 text-xs font-medium text-slate-300">
            {isAuthenticated && currentTournament ? (
              <span className="text-slate-300 whitespace-nowrap truncate max-w-[260px]">
                {currentTournament.name}
              </span>
            ) : (
              <>
                {registry.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setView('LOGIN')}
                    className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${view === 'LOGIN' ? 'text-white font-semibold' : ''}`}
                  >
                    Tournois enregistrés
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setView('CREATE')}
                  className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${view === 'CREATE' ? 'text-white font-semibold' : ''}`}
                >
                  Nouveau tournoi
                </button>
              </>
            )}
          </nav>

          <div className="flex items-center shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl transition-colors font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Quitter
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView(view === 'CREATE' && registry.length > 0 ? 'LOGIN' : 'CREATE')}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition-colors font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {view === 'CREATE' && registry.length > 0 ? (
                  'Connexion'
                ) : (
                  <><Plus className="w-3.5 h-3.5" /> Créer un tournoi</>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {!isAuthenticated ? (
          <>
            {view === 'LOGIN' ? (
              <Login
                tournaments={registry}
                onLogin={handleLogin}
                onGoToCreate={() => setView('CREATE')}
                onDeleteTournament={handleDeleteTournament}
              />
            ) : (
              <div className="space-y-6">
                <TournamentSetup onComplete={handleSetupComplete} />
                {registry.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setView('LOGIN')}
                    className="block mx-auto text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Ou accéder à un tournoi existant ({registry.length})
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          currentTournament && (
            <div>
              {currentTournament.status === 'PAYMENT' && (
                <PaymentStep
                  tournament={currentTournament}
                  onComplete={() => updateTournament({ status: 'REGISTRATION' })}
                />
              )}
              {currentTournament.status === 'REGISTRATION' && (
                <RegistrationStep
                  tournament={currentTournament}
                  onComplete={(teams, matches) => updateTournament({ teams, matches, status: 'SCHEDULING' })}
                />
              )}
              {(currentTournament.status === 'SCHEDULING' ||
                currentTournament.status === 'ACTIVE' ||
                currentTournament.status === 'QUALIFICATION') && (
                <Dashboard
                  tournament={currentTournament}
                  updateTournament={updateTournament}
                  onOpenReport={() => updateTournament({ status: 'FINISHED' })}
                />
              )}
              {currentTournament.status === 'FINISHED' && (
                <FinalReport
                  tournament={currentTournament}
                  onBackToDashboard={() => updateTournament({ status: 'ACTIVE' })}
                />
              )}
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default App;
