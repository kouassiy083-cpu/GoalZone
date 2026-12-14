
import React from 'react';
import { Tournament, MatchStatus, Match } from '../types';
import AppLogo from './AppLogo';
import { Printer, Trophy, Wallet } from 'lucide-react';
import Standings from './Standings';
import Stats from './Stats';

interface Props {
  tournament: Tournament;
}

const FinalReport: React.FC<Props> = ({ tournament }) => {
  const winnerTeam = [...tournament.teams].sort((a, b) => b.points - a.points)[0];
  const totalGoals = tournament.matches.reduce((acc, m) => acc + m.scoreA + m.scoreB, 0);
  const matchesWithBets = tournament.matches.filter(m => m.bet);
  const totalCommissions = matchesWithBets.reduce((acc, m) => acc + (m.bet?.commissionAmount || 0), 0);

  const handlePrint = () => { window.print(); };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20 print:p-0">
      <div className="bg-[#0a0f1d] text-white p-12 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col items-center text-center no-print border-b-8 border-red-700">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-900/10 rounded-full translate-x-32 -translate-y-32 blur-3xl"></div>
        <AppLogo size="lg" className="mb-6 ring-4 ring-white/10" />
        <h2 className="text-4xl font-black italic uppercase tracking-tighter">Compétition Clôturée</h2>
        <p className="mt-4 text-xl opacity-90 max-w-lg font-medium">Sacré Champion : <span className="font-black text-red-600 underline decoration-white decoration-2 underline-offset-8">{winnerTeam?.name}</span> !</p>
        <button onClick={handlePrint} className="mt-10 flex items-center gap-2 bg-white text-[#0a0f1d] px-8 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-slate-100 transition">
          <Printer className="w-5 h-5" /> Imprimer Rapport Officiel
        </button>
      </div>

      <div className="space-y-12 print:block">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6 no-print">
          <StatBox label="Buts Marqués" value={totalGoals} color="text-red-700" />
          <StatBox label="Commissions Paris" value={`${totalCommissions.toLocaleString()} F`} color="text-[#0a0f1d]" />
          <StatBox label="Matchs Disputés" value={tournament.matches.length} color="text-slate-800" />
          <StatBox label="Équipes" value={tournament.teams.length} color="text-red-800" />
        </section>

        {matchesWithBets.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b flex items-center gap-2">
               <Wallet className="w-5 h-5 text-[#0a0f1d]" />
               <h3 className="text-lg font-black text-slate-800 uppercase italic">Récapitulatif Financier</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/50 text-slate-400 font-black uppercase text-[10px] tracking-widest border-b">
                  <tr>
                    <th className="px-6 py-4">Détails Match</th>
                    <th className="px-6 py-4">Gagnant Pari</th>
                    <th className="px-6 py-4 text-right">Frais Orga</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {matchesWithBets.map(m => (
                    <tr key={m.id}>
                      <td className="px-6 py-4">
                        <p className="font-black text-slate-800 uppercase text-xs">
                          {tournament.teams.find(t => t.id === m.teamAId)?.name} vs {tournament.teams.find(t => t.id === m.teamBId)?.name}
                        </p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">{m.bet?.subject}</p>
                      </td>
                      <td className="px-6 py-4 font-black text-[#0a0f1d]">{m.bet?.winner === 'A' ? m.bet.bettorA.name : m.bet?.bettorB.name}</td>
                      <td className="px-6 py-4 text-right font-black text-red-700">{m.bet?.commissionAmount.toLocaleString()} FCFA</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div><h3 className="text-2xl font-black italic uppercase text-slate-800 mb-6 border-l-8 border-red-700 pl-4">Tableau de Classement</h3><Standings tournament={tournament} /></div>
        <div><h3 className="text-2xl font-black italic uppercase text-slate-800 mb-6 border-l-8 border-[#0a0f1d] pl-4">Performances Individuelles</h3><Stats tournament={tournament} /></div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string | number; color: string }> = ({ label, value, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
    <p className={`text-3xl font-black mb-1 ${color}`}>{value}</p>
    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
  </div>
);

export default FinalReport;
