import React from 'react';
import { Tournament, Player, Team } from '../types';
import { CARD_WEIGHTS } from '../constants';
import { Target, Users, Heart, Award } from 'lucide-react';

interface Props {
  tournament: Tournament;
}

const Stats: React.FC<Props> = ({ tournament }) => {
  const allPlayers: { player: Player; team: Team }[] = tournament.teams.flatMap(t =>
    t.players.map(p => ({ player: p, team: t }))
  );

  const topScorers = [...allPlayers]
    .filter(p => p.player.goals > 0)
    .sort((a, b) => b.player.goals - a.player.goals)
    .slice(0, 10);

  const topAssisters = [...allPlayers]
    .filter(p => p.player.assists > 0)
    .sort((a, b) => b.player.assists - a.player.assists)
    .slice(0, 10);

  const fairPlayTeams = [...tournament.teams].map(team => {
    const cardsPoints = team.players.reduce((acc, p) => {
      return acc + (p.yellowCards * CARD_WEIGHTS.YELLOW) + (p.blueCards * CARD_WEIGHTS.BLUE) + (p.redCards * CARD_WEIGHTS.RED);
    }, 0);
    return { team, points: cardsPoints };
  }).sort((a, b) => a.points - b.points);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Buteurs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Meilleurs buteurs</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {topScorers.map((item, idx) => (
            <div key={item.player.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono-num font-bold text-slate-400 w-5">{idx + 1}.</span>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">{item.player.name}</p>
                  <p className="text-xs text-slate-500 truncate">{item.team.name}</p>
                </div>
              </div>
              <div className="text-lg font-mono-num font-bold text-red-600 pl-3">{item.player.goals}</div>
            </div>
          ))}
          {topScorers.length === 0 && (
            <p className="p-8 text-center text-slate-500 text-sm">Aucun but enregistré pour le moment.</p>
          )}
        </div>
      </div>

      {/* Passeurs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Meilleurs passeurs</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {topAssisters.map((item, idx) => (
            <div key={item.player.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono-num font-bold text-slate-400 w-5">{idx + 1}.</span>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">{item.player.name}</p>
                  <p className="text-xs text-slate-500 truncate">{item.team.name}</p>
                </div>
              </div>
              <div className="text-lg font-mono-num font-bold text-emerald-600 pl-3">{item.player.assists}</div>
            </div>
          ))}
          {topAssisters.length === 0 && (
            <p className="p-8 text-center text-slate-500 text-sm">Aucune passe décisive enregistrée.</p>
          )}
        </div>
      </div>

      {/* Fair-Play */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Heart className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Classement Fair-Play</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {fairPlayTeams.map((item, idx) => (
            <div key={item.team.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono-num font-bold shrink-0 ${idx === 0 ? 'bg-amber-50 border border-amber-200 text-amber-700' : 'bg-slate-50 text-slate-500'}`}>
                  {idx === 0 ? <Award className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">{item.team.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{item.points} pt(s) malus</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <CardCount color="bg-amber-400 text-slate-950" label="Jaunes" count={item.team.players.reduce((a, p) => a + p.yellowCards, 0)} />
                <CardCount color="bg-blue-600 text-white" label="Bleus" count={item.team.players.reduce((a, p) => a + p.blueCards, 0)} />
                <CardCount color="bg-red-600 text-white" label="Rouges" count={item.team.players.reduce((a, p) => a + p.redCards, 0)} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CardCount: React.FC<{ color: string; label: string; count: number }> = ({ color, label, count }) => (
  <div
    title={label}
    className={`w-6 h-7 rounded ${color} flex items-center justify-center text-[11px] font-mono-num font-bold`}
  >
    {count}
  </div>
);

export default Stats;
