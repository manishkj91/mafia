import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Copy, Check, Settings, Minus, Plus, Play, Crown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Player, GameConfig } from "@shared/schema";

interface GameLobbyProps {
  gameCode: string;
  players: Player[];
  currentPlayer: Player;
  onStartGame: (config: GameConfig) => void;
  onLeave: () => void;
}

export function GameLobby({ 
  gameCode, 
  players, 
  currentPlayer, 
  onStartGame,
  onLeave,
}: GameLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mafiaCount, setMafiaCount] = useState(1);
  const [doctorCount, setDoctorCount] = useState(1);
  const [detectiveCount, setDetectiveCount] = useState(1);
  const { toast } = useToast();

  const isHost = currentPlayer.isHost;
  const playerCount = players.length;
  const minPlayers = 4;
  const specialRoles = mafiaCount + doctorCount + detectiveCount;
  const townspersonCount = Math.max(0, playerCount - specialRoles);

  const canStart = playerCount >= minPlayers && specialRoles <= playerCount;

  const copyCode = async () => {
    await navigator.clipboard.writeText(gameCode);
    setCopied(true);
    toast({
      title: "Code copied!",
      description: "Share this code with your friends to join.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = () => {
    if (!canStart) return;
    onStartGame({ mafiaCount, doctorCount, detectiveCount });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto pt-8 pb-24 space-y-6"
      >
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onLeave}
            data-testid="button-leave-lobby"
          >
            <LogOut className="w-5 h-5" />
          </Button>
          
          {isHost && (
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => setShowSettings(!showSettings)}
              data-testid="button-settings"
            >
              <Settings className="w-5 h-5" />
            </Button>
          )}
        </div>

        <div className="text-center space-y-4">
          <h1 className="font-display text-4xl font-bold">Game Lobby</h1>
          
          <Card 
            className="inline-flex items-center gap-3 px-6 py-4 cursor-pointer hover-elevate"
            onClick={copyCode}
            data-testid="button-copy-code"
          >
            <div className="text-left">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Game Code</p>
              <p className="font-display text-3xl font-bold tracking-widest">{gameCode}</p>
            </div>
            {copied ? (
              <Check className="w-6 h-6 text-emerald-500" />
            ) : (
              <Copy className="w-6 h-6 text-muted-foreground" />
            )}
          </Card>
          
          <p className="text-muted-foreground">
            Share this code with friends to join the game
          </p>
        </div>

        {showSettings && isHost && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Game Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base">Mafia Members</Label>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setMafiaCount(Math.max(1, mafiaCount - 1))}
                        disabled={mafiaCount <= 1}
                        data-testid="button-decrease-mafia"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-display text-xl font-bold">{mafiaCount}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setMafiaCount(Math.min(5, mafiaCount + 1))}
                        disabled={mafiaCount >= 5 || specialRoles >= playerCount}
                        data-testid="button-increase-mafia"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-base">Doctors</Label>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDoctorCount(Math.max(0, doctorCount - 1))}
                        disabled={doctorCount <= 0}
                        data-testid="button-decrease-doctor"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-display text-xl font-bold">{doctorCount}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDoctorCount(Math.min(2, doctorCount + 1))}
                        disabled={doctorCount >= 2 || specialRoles >= playerCount}
                        data-testid="button-increase-doctor"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-base">Detectives</Label>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDetectiveCount(Math.max(0, detectiveCount - 1))}
                        disabled={detectiveCount <= 0}
                        data-testid="button-decrease-detective"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-display text-xl font-bold">{detectiveCount}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDetectiveCount(Math.min(2, detectiveCount + 1))}
                        disabled={detectiveCount >= 2 || specialRoles >= playerCount}
                        data-testid="button-increase-detective"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground mb-2">Role Distribution:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="destructive">{mafiaCount} Mafia</Badge>
                    <Badge className="bg-emerald-500">{doctorCount} Doctor{doctorCount !== 1 ? "s" : ""}</Badge>
                    <Badge className="bg-violet-500">{detectiveCount} Detective{detectiveCount !== 1 ? "s" : ""}</Badge>
                    <Badge className="bg-sky-500">{townspersonCount} Townspeople</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Players ({playerCount})
              </CardTitle>
              {playerCount < minPlayers && (
                <Badge variant="secondary">
                  Need {minPlayers - playerCount} more
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {players.map((player, index) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative flex items-center gap-3 p-4 rounded-lg border ${
                    player.id === currentPlayer.id 
                      ? "bg-primary/10 border-primary" 
                      : "bg-card border-border"
                  }`}
                  data-testid={`lobby-player-${player.id}`}
                >
                  {player.isHost && (
                    <div className="absolute -top-2 -right-2">
                      <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
                    </div>
                  )}
                  
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg font-semibold">
                    {player.name[0].toUpperCase()}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{player.name}</p>
                    {player.id === currentPlayer.id && (
                      <p className="text-xs text-muted-foreground">You</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {isHost ? (
          <div className="space-y-4">
            {!canStart && (
              <p className="text-center text-muted-foreground text-sm">
                {playerCount < minPlayers 
                  ? `Waiting for at least ${minPlayers} players to start...` 
                  : "Too many special roles for the number of players."}
              </p>
            )}
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold"
              disabled={!canStart}
              onClick={handleStart}
              data-testid="button-start-game"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Game
            </Button>
          </div>
        ) : (
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">
              Waiting for the host to start the game...
            </p>
            <div className="flex items-center justify-center gap-1">
              <motion.div
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
              />
              <motion.div
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              />
              <motion.div
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
