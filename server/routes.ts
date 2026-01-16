import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import {
  assignRoles,
  createEmptyNightActions,
  processNightActions,
  processDayVotes,
  checkWinCondition,
  eliminatePlayer,
  resetPlayerVotes,
  allSpecialRolesActed,
  allPlayersVoted,
} from "./gameLogic";
import type { GameState, ClientMessage, WebSocketMessage, Player } from "@shared/schema";

interface ClientConnection {
  ws: WebSocket;
  gameId: string | null;
  playerId: string | null;
}

const clients = new Map<WebSocket, ClientConnection>();
const gameClients = new Map<string, Set<WebSocket>>();

function sendToClient(ws: WebSocket, message: WebSocketMessage) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function broadcastToGame(gameId: string, message: WebSocketMessage, excludeWs?: WebSocket) {
  const gameClientSet = gameClients.get(gameId);
  if (!gameClientSet) return;

  gameClientSet.forEach((ws) => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  });
}

async function broadcastGameState(gameId: string) {
  const game = await storage.getGame(gameId);
  if (!game) return;

  broadcastToGame(gameId, { type: "game_state", payload: game });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket) => {
    const client: ClientConnection = {
      ws,
      gameId: null,
      playerId: null,
    };
    clients.set(ws, client);

    ws.on("message", async (data) => {
      try {
        const message: ClientMessage = JSON.parse(data.toString());
        await handleClientMessage(ws, client, message);
      } catch (error) {
        console.error("Error handling message:", error);
        sendToClient(ws, {
          type: "error",
          payload: { message: "Invalid message format" },
        });
      }
    });

    ws.on("close", async () => {
      const client = clients.get(ws);
      if (client?.gameId && client?.playerId) {
        const gameClientSet = gameClients.get(client.gameId);
        if (gameClientSet) {
          gameClientSet.delete(ws);
          if (gameClientSet.size === 0) {
            gameClients.delete(client.gameId);
          }
        }

        const game = await storage.getGame(client.gameId);
        if (game && game.phase === "lobby") {
          const updatedGame = await storage.removePlayer(client.gameId, client.playerId);
          if (updatedGame) {
            broadcastToGame(client.gameId, {
              type: "player_left",
              payload: { playerId: client.playerId },
            });
            await broadcastGameState(client.gameId);
          }
        }
      }
      clients.delete(ws);
    });
  });

  return httpServer;
}

