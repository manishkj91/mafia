import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, MessageCircle, Vote, Skull, Heart, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayerGrid } from "./PlayerCard";
import { PhaseTimer } from "./PhaseTimer";
import type { Player, GamePhase } from "@shared/schema";

interface DayPhaseProps {
  players: Player[];
  currentPlayer: Player;
  phase: GamePhase;
  dayVotes: Record<string, string>;
  eliminatedTonight: string | null;
  phaseEndTime: number | null;
  dayCount: number;
  onVote: (targetId: string) => void;
  onSkipVote: () => void;
  isHost: boolean;
  onAdvancePhase: () => void;
}

export function DayPhase({
  players,
  currentPlayer,
  phase,
  dayVotes,
  eliminatedTonight,
  phaseEndTime,
  dayCount,
  onVote,
  onSkipVote,
  isHost,
  onAdvancePhase,
}: DayPhaseProps) {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [showNightResult, setShowNightResult] = useState(!!eliminatedTonight);

  const alivePlayers = players.filter(p => p.isAlive);
  const otherAlivePlayers = alivePlayers.filter(p => p.id !== currentPlayer.id);
  const eliminatedPlayer = players.find(p => p.id === eliminatedTonight);
  const hasVoted = currentPlayer.hasVoted;

  const voteCounts: Record<string, number> = {};
  Object.values(dayVotes).forEach((targetId) => {
    voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
  });

  const handleConfirmVote = () => {
    if (!selectedTarget) return;
    onVote(selectedTarget);
    setSelectedTarget(null);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <PhaseTimer endTime={phaseEndTime} />
      
      <AnimatePresence>
        {showNightResult && eliminatedPlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setShowNightResult(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-card p-8 rounded-lg max-w-md w-full text-center space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-destructive/20 flex items-center justify-center">
                <Skull className="w-10 h-10 text-destructive" />
              </div>
              
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-destructive">
                  Tragedy Strikes!
                </h2>
                <p className="text-xl">
                  <span className="font-semibold">{eliminatedPlayer.name}</span> was found eliminated this morning.
                </p>
                <p className="text-muted-foreground">
                  They were a <span className="font-semibold">{eliminatedPlayer.role}</span>.
                </p>
              </div>

              <Button 
                onClick={() => setShowNightResult(false)}
                className="w-full"
                data-testid="button-dismiss-result"
              >
                Continue to Discussion
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showNightResult && eliminatedTonight === null && dayCount > 1 && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-card p-8 rounded-lg max-w-md w-full text-center space-y-6"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Heart className="w-10 h-10 text-emerald-500" />
              </div>
              
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-emerald-500">
                  A Peaceful Night
                </h2>
                <p className="text-xl">
                  No one was eliminated last night!
                </p>
                <p className="text-muted-foreground">
                  The Doctor must have saved someone, or the Mafia couldn't agree.
                </p>
              </div>

              <Button 
                onClick={() => {}}
                className="w-full"
              >
                Continue to Discussion
              </Button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto pt-8 pb-24 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Sun className="w-8 h-8 text-amber-500" />
            <h1 className="font-display text-4xl font-bold">Day {dayCount}</h1>
          </div>
          <p className="text-muted-foreground">
            {phase === "day_discussion" 
              ? "Discuss and debate who might be Mafia..." 
              : "Vote to eliminate a suspect!"}
          </p>
        </div>

        {phase === "day_discussion" ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center">
                <MessageCircle className="w-8 h-8 text-amber-500" />
              </div>
              <h2 className="font-display text-2xl font-bold">Discussion Time</h2>
              <p className="text-muted-foreground">
                Talk with other players about what happened last night. 
                Share suspicions, defend yourself, and try to find the Mafia!
              </p>
              
              {isHost && (
                <Button 
                  size="lg"
                  className="w-full h-14 font-semibold mt-4"
                  onClick={onAdvancePhase}
                  data-testid="button-start-voting"
                >
                  Start Voting
                </Button>
              )}
            </CardContent>
          </Card>
        ) : !currentPlayer.isAlive ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <X className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold">You Are Watching</h2>
              <p className="text-muted-foreground">
                You have been eliminated and cannot vote.
              </p>
            </CardContent>
          </Card>
        ) : hasVoted ? (
          <Card className="p-8 text-center">
            <CardContent className="space-y-4 p-0">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold">Vote Cast</h2>
              <p className="text-muted-foreground">
                Your vote has been recorded. Waiting for other players...
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center mb-4">
                <Vote className="w-8 h-8 text-amber-500" />
              </div>
              <CardTitle className="font-display text-2xl">Cast Your Vote</CardTitle>
              <p className="text-muted-foreground text-sm">
                Select a player you believe is Mafia, or skip your vote.
              </p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <PlayerGrid
                players={otherAlivePlayers}
                selectablePlayerIds={otherAlivePlayers.map(p => p.id)}
                selectedPlayerId={selectedTarget}
                onSelect={setSelectedTarget}
                size="md"
                votes={dayVotes}
              />

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  className="flex-1 h-14 font-semibold"
                  onClick={onSkipVote}
                  data-testid="button-skip-vote"
                >
                  Skip Vote
                </Button>
                <Button
                  size="lg"
                  className="flex-1 h-14 font-semibold"
                  disabled={!selectedTarget}
                  onClick={handleConfirmVote}
                  data-testid="button-confirm-vote"
                >
                  Vote to Eliminate
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Vote Tally</CardTitle>
              <Badge variant="secondary">
                {Object.keys(dayVotes).length} / {alivePlayers.length} voted
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alivePlayers.map((player) => {
                const votes = voteCounts[player.id] || 0;
                const percentage = (votes / alivePlayers.length) * 100;
                
                return (
                  <div key={player.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{player.name}</span>
                      <span className="font-medium">{votes} vote{votes !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">
              Alive Players ({alivePlayers.length})
            </CardTitle>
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
                  {dayVotes[p.id] && <Check className="w-3 h-3 text-primary ml-auto flex-shrink-0" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
