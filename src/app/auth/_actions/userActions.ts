"use server";
import { deleteToken, setToken } from "@/lib/auth";
import { getUserFriendlyErrorMessage } from "@/lib/errorHandler";
import { loginSchema } from "@/schemas/authSchemas";
import { loginUserService, logoutService, refreshSessionService } from "@/services/user/userService";
import { redirect } from "next/navigation";

export async function loginAction(
  prevState: { success: boolean; error: string; redirectTo?: string } | null,
  formData: FormData,
) {
  try {
    const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const validated = loginSchema.safeParse({
      email: data.email,
      password: data.password,
    });

    if (!validated.success) {
      const errors = validated.error.issues.map((issue) => issue.message);

      return {
        success: false,
        error: errors.join(", ") || "Erro de validação",
      };
    }

    const response = await loginUserService(validated.data);

    if (!response.token) {
      return { success: false, error: "Token não encontrado" };
    }
    await setToken(response.token, response.refreshToken);

    return { success: true, error: "", redirectTo: "/dashboard" };
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: await getUserFriendlyErrorMessage(error),
      };
    }
    return { success: false, error: "Erro ao fazer o login" };
  }
}

export async function logoutAction() {
  try {
    await logoutService();
  } catch {
    // Best effort: mesmo se a API falhar, limpa cookies locais.
  }

  await deleteToken();
  redirect("/auth/login");
}

export async function refreshSessionAction() {
  try {
    const response = await refreshSessionService();
    if (!response?.token) {
      return { success: false, error: "Refresh Token não encontrado" };
    }
    await setToken(response.token, response.refreshToken);
    return { success: true, error: "", response: response}; 
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: await getUserFriendlyErrorMessage(error),
      };
    }
    return { success: false, error: "Erro ao fazer refresh da sessão" };
  }
}