import { useState, useEffect } from "react";

interface PhaseTimerProps {
  endTime: number | null;
  onTimeUp?: () => void;
}

export function PhaseTimer({ endTime, onTimeUp }: PhaseTimerProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!endTime) {
      setTimeLeft(0);
      return;
    }

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
      
      if (remaining === 0 && onTimeUp) {
        onTimeUp();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endTime, onTimeUp]);

  if (!endTime) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isLow = timeLeft <= 10;
  const progress = endTime ? Math.min(100, (timeLeft / 60) * 100) : 0;

  return (
    <div 
      className="fixed top-4 right-4 z-50 flex flex-col items-center"
      data-testid="timer-container"
    >
      <div className="relative w-20 h-20">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted/30"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${progress * 2.827} 282.7`}
            className={`transition-all duration-1000 ${isLow ? "text-destructive" : "text-primary"}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span 
            className={`font-display text-2xl font-bold tabular-nums ${isLow ? "text-destructive animate-pulse" : ""}`}
            data-testid="timer-display"
          >
            {minutes}:{seconds.toString().padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
