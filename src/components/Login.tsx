import React, { useState } from 'react';
import { Tournament, TournamentType, MatchStatus } from '../types';
import AppLogo from './AppLogo';
import { Lock, ChevronRight, Trophy, Search, Trash2, Plus, ArrowRight } from 'lucide-react';

interface Props {
  tournaments: Tournament[];
  onLogin: (tournament: Tournament) => void;
  onGoToCreate: () => void;
  onDeleteTournament: (id: string) => void;
}

const Login: React.FC<Props> = ({ tournaments, onLogin, onGoToCreate, onDeleteTournament }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = tournaments.find(t => t.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (!found) {
      setError("Tournoi introuvable sur cet appareil.");
      return;
    }
    if (found.password !== password) {
      setError("Mot de passe incorrect.");
      return;
    }
    setError('');
    onLogin(found);
  };

  const selectTournament = (t: Tournament) => {
    setName(t.name);
    setError('');
    const pwdInput = document.getElementById('login-password-input');
    pwdInput?.focus();
  };

  return (
    <div className={`mx-auto ${tournaments.length > 0 ? 'max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : 'max-w-md'}`}>
      {tournaments.length > 0 && (
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Tournois enregistrés</h2>
              <p className="text-sm text-slate-500 mt-0.5">Sélectionnez un tournoi pour pré-remplir la connexion.</p>
            </div>
            <button
              type="button"
              onClick={onGoToCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nouveau tournoi
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {tournaments.map((t) => {
              const finishedCount = t.matches.filter(m => m.status === MatchStatus.FINISHED).length;
              const isSelected = name.trim().toLowerCase() === t.name.trim().toLowerCase();
              return (
                <div
                  key={t.id}
                  className={`p-5 flex items-center justify-between gap-4 transition-colors ${isSelected ? 'bg-emerald-50/60' : 'hover:bg-slate-50/70'}`}
                >
                  <button
                    type="button"
                    onClick={() => selectTournament(t)}
                    className="flex-1 text-left cursor-pointer focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-base">{t.name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1 tabular-nums">
                      <span>{t.type === TournamentType.GROUPS ? 'Poules + Phases finales' : 'Élimination directe'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.teamCount} équipes</span>
                      {t.matches.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{finishedCount}/{t.matches.length} matchs</span>
                        </>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {confirmDeleteId === t.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTournament(t.id);
                            setConfirmDeleteId(null);
                            if (isSelected) setName('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => selectTournament(t)}
                          className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Sélectionner"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(t.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Supprimer ce tournoi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className={`${tournaments.length > 0 ? 'lg:col-span-5' : ''} bg-white rounded-2xl border border-slate-200 overflow-hidden`}>
        <div className="bg-[#0B1120] p-8 text-white">
          <div className="flex items-center gap-4">
            <AppLogo size="md" />
            <div>
              <h2 className="text-xl font-bold tracking-tight">Accès Manager</h2>
              <p className="text-xs text-slate-400 mt-0.5">GaolZone · Connectez-vous à votre session</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="login-name-input" className="block text-xs font-semibold text-slate-600">
              Nom du tournoi
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="login-name-input"
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(''); }}
                placeholder="Ex : Coupe de la Ville"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 outline-none font-medium text-slate-900 transition-colors"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password-input" className="block text-xs font-semibold text-slate-600">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="login-password-input"
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 outline-none font-medium text-slate-900 transition-colors"
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            Entrer dans l'espace <ChevronRight className="w-4 h-4" />
          </button>

          {tournaments.length === 0 && (
            <button
              type="button"
              onClick={onGoToCreate}
              className="w-full py-2.5 text-slate-600 hover:text-slate-900 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Créer un nouveau tournoi
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
