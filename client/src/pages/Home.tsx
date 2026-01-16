import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Skull, Plus, LogIn, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface HomeProps {
  onCreateGame: (hostName: string, mode?: "online" | "facilitator") => void;
  onJoinGame: (code: string, playerName: string) => void;
  error: string | null;
  isConnecting: boolean;
}

export default function Home({ onCreateGame, onJoinGame, error, isConnecting }: HomeProps) {
  const [mode, setMode] = useState<"menu" | "create" | "join" | "facilitator">("menu");
  const [playerName, setPlayerName] = useState("");
  const [gameCode, setGameCode] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      onCreateGame(playerName.trim(), "online");
    }
  };

  const handleFacilitatorStart = () => {
    onCreateGame("Facilitator", "facilitator");
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim() && gameCode.trim().length === 6) {
      onJoinGame(gameCode.trim().toUpperCase(), playerName.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {mode === "menu" ? (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.8 }}
                className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center"
              >
                <Skull className="w-12 h-12 text-primary" />
              </motion.div>
              
              <div className="space-y-2">
                <h1 className="font-display text-5xl font-bold tracking-tight">
                  Mafia
                </h1>
                <p className="text-lg text-muted-foreground">
                  A game of deception and deduction
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card 
                  className="p-6 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setMode("create")}
                  data-testid="card-create-game"
                >
                  <CardContent className="p-0 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Plus className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">Create Game</h3>
                      <p className="text-sm text-muted-foreground">Start a new game and invite friends</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card 
                  className="p-6 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setMode("join")}
                  data-testid="card-join-game"
                >
                  <CardContent className="p-0 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-accent/50 flex items-center justify-center flex-shrink-0">
                      <Users className="w-7 h-7 text-accent-foreground" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">Join Game</h3>
                      <p className="text-sm text-muted-foreground">Enter a game code to join</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card 
                  className="p-6 cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setMode("facilitator")}
                  data-testid="card-facilitator-mode"
                >
                  <CardContent className="p-0 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <Wand2 className="w-7 h-7 text-purple-500" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">Facilitator Mode</h3>
                      <p className="text-sm text-muted-foreground">Run the game on one device</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <p className="text-sm text-muted-foreground">
                4+ players recommended
              </p>
            </motion.div>
          </div>
        ) : mode === "create" ? (
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-display text-2xl">Create New Game</CardTitle>
              <CardDescription>You'll be the host of this game</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="hostName">Your Name</Label>
                  <Input
                    id="hostName"
                    placeholder="Enter your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={20}
                    className="h-14 text-lg"
                    autoComplete="off"
                    data-testid="input-host-name"
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive text-center">{error}</p>
                )}

                <div className="flex gap-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1 h-14"
                    onClick={() => setMode("menu")}
                    data-testid="button-back"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-14 font-semibold"
                    disabled={!playerName.trim() || isConnecting}
                    data-testid="button-create"
                  >
                    {isConnecting ? "Creating..." : "Create Game"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : mode === "join" ? (
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-accent/50 flex items-center justify-center mb-4">
                <LogIn className="w-8 h-8 text-accent-foreground" />
              </div>
              <CardTitle className="font-display text-2xl">Join Game</CardTitle>
              <CardDescription>Enter the game code shared by the host</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoin} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="playerName">Your Name</Label>
                  <Input
                    id="playerName"
                    placeholder="Enter your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={20}
                    className="h-14 text-lg"
                    autoComplete="off"
                    data-testid="input-player-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gameCode">Game Code</Label>
                  <Input
                    id="gameCode"
                    placeholder="ABCDEF"
                    value={gameCode}
                    onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="h-16 text-2xl text-center font-display tracking-widest uppercase"
                    autoComplete="off"
                    data-testid="input-game-code"
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive text-center">{error}</p>
                )}

                <div className="flex gap-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1 h-14"
                    onClick={() => setMode("menu")}
                    data-testid="button-back-join"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-14 font-semibold"
                    disabled={!playerName.trim() || gameCode.length !== 6 || isConnecting}
                    data-testid="button-join"
                  >
                    {isConnecting ? "Joining..." : "Join Game"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : mode === "facilitator" ? (
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
                <Wand2 className="w-8 h-8 text-purple-500" />
              </div>
              <CardTitle className="font-display text-2xl">Facilitator Mode</CardTitle>
              <CardDescription>
                Perfect for in-person play. One device guides everyone through the game step-by-step.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">1.</span>
                  Add all player names upfront
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">2.</span>
                  Pass the device to reveal roles privately
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">3.</span>
                  Follow step-by-step instructions each phase
                </li>
              </ul>

              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}

              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1 h-14"
                  onClick={() => setMode("menu")}
                  data-testid="button-back-facilitator"
                >
                  Back
                </Button>
                <Button 
                  className="flex-1 h-14 font-semibold bg-purple-600 hover:bg-purple-700"
                  disabled={isConnecting}
                  onClick={handleFacilitatorStart}
                  data-testid="button-start-facilitator"
                >
                  {isConnecting ? "Starting..." : "Start Setup"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </motion.div>
    </div>
  );
}
