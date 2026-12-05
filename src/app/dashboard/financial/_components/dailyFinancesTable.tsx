"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";
import { DailyFinancesResponse } from "@/types/apiResponse";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Fragment, useMemo, useState } from "react";

const PAGE_SIZE = 30;

// `dailyDate` chega como meia-noite UTC; no fuso local viraria o dia anterior.
const dailyDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
});

function sumAmountToReceive(dailyFinance: DailyFinancesResponse) {
  return dailyFinance.receiptMethodItems.reduce((acc, item) => {
    const amount = Number(item.amountToReceive);
    return acc + (Number.isFinite(amount) ? amount : 0);
  }, 0);
}

export function DailyFinancesTable({
  dailyFinances,

}: {
  dailyFinances: DailyFinancesResponse[];
}) {
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [openingBalanceInput, setOpeningBalanceInput] = useState("0");
  const [openingBalance, setOpeningBalance] = useState(0);

  const sortedDailyFinances = useMemo(
    () =>
      [...dailyFinances].sort(
        (a, b) =>
          new Date(a.dailyDate).getTime() - new Date(b.dailyDate).getTime(),
      ),
    [dailyFinances],
  );

  const dailyFinancesWithBalance = useMemo(() => {
  return sortedDailyFinances.reduce<
    Array<DailyFinancesResponse & { balance: number }>
  >((items, dailyFinance) => {
    const amountToPay = Number(dailyFinance.amountToPay);
    const previousBalance = items.at(-1)?.balance ?? openingBalance;
    const balance =
      previousBalance +
      sumAmountToReceive(dailyFinance) -
      (Number.isFinite(amountToPay) ? amountToPay : 0);
    return [...items, { ...dailyFinance, balance }];
  }, []);
}, [sortedDailyFinances, openingBalance]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedDailyFinances.length / PAGE_SIZE),
  );

  const paginatedDailyFinances = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return dailyFinancesWithBalance.slice(start, start + PAGE_SIZE);
  }, [dailyFinancesWithBalance, page]);

  function handlePrev() {
    setPage((prev) => Math.max(prev - 1, 1));
  }

  function handleNext() {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }

  function handleToggleDetails(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }
  function handleOpeningBalanceChange(value: string) {
    const cents = Number(value.replace(/\D/g, ""));
    setOpeningBalanceInput(String((Number.isFinite(cents) ? cents : 0) / 100));
  }
  function handleUpdateOpeningBalance() {
    const amount = Number(openingBalanceInput);
    setOpeningBalance(Number.isFinite(amount) ? amount : 0);
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
      <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
        <Label htmlFor="openingBalance">Saldo inicial</Label>
        <Input
          id="openingBalance"
          type="text"
          inputMode="numeric"
          placeholder="Saldo inicial"
          value={formatCurrency(openingBalanceInput)}
          onChange={(e) => handleOpeningBalanceChange(e.target.value)}
          className="w-full sm:w-auto"
        />
        <Button variant="outline" onClick={handleUpdateOpeningBalance}>Atualizar saldo</Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-24 md:pb-0">
        <Table>
          <TableHeader className="sticky top-0 z-10 border-b bg-gray-100">
            <TableRow className="font-bold">
              <TableHead className="w-10" />
              <TableHead className="font-bold text-gray-700">Data</TableHead>
              <TableHead className="font-bold text-gray-700">
                A receber
              </TableHead>
              <TableHead className="font-bold text-gray-700">A pagar</TableHead>

              <TableHead className="font-bold text-gray-700">
                Formas de recebimento
              </TableHead>
              <TableHead className="font-bold text-gray-700">
                Saldo
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedDailyFinances.map((dailyFinance) => {
              const isExpanded = expandedId === dailyFinance.id;

              return (
                <Fragment key={dailyFinance.id}>
                  <TableRow
                    className="cursor-pointer"
                    onClick={() => handleToggleDetails(dailyFinance.id)}
                  >
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={
                          isExpanded ? "Ocultar detalhes" : "Ver detalhes"
                        }
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell className="font-medium">
                      {dailyDateFormatter.format(
                        new Date(dailyFinance.dailyDate),
                      )}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(sumAmountToReceive(dailyFinance))}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(dailyFinance.amountToPay)}
                    </TableCell>

                    <TableCell>
                      <Badge variant="secondary">
                        {dailyFinance.receiptMethodItems.length}
                      </Badge>
                    </TableCell>
                    <TableCell className={cn(dailyFinance.balance < 0 ? "text-red-500" : "text-green-500") + " font-bold"}>{formatCurrency(dailyFinance.balance)}</TableCell>
                  </TableRow>

                  {isExpanded && (
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableCell />
                      <TableCell colSpan={5}>
                        {dailyFinance.receiptMethodItems.length === 0 ? (
                          <span className="text-sm text-muted-foreground">
                            Nenhuma forma de recebimento lançada neste dia.
                          </span>
                        ) : (
                          <ul className="flex flex-col gap-2 py-1">
                            {dailyFinance.receiptMethodItems.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center gap-4 text-sm"
                              >
                                <span
                                  className="font-mono text-muted-foreground min-w-25 truncate"
                                  title={item.receiptMethod.name}
                                >
                                  {item.receiptMethod.name}
                                </span>
                                <span className="font-semibold">
                                  {formatCurrency(item.amountToReceive)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}

            {sortedDailyFinances.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  Nenhum lançamento financeiro encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {sortedDailyFinances.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-10 flex flex-col items-center justify-center gap-3 bg-card px-4 py-4 md:static md:z-0 md:w-full">
            <Separator className="w-full" />
            <span className="text-sm text-muted-foreground">
              Página <strong>{page}</strong> de <strong>{totalPages}</strong>
            </span>
            <div className="flex flex-row items-center justify-center gap-3">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                onClick={handleNext}
                disabled={page === totalPages}
              >
                Próximo
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