async function handleClientMessage(
  ws: WebSocket,
  client: ClientConnection,
  message: ClientMessage
) {
  switch (message.type) {
    case "create_game": {
      const { hostName } = message.payload;
      const { game, playerId } = await storage.createGame(hostName);

      client.gameId = game.id;
      client.playerId = playerId;

      if (!gameClients.has(game.id)) {
        gameClients.set(game.id, new Set());
      }
      gameClients.get(game.id)!.add(ws);

      sendToClient(ws, { type: "game_state", payload: game, playerId });
      break;
    }

    case "join_game": {
      const { code, playerName } = message.payload;
      const game = await storage.getGameByCode(code);

      if (!game) {
        sendToClient(ws, {
          type: "error",
          payload: { message: "Game not found. Check the code and try again." },
        });
        return;
      }

      if (game.phase !== "lobby") {
        sendToClient(ws, {
          type: "error",
          payload: { message: "This game has already started." },
        });
        return;
      }

      const result = await storage.addPlayer(game.id, playerName);
      if (!result) {
        sendToClient(ws, {
          type: "error",
          payload: { message: "Could not join game." },
        });
        return;
      }

      client.gameId = game.id;
      client.playerId = result.playerId;

      if (!gameClients.has(game.id)) {
        gameClients.set(game.id, new Set());
      }
      gameClients.get(game.id)!.add(ws);

      const newPlayer = result.game.players.find((p) => p.id === result.playerId);
      if (newPlayer) {
        broadcastToGame(game.id, {
          type: "player_joined",
          payload: { player: newPlayer },
        }, ws);
      }

      sendToClient(ws, { type: "game_state", payload: result.game, playerId: result.playerId });
      break;
    }

    case "start_game": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game) return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player?.isHost) {
        sendToClient(ws, {
          type: "error",
          payload: { message: "Only the host can start the game." },
        });
        return;
      }

      if (game.players.length < 4) {
        sendToClient(ws, {
          type: "error",
          payload: { message: "Need at least 4 players to start." },
        });
        return;
      }

      const { config } = message.payload;
      const playersWithRoles = assignRoles(game.players, config);

      await storage.updateGame(client.gameId, {
        players: playersWithRoles,
        config,
        phase: "role_reveal",
        nightCount: 1,
      });

      await broadcastGameState(client.gameId);
      break;
    }

    case "ready_for_night": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "role_reveal") return;

      const readyPlayers = game.readyPlayers || [];
      if (!readyPlayers.includes(client.playerId)) {
        readyPlayers.push(client.playerId);
      }

      await storage.updateGame(client.gameId, { readyPlayers });

      const allReady = game.players.every((p) => readyPlayers.includes(p.id));

      if (allReady) {
        await storage.updateGame(client.gameId, {
          phase: "night",
          nightActions: createEmptyNightActions(),
          phaseEndTime: Date.now() + 60000,
          readyPlayers: [],
        });
      }

      await broadcastGameState(client.gameId);
      break;
    }

    case "mafia_vote": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "night") return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player || player.role !== "mafia" || !player.isAlive) return;

      const newNightActions = {
        ...game.nightActions,
        mafiaVotes: {
          ...game.nightActions.mafiaVotes,
          [client.playerId]: message.payload.targetId,
        },
      };

      await storage.updateGame(client.gameId, { nightActions: newNightActions });
      await broadcastGameState(client.gameId);

      await checkNightPhaseComplete(client.gameId);
      break;
    }

    case "doctor_save": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "night") return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player || player.role !== "doctor" || !player.isAlive) return;

      await storage.updateGame(client.gameId, {
        nightActions: {
          ...game.nightActions,
          doctorTarget: message.payload.targetId,
        },
      });
      await broadcastGameState(client.gameId);

      await checkNightPhaseComplete(client.gameId);
      break;
    }

    case "detective_investigate": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "night") return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player || player.role !== "detective" || !player.isAlive) return;

      const targetPlayer = game.players.find((p) => p.id === message.payload.targetId);
      if (!targetPlayer) return;

      const isMafia = targetPlayer.role === "mafia";

      await storage.updateGame(client.gameId, {
        nightActions: {
          ...game.nightActions,
          detectiveTarget: message.payload.targetId,
          detectiveResult: isMafia,
        },
      });

      sendToClient(ws, {
        type: "detective_result",
        payload: { targetId: message.payload.targetId, isMafia },
      });

      await broadcastGameState(client.gameId);
      await checkNightPhaseComplete(client.gameId);
      break;
    }

    case "day_vote": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "day_voting") return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player || !player.isAlive || player.hasVoted) return;

      const updatedPlayers = game.players.map((p) =>
        p.id === client.playerId
          ? { ...p, hasVoted: true, votedFor: message.payload.targetId }
          : p
      );

      const newDayVotes = {
        ...game.dayVotes,
        [client.playerId]: message.payload.targetId,
      };

      await storage.updateGame(client.gameId, {
        players: updatedPlayers,
        dayVotes: newDayVotes,
      });

      await broadcastGameState(client.gameId);
      await checkDayVotingComplete(client.gameId);
      break;
    }

    case "skip_vote": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.phase !== "day_voting") return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player || !player.isAlive || player.hasVoted) return;

      const updatedPlayers = game.players.map((p) =>
        p.id === client.playerId ? { ...p, hasVoted: true, votedFor: null } : p
      );

      const newDayVotes = {
        ...game.dayVotes,
        [client.playerId]: "",
      };

      await storage.updateGame(client.gameId, { 
        players: updatedPlayers,
        dayVotes: newDayVotes,
      });
      await broadcastGameState(client.gameId);
      await checkDayVotingComplete(client.gameId);
      break;
    }

    case "advance_phase": {
      if (!client.gameId || !client.playerId) return;

      const game = await storage.getGame(client.gameId);
      if (!game) return;

      const player = game.players.find((p) => p.id === client.playerId);
      if (!player?.isHost) return;

      if (game.phase === "day_discussion") {
        await storage.updateGame(client.gameId, {
          phase: "day_voting",
          phaseEndTime: Date.now() + 90000,
        });
        await broadcastGameState(client.gameId);
      }
      break;
    }
  }
}

async function checkNightPhaseComplete(gameId: string) {
  const game = await storage.getGame(gameId);
  if (!game || game.phase !== "night") return;

  if (!allSpecialRolesActed(game)) return;

  const { eliminatedId, saved } = processNightActions(game);

  let updatedGame = game;
  if (eliminatedId) {
    updatedGame = eliminatePlayer(game, eliminatedId);
  }

  const winner = checkWinCondition(updatedGame);

  if (winner) {
    await storage.updateGame(gameId, {
      ...updatedGame,
      phase: "game_over",
      winner,
      eliminatedTonight: eliminatedId,
    });
    broadcastToGame(gameId, { type: "game_over", payload: { winner } });
  } else {
    await storage.updateGame(gameId, {
      ...resetPlayerVotes(updatedGame),
      phase: "day_discussion",
      dayCount: game.dayCount + 1,
      eliminatedTonight: eliminatedId,
      nightActions: createEmptyNightActions(),
      phaseEndTime: null,
    });
  }

  await broadcastGameState(gameId);
}

async function checkDayVotingComplete(gameId: string) {
  const game = await storage.getGame(gameId);
  if (!game || game.phase !== "day_voting") return;

  if (!allPlayersVoted(game)) return;

  const eliminatedId = processDayVotes(game);

  let updatedGame = game;
  if (eliminatedId) {
    updatedGame = eliminatePlayer(game, eliminatedId);
  }

  const winner = checkWinCondition(updatedGame);

  if (winner) {
    await storage.updateGame(gameId, {
      ...updatedGame,
      phase: "game_over",
      winner,
      eliminatedToday: eliminatedId,
    });
    broadcastToGame(gameId, { type: "game_over", payload: { winner } });
  } else {
    await storage.updateGame(gameId, {
      ...resetPlayerVotes(updatedGame),
      phase: "night",
      nightCount: game.nightCount + 1,
      eliminatedToday: eliminatedId,
      eliminatedTonight: null,
      nightActions: createEmptyNightActions(),
      phaseEndTime: Date.now() + 60000,
    });
  }

  await broadcastGameState(gameId);
}
