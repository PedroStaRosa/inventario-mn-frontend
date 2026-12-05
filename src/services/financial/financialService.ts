import { apiClient } from "@/lib/apiClient";
import { requireToken } from "@/lib/auth";
import { DailyFinancesResponse } from "@/types/apiResponse";

export async function getDailyFinancesService(): Promise<DailyFinancesResponse[]> {
    try {
      const token = await requireToken();
      const response = await apiClient<DailyFinancesResponse[]>("/finance/getDailyFinances", {
        method: "GET",
        token,
      });
      return response;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erro ao buscar finanças diárias");
    }
  }