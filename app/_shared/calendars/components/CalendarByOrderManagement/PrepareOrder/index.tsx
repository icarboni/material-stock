import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Layers2, PackagePlus, StickyNote, TreePalm } from "lucide-react";
import { useState } from "react";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";
import PreparedToggleButton from "../../CalendarManagement/CalendarsTable/PreparedToggleButton";

interface PrepareOrderProps {
  orders: OrderWithCalendars[];
  setOpen: (open: boolean) => void;
}

const PrepareOrder = ({ orders, setOpen }: PrepareOrderProps) => {
  const [ordersState, setOrdersState] = useState<OrderWithCalendars[]>(orders);
  const [selectedOrder, setSelectedOrder] = useState<
    OrderWithCalendars | undefined
  >(() =>
    ordersState.find((order) => order.calendars.some((c) => !c.isPrepared))
  );
  const [isCanarias, setIsCanarias] = useState<boolean>(false);
  const [hasNotes, setHasNotes] = useState<boolean>(false);
  const [hasExtraProd, setHasExtraProd] = useState<boolean>(false);
  const [isDouble, setIsDouble] = useState<boolean>(false);

  const handleNextOrder = () => {
    setSelectedOrder((prev) => {
      // find starting index (if prev is undefined start from -1 so we search from 0)
      const startIndex = prev
        ? ordersState.findIndex((o) => o.id === prev.id)
        : -1;
      if (startIndex === -1 && ordersState.length === 0) return undefined;

      // search forward for the next order that is not prepared
      for (let i = startIndex + 1; i < ordersState.length; i++) {
        if (ordersState[i].calendars.some((c) => !c.isPrepared)) {
          setIsCanarias(ordersState[i].shippingPrice > 4.99);
          setHasNotes(ordersState[i].notes != null);
          setHasExtraProd(ordersState[i].extraProd != null);
          setIsDouble(ordersState[i].calendars.length > 1);
          return ordersState[i];
        }
      }

      // — No next found. Options:
      // 1) return undefined (no next)
      // 2) return prev (keep current)
      // 3) wrap-around: search from 0 to startIndex and return first match
      // Choose one of the following behaviors (uncomment desired):

      // Option A: keep previous (do nothing)
      return prev;

      // Option B: return undefined (clear selection)
      // return undefined;

      // Option C: wrap-around to first not-prepared in whole list
      // for (let i = 0; i <= startIndex; i++) {
      //   if (orders[i].calendars.some((c) => !c.isPrepared)) return orders[i];
      // }
      // return prev;
    });
  };

  const handleReady = (calendarId: string, newValue: boolean) => {
    handleNextOrder();
    /* // Update the calendar state locally
    setOrdersState((prevOrders) =>
      prevOrders.map((order) => ({
        ...order,
        calendars: order.calendars.map((calendar) =>
          calendar.id === calendarId
            ? { ...calendar, isPrepared: newValue }
            : calendar
        ),
      }))
    );

    // Update the selected order if it's the current one
    setSelectedOrder((prevSelected) => {
      if (prevSelected) {
        const updatedOrder = {
          ...prevSelected,
          calendars: prevSelected.calendars.map((calendar) =>
            calendar.id === calendarId
              ? { ...calendar, isPrepared: newValue }
              : calendar
          ),
        };

        // If all calendars in the current order are now prepared, automatically move to next
        const allPrepared = updatedOrder.calendars.every((c) => c.isPrepared);
        if (allPrepared && newValue) {
          // Automatically move to next order
          setTimeout(() => handleNextOrder(), 500); // Small delay for better UX
        }

        return updatedOrder;
      }
      return prevSelected;
    }); */
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl mx-100 w-full text-center">
        <h2 className="text-2xl font-bold mb-4">Prepare order</h2>
        <p className="mb-6">
          <div className="mb-3">
            {selectedOrder?.orderNumber +
              " " +
              selectedOrder?.customer.displayName + " " + selectedOrder?.shippingAddress.address1}
          </div>
          {(hasNotes || hasExtraProd || isCanarias || isDouble) && (
            <div className="flex flex-1 flex-col justify-center gap-2 bg-pink-100 p-5 rounded-lg mb-4">
                <div className="flex justify-center">
                    {!!isCanarias && <TreePalm color="green" />}
                    {!!isDouble && <Layers2 color="purple" />}
                </div>
                {!!hasNotes && (
                    <div className="flex w-full">
                        <div>
                            <StickyNote color="red" />
                        </div>
                        <div>
                            <span className="ml-2">{String(selectedOrder?.notes)}</span>
                        </div>
                    </div>
                )}
                {!!hasExtraProd && (
                    <div className="flex w-full">
                        <div>
                            <PackagePlus color="purple" />
                        </div>
                        <div>
                            <span className="ml-2">{String(selectedOrder?.extraProd)}</span>
                        </div>
                    </div>
                )}
            </div>
          )}

          {selectedOrder?.calendars.map((calendar) => (
            <div
              key={calendar.id}
              className="flex items-center justify-center gap-2 mb-2"
            >
              <PreparedToggleButton
                calendar={calendar}
                onToggle={handleReady}
              />
              <div className="flex flex-1 justify-center gap-2 bg-pink-100 p-3 rounded-lg">
                {calendar.productCount == "TWENTY_FOUR" ? 24 : 12}
              </div>
              <div className="flex flex-1 justify-center gap-2 bg-pink-100 p-3 rounded-lg">
                {calendar.calendarName}
              </div>
              <div className="flex flex-1 justify-center gap-2 bg-pink-100 p-3 rounded-lg">
                {calendar.device + " - " + calendar.lockType}
              </div>
            </div>
          ))}
        </p>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => setOpen(false)}
            className="px-4 py-2 bg-red-400 text-white rounded"
          >
            Close
          </button>
          <button
            onClick={() => handleNextOrder()}
            className="px-4 py-2 bg-pink-400 text-white rounded"
          >
            Next Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrepareOrder;
