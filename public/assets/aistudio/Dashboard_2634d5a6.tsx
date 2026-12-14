
import React, { useState } from 'react';
import { Tournament, Match, Team, MatchStatus, MatchEvent, Player, MatchBet, TournamentType } from '../types';
import { getWinnerId } from '../utils/tournamentLogic';
import Standings from './Standings';
import Stats from './Stats';
import MatchUpdateModal from './MatchUpdateModal';
import BettingModal from './BettingModal';
import QualificationStep from './QualificationStep';
import { Calendar, Trophy, List, BarChart3, Clock, CheckCircle, ChevronRight, DollarSign, Wallet, ShieldCheck, GitMerge, ArrowRightCircle, Layers, MapPin, Swords } from 'lucide-react';

interface Props {
  tournament: Tournament;
  updateTournament: (updates: Partial<Tournament>) => void;
}

const Dashboard: React.FC<Props> = ({ tournament, updateTournament }) => {
  const [activeTab, setActiveTab] = useState<'matches' | 'standings' | 'stats'>('matches');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [bettingMatch, setBettingMatch] = useState<Match | null>(null);

  const groupMatches = tournament.matches.filter(m => !m.isKnockout);
  const knockoutMatches = tournament.matches.filter(m => m.isKnockout);
  const allGroupsFinished = groupMatches.length > 0 && groupMatches.every(m => m.status === MatchStatus.FINISHED);

  const getTeam = (id: string) => {
    if (id.startsWith('WINNER_')) return { id, name: "Vainqueur Match précédent", players: [] } as any;
    if (id === 'BYE') return { id, name: "Exempt", players: [] } as any;
    return tournament.teams.find(t => t.id === id);
  };

  const handleMatchUpdate = (matchId: string, updates: Partial<Match>, teamUpdates?: Team[]) => {
    let updatedMatches = tournament.matches.map(m => m.id === matchId ? { ...m, ...updates } : m);
    
    if (updates.status === MatchStatus.FINISHED) {
      const finishedMatch = updatedMatches.find(m => m.id === matchId)!;
      if (finishedMatch.isKnockout) {
        // Déterminer le vainqueur réel (incluant les tirs au but)
        const winnerId = getWinnerId({
          teamAId: finishedMatch.teamAId,
          teamBId: finishedMatch.teamBId,
          scoreA: updates.scoreA,
          scoreB: updates.scoreB,
          penaltiesA: updates.penaltiesA,
          penaltiesB: updates.penaltiesB
        });

        if (winnerId) {
          updatedMatches = updatedMatches.map(m => {
            if (m.teamAId === `WINNER_${matchId}`) return { ...m, teamAId: winnerId };
            if (m.teamBId === `WINNER_${matchId}`) return { ...m, teamBId: winnerId };
            return m;
          });
        }
      }
    }

    let updatedTeams = [...tournament.teams];
    if (teamUpdates) updatedTeams = teamUpdates;

    const isEntireTournamentFinished = updatedMatches.every(m => m.status === MatchStatus.FINISHED);
    updateTournament({ 
      matches: updatedMatches, 
      teams: updatedTeams,
      status: isEntireTournamentFinished ? 'FINISHED' : 'ACTIVE'
    });
    setSelectedMatch(null);
  };

  const startQualification = () => {
    updateTournament({ status: 'QUALIFICATION' });
  };

  const completeQualification = (newMatches: Match[]) => {
    updateTournament({ 
      matches: [...tournament.matches, ...newMatches],
      status: 'ACTIVE'
    });
  };

  if (tournament.status === 'QUALIFICATION') {
    return <QualificationStep tournament={tournament} onComplete={completeQualification} />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#020617] p-6 rounded-3xl shadow-xl border border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 via-transparent to-red-900/10 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 text-white">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase italic tracking-tighter leading-none">{tournament.name}</h2>
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mt-1">Format : Poules + Phases Finales</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-black uppercase ${!allGroupsFinished ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-white/5 border-white/10 text-white/40'}`}>
              <List className="w-3 h-3" /> Poules
            </div>
            <div className="w-4 h-0.5 bg-white/10"></div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-black uppercase ${allGroupsFinished && knockoutMatches.length === 0 ? 'bg-yellow-600 border-yellow-500 text-white shadow-lg animate-pulse' : (knockoutMatches.length > 0 ? 'bg-red-600 border-red-500 text-white' : 'bg-white/5 border-white/10 text-white/40')}`}>
              <Trophy className="w-3 h-3" /> Phases Finales
            </div>
          </div>

          {allGroupsFinished && knockoutMatches.length === 0 && (
            <button 
              onClick={startQualification}
              className="bg-white text-[#0a0f1d] px-6 py-3 rounded-2xl font-black uppercase italic tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
            >
              Qualifiés <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100 sticky top-[72px] z-40 no-print">
        <button onClick={() => setActiveTab('matches')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-black transition text-xs uppercase tracking-widest ${activeTab === 'matches' ? 'bg-[#0a0f1d] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}><Calendar className="w-4 h-4" /> Calendrier</button>
        {tournament.type === TournamentType.GROUPS && <button onClick={() => setActiveTab('standings')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-black transition text-xs uppercase tracking-widest ${activeTab === 'standings' ? 'bg-[#0a0f1d] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}><List className="w-4 h-4" /> Classements</button>}
        <button onClick={() => setActiveTab('stats')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-black transition text-xs uppercase tracking-widest ${activeTab === 'stats' ? 'bg-[#0a0f1d] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}><BarChart3 className="w-4 h-4" /> Statistiques</button>
      </div>

      <div className="min-h-[500px]">
        {activeTab === 'matches' && (
          <div className="space-y-12">
            {groupMatches.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black uppercase italic text-slate-800 border-l-4 border-blue-600 pl-4">Matchs de Poules</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{groupMatches.filter(m => m.status === MatchStatus.FINISHED).length}/{groupMatches.length} Terminés</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupMatches.map(m => (
                    <MatchCard key={m.id} match={m} getTeam={getTeam} onUpdate={() => setSelectedMatch(m)} onBet={() => setBettingMatch(m)} />
                  ))}
                </div>
              </div>
            )}

            {knockoutMatches.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black uppercase italic text-red-600 border-l-4 border-red-600 pl-4">Phases Finales</h3>
                  <div className="w-24 h-1 bg-red-600 rounded-full"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {knockoutMatches.map(m => (
                    <MatchCard key={m.id} match={m} getTeam={getTeam} onUpdate={() => setSelectedMatch(m)} onBet={() => setBettingMatch(m)} isLarge />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'standings' && <Standings tournament={tournament} />}
        {activeTab === 'stats' && <Stats tournament={tournament} />}
      </div>

      {selectedMatch && <MatchUpdateModal match={selectedMatch} teams={tournament.teams} onClose={() => setSelectedMatch(null)} onSave={handleMatchUpdate} />}
      {bettingMatch && <BettingModal match={bettingMatch} teamA={getTeam(bettingMatch.teamAId)!} teamB={getTeam(bettingMatch.teamBId)!} onClose={() => setBettingMatch(null)} onSave={(bet) => updateTournament({ matches: tournament.matches.map(m => m.id === bettingMatch.id ? { ...m, bet } : m) })} />}
    </div>
  );
};

const MatchCard: React.FC<{ 
  match: Match; 
  getTeam: (id: string) => Team | undefined; 
  onUpdate: () => void;
  onBet: () => void;
  isLarge?: boolean;
}> = ({ match, getTeam, onUpdate, onBet, isLarge }) => {
  const teamA = getTeam(match.teamAId);
  const teamB = getTeam(match.teamBId);
  const isPending = match.teamAId.startsWith('WINNER_') || match.teamBId.startsWith('WINNER_');
  const hasPenalties = match.status === MatchStatus.FINISHED && match.penaltiesA !== undefined && match.penaltiesB !== undefined;

  return (
    <div className={`bg-white rounded-[32px] shadow-sm border transition-all ${match.status === MatchStatus.FINISHED ? (match.isKnockout ? 'border-red-200' : 'border-blue-200 opacity-90') : 'border-slate-200 hover:shadow-xl'} overflow-hidden flex flex-col ${isLarge ? 'md:col-span-1 shadow-md' : ''}`}>
      <div className={`px-5 py-3 border-b flex justify-between items-center ${match.isKnockout ? 'bg-[#020617] text-white' : 'bg-slate-50'}`}>
        <div className="flex items-center gap-3">
          {match.isKnockout && <Trophy className="w-3 h-3 text-red-600" />}
          <span className={`text-[10px] font-black uppercase tracking-widest ${match.isKnockout ? 'text-white' : 'text-slate-400'}`}>
            {match.title || match.round || `Groupe ${match.group}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-[9px] font-black opacity-60 uppercase">{match.date || 'À définir'}</span>
           <span className="text-[9px] font-black opacity-60 uppercase">{match.time}</span>
        </div>
      </div>

      <div className="p-8 flex-1">
        {match.location && (
          <div className="flex items-center justify-center gap-1 mb-6">
            <MapPin className="w-3 h-3 text-red-600" />
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{match.location}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 text-center space-y-3">
            <div className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center font-black text-2xl transition-all ${isPending ? 'bg-slate-100 text-slate-300' : (match.isKnockout ? 'bg-red-700 text-white ring-4 ring-red-100 shadow-lg' : 'bg-blue-800 text-white')}`}>
              {teamA?.name[0] || '?'}
            </div>
            <p className="text-[11px] font-black uppercase truncate max-w-[100px] mx-auto">{teamA?.name || "À venir"}</p>
          </div>

          <div className="flex flex-col items-center">
             <div className="flex items-center gap-5">
               <span className={`text-4xl font-black ${match.status === MatchStatus.FINISHED ? (match.isKnockout ? 'text-red-700' : 'text-blue-900') : 'text-slate-200'}`}>
                 {match.status === MatchStatus.FINISHED ? match.scoreA : '-'}
               </span>
               <div className="flex flex-col items-center gap-1">
                 <span className="text-slate-200 text-xs font-black italic">VS</span>
                 {match.isKnockout && <div className="w-8 h-0.5 bg-red-600 rounded-full animate-pulse"></div>}
               </div>
               <span className={`text-4xl font-black ${match.status === MatchStatus.FINISHED ? (match.isKnockout ? 'text-red-700' : 'text-blue-900') : 'text-slate-200'}`}>
                 {match.status === MatchStatus.FINISHED ? match.scoreB : '-'}
               </span>
             </div>
             
             {hasPenalties && (
                <div className="mt-3 flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-100">
                  <Swords className="w-3 h-3 text-amber-600" />
                  <span className="text-[9px] font-black text-amber-700 uppercase tracking-tighter">
                    TAB: {match.penaltiesA} - {match.penaltiesB}
                  </span>
                </div>
             )}
          </div>

          <div className="flex-1 text-center space-y-3">
            <div className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center font-black text-2xl transition-all ${isPending ? 'bg-slate-100 text-slate-300' : (match.isKnockout ? 'bg-red-700 text-white ring-4 ring-red-100 shadow-lg' : 'bg-blue-800 text-white')}`}>
              {teamB?.name[0] || '?'}
            </div>
            <p className="text-[11px] font-black uppercase truncate max-w-[100px] mx-auto">{teamB?.name || "À venir"}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t">
        <button onClick={onBet} disabled={isPending} className={`py-4 text-[9px] font-black uppercase tracking-widest border-r transition ${isPending ? 'opacity-20 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-50'}`}>
          <Wallet className="w-4 h-4 mx-auto mb-1" /> Paris
        </button>
        <button onClick={onUpdate} disabled={isPending} className={`py-4 text-[9px] font-black uppercase tracking-widest transition shadow-inner ${isPending ? 'opacity-20 cursor-not-allowed' : (match.isKnockout ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-blue-800 text-white hover:bg-blue-900')}`}>
          {match.status === MatchStatus.FINISHED ? 'Modifier Score' : 'Saisir Résultat'}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
