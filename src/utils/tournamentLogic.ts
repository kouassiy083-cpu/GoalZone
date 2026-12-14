import { Team, Match, MatchStatus, TournamentType } from '../types';

export const generateId = () => Math.random().toString(36).substring(2, 11);

export const simulateMatchScore = () => {
  const scoreA = Math.floor(Math.random() * 5);
  const scoreB = Math.floor(Math.random() * 5);
  return { scoreA, scoreB };
};

export const getWinnerId = (match: Partial<Match>): string | null => {
  if (match.teamAId && (match.teamBId === 'BYE' || match.teamBId === 'NONE')) {
    return match.teamAId;
  }
  if (match.teamBId && (match.teamAId === 'BYE' || match.teamAId === 'NONE')) {
    return match.teamBId;
  }
  if (match.scoreA === undefined || match.scoreB === undefined) return null;
  if (match.scoreA > match.scoreB) return match.teamAId!;
  if (match.scoreB > match.scoreA) return match.teamBId!;
  if (match.penaltiesA !== undefined && match.penaltiesB !== undefined) {
    if (match.penaltiesA === match.penaltiesB) return null;
    return match.penaltiesA > match.penaltiesB ? match.teamAId! : match.teamBId!;
  }
  return null;
};

/**
 * Recalcule intégralement les classements et statistiques joueurs
 * à partir de l'ensemble des matchs terminés (évite les doublons en cas de modification de score).
 */
export const recomputeTournamentStats = (teams: Team[], matches: Match[]): Team[] => {
  const resetTeams: Team[] = teams.map(team => ({
    ...team,
    points: 0,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    players: team.players.map(p => ({
      ...p,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      blueCards: 0,
      redCards: 0,
    })),
  }));

  const teamMap = new Map<string, Team>(resetTeams.map(t => [t.id, t]));

  for (const match of matches) {
    if (match.status !== MatchStatus.FINISHED) continue;
    if (match.teamAId === 'BYE' || match.teamBId === 'BYE' || match.teamAId === 'NONE' || match.teamBId === 'NONE') {
      continue;
    }

    const teamA = teamMap.get(match.teamAId);
    const teamB = teamMap.get(match.teamBId);
    if (!teamA || !teamB) continue;

    const isDraw = match.scoreA === match.scoreB;
    const isKnockout = Boolean(match.isKnockout || match.round);
    const winnerId = getWinnerId(match);

    teamA.played += 1;
    teamB.played += 1;
    teamA.goalsFor += match.scoreA;
    teamA.goalsAgainst += match.scoreB;
    teamB.goalsFor += match.scoreB;
    teamB.goalsAgainst += match.scoreA;

    if (!isKnockout) {
      if (match.scoreA > match.scoreB) {
        teamA.won += 1;
        teamA.points += 3;
        teamB.lost += 1;
      } else if (match.scoreB > match.scoreA) {
        teamB.won += 1;
        teamB.points += 3;
        teamA.lost += 1;
      } else {
        teamA.drawn += 1;
        teamB.drawn += 1;
        teamA.points += 1;
        teamB.points += 1;
      }
    } else {
      if (winnerId === teamA.id) {
        teamA.won += 1;
        teamB.lost += 1;
      } else if (winnerId === teamB.id) {
        teamB.won += 1;
        teamA.lost += 1;
      } else if (isDraw) {
        teamA.drawn += 1;
        teamB.drawn += 1;
      }
    }

    for (const event of match.events) {
      const targetTeam = teamMap.get(event.teamId);
      if (!targetTeam) continue;
      const player = targetTeam.players.find(p => p.id === event.playerId);
      if (!player) continue;
      if (event.type === 'GOAL') player.goals += 1;
      if (event.type === 'ASSIST') player.assists += 1;
      if (event.type === 'YELLOW') player.yellowCards += 1;
      if (event.type === 'BLUE') player.blueCards += 1;
      if (event.type === 'RED') player.redCards += 1;
    }
  }

  return resetTeams;
};

/**
 * Détermine l'équipe championne réelle (vainqueur de la Finale s'il existe, sinon tête du classement).
 */
export const getChampionTeam = (teams: Team[], matches: Match[]): Team | undefined => {
  const finalMatch = matches.find(m => m.isKnockout && m.round === 'Finale' && m.status === MatchStatus.FINISHED);
  if (finalMatch) {
    const winnerId = getWinnerId(finalMatch);
    if (winnerId) {
      const champion = teams.find(t => t.id === winnerId);
      if (champion) return champion;
    }
  }

  return [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const diffA = a.goalsFor - a.goalsAgainst;
    const diffB = b.goalsFor - b.goalsAgainst;
    if (diffB !== diffA) return diffB - diffA;
    return b.goalsFor - a.goalsFor;
  })[0];
};

