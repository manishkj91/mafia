import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Skull, Heart, Search, Users, ChevronRight, Eye, EyeOff, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { GameState, Player } from "@shared/schema";

interface FacilitatorGameProps {
  gameState: GameState;
  onNextStep: () => void;
  onNightAction: (actionType: string, targetId?: string) => void;
  onDayVote: (voterId: string, targetId: string | null) => void;
  onPlayAgain: () => void;
}

const roleDescriptions: Record<string, { icon: React.ReactNode; description: string; color: string }> = {
  mafia: { 
    icon: <Skull className="w-12 h-12" />, 
    description: "You are part of the Mafia. Eliminate the townspeople to win.",
    color: "text-red-500"
  },
  doctor: { 
    icon: <Heart className="w-12 h-12" />, 
    description: "You are the Doctor. Save someone each night from the Mafia.",
    color: "text-green-500"
  },
  detective: { 
    icon: <Search className="w-12 h-12" />, 
    description: "You are the Detective. Investigate one player each night.",
    color: "text-blue-500"
  },
  townsperson: { 
    icon: <Users className="w-12 h-12" />, 
    description: "You are a Townsperson. Find and eliminate the Mafia.",
    color: "text-amber-500"
  },
};

export function FacilitatorGame({ 
  gameState, 
  onNextStep, 
  onNightAction, 
  onDayVote,
  onPlayAgain 
}: FacilitatorGameProps) {
  const [roleRevealed, setRoleRevealed] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  const { phase, players, currentPlayerTurn, facilitatorStep, nightActions, eliminatedTonight, winner } = gameState;
  const alivePlayers = players.filter(p => p.isAlive);
  const currentPlayer = players[currentPlayerTurn];

  const handleNextWithReset = () => {
    setRoleRevealed(false);
    setSelectedTarget(null);
    onNextStep();
  };

  const handleNightActionConfirm = (actionType: string) => {
    if (selectedTarget) {
      onNightAction(actionType, selectedTarget);
      setSelectedTarget(null);
      onNextStep();
    }
  };

  if (phase === "game_over") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="text-center">
            <CardHeader>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                  winner === "mafia" ? "bg-red-500/20" : "bg-green-500/20"
                }`}
              >
                {winner === "mafia" ? (
                  <Skull className="w-12 h-12 text-red-500" />
                ) : (
                  <Users className="w-12 h-12 text-green-500" />
                )}
              </motion.div>
              <CardTitle className="font-display text-4xl mt-4">
                {winner === "mafia" ? "Mafia Wins!" : "Town Wins!"}
              </CardTitle>
              <CardDescription className="text-lg">
                {winner === "mafia" 
                  ? "The Mafia has taken over the town." 
                  : "The town has eliminated all Mafia members."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Role Reveal</h3>
                <div className="grid gap-2">
                  {players.map((player) => (
                    <div 
                      key={player.id}
                      className={`flex items-center justify-between px-4 py-2 rounded-md ${
                        player.isAlive ? "bg-muted/50" : "bg-muted/20 opacity-60"
                      }`}
                    >
                      <span className={!player.isAlive ? "line-through" : ""}>{player.name}</span>
                      <span className={`font-medium capitalize ${roleDescriptions[player.role || "townsperson"]?.color}`}>
                        {player.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Button size="lg" className="w-full" onClick={onPlayAgain} data-testid="button-play-again">
                Play Again
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (phase === "role_reveal") {
    const roleInfo = roleDescriptions[currentPlayer?.role || "townsperson"];
    const mafiaMembers = players.filter(p => p.role === "mafia");

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <motion.div
          key={currentPlayerTurn}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="max-w-md w-full"
        >
          <Card className="text-center bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-white">
                Pass the device to
              </CardTitle>
              <p className="text-4xl font-display font-bold text-primary mt-2">
                {currentPlayer?.name}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <AnimatePresence mode="wait">
                {!roleRevealed ? (
                  <motion.div
                    key="hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Button 
                      size="lg" 
                      className="w-full h-20"
                      onClick={() => setRoleRevealed(true)}
                      data-testid="button-reveal-role"
                    >
                      <Eye className="w-6 h-6 mr-2" />
                      Tap to Reveal Your Role
                    </Button>
                    <p className="text-sm text-slate-400 mt-4">
                      Make sure only {currentPlayer?.name} can see the screen
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="revealed"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4"
                  >
                    <div className={`${roleInfo.color} flex justify-center`}>
                      {roleInfo.icon}
                    </div>
                    <h2 className={`font-display text-3xl font-bold capitalize ${roleInfo.color}`}>
                      {currentPlayer?.role}
                    </h2>
                    <p className="text-slate-300">{roleInfo.description}</p>
                    
                    {currentPlayer?.role === "mafia" && mafiaMembers.length > 1 && (
                      <div className="bg-red-500/10 rounded-md p-4 mt-4">
                        <p className="text-sm text-red-400 mb-2">Your fellow Mafia members:</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {mafiaMembers.filter(m => m.id !== currentPlayer.id).map(m => (
                            <span key={m.id} className="bg-red-500/20 px-3 py-1 rounded-full text-red-300">
                              {m.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <Button 
                      size="lg" 
                      className="w-full mt-6"
                      onClick={handleNextWithReset}
                      data-testid="button-next-player"
                    >
                      <EyeOff className="w-5 h-5 mr-2" />
                      Hide & Continue
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="text-sm text-slate-500">
                Player {currentPlayerTurn + 1} of {players.length}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (phase === "night") {
    const step = facilitatorStep || "mafia_wake";
    
    const getDetectiveResultMessage = () => {
      if (!nightActions.detectiveTarget) return "Detective, close your eyes.";
      const target = players.find(p => p.id === nightActions.detectiveTarget);
      const result = nightActions.detectiveResult ? "IS Mafia" : "is NOT Mafia";
      return `${target?.name} ${result}. Remember this information.`;
    };

    const stepConfig: Record<string, { title: string; description: string; showTargets?: boolean; actionType?: string; roleFilter?: string }> = {
      mafia_wake: { title: "Night Falls", description: "Everyone close your eyes. Mafia, wake up and look at each other." },
      mafia_choose: { title: "Mafia's Turn", description: "Mafia, silently choose a victim to eliminate.", showTargets: true, actionType: "mafia", roleFilter: "mafia" },
      mafia_sleep: { title: "Mafia Sleep", description: "Mafia, close your eyes." },
      doctor_wake: { title: "Doctor Wakes", description: "Doctor, wake up. Choose someone to save tonight." },
      doctor_choose: { title: "Doctor's Turn", description: "Doctor, point to who you want to save.", showTargets: true, actionType: "doctor", roleFilter: "doctor" },
      doctor_sleep: { title: "Doctor Sleep", description: "Doctor, close your eyes." },
      detective_wake: { title: "Detective Wakes", description: "Detective, wake up. Choose someone to investigate." },
      detective_choose: { title: "Detective's Turn", description: "Detective, point to who you want to investigate.", showTargets: true, actionType: "detective", roleFilter: "detective" },
      detective_result: { title: "Investigation Result", description: getDetectiveResultMessage() },
      detective_sleep: { title: "Detective Sleep", description: "Detective, close your eyes." },
    };

    const currentStepConfig = stepConfig[step] || { title: "Night Phase", description: "Processing..." };
    const hasDoctor = players.some(p => p.role === "doctor" && p.isAlive);
    const hasDetective = players.some(p => p.role === "detective" && p.isAlive);

    const skipStep = () => {
      if (step === "doctor_wake" && !hasDoctor) onNextStep();
      else if (step === "doctor_choose" && !hasDoctor) onNextStep();
      else if (step === "doctor_sleep" && !hasDoctor) onNextStep();
      else if (step === "detective_wake" && !hasDetective) onNextStep();
      else if (step === "detective_choose" && !hasDetective) onNextStep();
      else if (step === "detective_result" && !hasDetective) onNextStep();
      else if (step === "detective_sleep" && !hasDetective) onNextStep();
    };

    const shouldSkip = (
      (step.includes("doctor") && !hasDoctor) ||
      (step.includes("detective") && !hasDetective)
    );

    if (shouldSkip) {
      setTimeout(skipStep, 100);
    }

    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <Card className="text-center bg-indigo-950/50 border-indigo-800">
            <CardHeader>
              <div className="w-16 h-16 mx-auto rounded-full bg-indigo-500/20 flex items-center justify-center mb-4">
                <Moon className="w-8 h-8 text-indigo-300" />
              </div>
              <CardTitle className="font-display text-3xl text-white">
                {currentStepConfig.title}
              </CardTitle>
              <CardDescription className="text-lg text-indigo-200">
                {currentStepConfig.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentStepConfig.showTargets && (
                <div className="grid gap-2">
                  {alivePlayers
                    .filter(p => currentStepConfig.roleFilter ? p.role !== currentStepConfig.roleFilter : true)
                    .map((player) => (
                      <Button
                        key={player.id}
                        variant={selectedTarget === player.id ? "default" : "ghost"}
                        className={`w-full justify-between h-12 text-base ${
                          selectedTarget === player.id 
                            ? "" 
                            : "bg-indigo-800/50 border border-indigo-600 text-white hover:bg-indigo-700/60"
                        }`}
                        onClick={() => setSelectedTarget(player.id)}
                        data-testid={`button-target-${player.id}`}
                      >
                        {player.name}
                        {selectedTarget === player.id && <Check className="w-5 h-5" />}
                      </Button>
                    ))}
                </div>
              )}

              {currentStepConfig.showTargets && currentStepConfig.actionType ? (
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!selectedTarget}
                  onClick={() => handleNightActionConfirm(currentStepConfig.actionType!)}
                  data-testid="button-confirm-action"
                >
                  Confirm Selection
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleNextWithReset}
                  data-testid="button-next-step"
                >
                  Continue
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (phase === "day_discussion") {
    const eliminatedPlayer = eliminatedTonight ? players.find(p => p.id === eliminatedTonight) : null;

    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 dark:from-amber-950 dark:to-orange-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 flex items-center justify-center mb-4">
                <Sun className="w-8 h-8 text-amber-600" />
              </div>
              <CardTitle className="font-display text-3xl">
                Day {gameState.dayCount}
              </CardTitle>
              <CardDescription className="text-lg">
                Everyone wake up and open your eyes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {eliminatedPlayer ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 rounded-lg p-6"
                >
                  <Skull className="w-12 h-12 mx-auto text-red-500 mb-4" />
                  <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                    {eliminatedPlayer.name} was eliminated last night.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-500/10 rounded-lg p-6"
                >
                  <Heart className="w-12 h-12 mx-auto text-green-500 mb-4" />
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                    Everyone survived the night!
                  </p>
                </motion.div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Remaining Players</h3>
                <div className="flex flex-wrap gap-2 justify-center">
                  {alivePlayers.map(p => (
                    <span key={p.id} className="bg-muted px-3 py-1 rounded-full text-sm">
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-muted-foreground">
                  Discuss amongst yourselves. Try to figure out who the Mafia is.
                  When ready, proceed to voting.
                </p>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={onNextStep}
                data-testid="button-start-voting"
              >
                Start Voting
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (phase === "day_voting") {
    const votingPlayers = alivePlayers.filter(p => !p.hasVoted);
    const currentVoter = votingPlayers[0];
    const allVoted = votingPlayers.length === 0;

    const voteCounts: Record<string, number> = {};
    let skipCount = 0;
    Object.entries(gameState.dayVotes).forEach(([, targetId]) => {
      if (targetId === "" || targetId === null) {
        skipCount++;
      } else {
        voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
      }
    });

    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 dark:from-amber-950 dark:to-orange-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="font-display text-2xl">
                {allVoted ? "Voting Complete" : `${currentVoter?.name}'s Vote`}
              </CardTitle>
              <CardDescription>
                {allVoted 
                  ? "All votes have been cast." 
                  : "Who do you want to eliminate?"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!allVoted && currentVoter && (
                <>
                  <div className="grid gap-2">
                    {alivePlayers
                      .filter(p => p.id !== currentVoter.id)
                      .map((player) => (
                        <Button
                          key={player.id}
                          variant="outline"
                          className="w-full justify-between"
                          onClick={() => onDayVote(currentVoter.id, player.id)}
                          data-testid={`button-vote-${player.id}`}
                        >
                          {player.name}
                          {voteCounts[player.id] > 0 && (
                            <span className="bg-primary/20 px-2 py-0.5 rounded text-sm">
                              {voteCounts[player.id]} vote{voteCounts[player.id] > 1 ? "s" : ""}
                            </span>
                          )}
                        </Button>
                      ))}
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => onDayVote(currentVoter.id, null)}
                    data-testid="button-skip-vote"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Skip Vote
                    {skipCount > 0 && (
                      <span className="ml-2 bg-muted px-2 py-0.5 rounded text-sm">
                        {skipCount}
                      </span>
                    )}
                  </Button>
                </>
              )}

              {allVoted && (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={onNextStep}
                  data-testid="button-reveal-result"
                >
                  Reveal Result
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return null;
}
