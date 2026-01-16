import { User, Skull, Shield, Eye, Users, Crown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Player, RoleType } from "@shared/schema";

interface PlayerCardProps {
  player: Player;
  isSelectable?: boolean;
  isSelected?: boolean;
  showRole?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  voteCount?: number;
}

const roleConfig: Record<RoleType, { icon: typeof User; color: string; label: string }> = {
  mafia: { icon: Skull, color: "text-red-500 dark:text-red-400", label: "Mafia" },
  doctor: { icon: Shield, color: "text-emerald-500 dark:text-emerald-400", label: "Doctor" },
  detective: { icon: Eye, color: "text-violet-500 dark:text-violet-400", label: "Detective" },
  townsperson: { icon: Users, color: "text-sky-500 dark:text-sky-400", label: "Townsperson" },
};

export function PlayerCard({
  player,
  isSelectable = false,
  isSelected = false,
  showRole = false,
  onClick,
  size = "md",
  voteCount,
}: PlayerCardProps) {
  const role = player.role ? roleConfig[player.role] : null;
  const RoleIcon = role?.icon || User;

  const sizeClasses = {
    sm: "p-2 gap-1",
    md: "p-4 gap-2",
    lg: "p-6 gap-3",
  };

  const avatarSizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <Card
      className={cn(
        "relative flex flex-col items-center transition-all duration-200",
        sizeClasses[size],
        isSelectable && player.isAlive && "cursor-pointer hover-elevate active-elevate-2",
        isSelected && "ring-4 ring-primary border-primary",
        !player.isAlive && "opacity-40 grayscale",
        !isSelectable && !player.isAlive && "cursor-not-allowed"
      )}
      onClick={isSelectable && player.isAlive ? onClick : undefined}
      data-testid={`player-card-${player.id}`}
    >
      {player.isHost && (
        <div className="absolute -top-2 -right-2">
          <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
        </div>
      )}

      <div
        className={cn(
          "rounded-full bg-muted flex items-center justify-center",
          avatarSizes[size]
        )}
      >
        {showRole && role ? (
          <RoleIcon className={cn("w-1/2 h-1/2", role.color)} />
        ) : !player.isAlive ? (
          <Skull className="w-1/2 h-1/2 text-muted-foreground" />
        ) : (
          <User className="w-1/2 h-1/2 text-muted-foreground" />
        )}
      </div>

      <span className={cn("font-medium truncate max-w-full", textSizes[size])}>
        {player.name}
      </span>

      {showRole && role && (
        <Badge variant="secondary" className={cn("text-xs", role.color)}>
          {role.label}
        </Badge>
      )}

      {!player.isAlive && (
        <Badge variant="destructive" className="text-xs">
          Eliminated
        </Badge>
      )}

      {voteCount !== undefined && voteCount > 0 && (
        <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
          {voteCount} vote{voteCount !== 1 ? "s" : ""}
        </Badge>
      )}
    </Card>
  );
}

export function PlayerGrid({
  players,
  selectablePlayerIds,
  selectedPlayerId,
  onSelect,
  showRoles = false,
  size = "md",
  votes,
}: {
  players: Player[];
  selectablePlayerIds?: string[];
  selectedPlayerId?: string | null;
  onSelect?: (playerId: string) => void;
  showRoles?: boolean;
  size?: "sm" | "md" | "lg";
  votes?: Record<string, string>;
}) {
  const voteCounts: Record<string, number> = {};
  if (votes) {
    Object.values(votes).forEach((targetId) => {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });
  }

  return (
    <div 
      className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"
      data-testid="player-grid"
    >
      {players.map((player) => (
        <PlayerCard
          key={player.id}
          player={player}
          isSelectable={selectablePlayerIds?.includes(player.id)}
          isSelected={selectedPlayerId === player.id}
          showRole={showRoles}
          onClick={() => onSelect?.(player.id)}
          size={size}
          voteCount={voteCounts[player.id]}
        />
      ))}
    </div>
  );
}
