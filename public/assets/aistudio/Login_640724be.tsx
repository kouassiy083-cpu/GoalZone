
import React, { useState } from 'react';
import { Tournament } from '../types';
import AppLogo from './AppLogo';
import { Lock, ChevronRight, Trophy, Search } from 'lucide-react';

interface Props {
  tournaments: Tournament[];
  onLogin: (tournament: Tournament) => void;
  onGoToCreate: () => void;
}

const Login: React.FC<Props> = ({ tournaments, onLogin, onGoToCreate }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = tournaments.find(t => t.name.toLowerCase() === name.toLowerCase());
    if (!found) setError("Tournoi introuvable");
    else if (found.password !== password) setError("Mot de passe incorrect");
    else { onLogin(found); return; }
    setTimeout(() => setError(''), 3000);
  };

  return (
    <div className="max-w-md mx-auto space-y-6 mt-8">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-[#0a0f1d] p-10 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-900/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          <AppLogo size="lg" className="mx-auto mb-6 ring-4 ring-white/10" />
          <h2 className="text-2xl font-black uppercase tracking-tight relative z-10 italic">Accès Manager</h2>
          <p className="opacity-60 text-[10px] mt-1 relative z-10 font-black uppercase tracking-widest">Connectez-vous à votre session</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom du Tournoi</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du tournoi" className="w-full pl-11 pr-4 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-red-600 outline-none font-black text-slate-800 uppercase" required />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mot de Passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••" className="w-full pl-11 pr-4 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-red-600 outline-none text-center text-xl tracking-[0.5em] font-black" required />
            </div>
          </div>

          {error && <div className="bg-red-50 border border-red-100 p-3 rounded-xl text-center"><span className="text-[10px] font-black uppercase text-red-600 italic">{error}</span></div>}

          <button type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-100 transition flex items-center justify-center gap-2 group uppercase tracking-widest italic">
            Entrer dans l'Espace <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition" />
          </button>
        </form>
      </div>

      <button onClick={onGoToCreate} className="w-full text-slate-400 hover:text-[#0a0f1d] text-[10px] font-black uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 italic">
        <Trophy className="w-4 h-4" /> Créer un nouveau tournoi
      </button>
    </div>
  );
};

export default Login;
