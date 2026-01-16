import { useState, useEffect, useCallback, useRef } from "react";
import type { GameState, ClientMessage, WebSocketMessage } from "@shared/schema";

type ConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export function useGameSocket() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    setConnectionStatus("connecting");
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      setConnectionStatus("connected");
      setError(null);
    };

    socket.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        handleMessage(message);
      } catch (err) {
        console.error("Failed to parse message:", err);
      }
    };

    socket.onerror = () => {
      setConnectionStatus("error");
      setError("Connection error. Please try again.");
    };

    socket.onclose = () => {
      setConnectionStatus("disconnected");
      socketRef.current = null;
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(() => {
        if (gameState) {
          connect();
        }
      }, 3000);
    };
  }, [gameState]);

  const handleMessage = (message: WebSocketMessage) => {
    switch (message.type) {
      case "game_state":
        setGameState(message.payload);
        if (message.playerId) {
          setPlayerId(message.playerId);
          sessionStorage.setItem("mafiaPlayerId", message.playerId);
        }
        break;
      case "error":
        setError(message.payload.message);
        break;
      case "player_joined":
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            players: [...prev.players, message.payload.player],
          };
        });
        break;
      case "player_left":
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            players: prev.players.filter((p) => p.id !== message.payload.playerId),
          };
        });
        break;
      case "phase_change":
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            phase: message.payload.phase,
            phaseEndTime: message.payload.endTime,
          };
        });
        break;
      case "detective_result":
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            nightActions: {
              ...prev.nightActions,
              detectiveResult: message.payload.isMafia,
            },
          };
        });
        break;
      case "game_over":
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            phase: "game_over",
            winner: message.payload.winner,
          };
        });
        break;
    }
  };

  const sendMessage = useCallback((message: ClientMessage) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    }
  }, []);

  const waitForConnection = useCallback((callback: () => void) => {
    const checkConnection = () => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        callback();
      } else {
        setTimeout(checkConnection, 50);
      }
    };
    checkConnection();
  }, []);

  const createGame = useCallback((hostName: string, mode?: "online" | "facilitator") => {
    connect();
    waitForConnection(() => {
      sendMessage({ type: "create_game", payload: { hostName, mode } });
    });
  }, [connect, sendMessage, waitForConnection]);

  const joinGame = useCallback((code: string, playerName: string) => {
    connect();
    waitForConnection(() => {
      sendMessage({ type: "join_game", payload: { code: code.toUpperCase(), playerName } });
    });
  }, [connect, sendMessage, waitForConnection]);

  const startGame = useCallback((config: { mafiaCount: number; doctorCount: number; detectiveCount: number }) => {
    sendMessage({ type: "start_game", payload: { config } });
  }, [sendMessage]);

  const readyForNight = useCallback(() => {
    sendMessage({ type: "ready_for_night" });
  }, [sendMessage]);

  const mafiaVote = useCallback((targetId: string) => {
    sendMessage({ type: "mafia_vote", payload: { targetId } });
  }, [sendMessage]);

  const doctorSave = useCallback((targetId: string) => {
    sendMessage({ type: "doctor_save", payload: { targetId } });
  }, [sendMessage]);

  const detectiveInvestigate = useCallback((targetId: string) => {
    sendMessage({ type: "detective_investigate", payload: { targetId } });
  }, [sendMessage]);

  const dayVote = useCallback((targetId: string) => {
    sendMessage({ type: "day_vote", payload: { targetId } });
  }, [sendMessage]);

  const skipVote = useCallback(() => {
    sendMessage({ type: "skip_vote" });
  }, [sendMessage]);

  const advancePhase = useCallback(() => {
    sendMessage({ type: "advance_phase" });
  }, [sendMessage]);

  const addFacilitatorPlayer = useCallback((playerName: string) => {
    sendMessage({ type: "add_facilitator_player", payload: { playerName } });
  }, [sendMessage]);

  const removeFacilitatorPlayer = useCallback((playerId: string) => {
    sendMessage({ type: "remove_facilitator_player", payload: { playerId } });
  }, [sendMessage]);

  const facilitatorNextStep = useCallback(() => {
    sendMessage({ type: "facilitator_next_step" });
  }, [sendMessage]);

  const facilitatorNightAction = useCallback((actionType: string, targetId?: string) => {
    sendMessage({ type: "facilitator_night_action", payload: { actionType, targetId } });
  }, [sendMessage]);

  const facilitatorDayVote = useCallback((voterId: string, targetId: string | null) => {
    sendMessage({ type: "facilitator_day_vote", payload: { voterId, targetId } });
  }, [sendMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    socketRef.current?.close();
    setGameState(null);
    setPlayerId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      socketRef.current?.close();
    };
  }, []);

  const currentPlayer = gameState?.players.find((p) => p.id === playerId);

  return {
    gameState,
    playerId,
    setPlayerId,
    currentPlayer,
    connectionStatus,
    error,
    setError,
    createGame,
    joinGame,
    startGame,
    readyForNight,
    mafiaVote,
    doctorSave,
    detectiveInvestigate,
    dayVote,
    skipVote,
    advancePhase,
    addFacilitatorPlayer,
    removeFacilitatorPlayer,
    facilitatorNextStep,
    facilitatorNightAction,
    facilitatorDayVote,
    disconnect,
  };
}
