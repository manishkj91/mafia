import type { GameState, Player, GameConfig, RoleType, NightActions } from "@shared/schema";

export function assignRoles(players: Player[], config: GameConfig): Player[] {
  const roles: RoleType[] = [];
  
  for (let i = 0; i < config.mafiaCount; i++) {
    roles.push("mafia");
  }
  for (let i = 0; i < config.doctorCount; i++) {
    roles.push("doctor");
  }
  for (let i = 0; i < config.detectiveCount; i++) {
    roles.push("detective");
  }
  
  const townspersonCount = players.length - roles.length;
  for (let i = 0; i < townspersonCount; i++) {
    roles.push("townsperson");
  }

  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  return players.map((player, index) => ({
    ...player,
    role: roles[index],
  }));
}

export function createEmptyNightActions(): NightActions {
  return {
    mafiaTarget: null,
    mafiaVotes: {},
    doctorTarget: null,
    detectiveTarget: null,
    detectiveResult: null,
  };
}

export function processNightActions(game: GameState): { eliminatedId: string | null; saved: boolean } {
  const mafiaVotes = game.nightActions.mafiaVotes;
  const doctorTarget = game.nightActions.doctorTarget;
  
  let mafiaTarget: string | null = game.nightActions.mafiaTarget || null;
  
  if (!mafiaTarget && Object.keys(mafiaVotes).length > 0) {
    const voteCounts: Record<string, number> = {};
    Object.values(mafiaVotes).forEach((targetId) => {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });

    let maxVotes = 0;
    for (const [targetId, count] of Object.entries(voteCounts)) {
      if (count > maxVotes) {
        maxVotes = count;
        mafiaTarget = targetId;
      }
    }
  }

  if (mafiaTarget && mafiaTarget === doctorTarget) {
    return { eliminatedId: null, saved: true };
  }

  return { eliminatedId: mafiaTarget, saved: false };
}

export function processDayVotes(game: GameState): string | null {
  const alivePlayers = game.players.filter((p) => p.isAlive);
  const votes = game.dayVotes;
  
  const voteCounts: Record<string, number> = {};
  Object.values(votes).forEach((targetId) => {
    if (targetId && targetId !== "") {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    }
  });

  let maxVotes = 0;
  let eliminatedId: string | null = null;
  let isTie = false;

  for (const [targetId, count] of Object.entries(voteCounts)) {
    if (count > maxVotes) {
      maxVotes = count;
      eliminatedId = targetId;
      isTie = false;
    } else if (count === maxVotes) {
      isTie = true;
    }
  }

  const majorityNeeded = Math.floor(alivePlayers.length / 2) + 1;
  if (maxVotes < majorityNeeded || isTie) {
    return null;
  }

  return eliminatedId;
}

export function checkWinCondition(game: GameState): "mafia" | "town" | null {
  const alivePlayers = game.players.filter((p) => p.isAlive);
  const aliveMafia = alivePlayers.filter((p) => p.role === "mafia");
  const aliveTown = alivePlayers.filter((p) => p.role !== "mafia");

  if (aliveMafia.length === 0) {
    return "town";
  }

  if (aliveMafia.length >= aliveTown.length) {
    return "mafia";
  }

  return null;
}

export function eliminatePlayer(game: GameState, playerId: string): GameState {
  return {
    ...game,
    players: game.players.map((p) =>
      p.id === playerId ? { ...p, isAlive: false } : p
    ),
  };
}

export function resetPlayerVotes(game: GameState): GameState {
  return {
    ...game,
    players: game.players.map((p) => ({
      ...p,
      hasVoted: false,
      votedFor: null,
    })),
    dayVotes: {},
  };
}

export function allSpecialRolesActed(game: GameState): boolean {
  const alivePlayers = game.players.filter((p) => p.isAlive);
  
  const aliveMafia = alivePlayers.filter((p) => p.role === "mafia");
  const allMafiaVoted = aliveMafia.every((m) => game.nightActions.mafiaVotes[m.id]);
  
  const aliveDoctor = alivePlayers.find((p) => p.role === "doctor");
  const doctorActed = !aliveDoctor || game.nightActions.doctorTarget !== null;
  
  const aliveDetective = alivePlayers.find((p) => p.role === "detective");
  const detectiveActed = !aliveDetective || game.nightActions.detectiveTarget !== null;

  return allMafiaVoted && doctorActed && detectiveActed;
}

export function allPlayersVoted(game: GameState): boolean {
  const alivePlayers = game.players.filter((p) => p.isAlive);
  return alivePlayers.every((p) => p.hasVoted);
}
