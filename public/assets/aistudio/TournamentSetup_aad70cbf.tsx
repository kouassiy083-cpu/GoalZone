
import React, { useState } from 'react';
import { Tournament, TournamentType } from '../types';
import { PRICE_PER_TEAM } from '../constants';
import { generateId } from '../utils/tournamentLogic';
import AppLogo from './AppLogo';
import { Users, Layout, Lock, Trophy, ShieldCheck } from 'lucide-react';

interface Props {
  onComplete: (t: Tournament) => void;
}

const TournamentSetup: React.FC<Props> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [teamCount, setTeamCount] = useState(8);
  const [type, setType] = useState<TournamentType>(TournamentType.GROUPS);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return alert("Veuillez entrer un nom");
    if (password.length < 4) return alert("Le mot de passe doit contenir au moins 4 caractères");

    const now = Date.now();
    const newTournament: Tournament = {
      id: generateId(),
      name,
      password,
      teamCount,
      type,
      teams: [],
      matches: [],
      createdAt: now,
      lastLoginAt: now,
      paymentAmount: teamCount * PRICE_PER_TEAM,
      status: 'PAYMENT'
    };
    onComplete(newTournament);
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
      <div className="bg-[#0a0f1d] p-10 text-white text-center relative">
        <div className="absolute bottom-0 left-0 w-full h-1 bg-red-700"></div>
        <AppLogo size="lg" className="mx-auto mb-6" />
        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Configuration Tournoi</h2>
        <p className="opacity-60 mt-2 font-bold uppercase text-[10px] tracking-[0.2em]">Créez votre événement professionnel</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="space-y-1">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom du Tournoi</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Grand Tournoi de la Ville" className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-red-600 focus:bg-white outline-none transition font-bold uppercase" required />
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mot de passe de gestion</label>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-300" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 4 chiffres/lettres" className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-red-600 focus:bg-white outline-none transition font-bold" required />
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Format de la Compétition</label>
          <div className="grid grid-cols-1 gap-3">
            <button 
              type="button"
              onClick={() => setType(TournamentType.GROUPS)}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${type === TournamentType.GROUPS ? 'border-red-600 bg-red-50 ring-4 ring-red-100' : 'border-slate-100 hover:border-slate-200'}`}
            >
              <div className={`p-3 rounded-xl ${type === TournamentType.GROUPS ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                <Trophy className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className={`font-black uppercase italic text-sm ${type === TournamentType.GROUPS ? 'text-red-700' : 'text-slate-700'}`}>Compétition Complète</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Poules + Phases Finales Éliminatoires</p>
              </div>
              {type === TournamentType.GROUPS && <ShieldCheck className="w-5 h-5 text-red-600" />}
            </button>

            <button 
              type="button"
              onClick={() => setType(TournamentType.KNOCKOUT)}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${type === TournamentType.KNOCKOUT ? 'border-red-600 bg-red-50 ring-4 ring-red-100' : 'border-slate-100 hover:border-slate-200'}`}
            >
              <div className={`p-3 rounded-xl ${type === TournamentType.KNOCKOUT ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                <Layout className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className={`font-black uppercase italic text-sm ${type === TournamentType.KNOCKOUT ? 'text-red-700' : 'text-slate-700'}`}>Élimination Directe</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Pas de poules, mort subite dès le début</p>
              </div>
              {type === TournamentType.KNOCKOUT && <ShieldCheck className="w-5 h-5 text-red-600" />}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre d'équipes au total</label>
          <div className="relative">
            <Users className="absolute left-3 top-3.5 w-4 h-4 text-slate-300" />
            <select value={teamCount} onChange={(e) => setTeamCount(Number(e.target.value))} className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border-2 border-transparent focus:border-red-600 outline-none appearance-none font-bold">
              {[4, 8, 12, 16, 24, 32].map(n => <option key={n} value={n}>{n} équipes</option>)}
            </select>
          </div>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex justify-between items-center">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Frais de service</span>
           <p className="text-2xl font-black text-red-700">{(teamCount * PRICE_PER_TEAM).toLocaleString()} <span className="text-xs">FCFA</span></p>
        </div>

        <button type="submit" className="w-full bg-[#0a0f1d] hover:bg-black text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 uppercase tracking-widest italic">
          Générer la Compétition
        </button>
      </form>
    </div>
  );
};

export default TournamentSetup;
