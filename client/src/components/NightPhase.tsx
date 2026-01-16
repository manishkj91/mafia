import { useState } from "react";
import { motion } from "framer-motion";
import { Moon, Skull, Shield, Eye, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayerGrid } from "./PlayerCard";
import { PhaseTimer } from "./PhaseTimer";
import type { Player, RoleType, NightActions } from "@shared/schema";

interface NightPhaseProps {
  players: Player[];
  currentPlayer: Player;
  nightActions: NightActions;
  phaseEndTime: number | null;
  nightCount: number;
  onMafiaVote: (targetId: string) => void;
  onDoctorSave: (targetId: string) => void;
  onDetectiveInvestigate: (targetId: string) => void;
}

export function NightPhase({
  players,
  currentPlayer,
  nightActions,
  phaseEndTime,
  nightCount,
  onMafiaVote,
  onDoctorSave,
  onDetectiveInvestigate,
}: NightPhaseProps) {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  const alivePlayers = players.filter(p => p.isAlive);
  const otherAlivePlayers = alivePlayers.filter(p => p.id !== currentPlayer.id);
  const role = currentPlayer.role as RoleType;

  const hasActed = (() => {
    switch (role) {
      case "mafia":
        return !!nightActions.mafiaVotes[currentPlayer.id];
      case "doctor":
        return !!nightActions.doctorTarget;
      case "detective":
        return !!nightActions.detectiveTarget;
      default:
        return true;
    }
  })();

  const mafiaMembers = players.filter(p => p.role === "mafia" && p.isAlive);
  const mafiaVoteCount: Record<string, number> = {};
  Object.values(nightActions.mafiaVotes).forEach((targetId) => {
    mafiaVoteCount[targetId] = (mafiaVoteCount[targetId] || 0) + 1;
  });

  const handleConfirm = () => {
    if (!selectedTarget) return;
    
    switch (role) {
      case "mafia":
        onMafiaVote(selectedTarget);
        break;
      case "doctor":
        onDoctorSave(selectedTarget);
        break;
      case "detective":
        onDetectiveInvestigate(selectedTarget);
        break;
    }
    setSelectedTarget(null);
  };

  const getRoleContent = () => {
    switch (role) {
      case "mafia":
        return {
          icon: Skull,
          color: "text-red-500",
          title: "Choose Your Target",
          description: "Select a player to eliminate tonight. Coordinate with your fellow Mafia.",
          actionLabel: "Confirm Target",
          canSelectSelf: false,
        };
      case "doctor":
        return {
          icon: Shield,
          color: "text-emerald-500",
          title: "Choose Who to Protect",
          description: "Select a player to save from the Mafia's attack tonight.",
          actionLabel: "Protect Player",
          canSelectSelf: true,
        };
      case "detective":
        return {
          icon: Eye,
          color: "text-violet-500",
          title: "Choose Who to Investigate",
          description: "Select a player to discover if they are a member of the Mafia.",
          actionLabel: "Investigate Player",
          canSelectSelf: false,
        };
      default:
        return null;
    }
  };

  const roleContent = getRoleContent();
  const RoleIcon = roleContent?.icon || Moon;

  const selectablePlayers = roleContent?.canSelectSelf ? alivePlayers : otherAlivePlayers;

  return (
    <div className="min-h-screen bg-background dark p-4">
      <PhaseTimer endTime={phaseEndTime} />
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto pt-8 pb-24 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Moon className="w-8 h-8 text-primary" />
            <h1 className="font-display text-4xl font-bold">Night {nightCount}</h1>
          </div>
          <p className="text-muted-foreground">
            The town sleeps while secret actions take place...
          </p>
        </div>

        {!currentPlayer.isAlive ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Moon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold">You Are Watching</h2>
              <p className="text-muted-foreground">
                You have been eliminated and can only observe the remaining game.
              </p>
            </CardContent>
          </Card>
        ) : role === "townsperson" ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold">You Are Sleeping</h2>
              <p className="text-muted-foreground">
                As a townsperson, you have no special powers at night. 
                Wait for the day to begin and use your vote wisely.
              </p>
            </CardContent>
          </Card>
        ) : hasActed ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold">Action Submitted</h2>
              <p className="text-muted-foreground">
                Your choice has been recorded. Waiting for other players...
              </p>
              
              {nightActions.detectiveResult !== null && role === "detective" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-4 rounded-lg ${nightActions.detectiveResult ? "bg-red-500/10 border-red-500/30" : "bg-emerald-500/10 border-emerald-500/30"} border`}
                >
                  <p className="font-semibold">
                    Investigation Result:
                  </p>
                  <p className={nightActions.detectiveResult ? "text-red-500" : "text-emerald-500"}>
                    {nightActions.detectiveResult ? "This player IS a Mafia member!" : "This player is NOT Mafia."}
                  </p>
                </motion.div>
              )}
            </CardContent>
          </Card>
        ) : roleContent ? (
          <Card>
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <RoleIcon className={`w-8 h-8 ${roleContent.color}`} />
              </div>
              <CardTitle className="font-display text-2xl">{roleContent.title}</CardTitle>
              <p className="text-muted-foreground text-sm">{roleContent.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {role === "mafia" && mafiaMembers.length > 1 && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-sm font-medium text-red-500 mb-2">Mafia Votes:</p>
                  <div className="flex flex-wrap gap-2">
                    {mafiaMembers.map((m) => {
                      const votedFor = nightActions.mafiaVotes[m.id];
                      const votedPlayer = players.find(p => p.id === votedFor);
                      return (
                        <Badge key={m.id} variant="secondary" className="text-xs">
                          {m.name}: {votedPlayer ? votedPlayer.name : "Voting..."}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              <PlayerGrid
                players={selectablePlayers}
                selectablePlayerIds={selectablePlayers.map(p => p.id)}
                selectedPlayerId={selectedTarget}
                onSelect={setSelectedTarget}
                size="md"
              />

              <Button
                size="lg"
                className="w-full h-14 font-semibold"
                disabled={!selectedTarget}
                onClick={handleConfirm}
                data-testid="button-confirm-action"
              >
                {roleContent.actionLabel}
              </Button>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Alive Players ({alivePlayers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2">
              {alivePlayers.map((p) => (
                <div 
                  key={p.id} 
                  className="flex items-center gap-2 p-2 rounded-md bg-muted/50"
                >
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                    {p.name[0].toUpperCase()}
                  </div>
                  <span className="text-sm truncate">{p.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
