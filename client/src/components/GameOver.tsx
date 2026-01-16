import { motion } from "framer-motion";
import { Trophy, Skull, Users, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayerCard } from "./PlayerCard";
import type { Player } from "@shared/schema";

interface GameOverProps {
  winner: "mafia" | "town";
  players: Player[];
  currentPlayer: Player;
  onPlayAgain: () => void;
}

export function GameOver({ winner, players, currentPlayer, onPlayAgain }: GameOverProps) {
  const isMafia = currentPlayer.role === "mafia";
  const didWin = (winner === "mafia" && isMafia) || (winner === "town" && !isMafia);

  const mafia = players.filter(p => p.role === "mafia");
  const town = players.filter(p => p.role !== "mafia");

  return (
    <div className={`min-h-screen p-4 ${winner === "mafia" ? "bg-gradient-to-b from-red-950/50 to-background dark" : "bg-gradient-to-b from-sky-950/30 to-background"}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto pt-8 pb-24 space-y-8"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="text-center space-y-4"
        >
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${winner === "mafia" ? "bg-red-500/20" : "bg-sky-500/20"}`}>
            {winner === "mafia" ? (
              <Skull className="w-12 h-12 text-red-500" />
            ) : (
              <Trophy className="w-12 h-12 text-sky-500" />
            )}
          </div>

          <div className="space-y-2">
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className={`font-display text-5xl font-bold ${winner === "mafia" ? "text-red-500" : "text-sky-500"}`}
            >
              {winner === "mafia" ? "Mafia Wins!" : "Town Wins!"}
            </motion.h1>
            
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-muted-foreground"
            >
              {winner === "mafia" 
                ? "The Mafia has taken over the town." 
                : "All Mafia members have been eliminated!"}
            </motion.p>
          </div>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <Badge 
              className={`text-lg px-6 py-2 ${didWin ? "bg-emerald-500 text-white" : "bg-destructive text-white"}`}
            >
              {didWin ? "You Won!" : "You Lost"}
            </Badge>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Skull className="w-5 h-5 text-red-500" />
                The Mafia ({mafia.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {mafia.map((player) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    showRole
                    size="sm"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-sky-500" />
                The Town ({town.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {town.map((player) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    showRole
                    size="sm"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="pt-4"
        >
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold"
            onClick={onPlayAgain}
            data-testid="button-play-again"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Play Again
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
