"use client";

import useSession from "@/hooks/useSession";
import { LogOutIcon } from "lucide-react";
import { Button } from "./ui/button";

export default function LogoutButton() {
  const { logoutSession, isLoading } = useSession();

  return (
    <Button
      variant="ghost"
      className="w-full h-full hover:bg-red-400 hover:text-white"
      size="sm"
      disabled={isLoading}
      onClick={() => {
        void logoutSession();
      }}
    >
      <LogOutIcon className="w-4 h-4" />
      Sair
    </Button>
  );
}
