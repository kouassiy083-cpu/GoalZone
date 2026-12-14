import React from 'react';
import { Tournament, MatchStatus } from '../types';
import { getChampionTeam } from '../utils/tournamentLogic';
import AppLogo from './AppLogo';
import { Printer, Wallet, ArrowLeft, Trophy } from 'lucide-react';
import Standings from './Standings';
import Stats from './Stats';

interface Props {
  tournament: Tournament;
  onBackToDashboard?: () => void;
}

const FinalReport: React.FC<Props> = ({ tournament, onBackToDashboard }) => {
  const winnerTeam = getChampionTeam(tournament.teams, tournament.matches);
  const finishedMatches = tournament.matches.filter(m => m.status === MatchStatus.FINISHED);
  const totalGoals = finishedMatches.reduce((acc, m) => acc + m.scoreA + m.scoreB, 0);
  const matchesWithBets = tournament.matches.filter(m => m.bet);
  const totalCommissions = matchesWithBets.reduce((acc, m) => acc + (m.bet?.commissionAmount || 0), 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-12 print:p-0">
      <div className="bg-[#0B1120] text-white p-8 sm:p-10 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <AppLogo size="lg" />
          <div>
            <p className="text-xs text-emerald-400 font-semibold">Rapport officiel · GaolZone</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">{tournament.name}</h2>
            <p className="text-sm text-slate-300 mt-2 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Champion : <strong className="text-white">{winnerTeam?.name || 'À déterminer'}</strong>
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Tableau de bord
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimer
          </button>
        </div>
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatBox label="Buts marqués" value={totalGoals} />
        <StatBox label="Matchs disputés" value={finishedMatches.length} />
        <StatBox label="Équipes" value={tournament.teams.length} />
        <StatBox label="Commissions paris" value={`${totalCommissions.toLocaleString()} F`} />
      </section>

      {matchesWithBets.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
            <Wallet className="w-4 h-4 text-slate-700" />
            <h3 className="text-base font-bold text-slate-900">Récapitulatif des paris</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Match & objet</th>
                  <th className="px-6 py-3">Gagnant</th>
                  <th className="px-6 py-3 text-right">Cagnotte</th>
                  <th className="px-6 py-3 text-right">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matchesWithBets.map(m => (
                  <tr key={m.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {tournament.teams.find(t => t.id === m.teamAId)?.name} vs{' '}
                        {tournament.teams.find(t => t.id === m.teamBId)?.name}
                      </p>
                      <p className="text-xs text-slate-500">{m.bet?.subject}</p>
                    </td>
                    <td className="px-6 py-3.5 font-medium text-slate-800">
                      {m.bet?.winner === 'A'
                        ? m.bet.bettorA.name
                        : m.bet?.winner === 'B'
                        ? m.bet.bettorB.name
                        : 'Non désigné'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num text-slate-600">
                      {m.bet?.totalPot.toLocaleString()} FCFA
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num font-semibold text-emerald-700">
                      {m.bet?.commissionAmount.toLocaleString()} FCFA
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900">Classement</h3>
        <Standings tournament={tournament} />
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900">Performances individuelles</h3>
        <Stats tournament={tournament} />
      </section>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200">
    <p className="text-xs font-medium text-slate-500">{label}</p>
    <p className="text-2xl font-mono-num font-bold text-slate-900 mt-1">{value}</p>
  </div>
);

export default FinalReport;
