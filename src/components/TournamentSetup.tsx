import React, { useState } from 'react';
import { Tournament, TournamentType } from '../types';
import { PRICE_PER_TEAM } from '../constants';
import { generateId } from '../utils/tournamentLogic';
import AppLogo from './AppLogo';
import { Users, Layout, Lock, Trophy, Check, Eye, EyeOff } from 'lucide-react';

interface Props {
  onComplete: (t: Tournament) => void;
}

const TournamentSetup: React.FC<Props> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [teamCount, setTeamCount] = useState(8);
  const [type, setType] = useState<TournamentType>(TournamentType.GROUPS);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Veuillez entrer un nom pour votre tournoi.");
      return;
    }
    if (password.length < 4) {
      setError("Le mot de passe doit contenir au moins 4 caractères.");
      return;
    }
    setError('');

    const now = Date.now();
    const newTournament: Tournament = {
      id: generateId(),
      name: name.trim(),
      password,
      teamCount,
      type,
      teams: [],
      matches: [],
      createdAt: now,
      lastLoginAt: now,
      paymentAmount: teamCount * PRICE_PER_TEAM,
      status: 'PAYMENT'
    };
    onComplete(newTournament);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="bg-[#0B1120] px-8 py-8 text-white border-b border-slate-800">
        <div className="flex items-center gap-4">
          <AppLogo size="md" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Nouveau tournoi GaolZone</h2>
            <p className="text-sm text-slate-400 mt-0.5">Configurez le format, le nombre d'équipes et la sécurité d'accès.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="setup-name" className="block text-xs font-semibold text-slate-600">
              Nom du tournoi
            </label>
            <input
              id="setup-name"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Ex : Coupe de la Ville"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 outline-none transition-colors font-medium text-slate-900"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setup-password" className="block text-xs font-semibold text-slate-600">
              Mot de passe de gestion
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="setup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="4 caractères minimum"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 outline-none transition-colors font-medium text-slate-900"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-600">Format de la compétition</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType(TournamentType.GROUPS)}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3.5 cursor-pointer ${
                type === TournamentType.GROUPS
                  ? 'border-emerald-600 bg-emerald-50/70'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className={`p-2.5 rounded-lg shrink-0 ${type === TournamentType.GROUPS ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <Trophy className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-slate-900">Poules + Finales</p>
                  {type === TournamentType.GROUPS && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                <p className="text-xs text-slate-500 mt-1">Phase de groupes suivie des tableaux à élimination.</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setType(TournamentType.KNOCKOUT)}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3.5 cursor-pointer ${
                type === TournamentType.KNOCKOUT
                  ? 'border-emerald-600 bg-emerald-50/70'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className={`p-2.5 rounded-lg shrink-0 ${type === TournamentType.KNOCKOUT ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <Layout className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-slate-900">Élimination directe</p>
                  {type === TournamentType.KNOCKOUT && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                <p className="text-xs text-slate-500 mt-1">Tableau à mort subite dès le premier tour.</p>
              </div>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="setup-team-count" className="block text-xs font-semibold text-slate-600">
            Nombre d'équipes participantes
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2" id="setup-team-count">
            {[4, 8, 12, 16, 24, 32].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTeamCount(n)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold tabular-nums transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  teamCount === n
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Users className="w-3.5 h-3.5 opacity-60" /> {n}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Frais d'organisation ({teamCount} équipes × {PRICE_PER_TEAM.toLocaleString()} F)</p>
            <p className="text-2xl font-bold text-slate-900 font-mono-num mt-0.5">
              {(teamCount * PRICE_PER_TEAM).toLocaleString()} <span className="text-sm font-medium text-slate-500">FCFA</span>
            </p>
          </div>

          <button
            type="submit"
            className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Créer la compétition
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-xs font-medium text-red-700">
            {error}
          </div>
        )}
      </form>
    </div>
  );
};

export default TournamentSetup;
