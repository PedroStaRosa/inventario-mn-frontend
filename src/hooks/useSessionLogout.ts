import { logoutAction } from "@/app/auth/_actions/userActions";
import { toast } from "sonner";

export default function useSessionLogout() {

    return async () => {
        toast.success("Sessão encerrada.");
        await logoutAction();
    }
}