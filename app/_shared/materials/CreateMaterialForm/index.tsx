import { Form } from "react-router";
import type { Category } from "~/.server/material-stock/domain/category/category";
import { Button } from "~/components/ui/button";


interface CreateMaterialFormProps {
  categories: Category[]
}

const CreateMateralForm = ({categories}: CreateMaterialFormProps) => {
  return (
    <Form method="post">
      <div className="grid gap-6 mb-6 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="input-ui-label">
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className="input-ui"
            placeholder="Material name"
            required
          />
        </div>
        <div>
          <label htmlFor="categoryId" className="input-ui-label">
            Cateogory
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
            Price
          </label>
          <input
            type="number"
            id="number-input"
            name="price"
            aria-describedby="helper-text-explanation"
            className="input-ui"
            placeholder="2.50"
            required
          />
        </div>
      </div>

      <Button type="submit">Create</Button>
    </Form>
  );
};

export default CreateMateralForm;
