import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";

interface DashboardProps {
  expenses: CalendarExpense[];
}

export default function Dashboard({ expenses }: DashboardProps) {
  const expensesNotPackaging = expenses.filter(
    (expense) => !expense.isPackaging
  );
  const expensesPackaging = expenses.filter((expense) => expense.isPackaging);

  const totalAmount = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );
  const returnIVA = expenses.reduce(
    (total, expense) => total + expense.returnIVA,
    0
  );
  const totalWithoutIVA = totalAmount - returnIVA;

  const paid = expenses.reduce(
    (total, expense) => total + (expense.paid ? expense.amount : 0),
    0
  );
  const toPay = totalAmount - paid;
  const costPer12 =
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? 0 : expense.amount),
      0
    ) / 79;

  const IVAper12 =
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? 0 : expense.returnIVA),
      0
    ) / 79;

  const costPer24 =
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? expense.amount : 0),
      0
    ) /
      63 +
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? 0 : expense.amount),
      0
    ) /
      79;

  const IVAper24 =
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? expense.returnIVA : 0),
      0
    ) /
      63 +
    expensesNotPackaging.reduce(
      (total, expense) => total + (expense.only24 ? 0 : expense.returnIVA),
      0
    ) /
      79;

  const packagingCost =
    expensesPackaging.reduce((total, expense) => total + expense.amount, 0) /
    79;

  const packagingIVA =
    expensesPackaging.reduce((total, expense) => total + expense.returnIVA, 0) /
    79;

  return (
    <div className="bg-white shadow-md rounded-lg p-6 mb-3 flex flex-col gap-2">
      <div>
        <div className="flex flex-1 flex-row gap-2 justify-between">
          <div className="flex-1 rounded-lg p-5 bg-pink-300">
            <h2 className="text-lg font-semibold">Total</h2>
            <p className="text-2xl">{Number(totalAmount).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-300">
            <h2 className="text-lg font-semibold">Total w/IVA</h2>
            <p className="text-2xl">{Number(totalWithoutIVA).toFixed(2)}</p>
          </div>

          <div className="flex-1 rounded-lg p-5 bg-pink-100">
            <h2 className="text-lg font-semibold">Paid</h2>
            <p className="text-2xl">{Number(paid).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-100">
            <h2 className="text-lg font-semibold">To pay</h2>
            <p className="text-2xl">{Number(toPay).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-300">
            <h2 className="text-lg font-semibold">IVA to be returned</h2>
            <p className="text-2xl">{Number(returnIVA).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-row gap-2">
        <div className="flex flex-1 flex-col gap-2 justify-between">
          <div className="flex-1 rounded-lg p-5 bg-pink-200">
            <h2 className="text-lg font-semibold">Cost 12</h2>
            <p className="text-2xl">{Number(costPer12).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-200">
            <h2 className="text-lg font-semibold">Cost 12 w/IVA</h2>
            <p className="text-2xl">
              {Number(costPer12 - IVAper12).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 justify-between">
          <div className="flex-1 rounded-lg p-5 bg-pink-100">
            <h2 className="text-lg font-semibold">Cost 24</h2>
            <p className="text-2xl">{Number(costPer24).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-100">
            <h2 className="text-lg font-semibold">Cost 24 w/IVA</h2>
            <p className="text-2xl">
              {Number(costPer24 - IVAper24).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 justify-between">
          <div className="flex-1 rounded-lg p-5 bg-pink-200">
            <h2 className="text-lg font-semibold">Cost packaging for unit</h2>
            <p className="text-2xl">{Number(packagingCost).toFixed(2)}</p>
          </div>
          <div className="flex-1 rounded-lg p-5 bg-pink-200">
            <h2 className="text-lg font-semibold">Cost packaging w/IVA</h2>
            <p className="text-2xl">
              {Number(packagingCost - packagingIVA).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
