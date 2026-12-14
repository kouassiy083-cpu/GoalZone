
import React, { useState } from 'react';
import { Match, Team, Player, MatchEvent, MatchStatus } from '../types';
import { simulateMatchScore, getWinnerId } from '../utils/tournamentLogic';
import { X, Plus, Trash2, Target, AlertCircle, Handshake, Info, ShieldAlert, Zap, MapPin, Type, Swords } from 'lucide-react';

interface Props {
  match: Match;
  teams: Team[];
  onClose: () => void;
  onSave: (matchId: string, updates: Partial<Match>, teamUpdates: Team[]) => void;
}

const MatchUpdateModal: React.FC<Props> = ({ match, teams, onClose, onSave }) => {
  const [scoreA, setScoreA] = useState(match.scoreA);
  const [scoreB, setScoreB] = useState(match.scoreB);
  const [penaltiesA, setPenaltiesA] = useState(match.penaltiesA);
  const [penaltiesB, setPenaltiesB] = useState(match.penaltiesB);
  const [events, setEvents] = useState<MatchEvent[]>(match.events);
  const [title, setTitle] = useState(match.title || '');
  const [location, setLocation] = useState(match.location || '');
  const [matchDate, setMatchDate] = useState(match.date || '');
  const [matchTime, setMatchTime] = useState(match.time || '');

  const teamA = teams.find(t => t.id === match.teamAId)!;
  const teamB = teams.find(t => t.id === match.teamBId)!;
  const isKnockout = match.isKnockout || !!match.round;
  const isDraw = scoreA === scoreB;

  const handleSimulate = () => {
    const { scoreA: sA, scoreB: sB } = simulateMatchScore();
    setScoreA(sA);
    setScoreB(sB);
    if (isKnockout && sA === sB) {
      // Simuler aussi les TAB si égalité en phase finale
      setPenaltiesA(Math.floor(Math.random() * 5) + 3);
      setPenaltiesB(Math.floor(Math.random() * 3));
    } else {
      setPenaltiesA(undefined);
      setPenaltiesB(undefined);
    }
  };

  const addEvent = (teamId: string, type: MatchEvent['type']) => {
    setEvents([...events, { teamId, type, playerId: '' }]);
  };

  const removeEvent = (index: number) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const updateEventPlayer = (index: number, playerId: string) => {
    const newEvents = [...events];
    newEvents[index].playerId = playerId;
    setEvents(newEvents);
  };

  const handleSave = () => {
    if (events.some(e => !e.playerId)) {
      alert("Veuillez sélectionner un joueur pour chaque action.");
      return;
    }
    
    if (isKnockout && isDraw) {
      if (penaltiesA === undefined || penaltiesB === undefined) {
        alert("En phase finale, une égalité nécessite des tirs au but.");
        return;
      }
      if (penaltiesA === penaltiesB) {
        alert("Les tirs au but doivent désigner un vainqueur (pas de match nul).");
        return;
      }
    }

    const winnerId = getWinnerId({ 
      teamAId: match.teamAId, 
      teamBId: match.teamBId, 
      scoreA, 
      scoreB, 
      penaltiesA, 
      penaltiesB 
    });

    const updatedTeams = teams.map(team => {
      const clonedTeam = { ...team, players: team.players.map(p => ({ ...p })) };
      if (team.id === teamA?.id || team.id === teamB?.id) {
        const isTeamA = team.id === teamA?.id;
        const score = isTeamA ? scoreA : scoreB;
        const opponentScore = isTeamA ? scoreB : scoreA;
        const isWinner = team.id === winnerId;
        const isDrawMatch = isDraw && !isKnockout;
        
        clonedTeam.played += 1;
        clonedTeam.goalsFor += score;
        clonedTeam.goalsAgainst += opponentScore;
        
        if (isWinner) { clonedTeam.won += 1; clonedTeam.points += 3; }
        else if (isDrawMatch) { clonedTeam.drawn += 1; clonedTeam.points += 1; }
        else { clonedTeam.lost += 1; }

        events.filter(e => e.teamId === team.id).forEach(event => {
          const player = clonedTeam.players.find(p => p.id === event.playerId);
          if (player) {
            if (event.type === 'GOAL') player.goals += 1;
            if (event.type === 'ASSIST') player.assists += 1;
            if (event.type === 'YELLOW') player.yellowCards += 1;
            if (event.type === 'BLUE') player.blueCards += 1;
            if (event.type === 'RED') player.redCards += 1;
          }
        });
      }
      return clonedTeam;
    });

    onSave(match.id, { 
      scoreA, 
      scoreB,
      penaltiesA: isDraw && isKnockout ? penaltiesA : undefined,
      penaltiesB: isDraw && isKnockout ? penaltiesB : undefined,
      events, 
      status: MatchStatus.FINISHED,
      title,
      location,
      date: matchDate,
      time: matchTime
    }, updatedTeams);
  };

  const currentWinnerId = getWinnerId({ 
    teamAId: match.teamAId, 
    teamBId: match.teamBId, 
    scoreA, 
    scoreB, 
    penaltiesA, 
    penaltiesB 
  });
  const currentWinnerName = currentWinnerId === teamA?.id ? teamA?.name : currentWinnerId === teamB?.id ? teamB?.name : null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[40px] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 border-8 border-white">
        <div className={`p-8 border-b flex justify-between items-center text-white ${isKnockout ? 'bg-red-700' : 'bg-blue-900'}`}>
          <div>
            <h3 className="text-2xl font-black uppercase italic tracking-tighter leading-none">{title || match.round || 'Détails Match'}</h3>
            <p className="text-[10px] text-white/50 font-bold uppercase tracking-[0.2em] mt-2">{teamA?.name || '?'} VS {teamB?.name || '?'}</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleSimulate}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition"
            >
              <Zap className="w-3 h-3" /> Simuler Score
            </button>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition"><X className="w-6 h-6 text-white" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-100">
             <div className="space-y-1">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Type className="w-3 h-3"/> Titre du match</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: La Grande Finale" className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 font-bold text-sm outline-none focus:ring-2 focus:ring-red-600/20" />
             </div>
             <div className="space-y-1">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><MapPin className="w-3 h-3"/> Lieu / Stade</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex: Stade Municipal" className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 font-bold text-sm outline-none focus:ring-2 focus:ring-red-600/20" />
             </div>
             <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                <input type="date" value={matchDate} onChange={(e) => setMatchDate(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 font-bold text-sm" />
             </div>
             <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Heure</label>
                <input type="time" value={matchTime} onChange={(e) => setMatchTime(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 font-bold text-sm" />
             </div>
          </div>

          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center justify-center gap-16">
              <div className="text-center space-y-4">
                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto text-white font-black text-3xl shadow-lg ${isKnockout ? 'bg-[#020617] border-4 border-red-600' : 'bg-blue-900'}`}>{teamA?.name[0] || '?'}</div>
                <p className="font-black text-xs uppercase text-slate-400 tracking-widest w-32 truncate mx-auto">{teamA?.name || '?'}</p>
                <input type="number" value={scoreA} min="0" onChange={(e) => setScoreA(parseInt(e.target.value) || 0)} className="w-24 text-center text-5xl font-black bg-slate-50 rounded-2xl py-6 border-2 border-transparent focus:border-red-600 outline-none transition-all shadow-inner" />
              </div>
              <div className="text-4xl font-black text-slate-100 italic">VS</div>
              <div className="text-center space-y-4">
                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto text-white font-black text-3xl shadow-lg ${isKnockout ? 'bg-[#020617] border-4 border-red-600' : 'bg-blue-900'}`}>{teamB?.name[0] || '?'}</div>
                <p className="font-black text-xs uppercase text-slate-400 tracking-widest w-32 truncate mx-auto">{teamB?.name || '?'}</p>
                <input type="number" value={scoreB} min="0" onChange={(e) => setScoreB(parseInt(e.target.value) || 0)} className="w-24 text-center text-5xl font-black bg-slate-50 rounded-2xl py-6 border-2 border-transparent focus:border-red-600 outline-none transition-all shadow-inner" />
              </div>
            </div>

            {isKnockout && isDraw && (
              <div className="w-full max-w-md bg-amber-50 border-2 border-amber-200 p-8 rounded-[32px] animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-3 mb-6 justify-center">
                  <Swords className="w-5 h-5 text-amber-600" />
                  <h4 className="font-black uppercase text-amber-800 text-sm tracking-widest">Saisir Tirs au but</h4>
                </div>
                <div className="flex items-center justify-center gap-8">
                  <div className="text-center space-y-2">
                    <p className="text-[10px] font-black uppercase text-amber-700">{teamA?.name}</p>
                    <input type="number" value={penaltiesA ?? ''} onChange={(e) => setPenaltiesA(parseInt(e.target.value) || 0)} placeholder="TAB" className="w-20 text-center py-3 bg-white border-2 border-amber-200 rounded-xl font-black text-2xl outline-none focus:border-amber-500" />
                  </div>
                  <span className="font-black text-amber-300">—</span>
                  <div className="text-center space-y-2">
                    <p className="text-[10px] font-black uppercase text-amber-700">{teamB?.name}</p>
                    <input type="number" value={penaltiesB ?? ''} onChange={(e) => setPenaltiesB(parseInt(e.target.value) || 0)} placeholder="TAB" className="w-20 text-center py-3 bg-white border-2 border-amber-200 rounded-xl font-black text-2xl outline-none focus:border-amber-500" />
                  </div>
                </div>
              </div>
            )}

            {currentWinnerName && (
               <div className="bg-green-50 border border-green-200 px-6 py-3 rounded-full flex items-center gap-3 animate-pulse">
                  <ShieldAlert className="w-4 h-4 text-green-600" />
                  <span className="text-[11px] font-black uppercase text-green-700">Qualifié : {currentWinnerName}</span>
               </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {teamA && (
              <EventSection team={teamA} events={events.filter(e => e.teamId === teamA.id)} addEvent={(type) => addEvent(teamA.id, type)} updateEventPlayer={(eIndex, pId) => {
                const actual = events.filter(ev => ev.teamId === teamA.id)[eIndex];
                updateEventPlayer(events.indexOf(actual), pId);
              }} removeEvent={(eIndex) => {
                const actual = events.filter(ev => ev.teamId === teamA.id)[eIndex];
                removeEvent(events.indexOf(actual));
              }} />
            )}
            {teamB && (
              <EventSection team={teamB} events={events.filter(e => e.teamId === teamB.id)} addEvent={(type) => addEvent(teamB.id, type)} updateEventPlayer={(eIndex, pId) => {
                const actual = events.filter(ev => ev.teamId === teamB.id)[eIndex];
                updateEventPlayer(events.indexOf(actual), pId);
              }} removeEvent={(eIndex) => {
                const actual = events.filter(ev => ev.teamId === teamB.id)[eIndex];
                removeEvent(events.indexOf(actual));
              }} />
            )}
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t flex justify-end gap-4">
          <button onClick={onClose} className="px-8 py-4 font-black text-slate-400 hover:text-slate-600 transition uppercase text-xs tracking-widest">Fermer</button>
          <button onClick={handleSave} className="px-12 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl shadow-xl transition-all transform active:scale-95 uppercase tracking-[0.2em] italic">Valider les résultats</button>
        </div>
      </div>
    </div>
  );
};

const EventSection: React.FC<{ team: Team; events: MatchEvent[]; addEvent: (type: MatchEvent['type']) => void; updateEventPlayer: (index: number, playerId: string) => void; removeEvent: (index: number) => void; }> = ({ team, events, addEvent, updateEventPlayer, removeEvent }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
      <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">{team.name}</h4>
      <div className="flex gap-2">
        <button title="But" onClick={() => addEvent('GOAL')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded-xl text-blue-700 transition"><Target className="w-4 h-4" /></button>
        <button title="Passe" onClick={() => addEvent('ASSIST')} className="p-2 bg-emerald-100 hover:bg-emerald-200 rounded-xl text-emerald-700 transition"><Handshake className="w-4 h-4" /></button>
        <button onClick={() => addEvent('YELLOW')} className="p-2 bg-yellow-400 rounded-xl text-white font-black text-[10px] w-8 h-8">J</button>
        <button onClick={() => addEvent('BLUE')} className="p-2 bg-blue-500 rounded-xl text-white font-black text-[10px] w-8 h-8">B</button>
        <button onClick={() => addEvent('RED')} className="p-2 bg-red-600 rounded-xl text-white font-black text-[10px] w-8 h-8">R</button>
      </div>
    </div>
    <div className="space-y-3">
      {events.map((event, idx) => (
        <div key={idx} className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-transparent hover:border-slate-200 transition-all shadow-sm">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <select value={event.playerId} onChange={(e) => updateEventPlayer(idx, e.target.value)} className="flex-1 bg-transparent border-none text-[11px] font-black outline-none text-slate-700 uppercase">
            <option value="">Sélectionner Joueur</option>
            {team.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={() => removeEvent(idx)} className="text-slate-300 hover:text-red-500 transition"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      {events.length === 0 && <p className="text-center py-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">Aucun événement enregistré</p>}
    </div>
  </div>
);

export default MatchUpdateModal;
