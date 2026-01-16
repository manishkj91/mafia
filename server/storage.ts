import type { GameState, Player, GameConfig, NightActions } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createGame(hostName: string, mode?: "online" | "facilitator"): Promise<{ game: GameState; playerId: string }>;
  getGame(gameId: string): Promise<GameState | undefined>;
  getGameByCode(code: string): Promise<GameState | undefined>;
  updateGame(gameId: string, updates: Partial<GameState>): Promise<GameState | undefined>;
  addPlayer(gameId: string, playerName: string): Promise<{ game: GameState; playerId: string } | undefined>;
  removePlayer(gameId: string, playerId: string): Promise<GameState | undefined>;
  deleteGame(gameId: string): Promise<void>;
}

function generateGameCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function createEmptyNightActions(): NightActions {
  return {
    mafiaTarget: null,
    mafiaVotes: {},
    doctorTarget: null,
    detectiveTarget: null,
    detectiveResult: null,
  };
}

export class MemStorage implements IStorage {
  private games: Map<string, GameState>;

  constructor() {
    this.games = new Map();
  }

  async createGame(hostName: string, mode: "online" | "facilitator" = "online"): Promise<{ game: GameState; playerId: string }> {
    const gameId = randomUUID();
    const playerId = randomUUID();
    let code = generateGameCode();
    
    while (await this.getGameByCode(code)) {
      code = generateGameCode();
    }

    const host: Player = {
      id: playerId,
      name: hostName,
      role: null,
      isAlive: true,
      isHost: true,
      hasVoted: false,
      votedFor: null,
    };

    const game: GameState = {
      id: gameId,
      code,
      mode,
      phase: "lobby",
      players: mode === "facilitator" ? [] : [host],
      config: { mafiaCount: 1, doctorCount: 1, detectiveCount: 1 },
      nightActions: createEmptyNightActions(),
      dayVotes: {},
      eliminatedTonight: null,
      eliminatedToday: null,
      winner: null,
      phaseEndTime: null,
      nightCount: 0,
      dayCount: 0,
      readyPlayers: [],
      currentPlayerTurn: 0,
      facilitatorStep: null,
    };

    this.games.set(gameId, game);
    return { game, playerId };
  }

  async getGame(gameId: string): Promise<GameState | undefined> {
    return this.games.get(gameId);
  }

  async getGameByCode(code: string): Promise<GameState | undefined> {
    const games = Array.from(this.games.values());
    return games.find((game) => game.code === code);
  }

  async updateGame(gameId: string, updates: Partial<GameState>): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const updatedGame = { ...game, ...updates };
    this.games.set(gameId, updatedGame);
    return updatedGame;
  }

  async addPlayer(gameId: string, playerName: string): Promise<{ game: GameState; playerId: string } | undefined> {
    const game = this.games.get(gameId);
    if (!game || game.phase !== "lobby") return undefined;

    const playerId = randomUUID();
    const player: Player = {
      id: playerId,
      name: playerName,
      role: null,
      isAlive: true,
      isHost: false,
      hasVoted: false,
      votedFor: null,
    };

    game.players.push(player);
    this.games.set(gameId, game);
    return { game, playerId };
  }

  async removePlayer(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    game.players = game.players.filter((p) => p.id !== playerId);
    
    if (game.players.length === 0) {
      this.games.delete(gameId);
      return undefined;
    }

    if (!game.players.some((p) => p.isHost)) {
      game.players[0].isHost = true;
    }

    this.games.set(gameId, game);
    return game;
  }

  async deleteGame(gameId: string): Promise<void> {
    this.games.delete(gameId);
  }
}

export const storage = new MemStorage();
