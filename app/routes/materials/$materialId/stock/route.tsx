import { data, Form, redirect, useNavigation } from "react-router";
import { z } from "zod";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { UpdateStockDtoSchema } from "~/.server/material-stock/application/raw-material/raw-material-dto";
import { RawMaterialSearcher } from "~/.server/material-stock/application/raw-material/raw-material-searcher";
import { StockUpdater } from "~/.server/material-stock/application/raw-material/stock-updater";
import { ReadOnlyModeError } from "~/.server/material-stock/domain/shared/errors";
import { InputField } from "~/components/form-field";
import { RouteDialog } from "~/components/route-dialog";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { FieldGroup } from "~/components/ui/field";
import type { Route } from "./+types/route";

export async function loader({ request, params }: Route.LoaderArgs) {
  await authenticate(request);
  const materials = await container.get(RawMaterialSearcher).search();
  const material = materials.find(({ id }) => id === params.materialId);
  if (!material) throw data(null, { status: 404 });
  return material;
}

type FieldErrors = Partial<
  Record<"stock" | "reorderPoint" | "leadTimeDays", string[]>
>;

export async function action({ request, params }: Route.ActionArgs) {
  await authenticate(request);
  const input = UpdateStockDtoSchema.safeParse(
    Object.fromEntries(await request.formData())
  );
  if (!input.success) {
    const fieldErrors: FieldErrors = z.flattenError(input.error).fieldErrors;
    return data({ fieldErrors, message: null, readOnly: false }, { status: 400 });
  }

  const failure = (message: string, readOnly: boolean, status: number) =>
    data({ fieldErrors: {} as FieldErrors, message, readOnly }, { status });

  try {
    const updated = await container.get(StockUpdater).update(params.materialId, input.data);
    if (!updated) return failure("This material no longer exists.", false, 404);
  } catch (error) {
    if (error instanceof ReadOnlyModeError) {
      return failure(
        "Your numbers are valid, but this public demo is read-only, so they were not saved.",
        true,
        403
      );
    }
    console.error("Updating stock failed:", error);
    return failure("The stock could not be saved. Try again.", false, 500);
  }
  return redirect(`/materials?updated=${encodeURIComponent(params.materialId)}`);
}

export default function UpdateStock({
  loaderData: material,
  actionData,
}: Route.ComponentProps) {
  const isSaving = useNavigation().formMethod === "POST";
  const errors = actionData?.fieldErrors ?? {};
  const number = { type: "number", inputMode: "numeric", min: "0" } as const;

  return (
    <RouteDialog
      title={material.name}
      description="Correct the count, or change when you want to be warned."
      closeTo="/materials"
    >
      <Form method="post" className="space-y-5">
        {actionData?.message && (
          <Alert variant={actionData.readOnly ? "default" : "destructive"}>
            {actionData.message}
          </Alert>
        )}
        <FieldGroup>
          <InputField
            {...number}
            label="In stock"
            name="stock"
            defaultValue={material.stock}
            errors={errors.stock}
            required
          />
          <InputField
            {...number}
            label="Reorder at"
            name="reorderPoint"
            defaultValue={material.reorderPoint}
            errors={errors.reorderPoint}
            required
          />
        </FieldGroup>
        <InputField
          {...number}
          label="Delivery time in days"
          name="leadTimeDays"
          max="365"
          defaultValue={material.leadTimeDays ?? ""}
          errors={errors.leadTimeDays}
          hint="Used to work out the last day to order. Leave it empty if you do not know."
        />
        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </Form>
    </RouteDialog>
  );
}
