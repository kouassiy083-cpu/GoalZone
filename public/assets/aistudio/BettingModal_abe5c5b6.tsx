
import React, { useState } from 'react';
import { Match, Team, MatchBet } from '../types';
import { RECEPTION_NUMBERS, BETTING_FEE_RATE } from '../constants';
import { X, DollarSign, Smartphone, ShieldCheck, Trophy, CheckCircle2, AlertCircle, Zap, Loader2 } from 'lucide-react';

interface Props {
  match: Match;
  teamA: Team;
  teamB: Team;
  onClose: () => void;
  onSave: (bet: MatchBet) => void;
}

const BettingModal: React.FC<Props> = ({ match, teamA, teamB, onClose, onSave }) => {
  const [operator, setOperator] = useState<MatchBet['operator']>(match.bet?.operator || 'WAVE');
  const [subject, setSubject] = useState(match.bet?.subject || '');
  const [winner, setWinner] = useState<'A' | 'B' | null>(match.bet?.winner || null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [transactionSuccess, setTransactionSuccess] = useState(match.bet?.status === 'EXECUTED');
  
  const [nameA, setNameA] = useState(match.bet?.bettorA.name || '');
  const [phoneA, setPhoneA] = useState(match.bet?.bettorA.phone || '');
  const [amountA, setAmountA] = useState(match.bet?.bettorA.amount || 0);

  const [nameB, setNameB] = useState(match.bet?.bettorB.name || '');
  const [phoneB, setPhoneB] = useState(match.bet?.bettorB.phone || '');
  const [amountB, setAmountB] = useState(match.bet?.bettorB.amount || 0);

  const totalPot = amountA + amountB;
  const commission = Math.round(totalPot * BETTING_FEE_RATE);
  const netGain = totalPot - commission;
  const receptionNumber = RECEPTION_NUMBERS[operator];

  const handleSave = (status: MatchBet['status'] = 'VALIDATED') => {
    if (!subject) return alert("Veuillez définir l'objet du pari.");
    if (!nameA || !phoneA || !nameB || !phoneB || amountA <= 0 || amountB <= 0) {
      alert("Champs manquants.");
      return;
    }

    const bet: MatchBet = {
      subject,
      bettorA: { name: nameA, phone: phoneA, amount: amountA },
      bettorB: { name: nameB, phone: phoneB, amount: amountB },
      operator,
      totalPot,
      commissionAmount: commission,
      winner,
      status
    };
    onSave(bet);
  };

  const executeTransaction = () => {
    if (!winner) return alert("Désignez un gagnant.");
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setTransactionSuccess(true);
      handleSave('EXECUTED');
    }, 2000);
  };

  if (transactionSuccess) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl p-12 text-center space-y-8 border border-blue-100">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-700 ring-8 ring-blue-50">
            <CheckCircle2 className="w-14 h-14" />
          </div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-slate-800">Pari Soldé !</h2>
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3 text-left">
             <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                <span>Vers Gagnant</span>
                <span className="text-blue-700">+{netGain.toLocaleString()} FCFA</span>
             </div>
             <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                <span>Com. Organisateur</span>
                <span className="text-slate-700">+{commission.toLocaleString()} FCFA</span>
             </div>
          </div>
          <button onClick={onClose} className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest italic transition-all active:scale-95">Fermer l'Espace Pari</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">Gestion des Paris</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition"><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="p-8 space-y-8 max-h-[75vh] overflow-y-auto">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objet du Pari</label>
            <input type="text" placeholder="Ex: Vainqueur Match..." value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-4 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-red-600 focus:bg-white outline-none font-black italic text-red-700" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`p-5 rounded-2xl border-2 transition-all ${winner === 'A' ? 'bg-red-50 border-red-600 ring-4 ring-red-100' : 'bg-slate-50 border-transparent'}`}>
              <p className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-tighter">Parieur A ({teamA.name})</p>
              <input type="text" placeholder="Nom" value={nameA} onChange={(e) => setNameA(e.target.value)} className="w-full px-4 py-3 bg-white rounded-xl mb-3 text-sm font-bold border-none" />
              <input type="number" placeholder="Mise" value={amountA || ''} onChange={(e) => setAmountA(Number(e.target.value))} className="w-full px-4 py-3 bg-white rounded-xl mb-4 text-sm font-black border-none" />
              <button onClick={() => setWinner('A')} className={`w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${winner === 'A' ? 'bg-red-600 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'}`}>Désigner Gagnant</button>
            </div>
            <div className={`p-5 rounded-2xl border-2 transition-all ${winner === 'B' ? 'bg-red-50 border-red-600 ring-4 ring-red-100' : 'bg-slate-50 border-transparent'}`}>
              <p className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-tighter">Parieur B ({teamB.name})</p>
              <input type="text" placeholder="Nom" value={nameB} onChange={(e) => setNameB(e.target.value)} className="w-full px-4 py-3 bg-white rounded-xl mb-3 text-sm font-bold border-none" />
              <input type="number" placeholder="Mise" value={amountB || ''} onChange={(e) => setAmountB(Number(e.target.value))} className="w-full px-4 py-3 bg-white rounded-xl mb-4 text-sm font-black border-none" />
              <button onClick={() => setWinner('B')} className={`w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${winner === 'B' ? 'bg-red-600 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'}`}>Désigner Gagnant</button>
            </div>
          </div>

          {winner && (
            <div className="bg-blue-800 text-white p-6 rounded-3xl shadow-xl space-y-4 animate-in fade-in slide-in-from-top-4">
               <h4 className="text-lg font-black uppercase italic tracking-tighter flex items-center gap-2"><Zap className="w-5 h-5" /> Validation du Paiement</h4>
               <div className="flex justify-between items-center bg-white/10 p-4 rounded-2xl">
                  <div><p className="text-[9px] font-black uppercase opacity-60">Gain Net Gagnant</p><p className="text-2xl font-black">{netGain.toLocaleString()} FCFA</p></div>
                  <div className="text-right"><p className="text-[9px] font-black uppercase opacity-60">Com Orga (10%)</p><p className="text-2xl font-black text-blue-200">{commission.toLocaleString()} FCFA</p></div>
               </div>
               <button onClick={executeTransaction} disabled={isExecuting} className="w-full py-4 bg-white text-blue-800 rounded-2xl font-black uppercase italic tracking-widest shadow-2xl transition-all hover:bg-blue-50 active:scale-95 flex items-center justify-center gap-2">
                 {isExecuting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Valider la Transaction Immédiatement <CheckCircle2 className="w-5 h-5" /></>}
               </button>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-3 font-bold text-slate-500">Annuler</button>
          <button onClick={() => handleSave('VALIDATED')} className="px-8 py-3 bg-slate-800 text-white font-black rounded-xl text-[10px] uppercase tracking-widest">Enregistrer uniquement</button>
        </div>
      </div>
    </div>
  );
};

export default BettingModal;
