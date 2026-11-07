"use client";
import { useEffect, useState } from "react";
import useSessionLogout from "@/hooks/useSessionLogout";
interface SessionTimerProps {
  sessionTime: number;
}
function formatRemaining(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
export default function SessionTimer({ sessionTime }: SessionTimerProps) {
  const onExpire = useSessionLogout();

  const [remaining, setRemaining] = useState(() => Math.max(0, sessionTime));

  useEffect(() => {
    setRemaining(Math.max(0, sessionTime));
  }, [sessionTime]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining !== 0) return 
        onExpire()
    
  }, [remaining, onExpire]);

  return (
    <p className="text-xs text-gray-500 mt-2">
      Tempo de sessão: {formatRemaining(remaining)}
    </p>
  );
}