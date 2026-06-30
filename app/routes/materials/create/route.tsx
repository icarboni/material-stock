import { Await } from "react-router";
import { container } from "~/.server/inversify.config";
import Modal from "~/components/ui/modal";
import CreateMateralForm from "~/_shared/materials/CreateMaterialForm";
import type { Route } from "./+types/route";
import { CreateRawMaterialDtoSchema } from "~/_shared/materials/dtos/create-raw-material-dto";
import { RawMaterialCreator } from "~/.server/material-stock/application/raw-material/material-creator";
import { CategorySearcher } from "~/.server/material-stock/application/category/category-searcher";
import { Suspense } from "react";
import { redirectWithSuccess, redirectWithError } from "remix-toast";

export function loader() {
  const categoryContainer = container.get<CategorySearcher>(CategorySearcher);
  const categories = categoryContainer.search();
  return categories;
}

export default function CreateMateralModal({
  loaderData,
}: Route.ComponentProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading categories</div>}
      >
        {(categories) => (
          <Modal title="New raw material">
            <CreateMateralForm categories={categories} />
          </Modal>
        )}
      </Await>
    </Suspense>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const name = formData.get("name");
  const categoryId = formData.get("categoryId");
  const price = formData.get("price") as string;

  try {
    const rawMaterial = CreateRawMaterialDtoSchema.parse({
      name,
      categoryId,
      price: parseFloat(price),
    });

    const app = container.get<RawMaterialCreator>(RawMaterialCreator);
    await app.execute(rawMaterial);

    return redirectWithSuccess("../", "Material created successfully");
  } catch (error) {
    // Handle error appropriately
    return redirectWithError("../", "Failed to create material");
  }
}
