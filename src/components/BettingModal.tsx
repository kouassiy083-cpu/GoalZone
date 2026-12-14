import React, { useState } from 'react';
import { Match, Team, MatchBet } from '../types';
import { RECEPTION_NUMBERS, BETTING_FEE_RATE } from '../constants';
import { X, Smartphone, CheckCircle2, Zap, Loader2 } from 'lucide-react';

interface Props {
  match: Match;
  teamA: Team;
  teamB: Team;
  onClose: () => void;
  onSave: (bet: MatchBet) => void;
}

const BettingModal: React.FC<Props> = ({ teamA, teamB, match, onClose, onSave }) => {
  const [operator, setOperator] = useState<MatchBet['operator']>(match.bet?.operator || 'WAVE');
  const [subject, setSubject] = useState(match.bet?.subject || '');
  const [winner, setWinner] = useState<'A' | 'B' | null>(match.bet?.winner || null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [transactionSuccess, setTransactionSuccess] = useState(match.bet?.status === 'EXECUTED');
  const [error, setError] = useState('');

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
    if (!subject.trim()) {
      setError("Veuillez définir l'objet du pari.");
      return false;
    }
    if (!nameA.trim() || !phoneA.trim() || !nameB.trim() || !phoneB.trim() || amountA <= 0 || amountB <= 0) {
      setError("Veuillez remplir tous les champs (nom, téléphone et mise supérieure à 0).");
      return false;
    }
    setError('');

    const bet: MatchBet = {
      subject: subject.trim(),
      bettorA: { name: nameA.trim(), phone: phoneA.trim(), amount: amountA },
      bettorB: { name: nameB.trim(), phone: phoneB.trim(), amount: amountB },
      operator,
      totalPot,
      commissionAmount: commission,
      winner,
      status
    };
    onSave(bet);
    return true;
  };

  const executeTransaction = () => {
    if (!winner) {
      setError("Veuillez désigner le gagnant du pari.");
      return;
    }
    if (!subject.trim() || !nameA.trim() || !phoneA.trim() || !nameB.trim() || !phoneB.trim() || amountA <= 0 || amountB <= 0) {
      setError("Veuillez remplir tous les champs avant de solder la transaction.");
      return;
    }
    setError('');
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setTransactionSuccess(true);
      handleSave('EXECUTED');
    }, 1200);
  };

  if (transactionSuccess) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 overflow-hidden shadow-2xl p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Pari soldé</h2>
            <p className="text-sm text-slate-500 mt-1">{subject}</p>
          </div>
          <div className="border-t border-b border-slate-100 py-4 space-y-2.5 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Versement gagnant ({winner === 'A' ? nameA : nameB})</span>
              <span className="font-mono-num font-bold text-emerald-700">+{netGain.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Commission organisateur (10%)</span>
              <span className="font-mono-num font-semibold text-slate-900">+{commission.toLocaleString()} FCFA</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-[#0B1120] text-white">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Gestion des paris</h3>
            <p className="text-xs text-slate-400">{teamA.name} vs {teamB.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Objet du pari</label>
            <input
              type="text"
              placeholder="Ex : Vainqueur du match"
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setError(''); }}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white outline-none font-medium text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Opérateur</span>
              <span className="text-slate-500 font-mono-num">Réception : {receptionNumber}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {(['WAVE', 'ORANGE', 'MTN', 'MOOV', 'CARTE'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperator(op)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    operator === op
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> {op}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border transition-colors space-y-3 ${winner === 'A' ? 'bg-emerald-50/70 border-emerald-600' : 'bg-slate-50 border-slate-200'}`}>
              <p className="text-xs font-semibold text-slate-700">Parieur A ({teamA.name})</p>
              <input type="text" placeholder="Nom" value={nameA} onChange={(e) => setNameA(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-emerald-600" />
              <input type="tel" placeholder="Téléphone" value={phoneA} onChange={(e) => setPhoneA(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono-num outline-none focus:border-emerald-600" />
              <input type="number" placeholder="Mise (FCFA)" value={amountA || ''} onChange={(e) => setAmountA(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono-num font-bold outline-none focus:border-emerald-600" />
              <button
                type="button"
                onClick={() => setWinner('A')}
                className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  winner === 'A' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {winner === 'A' ? 'Gagnant sélectionné' : 'Désigner gagnant'}
              </button>
            </div>

            <div className={`p-4 rounded-xl border transition-colors space-y-3 ${winner === 'B' ? 'bg-emerald-50/70 border-emerald-600' : 'bg-slate-50 border-slate-200'}`}>
              <p className="text-xs font-semibold text-slate-700">Parieur B ({teamB.name})</p>
              <input type="text" placeholder="Nom" value={nameB} onChange={(e) => setNameB(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-emerald-600" />
              <input type="tel" placeholder="Téléphone" value={phoneB} onChange={(e) => setPhoneB(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono-num outline-none focus:border-emerald-600" />
              <input type="number" placeholder="Mise (FCFA)" value={amountB || ''} onChange={(e) => setAmountB(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono-num font-bold outline-none focus:border-emerald-600" />
              <button
                type="button"
                onClick={() => setWinner('B')}
                className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  winner === 'B' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {winner === 'B' ? 'Gagnant sélectionné' : 'Désigner gagnant'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-xs font-medium text-red-700 text-center">
              {error}
            </div>
          )}

          {winner && (
            <div className="bg-[#0B1120] text-white p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" /> Récapitulatif du règlement
                </span>
                <span className="text-xs text-slate-400 font-mono-num">Cagnotte : {totalPot.toLocaleString()} F</span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800">
                <div>
                  <p className="text-xs text-slate-400">Gain net gagnant</p>
                  <p className="text-xl font-mono-num font-bold text-emerald-400">{netGain.toLocaleString()} FCFA</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Commission (10%)</p>
                  <p className="text-xl font-mono-num font-bold text-white">{commission.toLocaleString()} FCFA</p>
                </div>
              </div>
              <button
                type="button"
                onClick={executeTransaction}
                disabled={isExecuting}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Solder la transaction <CheckCircle2 className="w-4 h-4" /></>}
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer">
            Annuler
          </button>
          <button
            type="button"
            onClick={() => { if (handleSave('VALIDATED')) onClose(); }}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
          >
            Enregistrer uniquement
          </button>
        </div>
      </div>
    </div>
  );
};

export default BettingModal;
