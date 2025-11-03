import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";

interface DashboardProps {
    calendarsByOrder: OrderWithCalendars[]
}

export default function Dashboard({ calendarsByOrder }: DashboardProps) {

    const shippingTotal = Number(calendarsByOrder.reduce((total, order) => total + (order.shippingPrice), 0)).toFixed(2);
    const revenueTotal = Number(calendarsByOrder.reduce((total, order) => total + (order.totalPrice), 0)).toFixed(2);
    const totalOrders = calendarsByOrder.length;
    const totalCalendars = calendarsByOrder.reduce((total, order) => total + order.calendars.length, 0);
    const toFullfill = calendarsByOrder.reduce((total, order) => 
      total + order.calendars.reduce((subTotal, cal) => subTotal + (cal.isPrepared ? 0 : 1), 0)
    , 0);
    const fullfilled = calendarsByOrder.reduce(
      (total, order) =>
        total +
        order.calendars.reduce(
          (subTotal, cal) => subTotal + (cal.isPrepared ? 1 : 0),
          0
        ),
      0
    );

  return (
    <div className="bg-white shadow-md rounded-lg p-6 flex flex-row mb-3 gap-2">
      <div className="flex flex-1 flex-col gap-2">
        <div className="rounded-lg p-5 bg-pink-100">
          <h2 className="text-lg font-semibold">Total Orders</h2>
          <p className="text-2xl">{totalOrders}</p>
        </div>
        <div className="rounded-lg p-5 bg-pink-100">
          <h2 className="text-lg font-semibold">Total Calendars</h2>
          <p className="text-2xl">{totalCalendars}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="rounded-lg p-5 bg-pink-100">
          <h2 className="text-lg font-semibold">Fullfilled</h2>
          <p className="text-2xl">{fullfilled}</p>
        </div>
        <div className="rounded-lg p-5 bg-pink-100">
          <h2 className="text-lg font-semibold">To fulfill</h2>
          <p className="text-2xl">{toFullfill}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="rounded-lg p-5 bg-pink-300">
          <h2 className="text-lg font-semibold">Total Revenue</h2>
          <p className="text-2xl">{revenueTotal}</p>
        </div>
        <div className="rounded-lg p-5 bg-pink-300">
          <h2 className="text-lg font-semibold">Shipping Costs</h2>
          <p className="text-2xl">{shippingTotal}</p>
        </div>
      </div>
    </div>
  );
}
