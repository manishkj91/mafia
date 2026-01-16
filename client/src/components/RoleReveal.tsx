import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Skull, Shield, Eye, Users, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { RoleType, Player } from "@shared/schema";

interface RoleRevealProps {
  player: Player;
  mafiaMembers?: Player[];
  onReady: () => void;
}

const roleConfig: Record<RoleType, { 
  icon: typeof Skull; 
  color: string; 
  bgColor: string;
  label: string; 
  description: string;
  objective: string;
}> = {
  mafia: { 
    icon: Skull, 
    color: "text-red-500", 
    bgColor: "bg-red-500/10 dark:bg-red-500/20",
    label: "Mafia", 
    description: "You are a member of the Mafia. Work with your team to eliminate the town.",
    objective: "Eliminate all townspeople to win."
  },
  doctor: { 
    icon: Shield, 
    color: "text-emerald-500", 
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/20",
    label: "Doctor", 
    description: "You have the power to save one person each night from the Mafia's attack.",
    objective: "Protect the innocent and help eliminate the Mafia."
  },
  detective: { 
    icon: Eye, 
    color: "text-violet-500", 
    bgColor: "bg-violet-500/10 dark:bg-violet-500/20",
    label: "Detective", 
    description: "Each night, you can investigate one player to discover if they are Mafia.",
    objective: "Find the Mafia and help the town eliminate them."
  },
  townsperson: { 
    icon: Users, 
    color: "text-sky-500", 
    bgColor: "bg-sky-500/10 dark:bg-sky-500/20",
    label: "Townsperson", 
    description: "You are an ordinary citizen. Use your vote wisely during the day.",
    objective: "Work with the town to identify and eliminate all Mafia members."
  },
};

export function RoleReveal({ player, mafiaMembers, onReady }: RoleRevealProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  
  if (!player.role) return null;
  
  const role = roleConfig[player.role];
  const RoleIcon = role.icon;
  const isMafia = player.role === "mafia";
  const otherMafia = mafiaMembers?.filter(m => m.id !== player.id) || [];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-background to-muted/30">
      <AnimatePresence mode="wait">
        {!isRevealed ? (
          <motion.div
            key="hidden"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-md"
          >
            <Card className="p-12 text-center">
              <CardContent className="space-y-8 p-0">
                <div className="w-24 h-24 mx-auto rounded-full bg-muted flex items-center justify-center">
                  <EyeOff className="w-12 h-12 text-muted-foreground" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="font-display text-3xl font-bold">
                    {player.name}
                  </h2>
                  <p className="text-muted-foreground">
                    Your secret role is ready to be revealed.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Make sure no one else can see your screen.
                  </p>
                </div>

                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-semibold"
                  onClick={() => setIsRevealed(true)}
                  data-testid="button-reveal-role"
                >
                  Reveal My Role
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="revealed"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            <Card className={`p-12 text-center ${role.bgColor}`}>
              <CardContent className="space-y-6 p-0">
                <motion.div 
                  className={`w-24 h-24 mx-auto rounded-full bg-background flex items-center justify-center`}
                  initial={{ scale: 0.5, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", duration: 0.8 }}
                >
                  <RoleIcon className={`w-12 h-12 ${role.color}`} />
                </motion.div>

                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="text-sm text-muted-foreground uppercase tracking-wider">
                    You are
                  </p>
                  <h1 className={`font-display text-5xl font-bold ${role.color}`}>
                    {role.label}
                  </h1>
                </motion.div>

                <motion.div
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <p className="text-foreground">
                    {role.description}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Objective:</strong> {role.objective}
                  </p>
                </motion.div>

                {isMafia && otherMafia.length > 0 && (
                  <motion.div
                    className="p-4 rounded-lg bg-red-500/10 dark:bg-red-500/20 border border-red-500/30"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <p className="text-sm font-medium text-red-500 dark:text-red-400 mb-2">
                      Your fellow Mafia members:
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {otherMafia.map((m) => (
                        <span 
                          key={m.id} 
                          className="px-3 py-1 rounded-full bg-red-500/20 text-red-600 dark:text-red-300 text-sm font-medium"
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                >
                  <Button 
                    size="lg" 
                    className="w-full h-14 text-lg font-semibold"
                    onClick={onReady}
                    data-testid="button-ready"
                  >
                    I'm Ready
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
