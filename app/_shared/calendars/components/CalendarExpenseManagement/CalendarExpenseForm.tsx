import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";

const CalendarExpenseForm = () => {

  return (
    <Form method="post" className="px-6 py-4 space-y-4">
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Description
        </label>
        <input
          type="text"
          id="description"
          name="description"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter description"
        />
      </div>

      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Amount
        </label>
        <input
          type="number"
          step="0.01"
          id="amount"
          name="amount"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter amount"
        />
      </div>
      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Return IVA
        </label>
        <input
          type="number"
          step="0.01"
          id="returnIVA"
          name="returnIVA"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter return IVA"
        />
      </div>

      <div className="flex flex-row justify-evenly">
        <div className="">
          <label
            htmlFor="isPackaging"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Is Packaging
          </label>
          <Checkbox name="isPackaging" id="isPackaging" />
        </div>

        <div className="">
          <label
            htmlFor="only24"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Is Only 24
          </label>
          <Checkbox name="only24" id="only24" />
        </div>

        <div className="">
          <label
            htmlFor="paid"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Is Paid
          </label>
          <Checkbox name="paid" id="paid" />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Submit
        </Button>
      </div>
    </Form>
  );
}

export default CalendarExpenseForm;