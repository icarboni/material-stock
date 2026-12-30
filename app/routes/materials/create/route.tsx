import { data, Form, redirect, useNavigation } from "react-router";
import { z } from "zod";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { CategorySearcher } from "~/.server/material-stock/application/category/category-searcher";
import { CreateRawMaterialDtoSchema } from "~/.server/material-stock/application/raw-material/create-raw-material-dto";
import { RawMaterialCreator } from "~/.server/material-stock/application/raw-material/raw-material-creator";
import { ReadOnlyModeError } from "~/.server/material-stock/domain/shared/errors";
import { Notice } from "~/components/page";
import { RouteDialog } from "~/components/route-dialog";
import { Button } from "~/components/ui/button";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  return { categories: await container.get(CategorySearcher).search() };
}

type FieldErrors = Partial<
  Record<"name" | "categoryId" | "price" | "stock" | "reorderPoint", string[]>
>;

export async function action({ request }: Route.ActionArgs) {
  await authenticate(request);
  const input = CreateRawMaterialDtoSchema.safeParse(
    Object.fromEntries(await request.formData())
  );
  if (!input.success) {
    const fieldErrors: FieldErrors = z.flattenError(input.error).fieldErrors;
    return data({ fieldErrors, message: null, readOnly: false }, { status: 400 });
  }

  const failure = (message: string, readOnly: boolean, status: number) =>
    data({ fieldErrors: {} as FieldErrors, message, readOnly }, { status });

  let createdId: string;
  try {
    createdId = (await container.get(RawMaterialCreator).create(input.data)).id;
  } catch (error) {
    if (error instanceof ReadOnlyModeError) {
      return failure(
        "Your material is valid, but this public demo is read-only, so it was not saved.",
        true,
        403
      );
    }
    console.error("Creating a material failed:", error);
    return failure("The material could not be saved. Try again.", false, 500);
  }
  return redirect(`/materials?created=${encodeURIComponent(createdId)}`);
}

export default function CreateMaterial({
  loaderData: { categories },
  actionData,
}: Route.ComponentProps) {
  const isSaving = useNavigation().formMethod === "POST";
  const errors = actionData?.fieldErrors ?? {};

  return (
    <RouteDialog
      title="Add a material"
      description="Its price, stock and reorder point feed every cost and plan."
      closeTo="/materials"
    >
      <Form method="post" className="space-y-5">
        {actionData?.message && (
          <Notice tone={actionData.readOnly ? "neutral" : "danger"}>
            {actionData.message}
          </Notice>
        )}
        <Field label="Name" name="name" errors={errors.name} required maxLength={120} />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="categoryId" className="field-label">
              Category
            </label>
            <select
              id="categoryId"
              name="categoryId"
              className="field"
              required
              aria-invalid={errors.categoryId ? true : undefined}
              aria-describedby={errors.categoryId ? "categoryId-error" : undefined}
            >
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <FieldError name="categoryId" errors={errors.categoryId} />
          </div>
          <Field
            label="Unit price (€)"
            name="price"
            errors={errors.price}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            required
          />
          <Field
            label="In stock"
            name="stock"
            errors={errors.stock}
            type="number"
            inputMode="numeric"
            min="0"
            defaultValue="0"
          />
          <Field
            label="Reorder at"
            name="reorderPoint"
            errors={errors.reorderPoint}
            type="number"
            inputMode="numeric"
            min="0"
            defaultValue="10"
          />
        </div>

        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "Adding…" : "Add material"}
        </Button>
      </Form>
    </RouteDialog>
  );
}

function Field({
  label,
  name,
  errors,
  ...input
}: {
  label: string;
  name: string;
  errors?: string[];
} & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        className="field"
        aria-invalid={errors ? true : undefined}
        aria-describedby={errors ? `${name}-error` : undefined}
        {...input}
      />
      <FieldError name={name} errors={errors} />
    </div>
  );
}

function FieldError({ name, errors }: { name: string; errors?: string[] }) {
  if (!errors) return null;
  return (
    <p id={`${name}-error`} className="field-error">
      {errors[0]}
    </p>
  );
}
