import { z } from "zod";

export const RoleType = {
  MAFIA: "mafia",
  DOCTOR: "doctor",
  DETECTIVE: "detective",
  TOWNSPERSON: "townsperson",
} as const;

export type RoleType = (typeof RoleType)[keyof typeof RoleType];

export const GamePhase = {
  LOBBY: "lobby",
  ROLE_REVEAL: "role_reveal",
  NIGHT: "night",
  DAY_DISCUSSION: "day_discussion",
  DAY_VOTING: "day_voting",
  GAME_OVER: "game_over",
} as const;

export const GameMode = {
  ONLINE: "online",
  FACILITATOR: "facilitator",
} as const;

export type GameMode = (typeof GameMode)[keyof typeof GameMode];

export type GamePhase = (typeof GamePhase)[keyof typeof GamePhase];

export const playerSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(20),
  role: z.enum(["mafia", "doctor", "detective", "townsperson"]).nullable(),
  isAlive: z.boolean(),
  isHost: z.boolean(),
  hasVoted: z.boolean(),
  votedFor: z.string().nullable(),
});

export type Player = z.infer<typeof playerSchema>;

export const gameConfigSchema = z.object({
  mafiaCount: z.number().min(1).max(5),
  doctorCount: z.number().min(0).max(2),
  detectiveCount: z.number().min(0).max(2),
});

export type GameConfig = z.infer<typeof gameConfigSchema>;

export const nightActionsSchema = z.object({
  mafiaTarget: z.string().nullable(),
  mafiaVotes: z.record(z.string(), z.string()),
  doctorTarget: z.string().nullable(),
  detectiveTarget: z.string().nullable(),
  detectiveResult: z.boolean().nullable(),
});

export type NightActions = z.infer<typeof nightActionsSchema>;

export const gameStateSchema = z.object({
  id: z.string(),
  code: z.string(),
  mode: z.enum(["online", "facilitator"]),
  phase: z.enum(["lobby", "role_reveal", "night", "day_discussion", "day_voting", "game_over"]),
  players: z.array(playerSchema),
  config: gameConfigSchema,
  nightActions: nightActionsSchema,
  dayVotes: z.record(z.string(), z.string()),
  eliminatedTonight: z.string().nullable(),
  eliminatedToday: z.string().nullable(),
  winner: z.enum(["mafia", "town"]).nullable(),
  phaseEndTime: z.number().nullable(),
  nightCount: z.number(),
  dayCount: z.number(),
  readyPlayers: z.array(z.string()),
  currentPlayerTurn: z.number(),
  facilitatorStep: z.string().nullable(),
});

export type GameState = z.infer<typeof gameStateSchema>;

export const createGameSchema = z.object({
  hostName: z.string().min(1).max(20),
});

export type CreateGame = z.infer<typeof createGameSchema>;

export const joinGameSchema = z.object({
  code: z.string().length(6),
  playerName: z.string().min(1).max(20),
});

export type JoinGame = z.infer<typeof joinGameSchema>;

export type WebSocketMessage =
  | { type: "game_state"; payload: GameState; playerId?: string }
  | { type: "error"; payload: { message: string } }
  | { type: "player_joined"; payload: { player: Player } }
  | { type: "player_left"; payload: { playerId: string } }
  | { type: "phase_change"; payload: { phase: GamePhase; endTime: number | null } }
  | { type: "night_result"; payload: { eliminated: string | null; saved: boolean } }
  | { type: "vote_result"; payload: { eliminated: string | null } }
  | { type: "detective_result"; payload: { targetId: string; isMafia: boolean } }
  | { type: "game_over"; payload: { winner: "mafia" | "town" } };

export type ClientMessage =
  | { type: "create_game"; payload: { hostName: string; mode?: "online" | "facilitator" } }
  | { type: "join_game"; payload: { code: string; playerName: string } }
  | { type: "start_game"; payload: { config: GameConfig } }
  | { type: "ready_for_night" }
  | { type: "mafia_vote"; payload: { targetId: string } }
  | { type: "doctor_save"; payload: { targetId: string } }
  | { type: "detective_investigate"; payload: { targetId: string } }
  | { type: "day_vote"; payload: { targetId: string } }
  | { type: "skip_vote" }
  | { type: "advance_phase" }
  | { type: "add_facilitator_player"; payload: { playerName: string } }
  | { type: "remove_facilitator_player"; payload: { playerId: string } }
  | { type: "facilitator_next_step" }
  | { type: "facilitator_night_action"; payload: { actionType: string; targetId?: string } }
  | { type: "facilitator_day_vote"; payload: { voterId: string; targetId: string | null } };

export const users = {} as any;
export const insertUserSchema = z.object({ username: z.string(), password: z.string() });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
