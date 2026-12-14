import React, { useState } from 'react';
import { Match, Team, MatchEvent, MatchStatus } from '../types';
import { simulateMatchScore, getWinnerId } from '../utils/tournamentLogic';
import { X, Trash2, Target, Handshake, ShieldCheck, Zap, MapPin, Type, Swords, Calendar } from 'lucide-react';

interface Props {
  match: Match;
  teams: Team[];
  onClose: () => void;
  onSave: (matchId: string, updates: Partial<Match>) => void;
}

const EVENT_LABELS: Record<MatchEvent['type'], { label: string; dot: string }> = {
  GOAL: { label: 'But', dot: 'bg-emerald-600' },
  ASSIST: { label: 'Passe', dot: 'bg-sky-600' },
  YELLOW: { label: 'Jaune', dot: 'bg-amber-400' },
  BLUE: { label: 'Bleu', dot: 'bg-blue-600' },
  RED: { label: 'Rouge', dot: 'bg-red-600' }
};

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
  const [error, setError] = useState('');

  const teamA = teams.find(t => t.id === match.teamAId);
  const teamB = teams.find(t => t.id === match.teamBId);
  const isKnockout = Boolean(match.isKnockout || match.round);
  const isDraw = scoreA === scoreB;

  const handleSimulate = () => {
    const { scoreA: sA, scoreB: sB } = simulateMatchScore();
    setScoreA(sA);
    setScoreB(sB);
    if (isKnockout && sA === sB) {
      const pA = Math.floor(Math.random() * 4) + 3;
      let pB = Math.floor(Math.random() * 4) + 1;
      if (pA === pB) pB = pA - 1;
      setPenaltiesA(pA);
      setPenaltiesB(pB);
    } else {
      setPenaltiesA(undefined);
      setPenaltiesB(undefined);
    }
    setError('');
  };

  const addEvent = (teamId: string, type: MatchEvent['type']) => {
    setEvents([...events, { teamId, type, playerId: '' }]);
    setError('');
  };

  const removeEvent = (index: number) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const updateEventPlayer = (index: number, playerId: string) => {
    const newEvents = [...events];
    newEvents[index] = { ...newEvents[index], playerId };
    setEvents(newEvents);
    setError('');
  };

  const handleSaveScheduleOnly = () => {
    setError('');
    onSave(match.id, {
      title,
      location,
      date: matchDate,
      time: matchTime
    });
  };

  const handleSaveResult = () => {
    if (events.some(e => !e.playerId)) {
      setError("Veuillez sélectionner un joueur pour chaque événement ajouté.");
      return;
    }

    if (isKnockout && isDraw) {
      if (penaltiesA === undefined || penaltiesB === undefined) {
        setError("En phase finale, une égalité nécessite de saisir les tirs au but.");
        return;
      }
      if (penaltiesA === penaltiesB) {
        setError("Les tirs au but doivent désigner un vainqueur.");
        return;
      }
    }

    setError('');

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
    });
  };

  const currentWinnerId = getWinnerId({
    teamAId: match.teamAId,
    teamBId: match.teamBId,
    scoreA,
    scoreB,
    penaltiesA,
    penaltiesB
  });
  const currentWinnerName =
    currentWinnerId === teamA?.id ? teamA?.name : currentWinnerId === teamB?.id ? teamB?.name : null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-2xl">
        <div className={`px-6 py-5 border-b flex justify-between items-center text-white ${isKnockout ? 'bg-red-700 border-red-800' : 'bg-[#0B1120] border-slate-800'}`}>
          <div>
            <h3 className="text-lg font-bold tracking-tight">
              {title || match.round || `Groupe ${match.group || ''}`}
            </h3>
            <p className="text-xs text-white/75 mt-0.5">
              {teamA?.name || 'Équipe A'} vs {teamB?.name || 'Équipe B'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSimulate}
              className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> Simuler score
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
          {/* Planification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-100">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Type className="w-3.5 h-3.5 text-slate-400" /> Intitulé
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex : Grande Finale"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Terrain / Stade
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex : Stade Municipal"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date
              </label>
              <input
                type="date"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Heure</label>
              <input
                type="time"
                value={matchTime}
                onChange={(e) => setMatchTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Tableau de score */}
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center justify-center gap-6 sm:gap-12">
              <div className="text-center space-y-2">
                <p className="font-bold text-sm text-slate-900 w-32 sm:w-40 truncate">{teamA?.name || '?'}</p>
                <input
                  type="number"
                  value={scoreA}
                  min="0"
                  onChange={(e) => setScoreA(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-24 text-center text-4xl font-mono-num font-bold bg-slate-50 border border-slate-200 rounded-xl py-4 focus:border-emerald-600 focus:bg-white outline-none transition-colors"
                />
              </div>

              <span className="text-lg font-bold text-slate-300 mt-6">VS</span>

              <div className="text-center space-y-2">
                <p className="font-bold text-sm text-slate-900 w-32 sm:w-40 truncate">{teamB?.name || '?'}</p>
                <input
                  type="number"
                  value={scoreB}
                  min="0"
                  onChange={(e) => setScoreB(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-24 text-center text-4xl font-mono-num font-bold bg-slate-50 border border-slate-200 rounded-xl py-4 focus:border-emerald-600 focus:bg-white outline-none transition-colors"
                />
              </div>
            </div>

            {isKnockout && isDraw && (
              <div className="w-full max-w-md bg-amber-50 border border-amber-200 p-5 rounded-2xl">
                <div className="flex items-center gap-2 mb-4 justify-center text-amber-800">
                  <Swords className="w-4 h-4" />
                  <h4 className="font-bold text-sm">Tirs au but (obligatoire en phase finale)</h4>
                </div>
                <div className="flex items-center justify-center gap-6">
                  <div className="text-center space-y-1.5">
                    <p className="text-xs font-medium text-amber-900 truncate max-w-[110px]">{teamA?.name}</p>
                    <input
                      type="number"
                      min="0"
                      value={penaltiesA ?? ''}
                      onChange={(e) => setPenaltiesA(parseInt(e.target.value, 10) || 0)}
                      placeholder="0"
                      className="w-20 text-center py-2.5 bg-white border border-amber-300 rounded-xl font-mono-num font-bold text-xl outline-none focus:border-amber-600"
                    />
                  </div>
                  <span className="font-bold text-amber-400 mt-4">—</span>
                  <div className="text-center space-y-1.5">
                    <p className="text-xs font-medium text-amber-900 truncate max-w-[110px]">{teamB?.name}</p>
                    <input
                      type="number"
                      min="0"
                      value={penaltiesB ?? ''}
                      onChange={(e) => setPenaltiesB(parseInt(e.target.value, 10) || 0)}
                      placeholder="0"
                      className="w-20 text-center py-2.5 bg-white border border-amber-300 rounded-xl font-mono-num font-bold text-xl outline-none focus:border-amber-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {isKnockout && currentWinnerName && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
                <ShieldCheck className="w-4 h-4" />
                <span>Vainqueur / Qualifié : {currentWinnerName}</span>
              </div>
            )}
          </div>

          {/* Événements du match */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
            {teamA && (
              <EventSection
                team={teamA}
                events={events.filter(e => e.teamId === teamA.id)}
                addEvent={(type) => addEvent(teamA.id, type)}
                updateEventPlayer={(eIndex, pId) => {
                  const actual = events.filter(ev => ev.teamId === teamA.id)[eIndex];
                  updateEventPlayer(events.indexOf(actual), pId);
                }}
                removeEvent={(eIndex) => {
                  const actual = events.filter(ev => ev.teamId === teamA.id)[eIndex];
                  removeEvent(events.indexOf(actual));
                }}
              />
            )}
            {teamB && (
              <EventSection
                team={teamB}
                events={events.filter(e => e.teamId === teamB.id)}
                addEvent={(type) => addEvent(teamB.id, type)}
                updateEventPlayer={(eIndex, pId) => {
                  const actual = events.filter(ev => ev.teamId === teamB.id)[eIndex];
                  updateEventPlayer(events.indexOf(actual), pId);
                }}
                removeEvent={(eIndex) => {
                  const actual = events.filter(ev => ev.teamId === teamB.id)[eIndex];
                  removeEvent(events.indexOf(actual));
                }}
              />
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-xs font-medium text-red-700 text-center">
              {error}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <div className="flex flex-wrap items-center gap-3">
            {match.status !== MatchStatus.FINISHED && (
              <button
                type="button"
                onClick={handleSaveScheduleOnly}
                className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                Enregistrer planning
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveResult}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Valider le résultat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EventSection: React.FC<{
  team: Team;
  events: MatchEvent[];
  addEvent: (type: MatchEvent['type']) => void;
  updateEventPlayer: (index: number, playerId: string) => void;
  removeEvent: (index: number) => void;
}> = ({ team, events, addEvent, updateEventPlayer, removeEvent }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
      <h4 className="font-bold text-slate-900 text-sm truncate pr-2">{team.name}</h4>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          title="Ajouter un but"
          onClick={() => addEvent('GOAL')}
          className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-emerald-700 transition-colors cursor-pointer"
        >
          <Target className="w-4 h-4" />
        </button>
        <button
          type="button"
          title="Ajouter une passe décisive"
          onClick={() => addEvent('ASSIST')}
          className="p-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg text-sky-700 transition-colors cursor-pointer"
        >
          <Handshake className="w-4 h-4" />
        </button>
        <button
          type="button"
          title="Carton jaune"
          onClick={() => addEvent('YELLOW')}
          className="w-8 h-8 bg-amber-400 hover:bg-amber-500 rounded-lg text-slate-950 font-bold text-xs cursor-pointer"
        >
          J
        </button>
        <button
          type="button"
          title="Carton bleu"
          onClick={() => addEvent('BLUE')}
          className="w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-bold text-xs cursor-pointer"
        >
          B
        </button>
        <button
          type="button"
          title="Carton rouge"
          onClick={() => addEvent('RED')}
          className="w-8 h-8 bg-red-600 hover:bg-red-700 rounded-lg text-white font-bold text-xs cursor-pointer"
        >
          R
        </button>
      </div>
    </div>

    <div className="space-y-2">
      {events.map((event, idx) => {
        const meta = EVENT_LABELS[event.type];
        return (
          <div key={idx} className="flex items-center gap-2.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <span className={`w-2.5 h-2.5 rounded-xs shrink-0 ${meta.dot}`} />
            <span className="text-xs font-semibold text-slate-600 w-12 shrink-0">{meta.label}</span>
            <select
              value={event.playerId}
              onChange={(e) => updateEventPlayer(idx, e.target.value)}
              className="flex-1 bg-transparent border-none text-sm font-medium outline-none text-slate-900"
            >
              <option value="">Choisir un joueur...</option>
              {team.players.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => removeEvent(idx)}
              className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
              aria-label="Supprimer l'événement"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      })}
      {events.length === 0 && (
        <p className="text-center py-4 text-xs text-slate-400">
          Utilisez les boutons ci-dessus pour ajouter buts, passes ou cartons.
        </p>
      )}
    </div>
  </div>
);

export default MatchUpdateModal;
