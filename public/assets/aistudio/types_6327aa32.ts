
export enum TournamentType {
  GROUPS = 'GROUPS',
  KNOCKOUT = 'KNOCKOUT'
}

export enum MatchStatus {
  SCHEDULED = 'SCHEDULED',
  FINISHED = 'FINISHED'
}

export interface Player {
  id: string;
  name: string;
  goals: number;
  assists: number;
  yellowCards: number;
  blueCards: number;
  redCards: number;
}

export interface Bettor {
  name: string;
  phone: string;
  amount: number;
}

export interface MatchBet {
  subject: string;
  bettorA: Bettor;
  bettorB: Bettor;
  operator: 'WAVE' | 'ORANGE' | 'MTN' | 'MOOV' | 'CARTE';
  commissionAmount: number;
  totalPot: number;
  winner: 'A' | 'B' | null;
  status: 'PENDING' | 'VALIDATED' | 'EXECUTED';
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  paid: boolean;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface MatchEvent {
  playerId: string;
  teamId: string;
  type: 'GOAL' | 'ASSIST' | 'YELLOW' | 'BLUE' | 'RED';
  minute?: number;
}

export interface Match {
  id: string;
  teamAId: string;
  teamBId: string;
  date: string;
  time: string;
  location?: string;
  title?: string;
  status: MatchStatus;
  scoreA: number;
  scoreB: number;
  penaltiesA?: number; // Tirs au but équipe A
  penaltiesB?: number; // Tirs au but équipe B
  events: MatchEvent[];
  group?: string;
  round?: string;
  isKnockout?: boolean;
  bet?: MatchBet;
}

export interface Tournament {
  id: string;
  name: string;
  password: string;
  type: TournamentType;
  teamCount: number;
  teams: Team[];
  matches: Match[];
  createdAt: number;
  lastLoginAt: number;
  paymentAmount: number;
  status: 'SETUP' | 'PAYMENT' | 'REGISTRATION' | 'SCHEDULING' | 'ACTIVE' | 'QUALIFICATION' | 'FINISHED';
}
