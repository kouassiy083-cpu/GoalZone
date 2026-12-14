import React, { useState, useEffect } from 'react';
import { Tournament, Match } from '../types';
import { getTopTwoFromGroups, getCrossoverOrder, generateKnockoutTree } from '../utils/tournamentLogic';
import { Trophy, CheckCircle2, ListChecks, Zap, Swords } from 'lucide-react';
import Standings from './Standings';

interface Props {
  tournament: Tournament;
  onComplete: (newMatches: Match[]) => void;
}

const QualificationStep: React.FC<Props> = ({ tournament, onComplete }) => {
  const [knockoutMatches, setKnockoutMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const groupMatches = tournament.matches.filter(m => !m.isKnockout);
    const groupMap = getTopTwoFromGroups(tournament.teams, groupMatches);
    const crossoverTeams = getCrossoverOrder(groupMap);
    const initialMatches = generateKnockoutTree(crossoverTeams);
    setKnockoutMatches(initialMatches);
    setLoading(false);
  }, [tournament]);

  const updateMatchById = (matchId: string, updated: Partial<Match>) => {
    setKnockoutMatches(prev => prev.map(m => (m.id === matchId ? { ...m, ...updated } : m)));
  };

  const handleAutoAssign = () => {
    const groupMatches = tournament.matches.filter(m => !m.isKnockout);
    const groupMap = getTopTwoFromGroups(tournament.teams, groupMatches);
    const crossoverTeams = getCrossoverOrder(groupMap);
    setKnockoutMatches(generateKnockoutTree(crossoverTeams));
  };

  if (loading) return null;

  const firstRoundMatches = knockoutMatches.filter(
    m => !m.teamAId.startsWith('WINNER_') && !m.teamBId.startsWith('WINNER_')
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="bg-[#0B1120] text-white p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Qualification aux phases finales</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Croisement automatique : 1er d'une poule contre 2e d'une autre. Vous pouvez ajuster les affiches ci-dessous.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAutoAssign}
          className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-3 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Zap className="w-4 h-4 text-emerald-400" /> Réappliquer croisement auto
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-emerald-600" /> Classement final des poules
          </h3>
          <Standings tournament={tournament} />
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Affiches du premier tour</h3>
            <p className="text-xs text-slate-500 mt-0.5">Modifiez librement les équipes si nécessaire.</p>
          </div>

          <div className="space-y-4">
            {firstRoundMatches.map((match, idx) => (
              <div key={match.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>{match.round} #{idx + 1}</span>
                  <Swords className="w-3.5 h-3.5 text-slate-400" />
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Équipe A</label>
                    <select
                      value={match.teamAId}
                      onChange={e => updateMatchById(match.id, { teamAId: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:border-emerald-600"
                    >
                      {tournament.teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="text-center text-[11px] font-bold text-slate-400">VS</div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Équipe B</label>
                    <select
                      value={match.teamBId}
                      onChange={e => updateMatchById(match.id, { teamBId: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:border-emerald-600"
                    >
                      {tournament.teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onComplete(knockoutMatches)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-6 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            Lancer la phase finale <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default QualificationStep;
