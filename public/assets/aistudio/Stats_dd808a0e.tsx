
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Scorers */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <div className="bg-rose-100 p-2 rounded-lg text-rose-600"><Target className="w-5 h-5" /></div>
          <h3 className="font-black uppercase text-slate-800 italic">Meilleurs Buteurs</h3>
        </div>
        <div className="divide-y">
          {topScorers.map((item, idx) => (
            <div key={item.player.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-slate-300">#0{idx+1}</span>
                <div>
                  <p className="font-bold text-sm text-slate-800">{item.player.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.team.name}</p>
                </div>
              </div>
              <div className="text-xl font-black text-rose-500">{item.player.goals}</div>
            </div>
          ))}
          {topScorers.length === 0 && <p className="p-10 text-center text-slate-400 italic text-sm">Aucun but marqué</p>}
        </div>
      </div>

      {/* Assisters */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600"><Users className="w-5 h-5" /></div>
          <h3 className="font-black uppercase text-slate-800 italic">Meilleurs Passeurs</h3>
        </div>
        <div className="divide-y">
          {topAssisters.map((item, idx) => (
            <div key={item.player.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-slate-300">#0{idx+1}</span>
                <div>
                  <p className="font-bold text-sm text-slate-800">{item.player.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.team.name}</p>
                </div>
              </div>
              <div className="text-xl font-black text-emerald-500">{item.player.assists}</div>
            </div>
          ))}
          {topAssisters.length === 0 && <p className="p-10 text-center text-slate-400 italic text-sm">Aucune passe décisive</p>}
        </div>
      </div>

      {/* Fair Play */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Heart className="w-5 h-5" /></div>
          <h3 className="font-black uppercase text-slate-800 italic">Fair-Play (Moins de fautes)</h3>
        </div>
        <div className="divide-y">
          {fairPlayTeams.map((item, idx) => (
            <div key={item.team.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border ${idx === 0 ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-slate-50 text-slate-400'}`}>
                   {idx === 0 ? <Award className="w-4 h-4" /> : idx + 1}
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-800">{item.team.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Points Malus: {item.points}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <StatCard color="bg-yellow-400" count={item.team.players.reduce((a, p) => a + p.yellowCards, 0)} />
                <StatCard color="bg-blue-500" count={item.team.players.reduce((a, p) => a + p.blueCards, 0)} />
                <StatCard color="bg-red-500" count={item.team.players.reduce((a, p) => a + p.redCards, 0)} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ color: string; count: number }> = ({ color, count }) => (
  <div className={`w-6 h-8 rounded-sm ${color} flex items-center justify-center text-[10px] font-black text-white shadow-sm`}>
    {count}
  </div>
);

export default Stats;
