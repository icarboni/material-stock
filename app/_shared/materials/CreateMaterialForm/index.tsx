import { Form, useNavigation } from "react-router";
import type { Category } from "~/.server/material-stock/domain/category/category";
import { Button } from "~/components/ui/button";

interface CreateMaterialFormProps {
  categories: Category[];
}

const CreateMateralForm = ({ categories }: CreateMaterialFormProps) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <Form method="post" className="space-y-5">
      <div>
        <label htmlFor="name" className="input-ui-label">
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          className="input-ui"
          placeholder="e.g. Kraft cardboard sheet"
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className="input-ui-label">
            Category
          </label>
          <select id="categoryId" name="categoryId" className="input-ui-select">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="price" className="input-ui-label">
            Unit price (€)
          </label>
          <input
            type="number"
            id="price"
            name="price"
            step="0.01"
            min="0"
            className="input-ui"
            placeholder="2.50"
            required
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="stock" className="input-ui-label">
            Initial stock
          </label>
          <input
            type="number"
            id="stock"
            name="stock"
            step="1"
            min="0"
            className="input-ui"
            placeholder="0"
          />
        </div>

        <div>
          <label htmlFor="reorderPoint" className="input-ui-label">
            Reorder point
          </label>
          <input
            type="number"
            id="reorderPoint"
            name="reorderPoint"
            step="1"
            min="0"
            className="input-ui"
            placeholder="10"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating…" : "Create material"}
        </Button>
      </div>
    </Form>
  );
};

export default CreateMateralForm;