/**
 * Récupère les 2 premiers de chaque groupe classés par points/diff/buts
 */
export const getTopTwoFromGroups = (teams: Team[], groupMatches: Match[]): Map<string, Team[]> => {
  const groupNames = Array.from(new Set(groupMatches.map(m => m.group).filter(Boolean))) as string[];
  const groupMap = new Map<string, Team[]>();

  groupNames.sort().forEach(gn => {
    const groupTeamIds = new Set(groupMatches.filter(m => m.group === gn).flatMap(m => [m.teamAId, m.teamBId]));
    const groupTeamsSorted = teams
      .filter(t => groupTeamIds.has(t.id))
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        const diffDiff = (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst);
        if (diffDiff !== 0) return diffDiff;
        return b.goalsFor - a.goalsFor;
      });

    groupMap.set(gn, groupTeamsSorted.slice(0, 2));
  });

  return groupMap;
};

/**
 * Organise les équipes selon le croisement 1er A vs 2e B, 1er B vs 2e A
 */
export const getCrossoverOrder = (groupMap: Map<string, Team[]>): Team[] => {
  const crossoverTeams: Team[] = [];
  const groupKeys = Array.from(groupMap.keys()).sort();

  for (let i = 0; i < groupKeys.length; i += 2) {
    const grpA = groupKeys[i];
    const grpB = groupKeys[i + 1];

    if (grpA && grpB) {
      const teamsA = groupMap.get(grpA)!;
      const teamsB = groupMap.get(grpB)!;

      if (teamsA[0]) crossoverTeams.push(teamsA[0]);
      if (teamsB[1]) crossoverTeams.push(teamsB[1]);

      if (teamsB[0]) crossoverTeams.push(teamsB[0]);
      if (teamsA[1]) crossoverTeams.push(teamsA[1]);
    } else if (grpA) {
      const teamsA = groupMap.get(grpA)!;
      if (teamsA[0]) crossoverTeams.push(teamsA[0]);
      if (teamsA[1]) crossoverTeams.push(teamsA[1]);
    }
  }

  return crossoverTeams;
};

export const generateMatches = (teams: Team[], type: TournamentType): Match[] => {
  const matches: Match[] = [];
  if (type === TournamentType.GROUPS) {
    const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const teamsPerGroup = 4;
    const groupCount = Math.ceil(teams.length / teamsPerGroup);

    for (let g = 0; g < groupCount; g++) {
      const groupName = groupNames[g];
      const groupTeams = teams.slice(g * teamsPerGroup, (g + 1) * teamsPerGroup);
      for (let i = 0; i < groupTeams.length; i++) {
        for (let j = i + 1; j < groupTeams.length; j++) {
          matches.push({
            id: generateId(),
            teamAId: groupTeams[i].id,
            teamBId: groupTeams[j].id,
            date: '',
            time: '',
            location: 'Terrain Principal',
            status: MatchStatus.SCHEDULED,
            scoreA: 0,
            scoreB: 0,
            events: [],
            group: groupName,
            isKnockout: false
          });
        }
      }
    }
  } else {
    return generateKnockoutTree(teams);
  }
  return matches;
};

