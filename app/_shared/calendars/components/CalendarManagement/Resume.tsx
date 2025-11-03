import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";

interface ResumeProps {
    expenses: CalendarExpense[];
    calendarsByOrders: OrderWithCalendars[];
}

const Resume = ({ expenses, calendarsByOrders }: ResumeProps) => {

    const totalExpenses = Number(expenses.reduce((total, expense) => total + expense.amount, 0)).toFixed(2);
    const revenueTotal = Number(
      calendarsByOrders.reduce((total, order) => total + order.totalPrice, 0)
    ).toFixed(2);

    const shippingTotalRevenue = Number(
      calendarsByOrders.reduce((total, order) => total + order.shippingPrice, 0)
    ).toFixed(2);

    const shippingSpent = 0;

    const netRevenue = Number(Number(revenueTotal) - Number(shippingTotalRevenue) - Number(totalExpenses)).toFixed(2);

    const totalCosts = Number(Number(shippingTotalRevenue) + Number(totalExpenses)).toFixed(2);


    return (
      <div className="bg-white shadow-md rounded-lg p-6 mb-3 flex flex-col gap-2">

        <div className="flex flex-row gap-2">
          <div className="flex flex-1 flex-col gap-2 justify-between">
            <div className="flex-1 rounded-lg p-5 bg-pink-200">
              <h2 className="text-lg font-semibold">Total revenue</h2>
              <p className="text-2xl">{revenueTotal}</p>
            </div>
            <div className="flex-1 rounded-lg p-5 bg-pink-200">
              <h2 className="text-lg font-semibold">Total costs</h2>
              <p className="text-2xl">
                {totalExpenses}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2 justify-between">
            <div className="flex-1 rounded-lg p-5 bg-pink-100">
              <h2 className="text-lg font-semibold">Shipping revenue</h2>
              <p className="text-2xl">{shippingTotalRevenue}</p>
            </div>
            <div className="flex-1 rounded-lg p-5 bg-pink-100">
              <h2 className="text-lg font-semibold">Shipping spent</h2>
              <p className="text-2xl">
                {shippingSpent}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2 justify-between">
            <div className="flex-1 rounded-lg p-5 bg-pink-200">
              <h2 className="text-lg font-semibold">Net revenue</h2>
              <p className="text-2xl">{netRevenue}</p>
            </div>
            <div className="flex-1 rounded-lg p-5 bg-pink-200">
              <h2 className="text-lg font-semibold">Total costs</h2>
              <p className="text-2xl">
                {totalCosts}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
}

export default Resume;