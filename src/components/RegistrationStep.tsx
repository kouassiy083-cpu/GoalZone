import React, { useState } from 'react';
import { Tournament, Team, Match } from '../types';
import { PLAYERS_PER_TEAM } from '../constants';
import {
  generateId,
  generateMatches,
  generateRealisticTeamName,
  generateRealisticPlayerName
} from '../utils/tournamentLogic';
import { Users, Save, ChevronRight, ChevronLeft, Wand2 } from 'lucide-react';

interface Props {
  tournament: Tournament;
  onComplete: (teams: Team[], matches: Match[]) => void;
}

const RegistrationStep: React.FC<Props> = ({ tournament, onComplete }) => {
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
  const [teams, setTeams] = useState<Team[]>(
    Array.from({ length: tournament.teamCount }, (_, i) => ({
      id: generateId(),
      name: `Équipe ${i + 1}`,
      players: Array.from({ length: PLAYERS_PER_TEAM }, (_, j) => ({
        id: generateId(),
        name: `Joueur ${j + 1}`,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        blueCards: 0,
        redCards: 0
      })),
      paid: true,
      points: 0,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0
    }))
  );

  const updateTeamName = (name: string) => {
    setTeams(prev => prev.map((t, idx) => idx === currentTeamIndex ? { ...t, name } : t));
  };

  const updatePlayerName = (playerIndex: number, name: string) => {
    setTeams(prev => prev.map((t, idx) => {
      if (idx !== currentTeamIndex) return t;
      return {
        ...t,
        players: t.players.map((p, pIdx) => pIdx === playerIndex ? { ...p, name } : p)
      };
    }));
  };

  const handleAutoFillTeam = () => {
    setTeams(prev => prev.map((t, idx) => {
      if (idx !== currentTeamIndex) return t;
      return {
        ...t,
        name: generateRealisticTeamName(idx),
        players: t.players.map((p, pIdx) => ({
          ...p,
          name: generateRealisticPlayerName(idx, pIdx)
        }))
      };
    }));
  };

  const handleAutoFillAll = () => {
    setTeams(prev => prev.map((t, idx) => ({
      ...t,
      name: generateRealisticTeamName(idx),
      players: t.players.map((p, pIdx) => ({
        ...p,
        name: generateRealisticPlayerName(idx, pIdx)
      }))
    })));
  };

  const handleNext = () => {
    if (currentTeamIndex < tournament.teamCount - 1) {
      setCurrentTeamIndex(currentTeamIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const matches = generateMatches(teams, tournament.type);
      onComplete(teams, matches);
    }
  };

  const handleBack = () => {
    if (currentTeamIndex > 0) {
      setCurrentTeamIndex(currentTeamIndex - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentTeam = teams[currentTeamIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-emerald-600" />
            Inscription des équipes
          </h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            Équipe {currentTeamIndex + 1} sur {tournament.teamCount} · {PLAYERS_PER_TEAM} joueurs par effectif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoFillTeam}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-emerald-600" /> Remplir cette équipe
          </button>
          <button
            type="button"
            onClick={handleAutoFillAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-slate-500" /> Tout pré-remplir
          </button>
        </div>
      </div>

      {/* Sélecteur rapide d'équipe */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {teams.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCurrentTeamIndex(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              idx === currentTeamIndex
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {idx + 1}. {t.name}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <label htmlFor="team-name-input" className="block text-xs font-semibold text-slate-600">
            Nom de l'équipe
          </label>
          <input
            id="team-name-input"
            type="text"
            value={currentTeam.name}
            onChange={(e) => updateTeamName(e.target.value)}
            className="w-full text-xl font-bold px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 outline-none text-slate-900 transition-colors"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">Liste des {PLAYERS_PER_TEAM} joueurs</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {currentTeam.players.map((player, idx) => (
              <div
                key={player.id}
                className="flex items-center gap-2.5 px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 focus-within:border-emerald-600 focus-within:bg-white transition-colors"
              >
                <span className="w-6 h-6 flex items-center justify-center bg-white rounded-md text-xs font-mono-num font-bold text-slate-500 border border-slate-200 shrink-0">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => updatePlayerName(idx, e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-none outline-none font-medium text-sm text-slate-800 placeholder:text-slate-400"
                  placeholder={`Joueur ${idx + 1}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentTeamIndex === 0}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Précédent
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {currentTeamIndex === tournament.teamCount - 1 ? (
              <>Finaliser l'inscription <Save className="w-4 h-4" /></>
            ) : (
              <>Équipe suivante <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegistrationStep;
