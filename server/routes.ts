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
      const { hostName, mode } = message.payload;
      const { game, playerId } = await storage.createGame(hostName, mode || "online");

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
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game) return;

      if (game.mode === "online") {
        if (!client.playerId) return;
        const player = game.players.find((p) => p.id === client.playerId);
        if (!player?.isHost) {
          sendToClient(ws, {
            type: "error",
            payload: { message: "Only the host can start the game." },
          });
          return;
        }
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
        currentPlayerTurn: 0,
        facilitatorStep: null,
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

    case "add_facilitator_player": {
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.mode !== "facilitator" || game.phase !== "lobby") return;

      const result = await storage.addPlayer(game.id, message.payload.playerName);
      if (result) {
        await broadcastGameState(client.gameId);
      }
      break;
    }

    case "remove_facilitator_player": {
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.mode !== "facilitator" || game.phase !== "lobby") return;

      await storage.removePlayer(game.id, message.payload.playerId);
      await broadcastGameState(client.gameId);
      break;
    }

    case "facilitator_next_step": {
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.mode !== "facilitator") return;

      await handleFacilitatorNextStep(client.gameId, game);
      await broadcastGameState(client.gameId);
      break;
    }

    case "facilitator_night_action": {
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.mode !== "facilitator" || game.phase !== "night") return;

      const { actionType, targetId } = message.payload;
      
      if (actionType === "mafia" && targetId) {
        await storage.updateGame(client.gameId, {
          nightActions: { ...game.nightActions, mafiaTarget: targetId },
        });
      } else if (actionType === "doctor" && targetId) {
        await storage.updateGame(client.gameId, {
          nightActions: { ...game.nightActions, doctorTarget: targetId },
        });
      } else if (actionType === "detective" && targetId) {
        const targetPlayer = game.players.find(p => p.id === targetId);
        const isMafia = targetPlayer?.role === "mafia";
        await storage.updateGame(client.gameId, {
          nightActions: { ...game.nightActions, detectiveTarget: targetId, detectiveResult: isMafia },
        });
      }

      await broadcastGameState(client.gameId);
      break;
    }

    case "facilitator_day_vote": {
      if (!client.gameId) return;

      const game = await storage.getGame(client.gameId);
      if (!game || game.mode !== "facilitator" || game.phase !== "day_voting") return;

      const { voterId, targetId } = message.payload;
      
      const updatedPlayers = game.players.map(p =>
        p.id === voterId ? { ...p, hasVoted: true, votedFor: targetId } : p
      );
      
      const newDayVotes = { ...game.dayVotes, [voterId]: targetId || "" };

      await storage.updateGame(client.gameId, {
        players: updatedPlayers,
        dayVotes: newDayVotes,
      });

      await broadcastGameState(client.gameId);
      break;
    }
  }
}

async function handleFacilitatorNextStep(gameId: string, game: GameState) {
  const currentStep = game.facilitatorStep;
  
  if (game.phase === "role_reveal") {
    const nextPlayerIndex = game.currentPlayerTurn + 1;
    if (nextPlayerIndex >= game.players.length) {
      await storage.updateGame(gameId, {
        phase: "night",
        nightActions: createEmptyNightActions(),
        currentPlayerTurn: 0,
        facilitatorStep: "mafia_wake",
      });
    } else {
      await storage.updateGame(gameId, { currentPlayerTurn: nextPlayerIndex });
    }
  } else if (game.phase === "night") {
    const steps = ["mafia_wake", "mafia_choose", "mafia_sleep", "doctor_wake", "doctor_choose", "doctor_sleep", "detective_wake", "detective_choose", "detective_result", "detective_sleep", "night_end"];
    const currentIndex = steps.indexOf(currentStep || "mafia_wake");
    const nextStep = steps[currentIndex + 1];
    
    if (nextStep === "night_end") {
      const { eliminatedId } = processNightActions(game);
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
          facilitatorStep: null,
        });
      } else {
        await storage.updateGame(gameId, {
          ...resetPlayerVotes(updatedGame),
          phase: "day_discussion",
          dayCount: game.dayCount + 1,
          eliminatedTonight: eliminatedId,
          nightActions: createEmptyNightActions(),
          facilitatorStep: "discussion",
        });
      }
    } else {
      await storage.updateGame(gameId, { facilitatorStep: nextStep });
    }
  } else if (game.phase === "day_discussion") {
    await storage.updateGame(gameId, {
      phase: "day_voting",
      facilitatorStep: "voting",
      currentPlayerTurn: 0,
    });
  } else if (game.phase === "day_voting") {
    const allVoted = game.players.filter(p => p.isAlive).every(p => p.hasVoted);
    if (allVoted) {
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
          facilitatorStep: null,
        });
      } else {
        await storage.updateGame(gameId, {
          ...resetPlayerVotes(updatedGame),
          phase: "night",
          nightCount: game.nightCount + 1,
          eliminatedToday: eliminatedId,
          eliminatedTonight: null,
          nightActions: createEmptyNightActions(),
          facilitatorStep: "mafia_wake",
        });
      }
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
