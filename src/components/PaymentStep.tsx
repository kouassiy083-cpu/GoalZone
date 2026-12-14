import React, { useState } from 'react';
import { Tournament } from '../types';
import { RECEPTION_NUMBERS } from '../constants';
import { Smartphone, CheckCircle2, ArrowRight, Wallet, CreditCard } from 'lucide-react';

interface Props {
  tournament: Tournament;
  onComplete: () => void;
}

type PaymentMethod = 'WAVE' | 'ORANGE' | 'MTN' | 'MOOV' | 'CARTE';

const PaymentStep: React.FC<Props> = ({ tournament, onComplete }) => {
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const [payerPhone, setPayerPhone] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('WAVE');
  const [error, setError] = useState('');

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const reception = RECEPTION_NUMBERS[method];
    if (reception.includes('À définir')) {
      setError("Ce canal de paiement sera disponible prochainement. Utilisez Wave ou Orange Money.");
      return;
    }

    if (payerPhone.length < 8) {
      setError("Veuillez saisir un numéro ou identifiant valide (8 chiffres minimum).");
      return;
    }

    setError('');
    setProcessing(true);
    setTimeout(() => {
      setStep(2);
      setProcessing(false);
    }, 1400);
  };

  const getReceptionNumber = () => RECEPTION_NUMBERS[method];

  return (
    <div className="max-w-lg mx-auto">
      {step === 1 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-[#0B1120] p-7 text-white flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Règlement de l'inscription</h2>
              <p className="text-xs text-slate-400 mt-0.5">{tournament.name} · {tournament.teamCount} équipes</p>
            </div>
          </div>

          <form onSubmit={handlePay} className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-5 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-500">Montant total</p>
                <p className="text-2xl font-bold text-slate-900 font-mono-num mt-0.5">
                  {tournament.paymentAmount.toLocaleString()} <span className="text-sm font-medium text-slate-500">FCFA</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">Destinataire ({method})</p>
                <p className="text-sm font-semibold text-slate-900 font-mono-num mt-0.5">{getReceptionNumber()}</p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-600">Canal de paiement</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'WAVE', label: 'Wave' },
                  { id: 'ORANGE', label: 'Orange Money' },
                  { id: 'MTN', label: 'MTN Money' },
                  { id: 'MOOV', label: 'Moov Money' },
                  { id: 'CARTE', label: 'Carte prépayée' }
                ].map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => { setMethod(op.id as PaymentMethod); setError(''); }}
                    className={`p-3 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 cursor-pointer ${
                      method === op.id
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {op.id === 'CARTE' ? <CreditCard className="w-3.5 h-3.5 shrink-0" /> : <Smartphone className="w-3.5 h-3.5 shrink-0" />}
                    <span className="truncate">{op.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="payer-phone" className="block text-xs font-semibold text-slate-600">
                {method === 'CARTE' ? 'Identifiant de carte' : 'Numéro Mobile Money du payeur'}
              </label>
              <input
                id="payer-phone"
                type="tel"
                value={payerPhone}
                onChange={(e) => { setPayerPhone(e.target.value.replace(/\D/g, '')); setError(''); }}
                placeholder={method === 'CARTE' ? 'Identifiant carte' : '07 00 00 00 00'}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 transition-colors outline-none font-mono-num text-base text-slate-900"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3.5 px-6 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white cursor-pointer"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Vérification en cours...
                </>
              ) : (
                <>Valider le paiement <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Paiement confirmé</h2>
            <p className="text-slate-500 text-sm">
              Le règlement de <span className="font-semibold text-slate-900 font-mono-num">{tournament.paymentAmount.toLocaleString()} FCFA</span> a été validé pour {tournament.name}.
            </p>
          </div>

          <button
            onClick={onComplete}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-colors cursor-pointer"
          >
            Passer à l'inscription des équipes
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentStep;