export const generateKnockoutTree = (qualifiers: Team[]): Match[] => {
  const matches: Match[] = [];
  if (qualifiers.length < 2) return matches;

  // Arrondir à la puissance de 2 supérieure pour garantir un arbre équilibré
  let bracketSize = 2;
  while (bracketSize < qualifiers.length) {
    bracketSize *= 2;
  }

  const getRoundName = (remaining: number) => {
    if (remaining === 2) return 'Finale';
    if (remaining === 4) return 'Demi-finale';
    if (remaining === 8) return 'Quart de finale';
    if (remaining === 16) return '8ème de finale';
    return '16ème de finale';
  };

  // Répartir les BYEs de façon équilibrée
  const padded: (Team | null)[] = [...qualifiers];
  while (padded.length < bracketSize) {
    padded.push(null);
  }

  let currentRoundMatches: Match[] = [];
  const roundName = getRoundName(bracketSize);

  for (let i = 0; i < bracketSize; i += 2) {
    const mId = `KO_R1_M${i / 2}_${generateId().slice(0, 4)}`;
    const teamA = padded[i];
    const teamB = padded[i + 1];
    const isBye = !teamA || !teamB;

    const m: Match = {
      id: mId,
      teamAId: teamA ? teamA.id : 'BYE',
      teamBId: teamB ? teamB.id : 'BYE',
      date: '',
      time: '',
      location: 'Stade d\'honneur',
      title: roundName === 'Finale' ? 'La Grande Finale' : `${roundName} #${(i / 2) + 1}`,
      status: isBye ? MatchStatus.FINISHED : MatchStatus.SCHEDULED,
      scoreA: 0,
      scoreB: 0,
      events: [],
      round: roundName,
      isKnockout: true
    };
    currentRoundMatches.push(m);
    matches.push(m);
  }

  let prevRoundMatches = currentRoundMatches;
  let teamsForNextRound = bracketSize / 2;
  let roundLevel = 2;

  while (teamsForNextRound >= 2) {
    const nextRoundMatches: Match[] = [];
    const roundNameNext = getRoundName(teamsForNextRound);

    for (let i = 0; i < teamsForNextRound; i += 2) {
      const mId = `KO_R${roundLevel}_M${i / 2}_${generateId().slice(0, 4)}`;
      const prevA = prevRoundMatches[i];
      const prevB = prevRoundMatches[i + 1];

      const resolvedA = prevA.status === MatchStatus.FINISHED && (prevA.teamBId === 'BYE' || prevA.teamAId === 'BYE')
        ? getWinnerId(prevA) || `WINNER_${prevA.id}`
        : `WINNER_${prevA.id}`;

      const resolvedB = prevB
        ? (prevB.status === MatchStatus.FINISHED && (prevB.teamBId === 'BYE' || prevB.teamAId === 'BYE')
          ? getWinnerId(prevB) || `WINNER_${prevB.id}`
          : `WINNER_${prevB.id}`)
        : 'BYE';

      const m: Match = {
        id: mId,
        teamAId: resolvedA,
        teamBId: resolvedB,
        date: '',
        time: '',
        location: roundNameNext === 'Finale' ? 'Grande Arena' : 'Stade d\'honneur',
        title: roundNameNext === 'Finale' ? 'La Grande Finale' : `${roundNameNext} #${(i / 2) + 1}`,
        status: MatchStatus.SCHEDULED,
        scoreA: 0,
        scoreB: 0,
        events: [],
        round: roundNameNext,
        isKnockout: true
      };
      nextRoundMatches.push(m);
      matches.push(m);
    }
    prevRoundMatches = nextRoundMatches;
    teamsForNextRound = teamsForNextRound / 2;
    roundLevel++;
  }

  return matches;
};

const TEAM_NAMES = [
  'AS Plateau', 'Olympique Cocody', 'FC Yopougon', 'Stade Marcory',
  'Racing Treichville', 'Étoile Koumassi', 'Union Abobo', 'Dynamo Port-Bouët',
  'Atletico Riviera', 'Sporting Adjamé', 'Real Bingerville', 'Club Songon',
  'Alliance Bassam', 'Phoenix Angré', 'Lions Williamsville', 'Aigles Deux-Plateaux',
  'Vitesse Gonzague', 'Élan Yop-Sicogi', 'Foudre Niangon', 'Titan Anono',
  'Avenir Vridi', 'Horizon Palmeraie', 'Zénith Dokui', 'Panthères Attécoubé',
  'Comètes Zone 4', 'Victoire Biétry', 'Impact Blokosso', 'Élite Dabou',
  'Flamme Anyama', 'Tornade Bonoua', 'Cité Azur', 'Bastion Nord'
];

const FIRST_NAMES = [
  'Kouadio', 'Yao', 'Ibrahim', 'Moussa', 'Sékou', 'Koné', 'Bakary', 'Franck',
  'Didier', 'Salomon', 'Wilfried', 'Maxime', 'Gervais', 'Jean-Marc', 'Arouna',
  'Cheick', 'Cédric', 'Romaric', 'Eric', 'Emmanuel', 'Ismaël', 'Lassina'
];

const LAST_NAMES = [
  'Touré', 'Bamba', 'Konan', 'Traoré', 'Diallo', 'Coulibaly', 'N\'Guessan', 'Ouattara',
  'Koffi', 'Sanogo', 'Diabaté', 'Gnahoré', 'Zokora', 'Bony', 'Kessié', 'Gradel',
  'Aurier', 'Fofana', 'Sangaré', 'Pépé', 'Drogba', 'Kalou'
];

export const generateRealisticTeamName = (index: number): string => {
  return TEAM_NAMES[index % TEAM_NAMES.length];
};

export const generateRealisticPlayerName = (teamIdx: number, playerIdx: number): string => {
  const f = FIRST_NAMES[(teamIdx * 7 + playerIdx * 3) % FIRST_NAMES.length];
  const l = LAST_NAMES[(teamIdx * 5 + playerIdx * 11) % LAST_NAMES.length];
  return `${f} ${l}`;
};
