
import { Team, Match, MatchStatus, TournamentType } from '../types';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const simulateMatchScore = () => {
  const scoreA = Math.floor(Math.random() * 5);
  const scoreB = Math.floor(Math.random() * 5);
  return { scoreA, scoreB };
};

export const getWinnerId = (match: Partial<Match>): string | null => {
  if (match.scoreA === undefined || match.scoreB === undefined) return null;
  if (match.scoreA > match.scoreB) return match.teamAId!;
  if (match.scoreB > match.scoreA) return match.teamBId!;
  if (match.penaltiesA !== undefined && match.penaltiesB !== undefined) {
    return match.penaltiesA > match.penaltiesB ? match.teamAId! : match.teamBId!;
  }
  return null;
};

/**
 * Récupère les 2 premiers de chaque groupe classés par points/diff
 */
export const getTopTwoFromGroups = (teams: Team[], groupMatches: Match[]): Map<string, Team[]> => {
  const groupNames = Array.from(new Set(groupMatches.map(m => m.group).filter(Boolean))) as string[];
  const groupMap = new Map<string, Team[]>();

  groupNames.sort().forEach(gn => {
    const groupTeamIds = new Set(groupMatches.filter(m => m.group === gn).flatMap(m => [m.teamAId, m.teamBId]));
    const groupTeamsSorted = teams
      .filter(t => groupTeamIds.has(t.id))
      .sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));
    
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

      // Paire 1 : 1er A vs 2e B
      if (teamsA[0]) crossoverTeams.push(teamsA[0]);
      if (teamsB[1]) crossoverTeams.push(teamsB[1]);

      // Paire 2 : 1er B vs 2e A
      if (teamsB[0]) crossoverTeams.push(teamsB[0]);
      if (teamsA[1]) crossoverTeams.push(teamsA[1]);
    } else if (grpA) {
      // Cas groupe impair (le dernier groupe s'affronte lui même ou attend)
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
  const teamCount = qualifiers.length;
  
  const getRoundName = (remaining: number) => {
    if (remaining === 2) return 'Finale';
    if (remaining === 4) return 'Demi-finale';
    if (remaining === 8) return 'Quart de finale';
    return '8ème de finale';
  };

  let currentRoundMatches: Match[] = [];
  const roundName = getRoundName(teamCount);

  // Premier tour de phase finale (Basé sur l'ordre de l'array passé)
  for (let i = 0; i < teamCount; i += 2) {
    const mId = `KO_R1_M${i/2}`;
    const m: Match = {
      id: mId,
      teamAId: qualifiers[i]?.id || 'BYE',
      teamBId: qualifiers[i+1]?.id || 'BYE',
      date: '',
      time: '',
      location: 'Stade d\'honneur',
      title: `${roundName} #${(i/2) + 1}`,
      status: MatchStatus.SCHEDULED,
      scoreA: 0,
      scoreB: 0,
      events: [],
      round: roundName,
      isKnockout: true
    };
    currentRoundMatches.push(m);
    matches.push(m);
  }

  // Tours suivants (Placeholders pour progression automatique)
  let prevRoundMatches = currentRoundMatches;
  let teamsForNextRound = Math.ceil(teamCount / 2);
  let roundLevel = 2;

  while (teamsForNextRound >= 2) {
    const nextRoundMatches: Match[] = [];
    const roundNameNext = getRoundName(teamsForNextRound);
    
    for (let i = 0; i < teamsForNextRound; i += 2) {
      const mId = `KO_R${roundLevel}_M${i/2}`;
      const m: Match = {
        id: mId,
        teamAId: `WINNER_${prevRoundMatches[i].id}`,
        teamBId: prevRoundMatches[i+1] ? `WINNER_${prevRoundMatches[i+1].id}` : 'NONE',
        date: '',
        time: '',
        location: roundNameNext === 'Finale' ? 'Grande Arena' : 'Stade d\'honneur',
        title: roundNameNext === 'Finale' ? 'La Grande Finale' : `${roundNameNext} #${(i/2) + 1}`,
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
    teamsForNextRound = Math.ceil(teamsForNextRound / 2);
    roundLevel++;
  }

  return matches;
};
