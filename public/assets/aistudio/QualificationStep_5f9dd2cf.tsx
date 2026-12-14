
import React, { useState, useEffect } from 'react';
import { Tournament, Team, Match, MatchStatus } from '../types';
import { getTopTwoFromGroups, getCrossoverOrder, generateKnockoutTree } from '../utils/tournamentLogic';
import { Trophy, ChevronRight, CheckCircle2, ListChecks, Zap, Swords } from 'lucide-react';
import Standings from './Standings';

interface Props {
  tournament: Tournament;
  onComplete: (newMatches: Match[]) => void;
}

const QualificationStep: React.FC<Props> = ({ tournament, onComplete }) => {
  const [qualifiedTeams, setQualifiedTeams] = useState<Team[]>([]);
  const [knockoutMatches, setKnockoutMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const groupMatches = tournament.matches.filter(m => !m.isKnockout);
    const groupMap = getTopTwoFromGroups(tournament.teams, groupMatches);
    const crossoverTeams = getCrossoverOrder(groupMap);
    
    setQualifiedTeams(crossoverTeams);
    const initialMatches = generateKnockoutTree(crossoverTeams);
    setKnockoutMatches(initialMatches);
    setLoading(false);
  }, [tournament]);

  const updateMatch = (index: number, updated: Partial<Match>) => {
    const newMatches = [...knockoutMatches];
    newMatches[index] = { ...newMatches[index], ...updated };
    setKnockoutMatches(newMatches);
  };

  const handleAutoAssign = () => {
    const groupMatches = tournament.matches.filter(m => !m.isKnockout);
    const groupMap = getTopTwoFromGroups(tournament.teams, groupMatches);
    const crossoverTeams = getCrossoverOrder(groupMap);
    setKnockoutMatches(generateKnockoutTree(crossoverTeams));
  };

  if (loading) return null;

  // On affiche seulement le 1er tour pour la personnalisation
  const firstRoundMatches = knockoutMatches.filter(m => 
    !m.teamAId.startsWith('WINNER_') && !m.teamBId.startsWith('WINNER_')
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-[#020617] text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center border border-white/10">
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
            <div>
              <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-tight">Phases Finales</h2>
              <p className="text-xs opacity-60 font-bold uppercase tracking-[0.2em] mt-1">Croisement : 1er d'une poule vs 2ème de l'autre</p>
            </div>
          </div>
          
          <button
            onClick={handleAutoAssign}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-2xl font-black uppercase italic tracking-widest transition-all flex items-center gap-3 shadow-xl"
          >
            <Zap className="w-4 h-4" /> Appliquer Croisement Auto
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 ml-4">
            <ListChecks className="w-4 h-4" /> Classement Final des Poules
          </h3>
          <div className="rounded-[32px] border border-slate-100 bg-white p-2 shadow-sm">
            <Standings tournament={tournament} />
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 space-y-8">
          <div className="space-y-6">
            <h3 className="text-sm font-black text-slate-800 uppercase italic tracking-tight border-l-4 border-red-600 pl-3">Affiches de la Phase Éliminatoire</h3>
            
            <div className="space-y-4">
              {firstRoundMatches.map((match, idx) => (
                <div key={match.id} className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 space-y-4 shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{match.round} #{idx + 1}</span>
                    <Swords className="w-4 h-4 text-slate-200" />
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Équipe A (Reçois)</label>
                      <select
                        value={match.teamAId}
                        onChange={e => updateMatch(idx, { teamAId: e.target.value })}
                        className="w-full bg-white border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-red-600 transition"
                      >
                        {tournament.teams.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <span className="text-xs font-black italic text-red-600">CONTRE</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Équipe B (Déplacement)</label>
                      <select
                        value={match.teamBId}
                        onChange={e => updateMatch(idx, { teamBId: e.target.value })}
                        className="w-full bg-white border-2 border-slate-100 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-red-600 transition"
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
          </div>

          <button
            onClick={() => onComplete(knockoutMatches)}
            className="w-full bg-[#020617] hover:bg-black text-white py-5 rounded-2xl font-black uppercase italic tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            Lancer la Phase Finale <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default QualificationStep;
