
import React from 'react';
import { Tournament, Team, TournamentType } from '../types';

interface Props {
  tournament: Tournament;
}

const Standings: React.FC<Props> = ({ tournament }) => {
  const sortedTeams = [...tournament.teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const diffA = a.goalsFor - a.goalsAgainst;
    const diffB = b.goalsFor - b.goalsAgainst;
    if (diffB !== diffA) return diffB - diffA;
    return b.goalsFor - a.goalsFor;
  });

  if (tournament.type === TournamentType.GROUPS) {
    const groupNames = Array.from(new Set(tournament.matches.map(m => m.group).filter(Boolean)));
    return (
      <div className="space-y-12">
        {groupNames.map(groupName => {
          const groupTeamIds = new Set(tournament.matches.filter(m => m.group === groupName).flatMap(m => [m.teamAId, m.teamBId]));
          const groupTeams = sortedTeams.filter(t => groupTeamIds.has(t.id));
          return (
            <div key={groupName} className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b flex items-center justify-between">
                <h3 className="text-lg font-black text-blue-800 uppercase italic tracking-tighter">Groupe {groupName}</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Classement Officiel</span>
              </div>
              <Table teams={groupTeams} />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b">
        <h3 className="text-lg font-black text-blue-800 uppercase italic tracking-tighter">Classement Général</h3>
      </div>
      <Table teams={sortedTeams} />
    </div>
  );
};

const Table: React.FC<{ teams: Team[] }> = ({ teams }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50/50 text-slate-400 font-black uppercase text-[9px] tracking-widest border-b">
        <tr>
          <th className="px-6 py-4 w-12">#</th>
          <th className="px-6 py-4">Équipe</th>
          <th className="px-4 py-4 text-center">J</th>
          <th className="px-4 py-4 text-center">G</th>
          <th className="px-4 py-4 text-center">N</th>
          <th className="px-4 py-4 text-center">P</th>
          <th className="px-4 py-4 text-center">Diff</th>
          <th className="px-6 py-4 text-center bg-blue-50 text-blue-800">Pts</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {teams.map((team, idx) => (
          <tr key={team.id} className="hover:bg-slate-50/50 transition">
            <td className="px-6 py-4 font-black text-slate-300 italic">{idx + 1}</td>
            <td className="px-6 py-4 font-black text-slate-800 uppercase text-xs">{team.name}</td>
            <td className="px-4 py-4 text-center font-bold text-slate-500">{team.played}</td>
            <td className="px-4 py-4 text-center text-blue-700 font-black">{team.won}</td>
            <td className="px-4 py-4 text-center text-slate-400 font-bold">{team.drawn}</td>
            <td className="px-4 py-4 text-center text-red-600 font-bold">{team.lost}</td>
            <td className={`px-4 py-4 text-center font-bold ${team.goalsFor - team.goalsAgainst >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
              {team.goalsFor - team.goalsAgainst > 0 ? `+${team.goalsFor - team.goalsAgainst}` : team.goalsFor - team.goalsAgainst}
            </td>
            <td className="px-6 py-4 text-center bg-blue-50 font-black text-blue-900 text-base">{team.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Standings;
