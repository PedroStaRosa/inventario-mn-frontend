"use client";

import useSession from "@/hooks/useSession";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface SessionTimerProps {
  sessionTime: number;
}

const WARN_AT_SECONDS = 120;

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
  const router = useRouter();
  const { logoutSession, refreshSession, isLoading } = useSession();
  const [remaining, setRemaining] = useState(() => Math.max(0, sessionTime));
  const hasEndedRef = useRef(false);

  const handleContinueSession = async () => {
    if (isLoading || hasEndedRef.current) {
      return;
    }

    const newSessionTime = await refreshSession();
    if (newSessionTime && newSessionTime > 0) {
      hasEndedRef.current = false;
      setRemaining(newSessionTime);
      router.refresh();
    }
  };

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
    if (remaining !== 0 || hasEndedRef.current) {
      return;
    }

    hasEndedRef.current = true;
    void logoutSession();
  }, [remaining, logoutSession]);

  const showWarning = remaining > 0 && remaining <= WARN_AT_SECONDS;

  return (
    <>
      <p className="text-xs text-gray-500 mt-2">
        Tempo de sessão: {formatRemaining(remaining)}
      </p>

      <Dialog open={showWarning} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Sua sessão está prestes a expirar</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            Sua sessão está prestes a expirar. Clique no botão abaixo para
            continuar.
          </DialogDescription>
          <p className="text-sm font-bold text-red-500">
            Tempo restante: {formatRemaining(remaining)}
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                void handleContinueSession();
              }}
              disabled={isLoading}
            >
              <AlertCircle className="w-4 h-4" />
              {isLoading ? "Renovando..." : "Continuar sessão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
