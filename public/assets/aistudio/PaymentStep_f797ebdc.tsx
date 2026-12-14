
import React, { useState } from 'react';
import { Tournament } from '../types';
import { RECEPTION_NUMBERS } from '../constants';
import { Smartphone, CheckCircle2, ArrowRight, ShieldCheck, Wallet, CreditCard } from 'lucide-react';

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

  const handlePay = () => {
    const reception = RECEPTION_NUMBERS[method];
    if (reception.includes('À définir')) {
      alert("Ce canal de paiement sera disponible très prochainement.");
      return;
    }
    
    if (payerPhone.length < 8) return alert("Veuillez entrer votre numéro ou identifiant");
    
    setProcessing(true);
    setTimeout(() => {
      setStep(2);
      setProcessing(false);
    }, 2500);
  };

  const getReceptionNumber = () => RECEPTION_NUMBERS[method];

  return (
    <div className="max-w-md mx-auto space-y-6">
      {step === 1 ? (
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
          <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16"></div>
             <Wallet className="w-12 h-12 mb-4 text-blue-400 relative z-10" />
             <h2 className="text-2xl font-black uppercase italic tracking-tighter relative z-10 leading-tight">Canal de Paiement</h2>
             <p className="text-xs opacity-60 uppercase font-bold tracking-widest mt-1 relative z-10">Sélectionnez votre mode de règlement</p>
          </div>

          <div className="p-8 space-y-6">
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between">
               <div>
                 <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Montant Total</p>
                 <p className="text-2xl font-black text-red-600">{tournament.paymentAmount.toLocaleString()} FCFA</p>
               </div>
               <div className="text-right">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Destinataire ({method})</p>
                 <p className="text-sm font-black text-slate-700">{getReceptionNumber()}</p>
               </div>
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Opérateurs</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'WAVE', label: 'WAVE' },
                  { id: 'ORANGE', label: 'Orange Money' },
                  { id: 'MTN', label: 'MTN Money' },
                  { id: 'MOOV', label: 'Moov Money' },
                  { id: 'CARTE', label: 'Carte prépayée' }
                ].map((op) => (
                  <button 
                    key={op.id}
                    onClick={() => setMethod(op.id as PaymentMethod)}
                    className={`p-3 rounded-xl text-[10px] font-black border-2 transition-all flex items-center gap-2 ${
                      method === op.id 
                        ? 'bg-blue-700 border-blue-700 text-white shadow-lg' 
                        : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-blue-200'
                    }`}
                  >
                    {op.id === 'CARTE' ? <CreditCard className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
                    {op.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 text-center w-full">
                {method === 'CARTE' ? 'Votre identifiant de carte' : 'Votre Numéro de Mobile Money'}
              </label>
              <input 
                type="tel"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value.replace(/\D/g, ''))}
                placeholder={method === 'CARTE' ? 'Identifiant carte' : '07... / 05... / 01...'}
                className="w-full px-4 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white transition outline-none font-black text-center text-lg tracking-widest"
              />
            </div>

            <button 
              disabled={processing}
              onClick={handlePay}
              className={`w-full py-5 rounded-2xl font-black uppercase italic tracking-widest shadow-xl transition-all duration-300 flex items-center justify-center gap-3 ${
                processing 
                  ? 'bg-slate-200 text-slate-400' 
                  : 'bg-red-600 hover:bg-red-700 text-white active:scale-95'
              }`}
            >
              {processing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Validation...
                </>
              ) : (
                <>Valider le Paiement <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center space-y-8 animate-in zoom-in-95 duration-500 border border-blue-100">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-700 ring-8 ring-blue-50">
            <CheckCircle2 className="w-14 h-14" />
          </div>
          
          <div className="space-y-3">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-slate-800">Paiement Reçu</h2>
            <p className="text-slate-500 font-medium text-sm">
              Transfert de <span className="font-bold text-red-600">{tournament.paymentAmount.toLocaleString()} FCFA</span> confirmé.
            </p>
          </div>

          <button 
            onClick={onComplete}
            className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 uppercase tracking-widest italic"
          >
            Saisir les Joueurs
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentStep;
