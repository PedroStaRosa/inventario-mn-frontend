import { formatCurrency } from "@/lib/formatCurrency";
import { getDailyFinancesService } from "@/services/financial/financialService";
import { DailyFinancesResponse } from "@/types/apiResponse";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { DailyFinancesTable } from "./_components/dailyFinancesTable";

export default async function FinancialPage() {

  let dailyFinances: DailyFinancesResponse[];
  try {
    dailyFinances = await getDailyFinancesService();
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return (
      <div className="flex w-full justify-center p-8">
        <p className="text-destructive">
          Não foi possível carregar as finanças. Tente novamente mais tarde.
        </p>
      </div>
    );
  }

  const totalToPay = dailyFinances.reduce((acc, dailyFinance) => {
    const amount = Number(dailyFinance.amountToPay);
    return acc + (Number.isFinite(amount) ? amount : 0);
  }, 0);

  const totalToReceive = dailyFinances.reduce(
    (acc, dailyFinance) =>
      acc +
      dailyFinance.receiptMethodItems.reduce((itemAcc, item) => {
        const amount = Number(item.amountToReceive);
        return itemAcc + (Number.isFinite(amount) ? amount : 0);
      }, 0),
    0,
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Finanças diárias</h1>
        <span className="text-sm text-muted-foreground">
          Acompanhe os valores a pagar e a receber de cada dia.
        </span>
      </div>

      <div className="grid gap-3 rounded-lg border bg-card p-4 shadow-sm sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Lançamentos
          </span>
          <span className="text-sm font-semibold">{dailyFinances.length}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Total a pagar
          </span>
          <span className="text-sm font-semibold">
            {formatCurrency(totalToPay)}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Total a receber
          </span>
          <span className="text-sm font-semibold">
            {formatCurrency(totalToReceive)}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 w-full justify-center">
        <DailyFinancesTable dailyFinances={dailyFinances}/>
      </div>
    </div>
  );
}
