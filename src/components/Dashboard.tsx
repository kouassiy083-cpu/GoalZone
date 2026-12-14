import React, { useState } from 'react';
import { Tournament, Match, Team, MatchStatus, TournamentType } from '../types';
import { getWinnerId, recomputeTournamentStats, simulateMatchScore } from '../utils/tournamentLogic';
import Standings from './Standings';
import Stats from './Stats';
import MatchUpdateModal from './MatchUpdateModal';
import BettingModal from './BettingModal';
import QualificationStep from './QualificationStep';
import {
  Calendar,
  Trophy,
  List,
  BarChart3,
  ChevronRight,
  Wallet,
  Users,
  Search,
  Zap,
  FileText,
  Swords,
  Check,
  ClipboardList,
  Printer,
  Clock,
  MapPin
} from 'lucide-react';

interface Props {
  tournament: Tournament;
  updateTournament: (updates: Partial<Tournament>) => void;
  onOpenReport?: () => void;
}

const Dashboard: React.FC<Props> = ({ tournament, updateTournament, onOpenReport }) => {
  const [activeTab, setActiveTab] = useState<'matches' | 'program' | 'standings' | 'teams' | 'stats'>('matches');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [bettingMatch, setBettingMatch] = useState<Match | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'FINISHED'>('ALL');
  const [programScope, setProgramScope] = useState<'PLANNED' | 'ALL_UPCOMING'>('ALL_UPCOMING');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(tournament.teams[0]?.id || '');
  const [savedBanner, setSavedBanner] = useState('');

  const groupMatches = tournament.matches.filter(m => !m.isKnockout);
  const knockoutMatches = tournament.matches.filter(m => m.isKnockout);
  const allGroupsFinished = groupMatches.length > 0 && groupMatches.every(m => m.status === MatchStatus.FINISHED);
  const allMatchesFinished = tournament.matches.length > 0 && tournament.matches.every(m => m.status === MatchStatus.FINISHED);
  const finishedMatchesCount = tournament.matches.filter(m => m.status === MatchStatus.FINISHED).length;
  const totalGoals = tournament.matches.reduce((acc, m) => acc + (m.status === MatchStatus.FINISHED ? m.scoreA + m.scoreB : 0), 0);
  const groupNames = (Array.from(new Set(groupMatches.map(m => m.group).filter(Boolean))) as string[]).sort();

  const getTeam = (id: string): Team | undefined => {
    if (id.startsWith('WINNER_')) return { id, name: 'Vainqueur précédent', players: [] } as any;
    if (id === 'BYE') return { id, name: 'Exempt', players: [] } as any;
    if (id === 'NONE') return { id, name: 'À déterminer', players: [] } as any;
    return tournament.teams.find(t => t.id === id);
  };

  const handleMatchUpdate = (matchId: string, updates: Partial<Match>) => {
    let updatedMatches = tournament.matches.map(m => (m.id === matchId ? { ...m, ...updates } : m));

    if (updates.status === MatchStatus.FINISHED) {
      const finishedMatch = updatedMatches.find(m => m.id === matchId);
      if (finishedMatch && finishedMatch.isKnockout) {
        const winnerId = getWinnerId({
          teamAId: finishedMatch.teamAId,
          teamBId: finishedMatch.teamBId,
          scoreA: updates.scoreA ?? finishedMatch.scoreA,
          scoreB: updates.scoreB ?? finishedMatch.scoreB,
          penaltiesA: updates.penaltiesA ?? finishedMatch.penaltiesA,
          penaltiesB: updates.penaltiesB ?? finishedMatch.penaltiesB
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

    const recomputedTeams = recomputeTournamentStats(tournament.teams, updatedMatches);
    const isEntireTournamentFinished =
      updatedMatches.length > 0 &&
      updatedMatches.every(m => m.status === MatchStatus.FINISHED) &&
      (tournament.type === TournamentType.KNOCKOUT || knockoutMatches.length > 0);

    updateTournament({
      matches: updatedMatches,
      teams: recomputedTeams,
      status: isEntireTournamentFinished ? 'FINISHED' : 'ACTIVE'
    });
    setSelectedMatch(null);
  };

  const handleSimulateScheduledGroups = () => {
    const updatedMatches = tournament.matches.map(m => {
      if (m.isKnockout || m.status === MatchStatus.FINISHED) return m;
      const { scoreA, scoreB } = simulateMatchScore();
      return {
        ...m,
        scoreA,
        scoreB,
        status: MatchStatus.FINISHED
      };
    });
    const recomputedTeams = recomputeTournamentStats(tournament.teams, updatedMatches);
    updateTournament({
      matches: updatedMatches,
      teams: recomputedTeams,
      status: 'ACTIVE'
    });
  };

  const handleRenameTeam = (teamId: string, newName: string) => {
    const updatedTeams = tournament.teams.map(t => (t.id === teamId ? { ...t, name: newName } : t));
    updateTournament({ teams: updatedTeams });
  };

  const handleRenamePlayer = (teamId: string, playerId: string, newName: string) => {
    const updatedTeams = tournament.teams.map(t => {
      if (t.id !== teamId) return t;
      return {
        ...t,
        players: t.players.map(p => (p.id === playerId ? { ...p, name: newName } : p))
      };
    });
    updateTournament({ teams: updatedTeams });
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

  const filterMatch = (m: Match) => {
    if (statusFilter === 'SCHEDULED' && m.status !== MatchStatus.SCHEDULED) return false;
    if (statusFilter === 'FINISHED' && m.status !== MatchStatus.FINISHED) return false;
    if (groupFilter !== 'ALL' && !m.isKnockout && m.group !== groupFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const teamAName = (getTeam(m.teamAId)?.name || '').toLowerCase();
      const teamBName = (getTeam(m.teamBId)?.name || '').toLowerCase();
      const loc = (m.location || '').toLowerCase();
      const title = (m.title || m.round || '').toLowerCase();
      if (!teamAName.includes(q) && !teamBName.includes(q) && !loc.includes(q) && !title.includes(q)) {
        return false;
      }
    }
    return true;
  };

  const filteredGroupMatches = groupMatches.filter(filterMatch);
  const filteredKnockoutMatches = knockoutMatches.filter(filterMatch);
  const activeTeam = tournament.teams.find(t => t.id === selectedTeamId) || tournament.teams[0];

  return (
    <div className="space-y-6">
      {/* En-tête du tournoi */}
      <div className="bg-[#0B1120] text-white p-6 sm:p-8 rounded-2xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{tournament.type === TournamentType.GROUPS ? 'Poules et phases finales' : 'Élimination directe'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{tournament.teams.length} équipes</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{finishedMatchesCount}/{tournament.matches.length} matchs joués</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{totalGoals} buts</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{tournament.name}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {tournament.type === TournamentType.GROUPS && !allGroupsFinished && (
              <button
                type="button"
                onClick={handleSimulateScheduledGroups}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400" /> Simuler les poules
              </button>
            )}

            {tournament.type === TournamentType.GROUPS && allGroupsFinished && knockoutMatches.length === 0 && (
              <button
                type="button"
                onClick={startQualification}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                Qualifier les équipes <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {allMatchesFinished && (tournament.type === TournamentType.KNOCKOUT || knockoutMatches.length > 0) && (
              <button
                type="button"
                onClick={() => (onOpenReport ? onOpenReport() : updateTournament({ status: 'FINISHED' }))}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" /> Voir le rapport final
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation par onglets */}
      <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 overflow-x-auto no-print">
        <button
          type="button"
          onClick={() => setActiveTab('matches')}
          className={`flex-1 min-w-[105px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'matches' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" /> Calendrier
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('program')}
          className={`flex-1 min-w-[105px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'program' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <ClipboardList className="w-4 h-4" /> Programme
        </button>
        {tournament.type === TournamentType.GROUPS && (
          <button
            type="button"
            onClick={() => setActiveTab('standings')}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'standings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <List className="w-4 h-4" /> Classements
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('teams')}
          className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'teams' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" /> Équipes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'stats' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Statistiques
        </button>
      </div>

      {/* Contenu */}
      <div className="min-h-[420px]">
        {activeTab === 'matches' && (
          <div className="space-y-8">
            {/* Barre de recherche & filtres */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une équipe, un stade ou un tour..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {(
                    [
                      { id: 'ALL', label: 'Tous' },
                      { id: 'SCHEDULED', label: 'À jouer' },
                      { id: 'FINISHED', label: 'Terminés' }
                    ] as const
                  ).map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        statusFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {groupNames.length > 0 && (
                  <select
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600"
                  >
                    <option value="ALL">Toutes les poules</option>
                    {groupNames.map(g => (
                      <option key={g} value={g}>Groupe {g}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {filteredKnockoutMatches.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-red-600" /> Phases finales
                  </h3>
                  <span className="text-xs text-slate-500 font-mono-num">
                    {filteredKnockoutMatches.filter(m => m.status === MatchStatus.FINISHED).length}/{filteredKnockoutMatches.length} terminés
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredKnockoutMatches.map(m => (
                    <MatchCard
                      key={m.id}
                      match={m}
                      getTeam={getTeam}
                      onUpdate={() => setSelectedMatch(m)}
                      onBet={() => setBettingMatch(m)}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredGroupMatches.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Matchs de poules</h3>
                  <span className="text-xs text-slate-500 font-mono-num">
                    {filteredGroupMatches.filter(m => m.status === MatchStatus.FINISHED).length}/{filteredGroupMatches.length} terminés
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredGroupMatches.map(m => (
                    <MatchCard
                      key={m.id}
                      match={m}
                      getTeam={getTeam}
                      onUpdate={() => setSelectedMatch(m)}
                      onBet={() => setBettingMatch(m)}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredGroupMatches.length === 0 && filteredKnockoutMatches.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <p className="text-sm text-slate-500">Aucun match ne correspond à vos filtres.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'program' && (
          <ProgramList
            matches={tournament.matches}
            groupNames={groupNames}
            getTeam={getTeam}
            programScope={programScope}
            setProgramScope={setProgramScope}
            groupFilter={groupFilter}
            setGroupFilter={setGroupFilter}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onEditMatch={(m) => setSelectedMatch(m)}
          />
        )}

        {activeTab === 'standings' && <Standings tournament={tournament} />}

        {activeTab === 'teams' && activeTeam && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">Équipes ({tournament.teams.length})</h3>
              </div>
              {tournament.teams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between transition-colors cursor-pointer ${
                    activeTeam.id === team.id ? 'bg-emerald-50 text-emerald-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="text-sm truncate pr-2">{team.name}</span>
                  <span className="text-xs font-mono-num text-slate-500 shrink-0">{team.points} pts</span>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nom de l'équipe</label>
                  <input
                    type="text"
                    value={activeTeam.name}
                    onChange={(e) => handleRenameTeam(activeTeam.id, e.target.value)}
                    onBlur={() => {
                      setSavedBanner('Modifications enregistrées.');
                      setTimeout(() => setSavedBanner(''), 2000);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-lg text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600 font-mono-num shrink-0 pt-4 sm:pt-0">
                  <span>{activeTeam.played} J</span>
                  <span>·</span>
                  <span>{activeTeam.goalsFor} BP</span>
                  <span>·</span>
                  <span>{activeTeam.goalsAgainst} BC</span>
                </div>
              </div>

              {savedBanner && (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <Check className="w-3.5 h-3.5" /> {savedBanner}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-semibold text-xs border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 w-10">#</th>
                      <th className="px-3 py-2.5">Joueur</th>
                      <th className="px-3 py-2.5 text-right">Buts</th>
                      <th className="px-3 py-2.5 text-right">Passes</th>
                      <th className="px-3 py-2.5 text-right">Cartons</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeTeam.players.map((player, idx) => (
                      <tr key={player.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2 font-mono-num text-xs text-slate-400">{idx + 1}</td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={player.name}
                            onChange={(e) => handleRenamePlayer(activeTeam.id, player.id, e.target.value)}
                            className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-emerald-600 focus:bg-white rounded-lg px-2 py-1 text-sm font-medium text-slate-900 outline-none"
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num font-semibold text-slate-900">{player.goals}</td>
                        <td className="px-3 py-2 text-right font-mono-num text-slate-600">{player.assists}</td>
                        <td className="px-3 py-2 text-right font-mono-num text-xs text-slate-500">
                          {player.yellowCards}J / {player.blueCards}B / {player.redCards}R
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && <Stats tournament={tournament} />}
      </div>

      {selectedMatch && (
        <MatchUpdateModal
          match={selectedMatch}
          teams={tournament.teams}
          onClose={() => setSelectedMatch(null)}
          onSave={handleMatchUpdate}
        />
      )}

      {bettingMatch && (
        <BettingModal
          match={bettingMatch}
          teamA={getTeam(bettingMatch.teamAId)!}
          teamB={getTeam(bettingMatch.teamBId)!}
          onClose={() => setBettingMatch(null)}
          onSave={(bet) =>
            updateTournament({
              matches: tournament.matches.map(m => (m.id === bettingMatch.id ? { ...m, bet } : m))
            })
          }
        />
      )}
    </div>
  );
};

const MatchCard: React.FC<{
  match: Match;
  getTeam: (id: string) => Team | undefined;
  onUpdate: () => void;
  onBet: () => void;
}> = ({ match, getTeam, onUpdate, onBet }) => {
  const teamA = getTeam(match.teamAId);
  const teamB = getTeam(match.teamBId);
  const isPending =
    match.teamAId.startsWith('WINNER_') ||
    match.teamBId.startsWith('WINNER_') ||
    match.teamAId === 'BYE' ||
    match.teamBId === 'BYE';
  const isFinished = match.status === MatchStatus.FINISHED;
  const hasPenalties = isFinished && match.penaltiesA !== undefined && match.penaltiesB !== undefined;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
      {/* Ligne supérieure sobre */}
      <div className={`px-5 py-3 border-b flex items-center justify-between gap-2 text-xs ${match.isKnockout ? 'bg-[#0B1120] text-slate-200 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
        <div className="flex items-center gap-2 min-w-0 truncate">
          <span className={`font-semibold truncate ${match.isKnockout ? 'text-white' : 'text-slate-700'}`}>
            {match.title || match.round || `Groupe ${match.group}`}
          </span>
          {match.location && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{match.location}</span>
            </>
          )}
        </div>
        <span className="font-mono-num shrink-0">
          {match.date ? match.date : 'Date libre'}{match.time ? ` · ${match.time}` : ''}
        </span>
      </div>

      {/* Corps du match */}
      <div className="p-6 flex-1 flex flex-col justify-center gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold truncate ${isPending ? 'text-slate-400' : 'text-slate-900'}`}>
              {teamA?.name || 'À venir'}
            </p>
          </div>

          <div className="flex flex-col items-center shrink-0 px-2">
            <div className="flex items-center gap-2.5 font-mono-num">
              <span className={`text-2xl font-bold w-7 text-center ${isFinished ? 'text-slate-900' : 'text-slate-300'}`}>
                {isFinished ? match.scoreA : '-'}
              </span>
              <span className="text-xs font-semibold text-slate-300">:</span>
              <span className={`text-2xl font-bold w-7 text-center ${isFinished ? 'text-slate-900' : 'text-slate-300'}`}>
                {isFinished ? match.scoreB : '-'}
              </span>
            </div>
            {hasPenalties && (
              <div className="mt-1 flex items-center gap-1 text-[11px] font-mono-num font-semibold text-amber-700">
                <Swords className="w-3 h-3" /> TAB {match.penaltiesA}-{match.penaltiesB}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 text-right">
            <p className={`text-sm font-bold truncate ${isPending ? 'text-slate-400' : 'text-slate-900'}`}>
              {teamB?.name || 'À venir'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            {isFinished ? 'Terminé' : 'À jouer'}
            {match.bet ? ` · Pari ${match.bet.totalPot.toLocaleString()} F` : ''}
          </span>
          {match.events.length > 0 && (
            <span className="font-mono-num">{match.events.length} événement(s)</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/50">
        <button
          type="button"
          onClick={onBet}
          disabled={isPending}
          className="py-2.5 px-3 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed border-r border-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5" /> Paris
        </button>
        <button
          type="button"
          onClick={onUpdate}
          disabled={isPending}
          className={`py-2.5 px-3 text-xs font-semibold transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isFinished
              ? 'text-slate-700 hover:bg-slate-100'
              : 'text-emerald-700 hover:bg-emerald-50'
          }`}
        >
          {isFinished ? 'Modifier score' : 'Score / Planifier'}
        </button>
      </div>
    </div>
  );
};

const formatDateFr = (isoDate: string): string => {
  if (!isoDate) return 'Date à définir';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(parsed);
};

const ProgramList: React.FC<{
  matches: Match[];
  groupNames: string[];
  getTeam: (id: string) => Team | undefined;
  programScope: 'PLANNED' | 'ALL_UPCOMING';
  setProgramScope: (scope: 'PLANNED' | 'ALL_UPCOMING') => void;
  groupFilter: string;
  setGroupFilter: (g: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onEditMatch: (match: Match) => void;
}> = ({
  matches,
  groupNames,
  getTeam,
  programScope,
  setProgramScope,
  groupFilter,
  setGroupFilter,
  searchQuery,
  setSearchQuery,
  onEditMatch
}) => {
  const upcomingMatches = matches.filter(
    m =>
      m.status === MatchStatus.SCHEDULED &&
      m.teamAId !== 'BYE' &&
      m.teamBId !== 'BYE'
  );

  const plannedCount = upcomingMatches.filter(m => Boolean(m.date || m.time)).length;

  const filtered = upcomingMatches
    .filter(m => {
      if (programScope === 'PLANNED' && !m.date && !m.time) return false;
      if (groupFilter !== 'ALL' && !m.isKnockout && m.group !== groupFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const teamAName = (getTeam(m.teamAId)?.name || '').toLowerCase();
        const teamBName = (getTeam(m.teamBId)?.name || '').toLowerCase();
        const loc = (m.location || '').toLowerCase();
        const title = (m.title || m.round || '').toLowerCase();
        if (!teamAName.includes(q) && !teamBName.includes(q) && !loc.includes(q) && !title.includes(q)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      const dateA = a.date || '9999-99-99';
      const dateB = b.date || '9999-99-99';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      const timeA = a.time || '99:99';
      const timeB = b.time || '99:99';
      return timeA.localeCompare(timeB);
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Programme des matchs à jouer</h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {plannedCount} match(s) planifié(s) · {upcomingMatches.length} match(s) restant(s) au total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setProgramScope('ALL_UPCOMING')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                programScope === 'ALL_UPCOMING' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tous à jouer
            </button>
            <button
              type="button"
              onClick={() => setProgramScope('PLANNED')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                programScope === 'PLANNED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Planifiés ({plannedCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimer le programme
          </button>
        </div>
      </div>

      {/* Filtres recherche et poule */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 no-print">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer par équipe, terrain ou tour..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
        </div>

        {groupNames.length > 0 && (
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="ALL">Toutes les poules</option>
            {groupNames.map(g => (
              <option key={g} value={g}>Groupe {g}</option>
            ))}
          </select>
        )}
      </div>

      {/* Liste structurée du programme */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Date & heure</th>
                  <th className="px-4 py-3.5">Compétition</th>
                  <th className="px-4 py-3.5">Affiche</th>
                  <th className="px-4 py-3.5">Terrain</th>
                  <th className="px-5 py-3.5 text-right no-print">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((match) => {
                  const teamA = getTeam(match.teamAId);
                  const teamB = getTeam(match.teamBId);
                  const isPending =
                    match.teamAId.startsWith('WINNER_') || match.teamBId.startsWith('WINNER_');
                  return (
                    <tr key={match.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-mono-num text-xs font-semibold text-slate-900">
                          {formatDateFr(match.date)}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-num flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {match.time ? match.time : 'Heure à définir'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${match.isKnockout ? 'text-red-700' : 'text-slate-700'}`}>
                          {match.title || match.round || `Groupe ${match.group}`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <span className={isPending ? 'text-slate-400 font-medium' : ''}>
                            {teamA?.name || 'À venir'}
                          </span>
                          <span className="text-xs font-normal text-slate-400">vs</span>
                          <span className={isPending ? 'text-slate-400 font-medium' : ''}>
                            {teamB?.name || 'À venir'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {match.location || 'À définir'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap no-print">
                        <button
                          type="button"
                          onClick={() => onEditMatch(match)}
                          disabled={isPending}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          Planifier / Score
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700">
              {programScope === 'PLANNED'
                ? 'Aucun match n’a encore de date ou d’heure planifiée.'
                : 'Tous les matchs sont terminés.'}
            </p>
            {programScope === 'PLANNED' && upcomingMatches.length > 0 && (
              <button
                type="button"
                onClick={() => setProgramScope('ALL_UPCOMING')}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Afficher tous les matchs à jouer ({upcomingMatches.length})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
