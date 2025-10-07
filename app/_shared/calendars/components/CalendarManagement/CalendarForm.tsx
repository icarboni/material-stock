import { useState, useEffect } from "react";
import type { Calendar, Device, LockType, ProductCount } from "~/.server/material-stock/domain/calendar/calendar";

interface CalendarFormProps {
  calendar?: Calendar | null;
  onClose: () => void;
}

const DEVICE_OPTIONS: Device[] = ["Book", "Paperwhite", "Normal", "Otro"];
const LOCK_TYPE_OPTIONS: LockType[] = ["Button", "Ribbon"];
const PRODUCT_COUNT_OPTIONS: ProductCount[] = ["TWELVE", "TWENTY_FOUR"];

export default function CalendarForm({ calendar, onClose }: CalendarFormProps) {
  const [formData, setFormData] = useState({
    calendarName: "",
    device: "Book" as Device,
    lockType: "Button" as LockType,
    productCount: "TWELVE" as ProductCount,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (calendar) {
      setFormData({
        calendarName: calendar.calendarName,
        device: calendar.device,
        lockType: calendar.lockType,
        productCount: calendar.productCount,
      });
    }
  }, [calendar]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // TODO: Implement API call to save calendar
      console.log("Saving calendar:", formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onClose();
    } catch (error) {
      console.error("Error saving calendar:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {calendar ? "Edit Calendar" : "Add New Calendar"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {/* Calendar Name */}
          <div>
            <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              id="customerName"
              value={formData.calendarName}
              onChange={(e) => handleChange("calendarName", e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter customer name"
            />
          </div>

          {/* Device */}
          <div>
            <label htmlFor="device" className="block text-sm font-medium text-gray-700 mb-1">
              Device *
            </label>
            <select
              id="device"
              value={formData.device}
              onChange={(e) => handleChange("device", e.target.value as Device)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {DEVICE_OPTIONS.map((device) => (
                <option key={device} value={device}>
                  {device}
                </option>
              ))}
            </select>
          </div>

          {/* Lock Type */}
          <div>
            <label htmlFor="lockType" className="block text-sm font-medium text-gray-700 mb-1">
              Lock Type *
            </label>
            <select
              id="lockType"
              value={formData.lockType}
              onChange={(e) => handleChange("lockType", e.target.value as LockType)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LOCK_TYPE_OPTIONS.map((lockType) => (
                <option key={lockType} value={lockType}>
                  {lockType}
                </option>
              ))}
            </select>
          </div>

          {/* Product Count */}
          <div>
            <label htmlFor="productCount" className="block text-sm font-medium text-gray-700 mb-1">
              Number of Products *
            </label>
            <select
              id="productCount"
              value={formData.productCount}
              onChange={(e) => handleChange("productCount", e.target.value as ProductCount)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PRODUCT_COUNT_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} products
                </option>
              ))}
            </select>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : calendar ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
