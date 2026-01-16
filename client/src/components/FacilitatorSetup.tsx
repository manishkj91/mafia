import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Users, Play, ArrowLeft, Skull, Heart, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Player, GameConfig } from "@shared/schema";

interface FacilitatorSetupProps {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onStartGame: (config: GameConfig) => void;
  onBack: () => void;
}

export function FacilitatorSetup({ 
  players, 
  onAddPlayer, 
  onRemovePlayer, 
  onStartGame,
  onBack 
}: FacilitatorSetupProps) {
  const [playerName, setPlayerName] = useState("");
  const [mafiaCount, setMafiaCount] = useState(1);
  const [doctorCount, setDoctorCount] = useState(1);
  const [detectiveCount, setDetectiveCount] = useState(1);

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      onAddPlayer(playerName.trim());
      setPlayerName("");
    }
  };

  const handleStartGame = () => {
    onStartGame({ mafiaCount, doctorCount, detectiveCount });
  };

  const minPlayers = 4;
  const canStart = players.length >= minPlayers;
  const townCount = players.length - mafiaCount - doctorCount - detectiveCount;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-facilitator">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display text-3xl font-bold">Facilitator Mode</h1>
            <p className="text-muted-foreground">Add all players, then start the game</p>
          </div>
        </motion.div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Add Players ({players.length})
            </CardTitle>
            <CardDescription>
              Enter each player's name. You need at least {minPlayers} players.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddPlayer} className="flex gap-2">
              <Input
                placeholder="Player name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
                className="flex-1"
                data-testid="input-facilitator-player-name"
              />
              <Button type="submit" disabled={!playerName.trim()} data-testid="button-add-player">
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </form>

            <AnimatePresence>
              {players.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center justify-between bg-muted/50 rounded-md px-4 py-3"
                      data-testid={`player-item-${index}`}
                    >
                      <span className="font-medium">{player.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemovePlayer(player.id)}
                        data-testid={`button-remove-player-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {players.length >= minPlayers && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Role Configuration</CardTitle>
                <CardDescription>
                  Adjust the number of each role. Remaining players will be Townspeople.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                      <Skull className="w-5 h-5" />
                      <span className="font-semibold">Mafia</span>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setMafiaCount(Math.max(1, mafiaCount - 1))}
                        disabled={mafiaCount <= 1}
                        data-testid="button-mafia-decrease"
                      >
                        -
                      </Button>
                      <span className="w-10 h-10 flex items-center justify-center bg-red-500/20 rounded-md text-xl font-bold text-red-600 dark:text-red-400">
                        {mafiaCount}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setMafiaCount(mafiaCount + 1)}
                        disabled={mafiaCount + doctorCount + detectiveCount >= players.length - 1}
                        data-testid="button-mafia-increase"
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                      <Heart className="w-5 h-5" />
                      <span className="font-semibold">Doctor</span>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDoctorCount(Math.max(0, doctorCount - 1))}
                        disabled={doctorCount <= 0}
                        data-testid="button-doctor-decrease"
                      >
                        -
                      </Button>
                      <span className="w-10 h-10 flex items-center justify-center bg-green-500/20 rounded-md text-xl font-bold text-green-600 dark:text-green-400">
                        {doctorCount}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDoctorCount(doctorCount + 1)}
                        disabled={mafiaCount + doctorCount + detectiveCount >= players.length - 1}
                        data-testid="button-doctor-increase"
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                      <Search className="w-5 h-5" />
                      <span className="font-semibold">Detective</span>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDetectiveCount(Math.max(0, detectiveCount - 1))}
                        disabled={detectiveCount <= 0}
                        data-testid="button-detective-decrease"
                      >
                        -
                      </Button>
                      <span className="w-10 h-10 flex items-center justify-center bg-blue-500/20 rounded-md text-xl font-bold text-blue-600 dark:text-blue-400">
                        {detectiveCount}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDetectiveCount(detectiveCount + 1)}
                        disabled={mafiaCount + doctorCount + detectiveCount >= players.length - 1}
                        data-testid="button-detective-increase"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center justify-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground">Townspeople:</span>
                    <span className="w-10 h-10 flex items-center justify-center bg-background rounded-md text-xl font-bold border">
                      {townCount}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Button
          size="lg"
          className="w-full h-14 font-semibold"
          disabled={!canStart}
          onClick={handleStartGame}
          data-testid="button-start-facilitator-game"
        >
          <Play className="w-5 h-5 mr-2" />
          {canStart ? "Start Game" : `Need ${minPlayers - players.length} more players`}
        </Button>
      </div>
    </div>
  );
}
