import { useEffect } from "react";
import { useGameSocket } from "@/hooks/useGameSocket";
import Home from "./Home";
import { GameLobby } from "@/components/GameLobby";
import { RoleReveal } from "@/components/RoleReveal";
import { NightPhase } from "@/components/NightPhase";
import { DayPhase } from "@/components/DayPhase";
import { GameOver } from "@/components/GameOver";
import { FacilitatorSetup } from "@/components/FacilitatorSetup";
import { FacilitatorGame } from "@/components/FacilitatorGame";
import { Loader2 } from "lucide-react";

export default function Game() {
  const {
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
  } = useGameSocket();

  useEffect(() => {
    const storedId = sessionStorage.getItem("mafiaPlayerId");
    if (storedId && !playerId) {
      setPlayerId(storedId);
    }
  }, [playerId, setPlayerId]);

  const handleCreateGame = (hostName: string, mode?: "online" | "facilitator") => {
    setError(null);
    createGame(hostName, mode);
  };

  const handleJoinGame = (code: string, playerName: string) => {
    setError(null);
    joinGame(code, playerName);
  };

  const handleLeave = () => {
    disconnect();
    sessionStorage.removeItem("mafiaPlayerId");
  };

  const handlePlayAgain = () => {
    handleLeave();
  };

  const actualCurrentPlayer = gameState?.players.find(p => p.id === playerId);
  const isFacilitatorMode = gameState?.mode === "facilitator";

  const isConnecting = connectionStatus === "connecting";

  if (isConnecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Connecting to game...</p>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <Home
        onCreateGame={handleCreateGame}
        onJoinGame={handleJoinGame}
        error={error}
        isConnecting={isConnecting}
      />
    );
  }

  if (isFacilitatorMode) {
    if (gameState.phase === "lobby") {
      return (
        <FacilitatorSetup
          players={gameState.players}
          onAddPlayer={addFacilitatorPlayer}
          onRemovePlayer={removeFacilitatorPlayer}
          onStartGame={startGame}
          onBack={handleLeave}
        />
      );
    }

    return (
      <FacilitatorGame
        gameState={gameState}
        onNextStep={facilitatorNextStep}
        onNightAction={facilitatorNightAction}
        onDayVote={facilitatorDayVote}
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  if (!actualCurrentPlayer) {
    return (
      <Home
        onCreateGame={handleCreateGame}
        onJoinGame={handleJoinGame}
        error={error}
        isConnecting={isConnecting}
      />
    );
  }

  const mafiaMembers = gameState.players.filter(p => p.role === "mafia");

  switch (gameState.phase) {
    case "lobby":
      return (
        <GameLobby
          gameCode={gameState.code}
          players={gameState.players}
          currentPlayer={actualCurrentPlayer}
          onStartGame={startGame}
          onLeave={handleLeave}
        />
      );

    case "role_reveal":
      return (
        <RoleReveal
          player={actualCurrentPlayer}
          mafiaMembers={actualCurrentPlayer.role === "mafia" ? mafiaMembers : undefined}
          onReady={readyForNight}
        />
      );

    case "night":
      return (
        <NightPhase
          players={gameState.players}
          currentPlayer={actualCurrentPlayer}
          nightActions={gameState.nightActions}
          phaseEndTime={gameState.phaseEndTime}
          nightCount={gameState.nightCount}
          onMafiaVote={mafiaVote}
          onDoctorSave={doctorSave}
          onDetectiveInvestigate={detectiveInvestigate}
        />
      );

    case "day_discussion":
    case "day_voting":
      return (
        <DayPhase
          players={gameState.players}
          currentPlayer={actualCurrentPlayer}
          phase={gameState.phase}
          dayVotes={gameState.dayVotes}
          eliminatedTonight={gameState.eliminatedTonight}
          phaseEndTime={gameState.phaseEndTime}
          dayCount={gameState.dayCount}
          onVote={dayVote}
          onSkipVote={skipVote}
          isHost={actualCurrentPlayer.isHost}
          onAdvancePhase={advancePhase}
        />
      );

    case "game_over":
      return (
        <GameOver
          winner={gameState.winner!}
          players={gameState.players}
          currentPlayer={actualCurrentPlayer}
          onPlayAgain={handlePlayAgain}
        />
      );

    default:
      return null;
  }
}
