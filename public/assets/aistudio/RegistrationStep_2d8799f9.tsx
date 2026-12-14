
import React, { useState } from 'react';
import { Tournament, Team, Player, Match } from '../types';
import { PLAYERS_PER_TEAM } from '../constants';
import { generateId, generateMatches } from '../utils/tournamentLogic';
import { Users, UserPlus, Save, ChevronRight, ChevronLeft } from 'lucide-react';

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
    const newTeams = [...teams];
    newTeams[currentTeamIndex].name = name;
    setTeams(newTeams);
  };

  const updatePlayerName = (playerIndex: number, name: string) => {
    const newTeams = [...teams];
    newTeams[currentTeamIndex].players[playerIndex].name = name;
    setTeams(newTeams);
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
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-blue-900 flex items-center gap-2">
            <Users className="w-6 h-6" /> Inscriptions ({currentTeamIndex + 1}/{tournament.teamCount})
          </h2>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Noms des 15 joueurs requis</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-1">Avancement</div>
          <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-700 transition-all duration-500" style={{ width: `${((currentTeamIndex + 1) / tournament.teamCount) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-8 border-t-4 border-blue-800">
        <div className="mb-8">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nom de l'Équipe</label>
          <input type="text" value={currentTeam.name} onChange={(e) => updateTeamName(e.target.value)} className="w-full text-2xl font-black px-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-700 outline-none uppercase italic" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {currentTeam.players.map((player, idx) => (
            <div key={player.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-transparent hover:border-blue-100 transition">
              <span className="w-6 h-6 flex items-center justify-center bg-white rounded-full text-[10px] font-black text-slate-400 border">{idx + 1}</span>
              <input type="text" value={player.name} onChange={(e) => updatePlayerName(idx, e.target.value)} className="flex-1 bg-transparent border-none outline-none font-bold text-sm text-slate-700 placeholder:text-slate-300" placeholder={`Joueur ${idx + 1}`} />
              <UserPlus className="w-3 h-3 text-slate-300" />
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 flex gap-4 no-print">
        <button onClick={handleBack} disabled={currentTeamIndex === 0} className={`flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg transition ${currentTeamIndex === 0 ? 'bg-slate-100 text-slate-300' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>Retour</button>
        <button onClick={handleNext} className="flex-[2] py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase italic tracking-widest shadow-xl shadow-red-100 active:scale-95 transition flex items-center justify-center gap-2">
          {currentTeamIndex === tournament.teamCount - 1 ? <>Finaliser l'Inscription <Save className="w-4 h-4" /></> : <>Suivant <ChevronRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
};

export default RegistrationStep;
