import React from 'react';
import { Tournament, Team, TournamentType } from '../types';

interface Props {
  tournament: Tournament;
}

const sortTeams = (list: Team[]) =>
  [...list].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const diffA = a.goalsFor - a.goalsAgainst;
    const diffB = b.goalsFor - b.goalsAgainst;
    if (diffB !== diffA) return diffB - diffA;
    return b.goalsFor - a.goalsFor;
  });

const Standings: React.FC<Props> = ({ tournament }) => {
  const sortedTeams = sortTeams(tournament.teams);

  if (tournament.type === TournamentType.GROUPS) {
    const groupNames = (Array.from(new Set(tournament.matches.map(m => m.group).filter(Boolean))) as string[]).sort();
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {groupNames.map(groupName => {
            const groupTeamIds = new Set(
              tournament.matches
                .filter(m => m.group === groupName)
                .flatMap(m => [m.teamAId, m.teamBId])
            );
            const groupTeams = sortedTeams.filter(t => groupTeamIds.has(t.id));
            return (
              <div key={groupName} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Groupe {groupName}</h3>
                  <span className="text-xs text-slate-500">Top 2 qualifiés</span>
                </div>
                <Table teams={groupTeams} highlightTopTwo />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-900">Classement général</h3>
      </div>
      <Table teams={sortedTeams} />
    </div>
  );
};

const Table: React.FC<{ teams: Team[]; highlightTopTwo?: boolean }> = ({ teams, highlightTopTwo }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50 text-slate-500 font-semibold text-xs border-b border-slate-200">
        <tr>
          <th className="px-4 py-3 w-10">#</th>
          <th className="px-3 py-3">Équipe</th>
          <th className="px-2.5 py-3 text-right">J</th>
          <th className="px-2.5 py-3 text-right">G</th>
          <th className="px-2.5 py-3 text-right">N</th>
          <th className="px-2.5 py-3 text-right">P</th>
          <th className="px-2.5 py-3 text-right hidden sm:table-cell">BP</th>
          <th className="px-2.5 py-3 text-right hidden sm:table-cell">BC</th>
          <th className="px-2.5 py-3 text-right">Diff</th>
          <th className="px-4 py-3 text-right text-slate-900">Pts</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {teams.map((team, idx) => {
          const diff = team.goalsFor - team.goalsAgainst;
          const isQualifiedSlot = highlightTopTwo && idx < 2;
          return (
            <tr key={team.id} className="hover:bg-slate-50/70 transition-colors">
              <td className="px-4 py-3 font-mono-num text-xs font-bold">
                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md ${isQualifiedSlot ? 'bg-emerald-50 text-emerald-700' : 'text-slate-400'}`}>
                  {idx + 1}
                </span>
              </td>
              <td className="px-3 py-3 font-semibold text-slate-900 text-sm whitespace-nowrap">{team.name}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-slate-600">{team.played}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-emerald-700 font-semibold">{team.won}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-slate-500">{team.drawn}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-red-600">{team.lost}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-slate-500 hidden sm:table-cell">{team.goalsFor}</td>
              <td className="px-2.5 py-3 text-right font-mono-num text-slate-500 hidden sm:table-cell">{team.goalsAgainst}</td>
              <td className={`px-2.5 py-3 text-right font-mono-num font-semibold ${diff > 0 ? 'text-emerald-700' : diff < 0 ? 'text-red-600' : 'text-slate-500'}`}>
                {diff > 0 ? `+${diff}` : diff}
              </td>
              <td className="px-4 py-3 text-right font-mono-num font-bold text-slate-900 text-base">{team.points}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default Standings;
