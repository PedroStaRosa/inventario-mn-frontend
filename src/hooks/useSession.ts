"use client";

import {
  logoutAction,
  refreshSessionAction,
} from "@/app/auth/_actions/userActions";
import { getSessionTime } from "@/lib/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

export default function useSession() {
  const [isLoading, setIsLoading] = useState(false);
  const isLockedRef = useRef(false);
  const hasLoggedOutRef = useRef(false);

  const logoutSession = useCallback(async () => {
    if (hasLoggedOutRef.current || isLockedRef.current) {
      return;
    }

    isLockedRef.current = true;
    hasLoggedOutRef.current = true;
    setIsLoading(true);

    try {
      toast.success("Sessão encerrada.");
      await logoutAction();
    } catch (error) {
      if (isRedirectError(error)) {
        throw error;
      }
      toast.error("Erro ao encerrar sessão.");
      hasLoggedOutRef.current = false;
    } finally {
      isLockedRef.current = false;
      setIsLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<number | null> => {
    if (isLockedRef.current || hasLoggedOutRef.current) {
      return null;
    }

    isLockedRef.current = true;
    setIsLoading(true);

    try {
      const result = await refreshSessionAction();

      if (!result?.success || !result.response) {
        toast.error(result?.error || "Erro ao continuar sessão.");
        isLockedRef.current = false;
        await logoutSession();
        return null;
      }

      toast.success("Sessão continuada.");
      const newSessionTime = await getSessionTime();
      return newSessionTime > 0 ? newSessionTime : null;
    } catch (error) {
      if (isRedirectError(error)) {
        throw error;
      }
      toast.error("Erro ao continuar sessão.");
      isLockedRef.current = false;
      await logoutSession();
      return null;
    } finally {
      if (!hasLoggedOutRef.current) {
        isLockedRef.current = false;
      }
      setIsLoading(false);
    }
  }, [logoutSession]);

  return { logoutSession, refreshSession, isLoading };
}
